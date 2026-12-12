const CACHE_NAME = 'lhinvestigator-pwa-v10';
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
  './svg/term_12.svg',
  './svg/term_13.svg',
  './svg/term_21.svg',
  './svg/term_23.svg',
  './svg/term_24.svg',
  './svg/term_25.svg',
  './svg/term_26.svg',
  './svg/term_27.svg',
  './svg/term_28.svg',
  './svg/term_36.svg',
  './svg/term_58.svg',
  './svg/term_7.svg',
  './svg/term_91.svg',
  './svg/term_92.svg',
  './svg/term_93.svg',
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
