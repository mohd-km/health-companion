const cacheName = 'health-companion-v2';
const publicAssets = [
  '/manifest.webmanifest?v=19',
  '/icon.svg?v=19',
  '/assets/icon-180.png?v=19'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(cacheName)
      .then(cache => cache.addAll(publicAssets))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== cacheName).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(cacheName).then(async cache => {
        const cached = await cache.match('/index.html');
        const net = fetch(request).then(res => {
          if (res.ok) cache.put('/index.html', res.clone());
          else if (res.status === 401) cache.delete('/index.html');
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // Cache-first for all authenticated static CSS, JS, and WebP/PNG/SVG assets
  event.respondWith(
    caches.open(cacheName).then(async cache => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
  );
});
