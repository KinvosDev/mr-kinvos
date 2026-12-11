/* Mr KINVOS — affichage de type Messenger (11/12/2026).
   1) Écran d'accueil = liste de discussions (Mr KINVOS, l'équipe, mes fiches, mes achats) + raccourcis ronds + barre d'onglets.
   2) Chat plein écran relooké : en-tête blanc avec flèche retour, bulles bleues / grises, zone d'écriture arrondie.
   « Mon travail » ouvre l'ancien tableau de bord (tout y est resté) ; le bouton « Discussions » y ramène.
   Sans compte connecté, rien ne change : l'écran d'accès par email (email-login.js) s'affiche comme avant. */
(function(){
  'use strict';
  var BLUE = '#0084FF';
  var css = [
  '#mkInbox{position:fixed;inset:0;z-index:8500;background:#fff;display:flex;flex-direction:column;font-family:"Inter",system-ui,sans-serif;color:#050505}',
  '#mkInbox .mk-wrap{width:100%;max-width:640px;margin:0 auto;height:100%;display:flex;flex-direction:column;background:#fff}',
  '#mkInbox .mk-top{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 6px}',
  '#mkInbox .mk-me{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#E4E6EB;display:flex;align-items:center;justify-content:center;font:700 15px "Poppins",sans-serif;color:#444;overflow:hidden;flex:none;border:none;padding:0;cursor:pointer}',
  '#mkInbox .mk-me img{width:100%;height:100%;object-fit:cover}',
  '#mkInbox h1{flex:1;margin:0;font:800 26px "Poppins",sans-serif;letter-spacing:-.3px}',
  '#mkInbox .mk-ic{width:38px;height:38px;border-radius:50%;border:none;background:#F0F2F5;font-size:17px;cursor:pointer;display:flex;align-items:center;justify-content:center}',
  '#mkInbox .mk-search{margin:8px 16px 4px;display:flex;align-items:center;gap:8px;background:#F0F2F5;border-radius:22px;padding:0 14px;height:40px}',
  '#mkInbox .mk-search input{flex:1;border:none;background:none;outline:none;font:400 16px "Inter",sans-serif;color:#050505;min-width:0}',
  '#mkInbox .mk-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}',
  '#mkInbox .mk-story{display:flex;gap:14px;overflow-x:auto;padding:12px 16px 8px;scrollbar-width:none}',
  '#mkInbox .mk-story::-webkit-scrollbar{display:none}',
  '#mkInbox .mk-st{flex:none;width:68px;text-align:center;border:none;background:none;padding:0;cursor:pointer;font:500 11.5px/1.2 "Inter",sans-serif;color:#050505}',
  '#mkInbox .mk-st i{display:flex;width:60px;height:60px;margin:0 auto 5px;border-radius:50%;background:#F0F2F5;align-items:center;justify-content:center;font-style:normal;font-size:27px;box-shadow:0 0 0 2px #fff,0 0 0 4px #0084FF22}',
  '#mkInbox .mk-st:active i{background:#E4E6EB}',
  '#mkInbox .mk-row{display:flex;align-items:center;gap:12px;width:100%;padding:9px 16px;border:none;background:#fff;text-align:left;cursor:pointer;font-family:inherit}',
  '#mkInbox .mk-row:active{background:#F2F3F5}',
  '#mkInbox .mk-av{position:relative;flex:none;width:58px;height:58px}',
  '#mkInbox .mk-av img,#mkInbox .mk-av .mk-ph{width:58px;height:58px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;font-size:26px;background:#E7F3FF}',
  '#mkInbox .mk-av .mk-dot{position:absolute;right:1px;bottom:1px;width:15px;height:15px;border-radius:50%;background:#31A24C;border:2.5px solid #fff}',
  '#mkInbox .mk-tx{flex:1;min-width:0}',
  '#mkInbox .mk-nm{font:600 16px "Inter",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkInbox .mk-pv{font:400 14px "Inter",sans-serif;color:#65676B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
  '#mkInbox .mk-row.un .mk-nm,#mkInbox .mk-row.un .mk-pv{font-weight:700;color:#050505}',
  '#mkInbox .mk-un{flex:none;width:12px;height:12px;border-radius:50%;background:#0084FF}',
  '#mkInbox .mk-tabs{display:flex;border-top:1px solid #E4E6EB;background:#fff;padding:6px 0 calc(6px + env(safe-area-inset-bottom))}',
  '#mkInbox .mk-tab{flex:1;border:none;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px "Inter",sans-serif;color:#65676B;cursor:pointer;padding:4px 0}',
  '#mkInbox .mk-tab span{font-size:23px;line-height:1.1}',
  '#mkInbox .mk-tab.on{color:#0084FF}',
  '#mkInbox .mk-empty{padding:28px 16px;text-align:center;color:#65676B;font-size:14px}',
  '#mkChat{position:fixed;inset:0;z-index:8600;background:#fff;display:flex;flex-direction:column;font-family:"Inter",system-ui,sans-serif;color:#050505}',
  '#mkChat .mc-wrap{width:100%;max-width:640px;margin:0 auto;height:100%;display:flex;flex-direction:column;background:#fff}',
  '#mkChat .mc-head{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px 4px;border-bottom:1px solid #E4E6EB}',
  '#mkChat .mc-bk{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}',
  '#mkChat .mc-bk:active{background:#F0F2F5}',
  '#mkChat .mc-bk svg{width:26px;height:26px}',
  '#mkChat .mc-av{flex:none;width:40px;height:40px;border-radius:50%;background:#E7F3FF;display:flex;align-items:center;justify-content:center;font-size:20px;overflow:hidden}',
  '#mkChat .mc-av img{width:100%;height:100%;object-fit:cover}',
  '#mkChat .mc-t{min-width:0}',
  '#mkChat .mc-t b{display:block;font:700 16px "Inter",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkChat .mc-t small{display:block;font-size:12px;color:#65676B}',
  '#mkChat .mc-msgs{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 10px 6px;display:flex;flex-direction:column;gap:3px;background:#fff}',
  '#mkChat .mc-day{align-self:center;font:600 12px "Inter",sans-serif;color:#65676B;margin:10px 0 6px}',
  '#mkChat .mc-r{display:flex;align-items:flex-end;gap:6px;max-width:100%}',
  '#mkChat .mc-r.me{justify-content:flex-end}',
  '#mkChat .mc-pic{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:700 12px "Poppins",sans-serif}',
  '#mkChat .mc-spc{flex:none;width:28px}',
  '#mkChat .mc-b{max-width:78%;padding:8px 12px 6px;border-radius:18px;font-size:15px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere;background:#E4E6EB;color:#050505}',
  '#mkChat .mc-r.me .mc-b{background:#0084FF;color:#fff}',
  '#mkChat .mc-r.adm .mc-b{background:#E7F3FF;color:#050505;border:1px solid #BFDDFF}',
  '#mkChat .mc-b a{color:inherit;text-decoration:underline}',
  '#mkChat .mc-nm{font:700 12px "Inter",sans-serif;color:#65676B;margin:6px 0 1px 34px}',
  '#mkChat .mc-nm i{font-style:normal;background:#0084FF;color:#fff;border-radius:8px;padding:1px 6px;margin-left:4px;font-size:10px}',
  '#mkChat .mc-tm{display:block;font-size:10.5px;opacity:.65;text-align:right;margin-top:2px}',
  '#mkChat .mc-r.pend .mc-b{opacity:.6}',
  '#mkChat .mc-empty{margin:auto;text-align:center;color:#65676B;font-size:14px;padding:24px;line-height:1.5}',
  '#mkChat .mc-form{display:flex;align-items:flex-end;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}',
  '#mkChat .mc-form textarea{flex:1;resize:none;max-height:120px;border:none;outline:none;background:#F0F2F5;border-radius:20px;padding:10px 14px;font:400 16px/1.35 "Inter",sans-serif;color:#050505;min-height:40px}',
  '#mkChat .mc-send{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}',
  '#mkChat .mc-send:disabled{color:#BCC0C4}',
  '#mkChat .mc-send svg{width:24px;height:24px}',
  '#mkChat .mc-note{padding:10px 14px calc(10px + env(safe-area-inset-bottom));text-align:center;font-size:13px;color:#65676B;background:#F7F8FA}',
  '#mkInbox .mk-bd{flex:none;min-width:20px;height:20px;border-radius:10px;background:#0084FF;color:#fff;font:700 11.5px/20px "Inter",sans-serif;text-align:center;padding:0 6px}',
  '.mk-back-fab{position:fixed;left:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:520;border:none;border-radius:24px;padding:11px 16px;background:#0084FF;color:#fff;font:700 13.5px "Inter",sans-serif;box-shadow:0 6px 16px rgba(0,132,255,.35);cursor:pointer}',
  'body.fm-form .mk-back-fab{display:none}',
  /* chat relooké */
  '.hp-ov{background:#fff!important}',
  '.hp-sheet{box-shadow:none!important;max-width:640px!important;border-radius:0!important;height:100%!important;max-height:100%!important}',
  '.hp-head{background:#fff!important;color:#050505!important;border-bottom:1px solid #E4E6EB;box-shadow:0 1px 2px rgba(0,0,0,.04);padding:calc(8px + env(safe-area-inset-top)) 10px 8px 4px!important;gap:8px!important}',
  '.hp-head .mk-bk{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}',
  '.hp-head .mk-bk:active{background:#F0F2F5}',
  '.hp-head .mk-bk svg{width:26px;height:26px}',
  '.hp-head .hp-av{width:40px!important;height:40px!important;box-shadow:none!important;position:relative;overflow:visible!important;background:#E4E6EB!important}',
  '.hp-head .hp-av img{border-radius:50%}',
  '.hp-head .hp-av::after{content:"";position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;background:#31A24C;border:2px solid #fff}',
  '.hp-head b{font:700 16px "Inter",sans-serif!important;color:#050505}',
  '.hp-head small{color:#65676B!important;opacity:1!important;font-size:12px!important}',
  '.hp-head .hp-on{background:#31A24C}',
  '.hp-x{background:#F0F2F5!important;color:#0084FF!important}',
  '.hp-head .hp-x:last-child{display:none!important}',   /* la flèche de retour remplace la croix */
  '.hp-msgs{background:#fff!important;gap:4px!important;padding:12px 10px 6px!important}',
  '.hp-m{box-shadow:none!important;border:none!important;font-size:15px!important;line-height:1.4!important;padding:8px 12px 6px!important;border-radius:18px!important}',
  '.hp-m.bot{background:#E4E6EB!important;color:#050505!important;border-bottom-left-radius:18px!important}',
  '.hp-m.me{background:#0084FF!important;color:#fff!important;border-bottom-right-radius:18px!important}',
  '.hp-m.me a,.hp-m.me .hp-lnk{color:#fff!important}',
  '.hp-row .hp-av{width:28px!important;height:28px!important;box-shadow:none!important}',
  '.hp-day{background:none!important;color:#65676B!important;font-weight:600!important}',
  '.hp-go,.hp-chip{border:1.5px solid #0084FF!important;color:#0084FF!important;border-radius:18px!important;background:#fff!important}',
  '.hp-dl{background:#0084FF!important}',
  '.hp-form{border-top:none!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;gap:6px!important;align-items:flex-end}',
  '.hp-form textarea{background:#F0F2F5!important;border:none!important;border-radius:20px!important;padding:10px 14px!important;font-size:16px!important}',
  '.hp-att{background:none!important;color:#0084FF!important;width:38px!important;height:38px!important}',
  '.hp-send{background:none!important;color:#0084FF!important;width:40px!important;height:40px!important}',
  '.hp-send svg{width:24px!important;height:24px!important}',
  '.hp-menu{background:#fff!important}',
  '.hp-ti .ic{background:#F0F2F5!important;border-radius:50%!important}',
  '.hp-ti:active{background:#F2F3F5!important}',
  '.hp-fab{display:none!important}',
  '#mkInbox .mk-new{display:block;width:calc(100% - 32px);margin:6px 16px;padding:11px;border:none;border-radius:22px;background:#0084FF;color:#fff;font:700 15px "Inter",sans-serif;cursor:pointer}',
  '#mkInbox .mk-conv{display:flex;align-items:center;padding-right:8px}',
  '#mkInbox .mk-conv .mk-row{flex:1;min-width:0;padding-right:6px}',
  '#mkInbox .mk-act{flex:none;width:36px;height:40px;border:none;background:none;font-size:16px;cursor:pointer;opacity:.4}',
  '#mkInbox .mk-act.on{opacity:1}',
  '.hp-head .mk-burger{font-size:22px;flex:none}',
  '#mkInbox h1.mk-brand{color:#0084FF}',
  '#mkInbox .mk-top{min-height:44px}',
  '#mkInbox .mk-tab{min-width:0;line-height:1.15;text-align:center;justify-content:flex-start}',
  '#mkInbox .mk-tab span{position:relative;height:27px}',
  '#mkInbox .mk-tab em{position:absolute;top:-4px;left:16px;min-width:17px;height:17px;border-radius:9px;background:#E41E3F;color:#fff;font:700 10.5px/17px sans-serif;font-style:normal;padding:0 4px}',
  '#mkInbox .mk-it{display:flex;align-items:center;gap:14px;width:100%;padding:13px 16px;border:none;background:#fff;text-align:left;font:500 16px "Inter",sans-serif;color:#050505;cursor:pointer}',
  '#mkInbox .mk-it i{font-style:normal;font-size:22px;width:32px;text-align:center;flex:none}',
  '#mkInbox hr{border:none;border-top:1px solid #E4E6EB;margin:6px 0}',
  '#mkInbox .mk-gt{padding:12px 16px 4px;font:600 14px "Inter",sans-serif;color:#65676B}',
  '#mkBar{position:fixed;left:0;right:0;bottom:0;z-index:9500;display:flex;justify-content:center;background:#fff;border-top:1px solid #E4E6EB;padding:6px 0 calc(6px + env(safe-area-inset-bottom));font-family:"Inter",system-ui,sans-serif}',
  '#mkBar .mk-tab{flex:1;max-width:210px;border:none;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px/1.15 "Inter",sans-serif;color:#65676B;cursor:pointer;padding:4px 0;text-align:center;min-width:0}',
  '#mkBar .mk-tab.on{color:#0084FF}',
  '#mkBar .mk-tab span{position:relative;height:27px}',
  '#mkBar .mk-tab em{position:absolute;top:-4px;left:16px;min-width:17px;height:17px;border-radius:9px;background:#E41E3F;color:#fff;font:700 10.5px/17px sans-serif;font-style:normal;padding:0 4px}',
  'body.mk-has-bar:not(.mk-kb) #mkInbox,body.mk-has-bar:not(.mk-kb) #mkChat{bottom:var(--mkbar,76px)}',
  'body.mk-has-bar:not(.mk-kb) #hpOv{top:0!important;bottom:auto!important;height:calc(100% - var(--mkbar,76px))!important}',
  'body.mk-has-bar:not(.mk-kb){padding-bottom:var(--mkbar,76px)}',
  'body.mk-kb #mkBar{display:none}',
  '.hp-head .mk-newc{flex:none;display:flex;align-items:center;gap:4px;border:none;border-radius:18px;background:#0084FF;color:#fff;font:700 13px "Inter",sans-serif;padding:8px 12px;margin-left:auto;cursor:pointer;white-space:nowrap}',
  '.hp-head .mk-newc:active{opacity:.85}',
  '#mkInbox .mk-pcard{display:flex;align-items:center;gap:14px;width:calc(100% - 32px);margin:6px 16px 10px;padding:14px;border:none;border-radius:16px;background:#F0F8FF;text-align:left;cursor:pointer;font-family:inherit;box-shadow:inset 0 0 0 1px #D6E9FF}',
  '#mkInbox .mk-pcard:active{background:#E4F1FF}',
  '#mkInbox .mk-pph{flex:none;width:72px;height:72px;border-radius:50%;overflow:hidden;background:linear-gradient(145deg,#5BB4FF,#0084FF);color:#fff;display:flex;align-items:center;justify-content:center;font:800 28px "Poppins",sans-serif;box-shadow:0 2px 8px rgba(0,132,255,.3)}',
  '#mkInbox .mk-pph img{width:100%;height:100%;object-fit:cover}',
  '#mkInbox .mk-pnm{font:700 18px "Poppins",sans-serif;color:#050505;line-height:1.2;overflow-wrap:anywhere}',
  '#mkInbox .mk-psub{font:400 13.5px/1.35 "Inter",sans-serif;color:#65676B;margin-top:3px;overflow-wrap:anywhere}',
  '#mkInbox .mk-plk{font:600 13px "Inter",sans-serif;color:#0084FF;margin-top:5px}',
  '#mkInbox .mk-it .mk-ar{margin-left:auto;color:#BCC0C4;font-size:20px;flex:none}',
  '#mkInbox .mk-it.mk-out{color:#E41E3F}',
  '#mkInbox .mk-pad{height:18px}',
  '#mkInbox .mk-grp{padding-right:14px}',
  '#mkInbox .mk-join{flex:none;border:none;border-radius:18px;background:#0084FF;color:#fff;font:700 14px "Inter",sans-serif;padding:9px 18px;cursor:pointer}',
  '#mkInbox .mk-join:disabled{opacity:.6}',
  '#mkChat .mc-b .mc-sn{display:block;font:700 12.5px "Inter",sans-serif;margin-bottom:2px}',
  '#mkChat .mc-b .mc-sn i{font-style:normal;background:#0084FF;color:#fff;border-radius:8px;padding:1px 6px;margin-left:4px;font-size:10px}',
  '#mkChat .mc-r.me .mc-b .mc-sn{color:#fff;opacity:.95}',
  '#mkInbox .mk-burger-btn{flex:none}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'mkCss'; st.textContent = css; document.head.appendChild(st);

  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function session(){ try{ var s = getSession(); return (s && s.phone) ? s : null; }catch(e){ return null; } }
  function hist(){ try{ if(typeof fpbHelpHist !== 'undefined' && !fpbHelpHist.length && typeof fpbHelpLoad === 'function') fpbHelpLoad(); return (typeof fpbHelpHist !== 'undefined') ? fpbHelpHist : []; }catch(e){ return []; } }
  function lastPreview(){
    var h = hist(), m = h.length ? h[h.length - 1] : null;
    if(!m) return { txt:'Touche pour discuter avec Mr KINVOS', t:0, mine:false };
    var tx = String(m.text || '').replace(/\[\[[^\]]*\]\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    return { txt:(m.role === 'user' ? 'Toi : ' : '') + (tx || '📷 Photo'), t:m.t || 0 };
  }
  function when(t){
    if(!t) return '';
    var d = new Date(t), n = new Date();
    if(d.toDateString() === n.toDateString()) return d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
    var y = new Date(n.getTime() - 86400000);
    return d.toDateString() === y.toDateString() ? 'Hier' : d.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' });
  }
  function rowHtml(o){
    return '<button type="button" class="mk-row' + (o.unread ? ' un' : '') + '" data-q="' + esc((o.name + ' ' + o.prev).toLowerCase()) + '" onclick="' + o.act + '">'
      + '<span class="mk-av">' + (o.img ? '<img src="' + o.img + '" alt="">' : '<span class="mk-ph">' + o.ic + '</span>') + (o.online ? '<i class="mk-dot"></i>' : '') + '</span>'
      + '<span class="mk-tx"><div class="mk-nm">' + esc(o.name) + '</div><div class="mk-pv">' + esc(o.prev) + (o.when ? ' · ' + esc(o.when) : '') + '</div></span>'
      + (o.badge ? '<span class="mk-bd">' + (o.badge > 9 ? '9+' : o.badge) + '</span>' : (o.unread ? '<i class="mk-un"></i>' : '')) + '</button>';
  }
  function stories(){
    var g = []; try{ g = fpbHelpGroups(); }catch(e){}
    var it = [];
    if(g[0]) it = it.concat(g[0].items.slice(0, 4));
    if(g[1]) it = it.concat(g[1].items.slice(0, 4));
    return it.map(function(x){
      return '<button type="button" class="mk-st" data-q="' + esc(x[1].toLowerCase()) + '" onclick="mkAsk(' + esc(JSON.stringify(x[2])).replace(/'/g, '&#39;') + ')"><i>' + x[0] + '</i>' + esc(x[1]) + '</button>';
    }).join('');
  }
  var tab = 'chat';
  var ICO = {
    chat:'<path d="M12 3C6.5 3 2.5 6.9 2.5 11.8c0 2.7 1.2 5 3.2 6.600V22l3.4-1.900c.9.200 1.9.400 2.9.400 5.500 0 9.500-3.900 9.500-8.700S17.500 3 12 3z"/>',
    team:'<circle cx="8" cy="8" r="3.600"/><circle cx="16.500" cy="8" r="3.600"/><path d="M1 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500zM16 20c0-2.600-.8-4.600-2.300-6 5.300-1.500 9.300 1.300 9.300 6z"/>',
    notif:'<path d="M12 2.500c-4 0-6.500 3-6.500 7V14l-2 3.500h17l-2-3.500V9.500c0-4-2.500-7-6.500-7zM9.500 19a2.500 2.500 0 005 0z"/>',
    menu:'<path d="M3 5h18v2.600H3zM3 10.700h18v2.600H3zM3 16.400h18V19H3z"/>'
  };
  function barHtml(){
    var un = false; try{ un = !!fpbHelpUnread; }catch(e){}
    var team = ru('group') + ru('admin');
    var act = document.getElementById('mkChat') ? 'team' : (document.getElementById('hpOv') ? 'chat' : tab);
    return [['chat','Conversation Mr KINVOS',un ? 1 : 0], ['team','Team Mr KINVOS',team], ['notif','Notifications',team + (un ? 1 : 0)], ['menu','Menu',0]].map(function(t){
      return '<button type="button" class="mk-tab' + (act === t[0] ? ' on' : '') + '" onclick="mkBarGo(\'' + t[0] + '\')"><span><svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" aria-hidden="true">' + ICO[t[0]] + '</svg>' + (t[2] ? '<em>' + (t[2] > 9 ? '9+' : t[2]) + '</em>' : '') + '</span>' + t[1] + '</button>';
    }).join('');
  }
  function updateBar(){
    var el = document.getElementById('mkBar');
    document.body.classList.add('mk-has-bar');
    if(!el){ el = document.createElement('div'); el.id = 'mkBar'; document.body.appendChild(el); }
    el.innerHTML = barHtml();
    try{ document.documentElement.style.setProperty('--mkbar', el.offsetHeight + 'px'); }catch(e){}
  }
  window.addEventListener('resize', function(){ try{ updateBar(); }catch(e){} });
  if(window.visualViewport) visualViewport.addEventListener('resize', function(){ document.body.classList.toggle('mk-kb', visualViewport.height < window.innerHeight * 0.75); });
  function mrRow(p, un){ return rowHtml({ name:'Mr KINVOS', img:'mr-kinvos.jpg', online:true, prev:p.txt, when:when(p.t), unread:un, act:'mkAsk(\'\')' }); }
  function isJoined(){ return !!(sum && sum.joined); }
  function groupRow(){
    if(isJoined()) return rowHtml({ name:'Groupe Mr KINVOS', ic:'👥', prev:rp('group', 'Tous les enseignants — dis bonjour !'), when:rw('group'), unread:ru('group'), badge:ru('group'), act:'mkOpenRoom(\'group\')' });
    return '<div class="mk-conv mk-grp" data-q="groupe mr kinvos"><button type="button" class="mk-row" onclick="mkJoin()"><span class="mk-av"><span class="mk-ph">👥</span></span><span class="mk-tx"><div class="mk-nm">Groupe Mr KINVOS</div><div class="mk-pv">' + (sum && sum.members ? sum.members + ' membre' + (sum.members > 1 ? 's' : '') + ' · ' : '') + 'Les enseignants de l\u2019application</div></span></button><button type="button" class="mk-join" id="mkJoinBtn" onclick="mkJoin()">Rejoindre</button></div>';
  }
  window.mkJoin = function(){
    var b = document.getElementById('mkJoinBtn'); if(b){ b.disabled = true; b.textContent = '…'; }
    api('join').then(function(j){
      if(j && j.ok){ if(!sum) sum = { rooms:{} }; sum.joined = true; sum.members = (sum.members || 0) + 1; mkOpenRoom('group'); refreshSummary(); }
      else { if(b){ b.disabled = false; b.textContent = 'Rejoindre'; } alert((j && j.error) || 'Impossible de rejoindre le groupe. Vérifie ta connexion.'); }
    }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Rejoindre'; } alert('Impossible de rejoindre le groupe. Vérifie ta connexion.'); });
  };
  function adminRow(){ return rowHtml({ name:'Administrateur', ic:'🛟', online:true, prev:rp('admin', 'Écris à l\u2019administrateur'), when:rw('admin'), unread:ru('admin'), badge:ru('admin'), act:'mkOpenRoom(\'admin\')' }); }
  function item(ic, label, act){ return '<button type="button" class="mk-it" data-q="' + esc(label.toLowerCase()) + '" onclick="' + act + '"><i>' + ic + '</i>' + esc(label) + '</button>'; }
  function avatarSrc(s){
    if(!s.avatar) return '';
    try{ return typeof fpbProfImg === 'function' ? fpbProfImg(s.avatar) : s.avatar; }catch(e){ return s.avatar; }
  }
  function myAvatar(s){
    var ini = ((s.prenom || s.nom || '?').trim().charAt(0) || '?').toUpperCase(), src = avatarSrc(s);
    return src ? '<img src="' + esc(src) + '" alt="" onerror="this.replaceWith(document.createTextNode(\'' + ini + '\'))">' : esc(ini);
  }
  function pi(k){ try{ return fpbPI(k); }catch(e){ return ''; } }
  function itemAr(ic, label, act, cls){ return '<button type="button" class="mk-it' + (cls ? ' ' + cls : '') + '" data-q="' + esc(label.toLowerCase()) + '" onclick="' + act + '"><i>' + ic + '</i>' + esc(label) + '<span class="mk-ar" aria-hidden="true">›</span></button>'; }
  /* Onglet « 3 traits » : 1) profil de l'enseignant avec sa photo, 2) paramètres, 3) liste des tâches que Mr KINVOS fait. */
  function menuHtml(s){
    var name = ((s.prenom || '') + ' ' + (s.nom || '')).trim() || 'Mon compte';
    var sub = [pi('fonction'), pi('classe'), pi('ecole')].filter(Boolean).join(' · ') || (pi('ville') || 'Complète ton profil pour retrouver tes infos ici');
    var h = '<button type="button" class="mk-pcard" onclick="mkGo(\'profile\')"><span class="mk-pph">' + myAvatar(s) + '</span>'
      + '<span class="mk-tx"><div class="mk-pnm">' + esc(name) + '</div><div class="mk-psub">' + esc(sub) + '</div><div class="mk-plk">' + (s.avatar ? 'Voir mon profil ›' : '📷 Ajouter ma photo ›') + '</div></span></button>';
    h += '<div class="mk-gt">Paramètres</div>'
      + itemAr('⚙️', 'Paramètres du compte', "mkGo('profile')")
      + itemAr('🔔', 'Notifications', 'mkNotifSettings()')
      + itemAr('🔢', 'Mes accès et mon abonnement', "mkGo('access')")
      + itemAr('🧾', 'Mes achats', "mkGo('purchases')")
      + itemAr('🧰', 'Mon travail', 'mkClassic()')
      + itemAr('🚪', 'Me déconnecter', 'mkLogout()', 'mk-out')
      + '<hr><div class="mk-gt" style="font-size:16px;color:#050505;font-weight:700">Ce que Mr KINVOS fait pour toi</div>';
    var g = []; try{ g = fpbHelpGroups(); }catch(e){}
    g.forEach(function(x, gi){
      h += '<div class="mk-gt">' + esc(x.t) + '</div>' + x.items.map(function(it, ii){ return itemAr(it[0], it[1], 'mkTask(' + gi + ',' + ii + ')'); }).join('');
    });
    return h + '<div class="mk-pad"></div>';
  }
  window.mkLogout = function(){ try{ doLogout(); }catch(e){} };
  /* ===== Plusieurs discussions avec Mr KINVOS =====
     La discussion d'origine (id '') reste synchronisée avec le compte ; les nouvelles sont gardées sur ce téléphone. */
  var baseKey = window.fpbHelpKey;
  function lsGet(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function curId(){ var b = baseKey(); return b ? lsGet('mkCur:' + b, '') : ''; }
  window.fpbHelpKey = function(){ var b = baseKey(), c = curId(); return b && c ? b + '__' + c : b; };
  function convList(){
    var b = baseKey(), l = lsGet('mkConvs:' + b, []);
    if(!l.some(function(c){ return c.id === ''; })) l.push({ id:'', t:0 });
    return l;
  }
  function convSave(l){ lsSet('mkConvs:' + baseKey(), l); }
  function convInfo(c){
    var msgs = lsGet(baseKey() + (c.id ? '__' + c.id : ''), []);
    var clean = function(m){ return String((m && m.text) || '').replace(/\[\[[^\]]*\]\]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); };
    var first = msgs.filter(function(m){ return m.role === 'user' && clean(m); })[0], last = msgs[msgs.length - 1];
    var auto = first ? clean(first) : 'Nouvelle discussion';
    if(auto.length > 38) auto = auto.slice(0, 38).replace(/\s+\S*$/, '') + '…';
    return { id:c.id, pin:!!c.pin, empty:!msgs.length, title:c.title || auto, prev:last ? clean(last) : 'Touche pour commencer', t:(last && last.t) || c.t || 0, all:msgs.map(clean).join(' ') };
  }
  /* Vrai pour une nouvelle discussion (ou une discussion vide quand l'enseignant en a déjà d'autres) : Mr KINVOS y salue court et demande ce qu'il peut faire aujourd'hui. */
  window.mkIsNewConv = function(){
    try{
      if(curId()) return true;
      return convInfo({ id:'' }).empty && convList().some(function(c){ return c.id && !convInfo(c).empty; });
    }catch(e){ return false; }
  };
  function convRow(c){
    var id = "'" + c.id + "'";
    return '<div class="mk-conv" data-q="' + esc((c.title + ' ' + c.all).toLowerCase()) + '">'
      + '<button type="button" class="mk-row" onclick="mkConvOpen(' + id + ')"><span class="mk-av"><img src="mr-kinvos.jpg" alt=""></span><span class="mk-tx"><div class="mk-nm">' + (c.pin ? '📌 ' : '') + esc(c.title) + '</div><div class="mk-pv">' + esc(c.prev) + (c.t ? ' · ' + esc(when(c.t)) : '') + '</div></span></button>'
      + '<button type="button" class="mk-act' + (c.pin ? ' on' : '') + '" onclick="mkConvPin(' + id + ')" aria-label="' + (c.pin ? 'Désépingler' : 'Épingler') + '">📌</button>'
      + '<button type="button" class="mk-act" onclick="mkConvRename(' + id + ')" aria-label="Renommer">✏️</button></div>';
  }
  function convRows(){
    var all = convList().map(convInfo).sort(function(a, b){ return (b.pin - a.pin) || (b.t - a.t); });
    var pins = all.filter(function(c){ return c.pin; }), rest = all.filter(function(c){ return !c.pin; });
    var h = '';
    if(pins.length) h += '<div class="mk-gt" data-q="">📌 Épinglées</div>' + pins.map(convRow).join('');
    if(rest.length) h += (pins.length ? '<div class="mk-gt" data-q="">Récentes</div>' : '') + rest.map(convRow).join('');
    return h;
  }
  function switchTo(id){
    if(id === curId()) return true;
    try{ if(fpbHelpBusy){ alert('Attends la fin de la réponse de Mr KINVOS.'); return false; } }catch(e){}
    try{ if(window.MKT) MKT.quit(); }catch(e){}
    lsSet('mkCur:' + baseKey(), id);
    try{ fpbHelpLoad(); }catch(e){}
    if(!id) try{ fpbHelpSyncSchedule(300); }catch(e){}
    return true;
  }
  window.mkConvOpen = function(id){ if(switchTo(id)){ if(document.getElementById('hpOv')){ try{ fpbHelpRender(); }catch(e){} } else { mkAsk(''); } } };
  window.mkConvNew = function(){
    if(!session()){ try{ fpbHelpNew(); }catch(e){} return; }
    var l = convList(), free = l.map(convInfo).filter(function(c){ return c.empty; })[0];
    var id = free ? free.id : 'c' + Date.now().toString(36);
    if(!free){ l.push({ id:id, t:Date.now() }); convSave(l); }
    mkConvOpen(id);
  };
  function convEdit(id, fn){
    var q = ''; try{ q = (document.getElementById('mkQ') || {}).value || ''; }catch(e){}
    var l = convList(); l.forEach(function(c){ if(c.id === id) fn(c); }); convSave(l); mkTab('chat');
    if(q){ try{ document.getElementById('mkQ').value = q; mkFilter(q); }catch(e){} }
  }
  window.mkConvPin = function(id){ convEdit(id, function(c){ c.pin = !c.pin; }); };
  window.mkConvRename = function(id){
    var c = convList().filter(function(x){ return x.id === id; })[0]; if(!c) return;
    var n = prompt('Nouveau titre de la discussion', convInfo(c).title);
    if(n !== null) convEdit(id, function(x){ x.title = n.trim().slice(0, 60); });
  };
  /* Les nouvelles discussions ne doivent ni se mélanger à la discussion synchronisée, ni l'effacer. */
  var sy0 = window.fpbHelpSyncNow, mg0 = window.fpbHelpMergeRemote, nw0 = window.fpbHelpNew;
  window.fpbHelpSyncNow = function(){ return curId() ? Promise.resolve() : sy0.apply(this, arguments); };
  window.fpbHelpMergeRemote = function(){ return curId() ? false : mg0.apply(this, arguments); };
  window.fpbHelpNew = function(){
    if(!curId()) return nw0.apply(this, arguments);
    if(fpbHelpBusy || !confirm('Effacer le contenu de cette discussion ?')) return;
    fpbHelpHist = []; fpbHelpQSet([]); fpbHelpSave(); fpbHelpRender();
  };

  function inboxHtml(s){
    var p = lastPreview(), un = false; try{ un = !!fpbHelpUnread; }catch(e){}
    var title = { chat:'Mr KINVOS', team:'Team Mr KINVOS', notif:'Notifications', menu:'Menu' }[tab], body;
    if(tab === 'chat') body = '<div class="mk-story" id="mkStories">' + stories() + '</div><button type="button" class="mk-new" onclick="mkConvNew()">＋ Nouvelle discussion</button>' + convRows();
    else if(tab === 'team') body = groupRow() + adminRow();
    else if(tab === 'notif') body = ((un ? mrRow(p, true) : '') + (ru('group') ? groupRow() : '') + (ru('admin') ? adminRow() : '') || '<div class="mk-empty">Aucune nouvelle notification</div>') + item('🔔', 'Réglages des notifications', 'mkNotifSettings()');
    else body = menuHtml(s);
    return '<div class="mk-wrap"><div class="mk-top"><h1' + (tab === 'chat' ? ' class="mk-brand"' : '') + '>' + title + '</h1>'
      + (tab === 'chat' ? '<button type="button" class="mk-ic" onclick="mkConvNew()" aria-label="Nouvelle discussion">✏️</button>' : '') + '</div>'
      + (tab === 'chat' ? '<div class="mk-search"><span aria-hidden="true">🔍</span><input id="mkQ" type="search" placeholder="Rechercher une discussion" oninput="mkFilter(this.value)" autocomplete="off"></div>' : '')
      + '<div class="mk-body">' + body + '<div class="mk-empty" id="mkNone" hidden>Aucun résultat</div></div>' + '</div>';
  }
  function paint(box, s){
    var b = box.querySelector('.mk-body'), y = b ? b.scrollTop : 0;
    box.innerHTML = inboxHtml(s);
    box.querySelector('.mk-body').scrollTop = y;
  }
  var profAt = 0;
  function refreshProfile(){
    if(Date.now() - profAt < 30000) return; profAt = Date.now();
    try{ if(typeof fpbProfLoad === 'function') Promise.resolve(fpbProfLoad()).then(function(){ var b = document.getElementById('mkInbox'), s = session(); if(b && s && tab === 'menu') paint(b, s); }).catch(function(){}); }catch(e){}
  }
  window.mkTab = function(t){ var box = document.getElementById('mkInbox'), s = session(); if(!box || !s) return; tab = t; box.innerHTML = inboxHtml(s); updateBar(); if(t === 'menu') refreshProfile(); };
  window.mkMenuToggle = function(){ window.mkTab(tab === 'menu' ? 'chat' : 'menu'); };
  window.mkBarGo = function(t){
    var s = session();
    if(!s){
      if(document.getElementById('mkChat')) window.mkCloseRoom();
      if(t === 'chat'){ if(!document.getElementById('hpOv')){ try{ fpbHelpOpen(); }catch(e){} } }
      else { try{ fpbHelpClose(); }catch(e){} try{ state = { view:'list' }; render(); }catch(e){} }
      setTimeout(updateBar, 100); return;
    }
    if(document.getElementById('mkChat')) window.mkCloseRoom();
    var inChat = !!document.getElementById('hpOv');
    tab = t; window.__mkClassic = false;
    if(inChat){ try{ fpbHelpClose(); }catch(e){} }
    if(!(state && state.view === 'list')){ try{ state = { view:'list' }; render(); }catch(e){} }
    setTimeout(function(){ try{ sync(); var box = document.getElementById('mkInbox'); if(box) box.innerHTML = inboxHtml(s); updateBar(); if(t === 'menu') refreshProfile(); }catch(e){} }, 80);
  };
  window.mkTask = function(gi, ii){
    var it; try{ it = fpbHelpGroups()[gi].items[ii]; fpbHelpOpen(); }catch(e){ return; }
    setTimeout(function(){ try{ MKT.menu(it[2]); if(MKT.bar) MKT.bar(); }catch(e){ try{ fpbHelpAsk(it[2]); }catch(e2){} } }, 350);
  };
  window.mkNotifSettings = function(){ mkClassic(); try{ fpbNotifSettings(); }catch(e){} };

  /* ================= Messagerie : groupe de tous les utilisateurs + discussion avec l'administrateur ================= */
  var ROOM = { group:{ title:'Groupe Mr KINVOS', ic:'👥' }, admin:{ title:'Administrateur', ic:'🛟' } };
  var sum = null, sumAt = 0, cur = null, timer = null, busy = false;
  function seenKey(room){ var s = session(); return 'mkSeen:' + (s ? s.phone : '') + ':' + room; }
  function getSeen(room){ try{ return Number(localStorage.getItem(seenKey(room))) || 0; }catch(e){ return 0; } }
  function setSeen(room, id){ try{ if(id > getSeen(room)) localStorage.setItem(seenKey(room), String(id)); }catch(e){} }
  function api(action, extra){
    var s = session(); if(!s) return Promise.reject(new Error('no session'));
    var body = { phone:s.phone, code:s.code, action:action }; for(var k in (extra || {})) body[k] = extra[k];
    return fetch('/api/chat-room', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) }).then(function(r){ return r.json().catch(function(){ return { ok:false }; }); });
  }
  function rp(room, dflt){
    var r = sum && sum.rooms && sum.rooms[room]; if(!r || !r.last) return dflt;
    var who = r.last.role === 'admin' ? 'Admin : ' : (String(r.last.phone) === String((session() || {}).phone) ? 'Toi : ' : (room === 'group' ? r.last.name + ' : ' : ''));
    return who + String(r.last.text || '').replace(/\s+/g, ' ');
  }
  function rw(room){ var r = sum && sum.rooms && sum.rooms[room]; return (r && r.last) ? when(r.last.ts) : ''; }
  function ru(room){ var r = sum && sum.rooms && sum.rooms[room]; return (r && r.unread) || 0; }
  function refreshSummary(){
    var s = session(); if(!s) return Promise.resolve();
    return api('summary', { seen:{ group:getSeen('group'), admin:getSeen('admin') } }).then(function(j){
      if(!j || !j.ok) return; sum = j; sumAt = Date.now();
      var box = document.getElementById('mkInbox'); if(box && !(document.getElementById('mkQ') || {}).value){ paint(box, s); } updateBar();
    }).catch(function(){});
  }
  function colorFor(name){ var h = 0, t = String(name || ''); for(var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 360; return 'hsl(' + h + ',48%,46%)'; }
  function linkify(t){ return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }
  function dayLabel(ts){
    var d = new Date(ts), n = new Date();
    if(d.toDateString() === n.toDateString()) return 'Aujourd’hui';
    if(d.toDateString() === new Date(n.getTime() - 86400000).toDateString()) return 'Hier';
    return d.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' });
  }
  function hm(ts){ return new Date(ts).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }); }

  function myName(){
    if(sum && sum.me) return sum.me;
    var s = session() || {}, p = String(s.prenom || '').trim(), n = String(s.nom || '').trim();
    return (p && n) ? p + ' ' + n.charAt(0).toUpperCase() + '.' : (p || n || 'Moi');
  }
  function renderMsgs(){
    if(!cur) return;
    var box = document.getElementById('mcMsgs'); if(!box) return;
    var me = String((session() || {}).phone), near = box.scrollHeight - box.scrollTop - box.clientHeight < 140, h = '', lastDay = '', prev = null;
    cur.msgs.forEach(function(m){
      var mine = m.role === 'user' && String(m.phone) === me, adm = m.role === 'admin', day = dayLabel(m.ts);
      if(day !== lastDay){ h += '<div class="mc-day">' + esc(day) + '</div>'; lastDay = day; prev = null; }
      var grp = (cur.room === 'group');
      var nm = adm ? 'Administrateur' : (mine ? myName() : m.name);
      h += '<div class="mc-r' + (mine ? ' me' : (adm ? ' adm' : '')) + (m.pending ? ' pend' : '') + '">';
      if(!mine && grp) h += '<span class="mc-pic" style="background:' + (adm ? '#0084FF' : colorFor(m.name)) + '">' + esc(adm ? 'A' : String(m.name || '?').charAt(0).toUpperCase()) + '</span>';
      h += '<div class="mc-b">' + (grp ? '<span class="mc-sn"' + (mine || adm ? '' : ' style="color:' + colorFor(m.name) + '"') + '>' + esc(nm) + (adm ? '<i>Admin</i>' : '') + '</span>' : '') + linkify(m.text) + '<span class="mc-tm">' + hm(m.ts) + (m.pending ? ' ⏳' : '') + '</span></div></div>';
      prev = m;
    });
    if(!cur.msgs.length) h = '<div class="mc-empty">' + (cur.room === 'group' ? 'Aucun message pour le moment.<br>Sois le premier à saluer les collègues 👋' : 'Écris ici à l’administrateur : question, problème de paiement, suggestion…<br>Il te répondra dans cette discussion.') + '</div>';
    box.innerHTML = h;
    if(near || cur.stick){ box.scrollTop = box.scrollHeight; cur.stick = false; }
  }
  function poll(){
    if(!cur || busy || document.hidden) return;
    busy = true;
    var after = 0; cur.msgs.forEach(function(m){ if(!m.pending && m.id > after) after = m.id; });
    var room = cur.room;
    api('list', { room:room, after:after }).then(function(j){
      busy = false; if(!cur || cur.room !== room || !j || !j.ok) return;
      var known = {}; cur.msgs.forEach(function(m){ if(m.id) known[m.id] = 1; });
      var changed = false;
      (j.messages || []).forEach(function(m){
        if(known[m.id]) return;
        var i = -1; cur.msgs.forEach(function(x, n){ if(x.pending && x.k && x.k === m.k && String(x.phone) === String(m.phone)) i = n; });
        if(i >= 0) cur.msgs[i] = m; else cur.msgs.push(m);
        changed = true;
      });
      if(j.deleted && j.deleted.length){ var del = {}; j.deleted.forEach(function(d){ del[d] = 1; }); var n0 = cur.msgs.length; cur.msgs = cur.msgs.filter(function(m){ return !del[m.id]; }); if(cur.msgs.length !== n0) changed = true; }
      if(changed) renderMsgs();
      var mx = 0; cur.msgs.forEach(function(m){ if(m.id > mx) mx = m.id; }); setSeen(room, mx);
    }).catch(function(){ busy = false; });
  }
  function send(){
    var ta = document.getElementById('mcTa'); if(!ta || !cur) return;
    var text = ta.value.trim(); if(!text) return;
    var s = session(), k = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), room = cur.room;
    ta.value = ''; ta.style.height = ''; document.getElementById('mcSend').disabled = true;
    var tmp = { id:0, k:k, phone:s.phone, role:'user', name:myName(), text:text, ts:Date.now(), pending:true };
    cur.msgs.push(tmp); cur.stick = true; renderMsgs();
    api('send', { room:room, text:text, k:k }).then(function(j){
      if(j && j.ok && j.message){ var i = cur.msgs.indexOf(tmp); if(i >= 0 && !cur.msgs.some(function(m){ return m.id === j.message.id; })) cur.msgs[i] = j.message; else if(i >= 0) cur.msgs.splice(i, 1); setSeen(room, j.message.id); renderMsgs(); }
      else { cur.msgs.splice(cur.msgs.indexOf(tmp), 1); ta.value = text; renderMsgs(); alert((j && j.error) || 'Message non envoyé. Vérifie ta connexion.'); }
    }).catch(function(){ cur.msgs.splice(cur.msgs.indexOf(tmp), 1); ta.value = text; renderMsgs(); alert('Message non envoyé. Vérifie ta connexion.'); });
  }
  window.mkCloseRoom = function(){
    var el = document.getElementById('mkChat'); if(el) el.remove();
    cur = null; if(timer){ clearInterval(timer); timer = null; }
    refreshSummary();
  };
  window.mkOpenRoom = function(room){
    var s = session(); if(!s || !ROOM[room]) return;
    var r = ROOM[room], el = document.getElementById('mkChat'); if(el) el.remove();
    el = document.createElement('div'); el.id = 'mkChat';
    var sub = room === 'group' ? ((sum && sum.members) ? sum.members + ' membre' + (sum.members > 1 ? 's' : '') : 'Groupe des enseignants') : 'Réponse de l’équipe';
    var muted = room === 'group' && sum && sum.muted;
    el.innerHTML = '<div class="mc-wrap"><div class="mc-head"><button type="button" class="mc-bk" aria-label="Retour" onclick="mkCloseRoom()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
      + '<span class="mc-av">' + r.ic + '</span><div class="mc-t"><b>' + esc(r.title) + '</b><small>' + esc(sub) + '</small></div></div>'
      + '<div class="mc-msgs" id="mcMsgs"><div class="mc-empty">Chargement…</div></div>'
      + (muted ? '<div class="mc-note">L’administrateur a désactivé l’écriture pour ton compte dans ce groupe.</div>'
        : '<div class="mc-form"><textarea id="mcTa" rows="1" placeholder="Écrire un message" maxlength="2000"></textarea><button type="button" class="mc-send" id="mcSend" aria-label="Envoyer" disabled><svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 20.5l19-8.5-19-8.5v6.6l13 1.9-13 1.9z"/></svg></button></div>')
      + '</div>';
    document.body.appendChild(el);
    cur = { room:room, msgs:[], stick:true };
    var ta = document.getElementById('mcTa'), sb = document.getElementById('mcSend');
    if(ta){
      ta.addEventListener('input', function(){ sb.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; });
      ta.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !e.shiftKey && window.matchMedia('(min-width:700px)').matches){ e.preventDefault(); send(); } });
      sb.onclick = send;
    }
    api('list', { room:room, after:0 }).then(function(j){
      if(!cur || cur.room !== room) return;
      cur.msgs = (j && j.ok) ? (j.messages || []) : [];
      cur.stick = true; renderMsgs();
      var mx = 0; cur.msgs.forEach(function(m){ if(m.id > mx) mx = m.id; }); setSeen(room, mx);
      if(!(j && j.ok)){ var b = document.getElementById('mcMsgs'); if(b) b.innerHTML = '<div class="mc-empty">Impossible de charger la discussion.<br>Vérifie ta connexion puis réessaie.</div>'; }
    }).catch(function(){ var b = document.getElementById('mcMsgs'); if(b) b.innerHTML = '<div class="mc-empty">Impossible de charger la discussion.<br>Vérifie ta connexion puis réessaie.</div>'; });
    if(timer) clearInterval(timer);
    timer = setInterval(poll, 3500);
  };
  document.addEventListener('visibilitychange', function(){ if(!document.hidden){ poll(); refreshSummary(); } });
  setInterval(function(){ if(!document.hidden && !cur && document.getElementById('mkInbox')) refreshSummary(); }, 12000);

  window.mkFilter = function(v){
    v = String(v || '').toLowerCase().trim(); var shown = 0;
    document.querySelectorAll('#mkInbox [data-q]').forEach(function(e){ var ok = !v || e.getAttribute('data-q').indexOf(v) >= 0; e.style.display = ok ? '' : 'none'; if(ok) shown++; });
    var n = document.getElementById('mkNone'); if(n) n.hidden = shown > 0;
  };
  window.mkAsk = function(phrase){
    try{ fpbHelpOpen(); }catch(e){ return; }
    if(phrase) setTimeout(function(){ try{ fpbHelpAsk(phrase); }catch(e){} }, 350);
  };
  window.mkGo = function(k){ try{ __mkClassic = true; }catch(e){} window.__mkClassic = true; try{ FPB_HELP_GO[k][1](); }catch(e){ try{ state = { view:'list' }; render(); }catch(e2){} } };
  window.mkClassic = function(){ window.__mkClassic = true; try{ state = { view:'list' }; render(); }catch(e){} };
  window.mkInbox = function(){ window.__mkClassic = false; try{ state = { view:'list' }; render(); }catch(e){} };

  function sync(){
    var s = session(), el = document.getElementById('mkInbox');
    var want = !!s && state && state.view === 'list' && !window.__mkClassic;
    if(want){
      if(!el){ el = document.createElement('div'); el.id = 'mkInbox'; document.body.appendChild(el); el.innerHTML = inboxHtml(s); }
      paint(el, s);
      if(!sum || Date.now() - sumAt > 5000) refreshSummary();
    } else if(el){ el.remove(); }
    var pill = document.getElementById('mkBackFab');
    var showPill = !!s && !want && !document.getElementById('hpOv');
    if(showPill && !pill){ pill = document.createElement('button'); pill.id = 'mkBackFab'; pill.type = 'button'; pill.className = 'mk-back-fab'; pill.textContent = '💬 Discussions'; pill.onclick = window.mkInbox; document.body.appendChild(pill); }
    else if(!showPill && pill){ pill.remove(); }
    updateBar();
  }
  /* Après chaque dessin de l'application, on remet (ou on retire) l'écran de discussions. */
  var r0 = window.render;
  window.render = function(){ var r = r0.apply(this, arguments); try{ sync(); }catch(e){ console.error(e); } return r; };
  var c0 = window.fpbHelpClose;
  if(c0) window.fpbHelpClose = function(){ var r = c0.apply(this, arguments); setTimeout(function(){ try{ sync(); }catch(e){} }, 0); return r; };
  var o0 = window.fpbHelpOpen;
  if(o0) window.fpbHelpOpen = function(){ var r = o0.apply(this, arguments); try{ sync(); }catch(e){} return r; };

  /* Plus de flèche de retour dans l'en-tête du chat : seul le menu (☰) est placé en tête. */
  new MutationObserver(function(){
    var h = document.querySelector('#hpOv .hp-head');
    if(h && !h.querySelector('.mk-burger')){
      var m = document.querySelector('#hpOv [onclick="fpbHelpMenu()"]');
      if(m){ m.classList.add('mk-burger'); h.insertBefore(m, h.firstChild); }
    }
    if(h && !h.querySelector('.mk-newc')){
      var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'mk-newc'; nb.setAttribute('aria-label', 'Nouvelle conversation');
      nb.innerHTML = '✏️ Nouvelle'; nb.onclick = function(){ window.mkConvNew(); };
      var tr = h.querySelector('.hp-x'); if(tr) h.insertBefore(nb, tr); else h.appendChild(nb);
    }
    var old = document.querySelector('#hpOv .hp-head .mk-bk'); if(old) old.remove();
  }).observe(document.body, { childList:true });
  var oR = window.mkOpenRoom, cR = window.mkCloseRoom;
  window.mkOpenRoom = function(){ var r = oR.apply(this, arguments); updateBar(); return r; };
  window.mkCloseRoom = function(){ var r = cR.apply(this, arguments); updateBar(); return r; };
  try{ sync(); }catch(e){}
})();
