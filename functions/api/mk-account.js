import { json, normalizePhone, getUser, upsertTx, pickCallbackUrl, fetchFedaTransaction, signToken, ADMIN_EMAIL_HARDCODED, FEDAPAY_SECRET_KEY_HARDCODED } from './_shared.js';
import { OWNER_PHONE_HARDCODED, OWNER_CODE_HARDCODED } from './user-login.js';
import { cleanEmail, maskEmail, sendEmail, codeEmailHtml, codeEmailText, issueCode, checkCode, verifState } from './_verify.js';
import { processApprovedTransaction } from './_pay-finalize.js';
import { rateHit } from './_ratelimit.js';
import {
  getMkAccessAmount, MK_ACCESS_LABEL, MK_PASSWORD_MIN,
  ensureMkTables, accountIdFor, hashPassword, checkPassword, getCred
} from './_mkaccount.js';

/* Cloudflare Function — /api/mk-account   (Mr KINVOS, comptes par email + mot de passe, 12/12/2026)
   Body : { action, ... }
     register : { nom, prenom, email, phone, password, password2 }  -> { ok, status:'pending', amount }
                crée le compte « en attente de paiement » (rien n'est actif tant que les droits d'accès ne sont pas payés)
     pay      : { email, password }                                   -> { ok, url, transactionId, amount }   (page de paiement FedaPay)
     justify  : { email, password, ref }                              -> { ok }   (justification de paiement envoyée à l'administrateur, qui valide à la main)
     login    : { email, password }                                   -> { ok, phone, code, nom, prenom, email, tel }
                                                                          ou { ok:false, reason:'invalid' | 'payment_required' | 'locked' | 'inactive' | 'no_account' }
                le couple { phone, code } ouvre ensuite la session avec /api/user-login, comme avant
     forgot   : { email }                                             -> { ok, masked }   (code à 6 chiffres envoyé par email si un compte existe)
     reset    : { email, code, password, password2 }                  -> { ok }
     delete   : { email, password, confirm:'SUPPRIMER' }               -> { ok }   (l'utilisateur supprime lui-même son compte : définitif, 13/12/2026)
   ADMINISTRATEUR : l'email de l'administrateur (ADMIN_EMAIL_HARDCODED) + le mot de passe MK_ADMIN_PASSWORD ouvrent le compte propriétaire
     (login -> { ok, admin:true, adminToken, phone, code ... }) ; adminToken ouvre l'espace administrateur sans nouvelle saisie.
   Le paiement lui-même est confirmé par le webhook FedaPay ou par /api/payment-status (voir _pay-finalize.js, type « mkaccess »). */

/* Administrateur de la plateforme (12/12/2026) : cet email + ce mot de passe ouvrent directement le compte propriétaire (accès illimité, aucun paiement)
   et donnent aussi le jeton de l'espace administrateur. Aucun compte « public » ne peut être créé avec cet email. */
const MK_ADMIN_PASSWORD = 'Kinvos';
const MAX_FAILS = 8;
const LOCK_MS = 15 * 60 * 1000;
const FEDAPAY_API_BASE = 'https://api.fedapay.com/v1';

/* Suppression définitive d'un compte par son propriétaire (13/12/2026).
   Efface le compte, ses identifiants, son profil, ses photos / vocaux / vidéos (R2), ses appartenances aux groupes, ses contacts, blocages, réglages et abonnements de notification.
   Ses messages restent dans les discussions des autres mais sont vidés (« message supprimé »). Les paiements sont conservés (obligation comptable). */
