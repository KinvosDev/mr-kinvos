import { requireAdmin, json, getMkAccessAmount, setMkAccessAmount, MK_DAILY_FICHES, MK_DAILY_EPREUVES } from './_shared.js';

/* Cloudflare Function — /api/admin-mk-settings   (Mr KINVOS, 13/12/2026)
   Réglage du paiement unique « droits d'accès » (plus de formules ni de premium).
   Body : { token, amount? }  -> sans amount : lit ; avec amount : enregistre.
   Réponse : { ok, amount, dailyFiches, dailyEpreuves }  (les deux limites par jour sont fixes, identiques pour tous les comptes). */
export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    if (body.amount !== undefined && body.amount !== null && body.amount !== '') await setMkAccessAmount(db, body.amount);
    return json({ ok: true, amount: await getMkAccessAmount(db), dailyFiches: MK_DAILY_FICHES, dailyEpreuves: MK_DAILY_EPREUVES });
  } catch (err) {
    return json({ error: 'Erreur : ' + err.message }, 500);
  }
}
