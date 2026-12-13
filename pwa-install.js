/* Mr KINVOS — installation de l'application (PWA), décembre 2026.
   - garde l'événement « beforeinstallprompt » du navigateur (Chrome / Edge / Android) ;
   - propose un bouton « Installer l'application » : sur l'écran de connexion (emplacement .fpb-inst-slot) et
     dans une petite bannière (fermable, ne revient pas avant 3 jours) une fois l'application ouverte ;
   - iPhone / iPad : pas d'invite automatique possible, on affiche les 3 gestes à faire dans Safari ;
   - tout disparaît quand l'application est déjà installée (mode « standalone »). */
(function(){
  var evt = null, KEY = 'fpb_inst_dismiss';
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  var isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|opios|chrome|android/i.test(ua);
  function standalone(){
    try{ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }catch(e){ return false; }
  }
  function can(){ return !standalone() && (!!evt || isIOS); }
  function dismissed(){ try{ return Date.now() - Number(localStorage.getItem(KEY) || 0) < 3 * 86400000; }catch(e){ return false; } }

  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); evt = e; refresh(); });
  window.addEventListener('appinstalled', function(){ evt = null; try{ localStorage.setItem(KEY, String(Date.now() + 365 * 86400000)); }catch(e){} refresh(); toast('Mr KINVOS est installée sur ton appareil ✅'); });

  function css(){
    if(document.getElementById('fpbInstCss')) return;
    var st = document.createElement('style'); st.id = 'fpbInstCss';
    st.textContent = [
      '.fpb-inst-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;box-sizing:border-box;margin:12px 0 0;padding:13px 12px;border:1.5px solid #B9D3F2;border-radius:12px;background:#F2F8FF;color:#0757B0;font:700 13px Poppins,Inter,sans-serif;cursor:pointer}',
      '.fpb-inst-btn:active{transform:scale(.98)}',
      '.fpb-inst-btn svg{flex:none}',
      '#fpbInstBar{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:99990;max-width:480px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:#0B2A52;color:#fff;box-shadow:0 12px 32px rgba(6,20,45,.35);font-family:Poppins,Inter,sans-serif;animation:fpbInUp .35s ease both}',
      'body.mk-has-bar #fpbInstBar{bottom:calc(env(safe-area-inset-bottom,0px) + 84px)}',
      '#fpbInstBar img{width:42px;height:42px;border-radius:11px;flex:none;object-fit:cover}',
      '#fpbInstBar .t{flex:1;min-width:0;font-size:12px;line-height:1.3}#fpbInstBar .t b{display:block;font-size:13px}#fpbInstBar .t span{opacity:.8;font-size:11px}',
      '#fpbInstBar .go{flex:none;border:0;border-radius:11px;padding:10px 14px;background:#fff;color:#0757B0;font:700 12px Poppins,Inter,sans-serif;cursor:pointer}',
      '#fpbInstBar .x{flex:none;border:0;background:none;color:#fff;opacity:.7;font-size:18.5px;line-height:1;padding:4px 6px;cursor:pointer}',
      '@keyframes fpbInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
      '#fpbInstHelp{position:fixed;inset:0;z-index:2147483200;background:rgba(6,20,45,.55);display:flex;align-items:flex-end;justify-content:center}',
      '#fpbInstHelp .sh{width:100%;max-width:480px;background:#fff;color:#10263F;border-radius:22px 22px 0 0;padding:20px 20px calc(env(safe-area-inset-bottom,0px) + 20px);font:400 13px/1.5 Poppins,Inter,sans-serif}',
      '#fpbInstHelp h3{margin:0 0 4px;font-size:16.5px;color:#0B2A52}',
      '#fpbInstHelp ol{margin:10px 0 14px;padding-left:20px}#fpbInstHelp li{margin:0 0 8px}',
      '#fpbInstHelp button{width:100%;border:0;border-radius:12px;padding:13px;background:#0A72E0;color:#fff;font:700 14px Poppins,Inter,sans-serif;cursor:pointer}',
      '#fpbInstToast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483300;background:#0B2A52;color:#fff;padding:11px 16px;border-radius:12px;font:600 12px Poppins,Inter,sans-serif;box-shadow:0 8px 24px rgba(6,20,45,.3)}'
    ].join('');
    document.head.appendChild(st);
  }
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

  function toast(t){
    css(); var o = document.getElementById('fpbInstToast'); if(o) o.remove();
    o = document.createElement('div'); o.id = 'fpbInstToast'; o.textContent = t; document.body.appendChild(o);
    setTimeout(function(){ if(o.parentNode) o.remove(); }, 3500);
  }
  function help(){
    css(); var o = document.getElementById('fpbInstHelp'); if(o) o.remove();
    o = document.createElement('div'); o.id = 'fpbInstHelp';
    var steps = isIOS
      ? (isSafari
        ? '<li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut) en bas de Safari.</li><li>Fais défiler et touche <b>« Sur l’écran d’accueil »</b>.</li><li>Touche <b>Ajouter</b>.</li>'
        : '<li>Ouvre cette page dans <b>Safari</b> (l’installation n’est possible que depuis Safari sur iPhone).</li><li>Touche <b>Partager</b>, puis <b>« Sur l’écran d’accueil »</b>.</li><li>Touche <b>Ajouter</b>.</li>')
      : '<li>Ouvre le menu <b>⋮</b> de ton navigateur (en haut à droite).</li><li>Touche <b>« Installer l’application »</b> ou <b>« Ajouter à l’écran d’accueil »</b>.</li><li>Confirme avec <b>Installer</b>.</li>';
    o.innerHTML = '<div class="sh" role="dialog" aria-modal="true"><h3>Installer Mr KINVOS</h3><div>Une icône sera ajoutée sur ton écran d’accueil, et l’application s’ouvrira en plein écran, comme les autres.</div><ol>' + steps + '</ol><button type="button">J’ai compris</button></div>';
    o.onclick = function(e){ if(e.target === o || e.target.tagName === 'BUTTON') o.remove(); };
    document.body.appendChild(o);
  }
  function ask(){
    if(standalone()) return;
    if(evt){
      var e = evt; evt = null;
      try{ e.prompt(); e.userChoice.then(function(c){ if(!c || c.outcome !== 'accepted'){ try{ localStorage.setItem(KEY, String(Date.now())); }catch(x){} } refresh(); }).catch(function(){}); }catch(x){ help(); }
      refresh(); return;
    }
    help();
  }
  function btnHtml(){ return can() ? '<button type="button" class="fpb-inst-btn" onclick="fpbInstall.ask()">' + ICON + ' Installer l’application</button>' : ''; }

  function bar(){
    var b = document.getElementById('fpbInstBar');
    var show = can() && !dismissed() && !document.body.classList.contains('mk-auth-on') && !document.getElementById('splash');
    if(!show){ if(b) b.remove(); return; }
    if(b) return; css();
    b = document.createElement('div'); b.id = 'fpbInstBar';
    b.innerHTML = '<img src="mk-icon-192.png" alt=""><div class="t"><b>Installer Mr KINVOS</b><span>Accès direct depuis ton écran d’accueil</span></div><button type="button" class="go">Installer</button><button type="button" class="x" aria-label="Plus tard">×</button>';
    b.querySelector('.go').onclick = function(){ b.remove(); ask(); };
    b.querySelector('.x').onclick = function(){ try{ localStorage.setItem(KEY, String(Date.now())); }catch(e){} b.remove(); };
    document.body.appendChild(b);
  }
  function refresh(){
    css();
    Array.prototype.forEach.call(document.querySelectorAll('.fpb-inst-slot'), function(el){ el.innerHTML = btnHtml(); });
    bar();
  }
  window.fpbInstall = { can: can, ask: ask, btnHtml: btnHtml, refresh: refresh };
  /* l'écran de connexion se redessine : on remet le bouton ; la bannière attend la fin de l'écran d'ouverture */
  setInterval(function(){ try{ refresh(); }catch(e){} }, 2500);
  window.addEventListener('load', function(){ setTimeout(refresh, 800); });
})();