export async function eraseAccount(env, db, cred) {
  const phone = String(cred.account_id);
  const email = String(cred.email);
  const run = async (sql, ...binds) => { try { await db.prepare(sql).bind(...binds).run(); } catch (e) { /* table absente : rien à effacer */ } };
  const all = async (sql, ...binds) => { try { return (await db.prepare(sql).bind(...binds).all()).results || []; } catch (e) { return []; } };
  let uid = '';
  try { const r = await db.prepare('SELECT mk_id FROM users WHERE phone = ?').bind(phone).first(); uid = (r && r.mk_id) || ''; } catch (e) {}
  const ids = uid ? [phone, uid, 'u:' + uid] : [phone];

  // fichiers stockés (R2) : médias de la messagerie + photos de profil
  const bucket = env.FPB_IMAGES;
  if (bucket) {
    const keys = [];
    for (const r of await all('SELECT id FROM mk_media WHERE phone = ?', phone)) keys.push('chat/' + r.id);
    const pr = (await all('SELECT avatar, cover, gallery FROM user_profiles WHERE phone = ?', phone))[0];
    if (pr) {
      for (const k of [pr.avatar, pr.cover]) if (k && typeof k === 'string') keys.push(k);
      try { for (const k of JSON.parse(pr.gallery || '[]')) if (typeof k === 'string') keys.push(k); } catch (e) {}
    }
    for (const k of keys) { try { await bucket.delete(k); } catch (e) {} }
  }

  // messages : vidés (le fil des autres personnes reste lisible)
  for (const id of ids) await run("UPDATE mk_msgs SET deleted = 1, text = '', media = '' WHERE phone = ?", id);
  for (const t of ['mk_media', 'mk_members', 'mk_mutes', 'mk_presence', 'mk_typing', 'mk_votes', 'mk_prefs', 'mk_state', 'mk_gmembers', 'user_profiles', 'push_subs', 'account_emails', 'contacts']) {
    await run('DELETE FROM ' + t + ' WHERE phone = ?', phone);
  }
  for (const id of ids) {
    await run('DELETE FROM mk_reads WHERE who = ?', id);
    await run('DELETE FROM mk_blocks WHERE phone = ? OR other = ?', id, id);
    await run('DELETE FROM mk_contacts WHERE uid = ? OR other = ?', id, id);
  }
  await run('DELETE FROM mk_credentials WHERE email = ?', email);
  await run('DELETE FROM users WHERE phone = ?', phone);
}

function bad(error, reason, status = 400, extra) { return json(Object.assign({ ok: false, error, reason: reason || 'invalid' }, extra || {}), status); }

function checkNewPassword(password, password2) {
  const p = String(password || '');
  if (p.length < MK_PASSWORD_MIN) return 'Le mot de passe doit avoir au moins ' + MK_PASSWORD_MIN + ' caractères.';
  if (p.length > 100) return 'Mot de passe trop long (100 caractères au maximum).';
  if (password2 !== undefined && p !== String(password2 || '')) return 'Les deux mots de passe ne sont pas identiques.';
  return '';
}

/* Retrouve le compte d'un email : identifiants créés ici, ou comptes déjà existants (créés par code email, ou ancien compte
   téléphone dont l'email avait été enregistré). Sert à « Mot de passe oublié » : un ancien compte choisit ainsi son mot de passe. */
async function findAccount(db, email) {
  const cred = await getCred(db, email);
  if (cred) return { accountId: cred.account_id, cred };
  const id = await accountIdFor(email);
  const u1 = await getUser(db, id);
  if (u1) return { accountId: id, user: u1 };
  try {
    const r = await db.prepare('SELECT phone FROM account_emails WHERE email = ? LIMIT 2').bind(email).all();
    if (r.results && r.results.length === 1) {
      const u2 = await getUser(db, r.results[0].phone);
      if (u2) return { accountId: u2.phone, user: u2 };
    }
  } catch (e) { /* table absente : pas d'ancien compte */ }
  return null;
}

