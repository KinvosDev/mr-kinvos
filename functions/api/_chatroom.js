/* Mr KINVOS — messagerie (décembre 2026) : groupe unique de tous les utilisateurs + discussion avec l'administrateur.
   Tables D1 créées au besoin (CREATE TABLE IF NOT EXISTS) : aucune migration à lancer.
   Salons : « group » (tous les comptes) et « admin:<identifiant du compte> » (un compte <-> l'administrateur). */
export const GROUP = 'group';
export const MAX_TEXT = 2000;
export const KEEP_PER_ROOM = 1500;

let ready = false;
export async function ensureChatTables(db) {
  if (ready) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS mk_msgs (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    room    TEXT NOT NULL,
    phone   TEXT NOT NULL,
    name    TEXT NOT NULL DEFAULT '',
    role    TEXT NOT NULL DEFAULT 'user',
    text    TEXT NOT NULL,
    ts      INTEGER NOT NULL,
    k       TEXT NOT NULL DEFAULT '',
    deleted INTEGER NOT NULL DEFAULT 0
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS mk_msgs_room ON mk_msgs (room, id)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS mk_msgs_k ON mk_msgs (room, phone, k)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_reads (who TEXT NOT NULL, room TEXT NOT NULL, last_id INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (who, room))').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_members (phone TEXT PRIMARY KEY, ts INTEGER NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_mutes (phone TEXT PRIMARY KEY, ts INTEGER NOT NULL)').run();
  // présence : dernière activité de chaque enseignant dans l'application (statut « en ligne » / « actif il y a … »)
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_presence (phone TEXT PRIMARY KEY, ts INTEGER NOT NULL)').run();
  try { await db.prepare('ALTER TABLE mk_presence ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0').run(); } catch (e) { /* déjà présente */ }
  // « est en train d'écrire… » : dernière frappe par salon et par compte
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_typing (room TEXT NOT NULL, phone TEXT NOT NULL, name TEXT NOT NULL DEFAULT \'\', ts INTEGER NOT NULL, PRIMARY KEY (room, phone))').run();
  // identifiant public du compte (MK-XXXXXX) : donné par le système, modifiable uniquement par l'administrateur
  try { await db.prepare('ALTER TABLE users ADD COLUMN mk_id TEXT').run(); } catch (e) { /* déjà présente */ }
  try { await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS users_mk_id ON users (mk_id)').run(); } catch (e) { /* ignoré */ }
  // contacts : « uid » a ajouté « other » (identifiants MK-…) ; la discussion privée est ensuite visible des deux côtés
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_contacts (uid TEXT NOT NULL, other TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (uid, other))').run();
  // sondages : un vote par compte et par sondage (le sondage est un message de kind « poll »)
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_votes (msg_id INTEGER NOT NULL, phone TEXT NOT NULL, opt INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (msg_id, phone))').run();
  // Colonnes ajoutées après coup (photo / vocal / message épinglé) : chaque ALTER échoue sans gravité si la colonne existe déjà.
  for (const ddl of [
    "ALTER TABLE mk_msgs ADD COLUMN kind TEXT NOT NULL DEFAULT 'text'",
    "ALTER TABLE mk_msgs ADD COLUMN media TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE mk_msgs ADD COLUMN dur INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE mk_msgs ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0",
    // réponse à un message (décembre 2026) : id du message cité + copie de son auteur et d'un extrait de son contenu
    "ALTER TABLE mk_msgs ADD COLUMN reply_id INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE mk_msgs ADD COLUMN reply_name TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE mk_msgs ADD COLUMN reply_text TEXT NOT NULL DEFAULT ''",
    // blocage temporaire du groupe (décembre 2026) : date de fin en ms, 0 = sans limite
    "ALTER TABLE mk_mutes ADD COLUMN until INTEGER NOT NULL DEFAULT 0"
  ]) { try { await db.prepare(ddl).run(); } catch (e) { /* déjà présente */ } }
  await db.prepare('CREATE TABLE IF NOT EXISTS mk_media (id TEXT PRIMARY KEY, phone TEXT NOT NULL, kind TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL)').run();
  ready = true;
}

/* Médias : « image » (photo) ou « voice » (message vocal), stockés dans R2 sous chat/<id>. */
export const MEDIA_MAX = 3 * 1024 * 1024;
export const MEDIA_MAX_VOICE = 8 * 1024 * 1024; // vocal jusqu'à 5 min, même si l'appareil ignore le débit demandé
export const MEDIA_MIMES = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  file: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain', 'text/csv'],
  voice: ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/x-m4a', 'audio/m4a', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/3gpp', 'video/mp4', 'video/webm']
};
export function cleanMime(m) { return String(m || '').split(';')[0].trim().toLowerCase(); }
export function mediaKey(id) { return 'chat/' + id; }
export function previewOf(r) {
  if (r && r.kind === 'poll') return '\uD83D\uDCCA Sondage : ' + (parsePoll(r.text).q || '');
  if (r && r.kind === 'file') return '\uD83D\uDCC4 Document : ' + (r.text || '');
  if (r && r.kind === 'image') return '\uD83D\uDCF7 Photo' + (r.text ? ' : ' + r.text : '');
  if (r && r.kind === 'voice') return '\uD83C\uDFA4 Message vocal';
  return (r && r.text) || '';
}
/* Vérifie qu'un média a bien été téléversé par ce compte (empêche de référencer le fichier d'un autre). */
export async function checkMedia(db, id, phone, kind) {
  id = String(id || '');
  if (!/^[0-9a-f]{32}$/.test(id)) return false;
  const r = await db.prepare('SELECT 1 AS ok FROM mk_media WHERE id = ? AND phone = ? AND kind = ?').bind(id, phone, kind).first();
  return !!r;
}

