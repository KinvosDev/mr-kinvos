const CACHE_NAME = 'mrkinvos-cache-v83';
const FILES_TO_CACHE = [
  './index.html',
  './mk-design.css',
  './exercices-structuraux-data.js',
  './maths-concretisation-data.js',
  './epreuves.js',
  './integration.js',
  './execution.js',
  './expression-ecrite.js',
  './liste-classe.js',
  './mr-kinvos-taches.js',
  './email-login.js',
  './messenger.js',
  './mk-pull-refresh.js',
  './legal-docs.js',
  './pwa-install.js',
  './mk-profil.js',
  './mk-retour.js',
  './stats-classe.js',
  './calcul-mental-data.js',
  './ready-docx.js',
  './regrouper-fiches.js',
  './fiche-vector.js',
  './fiche-manuscrite.js',
  './fonts/PlaywriteFRModerne-Regular.ttf',
  './fonts/FiraSans-Medium.ttf',
  './fonts/FiraSans-SemiBold.ttf',
  './fonts/FiraSans-MediumItalic.ttf',
  './fonts/Montserrat-ExtraBold.ttf',
  './fonts/CrimsonText-BoldItalic.ttf',
  './planif-data.js',
  './planif-data-cm1.js',
  './planif-data-cm2.js',
  './planif-data-ce1.js',
  './manifest.json',
  './icon-192.png',
  './mr-kinvos.jpg',
  './icon-512.png',
  './mk-icon-192.png',
  './kinvos-logo.png',
  './mk-icon-512.png',
  './mk-icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.all(FILES_TO_CACHE.map((f) => cache.add(f).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Ne jamais intercepter les requêtes non-GET (POST/PUT/DELETE) ni les appels /api/* :
  // le cache HTTP ne gère que GET, et repasser une requête POST (upload d'image, paiement, etc.)
  // par le service worker peut faire échouer la requête même quand la connexion existe bel et bien.
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.startsWith('/api/')) {
    return;
  }

  // Réseau d'abord (sans jamais relire une vieille réponse du cache HTTP du navigateur),
  // secours sur le cache uniquement hors-ligne. Seules les réponses 200 sont mises en cache
  // (jamais une page d'erreur 404, qui resterait affichée sinon).
  const isPage = event.request.mode === 'navigate';
  const req = isPage ? new Request(event.request, { cache: 'no-store' }) : event.request;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if(res && res.ok){
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

/* ---------- Notifications push (novembre 2026, messages du chat : décembre 2026) ---------- */
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { try { d = { body: event.data.text() }; } catch (e2) {} }
  const title = d.title || 'Mr KINVOS';
  const isChat = d.kind === 'chat';
  event.waitUntil((async () => {
    if (isChat) {
      // Si l'application est déjà ouverte et visible, pas de bandeau : le chat se met à jour tout seul.
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (list.some((c) => c.visibilityState === 'visible' && c.focused)) return;
    }
    const opts = {
      body: d.body || '',
      icon: './mk-icon-192.png',
      badge: './mk-icon-192.png',
      data: { url: d.url || './', room: d.room || '', kind: d.kind || '' }
    };
    if (isChat) {
      opts.tag = d.tag || 'mk-chat';          // une seule notification par conversation (le dernier message remplace le précédent)
      opts.renotify = true;                    // mais le téléphone sonne / vibre quand même à chaque message
      opts.vibrate = [120, 60, 120];
      opts.timestamp = d.ts || Date.now();
      opts.actions = [{ action: 'open', title: 'Répondre' }];
      try { if (self.navigator && self.navigator.setAppBadge) self.navigator.setAppBadge(); } catch (e) {}
    }
    await self.registration.showNotification(title, opts);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || './', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.location.origin) && 'focus' in c) {
          // Messages du chat : on ouvre directement la conversation, sans recharger l'application.
          if (data.kind === 'chat' && data.room) {
            c.postMessage({ type: 'mk-open-room', room: data.room });
            return c.focus();
          }
          return c.focus().then(() => ('navigate' in c && c.url !== target ? c.navigate(target) : undefined));
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
