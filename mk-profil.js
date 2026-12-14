/* Mr KINVOS — PROFIL propre à Mr KINVOS (11/12/2026).
   Écran plein écran, style Messenger, qui reste dans l'application : photo de profil, couverture, nom et prénom,
   école / classe / ville, contact, présentation, galerie de photos, accès. Aucun écran FicheProBot.
   Réutilise les fonctions serveur existantes (/api/profile-get, /api/profile-update, /api/profile-photo). */
(function(){
  'use strict';
  var P = null, draft = null, busy = false, toastT = 0;

  var css = [
  '#mkProf{position:fixed;inset:0;z-index:9100;background:#EEF3FB;display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:#0F1B2D}',
  'body.mk-has-bar:not(.mk-kb) #mkProf{bottom:var(--mkbar,76px)}',
  '#mkProf .mkp-wrap{width:100%;max-width:640px;margin:0 auto;height:100%;display:flex;flex-direction:column;background:#EEF3FB}',
  '#mkProf .mkp-head{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 12px 9px 4px;background:#fff;box-shadow:0 2px 12px rgba(16,38,63,.08);position:relative;z-index:2}',
  '#mkProf .mkp-bk{flex:none;width:40px;height:40px;border:none;background:none;color:#0A6CF0;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}',
  '#mkProf .mkp-bk:active{background:#EEF3FB}',
  '#mkProf .mkp-bk svg{width:26px;height:26px}',
  '#mkProf .mkp-head b{flex:1;font:800 16.5px Poppins,Inter,sans-serif}',
  '#mkProf .mkp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:16px}',
  '#mkProf .mkp-hero{background:#fff;margin-bottom:10px;padding-bottom:16px;text-align:center}',
  '#mkProf .mkp-cover{position:relative;height:120px;background:linear-gradient(135deg,#34A8FF,#0A6CF0 60%,#0652CC) center/cover no-repeat}',
  '#mkProf .mkp-cbtn{position:absolute;right:10px;top:10px;border:none;border-radius:16px;background:rgba(15,27,45,.55);color:#fff;font:600 11px Inter,sans-serif;padding:7px 12px;display:flex;align-items:center;gap:6px;cursor:pointer;backdrop-filter:blur(4px)}',
  '#mkProf .mkp-cbtn svg{width:15px;height:15px}',
  '#mkProf .mkp-avw{position:relative;width:104px;height:104px;margin:-52px auto 0}',
  '#mkProf .mkp-av{width:104px;height:104px;border-radius:50%;border:4px solid #fff;background:linear-gradient(145deg,#5BB4FF,#0A6CF0);color:#fff;display:flex;align-items:center;justify-content:center;font:800 35px Poppins,sans-serif;overflow:hidden;box-shadow:0 6px 18px rgba(10,108,240,.25);cursor:pointer}',
  '#mkProf .mkp-av img{width:100%;height:100%;object-fit:cover}',
  '#mkProf .mkp-cam{position:absolute;right:0;bottom:2px;width:34px;height:34px;border-radius:50%;border:3px solid #fff;background:#0A6CF0;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
  '#mkProf .mkp-cam svg{width:16px;height:16px}',
  '#mkProf .mkp-nm{font:800 19.5px Poppins,Inter,sans-serif;margin:10px 16px 0;overflow-wrap:anywhere}',
  '#mkProf .mkp-sub{font:500 12.5px/1.4 Inter,sans-serif;color:#5B6B82;margin:3px 16px 0;overflow-wrap:anywhere}',
  '#mkProf .mkp-rm{border:none;background:none;color:#E41E3F;font:600 11.5px Inter,sans-serif;margin-top:8px;cursor:pointer;padding:4px 8px}',
  '#mkProf .mkp-meter{margin:14px 18px 0;text-align:left}',
  '#mkProf .mkp-mt{display:flex;justify-content:space-between;font:600 11px Inter,sans-serif;color:#5B6B82;margin-bottom:5px}',
  '#mkProf .mkp-bar{height:7px;border-radius:4px;background:#E3EAF5;overflow:hidden}',
  '#mkProf .mkp-bar i{display:block;font-style:normal;height:7px;min-width:2px;border-radius:4px;background:linear-gradient(90deg,#34A8FF,#0A6CF0)}',
  '#mkProf .mkp-card{box-sizing:border-box;min-width:0;background:#fff;border-radius:16px;margin:0 12px 10px;padding:14px 14px 6px;box-shadow:0 1px 2px rgba(16,38,63,.05),0 4px 14px rgba(16,38,63,.05)}',
  '#mkProf .mkp-card h3{margin:0 0 10px;font:800 14px Poppins,Inter,sans-serif}',
  '#mkProf .mkp-f{display:block;margin:0 0 12px;min-width:0}',
  '#mkProf .mkp-f span{display:block;font:600 11px Inter,sans-serif;color:#5B6B82;margin:0 0 4px 2px}',
  '#mkProf .mkp-f input,#mkProf .mkp-f select,#mkProf .mkp-f textarea{width:100%;box-sizing:border-box;border:none;outline:none;background:#F0F4FA;border-radius:12px;padding:12px 14px;font:400 16px Inter,sans-serif;color:#0F1B2D;box-shadow:inset 0 0 0 1px #E3EAF5;transition:box-shadow .15s}',
  '#mkProf .mkp-f textarea{resize:vertical;min-height:84px}',
  '#mkProf .mkp-f input:focus,#mkProf .mkp-f select:focus,#mkProf .mkp-f textarea:focus{background:#fff;box-shadow:inset 0 0 0 1.5px #5AA9FF}',
  '#mkProf .mkp-f input:disabled{color:#7A8799;background:#F4F6FA}',
  '#mkProf .mkp-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}',
  '#mkProf .mkp-hint{font:500 11px/1.4 Inter,sans-serif;color:#5B6B82;margin:-4px 2px 12px}',
  '#mkProf .mkp-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}',
  '#mkProf .mkp-th{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#E3EAF5}',
  '#mkProf .mkp-th img{width:100%;height:100%;object-fit:cover;display:block}',
  '#mkProf .mkp-th button{position:absolute;top:4px;right:4px;width:24px;height:24px;border:none;border-radius:50%;background:rgba(15,27,45,.65);color:#fff;font-size:13px;line-height:1;cursor:pointer}',
  '#mkProf .mkp-add{aspect-ratio:1;border:2px dashed #9CCBFF;border-radius:12px;background:#F5FAFF;color:#0A6CF0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 11px Inter,sans-serif;cursor:pointer}',
  '#mkProf .mkp-add svg{width:24px;height:24px}',
  '#mkProf .mkp-row{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #EEF1F6;font:500 13px Inter,sans-serif}',
  '#mkProf .mkp-row:last-of-type{border-bottom:none}',
  '#mkProf .mkp-row span{color:#5B6B82}',
  '#mkProf .mkp-out{display:block;width:calc(100% - 24px);margin:4px 12px 10px;padding:13px;border:none;border-radius:14px;background:#fff;color:#E41E3F;font:700 14px Inter,sans-serif;cursor:pointer;box-shadow:0 1px 2px rgba(16,38,63,.05)}',
  '#mkProf .mkp-foot{flex:none;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(238,243,251,0),#EEF3FB 30%)}',
  '#mkProf .mkp-save{display:block;width:100%;border:none;border-radius:24px;padding:14px;background:linear-gradient(135deg,#34A8FF,#0A6CF0);color:#fff;font:700 14.5px Inter,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(10,108,240,.32)}',
  '#mkProf .mkp-save:disabled{opacity:.6}',
  '#mkProf .mkp-toast{position:absolute;left:50%;bottom:78px;transform:translateX(-50%);max-width:88%;background:#0F1B2D;color:#fff;font:600 12.5px/1.35 Inter,sans-serif;padding:10px 16px;border-radius:20px;box-shadow:0 6px 18px rgba(0,0,0,.25);text-align:center;z-index:5}',
  '#mkProf .mkp-toast.err{background:#C62840}',
  '#mkProf .mkp-load{margin:auto;text-align:center;color:#5B6B82;font-size:13px;padding:30px}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'mkProfCss'; st.textContent = css; document.head.appendChild(st);

  var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function img(u){ try{ return fpbProfImg(u); }catch(e){ return u || ''; } }
  function root(){ return document.getElementById('mkProf'); }
  function q(id){ var r = root(); return r ? r.querySelector('#' + id) : null; }
  function isOwner(){ try{ return !!isOwnerAccount(); }catch(e){ return false; } }

  function toast(msg, err){
    var r = root(); if(!r) return;
    var t = r.querySelector('.mkp-toast'); if(t) t.remove();
    t = document.createElement('div'); t.className = 'mkp-toast' + (err ? ' err' : ''); t.textContent = msg; r.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(function(){ if(t.parentNode) t.remove(); }, err ? 4500 : 2200);
  }

  /* Garde ce qui est tapé dans les champs quand l'écran est redessiné (envoi d'une photo, etc.). */
  function capture(){
    if(!q('mpEcole')) return;
    var g = function(id){ var e = q(id); return e ? e.value : undefined; };
    draft = { nom:g('mpNom'), prenom:g('mpPrenom'), ecole:g('mpEcole'), circ:g('mpCirc'), classe:g('mpClasse'), directeur:g('mpDir'),
              fonction:g('mpFonction'), ville:g('mpVille'), email:g('mpEmail'), whatsapp:g('mpWa'), bio:g('mpBio') };
  }
  function val(k, fallback){ return esc(draft && draft[k] !== undefined ? draft[k] : (fallback || '')); }

  function field(label, id, k, base, extra){
    return '<label class="mkp-f"><span>' + esc(label) + '</span><input id="' + id + '" value="' + val(k, base) + '" ' + (extra || '') + '></label>';
  }

  function render(){
    var r = root(); if(!r) return;
    var s = {}; try{ s = getSession() || {}; }catch(e){}
    var body = r.querySelector('.mkp-body'), top = body ? body.scrollTop : 0;
    if(!P){ r.querySelector('.mkp-wrap').innerHTML = head() + '<div class="mkp-load">Chargement de ton profil…</div>'; return; }
    var owner = isOwner(), p = P;
    var full = ((s.prenom || p.prenom || '') + ' ' + (s.nom || p.nom || '')).trim() || 'Mon compte';
    var ini = ((s.prenom || p.prenom || s.nom || p.nom || '?').trim().charAt(0) || '?').toUpperCase();
    var sub = [p.fonction, p.classe, p.ecole].filter(Boolean).join(' · ');
    var comp = { pct:0, done:0, total:12 }; try{ comp = fpbProfCompletion(p); }catch(e){}
    var nameLocked = !!p.ambassador;
    var left = p.nameChangesLeft;
    var classes = ['<option value="">Choisir…</option>'].concat((typeof PROFINFO_CLASSES !== 'undefined' ? PROFINFO_CLASSES : ['Maternelle','CI','CP','CE1','CE2','CM1','CM2']).map(function(c){
      return '<option value="' + c + '"' + ((draft && draft.classe !== undefined ? draft.classe : p.classe) === c ? ' selected' : '') + '>' + c + '</option>';
    })).join('');
    var expiry = '—';
    try{ expiry = (s.expiryTs - Date.now() > 20*365*24*3600*1000) ? 'Sans limite' : new Date(s.expiryTs).toLocaleDateString('fr-FR'); }catch(e){}
    var g = p.gallery || [], gmax = p.galleryMax || 8;

    r.querySelector('.mkp-wrap').innerHTML = head() +
    '<div class="mkp-body">' +
      '<div class="mkp-hero">' +
        '<div class="mkp-cover"' + (p.cover ? ' style="background-image:url(\'' + esc(img(p.cover)) + '\')"' : '') + '><button type="button" class="mkp-cbtn" onclick="document.getElementById(\'mpFCover\').click()">' + CAM + (p.cover ? 'Changer la couverture' : 'Ajouter une couverture') + '</button></div>' +
        '<div class="mkp-avw"><div class="mkp-av" onclick="' + (p.avatar ? 'mkProfZoom(\'' + esc(img(p.avatar)) + '\')' : 'document.getElementById(\'mpFAvatar\').click()') + '">' + (p.avatar ? '<img src="' + esc(img(p.avatar)) + '" alt="Ma photo">' : esc(ini)) + '</div>' +
          '<button type="button" class="mkp-cam" aria-label="Changer ma photo de profil" onclick="document.getElementById(\'mpFAvatar\').click()">' + CAM + '</button></div>' +
        '<div class="mkp-nm">' + esc(full) + '</div>' +
        (sub ? '<div class="mkp-sub">' + esc(sub) + '</div>' : '') +
        (p.ville ? '<div class="mkp-sub">📍 ' + esc(p.ville) + '</div>' : '') +
        ((p.avatar || p.cover) ? '<div>' + (p.avatar ? '<button type="button" class="mkp-rm" onclick="mkProfDel(\'avatar\')">Retirer ma photo</button>' : '') + (p.cover ? '<button type="button" class="mkp-rm" onclick="mkProfDel(\'cover\')">Retirer la couverture</button>' : '') + '</div>' : '') +
        '<div class="mkp-meter"><div class="mkp-mt"><span>Profil complété à ' + comp.pct + ' %</span><span>' + comp.done + '/' + comp.total + '</span></div><div class="mkp-bar"><i style="width:' + comp.pct + '%"></i></div></div>' +
        '<input type="file" id="mpFAvatar" accept="image/*" hidden onchange="mkProfUp(\'avatar\',this.files);this.value=\'\'">' +
        '<input type="file" id="mpFCover" accept="image/*" hidden onchange="mkProfUp(\'cover\',this.files);this.value=\'\'">' +
        '<input type="file" id="mpFGal" accept="image/*" multiple hidden onchange="mkProfUp(\'gallery\',this.files);this.value=\'\'">' +
      '</div>' +

      '<div class="mkp-card" id="mpSecId"><h3>Mon nom</h3><div class="mkp-2">' +
        field('Prénom', 'mpPrenom', 'prenom', s.prenom || p.prenom, 'maxlength="60" autocomplete="given-name"' + (nameLocked ? ' disabled' : '')) +
        field('Nom', 'mpNom', 'nom', s.nom || p.nom, 'maxlength="60" autocomplete="family-name"' + (nameLocked ? ' disabled' : '')) +
      '</div>' +
      '<p class="mkp-hint">' + (nameLocked ? 'Compte Ambassadeur : pour changer ton nom, contacte l’équipe Mr KINVOS sur WhatsApp.'
        : (left == null ? 'Ce nom apparaît sur tes fiches et dans le groupe.' : 'Ce nom apparaît sur tes fiches et dans le groupe. Modifications possibles : ' + left + ' sur 3 par période de 30 jours.')) + '</p>' +
      field('Identifiant du compte', 'mpId', 'phone', p.phone, 'disabled') + '</div>' +

      '<div class="mkp-card"><h3>Mon école</h3>' +
        field('École / établissement', 'mpEcole', 'ecole', p.ecole, 'maxlength="120" placeholder="Ex : EPP Houéli"') +
        field('Circonscription scolaire', 'mpCirc', 'circ', p.circ, 'maxlength="80" placeholder="Ex : Avrankou"') +
        '<label class="mkp-f"><span>Classe tenue cette année</span><select id="mpClasse">' + classes + '</select></label>' +
        field('Nom du Directeur / de la Directrice', 'mpDir', 'directeur', p.directeur, 'maxlength="80" placeholder="Ex : M. ADJOVI Koffi"') +
        field('Fonction', 'mpFonction', 'fonction', p.fonction, 'maxlength="80" list="mpFonctions" placeholder="Ex : Enseignant(e)"') +
        '<datalist id="mpFonctions"><option value="Enseignant(e)"><option value="Instituteur / Institutrice"><option value="Directeur / Directrice d\'école"><option value="Enseignant(e) stagiaire"><option value="Conseiller(ère) pédagogique"><option value="Maître / Maîtresse de maternelle"></datalist>' +
        field('Ville / commune', 'mpVille', 'ville', p.ville, 'maxlength="80" placeholder="Ex : Cotonou"') +
        '<p class="mkp-hint">École, circonscription, classe et Directeur s’écrivent automatiquement sur tes PDF.</p></div>' +

      '<div class="mkp-card"><h3>Contact</h3>' +
        field('E-mail', 'mpEmail', 'email', p.email, 'type="email" inputmode="email" placeholder="exemple@gmail.com"') +
        field('WhatsApp', 'mpWa', 'whatsapp', p.whatsapp, 'inputmode="tel" placeholder="Ex : 0197001234"') + '</div>' +

      '<div class="mkp-card" id="mkMsgrCard">' + (window.mkMsgrCardHtml ? window.mkMsgrCardHtml() : '') + '</div>' +

      '<div class="mkp-card"><h3>Présentation</h3><label class="mkp-f"><textarea id="mpBio" maxlength="500" placeholder="Quelques mots sur toi, ta classe, ta façon d’enseigner…">' + val('bio', p.bio) + '</textarea></label></div>' +

      '<div class="mkp-card"><h3>Mes photos (' + g.length + '/' + gmax + ')</h3><div class="mkp-gal">' +
        g.map(function(x, i){ return '<div class="mkp-th"><img src="' + esc(img(x.url)) + '" alt="Photo ' + (i + 1) + '" loading="lazy" onclick="mkProfZoom(\'' + esc(img(x.url)) + '\')"><button type="button" aria-label="Supprimer cette photo" onclick="mkProfDel(\'gallery\',' + i + ')">×</button></div>'; }).join('') +
        (g.length < gmax ? '<button type="button" class="mkp-add" onclick="document.getElementById(\'mpFGal\').click()">' + CAM + '<span>Ajouter</span></button>' : '') +
      '</div><p class="mkp-hint">Photos de ta classe, de ton école, de tes activités… ' + gmax + ' au maximum.</p></div>' +

      '<div class="mkp-card"><h3>Mon compte</h3>' +
        [['✏️ Modifier mon profil', "document.getElementById('mpSecId').scrollIntoView({behavior:'smooth'})"], ['🔑 Me connecter', "mkAccountTask('Me connecter')"], ['❓ Code d’accès oublié', "mkAccountTask('Code d\\'accès oublié')"]].map(function(x){
          return '<button type="button" style="display:block;width:100%;text-align:left;border:0;border-top:1px solid #EEF2F8;background:none;padding:13px 2px;font:600 13px Inter,sans-serif;color:#0B2A52" onclick="' + x[1] + '">' + x[0] + ' ›</button>';
        }).join('') + '</div>' +
      '<button type="button" class="mkp-out" onclick="mkProfLogout()">Se déconnecter</button>' +
    '</div>' +
    '<div class="mkp-foot"><button type="button" class="mkp-save" id="mpSave" onclick="mkProfSave()">Enregistrer les modifications</button></div>';

    var nb = r.querySelector('.mkp-body'); if(nb) nb.scrollTop = top;
  }
  function head(){ return '<div class="mkp-head"><button type="button" class="mkp-bk" aria-label="Retour" onclick="mkProfClose()">' + BACK + '</button><b>Mon profil</b></div>'; }

  function load(){
    var c; try{ c = fpbProfCreds(); }catch(e){}
    if(!c) return;
    fetch(PAYMENT_API_BASE + '/api/profile-get', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(c) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ return { r:r, d:d }; }); })
      .then(function(x){
        if(!x.r.ok || !x.d.ok) throw new Error(fpbProfReason(x.d));
        P = x.d.profile; window.fpbProf = P;
        try{ fpbProfInfoStore(P); fpbProfSyncSession(); }catch(e){}
        render();
      })
      .catch(function(e){
        var r = root(); if(!r || P) return;
        r.querySelector('.mkp-wrap').innerHTML = head() + '<div class="mkp-load">Impossible de charger ton profil (réseau ?).<br><br><button type="button" class="mkp-save" style="width:auto;padding:12px 26px" onclick="mkProfReload()">Réessayer</button></div>';
      });
  }
  window.mkProfReload = function(){ var r = root(); if(r){ r.querySelector('.mkp-wrap').innerHTML = head() + '<div class="mkp-load">Chargement de ton profil…</div>'; } load(); };

  window.mkProfile = function(where){
    var s = null; try{ s = getSession(); }catch(e){}
    if(!s || !s.phone){ try{ alert('Connecte-toi pour ouvrir ton profil.'); }catch(e){} return; }
    var old = root(); if(old) old.remove();
    var el = document.createElement('div'); el.id = 'mkProf'; el.innerHTML = '<div class="mkp-wrap"></div>';
    document.body.appendChild(el);
    draft = null;
    try{ if(window.fpbProf && window.fpbProf.phone === s.phone) P = window.fpbProf; else P = null; }catch(e){ P = null; }
    render(); load();
    try{ if(window.mkMsgrLoad) window.mkMsgrLoad(); }catch(e){}
    if(where === 'edit') setTimeout(function(){ var t = q('mpSecId'); if(t && t.scrollIntoView) try{ t.scrollIntoView({ block:'start' }); }catch(e){} }, 350);
  };
  window.mkProfClose = function(){
    var r = root(); if(r) r.remove();
    try{ if(document.getElementById('mkInbox') && typeof window.mkBarGo === 'function') window.mkBarGo('menu'); }catch(e){}
  };
  window.mkProfLogout = function(){ try{ doLogout(); }catch(e){} };

  window.mkProfZoom = function(src){
    var o = document.createElement('div'); o.className = 'pf-lb'; o.style.zIndex = 99999;
    o.onclick = function(){ o.remove(); };
    var i = document.createElement('img'); i.src = src; i.alt = ''; o.appendChild(i); document.body.appendChild(o);
  };

  window.mkProfUp = function(kind, fileList){
    var files = Array.prototype.slice.call(fileList || []); if(!files.length || !P || busy) return;
    capture();
    var list = files;
    if(kind === 'gallery'){
      var room = (P.galleryMax || 8) - (P.gallery || []).length;
      if(room <= 0){ toast('Ta galerie est pleine (8 photos).', true); return; }
      list = files.slice(0, room);
    } else list = [files[0]];
    busy = true; var n = 0, err = '';
    (function next(i){
      if(i >= list.length){
        busy = false;
        try{ fpbProfSyncSession(); }catch(e){} try{ if(window.mkMenuRepaint) window.mkMenuRepaint(); }catch(e){}
        render();
        if(err) toast(err, true); else toast(n > 1 ? n + ' photos ajoutées ✓' : 'Photo enregistrée ✓');
        return;
      }
      toast(list.length > 1 ? 'Envoi de la photo ' + (i + 1) + '/' + list.length + '…' : 'Envoi de la photo…');
      fpbProfResize(list[i], kind)
        .then(function(blob){ return fpbProfPost({ action:'upload', kind:kind }, blob); })
        .then(function(){ n++; next(i + 1); })
        .catch(function(e){ err = (e && e.message) || 'Envoi impossible.'; list.length = i; next(i + 1); });
    })(0);
  };

  window.mkProfDel = function(kind, idx){
    if(!P || busy) return;
    var what = kind === 'avatar' ? 'ta photo de profil' : kind === 'cover' ? 'ta photo de couverture' : 'cette photo';
    if(!confirm('Supprimer ' + what + ' ?')) return;
    var fields = { action:'delete', kind:kind };
    if(kind === 'gallery'){ var x = (P.gallery || [])[idx]; if(!x) return; fields.key = x.key; }
    capture(); busy = true;
    fpbProfPost(fields, null)
      .then(function(){ try{ fpbProfSyncSession(); }catch(e){} try{ if(window.mkMenuRepaint) window.mkMenuRepaint(); }catch(e){} render(); toast('Photo supprimée ✓'); })
      .catch(function(e){ toast((e && e.message) || 'Suppression impossible.', true); })
      .then(function(){ busy = false; });
  };

  window.mkProfSave = function(){
    var c; try{ c = fpbProfCreds(); }catch(e){}
    if(!c || busy || !P) return;
    capture(); var d = draft || {};
    var body = { phone:c.phone, code:c.code, ecole:d.ecole, circ:d.circ, classe:d.classe, directeur:d.directeur, fonction:d.fonction, ville:d.ville, bio:d.bio, email:d.email, whatsapp:d.whatsapp };
    var s = {}; try{ s = getSession() || {}; }catch(e){}
    var nameChanged = false;
    if(!P.ambassador && d.nom !== undefined){
      var nn = String(d.nom).trim(), pp = String(d.prenom || '').trim();
      if(!nn){ toast('Le nom ne peut pas être vide.', true); return; }
      if(nn !== String(s.nom || P.nom || '') || pp !== String(s.prenom || P.prenom || '')){
        nameChanged = true;
        if(isOwner()){ try{ updateOwnerName('nom', nn); updateOwnerName('prenom', pp); }catch(e){} }
        else { body.nom = nn; body.prenom = pp; }
      }
    }
    var btn = q('mpSave'); busy = true; if(btn){ btn.disabled = true; btn.textContent = 'Enregistrement…'; }
    fetch(PAYMENT_API_BASE + '/api/profile-update', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { r:r, j:j }; }); })
      .then(function(x){
        if(!x.r.ok || !x.j.ok){ toast(x.j.error || fpbProfReason(x.j), true); return; }
        P = x.j.profile; window.fpbProf = P; draft = null;
        try{ fpbProfInfoStore(P); fpbProfSyncSession(); }catch(e){}
        render(); toast(nameChanged ? 'Nom et profil mis à jour ✓' : 'Profil mis à jour ✓');
      })
      .catch(function(){ toast('Impossible de contacter le serveur, réessaie.', true); })
      .then(function(){ busy = false; var b = q('mpSave'); if(b){ b.disabled = false; b.textContent = 'Enregistrer les modifications'; } });
  };
})();
