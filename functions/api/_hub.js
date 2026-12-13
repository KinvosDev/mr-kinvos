/* Temps réel Mr KINVOS (13/12/2026) — Durable Object « MkHub » : un exemplaire par discussion.
   Les téléphones qui ont la discussion ouverte y gardent une connexion WebSocket ; quand un message est envoyé, modifié, supprimé…,
   le serveur envoie un petit signal { t:'ch'|'ty', a:action, p:téléphone } et chaque téléphone recharge la discussion tout de suite.
   Aucun contenu de message ne passe par ici : les messages restent lus via /api/chat-room (avec toutes ses vérifications). */
export class MkHub {
  constructor(state, env) {
    this.state = state;
    try { this.state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch (e) {}
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/notify') {
      const msg = await request.text();
      for (const ws of this.state.getWebSockets()) { try { ws.send(msg); } catch (e) {} }
      return new Response('ok');
    }
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
    if (this.state.getWebSockets().length >= 900) return new Response('Trop de connexions', { status: 503 });
    const pair = new WebSocketPair();
    const client = pair[0], server = pair[1];
    this.state.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, message) { /* « ping » est géré automatiquement */ }
  webSocketClose(ws, code) { try { ws.close(code && code !== 1005 && code !== 1006 ? code : 1000, 'bye'); } catch (e) {} }
  webSocketError(ws) { try { ws.close(); } catch (e) {} }
}

/* Prévient les téléphones qui ont ce salon ouvert. Sans le lien MK_HUB (wrangler.toml), ne fait rien : le sondage de secours continue. */
export async function notifyRoom(env, room, info) {
  try {
    if (!env || !env.MK_HUB || !room) return;
    const stub = env.MK_HUB.get(env.MK_HUB.idFromName(String(room)));
    await stub.fetch('https://hub/notify', { method: 'POST', body: JSON.stringify(info || {}) });
  } catch (e) {}
}
