/* Mr KINVOS — gestion des utilisateurs par l'administrateur, DANS l'application (décembre 2026).
   Actions « u-… » de /api/chat-room, réservées au compte propriétaire (remplace les onglets « Comptes » du tableau de bord) :
     u-list    : { q?, offset? }          liste / recherche des comptes (60 par page) avec leur état (actif, bloqué dans le groupe)
     u-active  : { uid, active }          désactive / réactive un compte (un compte désactivé ne peut plus se connecter)
     u-delete  : { uid, confirm:'SUPPRIMER' }   supprime définitivement un compte (mêmes effacements que « Supprimer mon compte »)
   Le blocage temporaire dans le groupe passe par g-remove / g-restore (gid « official »), la suspension d'un groupe par g-suspend. */
import { json } from './_shared.js';
import { displayName, ensureUid, userByUid, activeBlocks } from './_chatroom.js';
import { eraseAccount } from './mk-account.js';

const PAGE = 60;

export async function handleUserAction(a) {
  const { db, env, body, phone, isOwner, ownerPhone } = a;
  const action = String(body.action || '');
  if (!/^u-/.test(action)) return null;
  const fail = (error, status = 400) => json({ ok: false, error }, status);
  if (!isOwner) return fail('Réservé à l’administrateur.', 403);

  if (action === 'u-list') {
    const q = String(body.q || '').trim().toLowerCase().replace(/[%_\\]/g, ' ').slice(0, 60);
    const offset = Math.max(0, Math.min(100000, Math.trunc(Number(body.offset)) || 0));
    const like = '%' + q + '%';
    const where = q ? "WHERE lower(COALESCE(prenom,'') || ' ' || COALESCE(nom,'') || ' ' || COALESCE(mk_id,'')) LIKE ?" : '';
    const args = q ? [like] : [];
    const total = ((await db.prepare('SELECT COUNT(*) AS n FROM users ' + where).bind(...args).first()) || {}).n || 0;
    const rows = (await db.prepare('SELECT phone, prenom, nom, mk_id, active FROM users ' + where + ' ORDER BY lower(COALESCE(prenom,\'\')), lower(COALESCE(nom,\'\')) LIMIT ' + PAGE + ' OFFSET ' + offset).bind(...args).all()).results || [];
    const blocks = await activeBlocks(db);
    const users = [];
    for (const r of rows) {
      const own = r.phone === ownerPhone;
      users.push({
        name: displayName(r), id: r.mk_id || await ensureUid(db, r.phone), active: r.active === null || r.active === undefined ? true : !!r.active,
        blocked: Object.prototype.hasOwnProperty.call(blocks, r.phone), until: blocks[r.phone] || 0, owner: own, me: r.phone === phone
      });
    }
    return json({ ok: true, users, total, offset, more: offset + rows.length < total });
  }

  if (action === 'u-active' || action === 'u-delete') {
    const u = await userByUid(db, body.uid);
    if (!u) return fail('Compte introuvable.', 404);
    if (u.phone === ownerPhone) return fail('Le compte de l’administrateur ne peut pas être modifié ici.', 403);
    if (action === 'u-active') {
      await db.prepare('UPDATE users SET active = ?, updated_at = ? WHERE phone = ?').bind(body.active ? 1 : 0, Date.now(), u.phone).run();
      return json({ ok: true, active: !!body.active });
    }
    if (String(body.confirm || '').trim().toUpperCase() !== 'SUPPRIMER') return fail('Écris SUPPRIMER pour confirmer.');
    let email = '';
    try { const c = await db.prepare('SELECT email FROM mk_credentials WHERE account_id = ?').bind(u.phone).first(); email = (c && c.email) || ''; } catch (e) { /* compte sans identifiants email */ }
    await eraseAccount(env, db, { account_id: u.phone, email });
    return json({ ok: true });
  }

  return json({ ok: false, reason: 'action' }, 400);
}
