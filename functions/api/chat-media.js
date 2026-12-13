import { normalizePhone, json, getUser, getUserOrOwner, requireAdmin } from './_shared.js';
import { rateHit } from './_ratelimit.js';
import { ensureChatTables, MEDIA_MAX, MEDIA_MAX_VOICE, MEDIA_MAX_VIDEO, MEDIA_MIMES, cleanMime, mediaKey } from './_chatroom.js';

/* /api/chat-media — photos et messages vocaux de la messagerie Mr KINVOS (stockés dans R2, préfixe chat/).
   POST  corps = fichier brut. En-têtes : x-kind (image | voice), Content-Type, et
           utilisateur : x-phone + x-code      |      administrateur : x-admin-token
         -> { ok, id }   (l'id sert ensuite dans chat-room / admin-chat, action « send »)
   GET   ?id=<32 hex> -> le fichier (Range pris en charge pour la lecture audio sur iPhone).
         L'id est aléatoire (128 bits) : il fait office de lien secret, comme une pièce jointe de messagerie. */
function randomId() {
  const b = new Uint8Array(16); crypto.getRandomValues(b);
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB, bucket = env.FPB_IMAGES;
  try {
    if (!bucket) return json({ ok: false, error: 'Stockage indisponible.' }, 500);
    const kind = String(request.headers.get('x-kind') || '');
    if (!MEDIA_MIMES[kind]) return json({ ok: false, reason: 'kind' }, 400);
    const mime = cleanMime(request.headers.get('content-type'));
    if (!MEDIA_MIMES[kind].includes(mime)) return json({ ok: false, reason: 'mime', error: 'Format non pris en charge.' }, 415);

    let phone = '';
    const adminToken = request.headers.get('x-admin-token');
    if (adminToken) {
      if (!(await requireAdmin(env, adminToken))) return json({ error: 'Non autorisé' }, 401);
      phone = 'admin';
    } else {
      phone = normalizePhone(request.headers.get('x-phone'));
      const code = String(request.headers.get('x-code') || '').trim().toUpperCase();
      if (phone.length < 8 || !code) return json({ ok: false, reason: 'invalid' }, 400);
      const user = await getUserOrOwner(db, phone, code);
      if (!user || String(user.code || '').toUpperCase() !== code) return json({ ok: false, reason: 'invalid' }, 401);
      if (!user.active) return json({ ok: false, reason: 'inactive' }, 403);
    }
    await ensureChatTables(db);

    const now = Date.now();
    if (phone !== 'admin') {
      const recent = await db.prepare('SELECT COUNT(*) AS n FROM mk_media WHERE phone = ? AND ts > ?').bind(phone, now - 60000).first();
      if (recent && recent.n >= 10) return json({ ok: false, reason: 'rate', error: 'Trop d\u2019envois en une minute. Patiente un instant.' }, 429);
      const hour = await db.prepare('SELECT COUNT(*) AS n FROM mk_media WHERE phone = ? AND ts > ?').bind(phone, now - 3600000).first();
      if (hour && hour.n >= 120) return json({ ok: false, reason: 'rate', error: 'Beaucoup de fichiers envoyés cette heure-ci. Réessaie un peu plus tard.' }, 429);
    }

    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ ok: false, reason: 'empty' }, 400);
    if (buf.byteLength > (kind === 'voice' ? MEDIA_MAX_VOICE : kind === 'video' ? MEDIA_MAX_VIDEO : MEDIA_MAX)) return json({ ok: false, reason: 'size', error: kind === 'video' ? 'Vidéo trop lourde (12 Mo maximum, environ 30 secondes).' : kind === 'voice' ? 'Vocal trop long ou trop lourd (8 Mo maximum).' : 'Fichier trop volumineux (3 Mo maximum).' }, 413);

    const id = randomId();
    await bucket.put(mediaKey(id), buf, { httpMetadata: { contentType: mime } });
    await db.prepare('INSERT INTO mk_media (id, phone, kind, mime, size, ts) VALUES (?,?,?,?,?,?)').bind(id, phone, kind, mime, buf.byteLength, now).run();
    return json({ ok: true, id });
  } catch (err) {
    return json({ ok: false, error: 'Erreur envoi du fichier : ' + err.message }, 500);
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;
  try {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!/^[0-9a-f]{32}$/.test(id) || !env.FPB_IMAGES) return new Response('Not found', { status: 404 });
    const key = mediaKey(id), bucket = env.FPB_IMAGES;
    const head = await bucket.head(key);
    if (!head) return new Response('Not found', { status: 404 });
    const size = head.size, type = (head.httpMetadata && head.httpMetadata.contentType) || 'application/octet-stream';
    const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' };
    const range = request.headers.get('range');
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m && (m[1] !== '' || m[2] !== '')) {
      let start, end;
      if (m[1] === '') { const n = Math.min(Number(m[2]), size); start = size - n; end = size - 1; }
      else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
      if (start > end || start >= size) return new Response('Range Not Satisfiable', { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
      const obj = await bucket.get(key, { range: { offset: start, length: end - start + 1 } });
      return new Response(obj.body, { status: 206, headers: { ...base, 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Content-Length': String(end - start + 1) } });
    }
    const obj = await bucket.get(key);
    return new Response(obj.body, { status: 200, headers: { ...base, 'Content-Length': String(size) } });
  } catch (err) {
    return new Response('Erreur', { status: 500 });
  }
}
