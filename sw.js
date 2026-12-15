// Helldiver Go! v0.9.45 — Auto-Updating Offline-First Service Worker
const CACHE_NAME = 'helldiver-go-v0.9.45';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/assets.js',
  './js/icons.js',
  './js/data.js',
  './js/audio.js',
  './js/sprites.js',
  './js/engine.js',
  './js/ui.js',
  './assets/ally_seaf.webp',
  './assets/ally_rover.webp',
  './assets/ally_sentry.webp',
  './assets/sentry_ac.webp',
  './assets/sentry_tesla.webp',
  './assets/sentry_flame.webp',
  './assets/wp_liberator.webp',
  './assets/wp_breaker.webp',
  './assets/wp_scorcher.webp',
  './assets/wp_railgun.webp',
  './assets/bug_heavy.webp',
  './assets/bot_heavy.webp',
  './assets/boss_overlord.webp',
  './assets/bot_devastator.webp',
  './assets/bot_gunship.webp',
  './assets/bot_scorcher.webp',
  './assets/bug_shrieker.webp',
  './assets/bug_spewer.webp',
  './assets/bug_stalker.webp',
  './assets/ill_harvester.webp',
  './assets/ill_overseer.webp',
  './assets/ill_voteless.webp',
  './assets/boss_strider.webp',
  './assets/prop_pod.webp',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/logo_title.webp',
  './assets/helldiver.webp',
  './assets/skin_medic.webp',
  './assets/skin_pyro.webp',
  './assets/skin_arc.webp',
  './assets/bg_armory.webp',
  './assets/bg_calypso.webp',
  './assets/bg_crimsica.webp',
  './assets/bg_hellmire.webp',
  './assets/bg_malevelon.webp',
  './assets/bg_superearth.webp',
  './assets/bg_oshaune.webp',
  './assets/bg_vernen.webp',
  './assets/bg_meridia.webp',
  './assets/bg_cyberstan.webp',
  './assets/bug_scavenger.webp',
  './assets/bug_hunter.webp',
  './assets/bug_titan.webp',
  './assets/bot_trooper.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(
        PRECACHE_URLS.map(u =>
          fetch(new Request(u, { cache: 'reload' }))
            .then(res => (res && res.ok ? cache.put(u, res) : null))
            .catch(() => null)
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrDoc =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.json');

  // NETWORK-FIRST for HTML/JS/CSS/JSON -> Auto-updates immediately when online, instant cache fallback when offline!
  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then(cached =>
            cached || (req.mode === 'navigate' ? caches.match('./index.html') : new Response('Offline', { status: 503 }))
          )
        )
    );
    return;
  }

  // CACHE-FIRST for heavy immutable WebP/PNG art assets
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => new Response('Offline', { status: 503 }));
    })
  );
});
