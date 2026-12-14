// Service worker : Tempo fonctionne hors ligne. Les appels /api ne sont jamais mis en cache.
const CACHE = 'tempo-v7-2026-12-14';
const ASSETS = ['/app/', '/assets/site.css', '/assets/site.js', '/assets/app.css', '/assets/app.js', '/assets/i18n.js', '/assets/fonts/inter-latin.woff2', '/assets/fonts/spacegrotesk-latin.woff2', '/assets/icons/icon-v3.svg', '/assets/icons/mark.svg', '/assets/icons/icon-192-v3.png', '/assets/icons/badge-96.png', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // Pages : le réseau d'abord, la copie hors ligne sinon (l'application /app/ en dernier recours).
  if (e.request.mode === 'navigate') {
    const key = u.pathname.startsWith('/app') ? '/app/' : u.pathname;
    e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r; })
      .catch(() => caches.match(key).then(hit => hit || caches.match('/app/'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => { const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => hit); return hit || net; }));
});
// Notifications push : elles arrivent même quand Tempo est fermé (envoyées par le serveur, voir functions/_lib/push.js).
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = { title: 'Tempo', body: e.data ? e.data.text() : '' }; }
  const url = typeof m.url === 'string' && m.url.startsWith('/app/') ? m.url : '/app/#dashboard';
  e.waitUntil(self.registration.showNotification(String(m.title || 'Tempo').slice(0, 120), { body: String(m.body || '').slice(0, 240), tag: String(m.tag || 'tempo').slice(0, 120), icon: '/assets/icons/icon-192-v3.png', badge: '/assets/icons/badge-96.png', data: { url }, renotify: false }));
});
self.addEventListener('pushsubscriptionchange', e => { e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'push-resub' })))); });
self.addEventListener('notificationclick', e => {
  e.notification.close(); const d = e.notification.data || {}, w = d.waze;
  if (e.action === 'waze' && w && w.startsWith('https://www.waze.com/')) { e.waitUntil(self.clients.openWindow(w)); return; }
  const url = typeof d.url === 'string' && d.url.startsWith('/app/') ? d.url : '/app/#dashboard';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => { const c = cs.find(x => 'focus' in x && new URL(x.url).pathname.startsWith('/app')); if (c) { c.postMessage({ type: 'nav', hash: url.split('#')[1] || 'dashboard' }); return c.focus(); } return self.clients.openWindow(url); }));
});