export function adminRoom(phone) { return 'admin:' + phone; }

/* « Prénom N. » : on n'affiche jamais le nom complet dans le groupe. */
export function displayName(u) {
  const p = String(u.prenom || '').trim(), n = String(u.nom || '').trim();
  if (p && n) return p + ' ' + n.charAt(0).toUpperCase() + '.';
  return p || n || 'Enseignant';
}

export function cleanText(t) {
  return String(t == null ? '' : t).replace(/\r\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, MAX_TEXT);
}

/* Sondage : le message stocke { q, o:[options] } en JSON dans « text ». */
export const POLL_MAX_OPTS = 6;
export function parsePoll(t) {
  try { const j = JSON.parse(t); if (j && typeof j.q === 'string' && Array.isArray(j.o)) return { q: j.q, o: j.o.map(String) }; } catch (e) { /* ignoré */ }
  return { q: '', o: [] };
}

/* Blocage du groupe : renvoie { until } tant qu'il est actif (until = 0 : sans limite), sinon null. Un blocage échu est supprimé. */
export async function getBlock(db, phone) {
  const r = await db.prepare('SELECT phone, ts, until FROM mk_mutes WHERE phone = ?').bind(phone).first();
  if (!r) return null;
  const until = Number(r.until) || 0;
  if (until > 0 && until <= Date.now()) { await db.prepare('DELETE FROM mk_mutes WHERE phone = ?').bind(phone).run().catch(() => {}); return null; }
  return { until };
}
/* Comptes bloqués en ce moment : { phone: until } (les blocages échus sont nettoyés). */
export async function activeBlocks(db) {
  await db.prepare('DELETE FROM mk_mutes WHERE until > 0 AND until <= ?').bind(Date.now()).run().catch(() => {});
  const rows = (await db.prepare('SELECT phone, until FROM mk_mutes').all()).results || [];
  const o = {}; rows.forEach(r => { o[r.phone] = Number(r.until) || 0; });
  return o;
}
export function blockMessage(until) {
  if (!until) return "L'administrateur a suspendu ton accès au groupe.";
  const d = new Date(until + 3600000); // heure du Bénin (UTC+1)
  const p = n => String(n).padStart(2, '0');
  return "L'administrateur a suspendu ton accès au groupe jusqu'au " + p(d.getUTCDate()) + '/' + p(d.getUTCMonth() + 1) + ' à ' + p(d.getUTCHours()) + 'h' + p(d.getUTCMinutes()) + '.';
}

