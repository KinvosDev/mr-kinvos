/* Mr KINVOS — accès par email (inscription / connexion sans mot de passe).
   Remplace les onglets « Créer un compte / Se connecter / Code oublié » de l'écran d'accueil par un seul panneau :
   email -> code à 6 chiffres reçu par email -> connexion. Le compte est créé au premier code valide (nom + prénom demandés).
   La suite (session, classe en attente, retour à l'écran voulu) est celle de tryLogin() de index.html. */
(function(){
  'use strict';
  function $(id){ return document.getElementById(id); }
  function say(text, ok){ var m = $('mkMsg'); if(!m) return; m.style.color = ok ? 'var(--ok)' : 'var(--danger)'; m.textContent = text; }
  function call(body){
    return fetch('/api/email-auth', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) })
      .then(function(r){ return r.json().catch(function(){ return { ok:false, error:'Réponse invalide du serveur.' }; }); })
      .catch(function(){ return { ok:false, error:'Pas de réseau. Réessaie quand la connexion revient.' }; });
  }
  function vals(){
    return { email: ($('mkEmail') || {}).value || '', nom: ($('mkNom') || {}).value || '', prenom: ($('mkPrenom') || {}).value || '', code: ($('mkCode') || {}).value || '' };
  }
  window.mkSendCode = async function(){
    var v = vals(), btn = $('mkSendBtn');
    if(!v.email.trim()){ say('Entre ton adresse email.'); return; }
    btn.disabled = true; btn.textContent = 'Envoi…';
    var r = await call({ action:'send', email:v.email, nom:v.nom, prenom:v.prenom });
    btn.disabled = false; btn.textContent = 'Recevoir mon code';
    if(r.reason === 'name_required'){ $('mkNames').hidden = false; say('Première visite : indique ton nom et ton prénom, puis reçois ton code.'); return; }
    if(!r.ok){ say(r.error || "Le code n'a pas pu être envoyé."); return; }
    if(r.isNew) $('mkNames').hidden = false;
    $('mkStep2').hidden = false;
    say('Code envoyé à ' + r.masked + '. Regarde aussi dans les indésirables.', true);
    var c = $('mkCode'); if(c) c.focus();
  };
  window.mkCheckCode = async function(){
    var v = vals(), btn = $('mkCheckBtn');
    if(!/^\d{6}$/.test(v.code.trim())){ say('Le code a 6 chiffres.'); return; }
    btn.disabled = true; btn.textContent = 'Vérification…';
    var r = await call({ action:'check', email:v.email, code:v.code.trim(), nom:v.nom, prenom:v.prenom });
    btn.disabled = false; btn.textContent = 'Valider';
    if(!r.ok){ say(r.error || 'Code incorrect.'); if(r.reason === 'name_required') $('mkNames').hidden = false; return; }
    /* Ouvre la session avec la procédure habituelle (champs cachés lus par tryLogin). */
    $('loginPhone').value = r.phone; $('codeInput').value = r.code;
    if(typeof tryLogin === 'function') tryLogin(); else say('Connexion impossible : recharge la page.');
  };
  var css = '.mk-panel{padding:6px 2px}.mk-panel p{margin:0 0 10px;font-size:14px;line-height:1.4}.mk-panel label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}'
    + '.mk-panel input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #cfd8ea;border-radius:12px;font-size:16px;background:#fff}'
    + '.mk-panel input[hidden],.mk-panel [hidden]{display:none!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Remplace le bloc d'accès de l'écran d'accueil (défini dans index.html). */
  window.visitorCardTabsHtml = function(){
    return '<div class="mk-panel">'
      + '<p><b>Accède à Mr KINVOS avec ton email.</b> Pas de mot de passe : tu reçois un code à 6 chiffres. Premier passage = ton compte est créé.</p>'
      + '<label for="mkEmail">Adresse email</label><input id="mkEmail" type="email" inputmode="email" autocomplete="email" placeholder="exemple@gmail.com">'
      + '<div id="mkNames" hidden><label for="mkNom">Nom</label><input id="mkNom" autocomplete="family-name" placeholder="Ex: AGBO">'
      + '<label for="mkPrenom">Prénom</label><input id="mkPrenom" autocomplete="given-name" placeholder="Ex: Marie"></div>'
      + '<button type="button" class="fc-go" id="mkSendBtn" onclick="mkSendCode()">Recevoir mon code</button>'
      + '<div id="mkStep2" hidden><label for="mkCode">Code reçu par email</label><input id="mkCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 chiffres">'
      + '<button type="button" class="fc-go" id="mkCheckBtn" onclick="mkCheckCode()">Valider</button></div>'
      + '<div id="mkMsg" class="fc-msg"></div>'
      /* éléments lus par tryLogin() : cachés, remplis après un code valide */
      + '<input id="loginPhone" type="hidden"><input id="codeInput" type="hidden"><button type="button" id="loginBtn" hidden>Se connecter</button><div id="codeMsg" class="fc-msg"></div>'
      + '</div>';
  };
  /* L'écran d'accueil a pu être dessiné avant ce script : on le redessine avec le nouveau panneau. */
  try{ if(typeof render === 'function') render(); }catch(e){}
})();
