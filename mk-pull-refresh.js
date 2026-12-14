/* Mr KINVOS — « Tirer pour rafraîchir » (14/12/2026).
   Sur l'accueil la page est bloquée (overflow:hidden) et le contenu défile dans des zones fixes : le geste natif du navigateur
   ne marche donc pas. Ici : on tire vers le bas quand la liste est tout en haut → la page se recharge.
   Désactivé dans les discussions, le profil, les statuts, les fenêtres et les champs de saisie (pour ne rien perdre). */
(function(){
  'use strict';
  if(window.__mkPull) return; window.__mkPull = true;

  var THRESHOLD = 55, MAX = 110;   /* THRESHOLD = distance (après amortissement) à atteindre ; ≈ 110 px de tirage du doigt */
  var EXCLUDE = '#mkChat,#mkProf,#mkStView,#mkStNew,.pf-lb,[role="dialog"],input,textarea,select,[contenteditable="true"],.mk-story,.dh-fl,canvas,video,iframe';

  var st = document.createElement('style');
  st.textContent = '#mkPtr{position:fixed;left:50%;top:0;z-index:2147483000;width:40px;height:40px;margin-left:-20px;border-radius:50%;background:#fff;color:#0A6CF0;box-shadow:0 4px 14px rgba(10,60,160,.28);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transform:translateY(-60px);will-change:transform,opacity}' +
    '#mkPtr svg{width:22px;height:22px}' +
    '#mkPtr.spin svg{animation:mkPtrSpin .7s linear infinite}' +
    '@keyframes mkPtrSpin{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);

  var el = null, startY = 0, startX = 0, pulling = false, tracking = false, dist = 0, busy = false;

  function ind(){
    if(el && el.parentNode) return el;
    el = document.createElement('div'); el.id = 'mkPtr'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/></svg>';
    document.body.appendChild(el); return el;
  }
  function topOffset(){ return 'calc(env(safe-area-inset-top) + 10px)'; }
  function paint(d, rot){
    var e = ind();
    e.style.top = topOffset();
    e.style.opacity = Math.min(1, d / 40);
    e.style.transform = 'translateY(' + (d - 50) + 'px) rotate(' + (rot == null ? d * 3 : rot) + 'deg)';
  }
  function hide(){ if(!el) return; el.classList.remove('spin'); el.style.transition = 'transform .2s, opacity .2s'; el.style.opacity = 0; el.style.transform = 'translateY(-60px)'; setTimeout(function(){ if(el) el.style.transition = ''; }, 220); }

  /* tout ce qui défile sous le doigt doit être tout en haut */
  function atTop(target){
    if((window.scrollY || document.documentElement.scrollTop || 0) > 0) return false;
    for(var n = target; n && n !== document.body && n !== document.documentElement; n = n.parentElement){
      var cs = getComputedStyle(n), oy = cs.overflowY;
      if((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1 && n.scrollTop > 0) return false;
    }
    return true;
  }

  document.addEventListener('touchstart', function(e){
    tracking = false; pulling = false; dist = 0;
    if(busy || e.touches.length !== 1) return;
    var t = e.target; if(!t || !t.closest) return;
    if(t.closest(EXCLUDE)) return;
    if(document.body.classList.contains('mk-kb')) return;   /* clavier ouvert */
    if(!atTop(t)) return;
    startY = e.touches[0].clientY; startX = e.touches[0].clientX; tracking = true;
  }, { passive:true });

  document.addEventListener('touchmove', function(e){
    if(!tracking || busy) return;
    var dy = e.touches[0].clientY - startY, dx = e.touches[0].clientX - startX;
    if(!pulling){
      if(dy < 8) { if(dy < -6) tracking = false; return; }      /* on remonte : pas un tirage */
      if(Math.abs(dx) > dy) { tracking = false; return; }       /* geste horizontal */
      pulling = true;
    }
    dist = Math.min(MAX, dy * 0.5);
    if(e.cancelable) e.preventDefault();                          /* bloque le rebond / le rafraîchissement natif */
    paint(dist);
  }, { passive:false });

  function end(){
    if(!pulling){ tracking = false; return; }
    var go = dist >= THRESHOLD;
    pulling = false; tracking = false;
    if(go){
      busy = true;
      var e = ind(); e.style.transition = 'transform .15s'; e.style.transform = 'translateY(' + (THRESHOLD - 50) + 'px)'; e.style.opacity = 1; e.classList.add('spin');
      setTimeout(function(){ try{ location.reload(); }catch(x){ busy = false; hide(); } }, 350);
    } else hide();
  }
  document.addEventListener('touchend', end, { passive:true });
  document.addEventListener('touchcancel', function(){ pulling = false; tracking = false; hide(); }, { passive:true });
})();
