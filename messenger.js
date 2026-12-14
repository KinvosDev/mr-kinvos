/* Mr KINVOS — affichage de type Messenger (11/12/2026).
   1) Écran d'accueil = liste de discussions (Mr KINVOS, l'équipe, mes fiches, mes achats) + raccourcis ronds + barre d'onglets.
   2) Chat plein écran relooké : en-tête blanc avec flèche retour, bulles bleues / grises, zone d'écriture arrondie.
   « Mon travail » ouvre l'ancien tableau de bord (tout y est resté) ; le bouton « Discussions » y ramène.
   Sans compte connecté, rien ne change : l'écran d'accès par email (email-login.js) s'affiche comme avant. */
(function(){
  'use strict';
  var BLUE = '#0084FF';
  /* Logo de l'en-tête intégré (WebP 132 px) : s'affiche tout de suite, sans attendre le réseau ni le cache. */
  var MK_LOGO = 'data:image/webp;base64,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';
  var MK_AVA = 'data:image/jpeg;base64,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';   /* photo de Mr KINVOS (144 px) intégrée : listes et en-têtes sans attente */
  window.MK_AVA = MK_AVA; window.MK_LOGO = MK_LOGO;
  try{ var _pl = new Image(); _pl.src = MK_LOGO; var _pm = new Image(); _pm.src = MK_AVA; }catch(e){}
  var css = [
  '#mkInbox{position:fixed;inset:0;z-index:8500;background:#fff;display:flex;flex-direction:column;font-family:"Inter",system-ui,sans-serif;color:#050505}',
  '#mkInbox .mk-wrap{width:100%;max-width:640px;margin:0 auto;height:100%;display:flex;flex-direction:column;background:#fff}',
  '#mkInbox .mk-top{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 6px}',
  '#mkInbox .mk-me{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#E4E6EB;display:flex;align-items:center;justify-content:center;font:700 14px "Poppins",sans-serif;color:#444;overflow:hidden;flex:none;border:none;padding:0;cursor:pointer}',
  '#mkInbox .mk-me img{width:100%;height:100%;object-fit:cover}',
  '#mkInbox h1{flex:1;margin:0;font:800 24px "Poppins",sans-serif;letter-spacing:-.3px}',
  '#mkInbox .mk-ic{width:38px;height:38px;border-radius:50%;border:none;background:#F0F2F5;font-size:15.5px;cursor:pointer;display:flex;align-items:center;justify-content:center}',
  '#mkInbox .mk-search{margin:8px 16px 4px;display:flex;align-items:center;gap:8px;background:#F0F2F5;border-radius:22px;padding:0 14px;height:40px}',
  '#mkInbox .mk-search input{flex:1;border:none;background:none;outline:none;font:400 16px "Inter",sans-serif;color:#050505;min-width:0}',
  '#mkInbox .mk-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch}',
  '#mkInbox .mk-story{display:flex;gap:14px;overflow-x:auto;padding:12px 16px 8px;scrollbar-width:none}',
  '#mkInbox .mk-story::-webkit-scrollbar{display:none}',
  '#mkInbox .mk-st{flex:none;width:68px;text-align:center;border:none;background:none;padding:0;cursor:pointer;font:500 11px/1.2 "Inter",sans-serif;color:#050505}',
  '#mkInbox .mk-st i{display:flex;width:60px;height:60px;margin:0 auto 5px;border-radius:50%;background:#F0F2F5;align-items:center;justify-content:center;font-style:normal;font-size:25px;box-shadow:0 0 0 2px #fff,0 0 0 4px #0084FF22}',
  '#mkInbox .mk-st:active i{background:#E4E6EB}',
  '#mkInbox .mk-row{display:flex;align-items:center;gap:12px;width:100%;padding:9px 16px;border:none;background:#fff;text-align:left;cursor:pointer;font-family:inherit}',
  '#mkInbox .mk-row:active{background:#F2F3F5}',
  '#mkInbox .mk-av{position:relative;flex:none;width:58px;height:58px}',
  '#mkInbox .mk-av img,#mkInbox .mk-av .mk-ph{width:58px;height:58px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;font-size:24px;background:#E7F3FF}',
  '#mkInbox .mk-av .mk-dot{position:absolute;right:1px;bottom:1px;width:15px;height:15px;border-radius:50%;background:#31A24C;border:2.5px solid #fff}',
  '#mkInbox .mk-tx{flex:1;min-width:0}',
  '#mkInbox .mk-nm{font:600 14.5px "Inter",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkInbox .mk-pv{font:400 13px "Inter",sans-serif;color:#65676B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
  '#mkInbox .mk-row.un .mk-nm,#mkInbox .mk-row.un .mk-pv{font-weight:700;color:#050505}',
  '#mkInbox .mk-un{flex:none;width:12px;height:12px;border-radius:50%;background:#0084FF}',
  '#mkInbox .mk-tabs{display:flex;border-top:1px solid #E4E6EB;background:#fff;padding:6px 0 calc(6px + env(safe-area-inset-bottom))}',
  '#mkInbox .mk-tab{flex:1;border:none;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px "Inter",sans-serif;color:#65676B;cursor:pointer;padding:4px 0}',
  '#mkInbox .mk-tab span{font-size:21px;line-height:1.1}',
  '#mkInbox .mk-tab.on{color:#0084FF}',
  '#mkInbox .mk-empty{padding:28px 16px;text-align:center;color:#65676B;font-size:13px}',
  '#mkChat{position:fixed;inset:0;z-index:8600;background:#fff;display:flex;flex-direction:column;font-family:"Inter",system-ui,sans-serif;color:#050505}',
  '#mkChat .mc-wrap{width:100%;max-width:640px;margin:0 auto;height:100%;display:flex;flex-direction:column;background:#fff}',
  '#mkChat .mc-head{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px 4px;border-bottom:1px solid #E4E6EB}',
  '#mkChat .mc-bk{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}',
  '#mkChat .mc-bk:active{background:#F0F2F5}',
  '#mkChat .mc-bk svg{width:26px;height:26px}',
  '#mkChat .mc-av{flex:none;width:40px;height:40px;border-radius:50%;background:#E7F3FF;display:flex;align-items:center;justify-content:center;font-size:18.5px;overflow:hidden}',
  '#mkChat .mc-av img{width:100%;height:100%;object-fit:cover}',
  '#mkChat .mc-t{min-width:0}',
  '#mkChat .mc-att,#mkChat .mc-mic{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}',
  '#mkChat .mc-att:active,#mkChat .mc-mic:active{background:#F0F2F5}',
  '#mkChat .mc-att svg,#mkChat .mc-mic svg{width:24px;height:24px}',
  '#mkChat .mc-form.hastext .mc-mic{display:none}',
  '#mkChat .mc-form:not(.hastext) .mc-send{display:none}',
  '#mkChat .mc-rec{display:flex;align-items:center;gap:10px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #E4E6EB;background:#fff}',
  '#mkChat .mc-rec b{font:700 14px "Inter",sans-serif;color:#1C1E21;min-width:38px}',
  '#mkChat .mc-rs{flex:1;color:#65676B;font-size:12.5px}',
  '#mkChat .mc-dot{flex:none;width:11px;height:11px;border-radius:50%;background:#E0245E;animation:mkblink 1s infinite}',
  '@keyframes mkblink{50%{opacity:.25}}',
  '#mkChat .mc-rx,#mkChat .mc-rok{flex:none;width:42px;height:42px;border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16.5px}',
  '#mkChat .mc-rx{background:#F0F2F5}',
  '#mkChat .mc-rok{background:#0084FF;color:#fff}',
  '#mkChat .mc-rok svg{width:22px;height:22px}',
  '#mkChat .mc-img{display:block;max-width:100%;width:240px;max-height:320px;object-fit:cover;border-radius:12px;cursor:zoom-in;background:#D8DADF}',
  '#mkChat .mc-cap{margin-top:5px}',
  '#mkChat .mc-aud{display:block;width:230px;max-width:100%;height:40px}',
  '#mkChat .mc-dur{display:block;font-size:11px;opacity:.75;margin-top:2px}',
  '#mkChat .mc-pin{display:flex;align-items:center;gap:10px;padding:7px 14px;background:#FFF8E1;border-bottom:1px solid #F1E2A8;cursor:pointer}',
  '#mkChat .mc-pin[hidden]{display:none}',
  '#mkChat .mc-pin div{min-width:0}',
  '#mkChat .mc-pin b{display:block;font:700 11px "Inter",sans-serif;color:#8A6D00}',
  '#mkChat .mc-pin small{display:block;font-size:12px;color:#3B3B3B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkChat .mc-r.mc-hl .mc-b{box-shadow:0 0 0 3px #FFD54F}',
  '#mkChat .mc-q{display:block;margin:0 0 6px;padding:5px 8px;border-left:3px solid #0084FF;border-radius:6px;background:rgba(0,0,0,.07);cursor:pointer;white-space:normal}',
  '#mkChat .mc-r.me .mc-q{border-left-color:#fff;background:rgba(255,255,255,.2)}',
  '#mkChat .mc-poll{min-width:230px;max-width:100%}',
  '#mkChat .mc-poll>b{display:block;font:700 14px "Inter",sans-serif;margin-bottom:2px}',
  '#mkChat .mc-pv{display:block;width:100%;margin-top:8px;padding:9px;border:0;border-radius:12px;background:#EAF3FF;color:#0A6CF0;font:700 12px "Inter",sans-serif;cursor:pointer}',
  '#mkChat .mc-poll>small{display:block;font-size:11px;opacity:.7;margin-bottom:8px}',
  '#mkChat .mc-po{position:relative;display:block;width:100%;text-align:left;border:1.5px solid #BFDCFF;background:#fff;color:#0F1B2D;border-radius:12px;padding:8px 10px;margin:0 0 6px;font:500 13px "Inter",sans-serif;cursor:pointer;overflow:hidden}',
  '#mkChat .mc-po i{position:absolute;left:0;top:0;bottom:0;background:#DCEBFF;z-index:0;transition:width .25s}',
  '#mkChat .mc-po span{position:relative;z-index:1;display:flex;gap:8px;justify-content:space-between;align-items:center}',
  '#mkChat .mc-po em{font-style:normal;font-weight:700;color:#0A6CF0;white-space:nowrap}',
  '#mkChat .mc-po.on{border-color:#0A6CF0;box-shadow:inset 0 0 0 1px #0A6CF0}',
  '#mkChat .mc-po.on b::before{content:"✓ "}',
  '#mkChat .mc-b a,#mkChat .mc-po{-webkit-tap-highlight-color:transparent}',
  '#mkChat .mc-q b{display:block;font:700 11px "Inter",sans-serif;opacity:.9}',
  '#mkChat .mc-q span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;opacity:.85}',
  '#mkChat .mc-rp{cursor:pointer;font-size:11px;font-weight:600;opacity:.7;margin-right:8px;text-decoration:none!important;user-select:none;-webkit-user-select:none}',
  '#mkChat .mc-rb{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#F0F2F5;border-top:1px solid #E4E6EB;border-left:4px solid #0084FF}',
  '#mkChat .mc-rb div{flex:1;min-width:0}',
  '#mkChat .mc-rb b{display:block;font:700 11.5px "Inter",sans-serif;color:#0A6CF0}',
  '#mkChat .mc-rb span{display:block;font-size:12px;color:#3B3B3B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkChat .mc-rb button{flex:none;width:32px;height:32px;border:none;border-radius:50%;background:#E4E6EB;cursor:pointer;font-size:13px}',
  '#mkChat .mc-audx{font-size:12px;line-height:1.4}',
  '#mkChat .mc-audx a{color:inherit;font-weight:700}',
  '#mkImgView{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center}',
  '#mkImgView img{max-width:100%;max-height:100%;object-fit:contain}',
  '#mkImgView button{position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;width:40px;height:40px;border:none;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:18.5px;cursor:pointer}',

     '#mkChat .mc-t{flex:1}',
     '#mkChat .mc-opt{flex:none;width:40px;height:40px;border:none;background:none;color:#0A6CF0;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer}',
     '#mkChat .mc-opt:active{background:#F0F2F5}',
     '#mkChat .mc-opt svg{width:22px;height:22px}',
     '#mkGopt{position:fixed;inset:0;z-index:100000;background:rgba(16,24,40,.45);display:flex;align-items:flex-end;justify-content:center}',
     '#mkGopt .mg-sheet{width:100%;max-width:520px;max-height:82vh;overflow-y:auto;background:#fff;border-radius:20px 20px 0 0;padding:8px 16px calc(18px + env(safe-area-inset-bottom));font-family:"Inter",sans-serif}',
     '#mkGopt .mg-grab{width:40px;height:4px;border-radius:2px;background:#D0D4DA;margin:4px auto 10px}',
     '#mkGopt h3{margin:0 0 8px;font:700 15.5px "Inter",sans-serif;color:#1C1E21}',
     '#mkGopt .mg-it{display:flex;align-items:center;gap:14px;width:100%;border:none;background:none;text-align:left;padding:12px 4px;border-radius:12px;cursor:pointer;font:inherit}',
     '#mkGopt .mg-it:active{background:#F0F2F5}',
     '#mkGopt .mg-it i{flex:none;width:42px;height:42px;border-radius:50%;background:#F0F2F5;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:18.5px}',
     '#mkGopt .mg-it b{display:block;font:600 14.5px "Inter",sans-serif;color:#1C1E21}',
     '#mkGopt .mg-it small{display:block;font-size:11.5px;color:#65676B;margin-top:1px}',
     '#mkGopt .mg-danger b{color:#D93025}',
     '#mkGopt .mg-list{max-height:52vh;overflow-y:auto}',
     '#mkGopt .mg-mb{display:flex;align-items:center;gap:12px;padding:8px 4px}',
     '#mkGopt .mg-mb b{font:600 14px "Inter",sans-serif;color:#1C1E21}',
     '#mkGopt .mg-mb em{font-style:normal;font-weight:500;color:#65676B}',
     '#mkGopt .mg-pic{flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:700 14.5px "Inter",sans-serif}',
     '#mkGopt .mg-empty,#mkGopt .mg-p{color:#65676B;font-size:13px;line-height:1.5;padding:10px 4px;margin:0}',
     '#mkGopt .mg-rules{margin:4px 0 8px;padding-left:20px;color:#1C1E21;font-size:13.5px;line-height:1.55}',
     '#mkGopt .mg-rules li{margin-bottom:6px}',
     '#mkGopt .mg-btn,#mkGopt .mg-back{display:block;width:100%;border:none;border-radius:12px;padding:13px;margin-top:8px;font:700 14px "Inter",sans-serif;cursor:pointer}',
     '#mkGopt .mg-back{background:#F0F2F5;color:#1C1E21}',
     '#mkGopt .mg-btn{background:#D93025;color:#fff}',
     '#mkGopt .mg-btn.mg-sec{background:#F0F2F5;color:#D93025}',
  '#mkChat .mc-t b{display:block;font:700 14.5px "Inter",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#mkChat .mc-t small{display:block;font-size:11px;color:#65676B}',
  '#mkChat .mc-t small.on{color:#31A24C;font-weight:600}',
  '#mkChat .mc-pic{position:relative}',
  '#mkChat .mc-pic.on::after{content:"";position:absolute;right:-2px;bottom:-2px;width:10px;height:10px;border-radius:50%;background:#31A24C;border:2px solid #fff}',
  '#mkChat .mc-tm .mc-vu{font-weight:600;color:#0084FF}',
  '#mkInbox .mk-new.mk-pres{background:#E7F3FF;color:#0A66C2;font-weight:600;font-size:12.5px}',
  '#mkInbox .mk-prh{margin:2px 18px 8px;font-size:11px;color:#65676B}',
  '#mkChat .mc-t small.on::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#31A24C;margin-right:5px;vertical-align:1px}',
  '#mkGopt .mg-mb .mg-nm{flex:1;min-width:0}',
  '#mkGopt .mg-mb .mg-pr{display:block;font:500 11px "Inter",sans-serif;color:#65676B}',
  '#mkGopt .mg-mb .mg-pr.on{color:#31A24C;font-weight:600}',
  '#mkChat .mc-msgs{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 10px 6px;display:flex;flex-direction:column;gap:3px;background:#fff}',
  '#mkChat .mc-day{align-self:center;font:600 11px "Inter",sans-serif;color:#65676B;margin:10px 0 6px}',
  '#mkChat .mc-r{display:flex;align-items:flex-end;gap:6px;max-width:100%}',
  '#mkChat .mc-r.me{justify-content:flex-end}',
  '#mkChat .mc-pic{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:700 11px "Poppins",sans-serif}',
  '#mkChat .mc-spc{flex:none;width:28px}',
  '#mkChat .mc-b{max-width:78%;padding:8px 12px 6px;border-radius:18px;font-size:14px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere;background:#E4E6EB;color:#050505}',
  '#mkChat .mc-r.me .mc-b{background:#0084FF;color:#fff}',
  '#mkChat .mc-r.adm .mc-b{background:#E7F3FF;color:#050505;border:1px solid #BFDDFF}',
  '#mkChat .mc-b a{color:inherit;text-decoration:underline}',
  '#mkChat .mc-nm{font:700 11px "Inter",sans-serif;color:#65676B;margin:6px 0 1px 34px}',
  '#mkChat .mc-nm i{font-style:normal;background:#0084FF;color:#fff;border-radius:8px;padding:1px 6px;margin-left:4px;font-size:10px}',
  '#mkChat .mc-tm{display:block;font-size:10.5px;opacity:.65;text-align:right;margin-top:2px}',
  '#mkChat .mc-r.pend .mc-b{opacity:.6}',
  '#mkChat .mc-empty{margin:auto;text-align:center;color:#65676B;font-size:13px;padding:24px;line-height:1.5}',
  '#mkChat .mc-form{display:flex;align-items:flex-end;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}',
  '#mkChat .mc-form textarea{flex:1;resize:none;max-height:120px;border:none;outline:none;background:#F0F2F5;border-radius:20px;padding:10px 14px;font:400 16px/1.35 "Inter",sans-serif;color:#050505;min-height:40px}',
  '#mkChat .mc-send{flex:none;width:40px;height:40px;border:none;background:none;color:#0084FF;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}',
  '#mkChat .mc-send:disabled{color:#BCC0C4}',
  '#mkChat .mc-send svg{width:24px;height:24px}',
  '#mkChat .mc-note{padding:10px 14px calc(10px + env(safe-area-inset-bottom));text-align:center;font-size:12px;color:#65676B;background:#F7F8FA}',
  '#mkInbox .mk-bd{flex:none;min-width:20px;height:20px;border-radius:10px;background:#0084FF;color:#fff;font:700 11px/18.5px "Inter",sans-serif;text-align:center;padding:0 6px}',
  '.mk-back-fab{position:fixed;left:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:520;border:none;border-radius:24px;padding:11px 16px;background:#0084FF;color:#fff;font:700 12.5px "Inter",sans-serif;box-shadow:0 6px 16px rgba(0,132,255,.35);cursor:pointer}',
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
  '.hp-head b{font:700 14.5px "Inter",sans-serif!important;color:#050505}',
  '.hp-head small{color:#65676B!important;opacity:1!important;font-size:11px!important}',
  '.hp-head .hp-on{background:#31A24C}',
  '.hp-x{background:#F0F2F5!important;color:#0084FF!important}',
  '.hp-head .hp-x:last-child{display:none!important}',   /* la flèche de retour remplace la croix */
  '.hp-msgs{background:#fff!important;gap:4px!important;padding:12px 10px 6px!important}',
  '.hp-m{box-shadow:none!important;border:none!important;font-size:14px!important;line-height:1.4!important;padding:8px 12px 6px!important;border-radius:18px!important}',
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
  '#mkInbox .mk-new{display:block;width:calc(100% - 32px);margin:6px 16px;padding:11px;border:none;border-radius:22px;background:#0084FF;color:#fff;font:700 14px "Inter",sans-serif;cursor:pointer}',
  '#mkInbox .mk-conv{display:flex;align-items:center;padding-right:8px}',
  '#mkInbox .mk-conv .mk-row{flex:1;min-width:0;padding-right:6px}',
  '#mkInbox .mk-act{flex:none;width:36px;height:40px;border:none;background:none;font-size:14.5px;cursor:pointer;opacity:.4}',
  '#mkInbox .mk-act.on{opacity:1}',
  '#mkInbox .mk-idc{margin:8px 16px;padding:12px 14px;border-radius:16px;background:#EAF3FF;color:#0F1B2D;display:flex;align-items:center;gap:10px}',
  '#mkInbox .mk-idc div{flex:1;min-width:0;font-size:11.5px;line-height:1.35;color:#4B5B73}',
  '#mkInbox .mk-idc b{display:block;font:700 15.5px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.04em;color:#0A4FC4}',
  '#mkInbox .mk-idc button{flex:none;border:none;border-radius:14px;background:#0A6CF0;color:#fff;font:700 11.5px "Inter",sans-serif;padding:8px 12px;cursor:pointer}',
  '#mkGopt .mg-in{width:100%;box-sizing:border-box;border:1.5px solid #D0D7E6;border-radius:12px;padding:12px;font:500 14px "Inter",sans-serif;margin:4px 0 8px}',
  '#mkGopt .mg-go{flex:none;margin-left:auto;border:none;border-radius:14px;background:#0A6CF0;color:#fff;font:700 12px "Inter",sans-serif;padding:8px 14px;cursor:pointer}',
  '#mkGopt .mg-mb[data-id]{cursor:pointer}',
  '#mkChat [data-dm]{cursor:pointer}',
  '.hp-head .mk-burger{font-size:20px;flex:none}',
  '#mkInbox h1.mk-brand{color:#0084FF}',
  '#mkInbox .mk-top{min-height:44px}',
  '#mkInbox .mk-tab{min-width:0;line-height:1.15;text-align:center;justify-content:flex-start}',
  '#mkInbox .mk-tab span{position:relative;height:27px}',
  '#mkInbox .mk-tab em{position:absolute;top:-4px;left:16px;min-width:17px;height:17px;border-radius:9px;background:#E41E3F;color:#fff;font:700 10.5px/15.5px sans-serif;font-style:normal;padding:0 4px}',
  '#mkInbox .mk-it{display:flex;align-items:center;gap:14px;width:100%;padding:13px 16px;border:none;background:#fff;text-align:left;font:500 14.5px "Inter",sans-serif;color:#050505;cursor:pointer}',
  '#mkInbox .mk-it i{font-style:normal;font-size:20px;width:32px;text-align:center;flex:none}',
  '#mkInbox hr{border:none;border-top:1px solid #E4E6EB;margin:6px 0}',
  '#mkInbox .mk-gt{padding:12px 16px 4px;font:600 13px "Inter",sans-serif;color:#65676B}',
  '#mkBar{position:fixed;left:0;right:0;bottom:0;z-index:9500;display:flex;justify-content:center;background:#fff;border-top:1px solid #E4E6EB;padding:6px 0 calc(6px + env(safe-area-inset-bottom));font-family:"Inter",system-ui,sans-serif}',
  '#mkBar .mk-tab{flex:1;max-width:210px;border:none;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px/1.15 "Inter",sans-serif;color:#65676B;cursor:pointer;padding:4px 0;text-align:center;min-width:0}',
  '#mkBar .mk-tab.on{color:#0084FF}',
  '#mkBar .mk-tab span{position:relative;height:27px}',
  '#mkBar .mk-tab em{position:absolute;top:-4px;left:16px;min-width:17px;height:17px;border-radius:9px;background:#E41E3F;color:#fff;font:700 10.5px/15.5px sans-serif;font-style:normal;padding:0 4px}',
  'body.mk-has-bar:not(.mk-kb) #mkInbox,body.mk-has-bar:not(.mk-kb) #mkChat{bottom:var(--mkbar,76px)}',
  'body.mk-has-bar:not(.mk-kb) #hpOv{top:0!important;bottom:auto!important;height:calc(100% - var(--mkbar,76px))!important}',
  'body.mk-has-bar:not(.mk-kb){padding-bottom:var(--mkbar,76px)}',
  'body.mk-kb #mkBar{display:none}',
  '.hp-head .mk-newc{flex:none;display:flex;align-items:center;gap:4px;border:none;border-radius:18px;background:#0084FF;color:#fff;font:700 12px "Inter",sans-serif;padding:8px 12px;margin-left:auto;cursor:pointer;white-space:nowrap}',
  '.hp-head .mk-newc:active{opacity:.85}',
  '#mkInbox .mk-pcard{display:flex;align-items:center;gap:14px;width:calc(100% - 32px);margin:6px 16px 10px;padding:14px;border:none;border-radius:16px;background:#F0F8FF;text-align:left;cursor:pointer;font-family:inherit;box-shadow:inset 0 0 0 1px #D6E9FF}',
  '#mkInbox .mk-pcard:active{background:#E4F1FF}',
  '#mkInbox .mk-pph{flex:none;width:72px;height:72px;border-radius:50%;overflow:hidden;background:linear-gradient(145deg,#5BB4FF,#0084FF);color:#fff;display:flex;align-items:center;justify-content:center;font:800 26px "Poppins",sans-serif;box-shadow:0 2px 8px rgba(0,132,255,.3)}',
  '#mkInbox .mk-pph img{width:100%;height:100%;object-fit:cover}',
  '#mkInbox .mk-pnm{font:700 16.5px "Poppins",sans-serif;color:#050505;line-height:1.2;overflow-wrap:anywhere}',
  '#mkInbox .mk-psub{font:400 12.5px/1.35 "Inter",sans-serif;color:#65676B;margin-top:3px;overflow-wrap:anywhere}',
  '#mkInbox .mk-plk{font:600 12px "Inter",sans-serif;color:#0084FF;margin-top:5px}',
  '#mkInbox .mk-it .mk-ar{margin-left:auto;color:#BCC0C4;font-size:18.5px;flex:none}',
  '#mkInbox .mk-it.mk-out{color:#E41E3F}',
  '#mkInbox .mk-pad{height:18px}',
  '#mkInbox .mk-grp{padding-right:14px}',
  '#mkInbox .mk-join{flex:none;border:none;border-radius:18px;background:#0084FF;color:#fff;font:700 13px "Inter",sans-serif;padding:9px 18px;cursor:pointer}',
  '#mkInbox .mk-join:disabled{opacity:.6}',
  '#mkChat .mc-b .mc-sn{display:block;font:700 11.5px "Inter",sans-serif;margin-bottom:2px}',
  '#mkChat .mc-b .mc-sn i{font-style:normal;background:#0084FF;color:#fff;border-radius:8px;padding:1px 6px;margin-left:4px;font-size:10px}',
  '#mkChat .mc-r.me .mc-b .mc-sn{color:#fff;opacity:.95}',
  '#mkInbox .mk-burger-btn{flex:none}',
  /* ===== BULLES REDESSINÉES (12/2026) — chat de Mr KINVOS + groupe + admin ===== */
  '.hp-msgs,#mkChat .mc-msgs{background:linear-gradient(180deg,#F4F8FF 0%,#EEF3FB 100%)!important;gap:5px!important;padding:14px 12px 8px!important}',
  '.hp-m,#mkChat .mc-b{font-size:14px!important;line-height:1.45!important;padding:10px 14px 7px!important;border-radius:20px!important;letter-spacing:.005em;transition:box-shadow .2s}',
  /* Mr KINVOS (IA) et collègues : carte blanche douce, petite queue en bas à gauche */
  '.hp-m.bot,#mkChat .mc-r:not(.me):not(.adm) .mc-b{background:linear-gradient(180deg,#FFFFFF 0%,#F5F8FD 100%)!important;color:#0F1B2D!important;border-bottom-left-radius:6px!important;box-shadow:0 1px 2px rgba(16,38,63,.06),0 6px 16px rgba(16,38,63,.07),inset 0 0 0 1px #E3EAF5!important}',
  '.hp-m.bot b{color:#0A4FC4}',
  '.hp-m.bot a.hp-lnk,#mkChat .mc-r:not(.me) .mc-b a{color:#0A6CF0!important}',
  /* Mes messages : dégradé bleu brillant, queue en bas à droite */
  '.hp-m.me,#mkChat .mc-r.me .mc-b{background:linear-gradient(135deg,#34A8FF 0%,#0A6CF0 55%,#0652CC 100%)!important;color:#fff!important;border-bottom-right-radius:6px!important;box-shadow:0 6px 16px rgba(10,108,240,.30),inset 0 1px 0 rgba(255,255,255,.28)!important}',
  '.hp-m.me .hp-tm,#mkChat .mc-r.me .mc-tm{color:#fff!important;opacity:.78!important}',
  /* Administrateur : bulle dorée-bleutée avec liseré */
  '#mkChat .mc-r.adm .mc-b{background:linear-gradient(180deg,#EAF4FF 0%,#DCEBFF 100%)!important;color:#0F1B2D!important;border:none!important;border-bottom-left-radius:6px!important;box-shadow:0 6px 16px rgba(10,108,240,.14),inset 0 0 0 1.5px #9CCBFF!important}',
  /* messages à la suite du même auteur : coins resserrés */
  '.hp-m.me + .hp-m.me,#mkChat .mc-r.me + .mc-r.me .mc-b{border-top-right-radius:8px!important}',
  '.hp-row + .hp-row .hp-m.bot,#mkChat .mc-r:not(.me) + .mc-r:not(.me) .mc-b{border-top-left-radius:8px!important}',
  /* heure, jour, nom */
  '.hp-tm,#mkChat .mc-tm{font-size:10.5px!important;font-weight:600;letter-spacing:.02em}',
  '.hp-day,#mkChat .mc-day{background:rgba(255,255,255,.85)!important;color:#5B6B82!important;border-radius:14px!important;padding:4px 14px!important;box-shadow:0 1px 3px rgba(16,38,63,.08);font:600 11px Inter,system-ui,sans-serif!important;margin:12px 0 6px!important}',
  '#mkChat .mc-b .mc-sn{font-size:11px!important;letter-spacing:.01em}',
  '#mkChat .mc-pic{width:30px!important;height:30px!important;box-shadow:0 2px 6px rgba(16,38,63,.22)}',
  '.hp-row .hp-av{width:30px!important;height:30px!important;box-shadow:0 2px 6px rgba(16,38,63,.22)!important}',
  /* photos dans les bulles */
  '.hp-m .hp-pic{border-radius:14px!important;margin-bottom:6px;box-shadow:0 2px 8px rgba(0,0,0,.18)}',
  /* boutons d’action et questions rapides : pastilles */
  '.hp-go,.hp-chip{border:none!important;background:#fff!important;color:#0A6CF0!important;box-shadow:0 1px 2px rgba(16,38,63,.08),inset 0 0 0 1.5px #BFDCFF!important;border-radius:20px!important;padding:8px 14px!important;font-weight:700!important;transition:transform .12s,box-shadow .12s}',
  '.hp-go:active,.hp-chip:active{transform:scale(.96);background:#EAF3FF!important}',
  '.hp-go.wa{color:#128C4A!important;box-shadow:0 1px 2px rgba(16,38,63,.08),inset 0 0 0 1.5px #A8E0C3!important}',
  '.hp-dl{background:linear-gradient(135deg,#34A8FF,#0A6CF0)!important;border-radius:20px!important;box-shadow:0 4px 12px rgba(10,108,240,.3)}',
  '.hp-fb button{border:none!important;background:#EEF3FB!important;border-radius:14px!important;padding:3px 10px!important}',
  /* « Mr KINVOS écrit… » : vraie bulle avec 3 points animés */
  '.hp-typing{display:inline-flex!important;align-items:center;gap:8px;align-self:flex-start;background:#fff;border-radius:20px 20px 20px 6px;padding:9px 14px!important;font:600 11px Inter,system-ui,sans-serif!important;color:#5B6B82!important;box-shadow:0 1px 2px rgba(16,38,63,.06),0 6px 16px rgba(16,38,63,.07),inset 0 0 0 1px #E3EAF5}',
  '.hp-typing::after{content:\"\";width:6px;height:6px;border-radius:50%;background:#0A6CF0;box-shadow:11px 0 0 #6FB1FF,22px 0 0 #B9D9FF;animation:mkDots 1s infinite ease-in-out;margin-right:22px}',
  '@keyframes mkDots{0%,100%{transform:translateY(0);opacity:.55}50%{transform:translateY(-3px);opacity:1}}',
  '@media (prefers-reduced-motion:reduce){.hp-typing::after{animation:none}}',
  /* zone d’écriture : capsule flottante + bouton d’envoi dégradé */
  '.hp-form,#mkChat .mc-form{background:linear-gradient(180deg,rgba(238,243,251,0),#EEF3FB 35%)!important;gap:8px!important;padding:8px 12px calc(10px + env(safe-area-inset-bottom))!important}',
  '.hp-form textarea,#mkChat .mc-form textarea{background:#fff!important;border-radius:22px!important;padding:11px 16px!important;box-shadow:0 2px 10px rgba(16,38,63,.10),inset 0 0 0 1px #E3EAF5!important;transition:box-shadow .15s}',
  '.hp-form textarea:focus,#mkChat .mc-form textarea:focus{box-shadow:0 2px 12px rgba(10,108,240,.18),inset 0 0 0 1.5px #5AA9FF!important}',
  '.hp-send,#mkChat .mc-send{background:linear-gradient(135deg,#34A8FF,#0A6CF0)!important;color:#fff!important;width:44px!important;height:44px!important;border-radius:50%!important;box-shadow:0 4px 12px rgba(10,108,240,.35);transition:transform .12s}',
  '.hp-send:active,#mkChat .mc-send:active{transform:scale(.92)}',
  '.hp-send:disabled,#mkChat .mc-send:disabled{background:#C9D3E0!important;box-shadow:none;opacity:1!important}',
  '.hp-att{background:#fff!important;box-shadow:0 2px 8px rgba(16,38,63,.10)}',
  /* en-têtes du chat : léger relief */
  '.hp-head,#mkChat .mc-head{box-shadow:0 2px 12px rgba(16,38,63,.07)!important;border-bottom:none!important}',
  /* ===== En-tête Mr KINVOS des écrans classiques (Profil, Mes achats…) ===== */
  '.mk-ch{display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) 14px 9px 6px;background:#fff;box-shadow:0 2px 12px rgba(16,38,63,.08);position:relative;z-index:2}',
  '.mk-ch .mk-chb{flex:none;width:40px;height:40px;border:none;background:none;color:#0A6CF0;display:flex;align-items:center;justify-content:center;border-radius:50%;cursor:pointer}',
  '.mk-ch .mk-chb:active{background:#EEF3FB}',
  '.mk-ch .mk-chb svg{width:26px;height:26px}',
  '.mk-ch .mk-cha{flex:none;width:40px;height:40px;border-radius:50%;overflow:hidden;box-shadow:0 2px 8px rgba(10,108,240,.25)}',
  '.mk-ch .mk-cha img{width:100%;height:100%;object-fit:cover;display:block}',
  '.mk-ch .mk-cht{min-width:0}',
  '.mk-ch .mk-cht b{display:block;font:800 15.5px Poppins,Inter,sans-serif;color:#0F1B2D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.mk-ch .mk-cht small{display:block;font:500 11px Inter,sans-serif;color:#5B6B82}',
  '.marquee-band{display:none!important}',
  '.appheader .navbar{display:none!important}'
  ].join('\n');
  /* ===== REFONTE DESIGN 12/2026 (une ligne de CSS par ligne ; pour annuler : supprimer ce bloc) ===== */
  css += '\n' + [
  "/* ===== REFONTE DESIGN 12/2026 : onglets Conversation / Team / Notifications / Menu, barre du bas, profil, fenêtres ===== */",
  ":root{--mk-ink:#0E1B33;--mk-mut:#5E6C84;--mk-soft:#7A89A3;--mk-line:#E6ECF5;--mk-bg:#F3F6FC;--mk-b1:#34A8FF;--mk-b2:#0A6CF0;--mk-b3:#0646B8;--mk-ok:#1FA463;--mk-sh1:0 1px 2px rgba(14,27,51,.05),0 6px 18px rgba(14,27,51,.06);--mk-sh2:0 10px 26px rgba(10,108,240,.28)}",
  "/* ---------- Écran des onglets ---------- */",
  "#mkInbox{background:var(--mk-bg);color:var(--mk-ink)}",
  "#mkInbox::before{content:\"\";position:absolute;left:0;right:0;top:0;height:240px;pointer-events:none;background:radial-gradient(110% 100% at 90% -10%,#CFE3FF 0%,rgba(207,227,255,0) 62%),radial-gradient(80% 90% at 0% 0%,#E6F0FF 0%,rgba(230,240,255,0) 70%)}",
  "#mkInbox .mk-wrap{position:relative;background:transparent;max-width:680px}",
  "#mkInbox .mk-top{padding:calc(14px + env(safe-area-inset-top)) 18px 8px;gap:12px;min-height:58px}",
  "#mkInbox h1{font:800 26px/1.1 Poppins,Inter,sans-serif;letter-spacing:-.02em;color:var(--mk-ink)}",
  "#mkInbox h1.mk-brand{background:linear-gradient(120deg,#0646B8,#0A6CF0 45%,#34A8FF);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}",
  "#mkInbox .mk-ic{width:42px;height:42px;background:#fff;font-size:16.5px;box-shadow:var(--mk-sh1);transition:transform .12s}",
  "#mkInbox .mk-ic:active{transform:scale(.92)}",
  "#mkInbox .mk-search{margin:6px 16px;height:46px;padding:0 16px;border-radius:16px;background:#fff;box-shadow:var(--mk-sh1),inset 0 0 0 1px var(--mk-line);transition:box-shadow .15s}",
  "#mkInbox .mk-search:focus-within{box-shadow:0 6px 20px rgba(10,108,240,.16),inset 0 0 0 1.5px #5AA9FF}",
  "#mkInbox .mk-search input{font:500 14.5px Inter,sans-serif}",
  "#mkInbox .mk-body{padding-bottom:14px}",
  "/* raccourcis (tâches rapides) */",
  "#mkInbox .mk-story{gap:10px;padding:10px 16px 12px;scroll-snap-type:x proximity;scroll-padding:0 16px}",
  "#mkInbox .mk-st{width:84px;padding:12px 4px 10px;border-radius:20px;background:#fff;scroll-snap-align:start;font:600 11px/1.22 Inter,sans-serif;color:var(--mk-ink);overflow-wrap:anywhere;box-shadow:var(--mk-sh1),inset 0 0 0 1px var(--mk-line);transition:transform .12s}",
  "#mkInbox .mk-st:active{transform:scale(.95)}",
  "#mkInbox .mk-st i{width:46px;height:46px;margin-bottom:8px;font-size:21px;background:linear-gradient(145deg,#EAF3FF,#D2E5FF);box-shadow:none}",
  "#mkInbox .mk-st:active i{background:#D2E5FF}",
  "/* boutons principaux */",
  "#mkInbox .mk-new{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 32px);margin:8px 16px 10px;padding:14px;border-radius:18px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));box-shadow:var(--mk-sh2),inset 0 1px 0 rgba(255,255,255,.3);font:700 14px Inter,sans-serif;letter-spacing:.01em;transition:transform .12s}",
  "#mkInbox .mk-new:active{transform:scale(.98)}",
  "#mkInbox .mk-new.mk-pres{margin-top:0;padding:11px;background:#fff;color:var(--mk-b2);box-shadow:var(--mk-sh1),inset 0 0 0 1.5px #CFE3FF;font:600 12.5px Inter,sans-serif}",
  "/* lignes de discussion = cartes */",
  "#mkInbox .mk-row{position:relative;width:calc(100% - 24px);margin:6px 12px;gap:14px;padding:12px 14px;border-radius:20px;background:#fff;box-shadow:var(--mk-sh1);transition:transform .12s,background .12s}",
  "#mkInbox .mk-row:active{background:#F5F9FF;transform:scale(.985)}",
  "#mkInbox .mk-row.un{background:linear-gradient(90deg,#EAF3FF,#fff 70%)}",
  "#mkInbox .mk-conv{margin:6px 12px;padding:0 6px 0 0;border-radius:20px;background:#fff;box-shadow:var(--mk-sh1)}",
  "#mkInbox .mk-conv .mk-row{width:auto;margin:0;border-radius:20px;background:transparent;box-shadow:none}",
  "#mkInbox .mk-conv .mk-row:active{transform:none;background:#F5F9FF}",
  "#mkInbox .mk-conv.mk-grp{padding-right:12px}",
  "#mkInbox .mk-av,#mkInbox .mk-av img,#mkInbox .mk-av .mk-ph{width:54px;height:54px}",
  "#mkInbox .mk-av img,#mkInbox .mk-av .mk-ph{background:linear-gradient(145deg,#EAF3FF,#D2E5FF);box-shadow:0 0 0 2.5px #fff,0 0 0 4px #CFE3FF}",
  "#mkInbox .mk-av .mk-dot{width:14px;height:14px;right:0;bottom:0;background:var(--mk-ok);border:2.5px solid #fff;box-shadow:0 0 0 3px rgba(31,164,99,.2)}",
  "#mkInbox .mk-nm{font:700 14.5px Inter,sans-serif;color:var(--mk-ink)}",
  "#mkInbox .mk-pv{margin-top:3px;font:400 12.5px Inter,sans-serif;color:var(--mk-mut)}",
  "#mkInbox .mk-row.un .mk-nm{color:var(--mk-ink)}",
  "#mkInbox .mk-row.un .mk-pv{color:var(--mk-ink);font-weight:600}",
  "#mkInbox .mk-bd{min-width:22px;height:22px;border-radius:11px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2));font:800 11px/20px Inter,sans-serif;box-shadow:0 3px 8px rgba(10,108,240,.35)}",
  "#mkInbox .mk-un{width:12px;height:12px;background:var(--mk-b2);box-shadow:0 0 0 4px rgba(10,108,240,.16)}",
  "#mkInbox .mk-act{opacity:.45}",
  "#mkInbox .mk-join{border-radius:16px;padding:10px 18px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2));box-shadow:0 4px 12px rgba(10,108,240,.3)}",
  "/* titres de section */",
  "#mkInbox .mk-gt{padding:18px 20px 6px;font:700 11px Inter,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:var(--mk-soft)}",
  "#mkInbox .mk-gt[style]{padding:24px 20px 4px;font:800 16.5px/1.2 Poppins,Inter,sans-serif!important;letter-spacing:-.01em!important;text-transform:none!important;color:var(--mk-ink)!important}",
  "#mkInbox hr{height:0;margin:0;border:none}",
  "/* carte identifiant (Team) */",
  "#mkInbox .mk-idc{margin:8px 12px;padding:14px 16px;border-radius:20px;background:linear-gradient(135deg,#fff,#E9F2FF);box-shadow:var(--mk-sh1),inset 0 0 0 1px #D6E6FF}",
  "#mkInbox .mk-idc div{font-size:11.5px;line-height:1.4;color:var(--mk-mut)}",
  "#mkInbox .mk-idc b{margin:3px 0 4px;font:700 18.5px \"IBM Plex Mono\",ui-monospace,monospace;letter-spacing:.08em;color:var(--mk-b3)}",
  "#mkInbox .mk-idc button{padding:9px 14px;border-radius:12px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2));box-shadow:0 4px 10px rgba(10,108,240,.28)}",
  "#mkInbox .mk-prh{margin:2px 22px 10px;font-size:11px;line-height:1.45;color:var(--mk-mut)}",
  "/* menu : carte profil + groupes de réglages */",
  "#mkInbox .mk-pcard{position:relative;overflow:hidden;width:calc(100% - 24px);margin:8px 12px 4px;padding:18px 16px;border-radius:24px;background:linear-gradient(135deg,#1B7FF2 0%,#0A5AD6 55%,#0A3FA3 100%);box-shadow:0 14px 30px rgba(10,90,214,.32);color:#fff;transition:transform .12s}",
  "#mkInbox .mk-pcard:active{background:linear-gradient(135deg,#1B7FF2 0%,#0A5AD6 55%,#0A3FA3 100%);transform:scale(.985)}",
  "#mkInbox .mk-pcard::before{content:\"\";position:absolute;right:-46px;top:-56px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.26),rgba(255,255,255,0) 70%)}",
  "#mkInbox .mk-pcard::after{content:\"\";position:absolute;left:-30px;bottom:-70px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(0,0,0,.2),rgba(0,0,0,0) 70%)}",
  "#mkInbox .mk-pcard>*{position:relative;z-index:1}",
  "#mkInbox .mk-pph{width:72px;height:72px;background:rgba(255,255,255,.18);box-shadow:0 0 0 3px rgba(255,255,255,.9),0 6px 16px rgba(0,0,0,.22)}",
  "#mkInbox .mk-pnm{color:#fff;font:800 17.5px/1.2 Poppins,Inter,sans-serif}",
  "#mkInbox .mk-psub{color:rgba(255,255,255,.84)}",
  "#mkInbox .mk-plk{display:inline-block;margin-top:9px;padding:6px 12px;border-radius:14px;background:rgba(255,255,255,.2);color:#fff;font:700 11.5px Inter,sans-serif}",
  "#mkInbox .mk-card{margin:6px 12px;border-radius:20px;background:#fff;box-shadow:var(--mk-sh1);overflow:hidden}",
  "#mkInbox .mk-it{position:relative;gap:14px;padding:12px 16px;background:#fff;font:600 14px Inter,sans-serif;color:var(--mk-ink);transition:background .12s}",
  "#mkInbox .mk-it:active{background:#F5F9FF}",
  "#mkInbox .mk-it i{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:12px;background:#EAF3FF;font-size:17.5px}",
  "#mkInbox .mk-it + .mk-it::before{content:\"\";position:absolute;top:0;left:68px;right:0;border-top:1px solid #EEF2F8}",
  "#mkInbox .mk-body>.mk-it{width:calc(100% - 24px);margin:6px 12px;border-radius:18px;box-shadow:var(--mk-sh1)}",
  "#mkInbox .mk-card .mk-it:nth-child(4n+2) i{background:#FFF3DF}",
  "#mkInbox .mk-card .mk-it:nth-child(4n+3) i{background:#E6F7EE}",
  "#mkInbox .mk-card .mk-it:nth-child(4n+4) i{background:#F2EAFE}",
  "#mkInbox .mk-it .mk-ar{font-size:20px;font-weight:400;color:#B3BFD3}",
  "#mkInbox .mk-it.mk-out{color:#E41E3F}",
  "#mkInbox .mk-it.mk-out i{background:#FFEAEE}",
  "/* états vides */",
  "#mkInbox .mk-empty{margin:18px 16px;padding:30px 20px;border-radius:22px;background:#fff;box-shadow:var(--mk-sh1);font:500 13px/1.5 Inter,sans-serif;color:var(--mk-mut)}",
  "#mkInbox .mk-empty i{display:flex;align-items:center;justify-content:center;width:64px;height:64px;margin:0 auto 12px;border-radius:50%;background:linear-gradient(145deg,#EAF3FF,#D2E5FF);font-style:normal;font-size:26px}",
  "#mkInbox .mk-empty b{display:block;margin-bottom:4px;font:700 14.5px Poppins,Inter,sans-serif;color:var(--mk-ink)}",
  "/* ---------- Barre d'onglets du bas ---------- */",
  "#mkBar{padding:8px 6px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:none;box-shadow:0 -1px 0 rgba(14,27,51,.06),0 -10px 30px rgba(14,27,51,.07)}",
  "#mkBar .mk-tab{gap:3px;font:600 10.5px/1.15 Inter,sans-serif;color:var(--mk-soft);transition:color .2s}",
  "#mkBar .mk-tab span{display:flex;align-items:center;justify-content:center;width:60px;height:32px;border-radius:16px;transition:background .25s,transform .2s}",
  "#mkBar .mk-tab.on{color:var(--mk-b2);font-weight:800}",
  "#mkBar .mk-tab.on span{background:linear-gradient(135deg,#E3EFFF,#D0E4FF);box-shadow:inset 0 0 0 1px rgba(10,108,240,.08)}",
  "#mkBar .mk-tab:active span{transform:scale(.92)}",
  "#mkBar .mk-tab em{top:-3px;left:auto;right:5px;min-width:18px;height:18px;border-radius:9px;background:linear-gradient(135deg,#FF6A6A,#E41E3F);box-shadow:0 0 0 2px #fff,0 3px 8px rgba(228,30,63,.35);font:800 10.5px/16.5px Inter,sans-serif}",
  "/* ---------- En-têtes du chat ---------- */",
  ".hp-head .hp-av,#mkChat .mc-av{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #BFDCFF!important}",
  ".hp-head b,#mkChat .mc-t b{font:700 14.5px Poppins,Inter,sans-serif!important;color:var(--mk-ink)}",
  "#mkChat .mc-pin{background:linear-gradient(90deg,#FFF8E1,#FFFBEF);border-bottom:none;box-shadow:0 2px 8px rgba(138,109,0,.08)}",
  "#mkChat .mc-rb{background:#fff;border-top:none;border-left:4px solid var(--mk-b2);border-radius:14px 14px 0 0;box-shadow:0 -4px 14px rgba(14,27,51,.06)}",
  ".hp-head .mk-newc{background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2));box-shadow:0 4px 10px rgba(10,108,240,.3)}",
  "/* ---------- Fenêtres du bas (options, membres, recherche) ---------- */",
  "#mkGopt{-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}",
  "#mkGopt .mg-sheet{padding:10px 18px calc(20px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;box-shadow:0 -12px 40px rgba(14,27,51,.22)}",
  "#mkGopt .mg-grab{width:44px;height:5px;background:#D5DCE8}",
  "#mkGopt h3{margin:6px 0 10px;font:800 17.5px Poppins,Inter,sans-serif;color:var(--mk-ink)}",
  "#mkGopt .mg-it{padding:12px 8px;border-radius:16px}",
  "#mkGopt .mg-it i{border-radius:14px;background:#EAF3FF}",
  "#mkGopt .mg-in{border:none;background:#F0F4FA;border-radius:14px;box-shadow:inset 0 0 0 1px var(--mk-line)}",
  "#mkGopt .mg-in:focus{outline:none;background:#fff;box-shadow:inset 0 0 0 1.5px #5AA9FF}",
  "#mkGopt .mg-go{background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2));box-shadow:0 4px 10px rgba(10,108,240,.28)}",
  "#mkGopt .mg-back{border-radius:14px;background:#EEF3FB;color:var(--mk-ink)}",
  "#mkGopt .mg-btn{border-radius:14px}",
  "/* ---------- Profil ---------- */",
  "body #mkProf,body #mkProf .mkp-wrap{background:var(--mk-bg)}",
  "body #mkProf .mkp-head b{font:800 16.5px Poppins,Inter,sans-serif;color:var(--mk-ink)}",
  "body #mkProf .mkp-hero{border-radius:0 0 28px 28px;box-shadow:var(--mk-sh1)}",
  "body #mkProf .mkp-cover{height:132px}",
  "body #mkProf .mkp-cover::after{content:\"\";position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;background:radial-gradient(circle at 88% 0%,rgba(255,255,255,.28),transparent 55%),radial-gradient(circle at 0% 100%,rgba(0,0,0,.2),transparent 55%)}",
  "body #mkProf .mkp-cbtn{z-index:2}",
  "body #mkProf .mkp-av{box-shadow:0 0 0 2px #CFE3FF,0 10px 24px rgba(10,108,240,.28)}",
  "body #mkProf .mkp-bar{height:8px}",
  "body #mkProf .mkp-bar i{height:8px;background:linear-gradient(90deg,var(--mk-b1),var(--mk-b2),var(--mk-b3))}",
  "body #mkProf .mkp-card{margin:0 12px 12px;padding:16px 16px 8px;border-radius:22px;box-shadow:var(--mk-sh1)}",
  "body #mkProf .mkp-card h3::before{content:\"\";display:inline-block;width:4px;height:15px;margin-right:8px;border-radius:2px;vertical-align:-2px;background:linear-gradient(var(--mk-b1),var(--mk-b3))}",
  "body #mkProf .mkp-f input,body #mkProf .mkp-f select,body #mkProf .mkp-f textarea{border-radius:14px;background:#F2F6FC}",
  "body #mkProf .mkp-out{border-radius:16px;box-shadow:var(--mk-sh1)}",
  "body #mkProf .mkp-foot{background:linear-gradient(180deg,rgba(243,246,252,0),var(--mk-bg) 30%)}",
  "body #mkProf .mkp-save{border-radius:18px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));box-shadow:var(--mk-sh2)}",
  "/* ---------- Écran de connexion par email ---------- */",
  ".mk-panel{padding:8px 2px}",
  ".mk-panel p{color:var(--mk-mut)}",
  ".mk-panel label{font:700 11.5px Inter,sans-serif;color:var(--mk-ink);letter-spacing:.01em}",
  ".mk-panel input{padding:13px 14px;border:none;border-radius:14px;background:#F2F6FC;box-shadow:inset 0 0 0 1px var(--mk-line);transition:box-shadow .15s,background .15s}",
  ".mk-panel input:focus{outline:none;background:#fff;box-shadow:0 0 0 4px rgba(10,108,240,.12),inset 0 0 0 1.5px #5AA9FF}",
  ".mk-panel button:not([hidden]){border-radius:16px;font-weight:700}",
  "@media (prefers-reduced-motion:reduce){#mkInbox *,#mkBar *{transition:none!important}}"
  ].join('\n');
  /* ===== BARRE DU BAS EN CADRE ARRONDI (14/12/2026) : les onglets sont réunis dans un cadre flottant aux bords très arrondis ===== */
  css += '\n' + [
  "#mkBar{left:50%;right:auto;width:min(560px,calc(100% - 24px));transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));padding:7px 8px;gap:2px;border:1px solid rgba(10,108,240,.12);border-radius:34px;background:rgba(255,255,255,.97);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 12px 34px rgba(14,27,51,.18),0 2px 8px rgba(14,27,51,.08)}",
  "#mkBar .mk-tab{border-radius:26px;padding:3px 0}",
  "#mkBar .mk-tab span{width:58px;height:30px;border-radius:15px}",
  "#mkBar .mk-tab em{right:8px}",
  "/* en-tête des espaces Fiches prêtes / Résumés / Ressources : icône propre, plus la photo de Mr KINVOS */",
  ".mk-ch .mk-cha.mk-cha-ic{display:flex;align-items:center;justify-content:center;font-size:21px;background:linear-gradient(145deg,#EAF3FF,#CFE3FF);box-shadow:inset 0 0 0 1px rgba(10,108,240,.12)}"
  ].join('\n');
  /* ===== MES ACHATS (12/2026) : écran propre à Mr KINVOS + plus de défilement qui traverse vers l'arrière ===== */
  css += '\n' + [
  "#mkInbox .mk-body,#mkChat .mc-msgs,#mkPurch .mp-body,#hpOv .hp-msgs,#hpOv .hp-body{overscroll-behavior:contain}",
  "#mkPurch{position:fixed;inset:0;z-index:8700;background:var(--mk-bg);display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:var(--mk-ink)}",
  "#mkPurch::before{content:\"\";position:absolute;left:0;right:0;top:0;height:220px;pointer-events:none;background:radial-gradient(110% 100% at 90% -10%,#CFE3FF 0%,rgba(207,227,255,0) 62%),radial-gradient(80% 90% at 0% 0%,#E6F0FF 0%,rgba(230,240,255,0) 60%)}",
  "#mkPurch .mp-wrap{position:relative;width:100%;max-width:680px;margin:0 auto;height:100%;display:flex;flex-direction:column}",
  "#mkPurch .mp-top{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 8px 8px;min-height:58px}",
  "#mkPurch .mp-bk{flex:none;width:42px;height:42px;border:none;border-radius:50%;background:#fff;color:var(--mk-b2);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:var(--mk-sh1)}",
  "#mkPurch .mp-bk:active{transform:scale(.92)}",
  "#mkPurch .mp-bk svg{width:24px;height:24px}",
  "#mkPurch h2{flex:1;margin:0;font:800 24px/1.1 Poppins,Inter,sans-serif;letter-spacing:-.02em;background:linear-gradient(120deg,#0646B8,#0A6CF0 45%,#34A8FF);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}",
  "#mkPurch .mp-rf{flex:none;width:42px;height:42px;border:none;border-radius:50%;background:#fff;font-size:16.5px;cursor:pointer;box-shadow:var(--mk-sh1)}",
  "#mkPurch .mp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 12px calc(96px + env(safe-area-inset-bottom))}",
  "#mkPurch .mp-sec{padding:16px 8px 6px;font:700 11px Inter,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:var(--mk-soft)}",
  "#mkPurch .mp-card{box-sizing:border-box;background:#fff;border-radius:18px;box-shadow:var(--mk-sh1);padding:14px 16px;margin:8px 0}",
  "#mkPurch .mp-card.sub{margin-left:14px;width:calc(100% - 14px);box-sizing:border-box}",
  "#mkPurch .mp-t{font:700 14px/1.3 Inter,sans-serif;overflow-wrap:anywhere;color:var(--mk-ink)}",
  "#mkPurch .mp-s{margin-top:4px;font:500 11.5px/1.35 Inter,sans-serif;color:var(--mk-mut)}",
  "#mkPurch .mp-s.ok{color:var(--mk-ok);font-weight:700}",
  "#mkPurch .mp-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:12px;border:none;border-radius:14px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));color:#fff;font:700 13px Inter,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(10,108,240,.28)}",
  "#mkPurch .mp-b:active{transform:scale(.98)}",
  "#mkPurch .mp-b[disabled]{opacity:.6}",
  "#mkPurch .mp-empty{margin:26px 4px;padding:30px 20px;border-radius:22px;background:#fff;box-shadow:var(--mk-sh1);text-align:center;color:var(--mk-mut);font:500 13px/1.5 Inter,sans-serif}",
  "#mkPurch .mp-empty i{display:block;font-style:normal;font-size:35px;margin-bottom:8px}",
  "#mkPurch .mp-empty b{display:block;font:700 14.5px Inter,sans-serif;color:var(--mk-ink);margin-bottom:4px}",
  "#mkPurch .mp-link{display:block;margin:18px auto 0;padding:10px 14px;border:none;background:none;color:var(--mk-b2);font:600 12.5px Inter,sans-serif;text-decoration:underline;cursor:pointer}",
  "#mkPurch .mp-msg{margin:10px 0 0;padding:11px 14px;border-radius:14px;background:#FFF4E5;color:#8A4B00;font:600 12px/1.4 Inter,sans-serif}",
  "#mkPurch .mp-load{padding:26px;text-align:center;color:var(--mk-mut);font:500 13px Inter,sans-serif}"
  ].join('\n');

  css += '\n' + [
  "/* ===== HISTORIQUE DES TÉLÉCHARGEMENTS (12/2026) : espace propre à Mr KINVOS, comme « Mes achats » ===== */",
  "#mkDlh{position:fixed;inset:0;z-index:8700;background:var(--mk-bg);display:flex;flex-direction:column;font-family:Inter,system-ui,sans-serif;color:var(--mk-ink)}",
  "#mkDlh::before{content:\"\";position:absolute;left:0;right:0;top:0;height:220px;pointer-events:none;background:radial-gradient(110% 100% at 90% -10%,#CFE3FF 0%,rgba(207,227,255,0) 62%),radial-gradient(80% 90% at 0% 0%,#E6F0FF 0%,rgba(230,240,255,0) 60%)}",
  "#mkDlh .dh-wrap{position:relative;width:100%;max-width:680px;margin:0 auto;height:100%;display:flex;flex-direction:column}",
  "#mkDlh .dh-top{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 4px 8px;min-height:58px}",
  "#mkDlh .dh-bk,#mkDlh .dh-rf{flex:none;width:42px;height:42px;border:none;border-radius:50%;background:#fff;color:var(--mk-b2);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:var(--mk-sh1)}",
  "#mkDlh .dh-rf{font-size:16.5px}",
  "#mkDlh .dh-bk:active{transform:scale(.92)}",
  "#mkDlh .dh-bk svg{width:24px;height:24px}",
  "#mkDlh h2{flex:1;min-width:0;margin:0;font:800 20px/1.15 Poppins,Inter,sans-serif;letter-spacing:-.02em;background:linear-gradient(120deg,#0646B8,#0A6CF0 45%,#34A8FF);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}",
  "#mkDlh .dh-sub{padding:0 18px 6px 60px;font:500 12px/1.35 Inter,sans-serif;color:var(--mk-mut)}",
  "#mkDlh .dh-fl{display:flex;gap:8px;overflow-x:auto;padding:8px 14px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}",
  "#mkDlh .dh-fl::-webkit-scrollbar{display:none}",
  "#mkDlh .dh-fl button{flex:none;border:none;border-radius:999px;padding:8px 13px;background:#fff;color:var(--mk-ink);font:600 12px Inter,sans-serif;cursor:pointer;box-shadow:var(--mk-sh1);white-space:nowrap}",
  "#mkDlh .dh-fl button.on{background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));color:#fff}",
  "#mkDlh .dh-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px 12px calc(96px + env(safe-area-inset-bottom))}",
  "#mkDlh .dh-card{display:flex;flex-wrap:wrap;align-items:center;gap:12px;box-sizing:border-box;background:#fff;border-radius:18px;box-shadow:var(--mk-sh1);padding:13px 14px;margin:8px 0;border:2px solid transparent}",
  "#mkDlh .dh-card.sel{border-color:var(--mk-b2);background:#F4F9FF}",
  "#mkDlh .dh-ic{flex:none;width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:20px;background:linear-gradient(145deg,#EAF3FF,#CFE3FF)}",
  "#mkDlh .dh-tx{flex:1;min-width:0}",
  "#mkDlh .dh-t{font:700 13.5px/1.3 Inter,sans-serif;overflow-wrap:anywhere;color:var(--mk-ink)}",
  "#mkDlh .dh-s{margin-top:3px;font:500 11.5px/1.35 Inter,sans-serif;color:var(--mk-mut)}",
  "#mkDlh .dh-ck{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #C5D3E8;display:flex;align-items:center;justify-content:center;color:#fff;font:700 14px/1 Inter,sans-serif}",
  "#mkDlh .dh-card.sel .dh-ck{background:var(--mk-b2);border-color:var(--mk-b2)}",
  "#mkDlh .dh-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:11px;border:none;border-radius:13px;background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));color:#fff;font:700 12.5px Inter,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(10,108,240,.25)}",
  "#mkDlh .dh-b:active{transform:scale(.98)}",
  "#mkDlh .dh-b[disabled]{opacity:.6}",
  "#mkDlh .dh-lim{width:100%;font:600 11.5px Inter,sans-serif;color:var(--mk-soft)}",
  "#mkDlh .dh-tools{display:flex;gap:10px;margin:16px 0 0}",
  "#mkDlh .dh-tools button{flex:1;padding:11px 8px;border:none;border-radius:14px;background:#fff;box-shadow:var(--mk-sh1);color:var(--mk-b2);font:700 12.5px Inter,sans-serif;cursor:pointer}",
  "#mkDlh .dh-tools button.red{color:#D93025}",
  "#mkDlh .dh-selbar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;max-width:680px;margin:0 auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);box-shadow:0 -6px 20px rgba(16,38,63,.12);border-radius:18px 18px 0 0}",
  "#mkDlh .dh-selbar button{flex:1;padding:12px 6px;border:none;border-radius:13px;background:#EAF3FF;color:var(--mk-b2);font:700 12.5px Inter,sans-serif;cursor:pointer}",
  "#mkDlh .dh-selbar button.red{background:#D93025;color:#fff}",
  "#mkDlh .dh-selbar button[disabled]{opacity:.45}",
  "#mkDlh .dh-empty{margin:26px 4px;padding:30px 20px;border-radius:22px;background:#fff;box-shadow:var(--mk-sh1);text-align:center;color:var(--mk-mut);font:500 13px/1.5 Inter,sans-serif}",
  "#mkDlh .dh-empty i{display:block;font-style:normal;font-size:35px;margin-bottom:8px}",
  "#mkDlh .dh-empty b{display:block;font:700 14.5px Inter,sans-serif;color:var(--mk-ink);margin-bottom:4px}",
  "#mkDlh .dh-msg{margin:10px 0 0;padding:11px 14px;border-radius:14px;background:#FFF4E5;color:#8A4B00;font:600 12px/1.4 Inter,sans-serif}",
  "#mkDlh .dh-load{padding:26px;text-align:center;color:var(--mk-mut);font:500 13px Inter,sans-serif}",
  "#mkDlh .dh-body{overscroll-behavior:contain}"
  ].join('\n');


  css += '\n' + [
  "/* ===== MENU : déconnexion au niveau du profil + barre d'actions de l'historique (12/2026) ===== */",
  "#mkInbox .mk-pw{position:relative;width:calc(100% - 24px);max-width:440px;margin:10px auto 6px}",
  "#mkInbox .mk-pw .mk-pcard{width:100%;max-width:none;margin:0;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:0;text-align:center;padding:0 0 18px;border-radius:26px;background:#fff;color:#0F1B2D;overflow:hidden;box-shadow:0 12px 30px rgba(16,38,63,.16),0 1px 3px rgba(16,38,63,.08)}",
  "#mkInbox .mk-pw .mk-pcard:active{background:#fff;transform:scale(.99)}",
  "#mkInbox .mk-pw .mk-pcard::before,#mkInbox .mk-pw .mk-pcard::after{display:none}",
  "#mkInbox .mk-pw .mk-pcov{align-self:stretch;position:relative;height:136px;background:linear-gradient(135deg,#34A8FF,#0A6CF0 55%,#0646B8) center/cover no-repeat;display:flex;align-items:flex-start;justify-content:center}",
  "#mkInbox .mk-pw .mk-pcov.has::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,20,80,.22) 0%,rgba(0,20,80,0) 45%)}",
  "#mkInbox .mk-pw .mk-pcov em{font-style:normal;margin-top:14px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.2);color:#fff;font:600 11px Inter,sans-serif}",
  "#mkInbox .mk-pw .mk-pav{position:relative;flex:none;width:112px;height:112px;margin-top:-58px}",
  "#mkInbox .mk-pw .mk-pph{width:112px;height:112px;font-size:42px;box-shadow:0 0 0 5px #fff,0 8px 22px rgba(16,38,63,.28)}",
  "#mkInbox .mk-pw .mk-pcam{position:absolute;right:0;bottom:4px;z-index:2;width:34px;height:34px;border-radius:50%;background:#0A6CF0;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px #fff,0 3px 10px rgba(10,108,240,.4)}",
  "#mkInbox .mk-pw .mk-pcam svg{width:17px;height:17px}",
  "#mkInbox .mk-pw .mk-tx{flex:none;width:100%;min-width:0;padding:10px 18px 0;box-sizing:border-box}",
  "#mkInbox .mk-pw .mk-pnm{font:800 21px/1.2 Poppins,Inter,sans-serif;letter-spacing:-.01em;color:#0F1B2D;text-shadow:none}",
  "#mkInbox .mk-pw .mk-psub{margin-top:4px;font:500 12.5px/1.4 Inter,sans-serif;color:#5B6B82}",
  "#mkInbox .mk-pw .mk-psc{font-weight:600;color:#0F1B2D}",
  "#mkInbox .mk-pw .mk-plk{margin-top:14px;padding:10px 22px;border-radius:999px;background:linear-gradient(135deg,#34A8FF,#0A6CF0 55%,#0646B8);color:#fff;font:700 12.5px Inter,sans-serif;box-shadow:0 6px 16px rgba(10,108,240,.32)}",
  "#mkInbox .mk-pw .mk-lo{position:absolute;top:10px;right:10px;z-index:3;border:none;border-radius:999px;padding:7px 11px;background:rgba(255,255,255,.96);color:#D93025;font:700 11px Inter,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}",
  "#mkInbox .mk-pw .mk-lo:active{transform:scale(.95)}",
  "body.mk-dlh-sel #mkBar{display:none!important}",
  "#mkDlh .dh-selbar{position:fixed;left:50%;right:auto;transform:translateX(-50%);width:100%;max-width:680px;box-sizing:border-box;flex-wrap:wrap;z-index:9700}",
  "#mkDlh .dh-selbar button{flex:1 1 40%}",
  "#mkDlh .dh-selbar button.dl{background:linear-gradient(135deg,var(--mk-b1),var(--mk-b2) 55%,var(--mk-b3));color:#fff}",
  "#mkDlh .dh-body.selmode{padding-bottom:calc(170px + env(safe-area-inset-bottom))}"
  ].join('\n');

  css += '\n' + [
  "/* ===== STATUTS + BULLES 12/2026 ===== */",
  "#mkInbox .mk-story{gap:12px;padding:8px 16px 10px;scroll-snap-type:none}",
  "#mkInbox .mk-st{width:62px;padding:0;border-radius:0;background:none;box-shadow:none;position:relative;font:600 11px/1.2 Inter,sans-serif;color:var(--mk-ink)}",
  "#mkInbox .mk-st em{display:block;font-style:normal;margin-top:5px;max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  "#mkInbox .mk-ring{display:flex;width:56px;height:56px;margin:0 auto;border-radius:50%;padding:2.5px;align-items:center;justify-content:center;background:#D5DCE8}",
  "#mkInbox .mk-ring.on{background:conic-gradient(from 200deg,#34A8FF,#0A6CF0,#A855F7,#34A8FF)}",
  "#mkInbox .mk-ring.off{background:none;box-shadow:inset 0 0 0 2px #CFE3FF;border:0}",
  "#mkInbox .mk-sa{display:flex;width:100%;height:100%;border-radius:50%;align-items:center;justify-content:center;color:#fff;font:700 17.5px Poppins,sans-serif;border:2.5px solid #fff;box-sizing:border-box}",
  "#mkInbox .mk-sa-me{background:#EAF3FF;color:#0A6CF0;font-size:22px;border:0}",
  "#mkInbox .mk-plus{position:absolute;right:2px;top:34px;width:20px;height:20px;border-radius:50%;background:#0A6CF0;color:#fff;font:700 13px/18.5px Inter,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}",
  "#mkStView,#mkStNew{position:fixed;inset:0;z-index:2147483200;background:#000;color:#fff;font-family:Inter,sans-serif;display:flex;flex-direction:column}",
  "#mkStView .bars{display:flex;gap:4px;padding:calc(10px + env(safe-area-inset-top)) 10px 6px;position:relative;z-index:3}",
  "#mkStView .bars i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.35);overflow:hidden}",
  "#mkStView .bars i.done{background:#fff}",
  "#mkStView .bars i.cur::after{content:'';display:block;height:100%;background:#fff;animation:mkstbar 5s linear forwards}",
  "@keyframes mkstbar{from{width:0}to{width:100%}}",
  "#mkStView .hd{display:flex;align-items:center;gap:10px;padding:6px 12px;position:relative;z-index:3}",
  "#mkStView .hd .mk-sa{width:38px;height:38px;flex:none;font-size:14.5px}",
  "#mkStView .hd div{flex:1;min-width:0}#mkStView .hd b{display:block;font-size:13.5px}#mkStView .hd small{opacity:.75;font-size:11px}",
  "#mkStView .hd button,#mkStNew .hd button.cl{width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:15.5px}",
  "#mkStView .body{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}",
  "#mkStView .body img{max-width:100%;max-height:100%;object-fit:contain}",
  "#mkStView .body .tx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:28px}",
  "#mkStView .body .tx p{font:700 24px/1.3 Poppins,sans-serif;text-align:center;margin:0;word-break:break-word;white-space:pre-wrap}",
  "#mkStView .cap{position:absolute;left:0;right:0;bottom:0;margin:0;padding:40px 20px calc(24px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(0,0,0,.7));text-align:center;font-size:14.5px}",
  "#mkStView .nv{position:absolute;top:96px;bottom:0;width:38%;border:0;background:none;z-index:2}#mkStView .nv.l{left:0}#mkStView .nv.r{right:0}",
  "#mkStNew .hd{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px}#mkStNew .hd b{flex:1;font-size:14.5px}",
  "#mkStNew .go{border:0;border-radius:999px;padding:10px 20px;background:linear-gradient(135deg,#34A8FF,#0A6CF0);color:#fff;font:700 13px Inter,sans-serif}#mkStNew .go:disabled{opacity:.5}",
  "#mkStNew .pv{flex:1;margin:0 12px;border-radius:24px;display:flex;align-items:center;justify-content:center;padding:20px;overflow:hidden}",
  "#mkStNew textarea{width:100%;background:transparent!important;border:0!important;box-shadow:none!important;color:#fff;font:700 22px/1.3 Poppins,sans-serif;text-align:center;resize:none;outline:none;max-height:100%}",
  "#mkStNew textarea::placeholder{color:rgba(255,255,255,.7)}",
  "#mkStNew .tools{display:flex;align-items:center;gap:10px;padding:12px}#mkStNew .sw{flex:1;display:flex;gap:8px;overflow-x:auto}",
  "#mkStNew .sw button{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid #fff}",
  "#mkStNew .ph{flex:none;padding:9px 14px;border-radius:999px;background:rgba(255,255,255,.16);font-weight:600;font-size:12.5px}",
  "#mkStNew .msg{min-height:20px;padding:0 16px calc(12px + env(safe-area-inset-bottom));font-size:12px;color:#FFD0D0;text-align:center}",
  "/* bulles des discussions */",
  "#mkChat .mc-msgs,#mkChat #mcMsgs{background:linear-gradient(180deg,#F3F6FC,#E9F0FB)}",
  "#mkChat .mc-b{border:0;border-radius:22px;padding:10px 14px;line-height:1.45;font-size:14.5px;background:#fff;color:#0E1B33;box-shadow:0 1px 2px rgba(14,27,51,.06),0 6px 16px rgba(14,27,51,.06)}",
  "#mkChat .mc-r:not(.me) .mc-b{border-bottom-left-radius:6px}",
  "#mkChat .mc-r.me .mc-b{background:linear-gradient(135deg,#34A8FF,#0A6CF0 55%,#0646B8);color:#fff;border-bottom-right-radius:6px;box-shadow:0 8px 18px rgba(10,108,240,.28)}",
  "#mkChat .mc-img{border-radius:16px}"
  ].join('\n');
  css += '\n' + [
  "/* ===== FONCTIONS FACON WHATSAPP ===== */",
  "#mkChat .mc-wrap{position:relative}",
  "#mkChat .mc-rxs{display:flex;flex-wrap:wrap;gap:4px;margin:6px -4px -4px}",
  "#mkChat .mc-rx{border:0;border-radius:999px;padding:2px 8px;background:rgba(14,27,51,.07);font-size:13px;line-height:1.5;cursor:pointer}",
  "#mkChat .mc-rx small{font-size:11px;font-weight:700}",
  "#mkChat .mc-rx.on{background:rgba(10,108,240,.16);box-shadow:inset 0 0 0 1.5px #5AA9FF}",
  "#mkChat .mc-r.me .mc-rx{background:rgba(255,255,255,.24);color:#fff}",
  "#mkChat .mc-r.me .mc-rx.on{background:rgba(255,255,255,.4);box-shadow:inset 0 0 0 1.5px #fff}",
  "#mkChat .mc-doc{display:flex;align-items:center;gap:10px;min-width:200px;padding:8px 10px;border-radius:14px;background:rgba(14,27,51,.06);color:inherit;text-decoration:none}",
  "#mkChat .mc-r.me .mc-doc{background:rgba(255,255,255,.2)}",
  "#mkChat .mc-doc i{font-style:normal;font-size:26px}#mkChat .mc-doc b{display:block;font-size:13px;word-break:break-word}#mkChat .mc-doc small{opacity:.75;font-size:11px}",
  "#mkChat .mc-down{position:absolute;right:14px;bottom:86px;width:42px;height:42px;border:0;border-radius:50%;background:#fff;color:#0A6CF0;font-size:24px;line-height:1;box-shadow:0 6px 18px rgba(14,27,51,.22);z-index:5}",
  "#mkChat .mc-down[hidden]{display:none}",
  "#mkChat .mc-emo{flex:none;width:40px;height:40px;border:0;background:none;font-size:21px;cursor:pointer}",
  "#mkChat .mc-emo-p{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:8px 10px;max-height:170px;overflow-y:auto;background:#fff;border-top:1px solid #E3EAF5}",
  "#mkChat .mc-emo-p button{border:0;background:none;font-size:22px;padding:4px;border-radius:10px}#mkChat .mc-emo-p button:active{background:#EAF3FF}",
  ".mg-rxrow{display:flex;justify-content:space-between;gap:4px;padding:6px 4px 12px}",
  ".mg-rx{flex:1;border:0;border-radius:16px;background:#F2F6FC;font-size:24px;padding:8px 0}.mg-rx:active{transform:scale(.9);background:#E1EEFF}",
  ".mg-form{display:flex;flex-direction:column;gap:8px}",
  ".mg-form input{padding:13px 14px;border:none;border-radius:14px;background:#F2F6FC;box-shadow:inset 0 0 0 1px #E3EAF5;font:500 14px Inter,sans-serif}"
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
  /* Heure de la notification : « 14:32 », « Hier 14:32 » ou « 12/12 14:32 » */
  function stamp(t){
    if(!t) return '';
    var d = new Date(t), n = new Date(), hh = d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
    if(d.toDateString() === n.toDateString()) return hh;
    var y = new Date(n.getTime() - 86400000);
    if(d.toDateString() === y.toDateString()) return 'Hier ' + hh;
    return d.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' }) + ' ' + hh;
  }
  function when(t){
    if(!t) return '';
    var d = new Date(t), n = new Date();
    if(d.toDateString() === n.toDateString()) return d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
    var y = new Date(n.getTime() - 86400000);
    return d.toDateString() === y.toDateString() ? 'Hier' : d.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' });
  }
  /* Suppression de notifications, discussions et groupes : mode « Sélectionner » (un ou plusieurs éléments) */
  var delOn = false, delSel = {}, delFor = '';
  function dkey(k){ return String(k || '').replace(/[^A-Za-z0-9:_-]/g, '_'); }
  function rowHtml(o){
    var key = o.key ? dkey(o.key) : '', act = o.act, ck = '', dis = false;
    if(delOn){ if(key){ act = 'mkDelTog(\'' + key + '\')'; ck = '<span class="mk-ck">' + (delSel[key] ? '✓' : '') + '</span>'; } else { act = ''; dis = true; } }
    var h = '<button type="button" class="mk-row' + (o.unread ? ' un' : '') + '" data-q="' + esc((o.name + ' ' + o.prev).toLowerCase()) + '" onclick="' + act + '"' + ((!delOn && key) ? ' data-lp="d:' + key + '"' : '') + (dis ? ' disabled style="opacity:.45"' : '') + '>' + ck
      + '<span class="mk-av">' + (o.img ? '<img src="' + o.img + '" alt="">' : '<span class="mk-ph"' + (o.av ? ' data-av="' + esc(o.av) + '"' : '') + '>' + o.ic + '</span>') + (o.online ? '<i class="mk-dot"></i>' : '') + '</span>'
      + '<span class="mk-tx"><div class="mk-nm">' + esc(o.name) + '</div><div class="mk-pv">' + (o.tk || '') + esc(o.prev) + (o.when && !o.stamp ? ' · ' + esc(o.when) : '') + '</div></span>' + (o.stamp && o.when ? '<span class="mk-wt">' + esc(o.when) + '</span>' : '')
      + (o.badge ? '<span class="mk-bd">' + (o.badge > 9 ? '9+' : o.badge) + '</span>' : (o.unread ? '<i class="mk-un"></i>' : '')) + '</button>';
    return (delOn && key) ? '<div class="mk-conv' + (delSel[key] ? ' sel' : '') + '">' + h + '</div>' : h;
  }
  /* ===== Statuts façon Messenger (24 h, visibles par tous les comptes) ===== */
  var stat = null, statQ = [], statI = 0, statT = null, statBg = 0, statImg = null;
  var ST_BG = ['linear-gradient(135deg,#34A8FF,#0646B8)','linear-gradient(135deg,#FF8A00,#E5484D)','linear-gradient(135deg,#2DC98A,#117A52)','linear-gradient(135deg,#A855F7,#4F46E5)','linear-gradient(135deg,#EC4899,#BE185D)','linear-gradient(135deg,#14B8A6,#0E7490)','linear-gradient(135deg,#FBBF24,#D97706)','linear-gradient(135deg,#334155,#0F172A)'];
  function stSeenMap(){ try{ var s = session(); return JSON.parse(localStorage.getItem('mkStSeen:' + (s ? s.phone : '')) || '{}') || {}; }catch(e){ return {}; } }
  function stSeenSet(uid, id){ try{ var s = session(), o = stSeenMap(); if(!(o[uid] >= id)){ o[uid] = id; localStorage.setItem('mkStSeen:' + s.phone, JSON.stringify(o)); } }catch(e){} }
  function stInit(n){ n = String(n || '?').trim(); return esc(n.charAt(0).toUpperCase()); }
  function stHue(n){ var h = 0; String(n).split('').forEach(function(c){ h = (h * 31 + c.charCodeAt(0)) % 360; }); return h; }
  function stAv(g){ return '<span class="mk-sa" data-av="' + esc(g.uid || '') + '" style="background:linear-gradient(135deg,hsl(' + stHue(g.name) + ',80%,62%),hsl(' + ((stHue(g.name) + 40) % 360) + ',75%,45%))">' + stInit(g.name) + '</span>'; }
  function stories(){
    var seen = stSeenMap(), gs = (stat && stat.groups) || [], mine = null, others = [];
    gs.forEach(function(g){ if(g.me) mine = g; else others.push(g); });
    var h = '<button type="button" class="mk-st mk-st-me" onclick="mkStOpen(' + (mine ? "'me'" : "'new'") + ')"><span class="mk-ring' + (mine ? ' on' : ' off') + '">' + (mine ? stAv(mine) : '<span class="mk-sa mk-sa-me">＋</span>') + '</span><em>Mon statut</em>'
      + (mine ? '<b class="mk-plus" onclick="event.stopPropagation();mkStOpen(\'new\')">＋</b>' : '') + '</button>';
    others.forEach(function(g){
      var last = g.items[g.items.length - 1].id, un = !(seen[g.uid || g.name] >= last);
      h += '<button type="button" class="mk-st" onclick="mkStOpen(' + esc(JSON.stringify(g.uid || g.name)).replace(/'/g, '&#39;') + ')"><span class="mk-ring ' + (un ? 'on' : 'seen') + '">' + stAv(g) + '</span><em>' + esc(g.name.split(' ')[0]) + '</em></button>';
    });
    return h;
  }
  var stAt = 0;
  function loadStatuses(){
    if(!session()) return;
    stAt = Date.now();
    api('status-list').then(function(r){
      if(!(r && r.ok)) return; stat = r;
      var el = document.getElementById('mkStories');
      if(el && !document.getElementById('mkStView')){ var h = stories(); if(el.__h !== h){ var x = el.scrollLeft; el.__h = h; el.innerHTML = h; el.scrollLeft = x; } }
    }).catch(function(){});
  }
  window.mkLoadStatuses = loadStatuses;
  function stClose(){ clearTimeout(statT); var o = document.getElementById('mkStView'); if(o) o.remove(); var c = document.getElementById('mkStNew'); if(c) c.remove(); loadStatuses(); }
  function stShow(){
    clearTimeout(statT);
    var it = statQ[statI]; if(!it){ return stClose(); }
    var g = it.g, x = it.x, o = document.getElementById('mkStView');
    if(!o){ o = document.createElement('div'); o.id = 'mkStView'; document.body.appendChild(o); }
    var bars = g.items.map(function(y, i){ return '<i class="' + (y.id === x.id ? 'cur' : (g.items.indexOf(x) > i ? 'done' : '')) + '"></i>'; }).join('');
    var body = x.kind === 'image'
      ? '<img src="/api/chat-media?id=' + encodeURIComponent(x.media) + '" alt="Statut">' + (x.text ? '<p class="cap">' + esc(x.text) + '</p>' : '')
      : '<div class="tx" style="background:' + ST_BG[x.bg % 8] + '"><p>' + esc(x.text) + '</p></div>';
    o.innerHTML = '<div class="bars">' + bars + '</div><div class="hd">' + stAv(g) + '<div><b>' + esc(g.me ? 'Mon statut' : g.name) + '</b><small>' + esc(when(x.ts)) + '</small></div>'
      + (g.me ? '<button type="button" class="del" aria-label="Supprimer" onclick="mkStDel(' + x.id + ')">🗑</button>' : '') + '<button type="button" class="cl" aria-label="Fermer" onclick="mkStClose()">✕</button></div>'
      + '<div class="body">' + body + '</div><button type="button" class="nv l" aria-label="Précédent" onclick="mkStGo(-1)"></button><button type="button" class="nv r" aria-label="Suivant" onclick="mkStGo(1)"></button>'
      + (g.me ? '<button type="button" class="seenby" onclick="mkStViewers(' + x.id + ')">👁️ ' + (x.views || 0) + ' vue' + (x.views > 1 ? 's' : '') + '</button>' : '');
    o.className = g.me ? 'mine' : '';
    if(!g.me) api('status-view', { id:x.id }).catch(function(){});
    if(!g.me) stSeenSet(g.uid || g.name, x.id);
    statT = setTimeout(function(){ mkStGo(1); }, x.kind === 'image' ? 6000 : 5000);
  }
  window.mkStClose = stClose;
  window.mkStViewers = function(id){
    var o = document.getElementById('mkStView'); if(!o) return;
    clearTimeout(statT); o.classList.add('paused');
    var d = document.createElement('div'); d.className = 'vwrs';
    d.innerHTML = '<div class="vh"><b>Vu par</b><button type="button" onclick="mkStResume()" aria-label="Fermer">✕</button></div><div class="vl">Chargement…</div>';
    o.appendChild(d);
    var fail = function(){ var l = d.querySelector('.vl'); l.textContent = 'Liste indisponible. Vérifie ta connexion.'; };
    api('status-viewers', { id:id }).then(function(r){
      if(!(r && r.ok)) return fail();
      var l = d.querySelector('.vl');
      if(r.hidden){ l.textContent = 'Ton statut en ligne est masqué : affiche-le dans « Paramètres du compte » pour voir qui a regardé.'; return; }
      var q = o.querySelector('.seenby'); if(q) q.textContent = '👁️ ' + r.viewers.length + ' vue' + (r.viewers.length > 1 ? 's' : '');
      l.innerHTML = r.viewers.map(function(v){ return '<div class="vr">' + stAv(v) + '<b>' + esc(v.name) + '</b><small>' + esc(when(v.ts)) + '</small></div>'; }).join('') || 'Personne n’a encore regardé ce statut.';
    }).catch(fail);
  };
  window.mkStResume = function(){ stShow(); };
  window.mkStGo = function(d){ statI += d; if(statI < 0) statI = 0; stShow(); };
  window.mkStDel = function(id){
    if(!confirm('Supprimer ce statut ?')) return; clearTimeout(statT);
    api('status-delete', { id:id }).then(function(){ stClose(); });
  };
  window.mkStOpen = function(key){
    if(key === 'new') return stCompose();
    var gs = (stat && stat.groups) || [], idx = -1;
    gs.forEach(function(g, i){ if((key === 'me' && g.me) || (key !== 'me' && (g.uid || g.name) === key)) idx = i; });
    if(idx < 0) return;
    statQ = []; statI = 0;
    gs.slice(idx).forEach(function(g){ if(!g.me || key === 'me') g.items.forEach(function(x){ statQ.push({ g:g, x:x }); }); });
    var seen = stSeenMap(), g0 = gs[idx];
    if(!g0.me){ for(var i = 0; i < g0.items.length; i++){ if(g0.items[i].id > (seen[g0.uid || g0.name] || 0)){ statI = i; break; } } }
    stShow();
  };
  function stCompose(){
    statBg = 0; statImg = null;
    var o = document.createElement('div'); o.id = 'mkStNew';
    o.innerHTML = '<div class="hd"><button type="button" class="cl" onclick="mkStClose()" aria-label="Fermer">✕</button><b>Nouveau statut</b><button type="button" class="go" id="mkStGo" onclick="mkStPost()">Publier</button></div>'
      + '<div class="pv" id="mkStPv" style="background:' + ST_BG[0] + '"><textarea id="mkStTx" maxlength="300" placeholder="Écris ton statut…" oninput="this.style.height=\'auto\';this.style.height=this.scrollHeight+\'px\'"></textarea></div>'
      + '<div class="tools"><div class="sw">' + ST_BG.map(function(b, i){ return '<button type="button" style="background:' + b + '" onclick="mkStBg(' + i + ')" aria-label="Couleur ' + (i + 1) + '"></button>'; }).join('') + '</div>'
      + '<label class="ph">📷 Photo<input type="file" accept="image/*" hidden onchange="mkStPhoto(this)"></label></div><div class="msg" id="mkStMsg"></div>';
    document.body.appendChild(o);
    /* garde la légende visible au-dessus du clavier */
    var vv = window.visualViewport;
    if(vv){ var fit = function(){ if(!o.isConnected){ vv.removeEventListener('resize', fit); return; } o.style.height = vv.height + 'px'; o.style.bottom = 'auto'; }; vv.addEventListener('resize', fit); fit(); }
    setTimeout(function(){ var t = document.getElementById('mkStTx'); if(t) t.focus(); }, 80);
  }
  window.mkStBg = function(i){ statBg = i; var p = document.getElementById('mkStPv'); if(p && !statImg) p.style.background = ST_BG[i]; };
  window.mkStPhoto = function(inp){
    var f = inp.files && inp.files[0]; if(!f) return;
    var p = document.getElementById('mkStPv'), t = document.getElementById('mkStTx');
    compressImage(f).then(function(b){
      statImg = b; p.style.background = '#000 center/contain no-repeat url(' + URL.createObjectURL(b) + ')';
      /* la légende s'écrit sous la photo */
      var bar = document.getElementById('mkStCap');
      if(!bar){ bar = document.createElement('div'); bar.id = 'mkStCap'; bar.className = 'capbar'; p.parentNode.insertBefore(bar, p.nextSibling); bar.appendChild(t); }
      t.rows = 1; t.maxLength = 140; t.value = t.value.slice(0, 140); t.style.height = 'auto'; t.placeholder = 'Ajoute une légende (facultatif)…';
      document.getElementById('mkStNew').classList.add('img');
    }).catch(function(){ document.getElementById('mkStMsg').textContent = 'Photo illisible.'; });
  };
  window.mkStPost = function(){
    var t = document.getElementById('mkStTx'), msg = document.getElementById('mkStMsg'), go = document.getElementById('mkStGo');
    var txt = (t.value || '').trim(); if(!statImg && !txt){ msg.textContent = 'Écris quelque chose ou ajoute une photo.'; return; }
    go.disabled = true; msg.textContent = 'Publication…';
    var done = function(r){ if(r && r.ok){ stClose(); } else { go.disabled = false; msg.textContent = (r && r.error) || 'Envoi impossible. Vérifie ta connexion.'; } };
    if(statImg) upload(statImg, 'image').then(function(j){ if(!(j && j.ok)) return done(j); return api('status-post', { kind:'image', media:j.id, text:txt }).then(done); }).catch(function(){ done(); });
    else api('status-post', { kind:'text', text:txt, bg:statBg }).then(done).catch(function(){ done(); });
  };
  (function(){ var st = document.createElement('style'); st.textContent = [
    '.mc-stk{display:flex;flex-direction:column;align-items:center;width:128px;margin:2px auto}',
    '.mc-stk i{font-style:normal;font-size:59px;line-height:1.15;filter:drop-shadow(0 4px 5px rgba(0,0,0,.18))}',
    '.mc-stk b{margin-top:-8px;max-width:100%;padding:5px 11px;border:3px solid #fff;border-radius:16px;color:#fff;font:800 12px/1.25 Poppins,Inter,sans-serif;text-align:center;transform:rotate(-4deg);box-shadow:0 3px 8px rgba(0,0,0,.2)}',
    '.mc-emo-p .et button.ets{flex:none;padding:6px 10px;font:700 11.5px Inter,sans-serif;color:#0A6CF0}',
    '#mkChat .mc-emo-p .eg.stk{grid-template-columns:repeat(3,1fr);height:230px}',
    '#mkChat .mc-emo-p .eg.stk button{padding:6px 0}',
    '#mkChat .mc-emo-p .eg.stk .mc-stk{width:100%;max-width:112px}',
    '#mkInbox h1.mk-brand.mk-hero{display:flex;align-items:center;gap:12px;background:none;-webkit-text-fill-color:initial;color:#0B2A52;min-width:0;margin:0}',
    '#mkInbox .mk-logo{flex:none;width:54px;height:54px;padding:3px;border-radius:50%;background:conic-gradient(from 210deg,#0646B8,#34A8FF,#8B5CF6,#0646B8);box-shadow:0 6px 16px rgba(10,108,240,.3)}',
    '#mkInbox .mk-logo img{display:block;width:100%;height:100%;border-radius:50%;border:2px solid #fff;box-sizing:border-box;object-fit:cover;background:#fff}',
    '#mkInbox .mk-name{display:flex;flex-direction:column;line-height:1.1;text-align:left}',
    '#mkInbox .mk-name small{font:700 11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6B7C99}',
    '#mkInbox .mk-name b{font:800 23px Poppins,Inter,sans-serif;white-space:nowrap;background:linear-gradient(120deg,#0646B8,#0A6CF0 45%,#34A8FF);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
    '.mk-svg{display:inline-flex;width:1.25em;height:1.25em;vertical-align:-.25em}.mk-svg svg{width:100%;height:100%}',
    '.mk-ph .mk-svg,.mc-av .mk-svg{color:#0A6CF0}',
    '[data-av].has-av{background:var(--av) center/cover no-repeat!important;color:transparent!important;font-size:0!important;border-radius:50%}',
    '.mk-ph[data-av].has-av{display:block;width:100%;height:100%}',
    '#mkInbox .mk-fab{position:fixed;right:max(18px,calc(50% - 300px));bottom:calc(84px + env(safe-area-inset-bottom));z-index:9400;width:58px;height:58px;display:flex;align-items:center;justify-content:center;border:0;border-radius:20px;color:#fff;background:linear-gradient(135deg,#34A8FF,#0A6CF0 55%,#0646B8);box-shadow:0 10px 24px rgba(10,108,240,.4)}',
    '#mkInbox .mk-wrap{padding-bottom:0}',
    '.mc-emo-p .es{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:8px;padding:4px;border-radius:12px;background:#EAF1FB}',
    '.mc-emo-p .es button{border:0;border-radius:9px;padding:8px;background:transparent;color:#4C6180;font:700 12px Inter,sans-serif}',
    '.mc-emo-p .es button.on{background:#fff;color:#0B2A52;box-shadow:0 2px 8px rgba(11,42,82,.12)}',
    '#mkInbox .mk-hero .mk-logo{width:66px;height:66px;padding:0;background:none;box-shadow:none;border-radius:0}',
    '#mkInbox .mk-hero .mk-logo img{border:0;border-radius:0;background:none;object-fit:contain}',
    '#mkInbox .mk-selbar{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:2px 16px 6px}',
    '#mkInbox .mk-selbar b{flex:1;font:700 13px Inter,sans-serif;color:#0B2A52}',
    '#mkInbox .mk-selbar button{border:0;border-radius:999px;padding:8px 14px;background:#E7F3FF;color:#0A66C2;font:700 12px Inter,sans-serif}',
    '#mkInbox .mk-selbar button.del{background:#E5484D;color:#fff}#mkInbox .mk-selbar button.del:disabled{opacity:.4}',
    '#mkInbox .mk-ck{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #9DB2CE;display:flex;align-items:center;justify-content:center;color:#fff;font:800 13px sans-serif;margin-right:8px}',
    '#mkInbox .mk-conv.sel{background:#E3F0FF}#mkInbox .mk-conv.sel .mk-ck{background:#0A6CF0;border-color:#0A6CF0}',
    '#mkInbox .mk-search input,#mkInbox .mk-search input:focus{border:0!important;box-shadow:none!important;background:transparent!important;outline:0!important;padding:0!important;margin:0!important;border-radius:0!important;-webkit-appearance:none;appearance:none}',
    '#mkStView .hd .mk-sa{display:flex;align-items:center;justify-content:center;border-radius:50%;font-style:normal;font-weight:700}',
    '#mkInbox .mk-sub{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#EAF1FB;border-radius:13px;padding:4px;margin:8px 16px}',
    '#mkInbox .mk-sub button{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 6px;font:700 12.5px Inter,sans-serif;color:#4C6180;background:transparent;border:0;border-radius:10px;cursor:pointer}',
    '#mkInbox .mk-sub button.on{color:#0B2A52;background:#fff;box-shadow:0 2px 8px rgba(11,42,82,.12)}',
    '#mkInbox .mk-sub em{font:700 11px Inter,sans-serif;font-style:normal;background:#E5484D;color:#fff;border-radius:9px;padding:1px 6px}',
    '#mkInbox .mk-more{display:block;width:calc(100% - 32px);margin:8px 16px;padding:12px;border:0;border-radius:14px;background:#E7F3FF;color:#0A66C2;font:600 12.5px Inter,sans-serif;cursor:pointer}',
    '#mkInbox .mk-more[hidden]{display:none}',
    '#mkStNew.img .sw{visibility:hidden}',
    '#mkStNew .capbar{flex:none;margin:10px 12px 0;padding:6px 16px;border-radius:22px;background:rgba(255,255,255,.16)}',
    '#mkStNew .capbar textarea{display:block;font:500 16px/1.4 Inter,sans-serif;text-align:left;max-height:92px;margin:0;padding:6px 0!important;min-height:0!important}',
    '#mkStView .seenby{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:4;border:0;border-radius:999px;padding:10px 18px;background:rgba(0,0,0,.55);color:#fff;font:700 13px Inter,sans-serif;white-space:nowrap}',
    '#mkStView.mine .cap{padding-bottom:calc(72px + env(safe-area-inset-bottom))}',
    '#mkStView.paused .bars i.cur::after{animation-play-state:paused}',
    '#mkStView .vwrs{position:absolute;left:0;right:0;bottom:0;max-height:60%;display:flex;flex-direction:column;z-index:5;background:#fff;color:#0E1B33;border-radius:22px 22px 0 0;padding:6px 16px calc(14px + env(safe-area-inset-bottom))}',
    '#mkStView .vwrs .vh{display:flex;align-items:center;justify-content:space-between;padding:8px 0}#mkStView .vwrs .vh button{border:0;background:#F0F4FA;border-radius:50%;width:34px;height:34px}',
    '#mkStView .vwrs .vl{overflow-y:auto;font-size:13px;line-height:1.5}',
    '#mkStView .vwrs .vr{display:flex;align-items:center;gap:10px;padding:8px 0}#mkStView .vwrs .vr .mk-sa{width:36px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:700;font-style:normal}#mkStView .vwrs .vr b{flex:1}#mkStView .vwrs .vr small{color:#65676B}',
    '#mkChat .mc-emo-p,#mkGopt .mc-emo-p{display:block;max-height:none;overflow:visible;padding:0;background:#fff;border-top:1px solid #E3EAF5}',
    '.mc-emo-p .et{display:flex;overflow-x:auto;border-bottom:1px solid #E3EAF5}.mc-emo-p .et button{flex:1 0 36px;border:0;border-bottom:3px solid transparent;background:none;font-size:18.5px;padding:6px 0}.mc-emo-p .et button.on{border-bottom-color:#0A6CF0}',
    '.mc-emo-p .eg{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;height:190px;overflow-y:auto;padding:6px;align-content:start}',
    '#mkChat .mc-emo-p .eg button,#mkGopt .mc-emo-p .eg button{border:0;background:none;font-size:22px;padding:4px 0;border-radius:10px}',
    '#mkChat .mc-t{text-align:center;padding-right:50px}',
    '#mkChat .mc-t b,#mkChat .mc-t small{text-align:center}',
    '#mkChat .mc-av[role=button],#mkChat .mc-t[role=button]{cursor:pointer}',
    '#mkGopt .gi-cam{display:inline-block;margin:10px auto 0;padding:8px 16px;border-radius:18px;background:#EAF3FF;color:#0A6CF0;font:700 12px Inter,sans-serif;cursor:pointer}',
    '#mkChat .mc-img{width:min(280px,100%);max-height:360px}',
    '#mkInbox .mk-hero.mk-sub .mk-logo{width:48px;height:48px}',
    '#mkInbox .mk-hero.mk-sub .mk-name b{font-size:20px}',
    '#mkInbox .mk-hero.mk-sub .mk-name small{font-size:10.5px}',
    '.mc-emo-p .es{margin:6px 8px 2px;padding:3px;border-radius:10px}',
    '#mkChat .mc-emo-p .es button,#mkGopt .mc-emo-p .es button{padding:6px 4px;font-size:11.5px;border-radius:8px}',
    '#mkChat .mc-emo-p .et button,#mkGopt .mc-emo-p .et button{flex:1 0 32px;font-size:15.5px;padding:3px 0;border-radius:0}',
    '#mkChat .mc-emo-p .eg,#mkGopt .mc-emo-p .eg{grid-template-columns:repeat(9,1fr);height:min(128px,24vh);padding:4px 6px}',
    '#mkChat .mc-emo-p .eg button,#mkGopt .mc-emo-p .eg button{font-size:19.5px;padding:2px 0}',
    '#mkChat .mc-emo-p .eg.stk{grid-template-columns:repeat(4,1fr);gap:4px;height:min(176px,30vh)}',
    '#mkChat .mc-emo-p .eg.stk button{padding:4px 0}',
    '#mkChat .mc-emo-p .eg.stk .mc-stk{width:100%;max-width:80px}',
    '#mkChat .mc-emo-p .eg.stk .mc-stk i{font-size:29.5px}',
    '#mkChat .mc-emo-p .eg.stk .mc-stk i.lg img{width:40px;height:40px}',
    '#mkChat .mc-emo-p .eg.stk .mc-stk b{font:800 8.5px/1.2 Poppins,Inter,sans-serif;padding:3px 6px;border-width:2px;border-radius:10px;margin-top:-4px}',
    '.mc-stk{width:104px}',
    '.mc-stk i{font-size:42.5px}',
    '.mc-stk i.lg{display:block;line-height:0}',
    '.mc-stk i.lg img{display:block;width:70px;height:70px;object-fit:contain}',
    '.mc-stk b{font-size:11px;padding:4px 9px;border-width:2px;border-radius:13px}'
  ].join(''); document.head.appendChild(st); })();
  /* ===== Onglet Team : en-tête avec menu ⋯, onglets sur une ligne, liste aérée ===== */
  (function(){ var st = document.createElement('style'); st.textContent = [
    '#mkInbox .mk-top .mk-dots{flex:none;margin-left:auto;width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:14px;background:#fff;color:#0B2A52;cursor:pointer;box-shadow:0 1px 3px rgba(11,42,82,.12),inset 0 0 0 1px #E3EAF4;-webkit-tap-highlight-color:transparent}',
    '#mkInbox .mk-top .mk-dots:active{transform:scale(.94);background:#EEF4FC}',
    '#mkInbox .mk-top .mk-dots svg{display:block}',
    '#mkInbox .mk-sub{margin:6px 16px 10px}',
    '#mkInbox .mk-sub button{padding:11px 8px;font-size:13px}',
    '#mkInbox .mk-back{display:flex;align-items:center;gap:6px;margin:4px 12px 6px}',
    '#mkInbox .mk-back button{flex:none;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:50%;background:#EAF1FB;color:#0B2A52;cursor:pointer}',
    '#mkInbox .mk-back b{font:800 16.5px Poppins,Inter,sans-serif;color:#0B2A52;letter-spacing:-.01em}',
    '#mkInbox .mk-selbar{margin:0 16px 8px;padding:8px 10px;background:#fff;border-radius:14px;box-shadow:0 1px 3px rgba(11,42,82,.1),inset 0 0 0 1px #E3EAF4}'
  ].join(''); document.head.appendChild(st); })();
  /* ===== Ajustements 12/2026 : carte du menu plus étroite et moins éclatante, notifications plus étroites avec heure, coches des messages ===== */
  (function(){ var st = document.createElement('style'); st.id = 'mkCss3'; st.textContent = [
    '#mkInbox .mk-pcard{width:calc(100% - 72px);max-width:340px;margin:8px auto 4px;padding:12px 14px;border-radius:20px;background:linear-gradient(135deg,#4E92E0 0%,#3677CC 60%,#2B63B0 100%);box-shadow:0 4px 10px rgba(36,100,196,.16)}',
    '#mkInbox .mk-pcard:active{background:linear-gradient(135deg,#4E92E0 0%,#3677CC 60%,#2B63B0 100%);transform:scale(.99)}',
    '#mkInbox .mk-pcard::before{width:120px;height:120px;right:-34px;top:-44px;background:radial-gradient(circle,rgba(255,255,255,.07),rgba(255,255,255,0) 70%)}',
    '#mkInbox .mk-pcard::after{display:none}',
    '#mkInbox .mk-pph{width:56px;height:56px;box-shadow:0 0 0 2px rgba(255,255,255,.75),0 3px 8px rgba(0,0,0,.12)}',
    '#mkInbox .mk-pnm{font-size:15.5px}',
    '#mkInbox .mk-plk{background:rgba(255,255,255,.14)}',
    '#mkInbox .mk-nf .mk-row,#mkInbox .mk-nf .mk-conv{width:calc(100% - 56px);max-width:420px;margin:5px auto;box-sizing:border-box}',
    '#mkInbox .mk-nf .mk-row{padding:9px 12px;gap:11px;border-radius:16px}',
    '#mkInbox .mk-nf .mk-conv .mk-row{width:auto;margin:0}',
    '#mkInbox .mk-nf .mk-selbar{margin:0 0 8px}',
    '#mkInbox .mk-wt{flex:none;align-self:flex-start;margin-top:3px;font:600 11px Inter,sans-serif;color:#65676B;white-space:nowrap}',
    '#mkInbox .mk-row.un .mk-wt{color:#0A66C2}',
    '#mkInbox [data-lp]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
    '#mkChat .mc-tk{display:inline-block;width:17px;height:11px;margin-left:4px;vertical-align:-2px;color:currentColor;opacity:.85}',
    '#mkChat .mc-tk.rd{color:#8FF7C0;opacity:1}',
    '#mkChat .mc-tm .mc-hr{font-weight:700}',
    '#mkInbox .mk-pv .mc-tk{display:inline-block;width:15px;height:10px;margin:0 4px 0 0;vertical-align:-1px;color:#8A93A0;opacity:.9}',
    '#mkInbox .mk-pv .mc-tk.rd{color:#1FA971;opacity:1}'
  ].join(''); document.head.appendChild(st); })();
  /* ===== Icônes uniformes et photos de profil, posées après chaque affichage ===== */
  var SV = { search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 010 6.5M18 14.5c2.3.7 3.5 2.6 3.5 5.5"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.5-7 8-7s8 2.500 8 7"/>', help:'<path d="M4 13v-1a8 8 0 0116 0v1M4 13h3v6H5a1 1 0 01-1-1zM20 13h-3v6h2a1 1 0 001-1z"/>', pen:'<path d="M4 20l4-1L19 8a2.1 2.1 0 00-3-3L5 16z"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>', smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.500 2.400 2 4 2s3-.5 4-2M9 9.500v.1M15 9.500v.1"/>', reply:'<path d="M10 7L4 12l6 5M4 12h9c4 0 7 2 7 6"/>', gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', ban:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>', plus:'<path d="M12 5v14M5 12h14"/>', fwd:'<path d="M14 7l6 5-6 5M20 12h-9c-4 0-7 2-7 6"/>', star:'<path d="M12 3l2.7 5.8 6.3.7-4.700 4.3 1.300 6.200-5.600-3.200-5.600 3.200 1.300-6.200L3 9.500l6.300-.7z"/>', doc:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>', poll:'<path d="M5 20V11M12 20V4M19 20v-6"/>', copy:'<path d="M9 9h11v12H9zM5 15H4V3h11v2"/>', pin:'<path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/>', link:'<path d="M10 14l4-4M8 11l-3 3a3.5 3.5 0 005 5l3-3M16 13l3-3a3.5 3.5 0 00-5-5l-3 3"/>', out:'<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>' };
  var EM = { '🔍':'search','🔎':'search','👥':'users','👤':'user','🛟':'help','✏':'pen','🗑':'trash','👁':'eye','📷':'cam','😊':'smile','↩':'reply','⚙':'gear','⛔':'ban','✋':'ban','➕':'plus','➡':'fwd','⭐':'star','📄':'doc','📜':'doc','📊':'poll','📋':'copy','📌':'pin','🔗':'link','🚪':'out' };
  var EMRE = new RegExp('(' + Object.keys(EM).join('|') + ')\uFE0F?');
  var SEL = '.mk-ph,.mg-it>i,.mc-av,.mk-search>span,.mk-act,#mkStView .hd button,#mkStView .seenby,.mk-gbtns button,.mk-more,#mkStNew button,#mkStNew label,#mkChat button';
  function svgEl(n){ var s = document.createElement('span'); s.className = 'mk-svg'; s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SV[n] + '</svg>'; return s; }
  function icons(){
    Array.prototype.forEach.call(document.querySelectorAll(SEL), function(el){
      if(el.closest('.mc-emo-p,.mc-b,.mg-rxs')) return;
      Array.prototype.slice.call(el.childNodes).forEach(function(n){
        var m = n.nodeType === 3 && EMRE.exec(n.nodeValue); if(!m) return;
        var rest = n.splitText(m.index); rest.nodeValue = rest.nodeValue.slice(m[0].length); el.insertBefore(svgEl(EM[m[1]]), rest);
      });
    });
  }
  var avMap = {}, avAt = 0, avBusy = false;
  function avatars(){
    if(Date.now() - avAt > 600000){ avMap = {}; avAt = Date.now(); }
    var els = document.querySelectorAll('[data-av^="MK-"]'), need = [];
    Array.prototype.forEach.call(els, function(el){
      var u = el.getAttribute('data-av');
      if(!(u in avMap)){ if(need.indexOf(u) < 0) need.push(u); return; }
      if(avMap[u] && !el.classList.contains('has-av')){ el.style.setProperty('--av', 'url("' + avMap[u] + '")'); el.classList.add('has-av'); }
    });
    if(!need.length || avBusy || !session()) return;
    avBusy = true; need = need.slice(0, 90);
    api('avatars', { uids:need }).then(function(r){
      avBusy = false; if(!(r && r.ok)) return;
      need.forEach(function(u){ avMap[u] = r.avatars[u] || ''; }); avatars();
    }).catch(function(){ avBusy = false; });
  }
  var decoT = 0;
  new MutationObserver(function(){ if(!decoT) decoT = setTimeout(function(){ decoT = 0; icons(); avatars(); }, 30); }).observe(document.documentElement, { childList:true, subtree:true });
  var tab = 'chat';
  var ICO = {
    chat:'<path d="M12 3C6.5 3 2.5 6.9 2.5 11.8c0 2.7 1.2 5 3.2 6.600V22l3.4-1.900c.9.200 1.9.400 2.9.400 5.500 0 9.500-3.900 9.500-8.700S17.500 3 12 3z"/>',
    team:'<circle cx="8" cy="8" r="3.600"/><circle cx="16.500" cy="8" r="3.600"/><path d="M1 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500zM16 20c0-2.600-.8-4.600-2.300-6 5.300-1.500 9.300 1.300 9.300 6z"/>',
    notif:'<path d="M12 2.500c-4 0-6.500 3-6.500 7V14l-2 3.500h17l-2-3.500V9.500c0-4-2.500-7-6.500-7zM9.500 19a2.500 2.500 0 005 0z"/>',
    menu:'<path d="M3 5h18v2.600H3zM3 10.700h18v2.600H3zM3 16.400h18V19H3z"/>'
  };
  function barHtml(){
    var un = false; try{ un = !!fpbHelpUnread; }catch(e){}
    var team = ru('group') + ru('admin') + dmUnread() + gUnread();
    var act = document.getElementById('mkChat') ? 'team' : (document.getElementById('hpOv') ? 'chat' : tab);
    return [['chat','Mr KINVOS',un ? 1 : 0], ['team','Team',team], ['notif','Notifications',team + (un ? 1 : 0)], ['menu','Menu',0]].map(function(t){
      return '<button type="button" class="mk-tab' + (act === t[0] ? ' on' : '') + '" onclick="mkBarGo(\'' + t[0] + '\')"><span><svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" aria-hidden="true">' + ICO[t[0]] + '</svg>' + (t[2] ? '<em>' + (t[2] > 9 ? '9+' : t[2]) + '</em>' : '') + '</span>' + t[1] + '</button>';
    }).join('');
  }
  function updateBar(){
    var el = document.getElementById('mkBar');
    document.body.classList.add('mk-has-bar');
    if(!el){ el = document.createElement('div'); el.id = 'mkBar'; document.body.appendChild(el); }
    var bh = barHtml(); if(el.__h !== bh){ el.__h = bh; el.innerHTML = bh; }
    try{ document.documentElement.style.setProperty('--mkbar', 'calc(' + el.offsetHeight + 'px + 18px + env(safe-area-inset-bottom))'); }catch(e){}
  }
  window.addEventListener('resize', function(){ try{ updateBar(); }catch(e){} });
  if(window.visualViewport) visualViewport.addEventListener('resize', function(){ document.body.classList.toggle('mk-kb', visualViewport.height < window.innerHeight * 0.75); });
  function mrRow(p, un){ return rowHtml({ name:'Mr KINVOS', img:MK_AVA, online:true, prev:p.txt, when:stamp(p.t), stamp:true, unread:un, act:'mkAsk(\'\')' }); }
  /* ===== Discussions privées entre enseignants ===== */
  var dmNames = {};
  function dmList(){ var l = (sum && sum.dms) || []; l.forEach(function(d){ dmNames[d.id] = d.name; }); return l; }
  function dmUnread(){ return dmList().reduce(function(a, d){ return a + (d.unread || 0); }, 0); }
  function dmRows(onlyUnread){
    return dmList().filter(function(d){ return !onlyUnread || d.unread; }).map(function(d){ if(d.latest && d.latest <= getClr('dm:' + d.id)) return Object.assign({}, d, { last:null, unread:0 }); return d; }).sort(function(a, b){ return ((b.last && b.last.ts) || 0) - ((a.last && a.last.ts) || 0); }).map(function(d){
      return rowHtml({ name:d.name, av:d.id, ic:esc(String(d.name || '?').charAt(0).toUpperCase()), prev: d.last ? (d.last.mine ? 'Toi : ' : '') + d.last.text.replace(/\s+/g, ' ') : 'Dis bonjour 👋', when: d.last ? stamp(d.last.ts) : '', stamp:true, tk:lstTick(d.last && d.last.mine, d.latest, d.pread, presOn(liveAgo(d.ago, sum && sum.at))), online:presOn(liveAgo(d.ago, sum && sum.at)), unread:d.unread, badge:d.unread, key:'dm:' + d.id, act:'mkOpenRoom(\'dm:' + d.id + '\')' });
    }).join('');
  }
  function groupBtns(){
    return '<div class="mk-gbtns">' + ((sum && sum.owner) || isOwner() ? '<button type="button" class="mk-new" onclick="mkGCreate()">＋ Nouveau groupe</button>' : '') + '<button type="button" class="mk-new" onclick="mkGFind()">🔎 Trouver un groupe</button></div>';
  }
  function gRows(onlyUnread){
    return ((sum && sum.groups) || []).filter(function(g){ return !onlyUnread || ru('g:' + g.id); }).sort(function(a, b){ return ((b.last && b.last.ts) || 0) - ((a.last && a.last.ts) || 0); }).map(function(g){
      var r = 'g:' + g.id;
      return rowHtml({ name:g.name, img:g.photo ? '/api/chat-media?id=' + encodeURIComponent(g.photo) : '', ic:'👥', prev:rp(r, 'Groupe · dis bonjour !'), when:rwS(r), stamp:true, tk:roomTick(r), unread:ru(r), badge:ru(r), key:r, act:'mkOpenRoom(\'' + r + '\')' });
    }).join('');
  }
  function idCard(){
    return '<button type="button" class="mk-new" onclick="mkFindTeacher()">＋ Ajouter un enseignant</button>';
  }
  /* Identifiant de compte + statut en ligne : déplacés dans « Paramètres du compte » (carte « Messagerie ») */
  window.mkMsgrCardHtml = function(){
    var id = (sum && sum.uid) || '', hid = !!(sum && sum.hidden);
    return '<h3>Messagerie</h3>'
      + '<div style="display:flex;align-items:center;gap:10px;margin:0 0 12px"><div style="flex:1;min-width:0"><div style="font:600 11px Inter,sans-serif;color:#5B6B82;margin:0 0 4px 2px">Mon identifiant</div><div style="font:700 15.5px ui-monospace,Menlo,monospace;letter-spacing:.04em;background:#F0F4FA;border-radius:12px;padding:11px 14px">' + esc(id || '…') + '</div></div>'
      + (id ? '<button type="button" onclick="mkCopyId()" style="flex:none;margin-top:18px;border:none;border-radius:12px;background:#E7F0FF;color:#0A6CF0;font:700 12px Inter,sans-serif;padding:12px 14px;cursor:pointer">Copier</button>' : '') + '</div>'
      + '<p class="mkp-hint" style="margin-top:-4px">Partage-le : tes collègues peuvent te retrouver avec. Seul l’administrateur peut le modifier.</p>'
      + '<button type="button" onclick="mkPresToggle()" style="display:block;width:100%;margin:6px 0 8px;border:none;border-radius:14px;background:#F0F4FA;color:#0E1B33;font:700 13px Inter,sans-serif;padding:13px;cursor:pointer">' + (hid ? '👁️ Statut en ligne masqué · Afficher' : '🟢 Statut en ligne visible · Masquer') + '</button>'
      + '<p class="mkp-hint">' + (hid ? 'Personne ne voit quand tu es en ligne, ni « écrit… » ni « Vu ». Tu ne vois pas non plus ceux des autres.' : 'Tes collègues voient quand tu es en ligne, quand tu écris et quand tu as lu leurs messages. Si tu masques ton statut, tu ne vois plus non plus celui des autres.') + '</p>' + prefsHtml();
  }
  function msgrCardPaint(){ var el = document.getElementById('mkMsgrCard'); if(el) el.innerHTML = window.mkMsgrCardHtml(); }
  window.mkMsgrLoad = function(){ try{ if(!sum || !sum.uid) refreshSummary(); if(!prefs) loadPrefs(); }catch(e){} };
  window.mkPresToggle = function(){
    var want = !(sum && sum.hidden);
    api('presence-set', { hidden:want }).then(function(j){
      if(!(j && j.ok)){ alert('Impossible. Vérifie ta connexion.'); return; }
      if(sum) sum.hidden = want; gClose(); msgrCardPaint();
      var b = document.getElementById('mkInbox'), s = session(); if(b && s) paint(b, s);
      refreshSummary();
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkCopyId = function(){
    var id = (sum && sum.uid) || ''; if(!id) return;
    try{ navigator.clipboard.writeText(id).then(function(){ alert('Identifiant copié : ' + id); }, function(){ prompt('Ton identifiant :', id); }); }catch(e){ prompt('Ton identifiant :', id); }
  };
  window.mkFindTeacher = function(){
    gSheet('Ajouter un enseignant', '<p class="mg-p">Écris son identifiant (ex. MK-7K3P9Q) ou son nom (s’il est dans le groupe).</p><input class="mg-in" id="mgQ" type="search" placeholder="Identifiant ou nom" autocomplete="off" oninput="mkFindGo(this.value)"><div class="mg-list" id="mgRes"></div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
    var q = document.getElementById('mgQ'); if(q) q.focus();
  };
  var findT = null;
  window.mkFindGo = function(v){
    clearTimeout(findT); var box = document.getElementById('mgRes'); if(!box) return;
    v = String(v || '').trim();
    if(v.length < 3){ box.innerHTML = ''; return; }
    box.innerHTML = '<div class="mg-empty">Recherche…</div>';
    findT = setTimeout(function(){
      api('find', { q:v }).then(function(j){
        var b = document.getElementById('mgRes'); if(!b) return; var fAt = Date.now();
        if(!(j && j.ok)){ b.innerHTML = '<div class="mg-empty">' + esc((j && j.error) || 'Recherche impossible. Vérifie ta connexion.') + '</div>'; return; }
        b.innerHTML = (j.results || []).map(function(r){
          return '<div class="mg-mb"><span class="mg-pic" style="background:' + colorFor(r.name) + '">' + esc(r.name.charAt(0).toUpperCase()) + '</span><b>' + esc(r.name) + '<br><em>' + esc(r.id) + '</em>' + (presTxt(liveAgo(r.ago, fAt)) ? '<small class="mg-pr' + (presOn(liveAgo(r.ago, fAt)) ? ' on' : '') + '">' + presTxt(liveAgo(r.ago, fAt)) + '</small>' : '') + '</b><button type="button" class="mg-go" data-id="' + esc(r.id) + '" data-n="' + esc(r.name) + '" onclick="mkDmGo(this)">' + (r.contact ? 'Ouvrir' : 'Écrire') + '</button></div>';
        }).join('') || '<div class="mg-empty">Aucun enseignant trouvé. Vérifie l’identifiant, ou rejoins le groupe pour chercher par nom.</div>';
      }).catch(function(){ var b = document.getElementById('mgRes'); if(b) b.innerHTML = '<div class="mg-empty">Recherche impossible. Vérifie ta connexion.</div>'; });
    }, 350);
  };
  /* Ajoute l'enseignant aux contacts puis ouvre la discussion privée (depuis la recherche, la liste des membres ou un message du groupe). */
  window.mkDmGo = function(el){
    var id = el && el.getAttribute('data-id'); if(!id) return;
    if(sum && sum.uid === id) return;
    api('contact-add', { uid:id }).then(function(j){
      if(j && j.ok && j.contact){ dmNames[j.contact.id] = j.contact.name; gClose(); window.mkOpenRoom('dm:' + j.contact.id); refreshSummary(); }
      else alert((j && j.error) || 'Impossible d’ajouter cet enseignant. Vérifie ta connexion.');
    }).catch(function(){ alert('Impossible d’ajouter cet enseignant. Vérifie ta connexion.'); });
  };
  window.mkDmOpts = function(){
    if(!cur || cur.room.indexOf('dm:') !== 0) return;
    var id = cur.room.slice(3);
    gSheet(dmNames[id] || 'Discussion privée', '<p class="mg-p">Identifiant : <b>' + esc(id) + '</b></p><button type="button" class="mg-btn" onclick="mkProfileView(\'' + esc(id) + '\')">👤 Voir le profil</button><button type="button" class="mg-btn" onclick="mkBlockUser(\'' + esc(id) + '\')">🚫 Bloquer</button><button type="button" class="mg-btn" onclick="mkReportOpen(\'' + esc(id) + '\',0)">⚑ Signaler</button><button type="button" class="mg-btn" onclick="mkExport()">📤 Exporter la discussion</button><button type="button" class="mg-btn" onclick="mkPresToggle()">' + (sum && sum.hidden ? '👁️ Afficher mon statut en ligne' : '🟢 Masquer mon statut en ligne') + '</button><button type="button" class="mg-btn mg-danger" onclick="mkDmRemove()">Retirer de mes contacts</button><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
  };
  window.mkDmRemove = function(){
    if(!cur) return; var id = cur.room.slice(3);
    api('contact-remove', { uid:id }).then(function(j){
      if(j && j.ok){ gClose(); if(sum && sum.dms) sum.dms = sum.dms.filter(function(d){ return d.id !== id; }); window.mkCloseRoom(); }
      else alert((j && j.error) || 'Impossible. Vérifie ta connexion.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  /* ===== Réseau social : profils publics, découverte, blocage, signalement, confidentialité, synchronisation ===== */
  function soc(action, extra){
    var s = session(); if(!s) return Promise.reject(new Error('no session'));
    var body = { phone:s.phone, code:s.code, action:action }; for(var k in (extra || {})) body[k] = extra[k];
    return fetch('/api/social', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) })
      .then(function(r){ return r.json().catch(function(){ return null; }).then(function(j){ return j || { ok:false, error:'Le service ne répond pas. Vérifie ta connexion et réessaie.' }; }); });
  }
  function closeBtn(){ return '<button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>'; }
  function initOf(n){ return esc(String(n || '?').trim().charAt(0).toUpperCase() || '?'); }
  /* --- Fiche publique d'un enseignant --- */
  var profName = {};
  window.mkProfileView = function(uid){
    if(!uid) return;
    gSheet('Profil', '<div class="mg-empty">Chargement…</div>');
    soc('profile', { uid:uid }).then(function(j){
      if(!document.getElementById('mkGopt')) return;
      if(!(j && j.ok)){ gSheet('Profil', '<div class="mg-empty">' + esc((j && j.error) || 'Profil introuvable.') + '</div>' + closeBtn()); return; }
      var p = j.profile; profName[p.id] = p.name; var line = [p.fonction, p.classe].filter(Boolean).join(' · ');
      var info = [['🏫', p.ecole], ['📍', [p.ville, p.circ].filter(Boolean).join(' · ')]].filter(function(x){ return x[1]; }).map(function(x){ return '<div class="pf-l"><i>' + x[0] + '</i><span>' + esc(x[1]) + '</span></div>'; }).join('');
      var pres = (p.ago !== undefined && p.ago !== null && p.ago >= 0) ? presTxt(liveAgo(p.ago, Date.now())) : '';
      var h = '<div class="pf">' + (p.cover ? '<img class="pf-cv" alt="" src="' + esc(p.cover) + '">' : '<div class="pf-cv"></div>')
        + '<div class="pf-av">' + (p.avatar ? '<img alt="" src="' + esc(p.avatar) + '">' : initOf(p.name)) + '</div>'
        + '<h4>' + esc(p.name) + '</h4>' + (line ? '<div class="pf-s">' + esc(line) + '</div>' : '') + (pres ? '<div class="pf-s pf-on">' + esc(pres) + '</div>' : '')
        + (p.limited ? '<p class="mg-p">Cet enseignant ne partage son profil complet qu’avec ses contacts.</p>' : (info + (p.bio ? '<p class="pf-bio">' + esc(p.bio) + '</p>' : '')
        + ((p.gallery && p.gallery.length) ? '<div class="pf-gl">' + p.gallery.map(function(u){ return '<img alt="" src="' + esc(u) + '" onclick="mkViewImg(this.src)">'; }).join('') + '</div>' : '')))
        + '</div>';
      if(p.self) h += '<p class="mg-p">C’est ton profil. Tu peux le modifier dans Menu › Paramètres du compte.</p>';
      else {
        h += p.canWrite ? '<button type="button" class="mg-btn" data-id="' + esc(p.id) + '" data-n="' + esc(p.name) + '" onclick="mkDmGo(this)">💬 Écrire en privé</button>'
          : '<p class="mg-p">Cet enseignant n’accepte que les messages de ses contacts.</p>';
        h += '<button type="button" class="mg-btn" onclick="' + (p.blocked ? "mkUnblockUser('" : "mkBlockUser('") + esc(p.id) + '\')">' + (p.blocked ? '✅ Débloquer' : '🚫 Bloquer') + '</button>'
          + '<button type="button" class="mg-btn mg-sec" onclick="mkReportOpen(\'' + esc(p.id) + '\',0)">⚑ Signaler</button>';
      }
      gSheet(p.name, h + closeBtn());
    }).catch(function(){ gSheet('Profil', '<div class="mg-empty">Impossible de charger le profil. Vérifie ta connexion.</div>' + closeBtn()); });
  };
  /* --- Bloquer / débloquer --- */
  window.mkBlockUser = function(uid){
    if(!confirm('Bloquer ' + (profName[uid] || 'cet enseignant') + ' ?\nVous ne pourrez plus vous écrire, et vous ne verrez plus ses messages dans les groupes. Tu peux le débloquer à tout moment dans Paramètres › Messagerie.')) return;
    soc('block', { uid:uid }).then(function(j){
      if(!(j && j.ok)){ alert((j && j.error) || 'Impossible de bloquer.'); return; }
      gClose(); if(sum && sum.dms) sum.dms = sum.dms.filter(function(d){ return d.id !== uid; });
      if(cur && cur.room === 'dm:' + uid) window.mkCloseRoom(); else { if(cur){ api('list', { room:cur.room, after:0 }).then(function(r){ if(r && r.ok && cur){ cur.msgs = r.messages || []; renderMsgs(true); } }); } refreshSummary(); }
      alert('Compte bloqué.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkUnblockUser = function(uid){
    soc('unblock', { uid:uid }).then(function(j){ if(j && j.ok){ gClose(); alert('Compte débloqué.'); if(cur){ api('list', { room:cur.room, after:0 }).then(function(r){ if(r && r.ok && cur){ cur.msgs = r.messages || []; renderMsgs(true); } }); } } else alert((j && j.error) || 'Impossible.'); }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkBlocksOpen = function(){
    gSheet('Comptes bloqués', '<div class="mg-empty">Chargement…</div>');
    soc('blocks').then(function(j){
      if(!document.getElementById('mkGopt')) return;
      var l = (j && j.ok && j.blocks) || [];
      gSheet('Comptes bloqués', (l.length ? '<div class="mg-list">' + l.map(function(b){
        return '<div class="mg-mb"><span class="mg-pic" style="background:' + colorFor(b.name) + '">' + initOf(b.name) + '</span><span class="mg-nm"><b>' + esc(b.name) + '</b></span><button type="button" class="mg-go" onclick="mkUnblockUser(\'' + esc(b.id) + '\');setTimeout(mkBlocksOpen,600)">Débloquer</button></div>';
      }).join('') + '</div>' : '<div class="mg-empty">Tu n’as bloqué personne.</div>') + closeBtn());
    }).catch(function(){ gSheet('Comptes bloqués', '<div class="mg-empty">Impossible de charger. Vérifie ta connexion.</div>' + closeBtn()); });
  };
  /* --- Signaler un enseignant ou un message --- */
  var REASONS = [['spam', 'Spam ou publicité'], ['insulte', 'Insultes ou harcèlement'], ['faux', 'Faux compte ou usurpation'], ['inapproprie', 'Contenu inapproprié'], ['autre', 'Autre']], repTarget = null;
  window.mkReportOpen = function(uid, msgId){
    repTarget = { uid:uid, msg:msgId || 0, room: cur ? cur.room : '' };
    gSheet('Signaler', '<p class="mg-p">Pourquoi signales-tu ' + (msgId ? 'ce message' : 'cet enseignant') + ' ? L’administrateur sera prévenu ; la personne ne le saura pas.</p>'
      + REASONS.map(function(r){ return gItem('⚑', r[1], '', "mkReportGo('" + r[0] + "')"); }).join('') + closeBtn());
  };
  window.mkReportGo = function(reason){
    if(!repTarget) return; var t = repTarget; repTarget = null;
    var also = confirm('Merci. Veux-tu aussi bloquer cet enseignant ?\nOK = signaler et bloquer · Annuler = signaler seulement');
    soc('report', { uid:t.uid, msg_id:t.msg, room:t.room, reason:reason, block:also }).then(function(j){
      gClose();
      if(j && j.ok){ alert('Signalement envoyé à l’administrateur. Merci de contribuer à une messagerie respectueuse.'); if(also){ if(sum && sum.dms) sum.dms = sum.dms.filter(function(d){ return d.id !== t.uid; }); if(cur && cur.room === 'dm:' + t.uid) window.mkCloseRoom(); else if(cur) api('list', { room:cur.room, after:0 }).then(function(r){ if(r && r.ok && cur){ cur.msgs = r.messages || []; renderMsgs(true); } }); refreshSummary(); } }
      else alert((j && j.error) || 'Signalement impossible.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  /* --- Confidentialité (carte « Messagerie » des paramètres) --- */
  var prefs = null;
  function loadPrefs(){ soc('prefs-get').then(function(j){ if(j && j.ok){ prefs = j.prefs; msgrCardPaint(); } }).catch(function(){}); }
  function prefsHtml(){
    var p = prefs || {};
    function row(k, label, val, on, off){ return '<button type="button" onclick="mkPrefToggle(\'' + k + '\')" style="display:block;width:100%;margin:0 0 8px;border:none;border-radius:14px;background:#F0F4FA;color:#0E1B33;font:600 13px Inter,sans-serif;padding:12px 14px;cursor:pointer;text-align:left"><span style="display:block;font-weight:700">' + label + '</span><span style="display:block;color:#0A6CF0;margin-top:2px">' + (prefs ? (val ? on : off) : '…') + '</span></button>'; }
    return '<h3 style="margin-top:18px">Confidentialité</h3>'
      + row('who_msg', 'Qui peut m’écrire en privé ?', p.who_msg === 'all', '👥 Tous les enseignants', '🔒 Mes contacts seulement')
      + row('profile_vis', 'Qui voit mon profil complet ?', p.profile_vis === 'all', '👥 Tous les enseignants', '🔒 Mes contacts seulement')
      + row('find_me', 'Apparaître dans « Découvrir »', p.find_me, '✅ Oui', '🚫 Non, je reste discret')
      + '<button type="button" onclick="mkBlocksOpen()" style="display:block;width:100%;margin:0 0 8px;border:none;border-radius:14px;background:#F0F4FA;color:#0E1B33;font:700 13px Inter,sans-serif;padding:13px;cursor:pointer;text-align:left">🚫 Comptes bloqués</button>';
  }
  window.mkPrefToggle = function(k){
    if(!prefs) return;
    var n = {}; n.who_msg = prefs.who_msg; n.profile_vis = prefs.profile_vis; n.find_me = prefs.find_me;
    if(k === 'find_me') n.find_me = prefs.find_me ? 0 : 1; else n[k] = n[k] === 'all' ? 'contacts' : 'all';
    soc('prefs-set', n).then(function(j){ if(j && j.ok){ prefs = j.prefs; msgrCardPaint(); } else alert((j && j.error) || 'Impossible. Vérifie ta connexion.'); }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  /* --- Découvrir des collègues --- */
  var disc = { q:'', rows:'', title:'', at:0, t:null, loaded:false };
  function discRow(p){
    return rowHtml({ name:p.name, img:p.avatar || '', av:p.id, ic:initOf(p.name), prev:[p.fonction, p.classe, p.ecole, p.ville].filter(Boolean).join(' · ') || 'Enseignant', when:'', online:presOn(liveAgo(p.ago, disc.at)), act:'mkProfileView(\'' + esc(p.id) + '\')' });
  }
  function discoverHtml(){
    return '<div class="mk-search" style="margin:4px 0 8px"><span aria-hidden="true">🔍</span><input id="mkDq" type="search" placeholder="Nom, école, ville, classe ou identifiant" value="' + esc(disc.q) + '" oninput="mkDiscGo(this.value)" autocomplete="off"></div>'
      + '<div class="mk-gt" id="mkDt">' + esc(disc.title) + '</div><div id="mkDl">' + (disc.rows || (disc.loaded ? '<div class="mk-empty"><i>🔎</i><b>Aucun enseignant trouvé</b>Essaie un autre nom, une école ou une ville.</div>' : '<div class="mg-empty">Chargement…</div>')) + '</div>';
  }
  window.mkDiscGo = function(v, now){
    disc.q = String(v || ''); clearTimeout(disc.t);
    disc.t = setTimeout(function(){
      var q = disc.q;
      soc('discover', { q:q.trim() }).then(function(j){
        if(q !== disc.q || !(j && j.ok)) return;
        disc.at = Date.now(); disc.loaded = true; disc.title = j.title || '';
        disc.rows = (j.people || []).map(discRow).join('');
        var l = document.getElementById('mkDl'), t = document.getElementById('mkDt');
        if(l) l.innerHTML = disc.rows || '<div class="mk-empty"><i>🔎</i><b>Aucun enseignant trouvé</b>Essaie un autre nom, une école ou une ville.</div>';
        if(t) t.textContent = disc.title;
        var b = document.getElementById('mkInbox'); if(b) b.__h = null;
      }).catch(function(){});
    }, now ? 0 : 350);
  };
  /* --- Réglages qui suivent le compte (notifications masquées, discussions vidées, groupes en silence) --- */
  var syncQ = {}, syncT = null, syncAt = 0;
  function syncPush(k, v){
    syncQ[k] = v; clearTimeout(syncT);
    syncT = setTimeout(function(){
      var all = syncQ; syncQ = {}; var keys = Object.keys(all);
      (function next(){ var part = {}; keys.splice(0, 250).forEach(function(x){ part[x] = all[x]; });
        if(!Object.keys(part).length) return;
        soc('state-set', { items:part }).then(function(){ next(); }).catch(function(){ for(var x in part) if(!(x in syncQ)) syncQ[x] = part[x]; });
      })();
    }, 800);
  }
  function syncPull(){
    if(Date.now() - syncAt < 60000 || !session()) return; syncAt = Date.now();
    soc('state-get').then(function(j){
      if(!(j && j.ok)) return;
      var it = j.items || {}, changed = false, mine = hidList(), hs = {}; mine.forEach(function(k){ hs[k] = 1; });
      var addH = [];
      Object.keys(it).forEach(function(k){
        if(k.indexOf('hid:') === 0){ var key = k.slice(4); if(!hs[key]) addH.push(key); }
        else if(k.indexOf('clr:') === 0){ var room = k.slice(4), v = Number(it[k]) || 0; if(v > getClr(room)){ try{ localStorage.setItem(clrKey(room), String(v)); changed = true; }catch(e){} } }
        else if(k.indexOf('sil:') === 0){ var rm = k.slice(4); try{ var sk = silentKey(rm); if((localStorage.getItem(sk) === '1') !== (it[k] === '1')){ if(it[k] === '1') localStorage.setItem(sk, '1'); else localStorage.removeItem(sk); changed = true; } }catch(e){} }
      });
      if(addH.length){ try{ localStorage.setItem(hidKey(), JSON.stringify(mine.concat(addH).slice(-600))); changed = true; }catch(e){} }
      /* ce que cet appareil a déjà et que le serveur ne connaît pas encore : envoyé une fois */
      mine.forEach(function(k){ if(!('hid:' + k in it)) syncPush('hid:' + k, '1'); });
      ['group', 'admin'].concat(((sum && sum.dms) || []).map(function(d){ return 'dm:' + d.id; })).forEach(function(r){ var c = getClr(r); if(c && (Number(it['clr:' + r]) || 0) < c) syncPush('clr:' + r, String(c)); });
      ((sum && sum.groups) || []).map(function(g){ return 'g:' + g.id; }).concat(['group']).forEach(function(r){ if(!('sil:' + r in it) && groupSilent(r)) syncPush('sil:' + r, '1'); });
      if(changed){ var b = document.getElementById('mkInbox'), s = session(); if(b && s){ b.__h = null; paint(b, s); } updateBar(); }
    }).catch(function(){});
  }

  /* ===== Messagerie enrichie : modifier, signaler, recherche, messages temporaires, vidéo, @mentions ===== */
  function myUidIn(m){ return /^u:MK/.test(String(m.phone || '')) ? String(m.phone).slice(2) : ''; }
  window.mkEditOpen = function(id){
    var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(!m) return;
    gSheet('Modifier le message', '<textarea class="mg-in" id="mgEd" rows="4" maxlength="2000" style="width:100%;resize:vertical">' + esc(m.text || '') + '</textarea><button type="button" class="mg-btn" onclick="mkEditGo(' + id + ')">Enregistrer</button>' + closeBtn());
    var t = document.getElementById('mgEd'); if(t){ t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  };
  window.mkEditGo = function(id){
    var t = document.getElementById('mgEd'), v = t ? t.value.trim() : ''; if(!v || !cur) return;
    var room = cur.room, m = cur.msgs.filter(function(x){ return x.id === id; })[0];
    if(m && v === m.text){ gClose(); return; }
    api('msg-edit', { room:room, id:id, text:v }).then(function(j){
      if(j && j.ok && j.message){ if(cur && cur.room === room && m){ m.text = j.message.text; m.edited = j.message.edited; renderMsgs(true); } gClose(); }
      else alert((j && j.error) || 'Modification impossible. Vérifie ta connexion.');
    }).catch(function(){ alert('Modification impossible. Vérifie ta connexion.'); });
  };
  /* --- recherche dans la discussion --- */
  var msT = null;
  window.mkMsgSearch = function(){
    if(!cur) return;
    gSheet('Rechercher dans la discussion', '<input class="mg-in" id="mgS" type="search" placeholder="Un mot ou une phrase" autocomplete="off" oninput="mkMsgSearchGo(this.value)"><div class="mg-list" id="mgSR"><div class="mg-empty">Écris au moins 2 lettres.</div></div>' + closeBtn());
    var q = document.getElementById('mgS'); if(q) q.focus();
  };
  function snippet(t, q){
    t = String(t || '').replace(/\s+/g, ' '); var i = t.toLowerCase().indexOf(q.toLowerCase());
    if(i < 0) return t.slice(0, 90);
    var a = Math.max(0, i - 25); return (a ? '…' : '') + t.slice(a, a + 100) + (a + 100 < t.length ? '…' : '');
  }
  window.mkMsgSearchGo = function(v){
    clearTimeout(msT); v = String(v || '').trim();
    var box = document.getElementById('mgSR'); if(!box) return;
    if(v.length < 2){ box.innerHTML = '<div class="mg-empty">Écris au moins 2 lettres.</div>'; return; }
    msT = setTimeout(function(){
      if(!cur) return; var room = cur.room;
      api('msg-search', { room:room, q:v }).then(function(j){
        var b = document.getElementById('mgSR'); if(!b || !cur || cur.room !== room) return;
        var l = (j && j.ok && j.results) || [];
        b.innerHTML = l.length ? l.map(function(m){
          return '<button type="button" class="mg-it" onclick="mkSearchJump(' + m.id + ')"><span><b>' + esc(m.role === 'admin' ? 'Administrateur' : m.name) + ' · ' + esc(dayLabel(m.ts)) + ' ' + esc(hm(m.ts)) + '</b><small style="display:block;color:#5B6B82;font-weight:400">' + esc(snippet(m.kind === 'file' ? '📄 ' + m.text : m.text, v)) + '</small></span></button>';
        }).join('') : '<div class="mg-empty">Aucun message trouvé.</div>';
      }).catch(function(){ var b = document.getElementById('mgSR'); if(b) b.innerHTML = '<div class="mg-empty">Recherche impossible. Vérifie ta connexion.</div>'; });
    }, 300);
  };
  window.mkSearchJump = function(id){
    gClose(); if(!cur) return; var room = cur.room;
    if(document.querySelector('#mcMsgs [data-id="' + id + '"]')){ jumpTo(id); return; }
    api('list', { room:room, after:Math.max(0, id - 1) }).then(function(j){
      if(!(j && j.ok) || !cur || cur.room !== room) return;
      var c = getClr(room); cur.msgs = (j.messages || []).filter(function(m){ return !(m.id <= c); }); cur.stick = false; renderMsgs(true);
      setTimeout(function(){ jumpTo(id); }, 60);
    });
  };
  /* --- messages temporaires --- */
  var TTLS = [[0, 'Désactivés'], [3600, '1 heure'], [86400, '24 heures'], [604800, '7 jours']];
  function ttlKey(room){ var s = session(); return 'mkTtl:' + (s ? s.phone : '') + ':' + room; }
  function ttlOf(room){ try{ return Number(localStorage.getItem(ttlKey(room))) || 0; }catch(e){ return 0; } }
  function ttlLabel(v){ for(var i = 0; i < TTLS.length; i++) if(TTLS[i][0] === v) return TTLS[i][1]; return ''; }
  function ttlBar(){
    var old = document.getElementById('mcTtl'); if(old) old.remove();
    if(!cur) return; var v = ttlOf(cur.room), fo = document.getElementById('mcForm'); if(!v || !fo) return;
    var d = document.createElement('div'); d.id = 'mcTtl'; d.className = 'mc-ttl';
    d.innerHTML = '<span>⏱ Messages temporaires : ' + esc(ttlLabel(v)) + '</span><button type="button" onclick="mkTtlOpen()">Changer</button>';
    fo.parentNode.insertBefore(d, fo);
  }
  window.mkTtlOpen = function(){
    if(!cur) return; var v = ttlOf(cur.room);
    gSheet('Messages temporaires', '<p class="mg-p">Les messages que tu envoies ensuite disparaissent pour tout le monde après le délai choisi.</p>' + TTLS.map(function(t){ return gItem(t[0] === v ? '✅' : '⏱', t[1], '', 'mkTtlSet(' + t[0] + ')'); }).join('') + closeBtn());
  };
  window.mkTtlSet = function(v){ if(!cur) return; try{ if(v) localStorage.setItem(ttlKey(cur.room), String(v)); else localStorage.removeItem(ttlKey(cur.room)); }catch(e){} gClose(); ttlBar(); };
  /* --- @mentions (groupes) --- */
  function mentionNames(){
    var set = {}, me = (sum && sum.me) || '';
    if(cur){ (cur.msgs || []).forEach(function(m){ if(m.role === 'user' && m.name && m.name !== me) set[m.name] = 1; }); (cur.mNames || []).forEach(function(n){ if(n !== me) set[n] = 1; }); }
    return Object.keys(set);
  }
  function mentionLoad(){
    if(!cur || cur.mLoaded || !isGrp(cur.room)) return; cur.mLoaded = true; var room = cur.room;
    api('g-members', { gid:gKey(room) }).then(function(j){ if(cur && cur.room === room && j && j.ok) cur.mNames = (j.members || []).filter(function(m){ return !m.me; }).map(function(m){ return m.name; }); }).catch(function(){});
  }
  function mentionCheck(){
    var ta = document.getElementById('mcTa'), bar = document.getElementById('mcMen'); if(!ta || !cur || !isGrp(cur.room)) return;
    var upto = ta.value.slice(0, ta.selectionStart || ta.value.length), m = /(^|\s)@([^\s@]*)$/.exec(upto);
    if(!m){ if(bar) bar.remove(); return; }
    mentionLoad();
    var q = m[2].toLowerCase(), l = mentionNames().filter(function(n){ return n.toLowerCase().indexOf(q) >= 0 || !q; }).slice(0, 6);
    if(!l.length){ if(bar) bar.remove(); return; }
    if(!bar){ bar = document.createElement('div'); bar.id = 'mcMen'; bar.className = 'mc-men'; var fo = document.getElementById('mcForm'); fo.parentNode.insertBefore(bar, fo); }
    bar.innerHTML = l.map(function(n){ return '<button type="button" data-mn="' + esc(n) + '">@' + esc(n) + '</button>'; }).join('');
    Array.prototype.forEach.call(bar.querySelectorAll('button'), function(b){ b.onmousedown = function(e){ e.preventDefault(); }; b.onclick = function(){ mentionPick(b.getAttribute('data-mn')); }; });
  }
  function mentionPick(name){
    var ta = document.getElementById('mcTa'); if(!ta) return;
    var pos = ta.selectionStart || ta.value.length, before = ta.value.slice(0, pos).replace(/@[^\s@]*$/, '@' + name + ' '), after = ta.value.slice(pos);
    ta.value = before + after; ta.focus(); ta.setSelectionRange(before.length, before.length); ta.dispatchEvent(new Event('input'));
    var bar = document.getElementById('mcMen'); if(bar) bar.remove();
  }
  function mentionsMe(m){ var me = sum && sum.me; return !!(me && m.text && m.role === 'user' && String(m.text).indexOf('@' + me) >= 0); }


  /* ===== Styles : profils publics, découverte, vidéo, @mentions, messages temporaires ===== */
  (function(){
    var st = document.createElement('style'); st.id = 'mkSocialCss';
    st.textContent = [
      '#mkGopt .pf{text-align:center;padding:0 0 6px}',
      '#mkGopt .pf-cv{display:block;width:100%;height:110px;object-fit:cover;border-radius:16px;background:linear-gradient(135deg,#34A8FF,#0646B8)}',
      '#mkGopt .pf-av{width:84px;height:84px;margin:-42px auto 8px;border-radius:50%;border:4px solid #fff;background:#0A6CF0;color:#fff;display:flex;align-items:center;justify-content:center;font:800 29.5px Inter,sans-serif;overflow:hidden;position:relative}',
      '#mkGopt .pf-av img{width:100%;height:100%;object-fit:cover}',
      '#mkGopt .pf h4{margin:0;font:800 17.5px Inter,sans-serif;color:#0E1B33}',
      '#mkGopt .pf-s{font:600 12.5px Inter,sans-serif;color:#5B6B82;margin-top:3px}',
      '#mkGopt .pf-on{color:#1E9E57}',
      '#mkGopt .pf-l{display:flex;gap:10px;align-items:center;justify-content:center;font:500 13px Inter,sans-serif;color:#0E1B33;margin-top:8px}',
      '#mkGopt .pf-bio{margin:12px 6px 0;font:400 13.5px/1.45 Inter,sans-serif;color:#25324A;white-space:pre-wrap;text-align:left;background:#F5F8FC;border-radius:14px;padding:12px 14px}',
      '#mkGopt .pf-gl{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0 0}',
      '#mkGopt .pf-gl img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:zoom-in}',
      '#mkGopt .mg-danger{color:#D93025}',
      '#mkChat .mc-vid{display:block;max-width:100%;width:260px;max-height:340px;border-radius:12px;background:#000}',
      '#mkChat .mc-mn{color:#0A6CF0;font-weight:700}',
      '#mkChat .mc-r.me .mc-mn{color:#fff;text-decoration:underline}',
      '#mkChat .mc-b.mc-mention{box-shadow:0 0 0 2px #F5B400}',
      '#mkChat .mc-ttl{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 14px;background:#FFF6DB;color:#7A5800;font:600 11.5px Inter,sans-serif}',
      '#mkChat .mc-ttl button{border:none;background:none;color:#0A6CF0;font:700 11.5px Inter,sans-serif;cursor:pointer}',
      '#mkChat .mc-men{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;background:#fff;border-top:1px solid #E4E8EF}',
      '#mkChat .mc-men button{flex:none;border:none;border-radius:999px;background:#E7F0FF;color:#0A6CF0;font:700 12px Inter,sans-serif;padding:7px 12px;cursor:pointer}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  function isJoined(){ return !!(sum && sum.joined); }
  function groupRow(){
    if(isJoined()) return rowHtml({ name:gMeta('group').title, img:gMeta('group').photo ? '/api/chat-media?id=' + encodeURIComponent(gMeta('group').photo) : '', ic:'👥', prev:rp('group', 'Tous les enseignants — dis bonjour !'), when:rwS('group'), stamp:true, tk:roomTick('group'), unread:ru('group'), badge:ru('group'), act:'mkOpenRoom(\'group\')' });
    return '<div class="mk-conv mk-grp" data-q="groupe mr kinvos"><button type="button" class="mk-row" onclick="mkJoin()"><span class="mk-av"><span class="mk-ph">👥</span></span><span class="mk-tx"><div class="mk-nm">Groupe Mr KINVOS</div><div class="mk-pv">' + (sum && sum.members ? sum.members + ' membre' + (sum.members > 1 ? 's' : '') + ' · ' : '') + 'Les enseignants de l\u2019application</div></span></button><button type="button" class="mk-join" id="mkJoinBtn" onclick="mkJoin()">Rejoindre</button></div>';
  }
  window.mkJoin = function(){
    var b = document.getElementById('mkJoinBtn'); if(b){ b.disabled = true; b.textContent = '…'; }
    api('join').then(function(j){
      if(j && j.ok){ if(!sum) sum = { rooms:{} }; sum.joined = true; sum.members = (sum.members || 0) + 1; mkOpenRoom('group'); refreshSummary(); }
      else { if(b){ b.disabled = false; b.textContent = 'Rejoindre'; } alert((j && j.error) || 'Impossible de rejoindre le groupe. Vérifie ta connexion.'); }
    }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Rejoindre'; } alert('Impossible de rejoindre le groupe. Vérifie ta connexion.'); });
  };
  function adminRow(){ return rowHtml({ name:'Administrateur', ic:'🛟', online:presOn(liveAgo(sum && sum.adminAgo, sum && sum.at)), prev:rp('admin', 'Écris à l\u2019administrateur'), when:rwS('admin'), stamp:true, tk:roomTick('admin'), unread:ru('admin'), badge:ru('admin'), key:'admin', act:'mkOpenRoom(\'admin\')' }); }
  function item(ic, label, act){ return '<button type="button" class="mk-it" data-q="' + esc(label.toLowerCase()) + '" onclick="' + act + '"><i>' + ic + '</i>' + esc(label) + '</button>'; }
  function avatarRaw(s){
    var a = s && s.avatar;
    if(!a){ try{ if(window.fpbProf && s && window.fpbProf.phone === s.phone && window.fpbProf.avatar) a = window.fpbProf.avatar; }catch(e){} }
    if(!a){ try{ a = s && s.phone ? (localStorage.getItem('mk_av_' + s.phone) || '') : ''; }catch(e){} }
    return a || '';
  }
  function coverRaw(s){
    var c = '', ph = s && s.phone; if(!ph) return '';
    try{
      if(window.fpbProf && window.fpbProf.phone === ph){
        c = window.fpbProf.cover || '';
        try{ if(c) localStorage.setItem('mk_cv_' + ph, c); else localStorage.removeItem('mk_cv_' + ph); }catch(e){}
        return c;
      }
    }catch(e){}
    try{ c = localStorage.getItem('mk_cv_' + ph) || ''; }catch(e){}
    return c;
  }
  function coverSrc(s){
    var c = coverRaw(s); if(!c) return '';
    try{ return typeof fpbProfImg === 'function' ? fpbProfImg(c) : c; }catch(e){ return c; }
  }
  function avatarSrc(s){
    var a = avatarRaw(s); if(!a) return '';
    try{ return typeof fpbProfImg === 'function' ? fpbProfImg(a) : a; }catch(e){ return a; }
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
    var hasAv = !!avatarRaw(s), l1 = [pi('fonction'), pi('classe')].filter(Boolean).join(' · '), l2 = pi('ecole'), l3 = pi('ville');
    var CAMI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>';
    var cv = coverSrc(s);
    var h = '<div class="mk-pw"><button type="button" class="mk-pcard" onclick="mkProfile()">'
      + '<span class="mk-pcov' + (cv ? ' has' : '') + '"' + (cv ? ' style="background-image:url(\'' + esc(cv) + '\')"' : '') + '>' + (cv ? '' : '<em>📷 Ajouter une couverture</em>') + '</span>'
      + '<span class="mk-pav"><span class="mk-pph">' + myAvatar(s) + '</span><span class="mk-pcam" aria-hidden="true">' + CAMI + '</span></span>'
      + '<span class="mk-tx"><div class="mk-pnm">' + esc(name) + '</div>'
      + (l1 ? '<div class="mk-psub">' + esc(l1) + '</div>' : '')
      + (l2 ? '<div class="mk-psub mk-psc">🏫 ' + esc(l2) + '</div>' : '')
      + (l3 ? '<div class="mk-psub">📍 ' + esc(l3) + '</div>' : '')
      + (!l1 && !l2 && !l3 ? '<div class="mk-psub">Complète ton profil pour retrouver tes infos ici</div>' : '')
      + '<div class="mk-plk">' + (hasAv ? 'Voir mon profil ›' : '📷 Ajouter ma photo ›') + '</div></span></button>'
      + '<button type="button" class="mk-lo" aria-label="Se déconnecter" onclick="mkLogout()">🚪 Se déconnecter</button></div>';
    h += '<div class="mk-gt">Paramètres</div><div class="mk-card">'
      + itemAr('⚙️', 'Paramètres du compte', "mkProfile('edit')")
      + (isOwner() ? itemAr('🛠️', 'Espace administrateur', 'mkAdmin()') + itemAr('👥', 'Gestion des utilisateurs', 'mkUsers()') : '')
      + (isOwner() ? '' : itemAr('🗑️', 'Supprimer mon compte', 'mkDeleteAccount()', 'mk-out')) + '</div>'
      + '<hr><div class="mk-gt" style="font-size:14.5px;color:#050505;font-weight:700">Ce que Mr KINVOS fait pour toi</div>';
    var g = []; try{ g = fpbHelpGroups(); }catch(e){}
    /* Lignes retirées du menu ☰ (elles restent disponibles en écrivant à Mr KINVOS) ; on garde les numéros d'origine pour mkTask */
    var MENU_HIDE = ['Mes achats', 'Me connecter', 'Modifier mon profil', 'Code d\'accès oublié', 'Mes rappels du mois', 'Historique des fiches', 'Créer un compte', 'Mon abonnement', 'Mes accès restants', 'Payer (compte, achats)'];
    /* Fiches prêtes, Résumés et Ressources ont chacun leur propre espace (ils ne passent plus par la discussion avec Mr KINVOS) */
    var OWN = { 'Fiches prêtes':'ready', 'Résumés':'resumes', 'Ressources':'resources' };
    var readyShown = false;
    g.forEach(function(x, gi){ x.items.forEach(function(it){ if(it[1] === 'Fiches prêtes') readyShown = true; }); });
    g.forEach(function(x, gi){
      var rows = x.items.map(function(it, ii){
        if(MENU_HIDE.indexOf(it[1]) >= 0) return '';
        if(OWN[it[1]]) return itemAr(it[0], it[1], "mkGo('" + OWN[it[1]] + "')");
        if(/^(Mes t[ée]l[ée]chargements|Historique des t[ée]l[ée]chargements)$/.test(it[1])) return itemAr(it[0], 'Historique des téléchargements', 'mkDlHistory()');
        return itemAr(it[0], it[1], 'mkTask(' + gi + ',' + ii + ')');
      }).join('');
      if(x.t === 'Documents à télécharger' && !readyShown){ try{ if(fichePreteVisible()) rows += itemAr('📦', 'Fiches prêtes', "mkGo('ready')"); }catch(e){} }
      if(rows) h += '<div class="mk-gt">' + esc(x.t) + '</div><div class="mk-card">' + rows + '</div>';
    });
    return h + '<div class="mk-pad"></div>';
  }
  window.mkAccountTask = function(label){
    var g = []; try{ g = fpbHelpGroups(); }catch(e){}
    for(var i = 0; i < g.length; i++) for(var j = 0; j < g[i].items.length; j++) if(g[i].items[j][1] === label){ try{ window.mkProfClose(); }catch(e){} mkTask(i, j); return; }
  };
  window.mkLogout = function(){ try{ doLogout(); }catch(e){} };
  /* ===== Supprimer mon compte (13/12/2026) : définitif, avec mot de passe et mot de confirmation ===== */
  window.mkDeleteAccount = function(){
    var s = session() || {};
    gSheet('Supprimer mon compte',
      '<p class="mg-p">Cette action est <b>définitive</b>. Ton compte, ton profil, tes photos, tes contacts et tes groupes seront effacés. Tes anciens messages seront vidés. Ton accès payé ne sera pas remboursé.</p>'
      + '<input class="mg-in" id="mgDe" type="email" placeholder="Ton email" autocomplete="email" value="' + esc(s.email || '') + '">'
      + '<input class="mg-in" id="mgDp" type="password" placeholder="Ton mot de passe" autocomplete="current-password">'
      + '<input class="mg-in" id="mgDc" type="text" placeholder="Écris SUPPRIMER pour confirmer" autocomplete="off" autocapitalize="characters">'
      + '<p class="mg-p" id="mgDm" style="color:#D93025;margin:0"></p>'
      + '<button type="button" class="mg-btn" id="mgDgo" onclick="mkDeleteGo()">Supprimer définitivement</button>'
      + '<button type="button" class="mg-back" onclick="mkGClose()">Annuler</button>');
  };
  window.mkDeleteGo = function(){
    var g = function(i){ var e = document.getElementById(i); return e ? e.value : ''; }, m = document.getElementById('mgDm'), b = document.getElementById('mgDgo');
    var email = g('mgDe').trim(), pw = g('mgDp'), cf = g('mgDc').trim();
    if(!email || !pw){ if(m) m.textContent = 'Écris ton email et ton mot de passe.'; return; }
    if(cf.toUpperCase() !== 'SUPPRIMER'){ if(m) m.textContent = 'Écris le mot SUPPRIMER pour confirmer.'; return; }
    if(b){ b.disabled = true; b.textContent = 'Suppression…'; } if(m) m.textContent = '';
    fetch('/api/mk-account', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ action:'delete', email:email, password:pw, confirm:'SUPPRIMER' }) })
      .then(function(r){ return r.json().catch(function(){ return null; }); })
      .then(function(j){
        if(j && j.ok){
          var ph = (session() || {}).phone || '';
          try{ clearSession(); }catch(e){}
          try{ if(ph){ Object.keys(localStorage).forEach(function(k){ if(k.indexOf(ph) >= 0) localStorage.removeItem(k); }); } }catch(e){}
          alert('Ton compte a été supprimé.');
          location.reload();
        } else {
          if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; }
          if(m) m.textContent = (j && j.error) || 'Suppression impossible pour le moment. Réessaie.';
        }
      }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; } if(m) m.textContent = 'Pas de réseau. Réessaie quand la connexion revient.'; });
  };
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
  var selOn = false, sel = {};
  function canDel(c){ return !!(c.id || !c.empty); }
  function selList(){ return convList().map(convInfo).filter(function(c){ return canDel(c) && sel[c.id]; }); }
  function selBar(){
    if(!convList().map(convInfo).some(canDel)){ selOn = false; return ''; }
    if(!selOn) return '';
    var n = selList().length;
    return '<div class="mk-selbar"><b>' + n + ' sélectionnée' + (n > 1 ? 's' : '') + '</b><button type="button" onclick="mkSelAll()">Tout</button><button type="button" onclick="mkSelMode(false)">Annuler</button><button type="button" class="del" onclick="mkSelDelete()"' + (n ? '' : ' disabled') + '>Supprimer</button></div>';
  }
  window.mkSelMode = function(on){ selOn = on; sel = {}; mkTab('chat'); };
  window.mkSelToggle = function(id){ sel[id] = !sel[id]; mkTab('chat'); };
  window.mkSelAll = function(){
    var l = convList().map(convInfo).filter(canDel), all = l.every(function(c){ return sel[c.id]; });
    sel = {}; if(!all) l.forEach(function(c){ sel[c.id] = true; }); mkTab('chat');
  };
  window.mkSelDelete = function(){
    var l = selList(); if(!l.length) return;
    try{ if(fpbHelpBusy){ alert('Attends la fin de la réponse de Mr KINVOS.'); return; } }catch(e){}
    if(!confirm('Supprimer ' + l.length + ' discussion' + (l.length > 1 ? 's' : '') + ' ? Cette action est définitive.')) return;
    l.forEach(function(c){ delConv(c.id); });
    selOn = false; sel = {}; mkTab('chat');
  };
  function convRow(c){
    var id = "'" + c.id + "'";
    if(selOn) return '<div class="mk-conv' + (sel[c.id] ? ' sel' : '') + '" data-q="' + esc((c.title + ' ' + c.all).toLowerCase()) + '"><button type="button" class="mk-row" aria-pressed="' + !!sel[c.id] + '"' + (canDel(c) ? ' onclick="mkSelToggle(' + id + ')"' : ' disabled') + '>' + (canDel(c) ? '<span class="mk-ck">' + (sel[c.id] ? '✓' : '') + '</span>' : '') + '<span class="mk-av"><img src="' + MK_AVA + '" alt=""></span><span class="mk-tx"><div class="mk-nm">' + esc(c.title) + '</div></span></button></div>';
    return '<div class="mk-conv" data-q="' + esc((c.title + ' ' + c.all).toLowerCase()) + '">'
      + '<button type="button" class="mk-row" onclick="mkConvOpen(' + id + ')"' + (canDel(c) ? ' data-lp="c:' + c.id + '"' : '') + '><span class="mk-av"><img src="' + MK_AVA + '" alt=""></span><span class="mk-tx"><div class="mk-nm">' + (c.pin ? '📌 ' : '') + esc(c.title) + '</div><div class="mk-pv">' + esc(c.prev) + (c.t ? ' · ' + esc(when(c.t)) : '') + '</div></span></button>'
      + '<button type="button" class="mk-act' + (c.pin ? ' on' : '') + '" onclick="mkConvPin(' + id + ')" aria-label="' + (c.pin ? 'Désépingler' : 'Épingler') + '">📌</button>'
      + '<button type="button" class="mk-act" onclick="mkConvRename(' + id + ')" aria-label="Renommer">✏️</button>'
      + ((c.id || !c.empty) ? '<button type="button" class="mk-act" onclick="mkConvDelete(' + id + ')" aria-label="Supprimer cette discussion">🗑</button>' : '') + '</div>';
  }
  function convRows(){
    var all = convList().map(convInfo).sort(function(a, b){ return (b.pin - a.pin) || (b.t - a.t); });
    var pins = all.filter(function(c){ return c.pin; }), rest = all.filter(function(c){ return !c.pin; });
    var h = selBar();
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
  var MAX_CONV = 10; /* nombre maximum de discussions avec Mr KINVOS par compte */
  window.mkConvNew = function(){
    if(!session()){ try{ fpbHelpNew(); }catch(e){} return; }
    var l = convList(), free = l.map(convInfo).filter(function(c){ return c.empty; })[0];
    if(!free && l.length >= MAX_CONV){ alert('Tu peux avoir ' + MAX_CONV + ' discussions au maximum avec Mr KINVOS.\nSupprime-en une avec le bouton 🗑 pour en ouvrir une nouvelle.'); return; }
    var id = free ? free.id : 'c' + Date.now().toString(36);
    if(!free){ l.push({ id:id, t:Date.now() }); convSave(l); }
    mkConvOpen(id);
  };
  function convEdit(id, fn){
    var q = ''; try{ q = (document.getElementById('mkQ') || {}).value || ''; }catch(e){}
    var l = convList(); l.forEach(function(c){ if(c.id === id) fn(c); }); convSave(l); mkTab('chat');
    if(q){ try{ document.getElementById('mkQ').value = q; mkFilter(q); }catch(e){} }
  }
  window.mkConvDelete = function(id){
    var c = convList().filter(function(x){ return x.id === id; })[0]; if(!c) return;
    var logged = false; try{ logged = !!fpbSyncCreds(); }catch(e){}
    var msg = id ? 'Supprimer la discussion « ' + convInfo(c).title + ' » ? Cette action est définitive.'
      : 'Supprimer la discussion « ' + convInfo(c).title + ' » ? Tous ses messages seront effacés' + (logged ? ' (aussi sur tes autres téléphones)' : '') + '. Cette action est définitive.';
    if(!confirm(msg)) return;
    try{ if(fpbHelpBusy){ alert('Attends la fin de la réponse de Mr KINVOS.'); return; } }catch(e){}
    delConv(id);
    mkTab('chat');
  };
  function delConv(id){
    if(id){
      if(curId() === id) lsSet('mkCur:' + baseKey(), '');
      try{ localStorage.removeItem(baseKey() + '__' + id); }catch(e){}
      convSave(convList().filter(function(x){ return x.id !== id; }));
    } else {
      /* discussion d'origine (liée au compte) : on efface ses messages, elle réapparaît vide et sert de nouvelle discussion */
      try{
        if(curId() !== '') lsSet('mkCur:' + baseKey(), '');
        try{ if(window.MKT) MKT.quit(); }catch(e){}
        fpbHelpLoad();
        fpbHelpHist = []; fpbHelpQSet([]); fpbHelpQImg = {}; try{ fpbHelpNetPaint(); }catch(e){}
        var ph = fpbHelpPh();
        if(ph){ var t = Date.now(); fpbHelpClearedSet(t); localStorage.setItem('fpb_help_pclear_' + ph, String(t)); }
        fpbHelpSave();
        try{ fpbHelpSyncSchedule(300); }catch(e){}
      }catch(e){ console.error(e); }
    }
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

  /* ===== Historique des notifications : messages reçus (groupe, administrateur, discussions privées) ===== */
  var feed = null;
  function feedKey(it){ return dkey(it.ev ? 'e:' + it.kind + ':' + it.ts : 'n:' + it.room + ':' + it.id); }
  function feedRows(){
    var seenEv = Number(lsGet('mkEvSeen:' + ((session() || {}).phone || ''), 0));
    var hid = {}; hidList().forEach(function(k){ hid[k] = 1; });
    var annHtml = anns.filter(function(a){ return !hid[dkey('a:' + a.id)]; }).map(function(a){ return rowHtml({ key:'a:' + a.id, name:a.title || 'Message de Mr KINVOS', ic:'⭐', prev:a.text.replace(/\s+/g, ' ').slice(0, 120), when:stamp(a.ts), stamp:true, unread:false, act:'mkAnnShow(\'' + String(a.id).replace(/[^a-z0-9]/gi, '') + '\')' }); }).join('');
    return annHtml + (feed || []).filter(function(it){ return !hid[feedKey(it)]; }).map(function(it){
      if(it.ev){
        var act = it.kind === 'contact' ? (/^MK-[A-Z0-9]+$/.test(it.uid) ? 'mkOpenRoom(\'dm:' + it.uid + '\')' : '')
          : it.kind === 'newgroup' ? 'mkGFind()' : it.kind === 'status' ? 'mkTab(\'chat\')'
          : (/^g:\d+$/.test(it.room) ? 'mkOpenRoom(\'' + it.room + '\')' : '');
        return rowHtml({ key:feedKey(it), name:it.name, av:(it.kind === 'contact' || it.kind === 'status') ? it.uid : '', ic:(it.kind === 'group' || it.kind === 'newgroup') ? '👥' : '👤', prev:it.text, when:stamp(it.ts), stamp:true, unread:it.ts > seenEv, act:act });
      }
      if(!/^(group|g:\d+|admin|dm:[A-Za-z0-9-]{3,24})$/.test(it.room)) return '';
      var un = it.id > getSeen(it.room) && !(isGrp(it.room) && groupSilent(it.room));
      var ic = isGrp(it.room) ? '👥' : (it.admin ? '🛟' : esc(String(it.name || '?').charAt(0).toUpperCase()));
      return rowHtml({ key:feedKey(it), name:(isGrp(it.room) ? gMeta(it.room).title + ' · ' : '') + it.name, ic:ic, prev:String(it.text || '').replace(/\s+/g, ' ').slice(0, 120), when:stamp(it.ts), stamp:true, unread:un, act:'mkOpenRoom(\'' + it.room + '\')' });
    }).join('');
  }
  function loadFeed(){
    if(!session()) return;
    api('notifs', {}).then(function(j){
      if(!j || !j.ok) return; feed = j.items || [];
      var box = document.getElementById('mkInbox'), s = session();
      if(box && s && tab === 'notif' && !(document.getElementById('mkQ') || {}).value){
        paint(box, s);
        if(feed.length) lsSet('mkEvSeen:' + s.phone, feed[0].ts);
      }
    }).catch(function(){});
  }
  window.mkLoadFeed = loadFeed;
  var anns = [], annAt = 0;
  function annShow(a){
    var old = document.getElementById('mkAnn'); if(old) old.remove();
    var o = document.createElement('div'); o.id = 'mkAnn';
    o.style.cssText = 'position:fixed;inset:0;z-index:99000;background:rgba(6,20,45,.55);display:flex;align-items:center;justify-content:center;padding:22px';
    var link = /^(https?:\/\/|\/)/.test(a.url || '') ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener" style="display:block;text-align:center;margin:0 0 8px;color:#0A6CF0;font-weight:700">Ouvrir le lien</a>' : '';
    o.innerHTML = '<div role="dialog" aria-modal="true" style="width:100%;max-width:360px;max-height:80vh;overflow:auto;background:#fff;color:#0E1B33;border-radius:22px;padding:22px;font:400 14px/1.5 Inter,sans-serif;text-align:center">'
      + '<img src="' + MK_LOGO + '" alt="" style="width:84px;height:84px"><h3 style="margin:8px 0;font:800 16.5px Poppins,Inter,sans-serif">' + esc(a.title || 'Message de Mr KINVOS') + '</h3>'
      + '<p style="white-space:pre-wrap;margin:0 0 16px">' + esc(a.text) + '</p>' + link
      + '<button type="button" style="width:100%;border:0;border-radius:14px;padding:13px;background:#0A6CF0;color:#fff;font:700 14px Inter,sans-serif">J’ai compris</button></div>';
    o.querySelector('button').onclick = function(){ o.remove(); };
    document.body.appendChild(o);
  }
  window.mkAnnShow = function(id){ anns.forEach(function(a){ if(a.id === id) annShow(a); }); };
  function annCheck(){
    var s = session(); if(!s || document.hidden || Date.now() - annAt < 300000 || document.getElementById('splash')) return;
    annAt = Date.now();
    api('annonces', {}).then(function(j){
      if(!j || !j.ok) return; anns = j.items || [];
      var k = 'mkAnn:' + s.phone, a = anns[0];
      if(a && a.ts > Number(lsGet(k, 0))){ lsSet(k, a.ts); annShow(a); }
    }).catch(function(){ annAt = 0; });
  }
  setInterval(annCheck, 5000);

  var teamSub = 'disc';
  function teamTabs(){
    var n = { disc: ru('admin') + dmUnread(), grp: ru('group') + gUnread(), find: 0 };
    return '<div class="mk-sub" role="tablist">' + [['disc','Discussions'], ['grp','Groupes']].map(function(t){
      return '<button type="button" role="tab" aria-selected="' + (teamSub === t[0]) + '" class="' + (teamSub === t[0] ? 'on' : '') + '" onclick="mkTeamSub(\'' + t[0] + '\')">' + t[1] + (n[t[0]] ? '<em>' + (n[t[0]] > 9 ? '9+' : n[t[0]]) + '</em>' : '') + '</button>';
    }).join('') + '</div>';
  }
  /* Menu « ⋯ » en haut de l'onglet Team : toutes les actions (créer un groupe, trouver, ajouter, sélectionner) */
  window.mkTeamMenu = function(){
    var own = (sum && sum.owner) || isOwner(), it = '';
    if(teamSub === 'grp'){
      if(own) it += gItem('➕', 'Nouveau groupe', 'Créer un groupe de discussion', 'mkGClose();mkGCreate()');
      it += gItem('🔎', 'Trouver un groupe', 'Groupes publics ou lien d’invitation', 'mkGClose();mkGFind()');
      it += gItem('👤', 'Ajouter un enseignant', 'Par identifiant ou par nom', 'mkGClose();mkFindTeacher()');
    } else {
      it += gItem('👤', 'Ajouter un enseignant', 'Par identifiant ou par nom', 'mkGClose();mkFindTeacher()');
      it += gItem('🔎', 'Découvrir des enseignants', 'Par nom, école, ville ou classe', 'mkGClose();mkTeamSub(\'find\')');
      if(own) it += gItem('➕', 'Nouveau groupe', 'Créer un groupe de discussion', 'mkGClose();mkGCreate()');
      it += gItem('🔎', 'Trouver un groupe', 'Groupes publics ou lien d’invitation', 'mkGClose();mkGFind()');
    }
    gSheet('Team', it + '<button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
  };
  window.mkTeamSub = function(k){ teamSub = k; var b = document.getElementById('mkInbox'), s = session(); if(b && s) paint(b, s); if(k === 'find' && !disc.loaded) window.mkDiscGo(disc.q, true); };
  window.mkSearchMore = function(){
    var v = ((document.getElementById('mkQ') || {}).value || '').trim();
    if(teamSub === 'disc'){ window.mkFindTeacher(); var q = document.getElementById('mgQ'); if(q){ q.value = v; window.mkFindGo(v); } }
    else { window.mkGFind(); var g = document.getElementById('mgQ'); if(g){ g.value = v; window.mkGFindGo(v); } }
  };

  /* ----- Suppression : un ou plusieurs éléments (notifications, discussions privées, groupes) ----- */
  function delKeys(){
    var k = [];
    if(tab === 'notif' && feed){
      var hid = {}; hidList().forEach(function(x){ hid[x] = 1; });
      anns.forEach(function(a){ var q = dkey('a:' + a.id); if(!hid[q]) k.push(q); });
      feed.forEach(function(it){ if(it.ev || /^(group|g:\d+|admin|dm:[A-Za-z0-9-]{3,24})$/.test(it.room)){ var q = feedKey(it); if(!hid[q]) k.push(q); } });
    } else if(tab === 'team' && teamSub === 'disc'){
      k.push('admin'); dmList().forEach(function(d){ k.push(dkey('dm:' + d.id)); });
    } else if(tab === 'team'){
      ((sum && sum.groups) || []).forEach(function(g){ k.push(dkey('g:' + g.id)); });
    }
    return k;
  }
  function delBar(){
    var keys = delKeys(); if(!keys.length){ delOn = false; return ''; }
    if(!delOn) return '';
    var n = keys.filter(function(x){ return delSel[x]; }).length;
    return '<div class="mk-selbar"><b>' + n + ' sélectionné' + (n > 1 ? 's' : '') + '</b><button type="button" onclick="mkDelAll()">Tout</button><button type="button" onclick="mkDelMode(false)">Annuler</button><button type="button" class="del" onclick="mkDelDo()"' + (n ? '' : ' disabled') + '>Supprimer</button></div>';
  }
  function delRepaint(){ var b = document.getElementById('mkInbox'), s = session(); if(b && s) paint(b, s); }
  window.mkDelMode = function(on){ delOn = !!on; delSel = {}; delRepaint(); };
  window.mkDelTog = function(k){ delSel[k] = !delSel[k]; delRepaint(); };
  window.mkDelAll = function(){ var keys = delKeys(), all = keys.every(function(x){ return delSel[x]; }); delSel = {}; if(!all) keys.forEach(function(x){ delSel[x] = true; }); delRepaint(); };
  window.mkDelDo = function(){
    var picked = Object.keys(delSel).filter(function(k){ return delSel[k]; }); if(!picked.length) return;
    var nG = picked.filter(function(k){ return /^g:/.test(k); }).length, nD = picked.filter(function(k){ return /^dm:/.test(k); }).length, nA = picked.indexOf('admin') >= 0 ? 1 : 0;
    var msg = tab === 'notif' ? 'Supprimer ' + picked.length + ' notification' + (picked.length > 1 ? 's' : '') + ' de cette liste ?'
      : nG ? 'Quitter ' + nG + ' groupe' + (nG > 1 ? 's' : '') + ' ? Tu ne verras plus leurs messages ; un admin devra t’ajouter de nouveau pour revenir.'
      : 'Supprimer ' + (nD + nA) + ' discussion' + ((nD + nA) > 1 ? 's' : '') + ' ? Les anciens messages disparaissent de ton téléphone' + (nA ? ' (la discussion avec l’administrateur reste, mais vide)' : '') + '. Les autres personnes ne sont pas affectées.';
    if(!confirm(msg)) return;
    var jobs = [], hide = [];
    picked.forEach(function(k){
      if(/^(n|e|a):/.test(k)){ hide.push(k); return; }
      if(k === 'admin'){ var a = sum && sum.rooms && sum.rooms.admin; if(a && a.latest) setClr('admin', a.latest); return; }
      var m = /^dm:(.+)$/.exec(k);
      if(m){
        var d = ((sum && sum.dms) || []).filter(function(x){ return dkey('dm:' + x.id) === k; })[0], id = d ? d.id : m[1];
        if(d && d.latest) setClr('dm:' + id, d.latest);
        jobs.push(api('contact-remove', { uid:id }).then(function(j){ if(j && j.ok && sum && sum.dms) sum.dms = sum.dms.filter(function(x){ return x.id !== id; }); }));
        return;
      }
      m = /^g:(\d+)$/.exec(k);
      if(m){ var gid = Number(m[1]); jobs.push(api('g-leave', { gid:gid }).then(function(j){ if(j && j.ok && sum && sum.groups) sum.groups = sum.groups.filter(function(g){ return g.id !== gid; }); else if(j && j.error) alert(j.error); })); }
    });
    if(hide.length) hidAdd(hide);
    delOn = false; delSel = {};
    Promise.all(jobs).catch(function(){ alert('Une suppression n’a pas abouti. Vérifie ta connexion.'); }).then(function(){ delRepaint(); refreshSummary(); });
    delRepaint();
  };
  /* ----- Appui long sur une discussion / notification = début de la sélection (plus de bouton « Sélectionner ») ----- */
  (function(){
    var T = null, sx = 0, sy = 0, lpAt = 0;
    function clr(){ if(T){ clearTimeout(T); T = null; } }
    function fire(el){
      var v = el.getAttribute('data-lp') || '', k = v.slice(2); if(!v) return;
      lpAt = Date.now();
      try{ if(navigator.vibrate) navigator.vibrate(18); }catch(e){}
      if(v.charAt(0) === 'c'){ if(selOn) return; selOn = true; sel = {}; sel[k] = true; mkTab('chat'); }
      else { if(delOn) return; delOn = true; delSel = {}; delSel[k] = true; delRepaint(); }
    }
    document.addEventListener('pointerdown', function(e){
      lpAt = 0; clr();
      var el = e.target && e.target.closest ? e.target.closest('#mkInbox [data-lp]') : null; if(!el) return;
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      sx = e.clientX; sy = e.clientY;
      T = setTimeout(function(){ T = null; fire(el); }, 480);
    }, true);
    document.addEventListener('pointermove', function(e){ if(T && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) clr(); }, true);
    ['pointerup', 'pointercancel', 'scroll'].forEach(function(n){ document.addEventListener(n, clr, true); });
    document.addEventListener('click', function(e){
      if(lpAt && Date.now() - lpAt < 800 && e.target.closest && e.target.closest('#mkInbox')){ e.stopPropagation(); e.preventDefault(); lpAt = 0; }
    }, true);
    document.addEventListener('contextmenu', function(e){ if(e.target.closest && e.target.closest('#mkInbox [data-lp]')) e.preventDefault(); }, true);
  })();
  function inboxHtml(s){
    if(!sum){ try{ var c = JSON.parse(localStorage.getItem('mkSumC:' + s.phone) || 'null'); if(c && c.ok && c.rooms){ sum = c; sumAt = 0; } }catch(e){} }
    var vk = tab + ':' + teamSub; if(vk !== delFor){ delFor = vk; delOn = false; delSel = {}; }
    var p = lastPreview(), un = false; try{ un = !!fpbHelpUnread; }catch(e){}
    var title = { chat:'Mr KINVOS', team:'Team Mr KINVOS', notif:'Notifications', menu:'Menu' }[tab], sub = { team:'Enseignants et groupes', notif:'Messages et alertes', menu:'Compte et outils' }[tab] || '', body;
    if(tab === 'chat') body = '<div class="mk-story" id="mkStories">' + stories() + '</div>' + convRows() + '<button type="button"' + (selOn ? ' hidden style="display:none"' : '') + ' class="mk-fab" onclick="mkConvNew()" aria-label="Nouvelle discussion"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>';
    else if(tab === 'team' && teamSub === 'find') body = '<div class="mk-back"><button type="button" onclick="mkTeamSub(\'disc\')" aria-label="Retour"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><b>Découvrir des enseignants</b></div>' + discoverHtml();
    else if(tab === 'team') body = teamTabs() + delBar() + (teamSub === 'disc' ? adminRow() + dmRows() : groupRow() + gRows());
    else if(tab === 'notif'){
      /* historique des messages reçus ; en attendant le chargement, les conversations non lues */
      var list = (un ? mrRow(p, true) : '') + (feed ? delBar() + feedRows() : ((ru('group') ? groupRow() : '') + gRows(true) + (ru('admin') ? adminRow() : '') + dmRows(true)));
      body = (list ? '<div class="mk-nf">' + list + '</div>' : '<div class="mk-empty"><i>🔔</i><b>Aucune notification</b>Messages, contacts, groupes et statuts apparaîtront ici.</div>') + item('🔔', 'Réglages des notifications', 'mkNotifSettings()');
    }
    else body = menuHtml(s);
    return '<div class="mk-wrap"><div class="mk-top">' + (tab === 'chat' ? '<h1 class="mk-brand mk-hero"><span class="mk-logo"><img src="' + MK_LOGO + '" alt="Kinvos Chat" width="66" height="66" decoding="sync"></span><span class="mk-name"><small>Conversation</small><b>Mr KINVOS</b></span></h1>' : '<h1 class="mk-brand mk-hero mk-sub"><span class="mk-logo"><img src="' + MK_LOGO + '" alt="Kinvos Chat" width="66" height="66" decoding="sync"></span><span class="mk-name"><small>' + sub + '</small><b>' + title + '</b></span></h1>')
      + (tab === 'team' ? '<button type="button" class="mk-dots" aria-label="Plus d’options" aria-haspopup="dialog" onclick="mkTeamMenu()"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg></button>' : '')
      + '</div>'
      + (tab === 'chat' || (tab === 'team' && teamSub !== 'find') ? '<div class="mk-search"><span aria-hidden="true">🔍</span><input id="mkQ" type="search" placeholder="' + (tab === 'chat' ? 'Rechercher une discussion' : (teamSub === 'disc' ? 'Discussion ou enseignant…' : 'Rechercher un groupe')) + '" oninput="mkFilter(this.value)" autocomplete="off"></div>' : '')
      + '<div class="mk-body">' + body + '<div class="mk-empty" id="mkNone" hidden>Aucun résultat</div></div>' + '</div>';
  }
  function paint(box, s){
    if(tab === 'team' && teamSub === 'find' && document.activeElement && document.activeElement.id === 'mkDq') return;
    var b = box.querySelector('.mk-body'), y = b ? b.scrollTop : 0, st0 = box.querySelector('.mk-story'), x = st0 ? st0.scrollLeft : 0;
    var html = inboxHtml(s);
    if(box.__h === html && b) return;   /* rien n'a changé : on ne touche pas à l'écran (plus de clignotement ni de saut) */
    box.__h = html; box.innerHTML = html;
    var nb = box.querySelector('.mk-body'); if(nb) nb.scrollTop = y;
    var ns = box.querySelector('.mk-story'); if(ns) ns.scrollLeft = x;
    if(tab === 'chat' && Date.now() - stAt > 20000) loadStatuses();
  }
  var profAt = 0;
  function refreshProfile(){
    if(Date.now() - profAt < 30000) return; profAt = Date.now();
    try{ if(typeof fpbProfLoad === 'function') Promise.resolve(fpbProfLoad()).then(function(){ var b = document.getElementById('mkInbox'), s = session(); if(b && s && tab === 'menu') paint(b, s); }).catch(function(){}); }catch(e){}
  }
  window.mkMenuRepaint = function(){ try{ var b = document.getElementById('mkInbox'), s = session(); if(b && s && tab === 'menu') paint(b, s); }catch(e){} };
  window.mkTab = function(t){ var pu = document.getElementById('mkPurch'); if(pu) pu.remove(); var pd = document.getElementById('mkDlh'); if(pd) pd.remove(); var box = document.getElementById('mkInbox'), s = session(); if(!box || !s) return; tab = t; box.__h = inboxHtml(s); box.innerHTML = box.__h; updateBar(); if(t === 'menu') refreshProfile(); };
  /* Touche Retour : quitte le mode sélection, puis revient à l'onglet principal. probe = compter sans agir. */
  window.mkBackSteps = function(probe){
    if(!document.getElementById('mkInbox')) return 0;
    var n = (delOn ? 1 : 0) + (selOn ? 1 : 0) + (tab !== 'chat' ? 1 : 0);
    if(!probe && n){ if(delOn) window.mkDelMode(false); else if(selOn) window.mkSelMode(false); else window.mkBarGo('chat'); }
    return n;
  };
  window.mkMenuToggle = function(){ window.mkTab(tab === 'menu' ? 'chat' : 'menu'); };
  window.mkBarGo = function(t){
    var pu = document.getElementById('mkPurch'); if(pu) pu.remove(); var pd = document.getElementById('mkDlh'); if(pd) pd.remove();
    var s = session();
    if(!s){
      if(document.getElementById('mkChat')) window.mkCloseRoom();
      if(t === 'chat'){ if(!document.getElementById('hpOv')){ try{ fpbHelpOpen(); }catch(e){} } }
      else { try{ fpbHelpClose(); }catch(e){} try{ state = { view:'list' }; render(); }catch(e){} }
      setTimeout(updateBar, 100); return;
    }
    if(document.getElementById('mkChat')) window.mkCloseRoom();
    var inChat = !!document.getElementById('hpOv');
    tab = t; window.__mkClassic = false; window.__mkTitle = '';
    if(inChat){ try{ fpbHelpClose(); }catch(e){} }
    if(!(state && state.view === 'list')){ try{ state = { view:'list' }; render(); }catch(e){} }
    setTimeout(function(){ try{ sync(); var box = document.getElementById('mkInbox'); if(box){ box.__h = inboxHtml(s); box.innerHTML = box.__h; } updateBar(); if(t === 'menu') refreshProfile(); if(t === 'notif') loadFeed(); }catch(e){} }, 80);
  };
  window.mkTask = function(gi, ii){
    var it; try{ it = fpbHelpGroups()[gi].items[ii]; fpbHelpOpen(); }catch(e){ return; }
    setTimeout(function(){ try{ MKT.menu(it[2]); if(MKT.bar) MKT.bar(); }catch(e){ try{ fpbHelpAsk(it[2]); }catch(e2){} } }, 350);
  };
  /* En-tête des écrans classiques : Mr KINVOS (photo + titre + flèche retour vers le Menu) à la place de « FICHEPROBOT ». */
  window.topBannerHtml = function(){
    var s = session(), v = (typeof state !== 'undefined' && state) ? state.view : '';
    var titles = { profile:'Mon profil', login:'Connexion', subscribe:'Mes accès', purchases:'Mes achats', dlHistory:'Historique des téléchargements', history:'Historique', legal:'Mentions légales', privacy:'Confidentialité', terms:'Conditions d’utilisation' };
    var title = titles[v] || window.__mkTitle || 'Mr KINVOS';
    var own = /^ready/.test(v) ? ['📦', 'Fiches prêtes', 'Espace Fiches prêtes'] : /^resume/.test(v) ? ['📝', 'Résumés de cours', 'Espace Résumés'] : /^resource/.test(v) ? ['📚', 'Ressources didactiques', 'Espace Ressources'] : null;
    var back = s ? '<button type="button" class="mk-chb" aria-label="Retour" onclick="mkBarGo(\'menu\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' : '';
    return '<div class="mk-ch">' + back + '' + (own ? '<span class="mk-cha mk-cha-ic">' + own[0] + '</span>' : '<span class="mk-cha"><img src="' + MK_AVA + '" alt="Mr KINVOS"></span>') + '<div class="mk-cht"><b>' + esc(own ? own[1] : title) + '</b><small>' + (own ? own[2] : 'Mr KINVOS · IA pédagogique') + '</small></div></div>';
  };
  window.mkNotifSettings = function(){ try{ fpbNotifSettings(); }catch(e){} };   /* fenêtre Mr KINVOS par-dessus l'écran en cours : on ne quitte plus l'application */

  /* ================= Messagerie : groupe de tous les utilisateurs + discussion avec l'administrateur ================= */
  var ROOM = { group:{ title:'Groupe Mr KINVOS', ic:'👥' }, admin:{ title:'Administrateur', ic:'🛟' } };
  var sum = null, sumAt = 0, cur = null, timer = null, busy = false;
  function isGrp(room){ room = String(room || ''); return room === 'group' || /^g:\d+$/.test(room); }
  function gId(room){ var m = /^g:(\d+)$/.exec(String(room || '')); return m ? Number(m[1]) : 0; }
  function gKey(room){ return room === 'group' ? 'official' : gId(room); }
  function gMeta(room){
    if(room === 'group'){ var o = (sum && sum.official) || {}; return { id:'official', room:'group', title:o.name || 'Groupe Mr KINVOS', photo:o.photo || '', descr:o.descr || '', members:o.members || (sum && sum.members) || 0, official:true }; }
    var id = gId(room), g = null;
    ((sum && sum.groups) || []).forEach(function(x){ if(x.id === id) g = x; });
    if(!g && cur && cur.room === room && cur.gmeta) g = cur.gmeta;
    g = g || {};
    return { id:id, room:room, title:g.name || 'Groupe', photo:g.photo || '', descr:g.descr || '', members:g.members || 0, official:false };
  }
  function silentKey(room){ var s = session(); return 'mkSilent:' + (s ? s.phone : '') + (room && room !== 'group' ? ':' + room : ''); }
  function seenKey(room){ var s = session(); return 'mkSeen:' + (s ? s.phone : '') + ':' + room; }
  function getSeen(room){ try{ return Number(localStorage.getItem(seenKey(room))) || 0; }catch(e){ return 0; } }
  function clrKey(room){ var s = session(); return 'mkClr:' + (s ? s.phone : '') + ':' + room; }
  function getClr(room){ try{ return Number(localStorage.getItem(clrKey(room))) || 0; }catch(e){ return 0; } }
  function setClr(room, id){ try{ if(id > getClr(room)){ localStorage.setItem(clrKey(room), String(id)); syncPush('clr:' + room, String(id)); } }catch(e){} }
  function hidKey(){ var s = session(); return 'mkHid:' + (s ? s.phone : ''); }
  function hidList(){ try{ return JSON.parse(localStorage.getItem(hidKey()) || '[]') || []; }catch(e){ return []; } }
  function hidAdd(keys){ try{ var l = hidList().concat(keys); localStorage.setItem(hidKey(), JSON.stringify(l.slice(-600))); keys.forEach(function(k){ syncPush('hid:' + k, '1'); }); }catch(e){} }
  function setSeen(room, id){ try{ if(id > getSeen(room)) localStorage.setItem(seenKey(room), String(id)); }catch(e){} }
  /* Discussions privées : plus de chiffrement (retiré le 13/12/2026). Les anciens messages chiffrés restent illisibles : on les remplace par un texte clair. */
  var OLD_ENC = 'e2e1:';
  function maskOld(j){
    if(!j || !j.ok) return j;
    var list = (j.messages || []).concat(j.message ? [j.message] : []);
    list.forEach(function(m){ if(m && (!m.kind || m.kind === 'text') && typeof m.text === 'string' && m.text.indexOf(OLD_ENC) === 0) m.text = '🔒 Ancien message chiffré (illisible)'; });
    return j;
  }
  function api(action, extra){ return apiRaw(action, extra || {}).then(maskOld); }

  function apiRaw(action, extra){
    var s = session(); if(!s) return Promise.reject(new Error('no session'));
    var body = { phone:s.phone, code:s.code, action:action }; for(var k in (extra || {})) body[k] = extra[k];
    var quiet = /^(list|summary|ping|typing|notifs|status-list|rt-ticket)$/.test(action);
    return fetch('/api/chat-room', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) }).then(function(r){
      var st = r.status;
      return r.json().catch(function(){ return null; }).then(function(j){
        if(!j) j = { ok:false };
        if(j.ok === false && !j.error && !quiet){
          j.error = (j.reason === 'invalid' || st === 401) ? 'Ta session a expiré. Ouvre le Menu, touche « Me déconnecter », puis reconnecte-toi.'
            : (j.reason === 'inactive') ? 'Ton compte est désactivé. Contacte l’équipe.'
            : 'Le service de messagerie ne répond pas (code ' + st + '). Réessaie dans un instant.';
        }
        return j;
      });
    });
  }
  function rp(room, dflt){
    var r = sum && sum.rooms && sum.rooms[room]; if(!r || !r.last || r.last.id <= getClr(room)) return dflt;
    var who = r.last.kind === 'sys' ? '' : (r.last.role === 'admin' ? 'Admin : ' : (String(r.last.phone) === String((session() || {}).phone) ? 'Toi : ' : (isGrp(room) ? r.last.name + ' : ' : '')));
    return who + previewTxt(r.last).replace(/\s+/g, ' ');
  }
  function gUnread(){ return ((sum && sum.groups) || []).reduce(function(a, g){ return a + ru('g:' + g.id); }, 0); }
  function rwS(room){ var r = sum && sum.rooms && sum.rooms[room]; return (r && r.last && r.last.id > getClr(room)) ? stamp(r.last.ts) : ''; }
  function rw(room){ var r = sum && sum.rooms && sum.rooms[room]; return (r && r.last && r.last.id > getClr(room)) ? when(r.last.ts) : ''; }
  function groupSilent(room){ try{ var s = session(); return !!s && localStorage.getItem(silentKey(room || 'group')) === '1'; }catch(e){ return false; } }
  function ru(room){ if(isGrp(room) && groupSilent(room)) return 0; var r = sum && sum.rooms && sum.rooms[room]; if(r && r.latest && r.latest <= getClr(room)) return 0; return (r && r.unread) || 0; }
  function refreshSummary(){
    var s = session(); if(!s) return Promise.resolve();
    var seen = { group:getSeen('group'), admin:getSeen('admin') };
    ((sum && sum.dms) || []).forEach(function(d){ seen['dm:' + d.id] = getSeen('dm:' + d.id); });
    ((sum && sum.groups) || []).forEach(function(g){ seen['g:' + g.id] = getSeen('g:' + g.id); });
    return api('summary', { seen:seen }).then(function(j){
      if(!j || !j.ok) return; sum = j; sumAt = Date.now(); sum.at = sumAt; msgrCardPaint(); syncPull();
      try{ localStorage.setItem('mkSumC:' + s.phone, JSON.stringify(sum)); }catch(e){}
      (sum.groups || []).forEach(function(g){ sum.rooms['g:' + g.id] = { latest:g.latest, last:g.last, unread:g.unread, pread:g.pread }; });
      var box = document.getElementById('mkInbox'), mq = document.getElementById('mkQ'), dq = document.getElementById('mkDq'); if(box && !(mq && (mq.value || mq === document.activeElement)) && !(dq && dq === document.activeElement)){ paint(box, s); } updateBar(); if(tab === 'notif') loadFeed();
    }).catch(function(){});
  }
  function colorFor(name){ var h = 0, t = String(name || ''); for(var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 360; return 'hsl(' + h + ',48%,46%)'; }
  function linkify(t){ return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)(@[\p{L}\p{N}_'’-]+(?: [\p{L}]\.)?)/gu, '$1<span class="mc-mn">$2</span>'); }
  function dayLabel(ts){
    var d = new Date(ts), n = new Date();
    if(d.toDateString() === n.toDateString()) return 'Aujourd’hui';
    if(d.toDateString() === new Date(n.getTime() - 86400000).toDateString()) return 'Hier';
    return d.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' });
  }
  function hm(ts){ return new Date(ts).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }); }
  /* ===== Statut de présence des enseignants : « En ligne » / « Actif il y a 3 s, 3 min, 3 h, 3 j » =====
     Le serveur donne l'âge (en secondes) de la dernière activité ; on y ajoute le temps écoulé depuis la réponse. */
  var ONLINE_MAX = 40;
  function liveAgo(ago, at){ if(ago === null || ago === undefined) return null; ago = Number(ago); if(ago < 0) return -1; return Math.max(0, Math.floor(ago + (Date.now() - (at || Date.now())) / 1000)); }
  function presOn(a){ return a !== null && a >= 0 && a <= ONLINE_MAX; }
  function presTxt(a){
    if(a === -1) return '';
    if(a === null) return 'Hors ligne';
    if(a <= ONLINE_MAX) return 'En ligne';
    if(a < 60) return 'Actif il y a ' + a + ' s';
    var m = Math.floor(a / 60); if(m < 60) return 'Actif il y a ' + m + ' min';
    var h = Math.floor(m / 60); if(h < 24) return 'Actif il y a ' + h + ' h';
    return 'Actif il y a ' + Math.floor(h / 24) + ' j';
  }

  function myName(){
    if(sum && sum.me) return sum.me;
    var s = session() || {}, p = String(s.prenom || '').trim(), n = String(s.nom || '').trim();
    return (p && n) ? p + ' ' + n.charAt(0).toUpperCase() + '.' : (p || n || 'Moi');
  }
  /* Coches façon messagerie : ✓ envoyé · ✓✓ reçu · ✓✓ (vert) lu. Les statuts masqués (« Vu » désactivé) restent à ✓. */
  var TK1 = '<svg class="mc-tk" viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5l3.5 3.5L13 2"/></svg>';
  var TK2 = '<svg class="mc-tk" viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5l3.5 3.5L13 2M8 9.5l1 .9L19 2"/></svg>';
  function tickHtml(m){
    if(!cur || m.pending || !m.id) return '';
    var rd = false, dl = false;
    if(isGrp(cur.room)){ rd = cur.gread !== undefined && cur.gread >= m.id; dl = rd; }
    else if(cur.peerRead !== undefined && cur.peerRead >= 0){ rd = cur.peerRead >= m.id; dl = rd || presOn(liveAgo(cur.peerAgo, cur.peerAt)); }
    return rd ? TK2.replace('mc-tk', 'mc-tk rd').replace('<svg', '<svg role="img" aria-label="Lu"') : (dl ? TK2.replace('<svg', '<svg role="img" aria-label="Reçu"') : TK1.replace('<svg', '<svg role="img" aria-label="Envoyé"'));
  }
  function tkMark(rd, dl){ return rd ? TK2.replace('mc-tk', 'mc-tk rd') : (dl ? TK2 : TK1); }
  /* Coche du dernier message que j'ai envoyé, dans les listes (discussions, groupes, administrateur) */
  function lstTick(mine, id, pread, online){
    if(!mine || !id || pread === undefined || pread === null) return '';
    return tkMark(pread >= 0 && pread >= id, pread >= 0 && (pread >= id || !!online));
  }
  function roomTick(room){
    var r = sum && sum.rooms && sum.rooms[room]; if(!r || !r.last || r.last.id <= getClr(room)) return '';
    var mine = r.last.kind !== 'sys' && r.last.role === 'user' && String(r.last.phone) === String((session() || {}).phone);
    return lstTick(mine, r.last.id, r.pread, room === 'admin' ? presOn(liveAgo(sum && sum.adminAgo, sum && sum.at)) : false);
  }
  function renderMsgs(force){
    if(!cur) return;
    var box = document.getElementById('mcMsgs'); if(!box) return;
    if(!force && playingAudio(box)){ cur.dirty = true; return; }
    var me = String((session() || {}).phone), near = box.scrollHeight - box.scrollTop - box.clientHeight < 140, h = '', lastDay = '', prev = null, lastMine = 0;
    if(!isGrp(cur.room)) cur.msgs.forEach(function(x){ if(x.role === 'user' && String(x.phone) === me && x.id && !x.pending) lastMine = x.id; });
    cur.msgs.forEach(function(m){
      var mine = m.role === 'user' && String(m.phone) === me, adm = m.role === 'admin', day = dayLabel(m.ts);
      if(day !== lastDay){ h += '<div class="mc-day">' + esc(day) + '</div>'; lastDay = day; prev = null; }
      if(m.kind === 'sys'){ h += '<div class="mc-sys" data-id="' + (m.id || 0) + '">' + esc(m.text) + '</div>'; return; }
      var grp = isGrp(cur.room);
      var nm = adm ? 'Administrateur' : (mine ? myName() : m.name);
      h += '<div class="mc-r' + (mine ? ' me' : (adm ? ' adm' : '')) + (m.pending ? ' pend' : '') + '" data-id="' + (m.id || 0) + '">';
      var dmAttr = (!mine && !adm && grp && /^u:MK/.test(String(m.phone || ''))) ? ' data-dm="1" data-id="' + esc(String(m.phone).slice(2)) + '" data-n="' + esc(m.name) + '" title="Voir le profil"' : '';
      var onl = false; if(!mine && grp && !adm && cur.pres && /^u:MK/.test(String(m.phone || ''))){ var pa = cur.pres[String(m.phone).slice(2)]; onl = pa !== undefined && presOn(liveAgo(pa, cur.presAt)); }
      if(!mine && grp) h += '<span class="mc-pic' + (onl ? ' on' : '') + '" data-av="' + esc(String(m.phone || '').slice(2)) + '"' + dmAttr + ' style="background:' + (adm ? '#0084FF' : colorFor(m.name)) + '">' + esc(adm ? 'A' : String(m.name || '?').charAt(0).toUpperCase()) + '</span>';
      h += '<div class="mc-b' + (mentionsMe(m) ? ' mc-mention' : '') + '">' + (grp ? '<span class="mc-sn"' + dmAttr + (mine || adm ? '' : ' style="color:' + colorFor(m.name) + '"') + '>' + esc(nm) + (adm ? '<i>Admin</i>' : '') + '</span>' : '') + quoteHtml(m) + bodyHtml(m) + '<span class="mc-tm">' + ((m.id && !m.pending) ? '<a class="mc-rp" data-rp="' + m.id + '" role="button" aria-label="Répondre">↩ Répondre</a> ' : '') + ((cur.pinned && cur.pinned.id === m.id) ? '📌 ' : '') + (isStar(m.id) ? '⭐ ' : '') + '<span class="mc-hr">' + hm(m.ts) + '</span>' + (m.edited ? ' · modifié' : '') + (m.exp ? ' ⏱' : '') + (m.pending ? (m.queued ? ' ⏳ hors connexion' : ' ⏳') : '') + (mine ? tickHtml(m) : '') + '</span>' + rxHtml(m) + '</div></div>';
      prev = m;
    });
    if(!cur.msgs.length) h = '<div class="mc-empty">' + (isGrp(cur.room) ? 'Aucun message pour le moment.<br>Sois le premier à saluer les collègues 👋' : (cur.room.indexOf('dm:') === 0 ? 'Écris ton premier message à ' + esc(dmNames[cur.room.slice(3)] || 'ce collègue') + ' 👋<br>Cette discussion est privée.' : 'Écris ici à l’administrateur : question, problème de paiement, suggestion…<br>Il te répondra dans cette discussion.')) + '</div>';
    if(box.__h === h && !cur.stick) return;   /* identique : pas de reconstruction */
    var keep = box.scrollTop;
    box.__h = h; box.innerHTML = h;
    if(near || cur.stick){ box.scrollTop = box.scrollHeight; cur.stick = false; } else box.scrollTop = keep;   /* en relisant d'anciens messages, l'écran ne remonte plus tout seul */
  }
  var presTimer = null;
  function setPeer(j){
    if(!cur || !j) return;
    var now = Date.now();
    if(j.peer){ cur.peerAgo = (j.peer.ago === undefined ? null : j.peer.ago); cur.peerRead = (j.peer.read === undefined ? -1 : j.peer.read); cur.peerAt = now; cur.peerKnown = true; }
    cur.typing = j.typing || []; cur.typingAt = now;
    if(isGrp(cur.room) && j.gread !== undefined && j.gread !== null && j.gread !== cur.greadKey){ cur.greadKey = j.gread; cur.gread = j.gread; renderMsgs(); }
    if(isGrp(cur.room) && j.pres){
      var key = Object.keys(j.pres).filter(function(k){ return j.pres[k] <= ONLINE_MAX; }).sort().join(',');
      cur.pres = j.pres; cur.presAt = now;
      if(key !== cur.presKey){ cur.presKey = key; renderMsgs(); }
    }
    if(j.peer && cur.peerRead !== cur.readKey){ cur.readKey = cur.peerRead; renderMsgs(); }
    updPres();
  }
  function typingTxt(){
    if(!cur || !cur.typing || !cur.typing.length || Date.now() - (cur.typingAt || 0) > 9000) return '';
    if(cur.room.indexOf('dm:') === 0) return 'écrit…';
    if(cur.room === 'admin') return 'L’équipe écrit…';
    return cur.typing.length === 1 ? cur.typing[0] + ' écrit…' : cur.typing.slice(0, 2).join(' et ') + ' écrivent…';
  }
  function updPres(){
    if(!cur) return;
    var el = document.getElementById('mcSub'); if(!el) return;
    var base = cur.baseSub || '', t = base, on = false;
    if((cur.room.indexOf('dm:') === 0 || cur.room === 'admin') && cur.peerKnown){
      var a = liveAgo(cur.peerAgo, cur.peerAt), pt = presTxt(a);
      if(pt && !(cur.room === 'admin' && a === null)){ t = pt; on = presOn(a); }
    }
    var ty = typingTxt(); if(ty){ t = ty; on = true; }
    if(el.textContent !== t) el.textContent = t;
    el.className = on ? 'on' : '';
  }
  /* « écrit… » : on prévient le serveur toutes les 3 s au plus pendant la frappe, et on l'arrête à l'envoi */
  var lastTy = 0;
  function typingPing(){ var t = Date.now(); if(!cur || (sum && sum.hidden) || t - lastTy < 3000) return; lastTy = t; api('typing', { room:cur.room }).catch(function(){}); }
  function typingStop(room){ if(!lastTy) return; lastTy = 0; api('typing', { room:room, stop:true }).catch(function(){}); }
  /* Sondage adaptatif : 2,5 s tant qu'on est actif, puis 5 s après 1 min sans rien faire, 10 s après 5 min (moins de charge sur le serveur) */
  var mkLastAct = Date.now();
  ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function(ev){ document.addEventListener(ev, function(){ mkLastAct = Date.now(); }, { passive:true, capture:true }); });
  /* ===== Temps réel (WebSocket) : le serveur prévient dès qu'il y a du nouveau ; le sondage ne sert plus que de secours ===== */
  var ws = null, wsRoom = '', wsOk = false, wsTry = 0, wsRetry = 0, wsBeat = 0, wsLast = 0, wsGen = 0;
  function rtClose(){
    wsGen++; if(wsRetry){ clearTimeout(wsRetry); wsRetry = 0; } if(wsBeat){ clearInterval(wsBeat); wsBeat = 0; }
    var w = ws; ws = null; wsOk = false; wsRoom = '';
    if(w){ try{ w.onopen = null; w.onclose = null; w.onmessage = null; w.onerror = null; w.close(); }catch(e){} }
  }
  function rtKick(n){ if(!cur) return; if(busy && (n || 0) < 10){ setTimeout(function(){ rtKick((n || 0) + 1); }, 150); return; } poll(); }
  function rtRetry(room){
    if(!cur || cur.room !== room || wsRetry) return;
    wsTry++; var d = Math.min(30000, 1000 * Math.pow(2, Math.min(wsTry, 5)));
    wsRetry = setTimeout(function(){ wsRetry = 0; if(cur && cur.room === room && !document.hidden && !ws) rtOpen(room); }, d);
  }
  function rtOpen(room){
    if(!window.WebSocket || !session() || !room) return;
    rtClose(); wsRoom = room; var gen = wsGen, mine = String(session().phone);
    apiRaw('rt-ticket', { room:room }).then(function(j){
      if(gen !== wsGen || !cur || cur.room !== room) return;
      if(j && j.reason === 'rt-off') return;                        // temps réel non activé côté serveur : le sondage suffit
      if(!j || !j.ok || !j.token){ rtRetry(room); return; }
      var w = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/rt?t=' + encodeURIComponent(j.token));
      ws = w;
      w.onopen = function(){
        if(ws !== w) return; wsOk = true; wsTry = 0; wsLast = Date.now(); rtKick();
        wsBeat = setInterval(function(){ if(ws !== w) return; if(Date.now() - wsLast > 70000){ try{ w.close(); }catch(e){} return; } try{ w.send('ping'); }catch(e){} }, 25000);
      };
      w.onmessage = function(ev){
        wsLast = Date.now(); if(ev.data === 'pong' || !cur || cur.room !== room) return;
        var m = null; try{ m = JSON.parse(ev.data); }catch(e){ return; }
        if(!m || (String(m.p) === mine && (m.t === 'ty' || m.a === 'send'))) return;   // mes propres envois sont déjà affichés
        if(m.t !== 'ty' && m.a !== 'send') cur.fullAt = 0;                              // réaction, épinglé, vote, modification… : version complète
        rtKick();
      };
      w.onclose = function(){ if(ws !== w) return; ws = null; wsOk = false; if(wsBeat){ clearInterval(wsBeat); wsBeat = 0; } rtRetry(room); };
      w.onerror = function(){ try{ w.close(); }catch(e){} };
    }).catch(function(){ if(gen === wsGen) rtRetry(room); });
  }
  function pollDelay(){ var idle = Date.now() - mkLastAct; if(wsOk) return idle < 60000 ? 5000 : 15000; return idle < 60000 ? 1000 : (idle < 300000 ? 2500 : 5000); }
  function pollLoop(){ timer = setTimeout(function(){ poll(); pollLoop(); }, pollDelay()); }
  function poll(){
    if(!cur || busy || document.hidden) return;
    busy = true;
    var after = 0; cur.msgs.forEach(function(m){ if(!m.pending && m.id > after) after = m.id; });
    var room = cur.room; var clr0 = getClr(room); if(after < clr0) after = clr0;
    /* sondage « léger » (nouveaux messages seulement) ; la version complète (réactions, sondages, épinglé, présence) toutes les 10 s */
    var light = after > 0 && cur.fullAt && (Date.now() - cur.fullAt < 10000);
    if(!light) cur.fullAt = Date.now();
    api('list', { room:room, after:after, light:light }).then(function(j){
      busy = false; if(!cur || cur.room !== room || !j) return;
      if(j.reason === 'blocked'){ if(!cur.blocked) showBlocked(j); return; }
      if(!j.ok) return;
      if((j.messages || []).length) mkLastAct = Date.now();
      if(j.gperm) applyPerm(j.gperm);
      setPeer(j);
      var known = {}; cur.msgs.forEach(function(m){ if(m.id) known[m.id] = 1; });
      var changed = false;
      if(j.reacts){ var rxs = JSON.stringify(j.reacts); if(rxs !== cur.rxJson){ cur.rxJson = rxs; cur.reacts = j.reacts; changed = true; } }
      if(isGrp(room) && j.polls){ var ps = JSON.stringify(j.polls); if(ps !== cur.pollsJson){ cur.pollsJson = ps; cur.polls = j.polls; changed = true; } }
      if(isGrp(room) && !j.light){ var np = j.pinned || null; if(((np && np.id) || 0) !== ((cur.pinned && cur.pinned.id) || 0)){ cur.pinned = np; showPin(); changed = true; } }
      (j.messages || []).forEach(function(m){
        if(known[m.id]) return;
        var i = -1; cur.msgs.forEach(function(x, n){ if(x.pending && x.k && x.k === m.k && String(x.phone) === String(m.phone)) i = n; });
        if(i >= 0) cur.msgs[i] = m; else cur.msgs.push(m);
        changed = true;
      });
      if(j.deleted && j.deleted.length){ var del = {}; j.deleted.forEach(function(d){ del[d] = 1; }); var n0 = cur.msgs.length; cur.msgs = cur.msgs.filter(function(m){ return !del[m.id]; }); if(cur.msgs.length !== n0) changed = true; }
      if(j.edits && j.edits.length){ j.edits.forEach(function(e){ var x = cur.msgs.filter(function(m){ return m.id === e.id; })[0]; if(x && (x.text !== e.text || x.edited !== e.edited)){ x.text = e.text; x.edited = e.edited; changed = true; } }); }
      if(changed) renderMsgs();
      var mx = 0; cur.msgs.forEach(function(m){ if(m.id > mx) mx = m.id; }); setSeen(room, mx);
    }).catch(function(){ busy = false; });
  }
  /* ===== Sondages ===== */
  function vote(v){
    var a = String(v).split(':'), id = Number(a[0]), opt = Number(a[1]); if(!cur || !id) return;
    var st = (cur.polls && cur.polls[id]) || { counts:[], total:0, mine:-1 }, room = cur.room;
    if(st.mine === opt) opt = -1; /* retoucher son choix = retirer son vote */
    /* affichage immédiat, puis on remplace par le résultat du serveur */
    var c = (st.counts || []).slice(), tot = st.total || 0;
    if(st.mine >= 0 && c[st.mine] > 0){ c[st.mine]--; tot--; }
    if(opt >= 0){ c[opt] = (c[opt] || 0) + 1; tot++; }
    cur.polls = cur.polls || {}; cur.polls[id] = { counts:c, total:tot, mine:opt, voters:st.voters };
    renderMsgs(true);
    api('vote', { room:room, id:id, opt:opt }).then(function(j){
      if(!cur || cur.room !== room) return;
      if(j && j.ok && j.poll){ cur.polls[id] = j.poll; renderMsgs(true); }
      else if(j && j.reason === 'blocked'){ showBlocked(j); }
      else { cur.polls[id] = st; renderMsgs(true); alert((j && j.error) || 'Vote non enregistré. Vérifie ta connexion.'); }
    }).catch(function(){ if(cur){ cur.polls[id] = st; renderMsgs(true); } alert('Vote non enregistré. Vérifie ta connexion.'); });
  }
  /* Accès au groupe suspendu par l'administrateur : on remplace la discussion par un message clair. */
  function showBlocked(j){
    if(!cur) return;
    cur.blocked = true; cur.msgs = [];
    var box = document.getElementById('mcMsgs'); if(box) box.innerHTML = '<div class="mc-empty">🚫 ' + esc((j && j.error) || 'Ton accès au groupe est suspendu par l’administrateur.') + (j && j.until === 0 ? '<br>Tu pourras revenir quand l’administrateur te rétablira.' : '<br>Tu pourras revenir dès la fin de la suspension.') + '</div>';
    var fo = document.getElementById('mcForm'); if(fo){ var n = document.createElement('div'); n.className = 'mc-note'; n.textContent = 'Écriture indisponible : accès au groupe suspendu.'; fo.parentNode.replaceChild(n, fo); }
    var pn = document.getElementById('mcPin'); if(pn) pn.hidden = true;
  }
  /* ===== Messages écrits sans réseau (13/12/2026) : gardés sur le téléphone et envoyés tout seuls au retour de la connexion ===== */
  function oqKey(){ var s = session(); return 'mkOutbox:' + (s ? s.phone : ''); }
  function oqGet(){ try{ return JSON.parse(localStorage.getItem(oqKey()) || '[]') || []; }catch(e){ return []; } }
  function oqSet(l){ try{ if(l.length) localStorage.setItem(oqKey(), JSON.stringify(l.slice(-50))); else localStorage.removeItem(oqKey()); }catch(e){} }
  function oqAdd(it){ var l = oqGet(); if(!l.some(function(x){ return x.k === it.k; })){ l.push(it); oqSet(l); } }
  function oqDel(k){ oqSet(oqGet().filter(function(x){ return x.k !== k; })); }
  var oqBusy = false;
  function oqPark(tmp, room, rp){
    tmp.queued = true;
    oqAdd({ room:room, text:tmp.text, k:tmp.k, reply:rp ? rp.id : 0, ttl:ttlOf(room), ts:tmp.ts });
    if(cur && cur.room === room) renderMsgs();
  }
  function oqFlush(){
    if(oqBusy || !session() || navigator.onLine === false) return;
    var l = oqGet(); if(!l.length) return;
    var it = l[0]; oqBusy = true;
    api('send', { room:it.room, text:it.text, k:it.k, reply:it.reply || 0, ttl:it.ttl || 0 }).then(function(j){
      oqBusy = false;
      var okMsg = j && j.ok && j.message;
      if(!okMsg && !(j && j.reason)) return;   /* réseau ou serveur indisponible : on réessaiera */
      oqDel(it.k);
      if(cur && cur.room === it.room){
        var i = -1; cur.msgs.forEach(function(x, n){ if(x.pending && x.k === it.k) i = n; });
        if(okMsg){
          var dup = cur.msgs.some(function(m){ return m.id === j.message.id; });
          if(i >= 0){ if(dup) cur.msgs.splice(i, 1); else cur.msgs[i] = j.message; } else if(!dup) cur.msgs.push(j.message);
          setSeen(it.room, j.message.id);
        } else if(i >= 0) cur.msgs.splice(i, 1);
        renderMsgs();
      }
      if(!okMsg) alert((j && j.error) || 'Un message écrit sans connexion n’a pas pu être envoyé.');
      oqFlush();
    }).catch(function(){ oqBusy = false; });
  }
  window.addEventListener('online', function(){ oqFlush(); });
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) oqFlush(); });
  setInterval(oqFlush, 10000); setTimeout(oqFlush, 2500);
  document.addEventListener('touchstart', function(){}, { passive:true });   /* active l'effet « appui » (:active) sur iPhone */
  function send(){
    var ta = document.getElementById('mcTa'); if(!ta || !cur) return;
    var text = ta.value.trim(); if(!text) return;
    typingStop(cur.room);
    var s = session(), k = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), room = cur.room;
    ta.value = ''; ta.style.height = ''; document.getElementById('mcSend').disabled = true; var fo0 = document.getElementById('mcForm'); if(fo0) fo0.classList.remove('hastext');
    var rp = cur.reply || null, tmp = { id:0, k:k, phone:s.phone, role:'user', name:myName(), text:text, ts:Date.now(), pending:true, reply:rp };
    clearReply();
    cur.msgs.push(tmp); cur.stick = true; renderMsgs();
    api('send', { room:room, text:text, k:k, reply: rp ? rp.id : 0, ttl:ttlOf(room) }).then(function(j){
      if(j && j.ok && j.message){ var i = cur.msgs.indexOf(tmp); if(i >= 0 && !cur.msgs.some(function(m){ return m.id === j.message.id; })) cur.msgs[i] = j.message; else if(i >= 0) cur.msgs.splice(i, 1); setSeen(room, j.message.id); renderMsgs(); }
      else if(j && j.reason === 'blocked'){ showBlocked(j); }
      else if(j && j.reason){ cur.msgs.splice(cur.msgs.indexOf(tmp), 1); ta.value = text; ta.dispatchEvent(new Event('input')); renderMsgs(); alert((j && j.error) || 'Message non envoyé.'); }
      else { oqPark(tmp, room, rp); }   /* pas de réseau / serveur injoignable : le message reste à l'écran et part tout seul plus tard */
    }).catch(function(){ oqPark(tmp, room, rp); });
  }
  /* ===== Options du groupe : membres, notifications, règles, quitter ===== */
  function gClose(){ var o = document.getElementById('mkGopt'); if(o) o.remove(); }
  window.mkGClose = gClose;
  /* ===== Fonctions façon WhatsApp : réactions, menu du message, copier, transférer, importants, documents, sondage, emojis ===== */
  var EMO_QUICK = ['👍','❤️','😂','😮','😢','🙏'];
  var EMO_CATS = [
    ['😀','Visages','😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 🫠 😉 😊 😇 🥰 😍 🤩 😘 😗 😚 😙 🥲 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🫢 🫣 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 🫥 😏 😒 🙄 😬 🤥 🫨 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 🫤 😟 🙁 ☹️ 😮 😯 😲 😳 🥺 🥹 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 💩 🤡 👻 👽 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾 🙈 🙉 🙊'],
    ['👍','Gestes et personnes','👋 🤚 🖐️ ✋ 🖖 🫱 🫲 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 🫵 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦵 🦶 👂 👃 🧠 🫀 👀 👁️ 👄 👶 🧒 👦 👧 🧑 👨 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🙇 🤦 🤷 👨‍🏫 👩‍🏫 🧑‍🎓 👨‍🎓 👩‍🎓 👨‍⚕️ 👩‍⚕️ 👨‍🌾 👩‍🌾 👨‍🍳 👩‍🍳 👨‍💻 👩‍💻 👮 👷 🤰 🤱 🚶 🏃 💃 🕺 👫 👨‍👩‍👧‍👦'],
    ['❤️','Cœurs','❤️ 🩷 🧡 💛 💚 💙 🩵 💜 🤎 🖤 🩶 🤍 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💌 💋 💯 💢 💥 💫 💦 💨 💬 💭 💤 🔥 ✨ 🌟 ⭐'],
    ['🐶','Nature','🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🐴 🦄 🐝 🦋 🐌 🐞 🐜 🕷️ 🐢 🐍 🦎 🐙 🐠 🐟 🐬 🐳 🐊 🐘 🦒 🐐 🐑 🐓 🕊️ 🌵 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🍂 🍃 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌙 🌍 ☀️ ⛅ ☁️ 🌧️ ⛈️ 🌩️ 🌈 ❄️ 💧 🌊'],
    ['🍎','Repas','🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🍆 🥔 🥕 🌽 🌶️ 🥒 🥬 🧄 🧅 🥜 🫘 🍞 🥐 🥖 🧀 🥚 🍳 🥞 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🌮 🥗 🍲 🍛 🍜 🍝 🍚 🍤 🍦 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🍯 🍼 🥛 ☕ 🍵 🧃 🥤 🍾 🥂 🍽️'],
    ['⚽','Activités','⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥅 ⛳ 🥊 🥋 🎽 🛹 🚴 🏊 🏆 🥇 🥈 🥉 🏅 🎖️ 🎫 🎭 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🎻 🎲 ♟️ 🎯 🎳 🎮 🧩 🎉 🎊 🎈 🎁 🎀 🪅 🎄 🎆 🎇'],
    ['📚','École et objets','📚 📖 📕 📗 📘 📙 📓 📔 📒 📃 📜 📄 📰 🗞️ 📑 🔖 🏷️ 📝 ✏️ ✒️ 🖋️ 🖊️ 🖌️ 🖍️ 📏 📐 ✂️ 📌 📍 📎 🖇️ 🗂️ 📁 📂 🗒️ 🗓️ 📅 📆 📊 📈 📉 🧮 🔬 🔭 🧪 🌐 🗺️ 🎒 👓 👔 👕 👗 🎓 🏫 🔔 🔕 📢 📣 ⏰ ⏳ ⌚ 📱 💻 ⌨️ 🖨️ 📷 📸 📹 📞 ☎️ 📺 📻 🔋 🔌 💡 🔦 🔑 🔒 🔓 🛠️ ⚙️ 🧹 💰 💵 💳 ✉️ 📧 📦'],
    ['🚗','Voyages et lieux','🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚚 🚛 🚜 🛵 🏍️ 🚲 🛴 🚨 🚦 🚧 ⚓ ⛵ 🚤 🛳️ ✈️ 🛫 🛬 🚁 🚀 🛸 🏠 🏡 🏘️ 🏢 🏬 🏥 🏦 🏨 🏪 🏛️ ⛪ 🕌 🏟️ 🏗️ 🌅 🌄 🌠 🌇 🌆 🌃 🌌 🏖️ 🏝️ ⛰️ 🌋'],
    ['✅','Symboles et drapeaux','✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ➗ ✖️ 🟰 ❓ ❔ ❕ ❗ ‼️ ⁉️ ⚠️ 🚫 ⛔ 🔞 ♻️ 🔰 🆗 🆕 🆓 🆘 🔝 🔜 ▶️ ⏸️ ⏹️ 🔁 ➡️ ⬅️ ⬆️ ⬇️ ↩️ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 🔟 🇧🇯 🇹🇬 🇳🇬 🇳🇪 🇧🇫 🇬🇭 🇨🇮 🇸🇳 🇲🇱 🇨🇲 🇬🇦 🇨🇩 🇫🇷 🏳️ 🏁 🚩']
  ];
  function starKey(){ var s = session(); return 'mkStar:' + (s ? s.phone : '') + ':' + (cur ? cur.room : ''); }
  function starList(){ try{ return JSON.parse(localStorage.getItem(starKey()) || '[]') || []; }catch(e){ return []; } }
  function isStar(id){ if(!id || !cur) return false; return starList().some(function(x){ return x.id === id; }); }
  function rxHtml(m){
    var o = cur && cur.reacts && cur.reacts[m.id]; if(!o || !m.id) return '';
    var h = Object.keys(o.c).map(function(e){ return '<button type="button" class="mc-rx' + (o.mine === e ? ' on' : '') + '" data-rx="' + m.id + '" data-e="' + esc(e) + '">' + esc(e) + (o.c[e] > 1 ? ' <small>' + o.c[e] + '</small>' : '') + '</button>'; }).join('');
    return h ? '<div class="mc-rxs">' + h + '</div>' : '';
  }
  window.mkReact = function(id, e){
    if(!cur || !id) return; gClose();
    if(!cur.reacts) cur.reacts = {};
    var o = cur.reacts[id] || (cur.reacts[id] = { c:{}, mine:'' });
    if(o.mine){ o.c[o.mine] = (o.c[o.mine] || 1) - 1; if(o.c[o.mine] <= 0) delete o.c[o.mine]; }
    if(o.mine === e) o.mine = ''; else { o.mine = e; o.c[e] = (o.c[e] || 0) + 1; }
    cur.rxJson = JSON.stringify(cur.reacts); renderMsgs(true);
    api('react', { room:cur.room, id:id, emoji:e });
  };
  function openMsgSheet(id){
    var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(!m) return;
    var mine = m.role === 'user' && String(m.phone) === String((session() || {}).phone), st = isStar(id);
    if(!mine && myUidIn(m) && m.name) profName[myUidIn(m)] = m.name;
    gSheet('Message',
      '<div class="mg-rxrow">' + EMO_QUICK.map(function(e){ return '<button type="button" class="mg-rx" onclick="mkReact(' + id + ',\'' + e + '\')">' + e + '</button>'; }).join('') + '<button type="button" class="mg-rx" aria-label="Plus d’émojis" onclick="mkReactMore(' + id + ')">＋</button></div>'
      + gItem('↩️', 'Répondre', '', "mkMsgAct('reply'," + id + ")")
      + ((!m.kind || m.kind === 'text') ? gItem('📋', 'Copier le texte', '', "mkMsgAct('copy'," + id + ")") : '')
      + ((mine && (!m.kind || m.kind === 'text') && m.id && !m.pending && Date.now() - m.ts < 24 * 3600000) ? gItem('✏️', 'Modifier', 'Dans les 24 heures', 'mkEditOpen(' + id + ')') : '')
      + gItem('➡️', 'Transférer', 'Vers une autre discussion', "mkMsgAct('fwd'," + id + ")")
      + gItem(st ? '☆' : '⭐', st ? 'Retirer des importants' : 'Marquer comme important', 'Visible dans « Messages importants »', "mkMsgAct('star'," + id + ")")
      + ((isGrp(cur.room) && canDo('pin')) ? gItem('📌', (cur.pinned && cur.pinned.id === id) ? 'Désépingler' : 'Épingler en haut du groupe', 'Administrateur', "mkMsgAct('pin'," + id + ")") : '')
      + ((!mine && m.role === 'user' && myUidIn(m)) ? gItem('⚑', 'Signaler ce message', 'Prévient l’administrateur', "mkReportOpen('" + esc(myUidIn(m)) + "'," + id + ")") + gItem('🚫', 'Bloquer ' + (m.name || 'cet enseignant'), 'Plus de messages de sa part', "mkBlockUser('" + esc(myUidIn(m)) + "')") : '')
      + ((mine || (sum && sum.owner) || (isGrp(cur.room) && canDo('del'))) ? gItem('🗑', 'Supprimer pour tous', (!mine ? 'Administrateur' : ''), "mkMsgAct('del'," + id + ")", true) : ''));
  }
  window.mkMsgAct = function(act, id){
    var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(!m) return;
    if(act === 'reply'){ gClose(); setReply(m); }
    else if(act === 'copy'){
      gClose(); var t = m.text || '';
      try{ navigator.clipboard.writeText(t); }catch(e){ var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); }catch(e2){} a.remove(); }
    }
    else if(act === 'star'){
      var l = starList(), i = -1; l.forEach(function(x, k){ if(x.id === id) i = k; });
      if(i >= 0) l.splice(i, 1); else l.push({ id:id, name:m.role === 'admin' ? 'Administrateur' : m.name, text:previewTxt(m).slice(0, 160), ts:m.ts });
      try{ localStorage.setItem(starKey(), JSON.stringify(l.slice(-100))); }catch(e){}
      gClose(); renderMsgs(true);
    }
    else if(act === 'pin'){
      var on = !(cur.pinned && cur.pinned.id === id); gClose();
      api('msg-pin', { room:cur.room, id:id, on:on }).then(function(j){ if(j && j.ok){ cur.pinned = on ? m : null; showPin(); renderMsgs(true); } else alert((j && j.error) || 'Impossible.'); });
    }
    else if(act === 'del'){
      if(!confirm('Supprimer ce message pour tout le monde ?')) return; gClose();
      var room = cur.room; cur.msgs = cur.msgs.filter(function(x){ return x.id !== id; }); renderMsgs(true);
      api('msg-delete', { room:room, id:id });
    }
    else if(act === 'fwd'){
      var tg = []; if(isJoined() && cur.room !== 'group') tg.push(['👥', gMeta('group').title, 'group']);
      ((sum && sum.groups) || []).forEach(function(g){ if('g:' + g.id !== cur.room) tg.push(['👥', g.name, 'g:' + g.id]); });
      if(cur.room !== 'admin') tg.push(['🛟', 'Administrateur', 'admin']);
      ((sum && sum.dms) || []).forEach(function(d){ if('dm:' + d.id !== cur.room) tg.push(['💬', d.name || dmNames[d.id] || 'Collègue', 'dm:' + d.id]); });
      gSheet('Transférer vers…', tg.length ? tg.map(function(x){ return gItem(x[0], x[1], '', "mkFwd('" + x[2] + "'," + id + ")"); }).join('') : '<div class="mg-empty">Aucune autre discussion.</div>');
    }
  };
  window.mkFwd = function(room, id){
    var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(!m) return; gClose();
    var txt = '↪️ ' + ((m.kind && m.kind !== 'text') ? previewTxt(m) : (m.text || ''));
    api('send', { room:room, text:txt.slice(0, 1500), k:'f' + Date.now().toString(36) }).then(function(j){ alert(j && j.ok ? 'Message transféré ✓' : ((j && j.error) || 'Transfert impossible.')); });
  };
  window.mkStarList = function(){
    var l = starList().slice().reverse();
    gSheet('Messages importants', l.length ? l.map(function(x){ return gItem('⭐', x.name || 'Message', x.text, "mkStarGo(" + x.id + ")"); }).join('') : '<div class="mg-empty">Touche un message, puis « Marquer comme important ».</div>');
  };
  /* Export de la discussion : fichier texte (partage direct si le téléphone le permet, sinon téléchargement) */
  window.mkExport = function(){
    if(!session() || !cur) return; var room = cur.room;
    api('export', { room:room, clr:getClr(room) }).then(function(j){
      if(!j || !j.ok){ alert((j && j.error) || 'Export impossible pour le moment.'); return; }
      return Promise.resolve(j.text).then(function(txt){
        var name = 'Mr-KINVOS-' + String(j.title || 'discussion').replace(/[^A-Za-z0-9À-ÿ\-]+/g, '-').slice(0, 40) + '.txt';
        var blob = new Blob(['\ufeff' + txt], { type:'text/plain;charset=utf-8' });
        try{
          var f = new File([blob], name, { type:'text/plain' });
          if(navigator.canShare && navigator.canShare({ files:[f] })){ navigator.share({ files:[f], title:name }).catch(function(){}); return; }
        }catch(e){}
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
        setTimeout(function(){ try{ URL.revokeObjectURL(a.href); a.remove(); }catch(e){} }, 1500);
      });
    }).catch(function(){ alert('Export impossible. Vérifie ta connexion.'); });
  };
  window.mkStarGo = function(id){ gClose(); try{ jumpTo(id); }catch(e){} };
  /* ===== Stickers : envoyés comme un texte « [Sticker : …] », dessinés à l'affichage ===== */
  var STK = [['@logo','Mr KINVOS te salue !','#0A6CF0'],['@logo','Mr KINVOS : Bravo !','#F59E0B'],['@logo','Mr KINVOS : Merci !','#059669'],['@logo','Mr KINVOS : Bon courage !','#DC2626'],['@logo','Mr KINVOS : Bonne classe !','#16A34A'],['@logo','Mr KINVOS : Fiche prête !','#0D9488'],['@logo','Mr KINVOS : Excellent !','#7C3AED'],['@logo','Mr KINVOS : Bien reçu','#2563EB'],['@logo','Mr KINVOS : Bonne rentrée !','#EA580C'],['@logo','Mr KINVOS : Bonne nuit','#3730A3'],['@logo','Mr KINVOS : À bientôt !','#0891B2'],['@logo','Mr KINVOS : Félicitations !','#D97706'],['@logo','Mr KINVOS : Bon week-end !','#DB2777'],['@logo','Mr KINVOS : Je suis là !','#0646B8'],['👏','Bravo !','#F59E0B'],['🏆','Félicitations !','#D97706'],['🌟','Excellent !','#7C3AED'],['👍','Bien reçu','#0A6CF0'],['👋','Bonjour !','#0891B2'],['🌙','Bonne nuit','#3730A3'],['🙏','Merci beaucoup','#059669'],['💪','Bon courage !','#DC2626'],['📚','Bonne préparation','#2563EB'],['🍎','Bonne classe !','#16A34A'],['✏️','Au travail !','#EA580C'],['📝','Fiche prête !','#0D9488'],['🤔','J’ai une question','#9333EA'],['✅','C’est fait','#15803D'],['🎉','Bon week-end !','#DB2777'],['🎂','Joyeux anniversaire','#BE185D'],['🤲','Prompt rétablissement','#0E7490'],['😂','Trop drôle !','#CA8A04'],['🎓','Bonne année scolaire','#1D4ED8'],['📖','On révise ?','#7C2D12'],['🧑‍🏫','Bon cours !','#0F766E'],['🤝','Merci pour l’aide','#047857'],['👌','C’est parfait','#4D7C0F'],['😊','Avec plaisir','#C026D3']];
  function stkText(x){ return '[Sticker : ' + x[1] + ']'; }
  function stkHtml(x){ return '<span class="mc-stk" role="img" aria-label="Sticker ' + esc(x[1]) + '"><i' + (x[0] === '@logo' ? ' class="lg"><img src="' + MK_LOGO + '" alt="" draggable="false">' : '>' + x[0]) + '</i><b style="background:' + x[2] + '">' + esc(x[1]) + '</b></span>'; }
  function stkOf(t){ for(var i = 0; i < STK.length; i++) if(t === stkText(STK[i])) return STK[i]; return null; }
  function stkSend(i){
    var ta = document.getElementById('mcTa'); if(!ta || !STK[i]) return;
    var draft = ta.value; ta.value = stkText(STK[i]); send();
    ta.value = draft; ta.dispatchEvent(new Event('input'));
    var p = document.getElementById('mcEmo'); if(p) p.remove();
  }
  function emoRecent(){ return lsGet('mkEmoRecent', []); }
  function emoPanel(onPick, onStk){
    var d = document.createElement('div'); d.className = 'mc-emo-p';
    var tabs = document.createElement('div'); tabs.className = 'et';
    var grid = document.createElement('div'); grid.className = 'eg';
    var cats = (emoRecent().length ? [['🕘','Récents', emoRecent().join(' ')]] : []).concat(EMO_CATS);
    function show(i){
      grid.classList.toggle('stk', i === cats.length);
      grid.innerHTML = i === cats.length ? STK.map(function(x, n){ return '<button type="button" data-s="' + n + '">' + stkHtml(x) + '</button>'; }).join('') : cats[i][2].split(' ').map(function(e){ return '<button type="button" data-e="' + e + '">' + e + '</button>'; }).join('');
      grid.scrollTop = 0;
      Array.prototype.forEach.call(tabs.children, function(b, j){ b.classList.toggle('on', Number(b.getAttribute('data-c')) === i); });
    }
    var seg = document.createElement('div'); seg.className = 'es';
    function mode(stk){ seg.children[0].classList.toggle('on', !stk); seg.children[1].classList.toggle('on', stk); tabs.style.display = stk ? 'none' : ''; show(stk ? cats.length : 0); }
    if(onStk){ seg.innerHTML = '<button type="button">Émojis</button><button type="button">Stickers</button>'; seg.children[0].onclick = function(){ mode(false); }; seg.children[1].onclick = function(){ mode(true); }; }
    tabs.innerHTML = cats.map(function(c, i){ return '<button type="button" data-c="' + i + '" aria-label="' + c[1] + '">' + c[0] + '</button>'; }).join('');
    tabs.onclick = function(ev){ var b = ev.target.closest('[data-c]'); if(b) show(Number(b.getAttribute('data-c'))); };
    grid.onclick = function(ev){
      var k = ev.target.closest('[data-s]'); if(k){ onStk(Number(k.getAttribute('data-s'))); return; }
      var b = ev.target.closest('[data-e]'); if(!b) return; var e = b.getAttribute('data-e');
      lsSet('mkEmoRecent', [e].concat(emoRecent().filter(function(x){ return x !== e; })).slice(0, 24));
      onPick(e);
    };
    if(onStk) d.appendChild(seg); d.appendChild(tabs); d.appendChild(grid); if(onStk) mode(false); else show(0);
    return d;
  }
  function toggleEmoji(){
    var old = document.getElementById('mcEmo'); if(old){ old.remove(); return; }
    var fo = document.getElementById('mcForm'), ta = document.getElementById('mcTa'); if(!fo || !ta) return;
    ta.blur();
    var d = emoPanel(function(e){ var p = ta.selectionStart, q = ta.selectionEnd; ta.value = ta.value.slice(0, p) + e + ta.value.slice(q); ta.selectionStart = ta.selectionEnd = p + e.length; ta.dispatchEvent(new Event('input')); }, stkSend);
    d.id = 'mcEmo';
    fo.parentNode.insertBefore(d, fo);
  }
  window.mkReactMore = function(id){
    gSheet('Réagir', '<div id="mkRxAll"></div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
    var box = document.getElementById('mkRxAll'); if(box) box.appendChild(emoPanel(function(e){ window.mkReact(id, e); }));
  };
  function openAttach(){
    var grp = !!(cur && isGrp(cur.room)), known = !!(cur && cur.gperm && cur.gperm.can);
    /* droits du groupe pas encore reçus (réseau lent) : on propose tout, le serveur refusera si besoin */
    var gm = !grp || !known || canDo('media'), gp = grp && (!known || canDo('poll'));
    var inner = (gm ? gItem('🖼️', 'Photo', 'Galerie ou appareil photo', "mkAttGo('photo')")
      + gItem('📄', 'Document', 'PDF, Word, Excel, PowerPoint, texte (3 Mo max)', "mkAttGo('doc')") : '')
      + (gp ? gItem('📊', 'Sondage', 'Pose une question au groupe', "mkAttGo('poll')") : '');
    inner += gItem('⏱', 'Messages temporaires', cur ? 'Actuellement : ' + ttlLabel(ttlOf(cur.room)).toLowerCase() : '', "mkTtlOpen()");
    if(!gm && !gp) inner = '<p class="mg-p">Dans ce groupe, seuls les administrateurs peuvent envoyer des photos, documents ou sondages.</p><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>';
    gSheet('Envoyer', inner);
  }
  window.mkAttGo = function(k){
    gClose();
    if(k === 'photo'){ var f = document.getElementById('mcFile'); if(f) f.click(); }
    else if(k === 'doc'){ var d = document.getElementById('mcDoc'); if(d) d.click(); }
    else if(k === 'poll'){
      gSheet('Nouveau sondage', '<div class="mg-form"><input id="mpQ" maxlength="200" placeholder="Ta question"><input class="mpo" maxlength="80" placeholder="Choix 1"><input class="mpo" maxlength="80" placeholder="Choix 2"><input class="mpo" maxlength="80" placeholder="Choix 3 (facultatif)"><input class="mpo" maxlength="80" placeholder="Choix 4 (facultatif)"><button type="button" class="mg-go" style="width:100%;padding:13px;margin-top:6px" onclick="mkPollSend()">Publier le sondage</button></div>');
    }
  };
  window.mkPollSend = function(){
    var q = (document.getElementById('mpQ') || {}).value || '', o = Array.prototype.map.call(document.querySelectorAll('#mkGopt .mpo'), function(i){ return i.value.trim(); }).filter(Boolean);
    if(!q.trim() || o.length < 2){ alert('Écris la question et au moins 2 choix.'); return; }
    var room = cur.room; gClose();
    api('send', { room:room, kind:'poll', question:q, options:o, k:'p' + Date.now().toString(36) }).then(function(j){
      if(j && j.ok && j.message && cur && cur.room === room){ if(!cur.msgs.some(function(m){ return m.id === j.message.id; })) cur.msgs.push(j.message); cur.stick = true; renderMsgs(true); }
      else alert((j && j.error) || 'Sondage non envoyé.');
    });
  };
  var DOC_MIME = { pdf:'application/pdf', doc:'application/msword', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls:'application/vnd.ms-excel', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt:'application/vnd.ms-powerpoint', pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt:'text/plain', csv:'text/csv' };
  function sendDoc(file){
    if(!cur || !file) return;
    var ext = (file.name.split('.').pop() || '').toLowerCase(), mime = DOC_MIME[ext];
    if(!mime){ alert('Format non pris en charge (PDF, Word, Excel, PowerPoint, texte).'); return; }
    if(file.size > 3 * 1024 * 1024){ alert('Document trop volumineux (3 Mo maximum).'); return; }
    var blob = new Blob([file], { type:mime }), s = session(), room = cur.room, k = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var tmp = { id:0, k:k, phone:s.phone, role:'user', name:myName(), text:file.name.slice(0, 120), ts:Date.now(), pending:true, kind:'file', local:URL.createObjectURL(blob) };
    cur.msgs.push(tmp); cur.stick = true; renderMsgs(true);
    function fail(msg){ if(cur && cur.room === room){ var i = cur.msgs.indexOf(tmp); if(i >= 0) cur.msgs.splice(i, 1); renderMsgs(true); } alert(msg || 'Envoi impossible. Vérifie ta connexion.'); }
    upload(blob, 'file').then(function(j){
      if(!(j && j.ok)) return fail(j && j.error);
      return api('send', { room:room, kind:'file', media:j.id, text:tmp.text, k:k }).then(function(r){
        if(r && r.ok && r.message){ if(cur && cur.room === room){ var i = cur.msgs.indexOf(tmp); if(i >= 0 && !cur.msgs.some(function(m){ return m.id === r.message.id; })) cur.msgs[i] = r.message; else if(i >= 0) cur.msgs.splice(i, 1); setSeen(room, r.message.id); renderMsgs(true); } }
        else fail(r && r.error);
      });
    }).catch(function(){ fail(); });
  }
  function gSheet(title, inner){
    gClose();
    var o = document.createElement('div'); o.id = 'mkGopt';
    o.onclick = function(e){ if(e.target === o) gClose(); };
    o.innerHTML = '<div class="mg-sheet"><div class="mg-grab"></div><h3>' + esc(title) + '</h3>' + inner + '</div>';
    document.body.appendChild(o);
  }
  function gItem(ic, label, sub, act, danger){
    return '<button type="button" class="mg-it' + (danger ? ' mg-danger' : '') + '" onclick="' + act + '"><i>' + ic + '</i><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';
  }
  window.mkGroupRules = function(){
    gSheet('Règles du groupe',
      '<ul class="mg-rules"><li>Reste respectueux(se) envers tous les collègues.</li><li>Partage des astuces, des questions et des retours utiles sur l’enseignement.</li><li>Pas de publicité, de spam ni de liens sans rapport avec l’école.</li><li>Ne partage pas d’informations personnelles (numéro, code d’accès) ni de données d’élèves.</li><li>L’administrateur peut suspendre l’accès au groupe (durée limitée ou définitive) en cas de non-respect.</li></ul><button type="button" class="mg-back" onclick="mkGroupOpts()">Retour</button>');
  };
  /* ===== Groupes (12/2026) : photo, nom, description, membres, rôles, droits, invitations, recherche ===== */
  var gInfo = null, gMem = null, gMemAt = 0, gEditPhoto, gNewPhoto = null;
  function mediaSrc(id){ return '/api/chat-media?id=' + encodeURIComponent(id); }
  function gAv(meta){ return meta && meta.photo ? '<img src="' + esc(mediaSrc(meta.photo)) + '" alt="">' : (meta && meta.official ? '<img src="' + MK_LOGO + '" alt="">' : '👥'); }
  function canDo(k){ return !!(cur && cur.gperm && cur.gperm.can && cur.gperm.can[k]); }
  function gBack(){ return '<button type="button" class="mg-back" onclick="mkGroupOpts()">Retour</button>'; }
  function gOwnerNow(){ return !!((sum && sum.owner) || isOwner()); }
  function gFmtUntil(ts){ var d = new Date(ts), p = function(n){ return String(n).padStart(2, '0'); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' à ' + p(d.getHours()) + 'h' + p(d.getMinutes()); }
  var G_DURS = [[60, '1 heure'], [1440, '24 heures'], [10080, '7 jours'], [43200, '30 jours'], [0, 'Sans limite']];
  /* droits, nom, photo et nombre de membres renvoyés par le serveur avec chaque lecture du groupe */
  function applyPerm(gp){
    if(!cur || !gp) return;
    var key = JSON.stringify(gp); if(key === cur.gpJson) return; cur.gpJson = key;
    cur.gperm = gp; cur.gmeta = { name:gp.name, photo:gp.photo, members:gp.members };
    var t = document.querySelector('#mkChat .mc-t b'); if(t) t.textContent = gp.name;
    var av = document.querySelector('#mkChat .mc-av'); if(av) av.innerHTML = gAv({ photo:gp.photo, official:cur.room === 'group' });
    cur.baseSub = gp.members + ' membre' + (gp.members > 1 ? 's' : ''); updPres();
    var fo = document.getElementById('mcForm');
    if(fo){
      var canW = !!(gp.can && gp.can.send), ro = document.getElementById('mcRO');
      fo.style.display = canW ? '' : 'none';
      if(!canW && !ro){ ro = document.createElement('div'); ro.id = 'mcRO'; ro.className = 'mc-note'; fo.parentNode.insertBefore(ro, fo.nextSibling); }
      if(ro){ ro.textContent = gp.susp ? 'Ce groupe est suspendu par l’administrateur' + (gp.susp > 0 ? ' jusqu’au ' + gFmtUntil(gp.susp) : '') + ' : lecture seule.' : 'Seuls les administrateurs peuvent écrire dans ce groupe.'; ro.style.display = canW ? 'none' : ''; }
      var at = document.getElementById('mcAtt'), mi = document.getElementById('mcMic');
      if(at) at.style.display = (gp.can.media || gp.can.poll) ? '' : 'none';
      if(mi) mi.style.display = gp.can.media ? '' : 'none';
    }
    var o = document.getElementById('mcMsgs'); if(o && cur.msgs) renderMsgs(true);
  }
  function gSetLocal(g){   /* met à jour le nom / la photo dans les listes après une modification */
    if(!g) return;
    if(g.official){ if(sum) sum.official = g; }
    else if(sum && sum.groups){ sum.groups.forEach(function(x){ if(x.id === g.id){ x.name = g.name; x.photo = g.photo; x.descr = g.descr; } }); }
    if(cur && isGrp(cur.room) && gMeta(cur.room).id === (g.official ? 'official' : g.id)){
      var t = document.querySelector('#mkChat .mc-t b'); if(t) t.textContent = g.name;
      var av = document.querySelector('#mkChat .mc-av'); if(av) av.innerHTML = gAv(g);
      cur.gmeta = { name:g.name, photo:g.photo, members:g.members }; cur.gpJson = '';
    }
    var box = document.getElementById('mkInbox'), s = session(); if(box && s && !(document.getElementById('mkQ') || {}).value) paint(box, s);
  }

  /* ----- Infos du groupe (écran principal des options) ----- */
  window.mkGroupOpts = function(){
    if(!cur || !isGrp(cur.room)) return;
    var room = cur.room, m = gMeta(room);
    gSheet('Infos du groupe', '<div class="mg-empty">Chargement…</div>');
    api('g-info', { gid:gKey(room) }).then(function(j){
      if(!cur || cur.room !== room || !document.getElementById('mkGopt')) return;
      if(!(j && j.ok)){ gSheet(m.title, '<div class="mg-empty">' + esc((j && j.error) || 'Impossible de charger les infos du groupe.') + '</div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>'); return; }
      gInfo = j; renderGInfo();
    }).catch(function(){ gSheet(m.title, '<div class="mg-empty">Impossible de charger les infos. Vérifie ta connexion.</div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>'); });
  };
  function renderGInfo(){
    if(!gInfo || !cur) return;
    var j = gInfo, g = j.group, me = j.me || {}, can = me.can || {}, room = cur.room, sil = groupSilent(room), c = j.counts || {};
    var d = g.created ? new Date(g.created).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' }) : '';
    var head = '<div class="gi-head"><span class="gi-av">' + gAv(g) + '</span>' + (can.info ? '<label class="gi-cam">📷 ' + (g.photo ? 'Changer' : 'Ajouter') + ' la photo du groupe<input type="file" accept="image/*" hidden onchange="mkGQuickPhoto(this)"></label>' : '') + '<b class="gi-nm">' + esc(g.name) + '</b><small>' + (g.official ? 'Groupe officiel' : 'Groupe') + ' · ' + g.members + ' membre' + (g.members > 1 ? 's' : '') + '</small>'
      + (g.descr ? '<p class="gi-ds">' + linkify(g.descr) + '</p>' : '') + (d ? '<small class="gi-cr">Créé le ' + esc(d) + '</small>' : '') + '</div>';
    var it = [];
    it.push(gItem('👥', 'Membres', g.members + ' enseignant' + (g.members > 1 ? 's' : '') + (me.admin ? ' · tu es admin' : ''), 'mkGMembers()'));
    if(can.add) it.push(gItem('➕', 'Ajouter des membres', 'Par identifiant ou par nom', 'mkGAdd()'));
    if(can.link) it.push(gItem('🔗', 'Lien d’invitation', 'Copier, partager, réinitialiser', 'mkGInvite()'));
    if(can.approve && j.pendingCount) it.push(gItem('✋', 'Demandes d’adhésion', j.pendingCount + ' en attente', 'mkGMembers()'));
    it.push(gItem('🖼️', 'Médias, documents et liens', (c.images || 0) + ' photo' + ((c.images || 0) > 1 ? 's' : '') + ' · ' + (c.files || 0) + ' document' + ((c.files || 0) > 1 ? 's' : ''), 'mkGMedia()'));
    it.push(gItem('⭐', 'Messages importants', 'Ceux que tu as marqués', 'mkStarList()'));
    it.push(gItem('📤', 'Exporter la discussion', 'Fichier texte à enregistrer ou partager', 'mkExport()'));
    it.push(gItem(sil ? '🔕' : '🔔', 'Notifications du groupe', sil ? 'Silencieux : touche pour réactiver' : 'Actives : touche pour mettre en silencieux', 'mkGroupSilent()'));
    it.push(gItem('🟢', 'Statut en ligne', sum && sum.hidden ? 'Masqué : touche pour l’afficher' : 'Visible : touche pour le masquer', 'mkPresToggle()'));
    if(can.suspend){
      if(g.susp) it.push(gItem('▶️', 'Rétablir le groupe', 'Suspendu' + (g.susp > 0 ? ' jusqu’au ' + gFmtUntil(g.susp) : ' sans limite') + ' : touche pour rendre l’écriture à tous', 'mkGSuspend()'));
      else it.push(gItem('⏸️', 'Suspendre le groupe', 'Lecture seule pour les membres, durée au choix', 'mkGSuspend()', true));
    }
    if(can.settings) it.push(gItem('⚙️', 'Droits des membres', 'Qui peut écrire, envoyer des fichiers, ajouter…', 'mkGRights()'));
    if(can.info) it.push(gItem('✏️', 'Modifier le groupe', 'Nom, photo, description, visibilité', 'mkGEdit()'));
    it.push(gItem('📜', 'Règles du groupe', 'Ce qui est permis et ce qui ne l’est pas', 'mkGroupRules()'));
    if(!g.official && me.joined) it.push(gItem('🚪', 'Quitter le groupe', 'Un admin devra t’ajouter pour revenir', 'mkGLeave()', true));
    if(!g.official && gOwnerNow()) it.push(gItem('🗑', 'Supprimer le groupe', 'Efface le groupe et tous ses messages', 'mkGDelete()', true));
    gSheet('Infos du groupe', head + it.join('') + '<button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
  }
  window.mkGroupSilent = function(){
    var s = session(); if(!s || !cur) return;
    var k = silentKey(cur.room);
    try{ if(groupSilent(cur.room)){ localStorage.removeItem(k); syncPush('sil:' + cur.room, '0'); } else { localStorage.setItem(k, '1'); syncPush('sil:' + cur.room, '1'); } }catch(e){}
    renderGInfo(); try{ updateBar(); var b = document.getElementById('mkInbox'); if(b) paint(b, s); }catch(e){}
  };

  /* ----- Suspendre / rétablir le groupe (administrateur) ----- */
  window.mkGSuspend = function(){
    if(!cur || !gInfo || !gInfo.group) return;
    var g = gInfo.group;
    if(g.susp){
      gSheet('Groupe suspendu', '<p class="mg-p">Les membres peuvent lire mais plus écrire' + (g.susp > 0 ? ' jusqu’au ' + esc(gFmtUntil(g.susp)) : '') + '.</p><button type="button" class="mg-go" style="width:100%;padding:13px" onclick="mkGSuspendGo(-1)">▶️ Rétablir le groupe maintenant</button>' + gBack());
      return;
    }
    gSheet('Suspendre le groupe', '<p class="mg-p">Pendant la suspension, les membres peuvent lire mais ne peuvent plus écrire. Toi seul peux encore écrire. Choisis la durée :</p>'
      + G_DURS.map(function(x){ return '<button type="button" class="mg-btn mg-sec" onclick="mkGSuspendGo(' + x[0] + ')">' + esc(x[1]) + '</button>'; }).join('') + gBack());
  };
  window.mkGSuspendGo = function(mins){
    if(!cur) return; var room = cur.room, on = mins >= 0;
    api('g-suspend', { gid:gKey(room), on:on, minutes: on ? mins : 0 }).then(function(j){
      if(!(j && j.ok)){ alert((j && j.error) || 'Impossible.'); return; }
      if(gInfo){ gInfo.group = j.group; }
      if(cur && cur.room === room){ cur.gpJson = ''; try{ poll(); }catch(e){} }
      renderGInfo();
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };

  /* ----- Gestion des utilisateurs (administrateur) : liste, blocage temporaire dans le groupe, désactivation, suppression ----- */
  var uList = [], uQ = '', uT = null, uMore = false;
  window.mkUsers = function(){
    if(!gOwnerNow()) return;
    uQ = ''; uList = [];
    gSheet('Utilisateurs', '<input class="mg-in" id="muQ" type="search" placeholder="Chercher par nom ou identifiant" autocomplete="off" oninput="mkUsersFind(this.value)"><div class="mg-list" id="muRes"><div class="mg-empty">Chargement…</div></div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
    uLoad(false);
  };
  window.mkUsersFind = function(v){ clearTimeout(uT); uT = setTimeout(function(){ uQ = String(v || '').trim(); uLoad(false); }, 300); };
  function uLoad(more){
    var box = document.getElementById('muRes'); if(!box) return;
    if(!more) box.innerHTML = '<div class="mg-empty">Chargement…</div>';
    api('u-list', { q:uQ, offset: more ? uList.length : 0 }).then(function(j){
      if(!document.getElementById('muRes')) return;
      if(!(j && j.ok)){ document.getElementById('muRes').innerHTML = '<div class="mg-empty">' + esc((j && j.error) || 'Impossible de charger la liste.') + '</div>'; return; }
      uList = more ? uList.concat(j.users || []) : (j.users || []); uMore = !!j.more; uDraw(j.total);
    }).catch(function(){ var b = document.getElementById('muRes'); if(b) b.innerHTML = '<div class="mg-empty">Impossible. Vérifie ta connexion.</div>'; });
  }
  function uState(u){
    if(!u.active) return 'Compte désactivé';
    if(u.blocked) return u.until > 0 ? 'Bloqué dans le groupe jusqu’au ' + gFmtUntil(u.until) : 'Retiré du groupe';
    return '';
  }
  function uDraw(total){
    var box = document.getElementById('muRes'); if(!box) return;
    box.innerHTML = (uList.map(function(u, i){
      var st = uState(u);
      return '<div class="mg-mb"' + (u.owner || u.me ? '' : ' onclick="mkUser(' + i + ')"') + '><span class="mg-pic" style="background:' + (st ? '#9AA4B2' : colorFor(u.name)) + '">' + esc((u.name.trim().charAt(0) || '?').toUpperCase()) + '</span><span class="mg-nm"><b>' + esc(u.name) + (u.me ? ' <em>(toi)</em>' : '') + '</b><small class="mg-pr">' + esc(st || u.id) + '</small></span>' + (u.owner ? '<i class="gm-tag own">Administrateur</i>' : '') + '</div>';
    }).join('') || '<div class="mg-empty">Aucun utilisateur trouvé.</div>')
      + (uMore ? '<button type="button" class="mg-back" onclick="mkUsersMore()">Afficher la suite</button>' : '')
      + (total ? '<p class="mg-p" style="text-align:center">' + total + ' compte' + (total > 1 ? 's' : '') + '</p>' : '');
  }
  window.mkUsersMore = function(){ uLoad(true); };
  window.mkUser = function(i){
    var u = uList[i]; if(!u) return;
    var st = uState(u), it = '';
    it += u.blocked ? gItem('🔊', 'Rétablir dans le groupe', '', 'mkUserRestore(' + i + ')') : gItem('⛔', 'Bloquer dans le groupe', 'Pour une durée au choix ou sans limite', 'mkUserBlock(' + i + ')', true);
    it += gItem(u.active ? '⏸️' : '▶️', u.active ? 'Désactiver le compte' : 'Réactiver le compte', u.active ? 'Il ne pourra plus se connecter' : 'Il pourra de nouveau se connecter', 'mkUserActive(' + i + ')', u.active);
    it += gItem('🗑️', 'Supprimer le compte', 'Définitif : compte, profil et groupes effacés', 'mkUserDelete(' + i + ')', true);
    gSheet(u.name, '<p class="mg-p">' + esc(u.id) + (st ? ' · ' + esc(st) : '') + '</p>' + it + '<button type="button" class="mg-back" onclick="mkUsers()">Retour</button>');
  };
  window.mkUserBlock = function(i){
    var u = uList[i]; if(!u) return;
    gSheet('Bloquer ' + u.name, '<p class="mg-p">Il ne pourra plus lire ni écrire dans le groupe officiel pendant la durée choisie. Tu peux le rétablir à tout moment.</p>'
      + G_DURS.map(function(x){ return '<button type="button" class="mg-btn' + (x[0] ? ' mg-sec' : '') + '" onclick="mkUserBlockGo(' + i + ',' + x[0] + ')">' + (x[0] ? 'Bloquer ' + esc(x[1]) : 'Retirer sans limite') + '</button>'; }).join('')
      + '<button type="button" class="mg-back" onclick="mkUser(' + i + ')">Annuler</button>');
  };
  function uAct(action, extra, i, patchFn){
    api(action, extra).then(function(j){
      if(j && j.ok){ if(patchFn) patchFn(uList[i], j); window.mkUser(i); } else alert((j && j.error) || 'Impossible.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  }
  window.mkUserBlockGo = function(i, mins){
    var u = uList[i]; if(!u) return;
    uAct('g-remove', { gid:'official', uid:u.id, minutes:mins }, i, function(x, j){ x.blocked = true; x.until = j.until || 0; });
  };
  window.mkUserRestore = function(i){
    var u = uList[i]; if(!u) return;
    uAct('g-restore', { gid:'official', uid:u.id }, i, function(x){ x.blocked = false; x.until = 0; });
  };
  window.mkUserActive = function(i){
    var u = uList[i]; if(!u) return;
    if(u.active && !confirm('Désactiver le compte de ' + u.name + ' ? Il ne pourra plus se connecter.')) return;
    uAct('u-active', { uid:u.id, active:!u.active }, i, function(x, j){ x.active = !!j.active; });
  };
  window.mkUserDelete = function(i){
    var u = uList[i]; if(!u) return;
    gSheet('Supprimer ' + u.name, '<p class="mg-p">Cette action est <b>définitive</b> : le compte, le profil, les photos, les contacts et les groupes de cette personne seront effacés. Ses anciens messages seront vidés. Les paiements sont conservés.</p>'
      + '<input class="mg-in" id="muDc" type="text" placeholder="Écris SUPPRIMER pour confirmer" autocomplete="off" autocapitalize="characters">'
      + '<p class="mg-p" id="muDm" style="color:#D93025;margin:0"></p>'
      + '<button type="button" class="mg-btn" id="muDgo" onclick="mkUserDeleteGo(' + i + ')">Supprimer définitivement</button>'
      + '<button type="button" class="mg-back" onclick="mkUser(' + i + ')">Annuler</button>');
  };
  window.mkUserDeleteGo = function(i){
    var u = uList[i], c = document.getElementById('muDc'), m = document.getElementById('muDm'), b = document.getElementById('muDgo'); if(!u || !c) return;
    if(c.value.trim().toUpperCase() !== 'SUPPRIMER'){ if(m) m.textContent = 'Écris le mot SUPPRIMER pour confirmer.'; return; }
    if(b){ b.disabled = true; b.textContent = 'Suppression…'; }
    api('u-delete', { uid:u.id, confirm:'SUPPRIMER' }).then(function(j){
      if(j && j.ok){ uList.splice(i, 1); window.mkUsers(); }
      else { if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; } if(m) m.textContent = (j && j.error) || 'Impossible.'; }
    }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; } if(m) m.textContent = 'Impossible. Vérifie ta connexion.'; });
  };

  /* ----- Membres, rôles, demandes ----- */
  window.mkGroupMembers = window.mkGMembers = function(){
    if(!cur) return; var room = cur.room;
    gSheet('Membres', '<div class="mg-empty">Chargement…</div>');
    api('g-members', { gid:gKey(room) }).then(function(j){
      if(!document.getElementById('mkGopt') || !cur || cur.room !== room) return;
      if(!(j && j.ok)){ gSheet('Membres', '<div class="mg-empty">' + esc((j && j.error) || 'Impossible de charger la liste.') + '</div>' + gBack()); return; }
      gMem = j; gMemAt = Date.now(); renderGMembers();
    }).catch(function(){ gSheet('Membres', '<div class="mg-empty">Impossible de charger la liste. Vérifie ta connexion.</div>' + gBack()); });
  };
  function roleTag(m){ return m.role === 'owner' ? '<i class="gm-tag own">Administrateur</i>' : (m.role === 'admin' ? '<i class="gm-tag">Admin</i>' : ''); }
  function renderGMembers(){
    var j = gMem; if(!j) return;
    var pend = (j.pending || []).map(function(p){
      return '<div class="mg-mb"><span class="mg-pic" style="background:' + colorFor(p.name) + '">' + esc(p.name.charAt(0).toUpperCase()) + '</span><span class="mg-nm"><b>' + esc(p.name) + '</b><small class="mg-pr">Demande d’adhésion</small></span>'
        + '<button type="button" class="mg-go" data-u="' + esc(p.id) + '" onclick="mkGApprove(this,1)">✓</button><button type="button" class="mg-go gm-no" data-u="' + esc(p.id) + '" onclick="mkGApprove(this,0)">✕</button></div>';
    }).join('');
    var rows = (j.members || []).map(function(m, i){
      var ini = (m.name.trim().charAt(0) || '?').toUpperCase();
      return '<div class="mg-mb" data-i="' + i + '" onclick="mkGMem(' + i + ')"><span class="mg-pic" data-av="' + esc(m.id || '') + '" style="background:' + colorFor(m.name) + '">' + esc(ini) + '</span><span class="mg-nm"><b>' + esc(m.name) + (m.me ? ' <em>(toi)</em>' : '') + '</b>'
        + (m.me ? '' : '<small class="mg-pr' + (presOn(liveAgo(m.ago, gMemAt)) ? ' on' : '') + '">' + presTxt(liveAgo(m.ago, gMemAt)) + '</small>') + '</span>' + roleTag(m) + '</div>';
    }).join('');
    var rem = (j.removed || []).length ? '<div class="mk-gt" style="margin:12px 0 6px">Bloqués ou retirés du groupe</div>' + j.removed.map(function(p){
      return '<div class="mg-mb"><span class="mg-pic" style="background:#9AA4B2">' + esc((p.name || '?').charAt(0).toUpperCase()) + '</span><span class="mg-nm"><b>' + esc(p.name) + '</b><small class="mg-pr">' + (p.until > 0 ? 'Bloqué jusqu’au ' + esc(gFmtUntil(p.until)) : 'Retiré du groupe') + '</small></span><button type="button" class="mg-go" data-u="' + esc(p.id) + '" onclick="mkGRestore(this)">Rétablir</button></div>';
    }).join('') : '';
    gSheet('Membres (' + (j.total || 0) + ')', (pend ? '<div class="mk-gt" style="margin:6px 0">Demandes en attente</div>' + pend + '<div class="mk-gt" style="margin:10px 0 6px">Membres</div>' : '') + '<div class="mg-list">' + (rows || '<div class="mg-empty">Aucun membre.</div>') + '</div>' + rem + gBack());
  }
  window.mkGRestore = function(el){
    var id = el.getAttribute('data-u'); if(!id || !cur) return; el.disabled = true;
    api('g-restore', { gid:gKey(cur.room), uid:id }).then(function(j){
      if(j && j.ok) window.mkGMembers(); else { el.disabled = false; alert((j && j.error) || 'Impossible.'); }
    }).catch(function(){ el.disabled = false; alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkGApprove = function(el, yes){
    var id = el.getAttribute('data-u'); if(!id || !cur) return; el.disabled = true;
    api('g-approve', { gid:gKey(cur.room), uid:id, yes:!!yes }).then(function(j){
      if(j && j.ok) window.mkGMembers(); else { el.disabled = false; alert((j && j.error) || 'Impossible.'); }
    }).catch(function(){ el.disabled = false; alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkGMem = function(i){
    var j = gMem, m = j && j.members[i]; if(!m || !cur) return;
    var me = j.me || {}, off = cur.room === 'group', items = '';
    if(m.me){ return; }
    if(m.id) items += gItem('👤', 'Voir le profil', '', "mkProfileView('" + esc(m.id) + "')");
    if(m.id) items += '<button type="button" class="mg-it" data-id="' + esc(m.id) + '" data-n="' + esc(m.name) + '" onclick="mkDmGo(this)"><i>💬</i><span><b>Écrire en privé</b></span></button>';
    if(me.owner && m.role !== 'owner') items += gItem('🛡️', m.role === 'admin' ? 'Modifier les droits de cet admin' : 'Nommer admin du groupe', 'Choisis ce qu’il peut faire', 'mkGAdminEdit(' + i + ')');
    if(me.can && me.can.remove && m.role !== 'owner' && (off ? me.owner : (m.role !== 'admin' || me.owner))) items += gItem('⛔', off ? 'Bloquer ou retirer du groupe officiel' : 'Bloquer ou retirer du groupe', 'Pour une durée au choix ou sans limite', 'mkGRemove(' + i + ')', true);
    gSheet(m.name, (m.role !== 'member' ? '<p class="mg-p">' + (m.role === 'owner' ? 'Administrateur de la plateforme' : 'Admin du groupe') + '</p>' : '') + (items || '<div class="mg-empty">Aucune action possible.</div>') + '<button type="button" class="mg-back" onclick="mkGMembers()">Retour</button>');
  };
  window.mkGRemove = function(i){
    var m = gMem && gMem.members[i]; if(!m || !cur) return;
    var off = cur.room === 'group';
    gSheet('Bloquer ' + m.name, '<p class="mg-p">' + (off ? 'Il ne pourra plus lire ni écrire dans le groupe officiel' : 'Il n’aura plus accès à ce groupe') + ' pendant la durée choisie. Tu peux le rétablir à tout moment depuis la liste des membres.</p>'
      + G_DURS.map(function(x){ return '<button type="button" class="mg-btn' + (x[0] ? ' mg-sec' : '') + '" onclick="mkGRemoveGo(' + i + ',' + x[0] + ')">' + (x[0] ? 'Bloquer ' + esc(x[1]) : (off ? 'Retirer sans limite' : 'Retirer du groupe')) + '</button>'; }).join('')
      + '<button type="button" class="mg-back" onclick="mkGMem(' + i + ')">Annuler</button>');
  };
  window.mkGRemoveGo = function(i, mins){
    var m = gMem && gMem.members[i]; if(!m || !cur) return;
    api('g-remove', { gid:gKey(cur.room), uid:m.id, minutes:mins }).then(function(j){ if(j && j.ok) window.mkGMembers(); else alert((j && j.error) || 'Impossible.'); }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };
  var RIGHTS = [[1, 'Ajouter des membres'], [2, 'Retirer des membres'], [4, 'Supprimer les messages des autres'], [8, 'Épingler des messages'], [16, 'Valider les demandes d’adhésion'], [32, 'Gérer le lien d’invitation'], [64, 'Régler les droits des membres']];
  window.mkGAdminEdit = function(i){
    var m = gMem && gMem.members[i]; if(!m) return;
    var r = m.role === 'admin' ? m.rights : (1 | 4 | 8 | 16);
    gSheet('Droits de ' + m.name, '<p class="mg-p">Coche ce que cet admin peut faire. Seul toi modifies les infos du groupe.</p>'
      + RIGHTS.map(function(x){ return '<label class="gr-chk"><input type="checkbox" class="gr-bit" value="' + x[0] + '"' + ((r & x[0]) ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('')
      + '<button type="button" class="mg-go" style="width:100%;padding:13px;margin-top:8px" onclick="mkGAdminSave(' + i + ',1)">' + (m.role === 'admin' ? 'Enregistrer' : 'Nommer admin') + '</button>'
      + (m.role === 'admin' ? '<button type="button" class="mg-btn" onclick="mkGAdminSave(' + i + ',0)">Retirer des admins</button>' : '')
      + '<button type="button" class="mg-back" onclick="mkGMem(' + i + ')">Annuler</button>');
  };
  window.mkGAdminSave = function(i, admin){
    var m = gMem && gMem.members[i]; if(!m || !cur) return;
    var bits = 0; Array.prototype.forEach.call(document.querySelectorAll('#mkGopt .gr-bit'), function(c){ if(c.checked) bits |= Number(c.value); });
    api('g-role', { gid:gKey(cur.room), uid:m.id, role: admin ? 'admin' : 'member', rights:bits }).then(function(j){
      if(j && j.ok) window.mkGMembers(); else alert((j && j.error) || 'Impossible.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };

  /* ----- Ajouter des membres ----- */
  window.mkGAdd = function(){
    gSheet('Ajouter des membres', '<p class="mg-p">Écris l’identifiant (ex. MK-7K3P9Q) ou le nom de l’enseignant.</p><input class="mg-in" id="mgQ" type="search" placeholder="Identifiant ou nom" autocomplete="off" oninput="mkGAddFind(this.value)"><div class="mg-list" id="mgRes"></div>' + gBack());
    var q = document.getElementById('mgQ'); if(q) q.focus();
  };
  var gAddT = null;
  window.mkGAddFind = function(v){
    clearTimeout(gAddT); var box = document.getElementById('mgRes'); if(!box) return; v = String(v || '').trim();
    if(v.length < 3){ box.innerHTML = ''; return; }
    box.innerHTML = '<div class="mg-empty">Recherche…</div>';
    gAddT = setTimeout(function(){
      api('find', { q:v }).then(function(j){
        var b = document.getElementById('mgRes'); if(!b) return;
        if(!(j && j.ok)){ b.innerHTML = '<div class="mg-empty">' + esc((j && j.error) || 'Recherche impossible.') + '</div>'; return; }
        b.innerHTML = (j.results || []).map(function(r){
          return '<div class="mg-mb"><span class="mg-pic" style="background:' + colorFor(r.name) + '">' + esc(r.name.charAt(0).toUpperCase()) + '</span><b>' + esc(r.name) + '<br><em>' + esc(r.id) + '</em></b><button type="button" class="mg-go" data-id="' + esc(r.id) + '" onclick="mkGAddGo(this)">Ajouter</button></div>';
        }).join('') || '<div class="mg-empty">Aucun enseignant trouvé.</div>';
      }).catch(function(){ var b = document.getElementById('mgRes'); if(b) b.innerHTML = '<div class="mg-empty">Recherche impossible. Vérifie ta connexion.</div>'; });
    }, 350);
  };
  window.mkGAddGo = function(el){
    var id = el.getAttribute('data-id'); if(!id || !cur) return; el.disabled = true; el.textContent = '…';
    api('g-add', { gid:gKey(cur.room), uids:[id] }).then(function(j){
      if(j && j.ok){ el.textContent = j.added ? 'Ajouté ✓' : 'Déjà dans le groupe'; if(gInfo && gInfo.group) gInfo.group.members += (j.added || 0); }
      else { el.disabled = false; el.textContent = 'Ajouter'; alert((j && j.error) || 'Impossible d’ajouter cet enseignant.'); }
    }).catch(function(){ el.disabled = false; el.textContent = 'Ajouter'; alert('Impossible. Vérifie ta connexion.'); });
  };

  /* ----- Lien d'invitation ----- */
  function inviteUrl(tok){ return location.origin + location.pathname.replace(/[^\/]*$/, '') + '?mkgroup=' + tok; }
  window.mkGInvite = function(reset){
    if(!cur) return;
    gSheet('Lien d’invitation', '<div class="mg-empty">Chargement…</div>');
    api('g-invite', { gid:gKey(cur.room), reset:reset === true }).then(function(j){
      if(!(j && j.ok)){ gSheet('Lien d’invitation', '<div class="mg-empty">' + esc((j && j.error) || 'Impossible.') + '</div>' + gBack()); return; }
      var u = j.token ? inviteUrl(j.token) : '';
      gSheet('Lien d’invitation', u
        ? '<p class="mg-p">Toute personne ayant ce lien peut demander à rejoindre le groupe' + (gInfo && gInfo.settings && gInfo.settings.approval ? ' (validation par un admin)' : '') + '.</p><input class="mg-in" id="mgLink" readonly value="' + esc(u) + '" onfocus="this.select()">'
          + '<button type="button" class="mg-go" style="width:100%;padding:13px" data-u="' + esc(u) + '" onclick="mkGLinkCopy(this)">📋 Copier le lien</button>'
          + '<button type="button" class="mg-back" data-u="' + esc(u) + '" onclick="mkGLinkShare(this)">📤 Partager</button>'
          + '<button type="button" class="mg-back" onclick="mkGInvite(true)">🔄 Réinitialiser le lien</button>'
          + '<button type="button" class="mg-back" onclick="mkGInviteOff()">⛔ Désactiver le lien</button>' + gBack()
        : '<p class="mg-p">Aucun lien actif.</p><button type="button" class="mg-go" style="width:100%;padding:13px" onclick="mkGInvite(true)">Créer un lien</button>' + gBack());
    }).catch(function(){ gSheet('Lien d’invitation', '<div class="mg-empty">Impossible. Vérifie ta connexion.</div>' + gBack()); });
  };
  window.mkGLinkCopy = function(el){
    var u = el.getAttribute('data-u');
    try{ navigator.clipboard.writeText(u).then(function(){ el.textContent = 'Lien copié ✓'; }, function(){ prompt('Copie ce lien :', u); }); }catch(e){ prompt('Copie ce lien :', u); }
  };
  window.mkGLinkShare = function(el){
    var u = el.getAttribute('data-u'), t = 'Rejoins le groupe « ' + (gMeta(cur.room).title) + ' » sur Mr KINVOS : ' + u;
    if(navigator.share){ navigator.share({ title:'Mr KINVOS', text:t, url:u }).catch(function(){}); } else window.mkGLinkCopy(el);
  };
  window.mkGInviteOff = function(){
    if(!confirm('Désactiver le lien ? Ceux qui l’ont ne pourront plus rejoindre.')) return;
    api('g-invite', { gid:gKey(cur.room), revoke:true }).then(function(){ window.mkGInvite(); });
  };

  /* ----- Médias, documents, liens partagés ----- */
  window.mkGMedia = function(){
    if(!cur) return; var room = cur.room;
    gSheet('Médias, documents et liens', '<div class="mg-empty">Chargement…</div>');
    api('g-media', { gid:gKey(room) }).then(function(j){
      if(!document.getElementById('mkGopt')) return;
      if(!(j && j.ok)){ gSheet('Médias, documents et liens', '<div class="mg-empty">' + esc((j && j.error) || 'Impossible.') + '</div>' + gBack()); return; }
      var h = '';
      if((j.images || []).length) h += '<div class="mk-gt" style="margin:6px 0">Photos</div><div class="gm-grid">' + j.images.map(function(x){ return '<img src="' + esc(mediaSrc(x.media)) + '" alt="" onclick="mkViewImg(this.src)">'; }).join('') + '</div>';
      if((j.files || []).length) h += '<div class="mk-gt" style="margin:10px 0 6px">Documents</div>' + j.files.map(function(x){ return '<a class="gm-file" href="' + esc(mediaSrc(x.media)) + '" target="_blank" rel="noopener" download="' + esc(x.text || 'document') + '">📄 <span>' + esc(x.text || 'Document') + '</span></a>'; }).join('');
      if((j.links || []).length) h += '<div class="mk-gt" style="margin:10px 0 6px">Liens</div>' + j.links.map(function(x){ return '<a class="gm-file" href="' + esc(x.url) + '" target="_blank" rel="noopener">🔗 <span>' + esc(x.url) + '</span></a>'; }).join('');
      gSheet('Médias, documents et liens', (h || '<div class="mg-empty">Rien n’a encore été partagé dans ce groupe.</div>') + gBack());
    }).catch(function(){ gSheet('Médias, documents et liens', '<div class="mg-empty">Impossible. Vérifie ta connexion.</div>' + gBack()); });
  };

  /* ----- Droits des membres ----- */
  var RSET = [['s_send', 'Qui peut écrire des messages ?'], ['s_media', 'Qui peut envoyer photos, documents et vocaux ?'], ['s_poll', 'Qui peut créer un sondage ?'], ['s_add', 'Qui peut ajouter des membres ?']];
  window.mkGRights = function(){
    var st = (gInfo && gInfo.settings) || {};
    gSheet('Droits des membres', '<p class="mg-p">Les admins (et toi) gardent leurs droits quoi qu’il arrive.</p>'
      + RSET.map(function(r){
        var v = st[r[0]];
        return '<div class="gr-row"><b>' + esc(r[1]) + '</b><div class="gr-seg"><button type="button" class="' + (v === 'all' ? 'on' : '') + '" onclick="mkGSet(\'' + r[0] + '\',\'all\')">Tous les membres</button><button type="button" class="' + (v === 'admins' ? 'on' : '') + '" onclick="mkGSet(\'' + r[0] + '\',\'admins\')">Admins seulement</button></div></div>';
      }).join('') + gBack());
  };
  window.mkGSet = function(k, v){
    if(!cur) return; var o = { gid:gKey(cur.room) }; o[k] = v;
    api('g-update', o).then(function(j){
      if(j && j.ok){ if(gInfo) gInfo.settings = j.settings; window.mkGRights(); cur.gpJson = ''; poll(); }
      else alert((j && j.error) || 'Impossible. Vérifie ta connexion.');
    }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); });
  };

  /* ----- Modifier le groupe (propriétaire) / Créer un groupe ----- */
  function pickPhoto(inp, imgId, setter){
    var f = inp.files && inp.files[0]; if(!f) return;
    compressImage(f).then(function(b){ setter(b); var el = document.getElementById(imgId); if(el) el.innerHTML = '<img src="' + URL.createObjectURL(b) + '" alt="">'; }).catch(function(){ alert('Photo illisible.'); });
  }
  window.mkGQuickPhoto = function(inp){
    var f = inp.files && inp.files[0]; inp.value = ''; if(!f || !cur || !gInfo) return;
    var room = cur.room, key = gKey(room), lab = document.querySelector('#mkGopt .gi-cam');
    if(lab) lab.firstChild.nodeValue = '⏳ Envoi de la photo… ';
    compressImage(f, 900, 0.86).then(function(b){ return upload(b, 'image'); }).then(function(u){
      if(!(u && u.ok)) throw new Error((u && u.error) || 'Photo non envoyée.');
      return api('g-update', { gid:key, photo:u.id });
    }).then(function(j){
      if(j && j.ok){ gSetLocal(j.group); gInfo.group = j.group; gInfo.settings = j.settings; if(cur && cur.room === room) renderGInfo(); }
      else throw new Error((j && j.error) || 'Impossible. Vérifie ta connexion.');
    }).catch(function(e){ alert((e && e.message) || 'Photo non envoyée. Vérifie ta connexion.'); if(cur && cur.room === room) renderGInfo(); });
  };
  window.mkGEditPhoto = function(inp){ pickPhoto(inp, 'geAv', function(b){ gEditPhoto = b; }); };
  window.mkGNewPhoto = function(inp){ pickPhoto(inp, 'geAv', function(b){ gNewPhoto = b; }); };
  window.mkGEditNoPhoto = function(){ gEditPhoto = ''; var el = document.getElementById('geAv'); if(el) el.innerHTML = '👥'; };
  function formHtml(g, creating){
    return '<div class="ge-top"><span class="gi-av" id="geAv">' + gAv(g) + '</span><label class="mg-go ge-ph">📷 Photo<input type="file" accept="image/*" hidden onchange="' + (creating ? 'mkGNewPhoto' : 'mkGEditPhoto') + '(this)"></label>' + ((!creating && g.photo) ? '<button type="button" class="mg-go gm-no" onclick="mkGEditNoPhoto()">Supprimer</button>' : '') + '</div>'
      + '<input class="mg-in" id="geName" maxlength="60" placeholder="Nom du groupe" value="' + esc(g.name || '') + '">'
      + '<textarea class="mg-in" id="geDescr" maxlength="500" rows="3" placeholder="Description du groupe (facultatif)">' + esc(g.descr || '') + '</textarea>'
      + ((!g.official) ? '<div class="gr-row"><b>Visibilité</b><div class="gr-seg"><button type="button" id="geVisPub" class="' + (g.vis !== 'private' ? 'on' : '') + '" onclick="mkGVis(\'public\')">Public (on peut le chercher)</button><button type="button" id="geVisPri" class="' + (g.vis === 'private' ? 'on' : '') + '" onclick="mkGVis(\'private\')">Privé (lien ou ajout)</button></div></div>'
        + '<label class="gr-chk"><input type="checkbox" id="geApp"' + (g.approval ? ' checked' : '') + '><span>Valider chaque nouvelle demande d’adhésion</span></label>' : '');
  }
  var geVis = 'public';
  window.mkGVis = function(v){ geVis = v; var a = document.getElementById('geVisPub'), b = document.getElementById('geVisPri'); if(a) a.className = v === 'public' ? 'on' : ''; if(b) b.className = v === 'private' ? 'on' : ''; };
  window.mkGEdit = function(){
    if(!gInfo || !cur) return; var g = gInfo.group, st = gInfo.settings || {};
    gEditPhoto = undefined; geVis = g.vis || 'public';
    gSheet('Modifier le groupe', formHtml({ name:g.name, descr:g.descr, photo:g.photo, official:g.official, vis:st.vis || g.vis, approval:st.approval }, false)
      + '<div class="msg" id="geMsg" style="color:#D93025;font-size:12px;min-height:16px"></div><button type="button" class="mg-go" style="width:100%;padding:13px" id="geGo" onclick="mkGEditSave()">Enregistrer</button>' + gBack());
  };
  window.mkGEditSave = function(){
    var btn = document.getElementById('geGo'), msg = document.getElementById('geMsg'); if(!btn || !cur) return;
    var name = (document.getElementById('geName').value || '').trim(); if(!name){ msg.textContent = 'Le nom ne peut pas être vide.'; return; }
    var body = { gid:gKey(cur.room), name:name, descr:document.getElementById('geDescr').value || '' };
    if(!gInfo.group.official){ body.vis = geVis; body.approval = document.getElementById('geApp').checked ? 1 : 0; }
    btn.disabled = true; msg.textContent = 'Enregistrement…';
    var go = function(){
      api('g-update', body).then(function(j){
        if(j && j.ok){ gSetLocal(j.group); gInfo.group = j.group; gInfo.settings = j.settings; window.mkGroupOpts(); }
        else { btn.disabled = false; msg.textContent = (j && j.error) || 'Impossible. Vérifie ta connexion.'; }
      }).catch(function(){ btn.disabled = false; msg.textContent = 'Impossible. Vérifie ta connexion.'; });
    };
    if(gEditPhoto instanceof Blob){ upload(gEditPhoto, 'image').then(function(u){ if(u && u.ok){ body.photo = u.id; go(); } else { btn.disabled = false; msg.textContent = (u && u.error) || 'Photo non envoyée.'; } }).catch(function(){ btn.disabled = false; msg.textContent = 'Photo non envoyée. Vérifie ta connexion.'; }); }
    else { if(gEditPhoto === '') body.photo = ''; go(); }
  };
  window.mkGCreate = function(){
    if(!gOwnerNow()) return;
    gNewPhoto = null; geVis = 'public';
    gSheet('Nouveau groupe', formHtml({ name:'', descr:'', photo:'', vis:'public', approval:0 }, true)
      + '<div class="msg" id="geMsg" style="color:#D93025;font-size:12px;min-height:16px"></div><button type="button" class="mg-go" style="width:100%;padding:13px" id="geGo" onclick="mkGCreateSave()">Créer le groupe</button><button type="button" class="mg-back" onclick="mkGClose()">Annuler</button>');
  };
  window.mkGCreateSave = function(){
    var btn = document.getElementById('geGo'), msg = document.getElementById('geMsg'); if(!btn) return;
    var name = (document.getElementById('geName').value || '').trim(); if(!name){ msg.textContent = 'Donne un nom au groupe.'; return; }
    var body = { name:name, descr:document.getElementById('geDescr').value || '', vis:geVis, approval:document.getElementById('geApp').checked ? 1 : 0 };
    btn.disabled = true; msg.textContent = 'Création…';
    var go = function(){
      api('g-create', body).then(function(j){
        if(j && j.ok && j.group){
          if(!sum) sum = { rooms:{} }; if(!sum.groups) sum.groups = [];
          var g = j.group; g.latest = 0; g.unread = 0; g.last = null; sum.groups.unshift(g);
          gClose(); mkOpenRoom('g:' + g.id); refreshSummary();
          setTimeout(function(){ if(cur && cur.room === 'g:' + g.id){ gInfo = { ok:true, group:g, settings:{}, me:{ joined:true, admin:true, owner:true, can:{ add:true } } }; window.mkGAdd(); } }, 500);
        } else { btn.disabled = false; msg.textContent = (j && j.error) || 'Impossible. Vérifie ta connexion.'; }
      }).catch(function(){ btn.disabled = false; msg.textContent = 'Impossible. Vérifie ta connexion.'; });
    };
    if(gNewPhoto instanceof Blob){ upload(gNewPhoto, 'image').then(function(u){ if(u && u.ok){ body.photo = u.id; go(); } else { btn.disabled = false; msg.textContent = (u && u.error) || 'Photo non envoyée.'; } }).catch(function(){ btn.disabled = false; msg.textContent = 'Photo non envoyée.'; }); }
    else go();
  };

  /* ----- Quitter / supprimer ----- */
  window.mkGLeave = function(){
    gSheet('Quitter le groupe ?', '<p class="mg-p">Tu ne verras plus les messages. Pour revenir, un admin devra t’ajouter de nouveau.</p><button type="button" class="mg-btn" id="mgLeave" onclick="mkGLeaveGo()">Quitter</button>' + gBack());
  };
  window.mkGLeaveGo = function(){
    var b = document.getElementById('mgLeave'); if(b){ b.disabled = true; b.textContent = '…'; } if(!cur) return;
    var id = gId(cur.room);
    api('g-leave', { gid:id }).then(function(j){
      if(j && j.ok){ if(sum && sum.groups) sum.groups = sum.groups.filter(function(g){ return g.id !== id; }); gClose(); window.mkCloseRoom(); window.mkTab && window.mkTab('team'); }
      else { if(b){ b.disabled = false; b.textContent = 'Quitter'; } alert((j && j.error) || 'Impossible. Vérifie ta connexion.'); }
    }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Quitter'; } alert('Impossible. Vérifie ta connexion.'); });
  };
  window.mkGDelete = function(){
    gSheet('Supprimer le groupe ?', '<p class="mg-p">Le groupe et tous ses messages seront effacés pour tout le monde. Cette action est définitive.</p><button type="button" class="mg-btn" id="mgDel" onclick="mkGDeleteGo()">Supprimer définitivement</button>' + gBack());
  };
  window.mkGDeleteGo = function(){
    var b = document.getElementById('mgDel'); if(b){ b.disabled = true; b.textContent = '…'; } if(!cur) return;
    var id = gId(cur.room);
    api('g-delete', { gid:id }).then(function(j){
      if(j && j.ok){ if(sum && sum.groups) sum.groups = sum.groups.filter(function(g){ return g.id !== id; }); gClose(); window.mkCloseRoom(); window.mkTab && window.mkTab('team'); }
      else { if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; } alert((j && j.error) || 'Impossible.'); }
    }).catch(function(){ if(b){ b.disabled = false; b.textContent = 'Supprimer définitivement'; } alert('Impossible. Vérifie ta connexion.'); });
  };

  /* ----- Trouver un groupe / rejoindre ----- */
  window.mkGFind = function(){
    gSheet('Trouver un groupe', '<input class="mg-in" id="mgQ" type="search" placeholder="Nom du groupe" autocomplete="off" oninput="mkGFindGo(this.value)"><div class="mg-list" id="mgRes"><div class="mg-empty">Chargement…</div></div><p class="mg-p" style="font-size:11.5px">Un groupe privé ne se trouve pas ici : demande un lien d’invitation à un admin.</p><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
    window.mkGFindGo('');
  };
  var gFindT = null;
  window.mkGFindGo = function(v){
    clearTimeout(gFindT);
    gFindT = setTimeout(function(){
      api('g-search', { q:String(v || '').trim() }).then(function(j){
        var b = document.getElementById('mgRes'); if(!b) return;
        if(!(j && j.ok)){ b.innerHTML = '<div class="mg-empty">' + esc((j && j.error) || 'Recherche impossible. Vérifie ta connexion.') + '</div>'; return; }
        b.innerHTML = (j.results || []).map(function(g){
          var act = g.state === 'in' ? '<button type="button" class="mg-go" onclick="mkGClose();mkOpenRoom(\'g:' + g.id + '\')">Ouvrir</button>'
            : g.state === 'pending' ? '<span class="mg-go gm-no" style="opacity:.8">En attente</span>'
            : g.state === 'left' ? '<span class="mg-go gm-no" style="opacity:.8">Quitté</span>'
            : '<button type="button" class="mg-go" data-g="' + g.id + '" onclick="mkGJoin(this)">Rejoindre</button>';
          return '<div class="mg-mb"><span class="mg-pic gm-gp">' + gAv(g) + '</span><span class="mg-nm"><b>' + esc(g.name) + '</b><small class="mg-pr">' + g.members + ' membre' + (g.members > 1 ? 's' : '') + (g.descr ? ' · ' + esc(g.descr.slice(0, 50)) : '') + '</small></span>' + act + '</div>';
        }).join('') || '<div class="mg-empty">Aucun groupe trouvé.</div>';
      }).catch(function(){ var b = document.getElementById('mgRes'); if(b) b.innerHTML = '<div class="mg-empty">Recherche impossible. Vérifie ta connexion.</div>'; });
    }, v ? 300 : 0);
  };
  function joinDone(j, g){
    if(j && j.ok && j.state === 'in'){ gClose(); refreshSummary().then(function(){ window.mkOpenRoom('g:' + (g.id || gId(j.room))); }); }
    else if(j && j.ok && j.state === 'pending'){ gSheet('Demande envoyée', '<p class="mg-p">Ta demande a été envoyée. Un admin du groupe doit la valider.</p><button type="button" class="mg-back" onclick="mkGClose()">OK</button>'); }
    else alert((j && j.error) || 'Impossible de rejoindre. Vérifie ta connexion.');
  }
  window.mkGJoin = function(el){
    var id = Number(el.getAttribute('data-g')); if(!id) return; el.disabled = true; el.textContent = '…';
    api('g-join', { gid:id }).then(function(j){ if(!(j && j.ok)){ el.disabled = false; el.textContent = 'Rejoindre'; } joinDone(j, { id:id }); }).catch(function(){ el.disabled = false; el.textContent = 'Rejoindre'; alert('Impossible. Vérifie ta connexion.'); });
  };
  /* lien d'invitation : ?mkgroup=<jeton> */
  function openInvite(tok, tries){
    tries = tries || 0;
    if(!session()){ if(tries < 30) setTimeout(function(){ openInvite(tok, tries + 1); }, 500); return; }
    api('g-preview', { token:tok }).then(function(j){
      if(!(j && j.ok)){ gSheet('Invitation', '<div class="mg-empty">' + esc((j && j.error) || 'Ce lien d’invitation n’est plus valide.') + '</div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>'); return; }
      var g = j.group;
      var btn = j.state === 'in' ? '<button type="button" class="mg-go" style="width:100%;padding:13px" onclick="mkGClose();mkOpenRoom(\'g:' + g.id + '\')">Ouvrir le groupe</button>'
        : j.state === 'pending' ? '<div class="mg-empty">Demande déjà envoyée : un admin doit la valider.</div>'
        : j.state === 'left' ? '<div class="mg-empty">Tu as quitté ce groupe : un admin doit t’y ajouter de nouveau.</div>'
        : '<button type="button" class="mg-go" style="width:100%;padding:13px" onclick="mkGInviteJoin(\'' + tok + '\',' + g.id + ')">' + (j.approval ? 'Demander à rejoindre' : 'Rejoindre le groupe') + '</button>';
      gSheet('Invitation à rejoindre', '<div class="gi-head"><span class="gi-av">' + gAv(g) + '</span><b class="gi-nm">' + esc(g.name) + '</b><small>' + g.members + ' membre' + (g.members > 1 ? 's' : '') + '</small>' + (g.descr ? '<p class="gi-ds">' + linkify(g.descr) + '</p>' : '') + '</div>' + btn + '<button type="button" class="mg-back" onclick="mkGClose()">Plus tard</button>');
    }).catch(function(){});
  }
  window.mkGInviteJoin = function(tok, id){ api('g-join', { token:tok }).then(function(j){ joinDone(j, { id:id }); }).catch(function(){ alert('Impossible. Vérifie ta connexion.'); }); };
  try{
    var gq = new URLSearchParams(location.search).get('mkgroup');
    if(gq && /^[0-9a-f]{16,40}$/.test(gq)){ openInvite(gq); try{ history.replaceState(null, '', location.pathname + location.hash); }catch(e){} }
  }catch(e){}
  var gcss = document.createElement('style');
  gcss.textContent = [
    '#mkGopt .gi-head{display:flex;flex-direction:column;align-items:center;text-align:center;padding:4px 8px 12px}',
    '#mkGopt .gi-av,#mkGopt .ge-top .gi-av{width:96px;height:96px;border-radius:50%;background:linear-gradient(145deg,#EAF3FF,#D2E5FF);display:flex;align-items:center;justify-content:center;font-size:40.5px;overflow:hidden;flex:none}',
    '#mkGopt .gi-av img{width:100%;height:100%;object-fit:cover}',
    '#mkGopt .gi-nm{font:700 18.5px Inter,sans-serif;color:#1C1E21;margin-top:10px}',
    '#mkGopt .gi-head small{color:#65676B;font:500 12px Inter,sans-serif;margin-top:2px}',
    '#mkGopt .gi-ds{margin:10px 0 2px;font:400 13px/1.45 Inter,sans-serif;color:#1C1E21;white-space:pre-wrap;word-break:break-word}',
    '#mkGopt .gm-tag{flex:none;font:700 11px Inter,sans-serif;font-style:normal;color:#0A6CF0;background:#E7F0FF;border-radius:8px;padding:3px 8px}',
    '#mkGopt .gm-tag.own{color:#fff;background:#0A6CF0}',
    '#mkGopt .gm-no{background:#F0F2F5!important;color:#D93025!important}',
    '#mkGopt .gm-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}',
    '#mkGopt .gm-grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;cursor:pointer}',
    '#mkGopt .gm-file{display:flex;gap:8px;align-items:center;padding:10px 4px;color:#0A6CF0;font:600 13px Inter,sans-serif;text-decoration:none;word-break:break-all}',
    '#mkGopt .gm-gp{background:#E7F3FF!important;overflow:hidden;font-size:16.5px}',
    '#mkGopt .gm-gp img{width:100%;height:100%;object-fit:cover}',
    '#mkGopt .gr-row{margin:10px 0}#mkGopt .gr-row>b{display:block;font:600 13px Inter,sans-serif;color:#1C1E21;margin-bottom:6px}',
    '#mkGopt .gr-seg{display:flex;gap:6px}#mkGopt .gr-seg button{flex:1;border:1.5px solid #D0D7E6;background:#fff;border-radius:12px;padding:10px 6px;font:600 12px Inter,sans-serif;color:#1C1E21;cursor:pointer}',
    '#mkGopt .gr-seg button.on{background:#0A6CF0;border-color:#0A6CF0;color:#fff}',
    '#mkGopt .gr-chk{display:flex;gap:10px;align-items:center;padding:9px 2px;font:500 13.5px Inter,sans-serif;color:#1C1E21}',
    '#mkGopt .gr-chk input{width:20px;height:20px;flex:none}',
    '#mkGopt .ge-top{display:flex;align-items:center;gap:10px;margin:2px 0 8px}',
    '#mkGopt .ge-ph{cursor:pointer}',
    '#mkGopt textarea.mg-in{resize:vertical;min-height:70px}',
    '#mkChat .mc-sys{align-self:center;text-align:center;max-width:86%;margin:8px auto;padding:5px 12px;border-radius:12px;background:rgba(14,27,51,.07);color:#5B6B82;font:500 11.5px/1.35 Inter,sans-serif}',
    '#mkGopt .mk-gt{font:700 11.5px Inter,sans-serif;color:#65676B;text-transform:uppercase;letter-spacing:.03em}',
    '#mkInbox .mk-gbtns{display:flex;flex-direction:column}'
  ].join('');
  document.head.appendChild(gcss);
  /* ===== Photos, messages vocaux, message épinglé ===== */
  function previewTxt(m){ return m && m.kind === 'poll' ? '📊 Sondage : ' + String((m.poll && m.poll.q) || m.text || '') : m && m.kind === 'image' ? '📷 Photo' : m && m.kind === 'video' ? '🎬 Vidéo' : m && m.kind === 'file' ? '📄 ' + String(m.text || 'Document') : (m && m.kind === 'voice' ? '🎤 Message vocal' : String((m && m.text) || '')); }
  function fmtDur(n){ n = Math.max(0, Math.round(n || 0)); return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2); }
  function mediaUrl(m){ return m.local || ('/api/chat-media?id=' + encodeURIComponent(m.media)); }
  function quoteHtml(m){
    var q = m.reply; if(!q || !q.id) return '';
    return '<div class="mc-q" data-qid="' + q.id + '"><b>' + esc(q.name || '') + '</b><span>' + esc(q.text || '') + '</span></div>';
  }
  function setReply(m){
    if(!cur || !m || !m.id) return;
    cur.reply = { id:m.id, name: m.role === 'admin' ? 'Administrateur' : m.name, text: previewTxt(m).replace(/\s+/g, ' ').slice(0, 140) };
    var bar = document.getElementById('mcRb'), fo = document.getElementById('mcForm'); if(!fo) return;
    if(!bar){ bar = document.createElement('div'); bar.id = 'mcRb'; bar.className = 'mc-rb'; fo.parentNode.insertBefore(bar, fo); }
    bar.innerHTML = '<div><b>Réponse à ' + esc(cur.reply.name || '') + '</b><span>' + esc(cur.reply.text) + '</span></div><button type="button" aria-label="Annuler la réponse" onclick="mkReplyCancel()">✕</button>';
    var ta = document.getElementById('mcTa'); if(ta) ta.focus();
  }
  function clearReply(){ if(cur) cur.reply = null; var bar = document.getElementById('mcRb'); if(bar) bar.remove(); }
  window.mkReplyCancel = clearReply;
  function jumpTo(id){
    var el = document.querySelector('#mcMsgs [data-id="' + id + '"]');
    if(!el){ return; }
    el.scrollIntoView({ block:'center' }); el.classList.add('mc-hl'); setTimeout(function(){ el.classList.remove('mc-hl'); }, 1600);
  }
  function pollHtml(m){
    var pl = m.poll || { q:m.text || '', o:[] }, st = (cur && cur.polls && cur.polls[m.id]) || { counts:[], total:0, mine:-1 }, h = '<div class="mc-poll"><b>📊 ' + esc(pl.q) + '</b><small>' + (st.total ? st.total + ' vote' + (st.total > 1 ? 's' : '') : 'Aucun vote pour le moment') + ' · touche un choix pour voter</small>';
    pl.o.forEach(function(o, i){
      var n = st.counts[i] || 0, pc = st.total ? Math.round(n * 100 / st.total) : 0;
      h += '<button type="button" class="mc-po' + (st.mine === i ? ' on' : '') + '" data-vote="' + m.id + ':' + i + '" aria-pressed="' + (st.mine === i) + '"><i style="width:' + pc + '%"></i><span><b>' + esc(o) + '</b><em>' + (st.total ? pc + ' % · ' + n : '') + '</em></span></button>';
    });
    if(st.total) h += '<button type="button" class="mc-pv" data-voters="' + m.id + '">👥 Voir qui a voté</button>';
    return h + '</div>';
  }
  /* Liste des votants par choix (comme sur WhatsApp) */
  var PV_COL = ['#0A6CF0', '#31A24C', '#E8710A', '#8E44AD'];
  function showVoters(id){
    var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(!m) return;
    var pl = m.poll || { q:m.text || '', o:[] }, st = (cur.polls && cur.polls[id]) || { counts:[], total:0, voters:[] }, vs = st.voters || [];
    var h = '<p class="mg-p" style="padding-top:0"><b>' + esc(pl.q) + '</b><br>' + (st.total ? st.total + ' vote' + (st.total > 1 ? 's' : '') : 'Aucun vote') + '</p><div class="mg-list">';
    pl.o.forEach(function(o, i){
      var names = vs[i] || [], n = (st.counts && st.counts[i]) || names.length;
      h += '<div class="mk-gt" style="margin:12px 4px 2px">' + esc(o) + ' · ' + n + '</div>';
      if(!names.length) h += '<p class="mg-empty" style="padding:4px">' + (n ? 'Chargement…' : 'Personne') + '</p>';
      names.forEach(function(nm){ h += '<div class="mg-mb"><span class="mg-pic" style="background:' + PV_COL[i % PV_COL.length] + '">' + esc(String(nm).charAt(0).toUpperCase()) + '</span><span class="mg-nm"><b>' + esc(nm) + '</b></span></div>'; });
    });
    gSheet('Votants', h + '</div><button type="button" class="mg-back" onclick="mkGClose()">Fermer</button>');
  }
  function bodyHtml(m){
    if(m.kind === 'poll') return pollHtml(m);
    if(m.kind === 'image') return '<img class="mc-img" alt="Photo" src="' + esc(mediaUrl(m)) + '" onclick="mkViewImg(this.src)">' + (m.text ? '<div class="mc-cap">' + linkify(m.text) + '</div>' : '');
    if(m.kind === 'file') return '<a class="mc-doc" href="' + esc(mediaUrl(m)) + '" target="_blank" rel="noopener" download="' + esc(m.text || 'document') + '"><i>\ud83d\udcc4</i><span><b>' + esc(m.text || 'Document') + '</b><small>Toucher pour ouvrir</small></span></a>';
    if(m.kind === 'video') return '<video class="mc-vid" controls playsinline preload="metadata" src="' + esc(mediaUrl(m)) + '"></video>' + (m.dur ? '<small class="mc-dur">🎬 ' + fmtDur(m.dur) + '</small>' : '');
    if(m.kind === 'voice') return '<audio class="mc-aud" controls playsinline preload="metadata" src="' + esc(mediaUrl(m)) + '" onerror="mkAudErr(this)"></audio>' + (m.dur ? '<small class="mc-dur">🎤 ' + fmtDur(m.dur) + '</small>' : '');
    var k = stkOf(m.text); if(k) return stkHtml(k);
    return linkify(m.text);
  }
  window.mkAudErr = function(a){
    if(!a || !a.parentNode || a.getAttribute('data-err')) return;
    var u = a.getAttribute('src'), d = document.createElement('div');
    d.className = 'mc-audx'; d.innerHTML = '🎤 Ce vocal ne peut pas être lu sur cet appareil.<br><a href="' + esc(u) + '" target="_blank" rel="noopener" download>Ouvrir / télécharger le vocal</a>';
    a.setAttribute('data-err', '1'); a.parentNode.replaceChild(d, a);
  };
  function playingAudio(box){ var a = box.querySelectorAll('audio'); for(var i = 0; i < a.length; i++){ if(!a[i].paused && !a[i].ended) return true; } return false; }
  function showPin(){
    var b = document.getElementById('mcPin'); if(!b) return;
    var p = cur && cur.pinned;
    if(!p){ b.hidden = true; b.innerHTML = ''; b.onclick = null; return; }
    b.hidden = false;
    b.innerHTML = '<span>📌</span><div><b>Message épinglé</b><small>' + esc(previewTxt(p).slice(0, 120)) + '</small></div>';
    b.onclick = function(){
      var el = document.querySelector('#mcMsgs [data-id="' + p.id + '"]');
      if(el){ el.scrollIntoView({ block:'center' }); el.classList.add('mc-hl'); setTimeout(function(){ el.classList.remove('mc-hl'); }, 1600); }
    };
  }
  window.mkViewImg = function(src){
    var o = document.createElement('div'); o.id = 'mkImgView';
    o.onclick = function(){ o.remove(); };
    o.innerHTML = '<img src="' + esc(src) + '" alt="Photo"><button type="button" aria-label="Fermer">✕</button>';
    document.body.appendChild(o);
  };
  function compressImage(file, maxSide, q0){
    maxSide = maxSide || 1920; q0 = q0 || 0.86;
    return new Promise(function(res, rej){
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function(){
        var w = img.naturalWidth, h = img.naturalHeight, r = Math.min(1, maxSide / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r));
        var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        (function enc(q){
          c.toBlob(function(b){
            if(!b) return rej(new Error('compress'));
            if(b.size > 2.8 * 1024 * 1024 && q > 0.5) return enc(q - 0.1);   /* le serveur refuse au-delà de 3 Mo */
            res(b);
          }, 'image/jpeg', q);
        })(q0);
      };
      img.onerror = function(){ URL.revokeObjectURL(url); rej(new Error('image')); };
      img.src = url;
    });
  }
  function upload(blob, kind){
    var s = session();
    return fetch('/api/chat-media', { method:'POST', headers:{ 'Content-Type': blob.type || 'application/octet-stream', 'x-kind':kind, 'x-phone':s.phone, 'x-code':s.code }, body:blob })
      .then(function(r){ return r.json().catch(function(){ return { ok:false }; }); });
  }
  function sendMedia(kind, blob, dur){
    if(!cur) return;
    var s = session(), room = cur.room, k = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var rp = cur.reply || null, tmp = { id:0, k:k, phone:s.phone, role:'user', name:myName(), text:'', ts:Date.now(), pending:true, kind:kind, dur:dur || 0, local:URL.createObjectURL(blob), reply:rp };
    clearReply();
    cur.msgs.push(tmp); cur.stick = true; renderMsgs(true);
    function fail(msg){
      if(cur && cur.room === room){ var i = cur.msgs.indexOf(tmp); if(i >= 0) cur.msgs.splice(i, 1); renderMsgs(true); }
      alert(msg || 'Envoi impossible. Vérifie ta connexion.');
    }
    upload(blob, kind).then(function(j){
      if(!(j && j.ok)) return fail(j && j.error);
      return api('send', { room:room, kind:kind, media:j.id, dur:dur || 0, k:k, text:'', reply: rp ? rp.id : 0, ttl:ttlOf(room) }).then(function(r){
        if(r && r.ok && r.message){
          if(cur && cur.room === room){
            var i = cur.msgs.indexOf(tmp);
            if(i >= 0 && !cur.msgs.some(function(m){ return m.id === r.message.id; })) cur.msgs[i] = r.message; else if(i >= 0) cur.msgs.splice(i, 1);
            setSeen(room, r.message.id); renderMsgs(true);
          }
        } else fail(r && r.error);
      });
    }).catch(function(){ fail(); });
  }
  function sendImage(file){
    if(!cur) return;
    compressImage(file).then(function(b){ sendMedia('image', b, 0); }).catch(function(){ alert('Photo illisible. Essaie une autre image.'); });
  }
  /* --- message vocal : touche le micro pour démarrer, puis ➤ pour envoyer ou 🗑 pour annuler (5 minutes maximum) --- */
  var REC_MAX = 300, rec = null;
  function recMime(){
    var c = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    for(var i = 0; i < c.length; i++){ try{ if(window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; }catch(e){} }
    return '';
  }
  function recStart(){
    if(rec || !cur) return;
    if(!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)){ alert('Les messages vocaux ne sont pas pris en charge sur ce navigateur.'); return; }
    navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
      if(!cur){ stream.getTracks().forEach(function(t){ t.stop(); }); return; }
      var mt = recMime(), mr;
      try{ mr = new MediaRecorder(stream, mt ? { mimeType:mt, audioBitsPerSecond:32000 } : { audioBitsPerSecond:32000 }); }
      catch(e){ stream.getTracks().forEach(function(t){ t.stop(); }); alert('Enregistrement impossible sur cet appareil.'); return; }
      rec = { mr:mr, stream:stream, chunks:[], t0:Date.now(), cancel:false, timer:null };
      var me = rec;
      mr.ondataavailable = function(e){ if(e.data && e.data.size) me.chunks.push(e.data); };
      mr.onstop = function(){
        me.stream.getTracks().forEach(function(t){ t.stop(); });
        clearInterval(me.timer); recUi(false); if(rec === me) rec = null;
        if(me.cancel) return;
        var dur = Math.round((Date.now() - me.t0) / 1000), blob = new Blob(me.chunks, { type: mr.mimeType || mt || 'audio/webm' });
        if(dur < 1 || blob.size < 500){ alert('Message vocal trop court.'); return; }
        sendMedia('voice', blob, dur);
      };
      mr.start();
      recUi(true);
      me.timer = setInterval(function(){
        var s = Math.round((Date.now() - me.t0) / 1000), t = document.getElementById('mcRecT'); if(t) t.textContent = fmtDur(s);
        if(REC_MAX - s <= 30){ var rs = document.querySelector('#mcRec .mc-rs'); if(rs) rs.textContent = 'Encore ' + Math.max(0, REC_MAX - s) + ' s'; }
        if(s >= REC_MAX) recSend();
      }, 500);
    }).catch(function(){ alert('Autorise le micro pour envoyer un message vocal.'); });
  }
  function recUi(on){
    var fo = document.getElementById('mcForm'), old = document.getElementById('mcRec'); if(old) old.remove();
    if(!fo) return;
    fo.style.display = on ? 'none' : '';
    if(on) fo.insertAdjacentHTML('afterend', '<div class="mc-rec" id="mcRec"><button type="button" class="mc-rx" aria-label="Annuler" onclick="mkRecCancel()">🗑</button><span class="mc-dot"></span><b id="mcRecT">0:00</b><span class="mc-rs">Enregistrement…</span><button type="button" class="mc-rok" aria-label="Envoyer" onclick="mkRecSend()"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 20.5l19-8.5-19-8.5v6.6l13 1.9-13 1.9z"/></svg></button></div>');
  }
  function recSend(){ if(rec && rec.mr && rec.mr.state !== 'inactive'){ try{ rec.mr.stop(); }catch(e){} } }
  function recCancel(quiet){
    if(!rec) return; rec.cancel = true;
    try{ if(rec.mr.state !== 'inactive') rec.mr.stop(); else { rec.stream.getTracks().forEach(function(t){ t.stop(); }); } }catch(e){}
    clearInterval(rec.timer); rec = null; recUi(false);
  }
  window.mkRecSend = recSend; window.mkRecCancel = function(){ recCancel(); };

  window.mkCloseRoom = function(){
    var el = document.getElementById('mkChat'); if(el) el.remove(); gClose(); if(rec) recCancel(true);
    rtClose(); cur = null; if(timer){ clearTimeout(timer); timer = null; } if(presTimer){ clearInterval(presTimer); presTimer = null; }
    refreshSummary();
  };
  /* --- Chargement rapide d'un salon : (1) préchargement dès le toucher, (2) derniers messages affichés tout de suite depuis le cache de l'appareil, puis mis à jour --- */
  var warm = {};
  function msgCacheKey(room){ var s = session(); return 'mkMc:' + (s ? s.phone : '') + ':' + room; }
  function msgCacheGet(room){ try{ var a = JSON.parse(localStorage.getItem(msgCacheKey(room)) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function msgCachePut(room, msgs){
    try{
      var keep = msgs.filter(function(m){ return m && m.id && !m.pending && (!m.kind || m.kind === 'text' || m.kind === 'sys' || m.kind === 'image'); }).slice(-40);
      var json = JSON.stringify(keep); if(json.length > 120000) keep = keep.slice(-15), json = JSON.stringify(keep);
      localStorage.setItem(msgCacheKey(room), json);
    }catch(e){}
  }
  function warmRoom(room){
    if(cur || !session() || !(isGrp(room) || /^dm:/.test(room) || room === 'admin')) return;
    var w = warm[room]; if(w && Date.now() - w.t < 15000) return;
    var p = api('list', { room:room, after:0 }); p.catch(function(){}); warm[room] = { t:Date.now(), p:p };
  }
  function warmHandler(e){
    var el = e.target && e.target.closest && e.target.closest('#mkInbox [onclick*="mkOpenRoom"]'); if(!el) return;
    var m = /mkOpenRoom\('([^']+)'\)/.exec(el.getAttribute('onclick') || ''); if(m) warmRoom(m[1]);
  }
  document.addEventListener('touchstart', warmHandler, { passive:true });
  document.addEventListener('mousedown', warmHandler, { passive:true });
  window.mkOpenRoom = function(room){
    var s = session(), isDm = /^dm:/.test(String(room)), isG = isGrp(room); if(!s || !(ROOM[room] || isDm || isG)) return;
    var gm0 = isG ? gMeta(room) : null;
    var r = isG ? { title:gm0.title, ic:gAv(gm0) } : (isDm ? { title: dmNames[room.slice(3)] || 'Enseignant', ic:'👤' } : ROOM[room]), el = document.getElementById('mkChat'); if(el) el.remove();
    el = document.createElement('div'); el.id = 'mkChat';
    var sub = isG ? (gm0.members ? gm0.members + ' membre' + (gm0.members > 1 ? 's' : '') : 'Groupe') : (isDm ? 'Discussion privée' : 'Réponse de l’équipe');
    var hoc = (isG || isDm) ? ' onclick="' + (isDm ? 'mkDmOpts()' : 'mkGroupOpts()') + '" role="button"' : '';
    var muted = false; /* la suspension est détectée par le serveur à l'ouverture (showBlocked) */
    el.innerHTML = '<div class="mc-wrap"><div class="mc-head"><button type="button" class="mc-bk" aria-label="Retour" onclick="mkCloseRoom()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
      + '<span class="mc-av"' + hoc + (isDm ? ' data-av="' + esc(room.slice(3)) + '"' : '') + '>' + r.ic + '</span><div class="mc-t"' + hoc + '><b>' + esc(r.title) + '</b><small id="mcSub">' + esc(sub) + '</small></div>' + ((isG || isDm) ? '<button type="button" class="mc-opt" aria-label="Options" onclick="' + (isDm ? 'mkDmOpts()' : 'mkGroupOpts()') + '"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg></button>' : '') + '</div>'
      + (isG ? '<div class="mc-pin" id="mcPin" hidden></div>' : '') + '<div class="mc-msgs" id="mcMsgs"><div class="mc-empty">Chargement…</div></div>'
      + (muted ? '<div class="mc-note">L’administrateur a désactivé l’écriture pour ton compte dans ce groupe.</div>'
        : '<div class="mc-form" id="mcForm"><button type="button" class="mc-att" id="mcAtt" aria-label="Envoyer une photo"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3L7.2 5H4a2 2 0 00-2 2v11a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2h-3.2L15 3H9zm3 5.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5z"/></svg></button><input type="file" id="mcFile" accept="image/*" hidden><textarea id="mcTa" rows="1" placeholder="Écrire un message" maxlength="2000"></textarea><button type="button" class="mc-mic" id="mcMic" aria-label="Message vocal"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3.5 3.5 0 003.5-3.5v-6a3.5 3.5 0 10-7 0v6A3.5 3.5 0 0012 14zm6-3.5a1 1 0 10-2 0 4 4 0 01-8 0 1 1 0 10-2 0 6 6 0 005 5.9V19H8.5a1 1 0 100 2h7a1 1 0 100-2H13v-2.6a6 6 0 005-5.9z"/></svg></button><button type="button" class="mc-send" id="mcSend" aria-label="Envoyer" disabled><svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 20.5l19-8.5-19-8.5v6.6l13 1.9-13 1.9z"/></svg></button></div>')
      + '</div>';
    document.body.appendChild(el);
    cur = { room:room, msgs:[], stick:true, baseSub:sub, gmeta:(isG ? { name:gm0.title, photo:gm0.photo, members:gm0.members, descr:gm0.descr } : null) };
    var ta = document.getElementById('mcTa'), sb = document.getElementById('mcSend');
    if(ta){
      ta.addEventListener('input', function(){ if(ta.value.trim()) typingPing(); sb.disabled = !ta.value.trim(); var fo2 = document.getElementById('mcForm'); if(fo2) fo2.classList.toggle('hastext', !!ta.value.trim()); ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; });
      ta.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !e.shiftKey && window.matchMedia('(min-width:700px)').matches){ e.preventDefault(); send(); } });
      sb.onclick = send;
      var att = document.getElementById('mcAtt'), fi = document.getElementById('mcFile'), mic = document.getElementById('mcMic');
      if(att && fi){ att.onclick = function(){ fi.click(); }; fi.onchange = function(){ var f = fi.files && fi.files[0]; fi.value = ''; if(f) sendImage(f); }; }
      if(mic) mic.onclick = recStart;
      var fo = document.getElementById('mcForm');
      if(fo){
        var eb = document.createElement('button'); eb.type = 'button'; eb.className = 'mc-emo'; eb.setAttribute('aria-label', 'Émojis'); eb.textContent = '😊'; eb.onclick = toggleEmoji; fo.insertBefore(eb, ta);
        var di = document.createElement('input'); di.type = 'file'; di.id = 'mcDoc'; di.hidden = true; di.accept = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv'; di.onchange = function(){ var f = di.files && di.files[0]; di.value = ''; if(f) sendDoc(f); }; fo.appendChild(di);
        if(att){ att.onclick = openAttach; att.setAttribute('aria-label', 'Joindre'); att.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/></svg>'; }
      }
    }
    var hd = el.querySelector('.mc-head');
    if(hd){ var sb2 = document.createElement('button'); sb2.type = 'button'; sb2.className = 'mc-opt'; sb2.setAttribute('aria-label', 'Rechercher dans la discussion'); sb2.textContent = '🔍'; sb2.onclick = window.mkMsgSearch; hd.insertBefore(sb2, hd.querySelector('.mc-opt') || null); }
    if(ta && isG){ ta.addEventListener('input', mentionCheck); ta.addEventListener('blur', function(){ setTimeout(function(){ var b = document.getElementById('mcMen'); if(b) b.remove(); }, 200); }); }
    ttlBar();
    var mbox = document.getElementById('mcMsgs');
    if(mbox){
      var dn = document.createElement('button'); dn.type = 'button'; dn.id = 'mcDown'; dn.className = 'mc-down'; dn.hidden = true; dn.setAttribute('aria-label', 'Aller en bas'); dn.innerHTML = '⌄';
      dn.onclick = function(){ mbox.scrollTo({ top:mbox.scrollHeight, behavior:'smooth' }); };
      mbox.parentNode.appendChild(dn);
      mbox.addEventListener('scroll', function(){ dn.hidden = (mbox.scrollHeight - mbox.scrollTop - mbox.clientHeight) < 220; }, { passive:true });
      mbox.addEventListener('click', function(e){
        var t = e.target, rp = t.closest && t.closest('[data-rp]'), q = t.closest && t.closest('[data-qid]'), vt = t.closest && t.closest('[data-vote]'), pv = t.closest && t.closest('[data-voters]'), dmEl = t.closest && t.closest('[data-dm]');
        if(dmEl){ e.preventDefault(); window.mkProfileView(dmEl.getAttribute('data-id')); }
        else if(pv){ e.preventDefault(); showVoters(Number(pv.getAttribute('data-voters'))); }
        else if(vt){ e.preventDefault(); vote(vt.getAttribute('data-vote')); }
        else if(rp){ e.preventDefault(); var id = Number(rp.getAttribute('data-rp')); var m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(m) setReply(m); }
        else if(q){ jumpTo(Number(q.getAttribute('data-qid'))); }
        else if(t.closest && t.closest('[data-rx]')){ var rb = t.closest('[data-rx]'); mkReact(Number(rb.getAttribute('data-rx')), rb.getAttribute('data-e')); }
        else { var bub = t.closest && t.closest('.mc-b'); if(bub && !t.closest('a,audio,img,button,.mc-poll')){ var rid = Number(bub.parentNode.getAttribute('data-id')); if(rid) openMsgSheet(rid); } }
      });
      /* glisser un message vers la droite = y répondre */
      var sw = null;
      mbox.addEventListener('touchstart', function(e){
        var r = e.target.closest && e.target.closest('.mc-r[data-id]'); if(!r || e.target.closest('audio') || e.touches.length !== 1 || !Number(r.getAttribute('data-id'))){ sw = null; return; }
        sw = { r:r, x:e.touches[0].clientX, y:e.touches[0].clientY, dx:0, on:false };
      }, { passive:true });
      mbox.addEventListener('touchmove', function(e){
        if(!sw) return; var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
        if(!sw.on && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)){ sw = null; return; }
        if(dx > 12){ sw.on = true; sw.dx = Math.min(dx, 80); var b = sw.r.querySelector('.mc-b'); if(b) b.style.transform = 'translateX(' + sw.dx + 'px)'; }
      }, { passive:true });
      var swEnd = function(){
        if(!sw) return; var b = sw.r.querySelector('.mc-b'); if(b){ b.style.transition = 'transform .15s'; b.style.transform = ''; setTimeout(function(){ b.style.transition = ''; }, 170); }
        if(sw.on && sw.dx >= 60){ var id = Number(sw.r.getAttribute('data-id')), m = cur && cur.msgs.filter(function(x){ return x.id === id; })[0]; if(m) setReply(m); }
        sw = null;
      };
      mbox.addEventListener('touchend', swEnd); mbox.addEventListener('touchcancel', swEnd);
    }
    if(mbox){ var rr = function(){ if(cur && cur.dirty){ cur.dirty = false; renderMsgs(); } }; mbox.addEventListener('pause', rr, true); mbox.addEventListener('ended', rr, true); }
    var cached = msgCacheGet(room).filter(function(m){ return !(m.id <= getClr(room)); });
    if(cached.length){ cur.msgs = cached; cur.stick = true; renderMsgs(true); }
    var wm = warm[room]; delete warm[room];
    var first = (wm && Date.now() - wm.t < 15000) ? wm.p : api('list', { room:room, after:0 });
    first.then(function(j){
      if(!cur || cur.room !== room) return;
      if(j && j.reason === 'blocked'){ showBlocked(j); return; }
      cur.fullAt = Date.now();
      cur.polls = (j && j.polls) || {}; cur.pollsJson = JSON.stringify(cur.polls);
      cur.reacts = (j && j.reacts) || {}; cur.rxJson = JSON.stringify(cur.reacts);
      if(j && j.ok){ if(j.gperm) applyPerm(j.gperm); setPeer(j); }
      cur.msgs = (j && j.ok) ? (j.messages || []).filter(function(m){ return !(m.id <= getClr(room)); }) : [];
      oqGet().forEach(function(q){ if(q.room === room && !cur.msgs.some(function(m){ return m.k === q.k; })) cur.msgs.push({ id:0, k:q.k, phone:s.phone, role:'user', name:myName(), text:q.text, ts:q.ts, pending:true, queued:true }); });
      cur.pinned = (j && j.ok && j.pinned) || null; showPin();
      cur.stick = true; renderMsgs(true);
      if(j && j.ok) msgCachePut(room, cur.msgs);
      var mx = 0; cur.msgs.forEach(function(m){ if(m.id > mx) mx = m.id; }); setSeen(room, mx);
      if(!(j && j.ok)){ var b = document.getElementById('mcMsgs'); if(b) b.innerHTML = (j && (j.reason === 'not-member' || j.reason === 'room')) ? '<div class="mc-empty">' + esc(j.error || 'Tu n’as plus accès à ce groupe.') + '</div>' : '<div class="mc-empty">Impossible de charger la discussion.<br>Vérifie ta connexion puis réessaie.</div>'; }
    }).catch(function(){ if(cur && cur.room === room && cur.msgs.length) return; var b = document.getElementById('mcMsgs'); if(b) b.innerHTML = '<div class="mc-empty">Impossible de charger la discussion.<br>Vérifie ta connexion puis réessaie.</div>'; });
    if(timer) clearTimeout(timer);
    pollLoop();
    rtOpen(room);
    if(presTimer) clearInterval(presTimer);
    presTimer = setInterval(updPres, 1000);
  };
  document.addEventListener('visibilitychange', function(){ if(!document.hidden){ mkLastAct = Date.now(); poll(); refreshSummary(); if(cur && !ws && !wsRetry){ wsTry = 0; rtOpen(cur.room); } } });
  /* Présence : tant que l'application est ouverte et visible, on signale « en ligne » toutes les 20 s */
  function ping(){ if(document.hidden || !session()) return; api('ping').catch(function(){}); }
  setInterval(ping, 20000); setTimeout(ping, 3000);
  setInterval(function(){ if(!document.hidden && document.getElementById('mkStories')) loadStatuses(); }, 30000);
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
  window.mkGo = function(k){ try{ __mkClassic = true; }catch(e){} window.__mkClassic = true; try{ window.__mkTitle = FPB_HELP_GO[k][0]; }catch(e){} try{ FPB_HELP_GO[k][1](); }catch(e){ try{ state = { view:'list' }; render(); }catch(e2){} } };
  window.mkClassic = function(){ window.mkInbox(); };   /* l'ancien tableau de bord FicheProBot n'est plus affiché */
  window.mkInbox = function(){ window.__mkClassic = false; try{ state = { view:'list' }; render(); }catch(e){} };

  function sync(){
    var s = session(), el = document.getElementById('mkInbox');
    var want = !!s && state && state.view === 'list';   /* plus jamais l'ancien accueil FicheProBot pour un compte connecté */
    try{
      var hc = document.documentElement.classList;
      hc.toggle('mk-on', !!s);
      hc.toggle('mk-home', want);
    }catch(e){}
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

  /* ===== Mes achats : écran Mr KINVOS (12/2026) — mêmes données et mêmes boutons que l'ancien écran, sans son affichage ===== */
  var purch = { rows:[], loading:false, err:'', note:'', busy:-1 };
  function isOwner(){ try{ return !!isOwnerAccount(); }catch(e){ return false; } }
  function purchHtml(){
    var h = '<div class="mp-wrap"><div class="mp-top"><button type="button" class="mp-bk" aria-label="Retour" onclick="mkPurchClose()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>Mes achats</h2><button type="button" class="mp-rf" aria-label="Actualiser" onclick="mkPurchLoad()">🔄</button></div><div class="mp-body">';
    if(purch.note) h += '<div class="mp-msg">' + esc(purch.note) + '</div>';
    if(purch.loading && !purch.rows.length){ h += '<div class="mp-load">Chargement de tes achats…</div>'; }
    else if(purch.err && !purch.rows.length){ h += '<div class="mp-empty"><i>📡</i><b>Achats indisponibles</b>' + esc(purch.err) + '</div>'; }
    else if(!purch.rows.length){ h += '<div class="mp-empty"><i>🧾</i><b>Aucun achat pour le moment</b>Tes fiches prêtes, tes résumés et tes ressources payés apparaîtront ici, avec leur bouton de téléchargement.</div>'; }
    else {
      var sec = null;
      purch.rows.forEach(function(r, i){
        if(r.sec !== sec){ sec = r.sec; h += '<div class="mp-sec">' + esc(sec) + '</div>'; }
        var sub = /^↳/.test(r.title), grp = /^extra:group:/.test(r.key || '');
        h += '<div class="mp-card' + (sub ? ' sub' : '') + '"><div class="mp-t">' + esc(String(r.title).replace(/^↳\s*/, '')) + '</div><div class="mp-s' + (r.ok ? ' ok' : '') + '">' + (r.ok ? '✓ ' : '') + esc(r.status) + '</div>'
          + ((r.btn && r.act) ? '<button type="button" class="mp-b" ' + (purch.busy === i ? 'disabled' : '') + ' onclick="mkPurchDl(' + i + ')">' + (purch.busy === i ? 'Préparation…' : (grp ? '📚 Choisir le niveau' : '⬇️ ' + esc(r.btn))) + '</button>' : '') + '</div>';
      });
    }
    h += '<button type="button" class="mp-link" onclick="mkPurchHelp()">Un achat a disparu ? Demander à Mr KINVOS</button></div></div>';
    return h;
  }
  function purchPaint(){
    var el = document.getElementById('mkPurch'); if(!el) return;
    var b = el.querySelector('.mp-body'), y = b ? b.scrollTop : 0;
    el.innerHTML = purchHtml();
    var nb = el.querySelector('.mp-body'); if(nb) nb.scrollTop = y;
  }
  window.mkPurchLoad = function(){
    if(typeof fpbPurchasesForChat !== 'function'){ purch.err = 'Cette page n’est pas encore chargée. Réessaie dans un instant.'; purchPaint(); return; }
    purch.loading = true; purch.err = ''; purchPaint();
    Promise.resolve().then(function(){ return fpbPurchasesForChat(); }).then(function(rows){ purch.rows = rows || []; purch.loading = false; purchPaint(); })
      .catch(function(e){ console.error(e); purch.loading = false; purch.err = 'Impossible de charger tes achats pour le moment. Vérifie ta connexion puis touche 🔄.'; purchPaint(); });
  };
  window.mkPurchases = function(){
    if(!session()){ try{ fpbHelpOpen(); }catch(e){} return; }
    try{ if(document.getElementById('hpOv')) fpbHelpClose(true); }catch(e){}
    if(document.getElementById('mkChat')) window.mkCloseRoom();
    purch.note = ''; purch.busy = -1;
    var el = document.getElementById('mkPurch');
    if(!el){ el = document.createElement('div'); el.id = 'mkPurch'; document.body.appendChild(el); }
    tab = 'menu'; updateBar();
    purchPaint();
    window.mkPurchLoad();
  };
  window.mkPurchClose = function(){ var el = document.getElementById('mkPurch'); if(el) el.remove(); tab = 'menu'; try{ window.__mkClassic = false; if(!(state && state.view === 'list')){ state = { view:'list' }; render(); } else sync(); }catch(e){} };
  window.mkPurchHelp = function(){ window.mkPurchClose(); setTimeout(function(){ window.mkAsk('Je ne retrouve plus un de mes achats'); }, 50); };
  window.mkPurchDl = function(i){
    var r = purch.rows[i]; if(!r || !r.act || purch.busy >= 0) return;
    if(/^extra:group:/.test(r.key || '')){ window.mkPurchClose(); setTimeout(function(){ window.mkAsk('Mes achats'); }, 50); return; }   /* « Tous les niveaux » : le niveau se choisit avec Mr KINVOS */
    purch.busy = i; purch.note = ''; purchPaint();
    var al = window.alert, msgs = [];
    window.alert = function(m){ msgs.push(String(m == null ? '' : m)); };
    Promise.resolve().then(function(){ return r.act(); }).catch(function(e){ console.error(e); msgs.push('Le téléchargement a échoué. Réessaie dans un instant.'); })
      .then(function(){
        window.alert = al; purch.busy = -1; purch.note = msgs.join(' ');
        /* si l'action a ouvert un écran de l'ancienne application, on revient à celui-ci */
        try{ if(state && state.view !== 'list' && document.getElementById('mkPurch')){ state = { view:'list' }; render(); } }catch(e){}
        purchPaint();
        window.mkPurchLoad();
      });
  };
  /* le chat et les anciens liens ouvrent maintenant cet écran */
  var op0 = window.openPurchases;
  window.openPurchases = function(){ if(session()) return window.mkPurchases(); return op0 && op0.apply(this, arguments); };
  try{ if(window.FPB_HELP_GO && FPB_HELP_GO.purchases) FPB_HELP_GO.purchases[1] = function(){ window.mkPurchases(); }; }catch(e){}
  try{ if(typeof FPB_HELP_GO !== 'undefined' && FPB_HELP_GO.purchases) FPB_HELP_GO.purchases[1] = function(){ window.mkPurchases(); }; }catch(e){}

  /* ===== HISTORIQUE DES TÉLÉCHARGEMENTS (12/2026) : espace propre à Mr KINVOS (plus dans la discussion) ===== */
  var dlh = { rows:[], shown:[], loading:false, filter:'', select:false, sel:{}, note:'', busy:-1 };
  function dlhType(k){ try{ return FPB_DLH_TYPES[k] || { icon:'📄', label:'Document' }; }catch(e){ return { icon:'📄', label:'Document' }; } }
  function dlhKey(it){ try{ return fpbDlKey(it); }catch(e){ return 't' + it.ts; } }
  function dlhDate(ts){ try{ return fpbDlHistoryDate(ts); }catch(e){ return ''; } }
  function dlhAgainFn(it){ try{ return fpbDlHistoryAgainAction(it); }catch(e){ return null; } }
  function dlhCount(it){ try{ return fpbDlCountOf(it); }catch(e){ return 0; } }
  function dlhMax(){ try{ return FPB_DL_MAX; }catch(e){ return 2; } }
  function dlhCan(it){ try{ return !!dlhAgainFn(it) && fpbDlIsLatest(it) && (isOwner() || dlhCount(it) < dlhMax()); }catch(e){ return false; } }
  function dlhSelCount(){ return Object.keys(dlh.sel).length; }
  function dlhHtml(){
    var rows = dlh.rows, counts = {};
    rows.forEach(function(it){ counts[it.kind] = (counts[it.kind] || 0) + 1; });
    if(dlh.filter && !counts[dlh.filter]) dlh.filter = '';
    dlh.shown = dlh.filter ? rows.filter(function(it){ return it.kind === dlh.filter; }) : rows.slice();
    var h = '<div class="dh-wrap"><div class="dh-top"><button type="button" class="dh-bk" aria-label="Retour" onclick="mkDlhClose()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>Historique des téléchargements</h2><button type="button" class="dh-rf" aria-label="Actualiser" onclick="mkDlhLoad()">🔄</button></div>'
      + '<div class="dh-sub">Tout ce que tu as téléchargé, hors fiches.</div>';
    if(rows.length > 1 && Object.keys(counts).length > 1){
      h += '<div class="dh-fl"><button type="button" class="' + (dlh.filter ? '' : 'on') + '" onclick="mkDlhFilter(\'\')">Tout (' + rows.length + ')</button>'
        + Object.keys(counts).sort(function(a, b){ return counts[b] - counts[a]; }).map(function(k){ var t = dlhType(k); return '<button type="button" class="' + (dlh.filter === k ? 'on' : '') + '" onclick="mkDlhFilter(\'' + esc(k) + '\')">' + t.icon + ' ' + esc(t.label) + ' (' + counts[k] + ')</button>'; }).join('') + '</div>';
    }
    h += '<div class="dh-body' + (dlh.select ? ' selmode' : '') + '">';
    if(dlh.note) h += '<div class="dh-msg">' + esc(dlh.note) + '</div>';
    if(dlh.loading && !rows.length){ h += '<div class="dh-load">Chargement de ton historique…</div>'; }
    else if(!rows.length){ h += '<div class="dh-empty"><i>🕘</i><b>Aucun téléchargement pour le moment</b>Tes démarches, ressources, résumés, épreuves, cahiers, planifications, listes, points d’exécution, statistiques et fiches d’intégration téléchargés apparaîtront ici.</div>'; }
    else {
      dlh.shown.forEach(function(it, i){
        var t = dlhType(it.kind), on = !!dlh.sel[dlhKey(it)], can = dlhCan(it), n = dlhCount(it);
        h += '<div class="dh-card' + (on ? ' sel' : '') + '"' + (dlh.select ? ' onclick="mkDlhToggle(' + i + ')"' : '') + '><span class="dh-ic">' + t.icon + '</span><div class="dh-tx"><div class="dh-t">' + esc(it.label) + '</div><div class="dh-s">' + esc(t.label) + (it.classe ? ' · ' + esc(it.classe) : '') + ' · ' + esc(dlhDate(it.ts)) + '</div></div>'
          + (dlh.select ? '<span class="dh-ck">' + (on ? '✓' : '') + '</span>' : '')
          + (!dlh.select && can ? '<button type="button" class="dh-b" ' + (dlh.busy === i ? 'disabled' : '') + ' onclick="mkDlhAgain(' + i + ')">' + (dlh.busy === i ? 'Préparation…' : '⬇️ Télécharger à nouveau') + '</button>' : '')
          + (!dlh.select && !can && dlhAgainFn(it) && !isOwner() && n >= dlhMax() ? '<div class="dh-lim">Limite de ' + dlhMax() + ' téléchargements atteinte pour ce document.</div>' : '')
          + '</div>';
      });
      if(!dlh.select) h += '<div class="dh-tools"><button type="button" onclick="mkDlhSelMode(true)">☑️ Sélectionner</button><button type="button" class="red" onclick="mkDlhDelAll()">🗑 Tout supprimer</button></div>';
    }
    h += '</div>';
    if(dlh.select){
      var n2 = dlhSelCount(), allOn2 = dlh.shown.length && dlh.shown.every(function(it){ return dlh.sel[dlhKey(it)]; }), b2 = dlh.busy === -2 ? ' disabled' : '';
      h += '<div class="dh-selbar"><button type="button" class="dl" ' + (n2 && !b2 ? '' : 'disabled') + ' onclick="mkDlhDlSel()">' + (dlh.busy === -2 ? 'Préparation…' : '⬇️ Télécharger' + (n2 ? ' (' + n2 + ')' : '')) + '</button><button type="button" class="red" ' + (n2 && !b2 ? '' : 'disabled') + ' onclick="mkDlhDelSel()">🗑 Supprimer' + (n2 ? ' (' + n2 + ')' : '') + '</button><button type="button"' + b2 + ' onclick="mkDlhSelAll()">' + (allOn2 ? 'Tout décocher' : 'Tout cocher') + '</button><button type="button"' + b2 + ' onclick="mkDlhSelMode(false)">Annuler</button></div>';
    }
    return h + '</div>';
  }
  function dlhPaint(){
    var el = document.getElementById('mkDlh'); if(!el) return;
    var b = el.querySelector('.dh-body'), y = b ? b.scrollTop : 0, f = el.querySelector('.dh-fl'), fx = f ? f.scrollLeft : 0;
    el.innerHTML = dlhHtml();
    try{ document.body.classList.toggle('mk-dlh-sel', !!dlh.select); }catch(e){}
    var nb = el.querySelector('.dh-body'); if(nb) nb.scrollTop = y;
    var nf = el.querySelector('.dh-fl'); if(nf) nf.scrollLeft = fx;
  }
  window.mkDlhLoad = function(){
    if(typeof fpbLoadDlHistory !== 'function'){ dlh.note = 'Cette page n’est pas encore chargée. Réessaie dans un instant.'; dlhPaint(); return Promise.resolve(); }
    dlh.loading = true; dlhPaint();
    return Promise.resolve().then(function(){ return fpbLoadDlHistory(); }).then(function(){
      dlh.rows = (Array.isArray(fpbDlHistory) ? fpbDlHistory.slice() : []).sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); });
      dlh.loading = false; dlhPaint();
    }).catch(function(e){ console.error(e); dlh.loading = false; dlh.note = 'Impossible de charger ton historique pour le moment. Vérifie ta connexion puis touche 🔄.'; dlhPaint(); });
  };
  window.mkDlHistory = function(){
    if(!session()){ try{ fpbHelpOpen(); }catch(e){} return; }
    try{ if(document.getElementById('hpOv')) fpbHelpClose(true); }catch(e){}
    if(document.getElementById('mkChat')) window.mkCloseRoom();
    var pu = document.getElementById('mkPurch'); if(pu) pu.remove();
    dlh.note = ''; dlh.busy = -1; dlh.select = false; dlh.sel = {}; dlh.filter = '';
    var el = document.getElementById('mkDlh');
    if(!el){ el = document.createElement('div'); el.id = 'mkDlh'; document.body.appendChild(el); }
    tab = 'menu'; updateBar();
    dlhPaint();
    window.mkDlhLoad();
  };
  window.mkDlhClose = function(){ var el = document.getElementById('mkDlh'); if(el) el.remove(); try{ document.body.classList.remove('mk-dlh-sel'); }catch(e){} tab = 'menu'; try{ window.__mkClassic = false; if(!(state && state.view === 'list')){ state = { view:'list' }; render(); } else sync(); }catch(e){} };
  window.mkDlhFilter = function(k){ dlh.filter = k || ''; dlhPaint(); var b = document.querySelector('#mkDlh .dh-body'); if(b) b.scrollTop = 0; };
  window.mkDlhSelMode = function(on){ dlh.select = !!on; dlh.sel = {}; dlh.note = ''; dlhPaint(); };
  window.mkDlhToggle = function(i){ var it = dlh.shown[i]; if(!it) return; var k = dlhKey(it); if(dlh.sel[k]) delete dlh.sel[k]; else dlh.sel[k] = 1; dlhPaint(); };
  window.mkDlhSelAll = function(){
    var keys = dlh.shown.map(dlhKey), allOn = keys.length && keys.every(function(k){ return dlh.sel[k]; });
    dlh.sel = {}; if(!allOn) keys.forEach(function(k){ dlh.sel[k] = 1; }); dlhPaint();
  };
  window.mkDlhAgain = function(i){
    var it = dlh.shown[i], act = it && dlhAgainFn(it); if(!act || dlh.busy >= 0) return;
    if(!isOwner() && dlhCount(it) >= dlhMax()){ dlh.note = 'Ce document a déjà été téléchargé ' + dlhMax() + ' fois : c’est le maximum pour les autres fichiers.'; dlhPaint(); return; }
    dlh.busy = i; dlh.note = ''; dlhPaint();
    var al = window.alert, msgs = [];
    window.alert = function(m){ msgs.push(String(m == null ? '' : m)); };
    Promise.resolve().then(function(){ return act(); }).catch(function(e){ console.error(e); msgs.push('Le téléchargement a échoué. Réessaie dans un instant.'); })
      .then(function(){
        window.alert = al; dlh.busy = -1; dlh.note = msgs.join(' ');
        try{ if(state && state.view !== 'list' && document.getElementById('mkDlh')){ state = { view:'list' }; render(); } }catch(e){}
        dlhPaint();
        setTimeout(function(){ if(document.getElementById('mkDlh')) window.mkDlhLoad(); }, 900);   /* le nouveau téléchargement s'enregistre juste après */
      });
  };
  function dlhDelete(all){
    var items = all ? dlh.rows.slice() : dlh.rows.filter(function(it){ return dlh.sel[dlhKey(it)]; });
    if(!items.length) return;
    var txt = all ? 'Supprimer TOUT l’historique des téléchargements (' + items.length + ' entrée' + (items.length > 1 ? 's' : '') + ') ?\n\nTes achats et tes fiches ne sont pas touchés.'
                  : 'Supprimer ' + items.length + ' entrée' + (items.length > 1 ? 's' : '') + ' de l’historique ?\n\nTes achats et tes fiches ne sont pas touchés.';
    if(!confirm(txt)) return;
    var ids = items.filter(function(it){ return it.id != null; }).map(function(it){ return it.id; });
    var req = Promise.resolve();
    if(all || ids.length){
      req = fetch(PAYMENT_API_BASE + '/api/delete-download-history', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(Object.assign({}, dlIdentity(), all ? { all:true } : { ids:ids })) }).catch(function(){});
    }
    req.then(function(){
      var gone = {}; items.forEach(function(it){ gone[dlhKey(it)] = 1; });
      try{ fpbDlHistory = all ? [] : fpbDlHistory.filter(function(it){ return !gone[dlhKey(it)]; }); }catch(e){}
      try{
        if(all) localStorage.removeItem(FPB_DL_LOG_KEY);
        else {
          var sig = function(it){ return [it.kind, it.label, it.ref].join('|'); }, dropped = {};
          items.forEach(function(it){ dropped[sig(it)] = 1; });
          localStorage.setItem(FPB_DL_LOG_KEY, JSON.stringify(JSON.parse(localStorage.getItem(FPB_DL_LOG_KEY) || '[]').filter(function(it){ return !dropped[sig(it)]; })));
        }
      }catch(e){}
      dlh.rows = all ? [] : dlh.rows.filter(function(it){ return !gone[dlhKey(it)]; });
      dlh.select = false; dlh.sel = {}; dlh.note = '';
      dlhPaint();
    });
  }
  window.mkDlhDlSel = function(){
    if(dlh.busy === -2) return;
    var picked = dlh.rows.filter(function(it){ return dlh.sel[dlhKey(it)]; });
    if(!picked.length) return;
    var list = picked.filter(dlhCan), skipped = picked.length - list.length;
    if(!list.length){ dlh.note = 'Ces documents ne peuvent pas être téléchargés à nouveau (limite de ' + dlhMax() + ' téléchargements atteinte ou fichier indisponible).'; dlhPaint(); return; }
    dlh.busy = -2; dlh.note = ''; dlhPaint();
    var al = window.alert, msgs = [];
    window.alert = function(m){ msgs.push(String(m == null ? '' : m)); };
    var seq = Promise.resolve();
    list.forEach(function(it){
      seq = seq.then(function(){ var act = dlhAgainFn(it); return act ? act() : null; })
        .catch(function(e){ console.error(e); msgs.push('Un téléchargement a échoué.'); })
        .then(function(){ return new Promise(function(r){ setTimeout(r, 800); }); });
    });
    seq.then(function(){
      window.alert = al; dlh.busy = -1; dlh.select = false; dlh.sel = {};
      var ok = list.length;
      dlh.note = (msgs.length ? msgs.join(' ') + ' ' : '') + ok + ' document' + (ok > 1 ? 's' : '') + ' envoyé' + (ok > 1 ? 's' : '') + ' au téléchargement.' + (skipped ? ' ' + skipped + ' non disponible' + (skipped > 1 ? 's' : '') + ' (limite atteinte).' : '');
      try{ if(state && state.view !== 'list' && document.getElementById('mkDlh')){ state = { view:'list' }; render(); } }catch(e){}
      dlhPaint();
      setTimeout(function(){ if(document.getElementById('mkDlh')) window.mkDlhLoad(); }, 900);
    });
  };
  window.mkDlhDelAll = function(){ dlhDelete(true); };
  window.mkDlhDelSel = function(){ dlhDelete(false); };
  /* le chat, le menu et les anciens liens ouvrent maintenant cet écran (l'historique n'est plus affiché dans la discussion) */
  var odh0 = window.openDlHistory;
  window.openDlHistory = function(){ if(session()) return window.mkDlHistory(); return odh0 && odh0.apply(this, arguments); };
  try{ if(typeof FPB_HELP_GO !== 'undefined' && FPB_HELP_GO.dlhistory) FPB_HELP_GO.dlhistory[1] = function(){ window.mkDlHistory(); }; }catch(e){}
  /* Espace administrateur : réservé au compte propriétaire (administrateur de la plateforme) */
  window.mkAdmin = function(){
    var s = session(); if(!s || !isOwner()) return;
    fetch('/api/mk-account', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ action:'admintoken', phone:s.phone, code:s.code }) })
      .then(function(r){ return r.json(); })
      .then(function(j){ if(j && j.adminToken){ try{ sessionStorage.setItem('fpb_admin_token', j.adminToken); }catch(e){} } location.href = 'admin-dashboard.html'; })
      .catch(function(){ location.href = 'admin-dashboard.html'; });
  };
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
  /* ===== Ouverture de la conversation depuis une notification push (décembre 2026) ===== */
  function openFromPush(room, tries){
    room = String(room || ''); if(!room) return;
    tries = tries || 0;
    var ok = /^(group|g:\d+|admin|dm:[A-Za-z0-9-]{3,24})$/.test(room);
    if(!ok) return;
    if(!session() || typeof window.mkOpenRoom !== 'function'){ if(tries < 20) setTimeout(function(){ openFromPush(room, tries + 1); }, 500); return; }
    setTimeout(function(){ try{ window.mkOpenRoom(room); }catch(e){} }, 150);
  }
  try{
    if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function(ev){
      var d = ev && ev.data; if(d && d.type === 'mk-open-room') openFromPush(d.room);
    });
  }catch(e){}
  try{
    var q = new URLSearchParams(location.search).get('mkroom');
    if(q){ openFromPush(q); try{ history.replaceState(null, '', location.pathname + location.hash); }catch(e){} }
  }catch(e){}
  /* le badge de l'icône disparaît quand on revient dans l'application */
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible'){ try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){} }
  });
  try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){}
  try{ sync(); }catch(e){}
})();
