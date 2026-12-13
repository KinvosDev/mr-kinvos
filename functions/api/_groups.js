/* Mr KINVOS — groupes de discussion (décembre 2026).
   - Groupe officiel « Groupe Mr KINVOS » : salon « group » (tables historiques mk_members / mk_msgs), tous les comptes en font partie, on ne le quitte pas.
   - Autres groupes : salon « g:<id> » ; créés uniquement par le propriétaire ; 500 membres au maximum ; public (cherchable) ou privé (lien d'invitation / ajout).
   Tables D1 créées au besoin : aucune migration à lancer.
   Rôles : propriétaire (droits illimités, seul à modifier les infos du groupe), administrateurs nommés par lui avec des droits au choix, membres.
   Droits des membres réglables par groupe : qui écrit, qui envoie photos/documents/vocaux, qui crée des sondages, qui ajoute des membres. */
import { displayName, insertMsg, ensureUid, userByUid } from './_chatroom.js';

export const GROUP_MAX = 500;
export const R = { ADD: 1, REMOVE: 2, DELETE: 4, PIN: 8, APPROVE: 16, LINK: 32, SETTINGS: 64 };
export const R_ALL = 127;
export const NAME_MAX = 60, DESCR_MAX = 500;

let gReady = false;
export async function ensureGroupTables(db) {
  if (gReady) return;
  const st = [];
  st.push(db.prepare(`CREATE TABLE IF NOT EXISTS mk_groups (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT NOT NULL,
    descr    TEXT NOT NULL DEFAULT '',
    photo    TEXT NOT NULL DEFAULT '',
    vis      TEXT NOT NULL DEFAULT 'public',
    approval INTEGER NOT NULL DEFAULT 0,
    official INTEGER NOT NULL DEFAULT 0,
    invite   TEXT NOT NULL DEFAULT '',
    s_send   TEXT NOT NULL DEFAULT 'all',
    s_media  TEXT NOT NULL DEFAULT 'all',
    s_poll   TEXT NOT NULL DEFAULT 'all',
    s_add    TEXT NOT NULL DEFAULT 'admins',
    created  INTEGER NOT NULL,
    creator  TEXT NOT NULL DEFAULT ''
  )`));
  st.push(db.prepare(`CREATE TABLE IF NOT EXISTS mk_gmembers (
    gid    INTEGER NOT NULL,
    phone  TEXT NOT NULL,
    st     TEXT NOT NULL DEFAULT 'in',
    role   TEXT NOT NULL DEFAULT 'member',
    rights INTEGER NOT NULL DEFAULT 0,
    ts     INTEGER NOT NULL,
    PRIMARY KEY (gid, phone)
  )`));
  st.push(db.prepare('CREATE INDEX IF NOT EXISTS mk_gmembers_phone ON mk_gmembers (phone, st)'));
  st.push(db.prepare("CREATE INDEX IF NOT EXISTS mk_groups_invite ON mk_groups (invite)"));
  await db.batch(st);
  // colonnes ajoutées plus tard (suspension de groupe, blocage temporaire d'un membre) : ignorées si elles existent déjà
  for (const sql of [
    'ALTER TABLE mk_groups ADD COLUMN susp_ts INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE mk_groups ADD COLUMN susp_until INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE mk_gmembers ADD COLUMN blk INTEGER NOT NULL DEFAULT 0'
  ]) { try { await db.prepare(sql).run(); } catch (e) { /* colonne déjà présente */ } }
  gReady = true;
}

/* Suspension d'un groupe par l'administrateur : lecture seule pour tout le monde sauf lui.
   susp_ts > 0 = suspendu ; susp_until = 0 : sans limite, sinon date de fin (levée automatiquement). */
export function groupSusp(g) {
  const ts = Number(g && g.susp_ts) || 0, until = Number(g && g.susp_until) || 0;
  if (!ts) return { on: false, until: 0 };
  if (until > 0 && until <= Date.now()) return { on: false, until: 0 };
  return { on: true, until };
}

/* L'administrateur (propriétaire) est membre de TOUS les groupes non officiels : ajouté d'office, administrateur avec tous les droits. */
export async function ensureOwnerInGroups(db, ownerPhone) {
  if (!ownerPhone) return;
  await db.prepare("INSERT INTO mk_gmembers (gid, phone, st, role, rights, ts, blk) SELECT id, ?, 'in', 'admin', ?, ?, 0 FROM mk_groups WHERE official = 0 AND id NOT IN (SELECT gid FROM mk_gmembers WHERE phone = ? AND st = 'in' AND role = 'admin' AND rights = ? AND blk = 0) ON CONFLICT(gid, phone) DO UPDATE SET st = 'in', role = 'admin', rights = excluded.rights, blk = 0")
    .bind(ownerPhone, R_ALL, Date.now(), ownerPhone, R_ALL).run();
}

