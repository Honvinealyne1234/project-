const CACHE_NAME = 'bank-loan-shell-v2';
const APP_SHELL = [
  '/',
  '/index.html',
  '/app.js',
  '/config.js',
  '/pwa.js',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Banking API responses, uploads, external requests, and writes are never cached.
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) return;

  if (request.mode === 'navigate') {
    const networkResponse = fetch(request);
    event.waitUntil(networkResponse
      .then((response) => response.ok ? caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', response.clone())) : undefined)
      .catch(() => {}));
    event.respondWith(networkResponse.catch(async () => (await caches.match(request)) || (await caches.match('/index.html')) || (await caches.match('/offline.html'))));
    return;
  }

  const cachedResponse = caches.match(request);
  const networkResponse = fetch(request);
  event.waitUntil(networkResponse
    .then((response) => response.ok ? caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())) : undefined)
    .catch(() => {}));
  event.respondWith(cachedResponse.then((cached) => cached || networkResponse.catch(() => caches.match('/offline.html'))));
});
