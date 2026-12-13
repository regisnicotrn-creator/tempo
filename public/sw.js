// Service worker : Tempo fonctionne hors ligne. Les appels /api ne sont jamais mis en cache.
const CACHE = 'tempo-v1-2026-12-13c';
const ASSETS = ['/', '/index.html', '/assets/app.css', '/assets/app.js', '/assets/i18n.js', '/assets/fonts/inter-latin.woff2', '/assets/fonts/spacegrotesk-latin.woff2', '/assets/icons/icon.svg', '/assets/icons/icon-192.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('/index.html', c)); return r; }).catch(() => caches.match('/index.html'))); return; }
  e.respondWith(caches.match(e.request).then(hit => { const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => hit); return hit || net; }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); const w = e.notification.data && e.notification.data.waze; if (e.action === 'waze' && w && w.startsWith('https://www.waze.com/')) { e.waitUntil(self.clients.openWindow(w)); return; } e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => { const c = cs.find(x => 'focus' in x); return c ? c.focus() : self.clients.openWindow('/#dashboard'); })); });
