/* Mr KINVOS — notifications push des nouveaux messages du chat (décembre 2026).
   Appelé après l'enregistrement d'un message (chat-room.js pour les enseignants, admin-chat.js pour l'administrateur),
   via context.waitUntil : l'envoi n'allonge jamais le temps de réponse et une erreur ici ne bloque jamais l'envoi du message.
   Destinataires :
     - discussion privée « dm:… »        -> l'autre enseignant ;
     - discussion « admin:<téléphone> »  -> l'enseignant (quand l'administrateur écrit) ;
     - groupe                            -> les membres abonnés aux notifications (sauf l'expéditeur, les comptes suspendus
                                            et ceux actifs dans l'application depuis moins de 45 s), 40 appareils au maximum par message.
   Le service worker affiche la notification en bandeau (heads-up) par-dessus les autres applications, regroupée par conversation. */
import { ensureNotifTables, pushEnabled, sendPushToSub } from './_notify.js';
import { previewOf, activeBlocks } from './_chatroom.js';

const MAX_GROUP_DEVICES = 40;
const ACTIVE_MS = 45000;

function clip(t, n) {
  const s = String(t || '').replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

async function subsOf(db, phones) {
  if (!phones.length) return [];
  const out = [];
  for (let i = 0; i < phones.length; i += 50) {
    const part = phones.slice(i, i + 50);
    const q = 'SELECT s.* FROM push_subs s LEFT JOIN contacts c ON c.phone = s.phone WHERE s.phone IN (' + part.map(() => '?').join(',') + ') AND COALESCE(c.opt_push, 1) = 1';
    const rows = (await db.prepare(q).bind(...part).all()).results || [];
    out.push(...rows);
  }
  return out;
}

/* msg : ligne du message ({ kind, text, ... }) ; ctx : { room, senderPhone, senderName, isAdmin, toPhone? (discussion privée / admin), roomKey } */
export async function notifyChat(env, db, msg, ctx) {
  try {
    if (!pushEnabled(env)) return 0;
    await ensureNotifTables(db);
    const preview = clip(previewOf(msg), 140) || 'Nouveau message';
    let phones = [], title = '', body = '', roomKey = ctx.roomKey;

    if (ctx.room === 'group') {
      const now = Date.now();
      const blocks = await activeBlocks(db);
      const rows = (await db.prepare('SELECT m.phone AS phone, COALESCE(p.ts, 0) AS ts FROM mk_members m LEFT JOIN mk_presence p ON p.phone = m.phone WHERE m.phone != ? ORDER BY ts DESC LIMIT 1000')
        .bind(ctx.senderPhone || '').all()).results || [];
      phones = rows.filter(r => !(r.phone in blocks) && (now - Number(r.ts) > ACTIVE_MS)).map(r => r.phone);
      title = 'Groupe Mr KINVOS';
      body = (ctx.senderName ? ctx.senderName + ' : ' : '') + preview;
      roomKey = 'group';
    } else if (ctx.toPhone) {
      phones = [ctx.toPhone];
      title = ctx.isAdmin ? 'Administrateur' : (ctx.senderName || 'Mr KINVOS');
      body = preview;
    }
    if (!phones.length) return 0;

    let subs = await subsOf(db, phones);
    if (ctx.room === 'group') subs = subs.slice(0, Math.max(10, Math.min(900, Number(env && env.MK_PUSH_MAX) || MAX_GROUP_DEVICES)));   // réglable : variable MK_PUSH_MAX (40 par défaut ; plus haut seulement avec l'offre Workers payante)
    if (!subs.length) return 0;

    const payload = {
      kind: 'chat', title, body, room: roomKey, tag: 'mk-' + roomKey,
      url: './?mkroom=' + encodeURIComponent(roomKey), ts: Date.now()
    };
    let ok = 0; const dead = [];
    for (let i = 0; i < subs.length; i += 10) {
      const res = await Promise.all(subs.slice(i, i + 10).map(s => sendPushToSub(env, s, payload, { ttl: 3600, urgency: 'high' }).then(r => ({ s, r }))));
      for (const { s, r } of res) { if (r.ok) ok++; else if (r.gone) dead.push(s.endpoint); }
    }
    if (dead.length) await db.batch(dead.map(e => db.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(e))).catch(() => {});
    return ok;
  } catch (e) { return 0; }
}