/* Vérifie email + mot de passe (avec blocage après trop d'essais). Renvoie { cred } ou { error: Response }. */
async function authCred(db, email, password) {
  const cred = email ? await getCred(db, email) : null;
  if (!cred) {
    await hashPassword(password || 'x');   // même durée de calcul : on ne révèle pas si l'email existe
    return { error: bad('Email ou mot de passe incorrect.', 'invalid', 401) };
  }
  const now = Date.now();
  if ((cred.fails || 0) >= MAX_FAILS && now - (cred.fail_ts || 0) < LOCK_MS) {
    const min = Math.ceil((LOCK_MS - (now - cred.fail_ts)) / 60000);
    return { error: bad('Trop d\'essais. Réessaie dans ' + min + ' minute(s), ou utilise « Mot de passe oublié ».', 'locked', 429) };
  }
  if (!(await checkPassword(password, cred.pwd))) {
    const fails = ((cred.fails || 0) >= MAX_FAILS && now - (cred.fail_ts || 0) >= LOCK_MS) ? 1 : (cred.fails || 0) + 1;
    await db.prepare('UPDATE mk_credentials SET fails = ?, fail_ts = ? WHERE email = ?').bind(fails, now, email).run();
    return { error: bad('Email ou mot de passe incorrect.', 'invalid', 401) };
  }
  if (cred.fails) await db.prepare('UPDATE mk_credentials SET fails = 0 WHERE email = ?').bind(email).run();
  return { cred };
}

/* Un paiement déjà effectué mais pas encore enregistré (webhook en retard) : on interroge FedaPay directement, comme /api/payment-status. */
async function syncPendingPayment(db, cred) {
  if (!cred || !cred.tx_id) return cred;
  try {
    const tx = await fetchFedaTransaction(FEDAPAY_SECRET_KEY_HARDCODED, cred.tx_id);
    const st = tx && String(tx.status || '').toLowerCase();
    if (st === 'approved' || st === 'transferred') {
      await processApprovedTransaction(db, { ...tx, id: tx.id || cred.tx_id });
      return (await getCred(db, cred.email)) || cred;
    }
  } catch (e) { /* FedaPay injoignable : le compte reste en attente, réessai à la prochaine connexion */ }
  return cred;
}