/* État des sondages récents d'un salon : { id: { counts:[...], total, mine } } (+ votants par option si withVoters). */
export async function pollStates(db, room, phone, withVoters) {
  const polls = (await db.prepare("SELECT id, text FROM mk_msgs WHERE room = ? AND kind = 'poll' AND deleted = 0 ORDER BY id DESC LIMIT 30").bind(room).all()).results || [];
  const out = {};
  if (!polls.length) return out;
  const ids = polls.map(p => p.id);
  const votes = (await db.prepare('SELECT v.msg_id AS msg_id, v.phone AS phone, v.opt AS opt, u.prenom AS prenom, u.nom AS nom FROM mk_votes v LEFT JOIN users u ON u.phone = v.phone WHERE v.msg_id IN (' + ids.map(() => '?').join(',') + ')').bind(...ids).all()).results || [];
  for (const p of polls) {
    const n = parsePoll(p.text).o.length;
    out[p.id] = { counts: new Array(n).fill(0), total: 0, mine: -1 };
    if (withVoters) out[p.id].voters = Array.from({ length: n }, () => []);
  }
  for (const v of votes) {
    const st = out[v.msg_id]; if (!st || v.opt < 0 || v.opt >= st.counts.length) continue;
    st.counts[v.opt]++; st.total++;
    if (phone && v.phone === phone) st.mine = v.opt;
    if (withVoters) st.voters[v.opt].push(((v.prenom || '') + ' ' + (v.nom || '')).trim() || v.phone);
  }
  return out;
}
export function rowOut(r) {
  const o = { id: r.id, phone: r.phone, name: r.name, role: r.role, text: r.text, ts: r.ts, k: r.k, kind: r.kind || 'text', media: r.media || '', dur: r.dur || 0, pinned: r.pinned ? 1 : 0 };
  if (o.kind === 'poll') { const pl = parsePoll(r.text); o.poll = pl; o.text = pl.q; }
  if (r.reply_id) o.reply = { id: r.reply_id, name: r.reply_name || '', text: r.reply_text || '' };
  return o;
}

/* Message cité : on vérifie qu'il est bien dans le même salon, puis on garde une copie de l'auteur et d'un extrait
   (le message cité reste lisible même s'il est supprimé ensuite). Renvoie { id, name, text } ou null. */
export async function buildReply(db, room, id) {
  id = Number(id) || 0;
  if (!id) return null;
  const r = await db.prepare('SELECT id, name, role, text, kind FROM mk_msgs WHERE id = ? AND room = ? AND deleted = 0').bind(id, room).first();
  if (!r) return null;
  const txt = previewOf(r).replace(/\s+/g, ' ').trim().slice(0, 140);
  return { id: r.id, name: String(r.role === 'admin' ? 'Administrateur' : (r.name || '')).slice(0, 60), text: txt };
}

