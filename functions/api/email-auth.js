import { json, getUser, upsertUser, generateUniqueCode, GRATUIT_PLAN_INDEX, GRATUIT_PLAN_LABEL } from './_shared.js';
import { verifState, ensureVerifTables, cleanEmail, maskEmail, sendEmail, codeEmailHtml, codeEmailText, issueCode, checkCode, saveAccountEmail } from './_verify.js';

/* Cloudflare Function — /api/email-auth   (Mr KINVOS, accès par inscription email)
   Connexion ET inscription par email, sans mot de passe : un code à 6 chiffres est envoyé par email (Resend).
   Body : { action:'send',  email, nom?, prenom? }        -> { ok, masked, isNew }
          { action:'check', email, code, nom?, prenom? }  -> { ok, phone, code, isNew }
   « phone » est un identifiant interne (12 chiffres) calculé à partir de l'email : tout le reste de l'application
   (comptes, historique, abonnements, achats) continue de fonctionner avec cet identifiant. Le couple { phone, code }
   renvoyé sert ensuite à ouvrir la session avec /api/user-login, comme avant.
   Exige RESEND_API_KEY (voir _verify.js). Sans cette clé : réponse 503, aucun accès n'est donné. */

const FREE_VALIDITY_MS = 100 * 365 * 24 * 60 * 60 * 1000;
const FREE_QUOTA = 999999999;

async function accountIdFor(email) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mrkinvos:' + email));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const digits = BigInt('0x' + hex.slice(0, 16)).toString().padStart(19, '0');
  return '99' + digits.slice(0, 10);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    const email = cleanEmail(body.email);
    if (!email) return json({ ok: false, error: 'Adresse email invalide.' }, 400);

    const vst = await verifState(db, env);
    if (!vst.channels.email) return json({ ok: false, reason: 'email_not_configured', error: "L'envoi d'emails n'est pas encore configuré." }, 503);
    await ensureVerifTables(db);

    const id = await accountIdFor(email);
    const existing = await getUser(db, id);
    const nom = String(body.nom || '').trim().slice(0, 80);
    const prenom = String(body.prenom || '').trim().slice(0, 80);
    const k = 'login:' + id + ':' + email;

    if (body.action === 'send') {
      if (!existing && (!nom || !prenom)) return json({ ok: false, reason: 'name_required', isNew: true, error: 'Indique ton nom et ton prénom pour créer ton compte.' }, 400);
      const issued = await issueCode(db, env, k);
      if (!issued.ok) {
        const msg = issued.reason === 'too_soon' ? 'Attends ' + issued.wait + ' s avant de redemander un code.' : 'Trop de demandes. Réessaie dans une heure.';
        return json({ ok: false, reason: issued.reason, wait: issued.wait, error: msg }, 429);
      }
      const sent = await sendEmail(env, email, issued.code + ' est ton code de connexion Mr KINVOS', codeEmailHtml(issued.code, existing ? 'recover' : 'register', env), codeEmailText(issued.code, existing ? 'recover' : 'register'));
      if (!sent.ok) return json({ ok: false, reason: sent.reason, error: "L'email n'a pas pu être envoyé. Vérifie l'adresse ou réessaie plus tard." }, 502);
      return json({ ok: true, masked: maskEmail(email), isNew: !existing });
    }

    if (body.action === 'check') {
      if (!existing && (!nom || !prenom)) return json({ ok: false, reason: 'name_required', isNew: true, error: 'Indique ton nom et ton prénom pour créer ton compte.' }, 400);
      const r = await checkCode(db, env, k, body.code);
      if (!r.ok) {
        const msg = r.reason === 'wrong' ? 'Code incorrect (' + r.left + ' essai(s) restant(s)).'
          : r.reason === 'too_many_attempts' ? "Trop d'essais. Demande un nouveau code."
          : 'Code expiré. Demande un nouveau code.';
        return json({ ok: false, reason: r.reason, error: msg }, 400);
      }
      if (existing) {
        if (!existing.active) return json({ ok: false, reason: 'inactive', error: 'Ce compte est désactivé.' }, 403);
        return json({ ok: true, phone: id, code: existing.code, isNew: false });
      }
      // Mr KINVOS (13/12/2026) : plus de compte gratuit. Un nouveau compte se crée avec email + mot de passe puis paiement des droits d'accès (mk-account.js).
      return json({ ok: false, reason: 'payment_required', error: "La création d'un compte passe désormais par l'inscription (email + mot de passe) et le paiement des droits d'accès." }, 403);
      const code = await generateUniqueCode(db, 8);
      if (!code) return json({ ok: false, error: 'Impossible de créer le compte, réessaie.' }, 500);
      const now = Date.now();
      const expiryTs = now + FREE_VALIDITY_MS;
      await upsertUser(db, {
        phone: id, nom, prenom, code,
        planIndex: GRATUIT_PLAN_INDEX, planLabel: GRATUIT_PLAN_LABEL, classe: null,
        expiryTs, quotaTotal: FREE_QUOTA, quotaUsed: 0, active: true, createdAt: now, updatedAt: now,
        history: [{ code, planLabel: GRATUIT_PLAN_LABEL, expiryTs, generatedAt: now, source: 'inscription-email' }]
      });
      await saveAccountEmail(db, id, email);
      return json({ ok: true, phone: id, code, isNew: true });
    }
    return json({ ok: false, error: 'Action inconnue.' }, 400);
  } catch (err) {
    return json({ ok: false, error: 'Erreur : ' + err.message }, 500);
  }
}