async function createFedaTransaction(request, cred, amount) {
  const customerBase = { firstname: String(cred.prenom || 'Client'), lastname: String(cred.nom || 'Client'), email: cred.email };
  const body = (withPhone) => JSON.stringify({
    description: MK_ACCESS_LABEL + ' - paiement unique',
    amount,
    currency: { iso: 'XOF' },
    callback_url: pickCallbackUrl('/', request),   // FedaPay y ajoute ?id=<transaction>&status=… : l'application reprend alors la vérification (voir index.html, écran d'accueil)
    customer: withPhone && cred.tel ? Object.assign({ phone_number: { number: String(cred.tel), country: 'bj' } }, customerBase) : customerBase
  });
  const headers = { 'Authorization': 'Bearer ' + FEDAPAY_SECRET_KEY_HARDCODED, 'Content-Type': 'application/json' };
  let txRes = await fetch(FEDAPAY_API_BASE + '/transactions', { method: 'POST', headers, body: body(true) });
  let txData = await txRes.json().catch(() => ({}));
  if (!txRes.ok && cred.tel) {   // numéro refusé par FedaPay (ex. numéro étranger) : on réessaie sans le numéro
    txRes = await fetch(FEDAPAY_API_BASE + '/transactions', { method: 'POST', headers, body: body(false) });
    txData = await txRes.json().catch(() => ({}));
  }
  if (!txRes.ok) return { error: txData.message || 'Erreur lors de la création de la transaction.' };
  const transactionId = (txData['v1/transaction'] && txData['v1/transaction'].id) || txData.id;
  if (!transactionId) return { error: 'Identifiant de transaction introuvable.' };
  const tokenRes = await fetch(FEDAPAY_API_BASE + '/transactions/' + transactionId + '/token', { method: 'POST', headers });
  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.url) return { error: tokenData.message || 'Erreur lors de la génération du lien de paiement.' };
  return { url: tokenData.url, transactionId };
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  let body;
  try { body = await request.json(); } catch (e) { return bad('Requête invalide.', 'invalid'); }
  try {
    await ensureMkTables(db);
    const action = String((body && body.action) || '');
    const email = cleanEmail(body && body.email);

    /* ---------- Création du compte (en attente de paiement) ---------- */
    if (action === 'register') {
      // anti-abus : au plus 8 créations par heure et par connexion, 5 par heure et par email
      const ipKey = request.headers.get('CF-Connecting-IP') || 'inconnue';
      if (await rateHit(db, 'reg-ip:' + ipKey, 8, 3600000) || (email && await rateHit(db, 'reg-mail:' + email, 5, 3600000))) return bad('Trop de tentatives de création de compte. Réessaie dans une heure.', 'rate', 429);
      const nom = String(body.nom || '').trim().slice(0, 80);
      const prenom = String(body.prenom || '').trim().slice(0, 80);
      const tel = normalizePhone(body.phone);
      if (!nom) return bad('Indique ton nom.', 'nom');
      if (!prenom) return bad('Indique tes prénoms.', 'prenom');
      if (!email) return bad('Adresse email invalide.', 'email');
      if (email === String(ADMIN_EMAIL_HARDCODED).trim().toLowerCase()) return bad('Un compte existe déjà avec cet email. Connecte-toi.', 'exists', 409);
      const matricule = String(body.matricule || '').trim().slice(0, 40);
      if (matricule.length < 3) return bad('Indique ton numéro matricule ou ton identifiant enseignant. Actualise l\u2019application si le champ n\u2019apparaît pas.', 'matricule');
      if (tel.length < 8 || tel.length > 15) return bad('Numéro de téléphone invalide.', 'phone');
      const pwErr = checkNewPassword(body.password, body.password2);
      if (pwErr) return bad(pwErr, 'password');

      const existing = await getCred(db, email);
      if (existing && existing.status === 'active' && await getUser(db, existing.account_id)) {
        return bad('Un compte existe déjà avec cet email. Connecte-toi.', 'exists', 409);
      }
      if (!existing) {
        const found = await findAccount(db, email);   // ancien compte (créé par code email ou par téléphone) : on ne crée pas de doublon
        if (found) return bad('Un compte existe déjà avec cet email. Utilise « Mot de passe oublié » pour choisir ton mot de passe.', 'exists_legacy', 409);
      }
      const id = existing ? existing.account_id : await accountIdFor(email);
      await db.prepare(`INSERT INTO mk_credentials (email, account_id, nom, prenom, tel, pwd, status, fails, fail_ts, created_at)
        VALUES (?,?,?,?,?,?, 'pending', 0, 0, ?)
        ON CONFLICT(email) DO UPDATE SET nom=excluded.nom, prenom=excluded.prenom, tel=excluded.tel, pwd=excluded.pwd, status='pending', fails=0, fail_ts=0`)
        .bind(email, id, nom, prenom, tel, await hashPassword(body.password), Date.now()).run();
      await db.prepare('UPDATE mk_credentials SET matricule = ? WHERE email = ?').bind(matricule, email).run();
      return json({ ok: true, status: 'pending', amount: (await getMkAccessAmount(db)) });
    }

    /* ---------- Paiement des droits d'accès ---------- */
    if (action === 'pay') {
      const a = await authCred(db, email, body.password);
      if (a.error) return a.error;
      let cred = await syncPendingPayment(db, a.cred);
      if (cred.status === 'active' && await getUser(db, cred.account_id)) return json({ ok: true, alreadyActive: true });
      const r = await createFedaTransaction(request, cred, (await getMkAccessAmount(db)));
      if (r.error) return bad(r.error, 'fedapay', 502);
      // Réservation AVANT la redirection : le webhook (ou /api/payment-status) retrouve le compte à valider.
      await upsertTx(db, r.transactionId, {
        type: 'mkaccess', status: 'pending', phone: cred.account_id, matiere: email,
        nom: cred.nom, prenom: cred.prenom, amount: (await getMkAccessAmount(db)), createdAt: Date.now()
      });
      await db.prepare('UPDATE mk_credentials SET tx_id = ? WHERE email = ?').bind(String(r.transactionId), email).run();
      return json({ ok: true, url: r.url, transactionId: r.transactionId, amount: (await getMkAccessAmount(db)) });
    }

    /* ---------- Justification de paiement (13/12/2026) : la personne a payé mais la validation automatique n'a pas eu lieu ---------- */
    if (action === 'justify') {
      const a = await authCred(db, email, body.password);
      if (a.error) return a.error;
      if (a.cred.status === 'active') return json({ ok: true, alreadyActive: true });
      const ref = String(body.ref || '').trim().slice(0, 600);
      if (ref.length < 4) return bad('Indique le numéro de transaction, le moyen de paiement (MTN, Moov, Celtiis…), le montant et la date.', 'ref');
      if (await rateHit(db, 'justify:' + email, 5, 3600000)) return bad('Trop d\u2019envois. Réessaie dans une heure.', 'rate', 429);
      await db.prepare('UPDATE mk_credentials SET proof_text = ?, proof_ts = ? WHERE email = ?').bind(ref, Date.now(), email).run();
      return json({ ok: true });
    }

    /* ---------- Connexion ---------- */
    if (action === 'login') {
      if (email && email === String(ADMIN_EMAIL_HARDCODED).trim().toLowerCase()) {
        if (String(body.password || '') !== MK_ADMIN_PASSWORD) return bad('Email ou mot de passe incorrect.', 'invalid', 401);
        const adminToken = await signToken(env, { role: 'admin', email: ADMIN_EMAIL_HARDCODED, exp: Date.now() + 12 * 60 * 60 * 1000 });
        return json({ ok: true, admin: true, adminToken, phone: OWNER_PHONE_HARDCODED, code: OWNER_CODE_HARDCODED, nom: 'KINVOEDO FREJUS S.E', prenom: '', email, tel: '' });
      }
      const a = await authCred(db, email, body.password);
      if (a.error) return a.error;
      let cred = a.cred;
      if (cred.status !== 'active') cred = await syncPendingPayment(db, cred);
      if (cred.status !== 'active') {
        return json({ ok: false, reason: 'payment_required', error: 'Ton compte est créé mais les droits d\'accès ne sont pas encore payés.', amount: (await getMkAccessAmount(db)), nom: cred.nom, prenom: cred.prenom, justified: !!cred.proof_ts }, 402);
      }
      const user = await getUser(db, cred.account_id);
      if (!user) return bad('Ce compte n\'existe plus. Contacte-nous.', 'no_account', 404);
      if (!user.active) return bad('Ce compte a été désactivé. Contacte-nous.', 'inactive', 403);
      return json({ ok: true, phone: cred.account_id, code: user.code, nom: user.nom, prenom: user.prenom, email, tel: cred.tel || '' });
    }

    /* ---------- Espace administrateur : jeton pour le compte propriétaire connecté (téléphone + code d'accès du propriétaire) ---------- */
    if (action === 'admintoken') {
      const okOwner = normalizePhone(body.phone) === normalizePhone(OWNER_PHONE_HARDCODED) && String(body.code || '').trim().toUpperCase() === OWNER_CODE_HARDCODED;
      if (!okOwner) return bad('Accès refusé.', 'invalid', 403);
      const adminToken = await signToken(env, { role: 'admin', email: ADMIN_EMAIL_HARDCODED, exp: Date.now() + 12 * 60 * 60 * 1000 });
      return json({ ok: true, adminToken });
    }

    /* ---------- Mot de passe oublié : envoi du code ---------- */
    if (action === 'forgot') {
      if (!email) return bad('Adresse email invalide.', 'email');
      if (email === String(ADMIN_EMAIL_HARDCODED).trim().toLowerCase()) return json({ ok: true, masked: maskEmail(email) });   // pas de réinitialisation par code pour l'administrateur
      const vst = await verifState(db, env);
      if (!vst.channels.email) return bad("L'envoi d'emails n'est pas encore configuré. Contacte-nous.", 'email_not_configured', 503);
      const found = await findAccount(db, email);
      if (!found) return json({ ok: true, masked: maskEmail(email) });   // même réponse : on ne révèle pas si l'email a un compte
      const issued = await issueCode(db, env, 'mkreset:' + email);
      if (!issued.ok) {
        const msg = issued.reason === 'too_soon' ? 'Attends ' + issued.wait + ' s avant de redemander un code.' : 'Trop de demandes. Réessaie dans une heure.';
        return bad(msg, issued.reason, 429, { wait: issued.wait });
      }
      const sent = await sendEmail(env, email, issued.code + ' est ton code pour changer ton mot de passe Mr KINVOS',
        codeEmailHtml(issued.code, 'reset', env), codeEmailText(issued.code, 'reset'));
      if (!sent.ok) return bad("L'email n'a pas pu être envoyé. Vérifie l'adresse ou réessaie plus tard.", sent.reason || 'send_failed', 502);
      return json({ ok: true, masked: maskEmail(email) });
    }

    /* ---------- Mot de passe oublié : nouveau mot de passe ---------- */
    if (action === 'reset') {
      if (!email) return bad('Adresse email invalide.', 'email');
      if (email === String(ADMIN_EMAIL_HARDCODED).trim().toLowerCase()) return bad('Code incorrect ou expiré. Demande un nouveau code.', 'expired');
      const pwErr = checkNewPassword(body.password, body.password2);
      if (pwErr) return bad(pwErr, 'password');
      const found = await findAccount(db, email);
      if (!found) return bad('Code incorrect ou expiré. Demande un nouveau code.', 'expired');
      const r = await checkCode(db, env, 'mkreset:' + email, body.code);
      if (!r.ok) {
        const msg = r.reason === 'wrong' ? 'Code incorrect (' + r.left + ' essai(s) restant(s)).'
          : r.reason === 'too_many_attempts' ? "Trop d'essais. Demande un nouveau code."
          : 'Code expiré. Demande un nouveau code.';
        return bad(msg, r.reason);
      }
      const pwd = await hashPassword(body.password);
      if (found.cred) {
        await db.prepare('UPDATE mk_credentials SET pwd = ?, fails = 0, fail_ts = 0 WHERE email = ?').bind(pwd, email).run();
      } else {
        // ancien compte (code email ou téléphone) : l'email vérifié par le code devient son identifiant de connexion
        const u = found.user;
        await db.prepare(`INSERT INTO mk_credentials (email, account_id, nom, prenom, tel, pwd, status, fails, fail_ts, created_at, paid_at)
          VALUES (?,?,?,?,?,?, 'active', 0, 0, ?, ?)`)
          .bind(email, found.accountId, u.nom || '', u.prenom || '', (found.accountId.length === 12 && found.accountId.startsWith('99')) ? '' : found.accountId, pwd, Date.now(), Date.now()).run();
      }
      return json({ ok: true });
    }

    /* ---------- Suppression du compte par son propriétaire ---------- */
    if (action === 'delete') {
      if (email && email === String(ADMIN_EMAIL_HARDCODED).trim().toLowerCase()) return bad('Le compte administrateur ne peut pas être supprimé ici.', 'forbidden', 403);
      if (String(body.confirm || '').trim().toUpperCase() !== 'SUPPRIMER') return bad('Écris SUPPRIMER pour confirmer.', 'confirm');
      const a = await authCred(db, email, body.password);
      if (a.error) return a.error;
      if (normalizePhone(a.cred.account_id) === normalizePhone(OWNER_PHONE_HARDCODED)) return bad('Le compte propriétaire ne peut pas être supprimé ici.', 'forbidden', 403);
      await eraseAccount(env, db, Object.assign({}, a.cred, { email }));
      return json({ ok: true });
    }

    return bad('Action inconnue.', 'invalid');
  } catch (err) {
    return json({ ok: false, reason: 'server', error: 'Erreur : ' + err.message }, 500);
  }
}
