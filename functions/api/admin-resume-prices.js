import { requireAdmin, json, getResumeClassPrices, setResumeClassPrices } from './_shared.js';

// /api/admin-resume-prices : { token, prices? } -> lit ou enregistre le prix de déblocage des résumés, par classe.
export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const { token, prices } = await request.json();
    if (!(await requireAdmin(env, token))) return json({ error: 'Non autorisé' }, 401);
    const out = prices ? await setResumeClassPrices(env.FPB_DB, prices) : await getResumeClassPrices(env.FPB_DB);
    return json({ ok: true, prices: out });
  } catch (err) {
    return json({ error: 'Erreur : ' + err.message }, 500);
  }
}
