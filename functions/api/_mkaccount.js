import { getUser, upsertUser, generateUniqueCode, GRATUIT_PLAN_INDEX, MK_ACCESS_PLAN_LABEL, MK_ACCESS_DEFAULT_AMOUNT, getMkAccessAmount } from './_shared.js';
import { ensureVerifTables, saveAccountEmail } from './_verify.js';

/* Comptes Mr KINVOS par EMAIL + MOT DE PASSE (12/12/2026).
   Parcours : inscription (nom, prénoms, email, téléphone, mot de passe) -> paiement des droits d'accès par FedaPay
   -> le compte est validé automatiquement (webhook ou vérification active de /api/payment-status) -> connexion email + mot de passe.
   Table créée à la demande (aucune migration) :
     - mk_credentials : un compte par email (identifiant interne, mot de passe haché, statut « pending » puis « active »).
   Le reste de l'application ne change pas : le compte payé est un compte « users » ordinaire, dont l'identifiant interne
   (12 chiffres, calculé à partir de l'email, comme dans email-auth.js) joue le rôle du « numéro » ; la connexion email + mot de passe
   renvoie le couple { phone, code } qui ouvre la session avec /api/user-login. */

export const MK_ACCESS_AMOUNT = MK_ACCESS_DEFAULT_AMOUNT;   // FCFA : droits d'accès, paiement unique (valeur par défaut ; le montant réel est lu par getMkAccessAmount)
export { getMkAccessAmount };
export const MK_ACCESS_LABEL = "Droits d'accès Mr KINVOS";
export const MK_PASSWORD_MIN = 6;
const FREE_VALIDITY_MS = 100 * 365 * 24 * 60 * 60 * 1000;
const FREE_QUOTA = 999999999;
const PBKDF2_ITERATIONS = 100000;                    // maximum accepté par Cloudflare Workers

let tablesReady = false;
export async function ensureMkTables(db) {
  if (tablesReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS mk_credentials (
    email TEXT PRIMARY KEY, account_id TEXT NOT NULL, nom TEXT, prenom TEXT, tel TEXT,
    pwd TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
    fails INTEGER DEFAULT 0, fail_ts INTEGER DEFAULT 0,
    tx_id TEXT, created_at INTEGER, paid_at INTEGER)`).run();
  try { await db.prepare('ALTER TABLE mk_credentials ADD COLUMN matricule TEXT').run(); } catch (e) { /* colonne déjà présente */ }
  try { await db.prepare('ALTER TABLE mk_credentials ADD COLUMN proof_text TEXT').run(); } catch (e) { /* colonne déjà présente */ }
  try { await db.prepare('ALTER TABLE mk_credentials ADD COLUMN proof_ts INTEGER').run(); } catch (e) { /* colonne déjà présente */ }
  await ensureVerifTables(db);
  tablesReady = true;
}

/* Identifiant interne du compte, calculé à partir de l'email (même calcul que email-auth.js : les comptes déjà créés par email restent reconnus). */
export async function accountIdFor(email) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mrkinvos:' + email));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const digits = BigInt('0x' + hex.slice(0, 16)).toString().padStart(19, '0');
  return '99' + digits.slice(0, 10);
}

function toHex(buf) { return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join(''); }
function fromHex(h) { const a = new Uint8Array(h.length / 2); for (let i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await pbkdf2(String(password), salt, PBKDF2_ITERATIONS);
  return 'pbkdf2$' + PBKDF2_ITERATIONS + '$' + toHex(salt) + '$' + toHex(bits);
}
export async function checkPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Math.min(Number(parts[1]) || PBKDF2_ITERATIONS, PBKDF2_ITERATIONS);
  const bits = toHex(await pbkdf2(String(password), fromHex(parts[2]), iterations));
  const want = parts[3];
  if (bits.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < bits.length; i++) diff |= bits.charCodeAt(i) ^ want.charCodeAt(i);   // comparaison à durée constante
  return diff === 0;
}

export async function getCred(db, email) {
  return await db.prepare('SELECT * FROM mk_credentials WHERE email = ?').bind(email).first();
}

/* Active le compte payé : crée (ou garde) le compte « users » à vie, au niveau d'accès de base, et passe l'identifiant en « active ».
   Idempotent : appelée par le webhook ET par la vérification active du paiement. */
export async function activateMkAccount(db, email, accountId, txId) {
  await ensureMkTables(db);
  const cred = await getCred(db, email);
  const now = Date.now();
  let user = await getUser(db, accountId);
  if (!user) {
    const code = await generateUniqueCode(db, 8);
    if (!code) throw new Error('code unique impossible');
    const expiryTs = now + FREE_VALIDITY_MS;
    user = await upsertUser(db, {
      phone: accountId,
      nom: (cred && cred.nom) || 'Client', prenom: (cred && cred.prenom) || '', code,
      planIndex: GRATUIT_PLAN_INDEX, planLabel: MK_ACCESS_PLAN_LABEL, classe: null,
      expiryTs, quotaTotal: FREE_QUOTA, quotaUsed: 0, active: true, createdAt: now, updatedAt: now,
      history: [{ code, planLabel: MK_ACCESS_PLAN_LABEL, expiryTs, generatedAt: now, source: 'inscription-email-payee', tx: txId || null }]
    });
  } else if (!user.active || (user.planIndex === GRATUIT_PLAN_INDEX && user.planLabel !== MK_ACCESS_PLAN_LABEL)) {
    // compte ancien (créé sans paiement) qui paie ou est validé à la main : il passe en « Accès Mr KINVOS »
    user.active = true; user.updatedAt = now;
    if (user.planIndex === GRATUIT_PLAN_INDEX) {
      user.planLabel = MK_ACCESS_PLAN_LABEL;
      user.history = [...(user.history || []), { code: user.code, planLabel: MK_ACCESS_PLAN_LABEL, generatedAt: now, source: 'acces-valide', tx: txId || null }];
    }
    await upsertUser(db, user);
  }
  await saveAccountEmail(db, accountId, email);
  if (cred) await db.prepare("UPDATE mk_credentials SET status = 'active', paid_at = ?, fails = 0 WHERE email = ?").bind(now, email).run();
  return user;
}
