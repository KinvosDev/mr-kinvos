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
  ready = true;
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

export function rowOut(r) {
  return { id: r.id, phone: r.phone, name: r.name, role: r.role, text: r.text, ts: r.ts, k: r.k };
}

export async function insertMsg(db, m) {
  if (m.k) {
    const dup = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND phone = ? AND k = ?').bind(m.room, m.phone, m.k).first();
    if (dup) return dup;
  }
  const r = await db.prepare('INSERT INTO mk_msgs (room, phone, name, role, text, ts, k) VALUES (?,?,?,?,?,?,?)')
    .bind(m.room, m.phone, m.name, m.role, m.text, m.ts, m.k || '').run();
  const id = r.meta && r.meta.last_row_id;
  // Nettoyage occasionnel : on ne garde que les derniers messages d'un salon.
  if (id && id % 50 === 0) {
    await db.prepare('DELETE FROM mk_msgs WHERE room = ? AND id <= ?').bind(m.room, id - KEEP_PER_ROOM).run().catch(() => {});
  }
  return { id, ...m };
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
