import { json } from './_shared.js';
import { authAccount, imageUrl, cleanText } from './_profile.js';
import { ensureChatTables, ensureUid, displayName, presInfo, agoOf, previewOf } from './_chatroom.js';

/* /api/social — profils publics, découverte, blocage, signalement, confidentialité et synchronisation des réglages (décembre 2026).
   Corps : { phone, code, action, ... } — même authentification que /api/chat-room.
     profile   { uid }                 -> fiche publique d'un enseignant (jamais de numéro de téléphone)
     discover  { q?, classe?, ville? } -> recherche de collègues ; sans texte : suggestions (même classe / même ville / même école)
     block / unblock { uid }           -> bloquer / débloquer ;  blocks -> liste des comptes bloqués
     report    { uid?, room?, msg_id?, reason, detail? } -> signalement envoyé à l'administrateur
     prefs-get / prefs-set { who_msg, profile_vis, find_me }
     state-get / state-set { items }   -> réglages qui suivent le compte (notifications masquées, discussions vidées, groupes en silence)
   Tables créées au besoin : aucune migration à lancer. */

let ready = false;
export async function ensureSocialTables(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS mk_blocks (phone TEXT NOT NULL, other TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (phone, other))'),
    db.prepare('CREATE INDEX IF NOT EXISTS mk_blocks_other ON mk_blocks (other)'),
    db.prepare('CREATE TABLE IF NOT EXISTS mk_reports (id INTEGER PRIMARY KEY AUTOINCREMENT, reporter TEXT NOT NULL, target TEXT NOT NULL, room TEXT NOT NULL DEFAULT \'\', msg_id INTEGER NOT NULL DEFAULT 0, reason TEXT NOT NULL, detail TEXT NOT NULL DEFAULT \'\', snippet TEXT NOT NULL DEFAULT \'\', ts INTEGER NOT NULL, status TEXT NOT NULL DEFAULT \'open\')'),
    db.prepare('CREATE INDEX IF NOT EXISTS mk_reports_status ON mk_reports (status, ts)'),
    db.prepare('CREATE TABLE IF NOT EXISTS mk_prefs (phone TEXT PRIMARY KEY, who_msg TEXT NOT NULL DEFAULT \'all\', profile_vis TEXT NOT NULL DEFAULT \'all\', find_me INTEGER NOT NULL DEFAULT 1, ts INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS mk_state (phone TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (phone, k))')
  ]);
  ready = true;
}

export const REPORT_REASONS = { spam: 'Spam ou publicité', insulte: 'Insultes ou harcèlement', faux: 'Faux compte ou usurpation', inapproprie: 'Contenu inapproprié', autre: 'Autre' };

