import { withoutStepCounts } from './health-guidance.js';

const cacheName = 'health-companion-v8';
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

self.addEventListener('push', event => {
  let payload;
  try { payload = event.data?.json(); } catch {}
  const title = typeof payload?.title === 'string' && payload.title.trim() ? withoutStepCounts(payload.title.trim()) : 'Health Companion';
  const body = typeof payload?.body === 'string' && payload.body.trim() ? withoutStepCounts(payload.body.trim()) : 'You have a health reminder.';
  const targetPath = payload?.url === '/#exercise' || payload?.url === '/#diet' ? payload.url : '/';
  const tag = typeof payload?.tag === 'string' && payload.tag.trim() ? payload.tag.trim() : 'health-reminder';
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: '/assets/icon-180.png?v=19',
    tag,
    renotify: tag === 'health-activity',
    data: { path: targetPath },
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const rawPath = event.notification.data?.path;
  const path = rawPath === '/#exercise' || rawPath === '/#diet' ? rawPath : '/';
  const target = new URL(path, self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin);
    if (!existing) return self.clients.openWindow(target);
    const windowClient = existing.url === target ? existing : await existing.navigate(target);
    return (windowClient ?? existing).focus();
  })());
});