export const groupRoom = id => 'g:' + id;
export function parseGroupRoom(r) {
  const m = /^g:(\d{1,9})$/.exec(String(r || ''));
  return m ? Number(m[1]) : 0;
}

export async function ensureOfficial(db) {
  let g = await db.prepare('SELECT * FROM mk_groups WHERE official = 1 LIMIT 1').first();
  if (!g) {
    await db.prepare("INSERT INTO mk_groups (name, descr, vis, official, created) VALUES (?,?,?,1,?)")
      .bind('Groupe Mr KINVOS', 'Tous les enseignants de l’application.', 'public', Date.now()).run();
    g = await db.prepare('SELECT * FROM mk_groups WHERE official = 1 LIMIT 1').first();
  }
  return g;
}
export async function loadGroup(db, id) {
  id = Number(id) || 0;
  if (!id) return null;
  return await db.prepare('SELECT * FROM mk_groups WHERE id = ?').bind(id).first();
}
export async function groupByRoom(db, room) {
  if (room === 'group') return await ensureOfficial(db);
  return await loadGroup(db, parseGroupRoom(room));
}
export const roomOfGroup = g => g.official ? 'group' : groupRoom(g.id);

export async function memberCount(db, g) {
  const r = g.official
    ? await db.prepare('SELECT COUNT(*) AS n FROM mk_members WHERE phone NOT IN (SELECT phone FROM mk_mutes WHERE until = 0 OR until > ?)').bind(Date.now()).first()
    : await db.prepare("SELECT COUNT(*) AS n FROM mk_gmembers WHERE gid = ? AND st = 'in' AND (blk = 0 OR blk <= ?)").bind(g.id, Date.now()).first();
  return r ? r.n : 0;
}

/* Situation et droits d'un compte dans un groupe. */
export async function groupCtx(db, g, phone, isOwner) {
  const m = await db.prepare('SELECT st, role, rights, blk FROM mk_gmembers WHERE gid = ? AND phone = ?').bind(g.id, phone).first();
  const susp = groupSusp(g);
  const blocked = !g.official && !isOwner && !!m && m.st === 'in' && Number(m.blk) > Date.now();   // blocage temporaire du membre dans ce groupe
  let joined;
  if (g.official) joined = !!(await db.prepare('SELECT 1 AS x FROM mk_members WHERE phone = ?').bind(phone).first());
  else joined = !!(m && m.st === 'in') && !blocked;
  const admin = isOwner || (joined && !!m && m.role === 'admin');
  const rights = isOwner ? R_ALL : (admin ? (Number(m.rights) || 0) : 0);
  const has = b => !!(rights & b);
  const access = joined || isOwner;
  const speak = (setting) => access && (isOwner || (!susp.on && (admin || setting === 'all')));   // groupe suspendu : seul l'administrateur écrit
  return {
    g, joined, access, owner: isOwner, admin, rights, suspended: susp.on, suspUntil: susp.until, blocked, blockedUntil: blocked ? Number(m.blk) : 0,
    left: !!(m && m.st === 'left'), pending: !!(m && m.st === 'pending'),
    can: {
      send: speak(g.s_send), media: speak(g.s_media), poll: speak(g.s_poll),
      add: !g.official && access && (isOwner || has(R.ADD) || g.s_add === 'all'),
      remove: access && has(R.REMOVE), del: access && has(R.DELETE), pin: access && has(R.PIN),
      approve: !g.official && access && has(R.APPROVE), link: !g.official && access && has(R.LINK),
      settings: access && has(R.SETTINGS), info: isOwner, suspend: isOwner && !!g.id
    }
  };
}

export function groupCard(g, members) {
  const sp = groupSusp(g);
  return { susp: sp.on ? (sp.until || -1) : 0, id: g.id, room: roomOfGroup(g), name: g.name, descr: g.descr || '', photo: g.photo || '', vis: g.vis, official: !!g.official, members: members || 0, created: g.created };
}
export function settingsOut(g) {
  return { vis: g.vis, approval: g.approval ? 1 : 0, s_send: g.s_send, s_media: g.s_media, s_poll: g.s_poll, s_add: g.s_add };
}

export function cleanName(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, NAME_MAX); }
export function cleanDescr(t) { return String(t == null ? '' : t).replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, DESCR_MAX); }

export function newToken() {
  const a = new Uint8Array(12); crypto.getRandomValues(a);
  return Array.from(a, x => x.toString(16).padStart(2, '0')).join('');
}

