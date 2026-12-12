import { requireAdmin, json, listUsers } from './_shared.js';
import { ensureChatTables, ensureUid } from './_chatroom.js';

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const { token } = await request.json();
    if (!(await requireAdmin(env, token))) return json({ error: 'Non autorisé' }, 401);

    const users = await listUsers(db);
    // Emails vérifiés (table créée à la première vérification ; absente = aucun email enregistré)
    const emails = {};
    try {
      const r = await db.prepare('SELECT phone, email FROM account_emails').all();
      for (const x of (r.results || [])) emails[x.phone] = x.email;
    } catch (e) { /* table absente */ }
    for (const u of users) u.email = emails[u.phone] || '';
    // numéro matricule saisi à la création du compte
    try {
      const m = {};
      for (const x of ((await db.prepare('SELECT account_id, matricule FROM mk_credentials WHERE matricule IS NOT NULL').all()).results || [])) m[x.account_id] = x.matricule;
      for (const u of users) u.matricule = m[u.phone] || '';
    } catch (e) { /* colonne pas encore créée */ }
    // identifiant public (MK-…) de chaque compte : créé ici pour ceux qui n'en ont pas encore
    try {
      await ensureChatTables(db);
      const seen = {};
      for (const x of ((await db.prepare('SELECT phone, ts FROM mk_presence').all()).results || [])) seen[x.phone] = x.ts;
      for (const u of users) u.lastSeen = seen[u.phone] || 0;
      const ids = {};
      for (const x of ((await db.prepare('SELECT phone, mk_id FROM users').all()).results || [])) ids[x.phone] = x.mk_id || '';
      let made = 0;
      for (const u of users) {
        if (!ids[u.phone] && made < 400) { ids[u.phone] = await ensureUid(db, u.phone); made++; }
        u.mkId = ids[u.phone] || '';
      }
    } catch (e) { /* l'identifiant n'est qu'un plus : la liste reste affichée */ }
    return json({ ok: true, users });
  } catch (err) {
    return json({ error: 'Erreur lors du chargement des utilisateurs : ' + err.message }, 500);
  }
}
