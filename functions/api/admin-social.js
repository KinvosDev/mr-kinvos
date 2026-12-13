import { requireAdmin, json } from './_shared.js';
import { ensureChatTables, displayName } from './_chatroom.js';
import { ensureSocialTables, REPORT_REASONS } from './social.js';

/* /api/admin-social — signalements des enseignants (administrateur seulement).
   { token, action:'reports', status?:'open'|'done' }          -> liste des signalements (avec le nombre de signalements par compte)
   { token, action:'resolve', id, status:'done'|'open' }       -> classer / rouvrir
   (la suspension d'un compte se fait dans l'application Mr KINVOS : ☰ › Gestion des utilisateurs) */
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
