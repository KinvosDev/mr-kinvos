/* Touche / geste « Retour » d'Android : chaque appui ferme ce qui est au-dessus (fenêtre, discussion, menu),
   puis revient à l'onglet ou à l'écran précédent. Sur l'accueil, Retour quitte l'application. */
(function(){
  /* --- écrans (state.view) --- */
  var stack = [];
  function keyOf(s){ return JSON.stringify(Object.keys(s || {}).sort().filter(function(k){ return s[k] === null || /string|number|boolean/.test(typeof s[k]); }).map(function(k){ return [k, s[k]]; })); }
  function track(){
    var e = { key: keyOf(state), snap: Object.assign({}, state) }, n = stack.length;
    if(state.view === 'list' || !n) stack = [e];
    else if(stack[n - 1].key === e.key) stack[n - 1] = e;
    else if(n > 1 && stack[n - 2].key === e.key) stack.pop();
    else { layers.splice(0).forEach(function(l){ try{ l.closeFn(true); }catch(x){} }); stack.push(e); }
  }
  window.fpbNavBack = function(){
    if(stack.length < 2) return false;
    stack.pop(); state = Object.assign({}, stack[stack.length - 1].snap); render(); window.scrollTo(0, 0); return true;
  };

  /* --- couches déclarées par l'application (assistant, photo, formulaire) --- */
  var layers = [];
  window.fpbLayerOpen = function(id, closeFn){ if(!layers.some(function(l){ return l.id === id; })) layers.push({ id:id, closeFn:closeFn }); later(); };
  window.fpbLayerDone = function(id, after){ layers = layers.filter(function(l){ return l.id !== id; }); if(after) after(); };
  window.fpbLayersClear = function(after){ layers.splice(0).reverse().forEach(function(l){ try{ l.closeFn(true); }catch(e){} }); if(after) after(); };
  window.fpbLayersAbandon = window.fpbLayersClear;

  /* --- fenêtres posées par-dessus la page --- */
  var FIXES = /^(app|mkInbox|mkBar|mkBackFab|mkAuth|splash|pdf-root)$/;
  function overlays(){
    return Array.prototype.filter.call(document.body.children, function(el){
      if(FIXES.test(el.id) || /^(SCRIPT|STYLE)$/.test(el.tagName)) return false;
      var c = getComputedStyle(el);
      if(c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || c.pointerEvents === 'none' || c.opacity === '0') return false;
      var r = el.getBoundingClientRect();
      return r.width * r.height > innerWidth * innerHeight * 0.5 && r.bottom > 0 && r.right > 0;
    }).map(function(el, i){ return { el:el, z: parseInt(getComputedStyle(el).zIndex, 10) || 0, i:i }; })
      .sort(function(a, b){ return b.z - a.z || b.i - a.i; }).map(function(o){ return o.el; });
  }
  function close(el){
    var id = el.id;
    if(id === 'hpOv'){ var m = document.getElementById('hpMenu'); if(m && m.classList.contains('on')) m.classList.remove('on'); else window.fpbHelpClose(); }
    else if(id === 'mkChat'){ var em = document.getElementById('mcEmo'); if(em) em.remove(); else window.mkCloseRoom(); }
    else if(id === 'mkStView' || id === 'mkStNew') window.mkStClose();
    else if(id === 'mkGopt') window.mkGClose();
    else if(id === 'mkProf') window.mkProfClose();
    else if(id === 'mkPurch') window.mkPurchClose();
    else if(id === 'mkDlh') window.mkDlhClose();
    else {
      var b = el.querySelector('[aria-label="Fermer"], .installClose, .mg-back');
      if(b) b.click(); else el.click();
    }
    if(el.isConnected && !/^(hpOv|mkChat)$/.test(id)) el.remove();
  }
  function authBack(){
    var el = document.getElementById('mkAuth');
    return !!el && (mkA.view !== 'login') && mkA.view !== 'checking';
  }
  function modes(probe){ return (state.view === 'list' && window.mkBackSteps) ? window.mkBackSteps(probe) : 0; }
  function depth(){
    if(document.getElementById('mkAuth')) return authBack() ? 1 : 0;   // l'écran de connexion recouvre tout le reste
    var o = overlays();
    var covered = o.some(function(e){ return e.id === 'hpOv' || e.classList.contains('pf-lb'); });
    var own = layers.filter(function(l){ return !(covered && (l.id === 'help' || l.id === 'zoom')); }).length;
    return Math.min(20, o.length + own + (authBack() ? 1 : 0) + modes(true) + Math.max(0, stack.length - 1));
  }
  function step(){
    if(authBack()) return mkaGo(mkA.view === 'terms' || mkA.view === 'privacy' || mkA.view === 'legal' ? (mkA.back || 'login') : 'login');
    var o = overlays();
    if(o.length) return close(o[0]);
    if(layers.length){ try{ layers.pop().closeFn(true); }catch(e){} return; }
    if(modes(true)) return modes(false);
    window.fpbNavBack();
  }

  /* --- historique du navigateur : autant d'entrées que de niveaux ouverts, ajoutées après un geste de l'utilisateur --- */
  function level(){ return (history.state && history.state.mkD) || 0; }
  function sync(){ try{ var d = depth(), n = level(); while(n < d) history.pushState({ mkD: ++n }, ''); }catch(e){} }
  function later(){ setTimeout(sync, 0); setTimeout(sync, 450); }
  document.addEventListener('click', later, true);
  document.addEventListener('touchend', later, true);
  window.addEventListener('popstate', function(){
    if(depth() > 0) step(); else history.back();   // plus rien à fermer : on laisse Android quitter
  });

  var r0 = window.render;
  window.render = function(){ var r = r0.apply(this, arguments); try{ track(); }catch(e){} later(); return r; };
  try{ history.replaceState({ mkD: 0 }, ''); track(); }catch(e){}
})();
