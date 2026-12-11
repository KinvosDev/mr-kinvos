import { normalizePhone, json, getUser } from './_shared.js';
import { GROUP, ensureChatTables, adminRoom, displayName, cleanText, rowOut, insertMsg, listAfter } from './_chatroom.js';

/* /api/chat-room — messagerie côté utilisateur (Mr KINVOS).
   Corps : { phone, code, action, room?, after?, text?, k?, seen? ({ group:id, admin:id } pour compter les non lus) }
     action « summary » : aperçu des deux salons (dernier message, dernier id) -> sert à la liste des discussions
     action « list »    : messages d'un salon (room = 'group' | 'admin'), depuis l'id « after »
     action « send »    : envoie un message (k = identifiant unique côté téléphone, évite les doublons)
     action « join » / « leave » : rejoindre / quitter le groupe (il faut avoir rejoint pour lire et écrire dans le groupe)
   Authentification : même principe que sync-chat (identifiant + code d'accès du compte). */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const code = String(body.code || '').trim().toUpperCase();
    if (phone.length < 8 || !code) return json({ ok: false, reason: 'invalid' }, 400);
    const user = await getUser(db, phone);
    if (!user || String(user.code || '').toUpperCase() !== code) return json({ ok: false, reason: 'invalid' }, 401);
    if (!user.active) return json({ ok: false, reason: 'inactive' }, 403);
    await ensureChatTables(db);

    const rooms = { group: GROUP, admin: adminRoom(phone) };
    const action = body.action || 'list';
    const joined = !!(await db.prepare('SELECT 1 AS m FROM mk_members WHERE phone = ?').bind(phone).first());

    if (action === 'join') {
      await db.prepare('INSERT OR IGNORE INTO mk_members (phone, ts) VALUES (?, ?)').bind(phone, Date.now()).run();
      return json({ ok: true, joined: true });
    }
    if (action === 'leave') {
      await db.prepare('DELETE FROM mk_members WHERE phone = ?').bind(phone).run();
      return json({ ok: true, joined: false });
    }

    if (action === 'summary') {
      const out = {};
      for (const key of ['group', 'admin']) {
        if (key === 'group' && !joined) { out[key] = { latest: 0, last: null, unread: 0 }; continue; }
        const last = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 ORDER BY id DESC LIMIT 1').bind(rooms[key]).first();
        const seen = Number(body.seen && body.seen[key]) || 0;
        const un = await db.prepare('SELECT COUNT(*) AS n FROM mk_msgs WHERE room = ? AND id > ? AND deleted = 0 AND phone != ?').bind(rooms[key], seen, phone).first();
        out[key] = last ? { latest: last.id, last: rowOut(last), unread: Math.min(un ? un.n : 0, 99) } : { latest: 0, last: null, unread: 0 };
      }
      const members = await db.prepare('SELECT COUNT(*) AS n FROM mk_members').first().catch(() => null);
      const muted = await db.prepare('SELECT 1 AS m FROM mk_mutes WHERE phone = ?').bind(phone).first();
      return json({ ok: true, rooms: out, members: members ? members.n : 0, joined, muted: !!muted, me: displayName(user) });
    }

    const room = rooms[body.room];
    if (!room) return json({ ok: false, reason: 'room' }, 400);
    if (body.room === 'group' && !joined) return json({ ok: false, reason: 'not-member', error: 'Rejoins d\u2019abord le groupe.' }, 403);

    if (action === 'list') {
      const rows = (await listAfter(db, room, body.after)).filter(r => !r.deleted);
      const delRows = Number(body.after) > 0
        ? ((await db.prepare('SELECT id FROM mk_msgs WHERE room = ? AND deleted = 1 ORDER BY id DESC LIMIT 30').bind(room).all()).results || []).map(r => r.id)
        : [];
      return json({ ok: true, messages: rows.map(rowOut), deleted: delRows });
    }

    if (action === 'send') {
      const text = cleanText(body.text);
      if (!text) return json({ ok: false, reason: 'empty' }, 400);
      if (body.room === 'group') {
        const muted = await db.prepare('SELECT 1 AS m FROM mk_mutes WHERE phone = ?').bind(phone).first();
        if (muted) return json({ ok: false, reason: 'muted', error: "L'administrateur a désactivé ton droit d'écrire dans le groupe." }, 403);
      }
      const now = Date.now();
      const recent = await db.prepare('SELECT COUNT(*) AS n FROM mk_msgs WHERE phone = ? AND role = ? AND ts > ?').bind(phone, 'user', now - 60000).first();
      if (recent && recent.n >= 20) return json({ ok: false, reason: 'rate', error: 'Trop de messages en une minute. Patiente un instant.' }, 429);
      const m = await insertMsg(db, { room, phone, name: displayName(user), role: 'user', text, ts: now, k: String(body.k || '').slice(0, 60) });
      return json({ ok: true, message: rowOut(m) });
    }

    return json({ ok: false, reason: 'action' }, 400);
  } catch (err) {
    return json({ ok: false, error: 'Erreur messagerie : ' + err.message }, 500);
  }
}