/* Message système (centré dans la conversation) : « X a ajouté Y », « La photo du groupe a changé »… */
export async function sysMsg(db, g, text) {
  return await insertMsg(db, { room: roomOfGroup(g), phone: '', name: '', role: 'system', text: String(text).slice(0, 300), ts: Date.now(), k: '', kind: 'sys' });
}

/* Liste des membres : { name, me, id, ago, role: 'owner' | 'admin' | 'member', rights } */
export async function listMembers(db, g, myPhone, ownerPhone, visFn, agoOf) {
  const rows = g.official
    ? ((await db.prepare("SELECT m.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, p.ts AS seen, COALESCE(p.hidden,0) AS hid, gm.role AS role, gm.rights AS rights FROM mk_members m LEFT JOIN users u ON u.phone = m.phone LEFT JOIN mk_presence p ON p.phone = m.phone LEFT JOIN mk_gmembers gm ON gm.gid = ? AND gm.phone = m.phone WHERE m.phone NOT IN (SELECT phone FROM mk_mutes WHERE until = 0 OR until > ?) ORDER BY m.ts ASC LIMIT 600").bind(g.id, Date.now()).all()).results || [])
    : ((await db.prepare("SELECT gm.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id, p.ts AS seen, COALESCE(p.hidden,0) AS hid, gm.role AS role, gm.rights AS rights FROM mk_gmembers gm LEFT JOIN users u ON u.phone = gm.phone LEFT JOIN mk_presence p ON p.phone = gm.phone WHERE gm.gid = ? AND gm.st = 'in' AND (gm.blk = 0 OR gm.blk <= ?) ORDER BY gm.ts ASC LIMIT 600").bind(g.id, Date.now()).all()).results || []);
  const nowTs = Date.now(), out = [];
  for (const r of rows) {
    const isO = r.phone === ownerPhone;
    const id = r.mk_id || (r.phone === myPhone ? '' : await ensureUid(db, r.phone));
    out.push({
      name: isO ? 'Administrateur' : displayName(r), me: r.phone === myPhone, id: id || '',
      ago: r.phone === myPhone ? 0 : visFn(agoOf(r.seen, nowTs), r.hid),
      role: isO ? 'owner' : (r.role === 'admin' ? 'admin' : 'member'), rights: isO ? R_ALL : (r.role === 'admin' ? Number(r.rights) || 0 : 0)
    });
  }
  const rank = { owner: 0, admin: 1, member: 2 };
  return out.sort((a, b) => (b.me - a.me) || (rank[a.role] - rank[b.role]) || a.name.localeCompare(b.name, 'fr'));
}

export async function pendingList(db, g) {
  const rows = (await db.prepare("SELECT gm.phone AS phone, u.prenom AS prenom, u.nom AS nom, u.mk_id AS mk_id FROM mk_gmembers gm LEFT JOIN users u ON u.phone = gm.phone WHERE gm.gid = ? AND gm.st = 'pending' ORDER BY gm.ts ASC LIMIT 100").bind(g.id).all()).results || [];
  const out = [];
  for (const r of rows) out.push({ name: displayName(r), id: r.mk_id || await ensureUid(db, r.phone) });
  return out;
}

/* Ajoute (ou réadmet) un compte dans un groupe non officiel. Renvoie 'in' | 'already' | 'full'. */
export async function addMember(db, g, phone, asState) {
  const cur = await db.prepare('SELECT st FROM mk_gmembers WHERE gid = ? AND phone = ?').bind(g.id, phone).first();
  if (cur && cur.st === 'in' && asState === 'in') return 'already';
  if (asState === 'in' && (!cur || cur.st !== 'in') && (await memberCount(db, g)) >= GROUP_MAX) return 'full';
  await db.prepare("INSERT INTO mk_gmembers (gid, phone, st, role, rights, ts) VALUES (?,?,?,'member',0,?) ON CONFLICT(gid, phone) DO UPDATE SET blk = 0, st = excluded.st, role = CASE WHEN mk_gmembers.st = 'in' THEN mk_gmembers.role ELSE 'member' END, rights = CASE WHEN mk_gmembers.st = 'in' THEN mk_gmembers.rights ELSE 0 END, ts = excluded.ts")
    .bind(g.id, phone, asState, Date.now()).run();
  return 'in';
}

export async function deleteGroup(db, g) {
  await db.prepare('DELETE FROM mk_msgs WHERE room = ?').bind(groupRoom(g.id)).run().catch(() => {});
  await db.prepare('DELETE FROM mk_gmembers WHERE gid = ?').bind(g.id).run();
  await db.prepare('DELETE FROM mk_groups WHERE id = ? AND official = 0').bind(g.id).run();
}

export { userByUid, displayName };
