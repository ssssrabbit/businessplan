const CACHE_NAME = 'sokuryoushi-pwa-v16';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './past_exams.js',
  './laws.js',
  './glossary.js',
  './glossary_cards.json',
  './storage.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon.svg',
  './svg/term_101.svg',
  './svg/term_103.svg',
  './svg/term_104.svg',
  './svg/term_11.svg',
  './svg/term_13.svg',
  './svg/term_28.svg',
  './svg/term_29.svg',
  './svg/term_30.svg',
  './svg/term_34.svg',
  './svg/term_35.svg',
  './svg/term_4.svg',
  './svg/term_5.svg',
  './svg/term_50.svg',
  './svg/term_53.svg',
  './svg/term_55.svg',
  './svg/term_6.svg',
  './svg/term_61.svg',
  './svg/term_71.svg',
  './svg/term_85.svg',
  './svg/term_89.svg',
  './svg/term_alb.svg',
  './svg/term_dem.svg',
  './svg/term_dsm.svg',
  './svg/term_qzss.svg',
  './svg/term_sar.svg',
  './svg/term_utm.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
