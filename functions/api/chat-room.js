import { normalizePhone, json, getUser, getUserOrOwner } from './_shared.js';
import { notifyChat } from './_chatpush.js';
import { rateHit } from './_ratelimit.js';
import { notifyRoom } from './_hub.js';
import { audienceSql } from './admin-notify.js';
import { RECIPIENT_FROM } from './_notify.js';
import { handleGroupAction } from './_groupactions.js';
import { ensureSocialTables, blockedEither, blockedBy, prefsOf } from './social.js';
import { handleUserAction } from './_useradmin.js';
import { ensureGroupTables, ensureOfficial, groupByRoom, groupCtx, parseGroupRoom, roomOfGroup, groupRoom, memberCount, groupCard, settingsOut, ensureOwnerInGroups } from './_groups.js';
import { GROUP, ensureChatTables, adminRoom, displayName, cleanText, rowOut, insertMsg, listAfter, checkMedia, previewOf, buildReply, getBlock, blockMessage, pollStates, parsePoll, ensureUid, uidsFor, userByUid, dmRoom, outFor, touchPresence, agoOf, presenceOf, setHidden, presInfo, ADMIN_PRES, setTyping, typingIn } from './_chatroom.js';

/* /api/chat-room — messagerie côté utilisateur (Mr KINVOS).
   Corps : { phone, code, action, room?, after?, text?, k?, seen? ({ group:id, admin:id } pour compter les non lus) }
     action « summary » : aperçu des deux salons (dernier message, dernier id) -> sert à la liste des discussions
     action « list »    : messages d'un salon (room = 'group' | 'admin'), depuis l'id « after »
     action « send »    : envoie un message (k = identifiant unique côté téléphone, évite les doublons)
                         reply = id d'un message du même salon auquel on répond (optionnel)
                         texte seul, ou kind = 'image' | 'voice' + media (id reçu de /api/chat-media) + dur (secondes, vocal)
     action « vote »     : (id, opt) vote dans un sondage du groupe ; opt = -1 retire son vote ; renvoie l'état du sondage
     action « find »     : (q) cherche un enseignant par identifiant (MK-…) ou par nom (parmi les membres du groupe)
     action « contact-add » / « contact-remove » : (uid) ajoute / retire un contact ; room = 'dm:<identifiant>' ouvre la discussion privée avec lui
     action « members »  : liste des membres du groupe (prénom + initiale du nom, jamais le numéro)
     action « ping »     : signale que l'enseignant est actif (statut « en ligne ») ; toute autre action le signale aussi
     action « presence-set » : (hidden) masque / affiche mon statut (en ligne, « écrit… », « Vu »)
     action « typing »   : (room) signale que j'écris dans ce salon
     action « join » / « leave » : rejoindre / quitter le groupe (il faut avoir rejoint pour lire et écrire dans le groupe)
   Authentification : même principe que sync-chat (identifiant + code d'accès du compte). */
