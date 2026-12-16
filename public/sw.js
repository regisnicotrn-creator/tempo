// Service worker : Tempo fonctionne hors ligne. Les appels /api ne sont jamais mis en cache.
const CACHE = 'tempo-v10-2026-12-16';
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
// Chaque notification est personnalisée : boutons selon le cas, icône à la couleur de la catégorie, image du jour pour le résumé.
const WAZE = m => m.geo && isFinite(m.geo[0]) && isFinite(m.geo[1]) ? `https://www.waze.com/ul?ll=${(+m.geo[0]).toFixed(6)},${(+m.geo[1]).toFixed(6)}&navigate=yes` : 'https://www.waze.com/ul?q=' + encodeURIComponent(m.lieu || '') + '&navigate=yes';
const COLOR = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#5EEAD4';
async function dataUrl(cv) { const b = await cv.convertToBlob({ type: 'image/png' }); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return 'data:image/png;base64,' + btoa(s); }
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
// Grande icône : un carré arrondi à la couleur de la catégorie, avec un pictogramme simple.
async function catIcon(m) {
  if (typeof OffscreenCanvas === 'undefined') return '/assets/icons/icon-192-v3.png';
  const cv = new OffscreenCanvas(192, 192), x = cv.getContext('2d'), c = COLOR(m.color);
  rr(x, 0, 0, 192, 192, 44); x.fillStyle = c; x.fill();
  x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round';
  if (m.kind === 'dep') { x.beginPath(); x.arc(96, 82, 34, Math.PI * 0.85, Math.PI * 2.15); x.lineTo(96, 148); x.closePath(); x.stroke(); x.beginPath(); x.arc(96, 82, 11, 0, Math.PI * 2); x.fill(); }
  else if (m.kind === 'day') { rr(x, 46, 54, 100, 92, 14); x.stroke(); x.beginPath(); x.moveTo(46, 84); x.lineTo(146, 84); x.moveTo(74, 42); x.lineTo(74, 62); x.moveTo(118, 42); x.lineTo(118, 62); x.stroke(); }
  else { x.beginPath(); x.arc(96, 96, 48, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(96, 68); x.lineTo(96, 98); x.lineTo(118, 112); x.stroke(); }
  return dataUrl(cv);
}
// Image du résumé du jour (format 2 pour 1) : la frise des tâches et le créneau libre.
async function dayImage(m) {
  const d = m.day; if (!d || typeof OffscreenCanvas === 'undefined') return undefined;
  const W = 720, H = 360, cv = new OffscreenCanvas(W, H), x = cv.getContext('2d');
  x.fillStyle = '#12161D'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#F2F5F8'; x.font = '600 34px sans-serif'; x.fillText(String(m.dateLabel || 'Aujourd’hui').replace(/^./, c => c.toUpperCase()), 40, 70);
  x.fillStyle = '#8B95A5'; x.font = '22px sans-serif'; x.fillText(String(m.title || '').replace(/^Ta journée : /, ''), 40, 108);
  const a = Math.min(d.w || 420, ...(d.s || []).map(s => s[0])), b = Math.max(d.b || 1380, ...(d.s || []).map(s => s[0] + s[1])), L = 40, R = W - 40, y = 170, h = 90, px = v => L + (v - a) / Math.max(60, b - a) * (R - L);
  rr(x, L, y, R - L, h, 14); x.fillStyle = '#1B212B'; x.fill();
  for (const [s, e] of d.f || []) { x.setLineDash([8, 6]); x.strokeStyle = '#5EEAD4'; x.lineWidth = 3; rr(x, px(s) + 3, y + 10, Math.max(8, px(e) - px(s) - 6), h - 20, 10); x.stroke(); x.setLineDash([]); }
  for (const [s, du, c] of d.s || []) { rr(x, px(s) + 2, y + 10, Math.max(10, px(s + du) - px(s) - 4), h - 20, 10); x.fillStyle = COLOR(c); x.fill(); }
  x.fillStyle = '#8B95A5'; x.font = '20px sans-serif';
  for (const t of [a, (a + b) / 2, b]) { const hh = Math.round(t / 60) % 24; x.fillText(hh + ' h', Math.min(R - 40, Math.max(L, px(t) - 16)), y + h + 34); }
  if ((d.f || [])[0]) { const [s, e] = d.f[0], f = v => String(Math.floor(v / 60) % 24).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); x.fillStyle = '#5EEAD4'; x.font = '600 22px sans-serif'; x.fillText('Libre ' + f(s) + ' → ' + f(e), L, H - 30); }
  return dataUrl(cv);
}
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = { title: 'Tempo', body: e.data ? e.data.text() : '' }; }
  const url = typeof m.url === 'string' && m.url.startsWith('/app/') ? m.url : '/app/#dashboard';
  const actions = m.kind === 'task' ? [{ action: 'done', title: 'Fait' }, { action: 'snooze', title: 'Reporter 15 min' }]
    : m.kind === 'dep' ? [{ action: 'waze', title: 'Y aller avec Waze' }, { action: 'snooze', title: 'Reporter 15 min' }]
    : m.kind === 'day' ? [{ action: 'open', title: 'Voir ma journée' }, { action: 'later', title: 'Plus tard' }] : [];
  const msg = { title: m.title, body: m.body, url, kind: m.kind, id: m.id, color: m.color, cat: m.cat, lieu: m.lieu, geo: m.geo, tag: m.tag, day: m.day, dateLabel: m.dateLabel };
  e.waitUntil((async () => {
    const icon = m.kind ? await catIcon(m).catch(() => '/assets/icons/icon-192-v3.png') : '/assets/icons/icon-192-v3.png';
    const image = m.kind === 'day' ? await dayImage(m).catch(() => undefined) : undefined;
    await self.registration.showNotification(String(m.title || 'Tempo').slice(0, 120), { body: String(m.body || '').slice(0, 240), tag: String(m.tag || 'tempo').slice(0, 120), icon, badge: '/assets/icons/badge-96.png', ...(image ? { image } : {}), actions, data: { url, msg, waze: m.kind === 'dep' && m.lieu ? WAZE(m) : null }, renotify: !!m.snoozed, silent: m.kind === 'day' });
  })());
});
self.addEventListener('pushsubscriptionchange', e => { e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ type: 'push-resub' })))); });
const tellApps = msg => self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage(msg)));
function openApp(url) {
  return self.clients.matchAll({ type: 'window' }).then(cs => { const c = cs.find(x => 'focus' in x && new URL(x.url).pathname.startsWith('/app')); if (c) { c.postMessage({ type: 'nav', hash: url.split('#')[1] || 'dashboard' }); return c.focus(); } return self.clients.openWindow(url); });
}
const act = body => fetch('/api/push/act', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : Promise.reject(r.status));
self.addEventListener('notificationclick', e => {
  const n = e.notification, d = n.data || {}, m = d.msg || {}, w = d.waze;
  n.close();
  const url = typeof d.url === 'string' && d.url.startsWith('/app/') ? d.url : '/app/#dashboard';
  if (e.action === 'waze' && w && w.startsWith('https://www.waze.com/')) { e.waitUntil(self.clients.openWindow(w)); return; }
  if (e.action === 'done' && m.id) {
    e.waitUntil(act({ act: 'done', id: m.id }).then(r => self.registration.showNotification((r.title || m.title || 'Tâche') + ' : faite', { body: 'Bien joué, c’est coché.', tag: n.tag, icon: '/assets/icons/icon-192-v3.png', badge: '/assets/icons/badge-96.png', silent: true, data: { url } })
      .then(() => tellApps({ type: 'pull' })).then(() => new Promise(res => setTimeout(res, 4000))).then(() => self.registration.getNotifications({ tag: n.tag })).then(ns => ns.forEach(x => x.close())))
      .catch(() => openApp(url)));
    return;
  }
  if (e.action === 'snooze' || e.action === 'later') { e.waitUntil(act({ act: 'snooze', min: e.action === 'later' ? 60 : 15, msg: m }).catch(() => openApp(url))); return; }
  e.waitUntil(openApp(url));
});