/* Y a-t-il un blocage entre ces deux comptes (dans un sens ou dans l'autre) ? */
export async function blockedEither(db, a, b) {
  const r = await db.prepare('SELECT 1 AS x FROM mk_blocks WHERE (phone = ? AND other = ?) OR (phone = ? AND other = ?) LIMIT 1').bind(a, b, b, a).first();
  return !!r;
}
/* Comptes que « phone » a bloqués (ensemble de numéros). */
export async function blockedBy(db, phone) {
  const rows = (await db.prepare('SELECT other FROM mk_blocks WHERE phone = ?').bind(phone).all()).results || [];
  return new Set(rows.map(r => r.other));
}
export async function prefsOf(db, phone) {
  const r = await db.prepare('SELECT who_msg, profile_vis, find_me FROM mk_prefs WHERE phone = ?').bind(phone).first();
  return { who_msg: (r && r.who_msg) || 'all', profile_vis: (r && r.profile_vis) || 'all', find_me: r ? (r.find_me ? 1 : 0) : 1 };
}
async function userByUid(db, uid) {
  uid = String(uid || '').trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{3,19}$/.test(uid)) return null;
  return await db.prepare('SELECT phone, nom, prenom, active, mk_id, created_at FROM users WHERE mk_id = ?').bind(uid).first();
}
async function areContacts(db, uidA, uidB) {
  if (!uidA || !uidB) return false;
  const r = await db.prepare('SELECT 1 AS x FROM mk_contacts WHERE (uid = ? AND other = ?) OR (uid = ? AND other = ?) LIMIT 1').bind(uidA, uidB, uidB, uidA).first();
  return !!r;
}
function card(r, avatar) {
  return { id: r.mk_id, name: displayName(r), avatar: avatar ? imageUrl(avatar) : '', ecole: r.ecole || '', ville: r.ville || '', classe: r.classe_tenue || '', fonction: r.fonction || '' };
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const auth = await authAccount(db, body.phone, body.code);
    if (!auth.ok) return json({ ok: false, reason: auth.reason }, auth.status);
    const phone = auth.phone, action = String(body.action || '');
    await Promise.all([ensureChatTables(db), ensureSocialTables(db)]);
    try { await db.prepare('CREATE TABLE IF NOT EXISTS user_profiles (phone TEXT PRIMARY KEY, ecole TEXT, fonction TEXT, ville TEXT, bio TEXT, avatar TEXT, cover TEXT, gallery TEXT DEFAULT \'[]\', name_changes TEXT DEFAULT \'[]\', updated_at INTEGER, classe_tenue TEXT, directeur TEXT, circonscription TEXT)').run(); } catch (e) { /* déjà là */ }
    const myUid = await ensureUid(db, phone);

    /* ===== Confidentialité ===== */
    if (action === 'prefs-get') return json({ ok: true, prefs: await prefsOf(db, phone) });
    if (action === 'prefs-set') {
      const cur = await prefsOf(db, phone);
      const who = ['all', 'contacts'].includes(body.who_msg) ? body.who_msg : cur.who_msg;
      const vis = ['all', 'contacts'].includes(body.profile_vis) ? body.profile_vis : cur.profile_vis;
      const find = body.find_me === undefined ? cur.find_me : (body.find_me ? 1 : 0);
      await db.prepare('INSERT INTO mk_prefs (phone, who_msg, profile_vis, find_me, ts) VALUES (?,?,?,?,?) ON CONFLICT(phone) DO UPDATE SET who_msg = excluded.who_msg, profile_vis = excluded.profile_vis, find_me = excluded.find_me, ts = excluded.ts').bind(phone, who, vis, find, Date.now()).run();
      return json({ ok: true, prefs: { who_msg: who, profile_vis: vis, find_me: find } });
    }

    /* ===== Réglages synchronisés entre appareils ===== */
    if (action === 'state-get') {
      const rows = (await db.prepare('SELECT k, v FROM mk_state WHERE phone = ? LIMIT 1500').bind(phone).all()).results || [];
      const items = {}; for (const r of rows) items[r.k] = r.v;
      return json({ ok: true, items });
    }
    if (action === 'state-set') {
      const items = body.items && typeof body.items === 'object' ? body.items : {};
      const now = Date.now(), st = [];
      for (const [k, v] of Object.entries(items).slice(0, 300)) {
        if (!/^[a-z]{2,6}:[A-Za-z0-9:_.-]{1,80}$/.test(k)) continue;
        if (v === null) st.push(db.prepare('DELETE FROM mk_state WHERE phone = ? AND k = ?').bind(phone, k));
        else st.push(db.prepare('INSERT INTO mk_state (phone, k, v, ts) VALUES (?,?,?,?) ON CONFLICT(phone, k) DO UPDATE SET v = excluded.v, ts = excluded.ts').bind(phone, k, String(v).slice(0, 200), now));
      }
      if (st.length) await db.batch(st);
      // garde-fou : au plus 1500 réglages par compte (les plus anciens partent d'abord)
      await db.prepare('DELETE FROM mk_state WHERE phone = ? AND k NOT IN (SELECT k FROM mk_state WHERE phone = ? ORDER BY ts DESC LIMIT 1500)').bind(phone, phone).run().catch(() => {});
      return json({ ok: true });
    }

    /* ===== Blocage ===== */
    if (action === 'blocks') {
      const rows = (await db.prepare('SELECT b.other AS phone, b.ts AS ts, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_blocks b LEFT JOIN users u ON u.phone = b.other WHERE b.phone = ? ORDER BY b.ts DESC LIMIT 200').bind(phone).all()).results || [];
      return json({ ok: true, blocks: rows.map(r => ({ id: r.mk_id || '', name: displayName(r), ts: r.ts })) });
    }
    if (action === 'block' || action === 'unblock') {
      const peer = await userByUid(db, body.uid);
      if (!peer || peer.phone === phone) return json({ ok: false, error: 'Enseignant introuvable.' }, 404);
      if (action === 'unblock') {
        await db.prepare('DELETE FROM mk_blocks WHERE phone = ? AND other = ?').bind(phone, peer.phone).run();
        return json({ ok: true });
      }
      await db.prepare('INSERT OR IGNORE INTO mk_blocks (phone, other, ts) VALUES (?,?,?)').bind(phone, peer.phone, Date.now()).run();
      // on retire aussi le contact : la discussion privée disparaît de la liste
      if (myUid && peer.mk_id) await db.prepare('DELETE FROM mk_contacts WHERE uid = ? AND other = ?').bind(myUid, peer.mk_id).run().catch(() => {});
      return json({ ok: true });
    }

    /* ===== Signalement ===== */
    if (action === 'report') {
      const reason = REPORT_REASONS[body.reason] ? String(body.reason) : 'autre';
      const day = await db.prepare('SELECT COUNT(*) AS n FROM mk_reports WHERE reporter = ? AND ts > ?').bind(phone, Date.now() - 86400000).first();
      if (day && day.n >= 15) return json({ ok: false, error: 'Tu as déjà envoyé beaucoup de signalements aujourd’hui. Merci de patienter.' }, 429);
      let target = '', snippet = '', room = String(body.room || '').slice(0, 40), mid = Number(body.msg_id) || 0;
      if (mid) {
        const m = await db.prepare('SELECT phone, text, kind, room, role FROM mk_msgs WHERE id = ?').bind(mid).first();
        if (m && m.role === 'user') { target = m.phone; snippet = previewOf(m).slice(0, 200); room = m.room; }
      }
      if (!target) { const peer = await userByUid(db, body.uid); if (peer) target = peer.phone; }
      if (!target || target === phone) return json({ ok: false, error: 'Rien à signaler.' }, 400);
      const dup = await db.prepare('SELECT 1 AS x FROM mk_reports WHERE reporter = ? AND target = ? AND msg_id = ? AND status = \'open\'').bind(phone, target, mid).first();
      if (!dup) await db.prepare('INSERT INTO mk_reports (reporter, target, room, msg_id, reason, detail, snippet, ts) VALUES (?,?,?,?,?,?,?,?)').bind(phone, target, room, mid, reason, cleanText(body.detail, 300, false), snippet, Date.now()).run();
      if (body.block) await db.prepare('INSERT OR IGNORE INTO mk_blocks (phone, other, ts) VALUES (?,?,?)').bind(phone, target, Date.now()).run();
      return json({ ok: true });
    }

    /* ===== Profil public ===== */
    if (action === 'profile') {
      const peer = await userByUid(db, body.uid);
      if (!peer || !peer.active) return json({ ok: false, error: 'Profil introuvable.' }, 404);
      const self = peer.phone === phone;
      if (!self && await blockedEither(db, phone, peer.phone)) return json({ ok: false, error: 'Profil indisponible.' }, 404);
      const [pr, pf, pi, mine, contact] = await Promise.all([
        db.prepare('SELECT * FROM user_profiles WHERE phone = ?').bind(peer.phone).first(),
        prefsOf(db, peer.phone),
        presInfo(db, peer.phone),
        db.prepare('SELECT 1 AS x FROM mk_blocks WHERE phone = ? AND other = ?').bind(phone, peer.phone).first(),
        areContacts(db, myUid, peer.mk_id)
      ]);
      const r = pr || {};
      const full = self || pf.profile_vis === 'all' || contact;
      const out = { id: peer.mk_id, name: displayName(peer), avatar: imageUrl(r.avatar), self, contact, blocked: !!mine, limited: !full, canWrite: self ? false : (pf.who_msg === 'all' || contact) };
      if (full) {
        out.cover = imageUrl(r.cover); out.fonction = r.fonction || ''; out.ecole = r.ecole || ''; out.ville = r.ville || ''; out.circ = r.circonscription || '';
        out.classe = r.classe_tenue || ''; out.bio = String(r.bio || '').slice(0, 600); out.since = peer.created_at || null;
        try { out.gallery = (JSON.parse(r.gallery || '[]') || []).filter(k => typeof k === 'string').slice(0, 6).map(imageUrl); } catch (e) { out.gallery = []; }
        const me = await db.prepare('SELECT hidden FROM mk_presence WHERE phone = ?').bind(phone).first();
        out.ago = (pi.hidden || (me && me.hidden)) ? -1 : pi.ago;
      }
      return json({ ok: true, profile: out });
    }

    /* ===== Découverte ===== */
    if (action === 'discover') {
      const q = String(body.q || '').trim().toLowerCase().replace(/[%_\\]/g, ' ').slice(0, 40);
      const mineProfile = await db.prepare('SELECT ecole, ville, classe_tenue FROM user_profiles WHERE phone = ?').bind(phone).first() || {};
      const SEL = 'SELECT u.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, p.avatar AS avatar, p.ecole AS ecole, p.ville AS ville, p.classe_tenue AS classe_tenue, p.fonction AS fonction, COALESCE(pr.ts, 0) AS seen '
        + 'FROM users u LEFT JOIN user_profiles p ON p.phone = u.phone LEFT JOIN mk_prefs f ON f.phone = u.phone LEFT JOIN mk_presence pr ON pr.phone = u.phone '
        + 'WHERE u.active = 1 AND u.mk_id IS NOT NULL AND u.phone <> ? AND COALESCE(f.find_me, 1) = 1 '
        + 'AND NOT EXISTS (SELECT 1 FROM mk_blocks b WHERE (b.phone = u.phone AND b.other = ?) OR (b.phone = ? AND b.other = u.phone)) ';
      let rows = [], title = '';
      if (q.length >= 2) {
        const like = '%' + q + '%';
        rows = (await db.prepare(SEL + "AND (lower(COALESCE(u.prenom,'') || ' ' || u.nom) LIKE ? OR lower(u.nom || ' ' || COALESCE(u.prenom,'')) LIKE ? OR lower(COALESCE(p.ecole,'')) LIKE ? OR lower(COALESCE(p.ville,'')) LIKE ? OR lower(COALESCE(p.classe_tenue,'')) LIKE ? OR lower(COALESCE(p.fonction,'')) LIKE ? OR upper(u.mk_id) = upper(?)) ORDER BY seen DESC LIMIT 30")
          .bind(phone, phone, phone, like, like, like, like, like, like, q).all()).results || [];
        title = 'Résultats';
      } else {
        const w = [], a = [];
        if (mineProfile.classe_tenue) { w.push('p.classe_tenue = ?'); a.push(mineProfile.classe_tenue); }
        if (mineProfile.ville) { w.push('lower(p.ville) = lower(?)'); a.push(mineProfile.ville); }
        if (mineProfile.ecole) { w.push('lower(p.ecole) = lower(?)'); a.push(mineProfile.ecole); }
        if (w.length) rows = (await db.prepare(SEL + 'AND (' + w.join(' OR ') + ') ORDER BY seen DESC LIMIT 20').bind(phone, phone, phone, ...a).all()).results || [];
        title = w.length ? 'Collègues qui te ressemblent (même classe, ville ou école)' : '';
        if (!rows.length) { rows = (await db.prepare(SEL + 'ORDER BY seen DESC LIMIT 20').bind(phone, phone, phone).all()).results || []; title = 'Récemment actifs'; }
      }
      const contacts = new Set(((await db.prepare('SELECT other FROM mk_contacts WHERE uid = ?').bind(myUid).all()).results || []).map(r => r.other));
      return json({ ok: true, title, people: rows.map(r => ({ ...card(r, r.avatar), contact: contacts.has(r.mk_id), ago: agoOf(r.seen) })) });
    }

    return json({ ok: false, reason: 'action' }, 400);
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}