let reactsReady = false;
let keysReady = false;
/* Clés publiques du chiffrement de bout en bout (+ copie de la clé privée protégée par le code de sécurité de l'utilisateur : illisible pour le serveur) */
async function ensureKeys(db) {
  if (keysReady) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_keys (phone TEXT PRIMARY KEY, pub TEXT NOT NULL, wrapped TEXT NOT NULL DEFAULT \'\', ts INTEGER NOT NULL)').run();
  keysReady = true;
}
const OWNER_UID = 'MK-AAAAAA';
async function takeOwnerUid(db, phone, old) {
  const other = await db.prepare('SELECT 1 AS x FROM users WHERE mk_id = ? AND phone <> ?').bind(OWNER_UID, phone).first();
  if (other) return old;
  const rooms = (await db.prepare("SELECT DISTINCT room FROM mk_msgs WHERE room LIKE 'dm:%' AND instr(room || ':', ?) > 0").bind(':' + old + ':').all()).results || [];
  const q = [
    db.prepare('UPDATE users SET mk_id = ? WHERE phone = ?').bind(OWNER_UID, phone),
    db.prepare('UPDATE mk_contacts SET uid = ? WHERE uid = ?').bind(OWNER_UID, old),
    db.prepare('UPDATE mk_contacts SET other = ? WHERE other = ?').bind(OWNER_UID, old)
  ];
  for (const r of rooms) {
    const peer = r.room.slice(3).split(':').find(u => u !== old);
    if (peer) q.push(db.prepare('UPDATE mk_msgs SET room = ? WHERE room = ?').bind(dmRoom(OWNER_UID, peer), r.room));
  }
  await db.batch(q);
  return OWNER_UID;
}
/* Temps réel : après une action qui change le contenu d'une discussion, on prévient les téléphones qui l'ont ouverte (voir _hub.js). */
const RT_ACTIONS = { send: 1, 'msg-edit': 1, 'msg-delete': 1, react: 1, 'msg-pin': 1, vote: 1, typing: 1 };
let rtReady = false;
export async function onRequestPost(context) {
  const rt = {};
  const res = await handlePost(context, rt);
  try {
    if (rt.room && RT_ACTIONS[rt.action] && res.status === 200 && context.env && context.env.MK_HUB) {
      const j = await res.clone().json().catch(() => null);
      if (j && j.ok) {
        const job = notifyRoom(context.env, rt.room, { t: rt.action === 'typing' ? 'ty' : 'ch', a: rt.action, p: rt.phone });
        if (context.waitUntil) context.waitUntil(job); else await job;
      }
    }
  } catch (e) {}
  return res;
}
async function handlePost(context, rt) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const code = String(body.code || '').trim().toUpperCase();
    if (phone.length < 8 || !code) return json({ ok: false, reason: 'invalid' }, 400);
    const user = await getUserOrOwner(db, phone, code);
    if (!user || String(user.code || '').toUpperCase() !== code) return json({ ok: false, reason: 'invalid' }, 401);
    if (!user.active) return json({ ok: false, reason: 'inactive' }, 403);
    await Promise.all([ensureChatTables(db), ensureGroupTables(db), ensureSocialTables(db)]);
    if (!reactsReady) { await db.prepare('CREATE TABLE IF NOT EXISTS mk_reacts (msg_id INTEGER NOT NULL, phone TEXT NOT NULL, emoji TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (msg_id, phone))').run(); reactsReady = true; }
    // présence : écriture en arrière-plan (la réponse ne l'attend plus)
    const presJob = touchPresence(db, phone).catch(() => {});
    if (context.waitUntil) context.waitUntil(presJob); else await presJob;
    if (body.action === 'ping') return json({ ok: true });
    const ownerPhone = normalizePhone('0166661846');
    const isOwner = phone === ownerPhone && code === 'KINVOS';
    // quatre lectures indépendantes : lancées ensemble au lieu de l'une après l'autre
    const [uid0, myPres, memberRow, block0] = await Promise.all([
      ensureUid(db, phone),
      presInfo(db, phone),
      db.prepare('SELECT 1 AS m FROM mk_members WHERE phone = ?').bind(phone).first(),
      getBlock(db, phone)
    ]);
    let myUid = uid0;
    // identifiant réservé au compte propriétaire ; ses contacts et discussions privées suivent
    if (isOwner && myUid && myUid !== OWNER_UID) myUid = await takeOwnerUid(db, phone, myUid);
    const myHidden = myPres.hidden;
    const vis = (ago, hid) => (myHidden || hid) ? -1 : ago;   // -1 = statut non visible

    const rooms = { group: GROUP, admin: adminRoom(phone) };
    const action = body.action || 'list';
    let joined = !!memberRow;
    // le groupe officiel est dans tous les profils : chaque compte actif en devient membre automatiquement (et ne peut plus le quitter)
    if (!joined) { await db.prepare('INSERT OR IGNORE INTO mk_members (phone, ts) VALUES (?, ?)').bind(phone, Date.now()).run(); joined = true; }

    if (action === 'join') {
      await db.prepare('INSERT OR IGNORE INTO mk_members (phone, ts) VALUES (?, ?)').bind(phone, Date.now()).run();
      return json({ ok: true, joined: true });
    }
    if (action === 'leave') {
      return json({ ok: false, error: 'Le groupe officiel Mr KINVOS ne se quitte pas : tu peux mettre ses notifications en silencieux.' }, 403);
    }

    if (action === 'presence-set') {
      await setHidden(db, phone, !!body.hidden);
      return json({ ok: true, hidden: !!body.hidden });
    }

    // accès au groupe suspendu par l'administrateur (pour une durée donnée ou sans limite)
    const block = block0;
    if (block && (action === 'members' || ((action === 'list' || action === 'send' || action === 'vote') && body.room === 'group'))) {
      return json({ ok: false, reason: 'blocked', until: block.until, error: blockMessage(block.until) }, 403);
    }

    /* ===== Statuts (façon Messenger) : visibles 24 h par tous les comptes actifs ===== */
    if (/^status-(list|post|delete|view|viewers)$/.test(action)) {
      await db.prepare('CREATE TABLE IF NOT EXISTS mk_status (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT, kind TEXT, text TEXT, bg INTEGER, media TEXT, ts INTEGER)').run();
      await db.prepare('CREATE TABLE IF NOT EXISTS mk_status_views (status_id INTEGER NOT NULL, phone TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (status_id, phone))').run();
      const DAY = 86400000, nowS = Date.now();
      if (action === 'status-view') {
        // statut en ligne masqué : la vue n'est pas enregistrée (même règle que « Vu »)
        if (!myHidden) await db.prepare('INSERT OR IGNORE INTO mk_status_views (status_id, phone, ts) SELECT id, ?, ? FROM mk_status WHERE id = ? AND phone <> ? AND ts > ?').bind(phone, nowS, parseInt(body.id, 10) || 0, phone, nowS - DAY).run();
        return json({ ok: true });
      }
      if (action === 'status-viewers') {
        if (myHidden) return json({ ok: true, hidden: true, viewers: [] });
        // seul l'auteur du statut peut voir la liste
        const vr = (await db.prepare('SELECT v.ts AS ts, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_status_views v JOIN mk_status s ON s.id = v.status_id JOIN users u ON u.phone = v.phone WHERE v.status_id = ? AND s.phone = ? ORDER BY v.ts DESC LIMIT 500').bind(parseInt(body.id, 10) || 0, phone).all()).results || [];
        return json({ ok: true, viewers: vr.map(r => ({ name: displayName(r), uid: r.mk_id || '', ts: r.ts })) });
      }
      if (action === 'status-post') {
        const kind = body.kind === 'image' ? 'image' : 'text';
        const txt = cleanText(body.text).slice(0, kind === 'image' ? 140 : 300);
        const mine = await db.prepare('SELECT COUNT(*) AS n FROM mk_status WHERE phone = ? AND ts > ?').bind(phone, nowS - DAY).first();
        if (mine && mine.n >= 10) return json({ ok: false, error: 'Tu as déjà 10 statuts actifs. Supprime-en un.' }, 429);
        let media = '';
        if (kind === 'image') {
          media = String(body.media || '');
          if (!(await checkMedia(db, media, phone, 'image'))) return json({ ok: false, error: 'Photo introuvable.' }, 400);
        } else if (!txt) return json({ ok: false, error: 'Écris quelque chose.' }, 400);
        const bg = Math.max(0, Math.min(7, parseInt(body.bg, 10) || 0));
        await db.prepare('INSERT INTO mk_status (phone, kind, text, bg, media, ts) VALUES (?,?,?,?,?,?)').bind(phone, kind, txt, bg, media, nowS).run();
        return json({ ok: true });
      }
      if (action === 'status-delete') {
        const sid = parseInt(body.id, 10) || 0;
        await db.prepare('DELETE FROM mk_status_views WHERE status_id IN (SELECT id FROM mk_status WHERE id = ? AND phone = ?)').bind(sid, phone).run();
        await db.prepare('DELETE FROM mk_status WHERE id = ? AND phone = ?').bind(sid, phone).run();
        return json({ ok: true });
      }
      await db.prepare('DELETE FROM mk_status WHERE ts < ?').bind(nowS - DAY).run().catch(() => {});
      await db.prepare('DELETE FROM mk_status_views WHERE status_id NOT IN (SELECT id FROM mk_status)').run().catch(() => {});
      const views = {};
      if (!myHidden) for (const r of (await db.prepare('SELECT v.status_id AS id, COUNT(*) AS n FROM mk_status_views v JOIN mk_status s ON s.id = v.status_id WHERE s.phone = ? GROUP BY v.status_id').bind(phone).all()).results || []) views[r.id] = r.n;
      const rowsS = (await db.prepare('SELECT s.id AS id, s.phone AS phone, s.kind AS kind, s.text AS text, s.bg AS bg, s.media AS media, s.ts AS ts, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_status s JOIN users u ON u.phone = s.phone WHERE s.ts > ? AND u.active = 1 ORDER BY s.ts ASC LIMIT 400').bind(nowS - DAY).all()).results || [];
      const by = new Map();
      for (const r of rowsS) {
        if (!by.has(r.phone)) by.set(r.phone, { name: displayName(r), me: r.phone === phone, uid: r.phone === phone ? myUid : (r.mk_id || ''), items: [] });
        by.get(r.phone).items.push({ id: r.id, kind: r.kind, text: r.text, bg: r.bg, media: r.media, ts: r.ts, views: views[r.id] || 0 });
      }
      const groups = Array.from(by.values()).sort((a, b) => (b.me - a.me) || (b.items[b.items.length - 1].ts - a.items[a.items.length - 1].ts));
      return json({ ok: true, groups });
    }

    if (/^u-/.test(action)) {
      const ur = await handleUserAction({ db, env, body, phone, isOwner, ownerPhone });
      if (ur) return ur;
    }

    if (/^g-/.test(action)) {
      const gr = await handleGroupAction({ db, body, phone, user, isOwner, ownerPhone, myUid, vis });
      if (gr) return gr;
    }

    if (action === 'avatars') {
      const ids = (Array.isArray(body.uids) ? body.uids : []).map(String).filter(u => /^MK-[A-Z0-9]{4,10}$/.test(u)).slice(0, 90);
      const avatars = {};
      if (ids.length) {
        try {
          const r = (await db.prepare(`SELECT u.mk_id AS id, p.avatar AS avatar FROM users u JOIN user_profiles p ON p.phone = u.phone WHERE u.mk_id IN (${ids.map(() => '?').join(',')}) AND p.avatar IS NOT NULL`).bind(...ids).all()).results || [];
          for (const x of r) if (x.avatar) avatars[x.id] = '/api/get-image?key=' + encodeURIComponent(x.avatar);
        } catch (e) { /* aucun profil enregistré */ }
      }
      return json({ ok: true, avatars });
    }

    if (action === 'members') {
      if (!joined) return json({ ok: false, reason: 'not-member', error: 'Rejoins d\u2019abord le groupe.' }, 403);
      const rows = (await db.prepare('SELECT m.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, p.ts AS seen, COALESCE(p.hidden, 0) AS hid FROM mk_members m LEFT JOIN users u ON u.phone = m.phone LEFT JOIN mk_presence p ON p.phone = m.phone ORDER BY m.ts ASC LIMIT 500').all()).results || [];
      for (const r of rows) { if (!r.mk_id && r.phone !== phone) r.mk_id = await ensureUid(db, r.phone); }
      const nowTs = Date.now();
      const list = rows.map(r => ({ name: displayName(r), me: r.phone === phone, id: r.phone === phone ? myUid : (r.mk_id || ''), ago: r.phone === phone ? 0 : vis(agoOf(r.seen, nowTs), r.hid) }))
        .sort((a, b) => (b.me - a.me) || a.name.localeCompare(b.name, 'fr'));
      return json({ ok: true, members: list, total: list.length });
    }

    /* ===== Chiffrement de bout en bout (discussions privées) : annuaire des clés publiques ===== */

    if (action === 'find') {
      const q = String(body.q || '').trim();
      if (q.length < 3) return json({ ok: true, results: [] });
      let rows = [];
      const idq = q.toUpperCase().replace(/\s+/g, '');
      if (/^MK-?[A-Z0-9]{3,}$/.test(idq)) {
        const u = await userByUid(db, idq.startsWith('MK-') ? idq : 'MK-' + idq.slice(2));
        if (u) rows = [u];
      } else {
        const like = '%' + q.toLowerCase().replace(/[%_\\]/g, ' ') + '%';
        rows = (await db.prepare("SELECT u.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, u.active AS active FROM mk_members m JOIN users u ON u.phone = m.phone WHERE u.active = 1 AND (lower(COALESCE(u.prenom,'') || ' ' || u.nom) LIKE ? OR lower(u.nom || ' ' || COALESCE(u.prenom,'')) LIKE ?) LIMIT 12").bind(like, like).all()).results || [];
      }
      const mine = new Set(((await db.prepare('SELECT other FROM mk_contacts WHERE uid = ?').bind(myUid).all()).results || []).map(r => r.other));
      const results = [];
      for (const r of rows) {
        if (!r.active || r.phone === phone) continue;
        if (await blockedEither(db, phone, r.phone)) continue;
        const id = r.mk_id || await ensureUid(db, r.phone);
        if (id) { const pi = await presInfo(db, r.phone); results.push({ id, name: displayName(r), contact: mine.has(id), ago: vis(pi.ago, pi.hidden) }); }
      }
      return json({ ok: true, results });
    }
    if (action === 'contact-add' || action === 'contact-remove') {
      const peer = await userByUid(db, body.uid);
      if (!peer || !peer.active || peer.phone === phone) return json({ ok: false, reason: 'contact', error: 'Enseignant introuvable.' }, 404);
      if (action === 'contact-add' && await blockedEither(db, phone, peer.phone)) return json({ ok: false, reason: 'peerblock', error: 'Tu ne peux pas écrire à cet enseignant.' }, 403);
      if (action === 'contact-remove') {
        await db.prepare('DELETE FROM mk_contacts WHERE uid = ? AND other = ?').bind(myUid, peer.mk_id).run();
        return json({ ok: true });
      }
      await db.prepare('INSERT OR IGNORE INTO mk_contacts (uid, other, ts) VALUES (?,?,?)').bind(myUid, peer.mk_id, Date.now()).run();
      return json({ ok: true, contact: { id: peer.mk_id, name: displayName(peer) } });
    }

    if (action === 'summary') {
      // tout ce qui est indépendant part en même temps (avant : plus de vingt requêtes l'une après l'autre)
      const nowX = Date.now();
      const lastOf = r => db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 AND (exp = 0 OR exp > ?) ORDER BY id DESC LIMIT 1').bind(r, nowX).first();
      const unreadOf = (r, seen) => db.prepare('SELECT COUNT(*) AS n FROM mk_msgs WHERE room = ? AND id > ? AND deleted = 0 AND phone != ? AND (exp = 0 OR exp > ?)').bind(r, seen, phone, nowX).first();
      const roomInfo = async (r, seen) => { const last = await lastOf(r); const un = last ? await unreadOf(r, seen) : null; return { last, un }; };
      // « lu » pour mon dernier message : discussions et administrateur = lecture de l'autre personne ; groupes = dernier message lu par un autre membre (-1 = statut masqué)
      const peerReadOf = async (r, who) => { if (myHidden || !who) return -1; const x = await db.prepare('SELECT last_id FROM mk_reads WHERE who = ? AND room = ?').bind(who, r).first(); return x ? Number(x.last_id) : 0; };
      const grpReadOf = async r => { if (myHidden) return -1; const x = await db.prepare('SELECT MAX(last_id) AS m FROM mk_reads WHERE room = ? AND who <> ? AND who <> ?').bind(r, phone, 'admin').first(); return x && x.m ? Number(x.m) : 0; };
      const out = {};
      const keyJobs = ['group', 'admin'].map(async key => {
        if (key === 'group' && (!joined || block)) { out[key] = { latest: 0, last: null, unread: 0 }; return; }
        const { last, un } = await roomInfo(rooms[key], Number(body.seen && body.seen[key]) || 0);
        if (!last) { out[key] = { latest: 0, last: null, unread: 0 }; return; }
        let lo = rowOut(last);
        if (key === 'group') lo = outFor(last, phone, await uidsFor(db, [last.phone]));
        const pread = (last.role === 'user' && last.phone === phone) ? await (key === 'group' ? grpReadOf(rooms[key]) : peerReadOf(rooms[key], 'admin')).catch(() => null) : 0;
        out[key] = { latest: last.id, last: lo, unread: Math.min(un ? un.n : 0, 99), pread };
      });
      const dmsJob = (async () => {
        const crow = (await db.prepare('SELECT c.other AS other, u.phone AS phone, u.prenom AS prenom, u.nom AS nom, p.ts AS seen, COALESCE(p.hidden, 0) AS hid FROM mk_contacts c LEFT JOIN users u ON u.mk_id = c.other LEFT JOIN mk_presence p ON p.phone = u.phone WHERE c.uid = ? ORDER BY c.ts DESC LIMIT 100').bind(myUid).all()).results || [];
        return Promise.all(crow.map(async c => {
          const { last, un } = await roomInfo(dmRoom(myUid, c.other), Number(body.seen && body.seen['dm:' + c.other]) || 0);
          const dmRd = (last && last.phone === phone) ? await (c.hid ? Promise.resolve(-1) : peerReadOf(dmRoom(myUid, c.other), c.phone)).catch(() => null) : 0;
          return { id: c.other, name: displayName(c), ago: vis(agoOf(c.seen), c.hid), pread: dmRd, latest: last ? last.id : 0, last: last ? { text: previewOf(last), ts: last.ts, mine: last.phone === phone } : null, unread: Math.min(un ? un.n : 0, 99) };
        }));
      })();
      const membersJob = db.prepare('SELECT COUNT(*) AS n FROM mk_members WHERE phone NOT IN (SELECT phone FROM mk_mutes WHERE until = 0 OR until > ?)').bind(Date.now()).first().catch(() => null);
      const officialJob = (async () => { const off = await ensureOfficial(db); return { off, offCtx: await groupCtx(db, off, phone, isOwner) }; })();
      const groupsJob = (async () => {
        if (isOwner) await ensureOwnerInGroups(db, phone).catch(() => {});   // l'administrateur est ajouté d'office à tous les groupes (aussi ceux créés avant)
        const grows = (await db.prepare("SELECT g.* FROM mk_gmembers gm JOIN mk_groups g ON g.id = gm.gid WHERE gm.phone = ? AND gm.st = 'in' AND (gm.blk = 0 OR gm.blk <= ?) AND g.official = 0 ORDER BY g.created DESC LIMIT 100").bind(phone, Date.now()).all()).results || [];
        return Promise.all(grows.map(async g => {
          const r = groupRoom(g.id);
          const { last, un } = await roomInfo(r, Number(body.seen && body.seen[r]) || 0);
          const entry = { ...groupCard(g, 0), latest: last ? last.id : 0, unread: Math.min(un ? un.n : 0, 99), last: null };
          if (last) entry.last = outFor(last, phone, await uidsFor(db, last.role === 'user' && last.phone !== phone ? [last.phone] : []));
          entry.pread = (last && last.role === 'user' && last.phone === phone) ? await grpReadOf(r).catch(() => null) : 0;
          return entry;
        }));
      })();
      const adminAgoJob = myHidden ? Promise.resolve(-1) : presenceOf(db, ADMIN_PRES);
      const [, dms, members, { off, offCtx }, groups, adminAgo] = await Promise.all([Promise.all(keyJobs), dmsJob, membersJob, officialJob, groupsJob, adminAgoJob]);
      return json({ ok: true, groups, official: groupCard(off, members ? members.n : 0), officialCan: offCtx.can, rooms: out, dms, uid: myUid, owner: isOwner, members: members ? members.n : 0, joined, muted: !!block, mutedUntil: block ? block.until : 0, me: displayName(user), hidden: myHidden, adminAgo });
    }

    // historique des notifications (onglet « Notifications ») : derniers messages reçus des autres, tous salons confondus, sur 14 jours
    if (action === 'annonces') {
      // messages de l'administrateur (outil Notifications), affichés dans l'application aux destinataires visés
      const items = [];
      try {
        const last = (await db.prepare('SELECT id, title, body, url, audience, created_at FROM broadcasts WHERE created_at > ? ORDER BY created_at DESC LIMIT 10').bind(Date.now() - 30 * 86400000).all()).results || [];
        for (const b of last) {
          let aud = {};
          try { aud = JSON.parse(b.audience || '{}'); } catch (e) { /* audience illisible : tout le monde */ }
          const q = audienceSql(aud, '');
          if (await db.prepare('SELECT 1 AS ok ' + RECIPIENT_FROM + ' WHERE ' + q.where + ' AND p.phone = ?').bind(...q.binds, phone).first()) items.push({ id: b.id, title: b.title || '', text: b.body || '', url: b.url || '', ts: b.created_at });
        }
      } catch (e) { /* aucune annonce envoyée pour le moment */ }
      return json({ ok: true, items });
    }

    if (action === 'notifs') {
      const keyOf = {};
      if (joined && !block) keyOf[GROUP] = 'group';
      keyOf[rooms.admin] = 'admin';
      const gmine = (await db.prepare("SELECT gm.gid AS gid FROM mk_gmembers gm JOIN mk_groups g ON g.id = gm.gid WHERE gm.phone = ? AND gm.st = 'in' AND (gm.blk = 0 OR gm.blk <= ?) AND g.official = 0 LIMIT 60").bind(phone, Date.now()).all()).results || [];
      for (const gm of gmine) keyOf[groupRoom(gm.gid)] = groupRoom(gm.gid);
      const crow = (await db.prepare('SELECT other FROM mk_contacts WHERE uid = ? ORDER BY ts DESC LIMIT 60').bind(myUid).all()).results || [];
      for (const c of crow) keyOf[dmRoom(myUid, c.other)] = 'dm:' + c.other;
      const names = Object.keys(keyOf);
      const since = Date.now() - 14 * 86400000;
      const rows = (await db.prepare('SELECT id, room, phone, name, role, kind, text, ts FROM mk_msgs WHERE room IN (' + names.map(() => '?').join(',') + ') AND phone != ? AND deleted = 0 AND ts > ? AND (exp = 0 OR exp > ?) ORDER BY id DESC LIMIT 40')
        .bind(...names, phone, since, Date.now()).all()).results || [];
      const items = rows.map(r => ({ id: r.id, room: keyOf[r.room], name: r.role === 'admin' ? 'Administrateur' : r.name, admin: r.role === 'admin', text: previewOf(r), ts: r.ts }));
      // activités : contacts, groupes, demandes, statuts (30 jours) ; chaque requête est isolée
      const from = Date.now() - 30 * 86400000;
      const ev = async (sql, args, make) => {
        try { for (const r of ((await db.prepare(sql).bind(...args).all()).results || [])) items.push(Object.assign({ ev: true, ts: r.ts }, make(r))); }
        catch (e) { /* table pas encore créée */ }
      };
      await ev('SELECT c.ts AS ts, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_contacts c JOIN users u ON u.mk_id = c.uid WHERE c.other = ? AND c.ts > ? ORDER BY c.ts DESC LIMIT 20', [myUid, from],
        r => ({ kind: 'contact', uid: r.mk_id, name: displayName(r), text: 'Vous êtes maintenant en contact' }));
      await ev("SELECT gm.ts AS ts, g.id AS gid, g.name AS g, g.creator AS creator FROM mk_gmembers gm JOIN mk_groups g ON g.id = gm.gid WHERE gm.phone = ? AND gm.st = 'in' AND g.official = 0 AND gm.ts > ? ORDER BY gm.ts DESC LIMIT 20", [phone, from],
        r => ({ kind: 'group', room: groupRoom(r.gid), name: r.g, text: r.creator === phone ? 'Tu as créé ce groupe' : 'Tu fais maintenant partie de ce groupe' }));
      await ev("SELECT g.created AS ts, g.name AS g FROM mk_groups g WHERE g.official = 0 AND g.vis = 'public' AND g.creator <> ? AND g.created > ? AND NOT EXISTS (SELECT 1 FROM mk_gmembers m WHERE m.gid = g.id AND m.phone = ?) ORDER BY g.created DESC LIMIT 15", [phone, from, phone],
        r => ({ kind: 'newgroup', name: r.g, text: 'Nouveau groupe : touche pour le trouver' }));
      await ev("SELECT m.ts AS ts, g.id AS gid, g.name AS g, m.st AS st, u.prenom AS prenom, u.nom AS nom FROM mk_gmembers a JOIN mk_gmembers m ON m.gid = a.gid AND m.phone <> a.phone JOIN mk_groups g ON g.id = a.gid JOIN users u ON u.phone = m.phone WHERE a.phone = ? AND a.st = 'in' AND a.role = 'admin' AND m.st IN ('in','pending') AND m.ts > ? ORDER BY m.ts DESC LIMIT 25", [phone, from],
        r => ({ kind: 'group', room: groupRoom(r.gid), name: r.g, text: displayName(r) + (r.st === 'pending' ? ' demande à rejoindre le groupe' : ' a rejoint le groupe') }));
      await ev('SELECT s.ts AS ts, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_status s JOIN users u ON u.phone = s.phone WHERE s.phone <> ? AND s.ts > ? ORDER BY s.ts DESC LIMIT 10', [phone, Date.now() - 86400000],
        r => ({ kind: 'status', uid: r.mk_id, name: displayName(r), text: 'a publié un statut' }));
      items.sort((a, b) => b.ts - a.ts);
      return json({ ok: true, items: items.slice(0, 80) });
    }

    let room = rooms[body.room], peer = null, gctx = null;
    if (!room && parseGroupRoom(body.room)) {
      const gg = await groupByRoom(db, body.room);
      if (!gg) return json({ ok: false, reason: 'room', error: 'Ce groupe n\u2019existe plus.' }, 404);
      gctx = await groupCtx(db, gg, phone, isOwner);
      if (!gctx.access) return json({ ok: false, reason: gctx.blocked ? 'blocked' : 'not-member', until: gctx.blockedUntil || 0, error: gctx.blocked ? blockMessage(gctx.blockedUntil) : 'Tu n\u2019es plus dans ce groupe.' }, 403);
      room = groupRoom(gg.id);
    }
    if (body.room === 'group' && room) { gctx = await groupCtx(db, await ensureOfficial(db), phone, isOwner); }
    const isGrp = body.room === 'group' || !!gctx;
    if (!room && /^dm:/i.test(String(body.room || ''))) {
      peer = await userByUid(db, String(body.room).slice(3));
      const ok = peer && peer.active && peer.phone !== phone && await db.prepare('SELECT 1 AS c FROM mk_contacts WHERE uid = ? AND other = ?').bind(myUid, peer.mk_id).first();
      if (!ok) return json({ ok: false, reason: 'contact', error: 'Ajoute d\u2019abord cet enseignant à tes contacts.' }, 404);
      room = dmRoom(myUid, peer.mk_id);
    }
    if (!room) return json({ ok: false, reason: 'room' }, 400);
    rt.room = room; rt.action = action; rt.phone = phone;
    if (action === 'rt-ticket') {   // jeton à usage unique pour ouvrir la connexion temps réel de CE salon (accès déjà vérifié ci-dessus)
      if (!env.MK_HUB) return json({ ok: false, reason: 'rt-off' });
      if (!rtReady) { await db.prepare('CREATE TABLE IF NOT EXISTS mk_rt (token TEXT PRIMARY KEY, room TEXT NOT NULL, exp INTEGER NOT NULL)').run(); rtReady = true; }
      const raw = crypto.getRandomValues(new Uint8Array(24)), token = Array.from(raw).map(b => b.toString(16).padStart(2, '0')).join('');
      await db.prepare('INSERT INTO mk_rt (token, room, exp) VALUES (?,?,?)').bind(token, room, Date.now() + 60000).run();
      const clean = db.prepare('DELETE FROM mk_rt WHERE exp < ?').bind(Date.now() - 60000).run().catch(() => {});
      if (context.waitUntil) context.waitUntil(clean);
      return json({ ok: true, token });
    }

    if (action === 'vote') {
      if (!isGrp) return json({ ok: false, reason: 'room' }, 400);
      if (!joined) return json({ ok: false, reason: 'not-member', error: 'Rejoins d\u2019abord le groupe.' }, 403);
      const id = Number(body.id) || 0, opt = Math.trunc(Number(body.opt));
      const pm = await db.prepare("SELECT id, text FROM mk_msgs WHERE id = ? AND room = ? AND kind = 'poll' AND deleted = 0").bind(id, room).first();
      if (!pm) return json({ ok: false, reason: 'notfound', error: 'Ce sondage n\u2019existe plus.' }, 404);
      const n = parsePoll(pm.text).o.length;
      if (opt === -1) await db.prepare('DELETE FROM mk_votes WHERE msg_id = ? AND phone = ?').bind(id, phone).run();
      else if (opt >= 0 && opt < n) await db.prepare('INSERT OR REPLACE INTO mk_votes (msg_id, phone, opt, ts) VALUES (?,?,?,?)').bind(id, phone, opt, Date.now()).run();
      else return json({ ok: false, reason: 'opt' }, 400);
      const st = (await pollStates(db, room, phone, 'public'))[id];
      return json({ ok: true, id, poll: st || null });
    }
    if (body.room === 'group' && !joined) return json({ ok: false, reason: 'not-member', error: 'Rejoins d\u2019abord le groupe.' }, 403);

    if (action === 'export') {
      // export de la conversation en texte (1500 derniers messages maximum), avec les mêmes droits que la lecture
      if (await rateHit(db, 'export:' + phone, 10, 3600000)) return json({ ok: false, error: 'Trop d\u2019exports pour le moment. Réessaie plus tard.' }, 429);
      const rows0 = ((await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 AND (exp = 0 OR exp > ?) ORDER BY id DESC LIMIT 1500').bind(room, Date.now()).all()).results || []).reverse();
      const blkX = isGrp ? await blockedBy(db, phone) : new Set();
      const clrX = Number(body.clr) || 0;
      const fmtX = ts => { try { return new Date(ts).toLocaleString('fr-FR', { timeZone: 'Africa/Porto-Novo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(ts).toISOString(); } };
      const rowsX = rows0.filter(r => r.id > clrX && !blkX.has(r.phone));
      const lines = rowsX.map(r => '[' + fmtX(r.ts) + '] ' + (r.phone === phone && r.role !== 'admin' ? 'Moi' : (r.role === 'admin' ? 'Administrateur' : (r.name || 'Enseignant'))) + ' : ' + ((!r.kind || r.kind === 'text') && String(r.text).indexOf('e2e1:') === 0 ? r.text : previewOf(r)).replace(/\r?\n/g, '\n    '));
      const titleX = gctx ? gctx.g.name : (peer ? displayName(peer) : 'Administrateur');
      const head = 'Mr KINVOS — ' + titleX + '\nExporté le ' + fmtX(Date.now()) + ' · ' + rowsX.length + ' message' + (rowsX.length > 1 ? 's' : '') + '\n' + '-'.repeat(32) + '\n';
      return json({ ok: true, title: titleX, count: rowsX.length, text: head + (lines.length ? lines.join('\n') : '(aucun message)') + '\n' });
    }

    if (action === 'typing') {
      if (body.stop) await db.prepare('DELETE FROM mk_typing WHERE room = ? AND phone = ?').bind(room, phone).run().catch(() => {});
      else if (!myHidden && !(body.room === 'group' && block)) await setTyping(db, room, phone, displayName(user)).catch(() => {});
      return json({ ok: true });
    }

    if (action === 'list') {
      // « light » : sondage rapide (toutes les ~2,5 s) = seulement les nouveaux messages, suppressions, « écrit… » et « Vu » ;
      // la version complète (réactions, sondages, épinglé, présence) est demandée de temps en temps seulement.
      const after = Number(body.after) || 0;
      const light = !!body.light && after > 0;
      const now = Date.now(), isAdminRoom = body.room === 'admin';
      const rowsP = listAfter(db, room, body.after).then(r => r.filter(x => !x.deleted));
      const delP = after > 0
        ? db.prepare('SELECT id FROM mk_msgs WHERE room = ? AND deleted = 1 ORDER BY id DESC LIMIT 30').bind(room).all().then(r => (r.results || []).map(x => x.id))
        : Promise.resolve([]);
      const full = isGrp && !light;
      const pinP = full ? db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND pinned = 1 AND deleted = 0 ORDER BY id DESC LIMIT 1').bind(room).first() : Promise.resolve(null);
      const pollsP = full ? pollStates(db, room, phone, 'public') : Promise.resolve({});
      const typingP = myHidden ? Promise.resolve([]) : typingIn(db, room, phone);
      const presP = (full && !myHidden)
        ? (body.room === 'group'
          ? db.prepare('SELECT u.mk_id AS id, p.ts AS ts FROM mk_presence p JOIN mk_members m ON m.phone = p.phone JOIN users u ON u.phone = p.phone WHERE p.ts > ? AND COALESCE(p.hidden, 0) = 0 AND u.mk_id IS NOT NULL AND p.phone != ? LIMIT 300').bind(now - 120000, phone).all()
          : db.prepare("SELECT u.mk_id AS id, p.ts AS ts FROM mk_presence p JOIN mk_gmembers m ON m.phone = p.phone AND m.gid = ? AND m.st = 'in' JOIN users u ON u.phone = p.phone WHERE p.ts > ? AND COALESCE(p.hidden, 0) = 0 AND u.mk_id IS NOT NULL AND p.phone != ? LIMIT 300").bind(gctx.g.id, now - 120000, phone).all())
        : Promise.resolve(null);
      const rxP = light ? Promise.resolve(null)
        : db.prepare('SELECT r.msg_id AS id, r.emoji AS e, r.phone AS p FROM mk_reacts r JOIN mk_msgs m ON m.id = r.msg_id WHERE m.room = ? AND m.id > (SELECT COALESCE(MAX(id), 0) - 300 FROM mk_msgs WHERE room = ?)').bind(room, room).all();
      // présence, « Vu » : discussions privées et discussion avec l'administrateur
      const peerP = (peer || isAdminRoom) ? (async () => {
        const rs = await rowsP;
        if (rs.length) await db.prepare('INSERT INTO mk_reads (who, room, last_id) VALUES (?,?,?) ON CONFLICT(who, room) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)').bind(phone, room, rs[rs.length - 1].id).run();
        const [pi, rd] = await Promise.all([
          peer ? presInfo(db, peer.phone) : presInfo(db, ADMIN_PRES),
          db.prepare('SELECT last_id FROM mk_reads WHERE who = ? AND room = ?').bind(peer ? peer.phone : 'admin', room).first()
        ]);
        return { ago: vis(pi.ago, pi.hidden), read: (myHidden || pi.hidden) ? -1 : (rd ? rd.last_id : 0) };
      })() : Promise.resolve(null);
      // « Lu » dans les groupes : je note jusqu'où j'ai lu, et je renvoie le dernier message lu par un autre membre (-1 = mon statut est masqué)
      const greadP = isGrp ? (async () => {
        if (myHidden) return -1;
        const rs = await rowsP;
        if (rs.length) await db.prepare('INSERT INTO mk_reads (who, room, last_id) VALUES (?,?,?) ON CONFLICT(who, room) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)').bind(phone, room, rs[rs.length - 1].id).run();
        const rd = await db.prepare('SELECT MAX(last_id) AS m FROM mk_reads WHERE room = ? AND who <> ? AND who <> ?').bind(room, phone, 'admin').first();
        return rd && rd.m ? Number(rd.m) : 0;
      })().catch(() => null) : Promise.resolve(null);
      const editP = db.prepare('SELECT id, text, edited FROM mk_msgs WHERE room = ? AND edited > 0 AND deleted = 0 ORDER BY id DESC LIMIT 20').bind(room).all();
      const blkP = isGrp ? blockedBy(db, phone) : Promise.resolve(new Set());
      const [rows0, delRows, pr0, polls, typing, presRows, rxRes, peerOut, editRes, blk, greadOut] = await Promise.all([rowsP, delP, pinP, pollsP, typingP, presP, rxP, peerP, editP, blkP, greadP]);
      const rows = blk.size ? rows0.filter(r => !blk.has(r.phone)) : rows0;   // messages des comptes que j'ai bloqués : masqués
      // trois lectures indépendantes : lancées ensemble (avant : l'une après l'autre)
      const [uids, pinUids, memCnt] = await Promise.all([
        uidsFor(db, rows.filter(r => r.role === 'user' && r.phone !== phone).map(r => r.phone)),
        (!light && pr0) ? uidsFor(db, [pr0.phone]) : Promise.resolve(null),
        (!light && gctx) ? memberCount(db, gctx.g) : Promise.resolve(0)
      ]);
      let pres = null;
      if (presRows) { pres = {}; for (const r of (presRows.results || [])) pres[r.id] = agoOf(r.ts, now); }
      const out = { ok: true, light, peer: peerOut, gread: greadOut, typing, messages: rows.map(r => outFor(r, phone, uids)), deleted: delRows, edits: ((editRes && editRes.results) || []).map(e => ({ id: e.id, text: e.text, edited: e.edited })) };
      if (!light) {
        const reacts = {};
        for (const r of ((rxRes && rxRes.results) || [])) { const o = reacts[r.id] || (reacts[r.id] = { c: {}, mine: '' }); o.c[r.e] = (o.c[r.e] || 0) + 1; if (r.p === phone) o.mine = r.e; }
        out.reacts = reacts; out.pres = pres; out.polls = polls;
        out.pinned = pr0 ? outFor(pr0, phone, pinUids || {}) : null;
        out.gperm = gctx ? { susp: gctx.suspended ? (gctx.suspUntil || -1) : 0, can: gctx.can, admin: gctx.admin, owner: gctx.owner, name: gctx.g.name, photo: gctx.g.photo || '', members: memCnt } : null;
      }
      return json(out);
    }

    if (action === 'msg-edit') {
      const id = Number(body.id) || 0, t = cleanText(body.text);
      if (!t) return json({ ok: false, reason: 'empty', error: 'Le message ne peut pas être vide.' }, 400);
      const m = await db.prepare("SELECT * FROM mk_msgs WHERE id = ? AND room = ? AND phone = ? AND role = 'user' AND kind = 'text' AND deleted = 0").bind(id, room, phone).first();
      if (!m) return json({ ok: false, reason: 'msg', error: 'Seuls tes messages texte peuvent être modifiés.' }, 404);
      if (String(m.text).indexOf('e2e1:') === 0) return json({ ok: false, reason: 'enc', error: 'Un message chiffré ne peut pas être modifié.' }, 400);
      if (Date.now() - m.ts > 24 * 3600000) return json({ ok: false, reason: 'late', error: 'Un message ne peut plus être modifié après 24 heures.' }, 403);
      const at = Date.now();
      await db.prepare('UPDATE mk_msgs SET text = ?, edited = ? WHERE id = ?').bind(t, at, id).run();
      return json({ ok: true, message: outFor({ ...m, text: t, edited: at }, phone, {}) });
    }
    if (action === 'msg-search') {
      const q = String(body.q || '').trim().toLowerCase().replace(/[%_\\]/g, ' ').slice(0, 60);
      if (q.length < 2) return json({ ok: true, results: [] });
      const rows = (await db.prepare("SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 AND kind IN ('text','file','image','video') AND text NOT LIKE 'e2e1:%' AND lower(text) LIKE ? AND (exp = 0 OR exp > ?) ORDER BY id DESC LIMIT 40").bind(room, '%' + q + '%', Date.now()).all()).results || [];
      const blk = isGrp ? await blockedBy(db, phone) : new Set();
      const shown = rows.filter(r => !blk.has(r.phone));
      const uids = await uidsFor(db, shown.filter(r => r.role === 'user' && r.phone !== phone).map(r => r.phone));
      return json({ ok: true, results: shown.map(r => outFor(r, phone, uids)) });
    }

    if (action === 'react') {
      const id = Number(body.id) || 0, emo = String(body.emoji || '').trim().slice(0, 16);
      const okMsg = await db.prepare('SELECT id FROM mk_msgs WHERE id = ? AND room = ? AND deleted = 0').bind(id, room).first();
      if (!okMsg || !emo) return json({ ok: false, reason: 'msg' }, 400);
      const had = await db.prepare('SELECT emoji FROM mk_reacts WHERE msg_id = ? AND phone = ?').bind(id, phone).first();
      if (had && had.emoji === emo) await db.prepare('DELETE FROM mk_reacts WHERE msg_id = ? AND phone = ?').bind(id, phone).run();
      else await db.prepare('INSERT INTO mk_reacts (msg_id, phone, emoji, ts) VALUES (?,?,?,?) ON CONFLICT(msg_id, phone) DO UPDATE SET emoji = excluded.emoji, ts = excluded.ts').bind(id, phone, emo, Date.now()).run();
      return json({ ok: true });
    }
    if (action === 'msg-delete') {
      if (isOwner || (gctx && gctx.can.del)) await db.prepare('UPDATE mk_msgs SET deleted = 1 WHERE id = ? AND room = ?').bind(Number(body.id) || 0, room).run();
      else await db.prepare("UPDATE mk_msgs SET deleted = 1 WHERE id = ? AND room = ? AND phone = ? AND role = 'user'").bind(Number(body.id) || 0, room, phone).run();
      return json({ ok: true });
    }
    if (action === 'msg-pin') {
      if (!gctx || !gctx.can.pin) return json({ ok: false, error: 'Réservé à l\u2019administrateur du groupe.' }, 403);
      const pid = Number(body.id) || 0;
      await db.prepare('UPDATE mk_msgs SET pinned = 0 WHERE room = ?').bind(room).run();
      if (body.on && pid) await db.prepare('UPDATE mk_msgs SET pinned = 1 WHERE id = ? AND room = ?').bind(pid, room).run();
      return json({ ok: true });
    }

    if (action === 'send') {
      if (body.kind === 'video') return json({ ok: false, reason: 'kind', error: 'L\u2019envoi de vidéos n\u2019est plus disponible.' }, 400);
      const kind = ['image', 'voice', 'file', 'poll'].includes(body.kind) ? body.kind : 'text';
      let text = cleanText(body.text);
      let media = '';
      if (kind === 'poll') {
        if (!isGrp) return json({ ok: false, reason: 'room', error: 'Un sondage ne peut être envoyé que dans un groupe.' }, 400);
        const q = String(body.question || '').replace(/\s+/g, ' ').trim().slice(0, 200);
        const opts = (Array.isArray(body.options) ? body.options : []).map(o => String(o == null ? '' : o).replace(/\s+/g, ' ').trim().slice(0, 80)).filter(Boolean).slice(0, 6);
        if (!q || opts.length < 2) return json({ ok: false, reason: 'empty', error: 'Écris la question et au moins 2 choix.' }, 400);
        text = JSON.stringify({ q, o: opts });
      } else if (kind === 'text') {
        if (!text) return json({ ok: false, reason: 'empty' }, 400);
      } else {
        media = String(body.media || '');
        if (!(await checkMedia(db, media, phone, kind))) return json({ ok: false, reason: 'media', error: 'Fichier introuvable. Réessaie l\u2019envoi.' }, 400);
      }
      if (gctx) {
        const okSend = kind === 'poll' ? gctx.can.poll : (kind === 'text' ? gctx.can.send : gctx.can.media);
        if (!okSend && gctx.suspended) return json({ ok: false, reason: 'suspended', error: 'Ce groupe est suspendu par l\u2019administrateur : lecture seule.' }, 403);
        if (!okSend) return json({ ok: false, reason: 'rights', error: kind === 'text' ? 'Seuls les administrateurs peuvent écrire dans ce groupe.' : (kind === 'poll' ? 'Seuls les administrateurs peuvent créer un sondage dans ce groupe.' : 'Seuls les administrateurs peuvent envoyer des photos, documents ou vocaux dans ce groupe.') }, 403);
      }
      const now = Date.now();
      if (peer) {
        if (await blockedEither(db, phone, peer.phone)) return json({ ok: false, reason: 'peerblock', error: 'Tu ne peux pas écrire à cet enseignant.' }, 403);
        const pf = await prefsOf(db, peer.phone);
        if (pf.who_msg === 'contacts') {
          const known = await db.prepare('SELECT 1 AS x FROM mk_contacts WHERE uid = ? AND other = ?').bind(peer.mk_id, myUid).first();
          if (!known) return json({ ok: false, reason: 'privacy', error: 'Cet enseignant n’accepte que les messages de ses contacts.' }, 403);
        }
      }
      const ttl = [3600, 86400, 604800].includes(Number(body.ttl)) ? Number(body.ttl) : 0;   // message temporaire : 1 h, 24 h ou 7 jours
      const [recent, reply] = await Promise.all([
        db.prepare('SELECT COUNT(*) AS n FROM mk_msgs WHERE phone = ? AND role = ? AND ts > ?').bind(phone, 'user', now - 60000).first(),
        buildReply(db, room, body.reply)
      ]);
      if (recent && recent.n >= 20) return json({ ok: false, reason: 'rate', error: 'Trop de messages en une minute. Patiente un instant.' }, 429);
      const m = await insertMsg(db, { room, phone, name: isOwner ? 'Administrateur' : displayName(user), role: 'user', text: kind === 'voice' ? '' : text, ts: now, k: String(body.k || '').slice(0, 60), kind, media, dur: body.dur, reply, exp: ttl ? now + ttl * 1000 : 0 });
      if (peer) await db.prepare('INSERT OR IGNORE INTO mk_contacts (uid, other, ts) VALUES (?,?,?)').bind(peer.mk_id, myUid, now).run();
      // notification push (bandeau sur le téléphone du destinataire) ; pas pour un renvoi déjà enregistré (m.deleted défini = doublon)
      if (m.deleted === undefined && (isGrp || peer)) {
        const job = notifyChat(env, db, m, { room: body.room === 'group' ? 'group' : (gctx ? 'g' : 'dm'), gid: gctx ? gctx.g.id : 0, groupName: gctx ? gctx.g.name : '', senderPhone: phone, senderName: isOwner ? 'Administrateur' : displayName(user), toPhone: peer ? peer.phone : '', roomKey: peer ? 'dm:' + myUid : (gctx && !gctx.g.official ? groupRoom(gctx.g.id) : 'group') });
        if (context.waitUntil) context.waitUntil(job);
      }
      return json({ ok: true, message: outFor(m, phone, {}) });
    }

    return json({ ok: false, reason: 'action' }, 400);
  } catch (err) {
    return json({ ok: false, error: 'Erreur messagerie : ' + err.message }, 500);
  }
}
