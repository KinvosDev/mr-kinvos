import { requireAdmin, json } from './_shared.js';
import { GROUP, ensureChatTables, adminRoom, cleanText, rowOut, insertMsg, listAfter } from './_chatroom.js';

/* /api/admin-chat — messagerie côté administrateur ({ token, action, ... }).
     « threads »  : discussions privées (une par compte qui a écrit), non lues en premier
     « messages » : messages d'un salon (room = 'group' ou un identifiant de compte), marque comme lu
     « send »     : répond (room = 'group' ou identifiant de compte)
     « delete »   : supprime un message du groupe ou d'une discussion (id)
     « mute »     : (phone, on) interdit / autorise l'écriture dans le groupe */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    await ensureChatTables(db);
    const roomOf = r => (r === 'group' || r === GROUP) ? GROUP : adminRoom(String(r || '').replace(/\D/g, ''));

    if (body.action === 'threads') {
      const rows = (await db.prepare(`
        SELECT m.room, m.phone, m.name, m.text, m.ts, m.role, m.id,
          (SELECT COUNT(*) FROM mk_msgs x WHERE x.room = m.room AND x.role = 'user' AND x.deleted = 0
             AND x.id > COALESCE((SELECT last_id FROM mk_reads WHERE who = 'admin' AND room = m.room), 0)) AS unread
        FROM mk_msgs m
        WHERE m.room LIKE 'admin:%' AND m.id = (SELECT MAX(id) FROM mk_msgs y WHERE y.room = m.room AND y.deleted = 0)
        ORDER BY m.id DESC LIMIT 300`).all()).results || [];
      const threads = rows.map(r => {
        const p = r.room.slice(6);
        return { phone: p, last: r.text, lastRole: r.role, ts: r.ts, unread: r.unread, name: '' };
      });
      // nom complet du compte (la boîte admin voit tout, contrairement au groupe)
      for (const t of threads) {
        const u = await db.prepare('SELECT nom, prenom FROM users WHERE phone = ?').bind(t.phone).first().catch(() => null);
        t.name = u ? ((u.prenom || '') + ' ' + (u.nom || '')).trim() : t.phone;
      }
      const g = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 ORDER BY id DESC LIMIT 1').bind(GROUP).first();
      return json({ ok: true, threads, group: g ? rowOut(g) : null, unread: threads.reduce((a, t) => a + t.unread, 0) });
    }

    if (body.action === 'messages') {
      const room = roomOf(body.room);
      const rows = (await listAfter(db, room, body.after, 120)).filter(r => !r.deleted);
      if (rows.length) {
        const maxId = rows[rows.length - 1].id;
        await db.prepare('INSERT INTO mk_reads (who, room, last_id) VALUES (?,?,?) ON CONFLICT(who, room) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)').bind('admin', room, maxId).run();
      }
      const muted = room === GROUP ? [] : null;
      return json({ ok: true, messages: rows.map(r => ({ ...rowOut(r), id: r.id })), muted });
    }

    if (body.action === 'send') {
      const text = cleanText(body.text);
      if (!text) return json({ ok: false, reason: 'empty' }, 400);
      const room = roomOf(body.room);
      const m = await insertMsg(db, { room, phone: 'admin', name: 'Administrateur', role: 'admin', text, ts: Date.now(), k: String(body.k || '').slice(0, 60) });
      return json({ ok: true, message: rowOut(m) });
    }

    if (body.action === 'delete') {
      await db.prepare('UPDATE mk_msgs SET deleted = 1 WHERE id = ?').bind(Number(body.id) || 0).run();
      return json({ ok: true });
    }

    if (body.action === 'mute') {
      const p = String(body.phone || '').replace(/\D/g, '');
      if (!p) return json({ ok: false }, 400);
      if (body.on) await db.prepare('INSERT OR REPLACE INTO mk_mutes (phone, ts) VALUES (?,?)').bind(p, Date.now()).run();
      else await db.prepare('DELETE FROM mk_mutes WHERE phone = ?').bind(p).run();
      return json({ ok: true });
    }

    if (body.action === 'muted') {
      const rows = (await db.prepare('SELECT phone FROM mk_mutes').all()).results || [];
      return json({ ok: true, phones: rows.map(r => r.phone) });
    }

    return json({ ok: false, reason: 'action' }, 400);
  } catch (err) {
    return json({ error: 'Erreur messagerie admin : ' + err.message }, 500);
  }
}
