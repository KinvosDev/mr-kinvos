import { requireAdmin, json, upsertTx, fetchFedaTransaction, FEDAPAY_SECRET_KEY_HARDCODED } from './_shared.js';
import { processApprovedTransaction } from './_pay-finalize.js';
import { ensureMkTables, getCred, activateMkAccount, getMkAccessAmount } from './_mkaccount.js';
import { sendEmail } from './_verify.js';

/* Cloudflare Function — /api/admin-pending-accounts   (Mr KINVOS, 13/12/2026)
   Comptes créés par email mais PAS encore validés : le compte attend le paiement des droits d'accès (validation automatique par FedaPay)
   ou une validation manuelle de l'administrateur, au vu d'une justification de paiement envoyée par la personne.
   Body : { token, action, email?, amount? }
     list     -> { ok, accounts:[{ email, nom, prenom, tel, matricule, createdAt, txId, txStatus, txAmount, proofText, proofTs, autoIssue }] }
     recheck  : { email }  -> interroge FedaPay pour la transaction de ce compte et valide si elle est payée -> { ok, validated }
     validate : { email, amount? } -> valide le compte à la main (amount = somme reçue ; 0 = offert ; défaut : droits d'accès) -> { ok }
     delete   : { email }  -> supprime la demande en attente (compte jamais validé) -> { ok }
   « autoIssue » = true quand la validation automatique aurait dû avoir lieu (paiement approuvé chez FedaPay mais compte encore en attente). */

export async function onRequestPost(context) {
  const { request, env } = context;
  const db = env.FPB_DB;
  try {
    const body = await request.json();
    if (!(await requireAdmin(env, body.token))) return json({ error: 'Non autorisé' }, 401);
    await ensureMkTables(db);
    const action = String(body.action || 'list');
    const email = String(body.email || '').trim().toLowerCase();

    if (action === 'list') {
      const { results } = await db.prepare("SELECT * FROM mk_credentials WHERE status <> 'active' ORDER BY created_at DESC").all();
      const accounts = [];
      for (const c of (results || [])) {
        let tx = null;
        if (c.tx_id) { try { tx = await db.prepare('SELECT status, amount, paid_at FROM transactions WHERE id = ?').bind(String(c.tx_id)).first(); } catch (e) {} }
        accounts.push({
          email: c.email, nom: c.nom || '', prenom: c.prenom || '', tel: c.tel || '', matricule: c.matricule || '',
          createdAt: c.created_at || 0, txId: c.tx_id || '', txStatus: tx ? tx.status : (c.tx_id ? 'inconnu' : 'aucun'),
          txAmount: tx ? tx.amount : null, proofText: c.proof_text || '', proofTs: c.proof_ts || 0,
          autoIssue: !!(tx && tx.status === 'paid')
        });
      }
      return json({ ok: true, accounts, amount: await getMkAccessAmount(db) });
    }

    if (!email) return json({ error: 'Email manquant.' }, 400);
    const cred = await getCred(db, email);
    if (!cred) return json({ error: 'Compte introuvable (déjà validé ou supprimé).' }, 404);

    if (action === 'recheck') {
      if (!cred.tx_id) return json({ ok: true, validated: false, reason: 'no_tx' });
      let tx = null;
      try { tx = await fetchFedaTransaction(FEDAPAY_SECRET_KEY_HARDCODED, cred.tx_id); } catch (e) { return json({ error: 'FedaPay injoignable, réessaie.' }, 502); }
      const st = tx && String(tx.status || '').toLowerCase();
      if (st === 'approved' || st === 'transferred') {
        await processApprovedTransaction(db, { ...tx, id: tx.id || cred.tx_id });
        const after = await getCred(db, email);
        return json({ ok: true, validated: !!(after && after.status === 'active'), fedapay: st });
      }
      return json({ ok: true, validated: false, fedapay: st || 'inconnu' });
    }

    if (action === 'validate') {
      if (cred.status === 'active') return json({ ok: true, already: true });
      const now = Date.now();
      const amount = body.amount === undefined || body.amount === null || body.amount === '' ? await getMkAccessAmount(db) : Math.max(0, Math.round(Number(body.amount) || 0));
      await activateMkAccount(db, email, cred.account_id, cred.tx_id || null);
      if (amount > 0) {
        await upsertTx(db, 'manuel-' + now + '-' + cred.account_id, {
          type: 'mkaccess', source: 'manuel', status: 'paid', phone: cred.account_id, matiere: email,
          nom: cred.nom, prenom: cred.prenom, amount, paidAt: now, createdAt: now
        });
      }
      try {
        await sendEmail(env, email, 'Ton compte Mr KINVOS est validé',
          '<p>Bonjour ' + (cred.prenom || '') + ',</p><p>Ton compte <b>Mr KINVOS</b> est maintenant validé. Tu peux te connecter avec ton email et ton mot de passe.</p>',
          'Bonjour ' + (cred.prenom || '') + ', ton compte Mr KINVOS est maintenant validé. Tu peux te connecter avec ton email et ton mot de passe.');
      } catch (e) { /* l'email de confirmation est facultatif */ }
      return json({ ok: true });
    }

    if (action === 'delete') {
      if (cred.status === 'active') return json({ error: 'Ce compte est déjà validé : supprime-le depuis « Comptes ».' }, 400);
      await db.prepare("DELETE FROM mk_credentials WHERE email = ? AND status <> 'active'").bind(email).run();
      return json({ ok: true });
    }

    return json({ error: 'Action inconnue.' }, 400);
  } catch (err) {
    return json({ error: 'Erreur : ' + err.message }, 500);
  }
}
