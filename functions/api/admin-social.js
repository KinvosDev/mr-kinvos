import { requireAdmin, json } from './_shared.js';
import { ensureChatTables, displayName } from './_chatroom.js';
import { ensureSocialTables, REPORT_REASONS } from './social.js';

/* /api/admin-social — signalements des enseignants (administrateur seulement).
   { token, action:'reports', status?:'open'|'done' }          -> liste des signalements (avec le nombre de signalements par compte)
   { token, action:'resolve', id, status:'done'|'open' }       -> classer / rouvrir
   { token, action:'suspend', phone, hours }                   -> suspendre l'accès au groupe (0 = sans limite) ; { action:'unsuspend', phone } */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    await Promise.all([ensureChatTables(db), ensureSocialTables(db)]);
    const action = String(body.action || 'reports');
    if (action === 'resolve') {
      await db.prepare('UPDATE mk_reports SET status = ? WHERE id = ?').bind(body.status === 'open' ? 'open' : 'done', Number(body.id) || 0).run();
      return json({ ok: true });
    }
    if (action === 'suspend' || action === 'unsuspend') {
      const phone = String(body.phone || '');
      if (!phone) return json({ ok: false, error: 'Compte manquant.' }, 400);
      if (action === 'unsuspend') await db.prepare('DELETE FROM mk_mutes WHERE phone = ?').bind(phone).run();
      else {
        const h = Math.max(0, Math.min(24 * 365, Number(body.hours) || 0));
        await db.prepare('INSERT INTO mk_mutes (phone, ts, until) VALUES (?,?,?) ON CONFLICT(phone) DO UPDATE SET ts = excluded.ts, until = excluded.until').bind(phone, Date.now(), h ? Date.now() + h * 3600000 : 0).run();
      }
      return json({ ok: true });
    }
    const status = body.status === 'done' ? 'done' : 'open';
    const rows = (await db.prepare('SELECT r.id AS id, r.reporter AS reporter, r.target AS target, r.room AS room, r.msg_id AS msg_id, r.reason AS reason, r.detail AS detail, r.snippet AS snippet, r.ts AS ts, r.status AS status, ' +
      'tu.prenom AS tprenom, tu.nom AS tnom, tu.mk_id AS tuid, ru.prenom AS rprenom, ru.nom AS rnom, ' +
      '(SELECT COUNT(DISTINCT x.reporter) FROM mk_reports x WHERE x.target = r.target AND x.status = \'open\') AS total ' +
      'FROM mk_reports r LEFT JOIN users tu ON tu.phone = r.target LEFT JOIN users ru ON ru.phone = r.reporter WHERE r.status = ? ORDER BY r.ts DESC LIMIT 200').bind(status).all()).results || [];
    return json({ ok: true, reports: rows.map(r => ({ id: r.id, ts: r.ts, status: r.status, reason: REPORT_REASONS[r.reason] || r.reason, detail: r.detail, snippet: r.snippet, room: r.room, msg_id: r.msg_id, target: { phone: r.target, id: r.tuid || '', name: displayName({ prenom: r.tprenom, nom: r.tnom }) }, reporter: displayName({ prenom: r.rprenom, nom: r.rnom }), total: r.total })) });
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}
