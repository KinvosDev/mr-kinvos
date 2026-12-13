import { notifyChat } from './_chatpush.js';
import { requireAdmin, json } from './_shared.js';
import { GROUP, ensureChatTables, adminRoom, displayName, cleanText, rowOut, insertMsg, listAfter, checkMedia, previewOf, mediaKey, buildReply, parsePoll, pollStates, activeBlocks, POLL_MAX_OPTS, UID_RE, dmRoom, touchPresence, ADMIN_PRES, setTyping, typingIn, presInfo } from './_chatroom.js';

/* /api/admin-chat — messagerie côté administrateur ({ token, action, ... }).
     « threads »  : discussions privées (une par compte qui a écrit), non lues en premier
     « messages » : messages d'un salon (room = 'group' ou un identifiant de compte), marque comme lu
     « send »     : répond (room = 'group' ou identifiant de compte)
                    sondage (groupe seulement) : kind = 'poll', question, options (2 à 6 choix)
     « delete »   : supprime un message du groupe ou d'une discussion (id)
     « pin »      : (id, on) épingle / désépingle un message du groupe (un seul épinglé à la fois)
     (blocage, membres, suspension : tout cela se fait maintenant dans l'application Mr KINVOS, avec le compte propriétaire) */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const roomOf0 = r => (r === 'group' || r === GROUP) ? GROUP : adminRoom(String(r || '').replace(/\D/g, ''));
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    await ensureChatTables(db);
    await touchPresence(db, ADMIN_PRES).catch(() => {});   // l'administrateur apparaît « en ligne » chez les enseignants
    if (body.action === 'ping') return json({ ok: true });
    if (body.action === 'typing') {
      if (body.stop) await db.prepare('DELETE FROM mk_typing WHERE room = ? AND phone = ?').bind(roomOf0(body.room), 'admin').run().catch(() => {});
      else await setTyping(db, roomOf0(body.room), 'admin', 'Administrateur').catch(() => {});
      return json({ ok: true });
    }
    const roomOf = r => (r === 'group' || r === GROUP) ? GROUP : adminRoom(String(r || '').replace(/\D/g, ''));

    if (body.action === 'threads') {
      const rows = (await db.prepare(`
        SELECT m.room, m.phone, m.name, m.text, m.kind, m.ts, m.role, m.id,
          (SELECT COUNT(*) FROM mk_msgs x WHERE x.room = m.room AND x.role = 'user' AND x.deleted = 0
             AND x.id > COALESCE((SELECT last_id FROM mk_reads WHERE who = 'admin' AND room = m.room), 0)) AS unread
        FROM mk_msgs m
        WHERE m.room LIKE 'admin:%' AND m.id = (SELECT MAX(id) FROM mk_msgs y WHERE y.room = m.room AND y.deleted = 0)
        ORDER BY m.id DESC LIMIT 300`).all()).results || [];
      const threads = rows.map(r => {
        const p = r.room.slice(6);
        return { phone: p, last: previewOf(r), lastRole: r.role, ts: r.ts, unread: r.unread, name: '' };
      });
      // nom complet du compte (la boîte admin voit tout, contrairement au groupe)
      for (const t of threads) {
        const u = await db.prepare('SELECT nom, prenom FROM users WHERE phone = ?').bind(t.phone).first().catch(() => null);
        t.name = u ? ((u.prenom || '') + ' ' + (u.nom || '')).trim() : t.phone;
        const pi = await db.prepare('SELECT ts FROM mk_presence WHERE phone = ?').bind(t.phone).first().catch(() => null);
        t.seen = pi ? pi.ts : 0;
      }
      const g = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND deleted = 0 ORDER BY id DESC LIMIT 1').bind(GROUP).first();
      return json({ ok: true, threads, group: g ? { ...rowOut(g), text: previewOf(g) } : null, unread: threads.reduce((a, t) => a + t.unread, 0) });
    }

    if (body.action === 'messages') {
      const room = roomOf(body.room);
      const rows = (await listAfter(db, room, body.after, 120)).filter(r => !r.deleted);
      if (rows.length) {
        const maxId = rows[rows.length - 1].id;
        await db.prepare('INSERT INTO mk_reads (who, room, last_id) VALUES (?,?,?) ON CONFLICT(who, room) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)').bind('admin', room, maxId).run();
      }
      const muted = room === GROUP ? [] : null;
      let pinned = null;
      if (room === GROUP) {
        const pr = await db.prepare('SELECT * FROM mk_msgs WHERE room = ? AND pinned = 1 AND deleted = 0 ORDER BY id DESC LIMIT 1').bind(GROUP).first();
        pinned = pr ? rowOut(pr) : null;
      }
      const polls = room === GROUP ? await pollStates(db, GROUP, '', true) : {};
      let peerOut = null;
      if (room !== GROUP) {
        const ph = room.slice(6), pi = await presInfo(db, ph);
        const rd = await db.prepare('SELECT last_id FROM mk_reads WHERE who = ? AND room = ?').bind(ph, room).first();
        peerOut = { ago: pi.ago, hidden: pi.hidden, read: pi.hidden ? -1 : (rd ? rd.last_id : 0) };
      }
      const typing = await typingIn(db, room, 'admin');
      return json({ ok: true, peer: peerOut, typing, messages: rows.map(r => ({ ...rowOut(r), id: r.id })), muted, pinned, polls });
    }

    if (body.action === 'send' && body.kind === 'poll') {
      if (roomOf(body.room) !== GROUP) return json({ ok: false, reason: 'room', error: 'Un sondage ne peut être envoyé que dans le groupe.' }, 400);
      const q = String(body.question || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      const opts = (Array.isArray(body.options) ? body.options : []).map(o => String(o == null ? '' : o).replace(/\s+/g, ' ').trim().slice(0, 80)).filter(Boolean);
      if (!q) return json({ ok: false, reason: 'empty', error: 'Écris la question du sondage.' }, 400);
      if (opts.length < 2) return json({ ok: false, reason: 'opts', error: 'Il faut au moins 2 choix.' }, 400);
      if (opts.length > POLL_MAX_OPTS) return json({ ok: false, reason: 'opts', error: 'Maximum ' + POLL_MAX_OPTS + ' choix.' }, 400);
      const m = await insertMsg(db, { room: GROUP, phone: 'admin', name: 'Administrateur', role: 'admin', text: JSON.stringify({ q, o: opts }), ts: Date.now(), k: String(body.k || '').slice(0, 60), kind: 'poll', media: '', dur: 0, reply: null });
      if (m.deleted === undefined && context.waitUntil) context.waitUntil(notifyChat(env, db, m, { room: 'group', senderPhone: 'admin', senderName: 'Administrateur', isAdmin: true, roomKey: 'group' }));
      return json({ ok: true, message: rowOut(m) });
    }

    if (body.action === 'send') {
      const kind = ['image', 'voice'].includes(body.kind) ? body.kind : 'text';
      const text = cleanText(body.text);
      let media = '';
      if (kind === 'text') {
        if (!text) return json({ ok: false, reason: 'empty' }, 400);
      } else {
        media = String(body.media || '');
        if (!(await checkMedia(db, media, 'admin', kind))) return json({ ok: false, reason: 'media', error: 'Fichier introuvable. Réessaie l\u2019envoi.' }, 400);
      }
      const room = roomOf(body.room);
      const reply = await buildReply(db, room, body.reply);
      const m = await insertMsg(db, { room, phone: 'admin', name: 'Administrateur', role: 'admin', text: kind === 'voice' ? '' : text, ts: Date.now(), k: String(body.k || '').slice(0, 60), kind, media, dur: body.dur, reply });
      if (m.deleted === undefined) {
        const job = notifyChat(env, db, m, { room: room === GROUP ? 'group' : 'admin', senderPhone: 'admin', senderName: 'Administrateur', isAdmin: true, toPhone: room === GROUP ? '' : room.slice(6), roomKey: room === GROUP ? 'group' : 'admin' });
        if (context.waitUntil) context.waitUntil(job);
      }
      return json({ ok: true, message: rowOut(m) });
    }

    if (body.action === 'delete') {
      const id = Number(body.id) || 0;
      const row = await db.prepare('SELECT media FROM mk_msgs WHERE id = ?').bind(id).first();
      await db.prepare('UPDATE mk_msgs SET deleted = 1, pinned = 0 WHERE id = ?').bind(id).run();
      await db.prepare('DELETE FROM mk_votes WHERE msg_id = ?').bind(id).run().catch(() => {});
      if (row && row.media && env.FPB_IMAGES) {
        await env.FPB_IMAGES.delete(mediaKey(row.media)).catch(() => {});
        await db.prepare('DELETE FROM mk_media WHERE id = ?').bind(row.media).run().catch(() => {});
      }
      return json({ ok: true });
    }

    if (body.action === 'pin') {
      const id = Number(body.id) || 0;
      const row = await db.prepare('SELECT id FROM mk_msgs WHERE id = ? AND room = ? AND deleted = 0').bind(id, GROUP).first();
      if (!row) return json({ ok: false, reason: 'notfound' }, 404);
      await db.prepare('UPDATE mk_msgs SET pinned = 0 WHERE room = ?').bind(GROUP).run();
      if (body.on) await db.prepare('UPDATE mk_msgs SET pinned = 1 WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    return json({ ok: false, reason: 'action' }, 400);
  } catch (err) {
    return json({ error: 'Erreur messagerie admin : ' + err.message }, 500);
  }
}
