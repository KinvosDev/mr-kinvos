/* /api/rt?t=<jeton> — ouverture de la connexion temps réel (WebSocket) d'une discussion.
   Le jeton (usage unique, 60 s) est délivré par /api/chat-room (action « rt-ticket ») APRES les vérifications d'accès au salon. */
export async function onRequestGet(context) {
  const { request, env } = context;
  if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
  if (!env.MK_HUB || !env.FPB_DB) return new Response('Temps réel non activé', { status: 501 });
  const t = new URL(request.url).searchParams.get('t') || '';
  if (!/^[a-f0-9]{48}$/.test(t)) return new Response('Jeton invalide', { status: 401 });
  const row = await env.FPB_DB.prepare('SELECT room, exp FROM mk_rt WHERE token = ?').bind(t).first().catch(() => null);
  if (!row || Number(row.exp) < Date.now()) return new Response('Jeton expiré', { status: 401 });
  await env.FPB_DB.prepare('DELETE FROM mk_rt WHERE token = ?').bind(t).run().catch(() => {});
  return env.MK_HUB.get(env.MK_HUB.idFromName(String(row.room))).fetch(request);
}