export async function insertMsg(db, m) {
  if (m.k) {
    const dup = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND phone = ? AND k = ?').bind(m.room, m.phone, m.k).first();
    if (dup) return dup;
  }
  const rp = m.reply || null;
  const r = await db.prepare('INSERT INTO mk_msgs (room, phone, name, role, text, ts, k, kind, media, dur, reply_id, reply_name, reply_text) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(m.room, m.phone, m.name, m.role, m.text, m.ts, m.k || '', m.kind || 'text', m.media || '', Math.max(0, Math.min(600, Number(m.dur) || 0)), rp ? rp.id : 0, rp ? rp.name : '', rp ? rp.text : '').run();
  const id = r.meta && r.meta.last_row_id;
  // Nettoyage occasionnel : on ne garde que les derniers messages d'un salon.
  if (id && id % 50 === 0) {
    await db.prepare('DELETE FROM mk_msgs WHERE room = ? AND id <= ?').bind(m.room, id - KEEP_PER_ROOM).run().catch(() => {});
  }
  return { id, ...m, reply_id: rp ? rp.id : 0, reply_name: rp ? rp.name : '', reply_text: rp ? rp.text : '' };
}

export async function listAfter(db, room, after, limit = 80) {
  after = Number(after) || 0;
  let rows;
  if (after > 0) {
    rows = (await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND id > ? ORDER BY id ASC LIMIT ?').bind(room, after, 200).all()).results || [];
  } else {
    rows = ((await db.prepare('SELECT * FROM mk_msgs WHERE room = ? ORDER BY id DESC LIMIT ?').bind(room, limit).all()).results || []).reverse();
  }
  return rows;
}


/* ===== Identifiants de compte et discussions privées entre enseignants (décembre 2026) ===== */
const ID_ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans 0/O/1/I/L pour éviter les confusions à la dictée
export const UID_RE = /^[A-Z0-9][A-Z0-9-]{3,19}$/;
export function randomUid() {
  const a = new Uint8Array(6); crypto.getRandomValues(a);
  let t = 'MK-'; for (const x of a) t += ID_ALPHA[x % ID_ALPHA.length];
  return t;
}
/* Identifiant d'un compte : créé au premier besoin s'il n'existe pas encore. */
export async function ensureUid(db, phone) {
  const r = await db.prepare('SELECT mk_id FROM users WHERE phone = ?').bind(phone).first();
  if (!r) return '';
  if (r.mk_id) return r.mk_id;
  for (let i = 0; i < 8; i++) {
    try { await db.prepare("UPDATE users SET mk_id = ? WHERE phone = ? AND (mk_id IS NULL OR mk_id = '')").bind(randomUid(), phone).run(); } catch (e) { continue; }
    const c = await db.prepare('SELECT mk_id FROM users WHERE phone = ?').bind(phone).first();
    if (c && c.mk_id) return c.mk_id;
  }
  return '';
}
export async function uidsFor(db, phones) {
  const o = {};
  for (const p of Array.from(new Set(phones))) o[p] = await ensureUid(db, p);
  return o;
}
export async function userByUid(db, uid) {
  uid = String(uid || '').trim().toUpperCase();
  if (!UID_RE.test(uid)) return null;
  return await db.prepare('SELECT phone, nom, prenom, active, mk_id FROM users WHERE mk_id = ?').bind(uid).first();
}
/* Présence : on n'écrit que si la dernière mise à jour a plus de 8 s (limite les écritures D1). */
export async function touchPresence(db, phone) {
  const now = Date.now();
  await db.prepare('INSERT INTO mk_presence (phone, ts) VALUES (?, ?) ON CONFLICT(phone) DO UPDATE SET ts = excluded.ts WHERE mk_presence.ts < excluded.ts - 8000').bind(phone, now).run();
}
/* Âge (en secondes) de la dernière activité, ou null si ce compte n'a jamais été vu. */
export function agoOf(ts, now) {
  const t = Number(ts) || 0;
  return t > 0 ? Math.max(0, Math.round(((now || Date.now()) - t) / 1000)) : null;
}
export const ADMIN_PRES = '__admin__';
/* Masquer son statut : ni « en ligne », ni « écrit… », ni « Vu » pour les autres — et on ne voit pas non plus celui des autres. */
export async function setHidden(db, phone, on) {
  await db.prepare('INSERT INTO mk_presence (phone, ts, hidden) VALUES (?, ?, ?) ON CONFLICT(phone) DO UPDATE SET hidden = excluded.hidden').bind(phone, Date.now(), on ? 1 : 0).run();
}
export async function presInfo(db, phone) {
  const r = await db.prepare('SELECT ts, hidden FROM mk_presence WHERE phone = ?').bind(phone).first();
  return { ago: agoOf(r && r.ts), hidden: !!(r && r.hidden) };
}
export async function setTyping(db, room, phone, name) {
  const now = Date.now();
  await db.prepare('INSERT INTO mk_typing (room, phone, name, ts) VALUES (?,?,?,?) ON CONFLICT(room, phone) DO UPDATE SET ts = excluded.ts, name = excluded.name WHERE mk_typing.ts < excluded.ts - 2000').bind(room, phone, String(name || '').slice(0, 60), now).run();
}
/* Noms de ceux qui écrivent dans ce salon depuis moins de 6 s (sauf « exceptPhone »). */
export async function typingIn(db, room, exceptPhone) {
  const rows = (await db.prepare('SELECT name FROM mk_typing WHERE room = ? AND phone != ? AND ts > ? ORDER BY ts DESC LIMIT 3').bind(room, exceptPhone, Date.now() - 6000).all()).results || [];
  return Array.from(new Set(rows.map(r => r.name).filter(Boolean)));
}
export async function presenceOf(db, phone) {
  const r = await db.prepare('SELECT ts FROM mk_presence WHERE phone = ?').bind(phone).first();
  return agoOf(r && r.ts);
}
export function dmRoom(a, b) { return 'dm:' + [a, b].sort().join(':'); }
/* Message tel que le voit un autre enseignant : jamais le numéro de téléphone de l'auteur, seulement « u:<identifiant> ». */
export function outFor(r, me, uids) {
  const o = rowOut(r);
  if (o.role === 'user' && o.phone !== me) o.phone = 'u:' + ((uids && uids[r.phone]) || '');
  return o;
}
