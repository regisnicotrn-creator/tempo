// Notifications « push » : elles arrivent même quand Tempo est fermé (téléphone, ordinateur, et donc les montres connectées).
// Norme Web Push : chiffrement RFC 8291 (aes128gcm) et identification VAPID (RFC 8292), avec WebCrypto uniquement.
// Variables Cloudflare : VAPID_PUBLIC_KEY (dans wrangler.jsonc), VAPID_PRIVATE_KEY (secret).
// Principe : à chaque enregistrement du planning, Tempo calcule les notifications des 36 prochaines heures
// (table push_queue) ; une tâche planifiée chaque minute envoie celles qui arrivent à échéance.
import { json, err, now, readJson, recMatches, isPlus, SEAT_SQL } from '../api/[[path]].js';
import { weekStats } from './digest.js';

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hkdf(salt, ikm, info, len) { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8)); }

// Chiffrement du message pour un abonnement (p256dh, auth) : RFC 8291
export async function encryptPayload(p256dh, auth, payload) {
  const ua = unb64u(p256dh), secret = unb64u(auth);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const ikm = await hkdf(secret, shared, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(payload), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  return cat(head, asPub, ct);
}
// Jeton VAPID (JWT ES256) pour le service de notification du navigateur
export async function vapidAuth(env, endpoint) {
  const pub = unb64u(env.VAPID_PUBLIC_KEY);
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVATE_KEY, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), c = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT || (env.APP_URL || 'https://tempo.app') })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(h + '.' + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}
export async function sendPush(env, sub, msg) {
  const body = await encryptPayload(sub.p256dh, sub.auth, JSON.stringify(msg));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await vapidAuth(env, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high' }, body });
  if (r.status === 404 || r.status === 410) await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(sub.endpoint).run(); // abonnement expiré
  return r.ok;
}
const pushReady = env => !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

// ---------- calcul des notifications à venir (même logique que l'application)
const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(((m % 1440) + 1440) % 1440 / 60)) + ':' + pad(((m % 60) + 60) % 60);
const addDaysK = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const dowK = k => new Date(k + 'T12:00:00Z').getUTCDay();
function tzOffset(tz, ms) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - ms; }
// Heure locale (jour k, minute m) -> instant UTC en millisecondes
export function localMs(k, m, tz) { const guess = Date.parse(k + 'T00:00:00Z') + m * 60e3; const o1 = tzOffset(tz, guess - tzOffset(tz, guess)); return guess - o1; }
const localToday = (tz, ms) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
export const PLUS_TYPES = ['depart', 'matin', 'bilan', 'foyer'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export function buildQueue(state, tz, plus, at = Date.now(), hours = 36) {
  const types = (state.notif && state.notif.types) || {}, on = k => types[k] !== false && (plus || !PLUS_TYPES.includes(k));
  const T = localToday(tz, at), end = at + hours * 3600e3, out = [], wake = (state.rhythm && state.rhythm.wake) || 420;
  const add = (k, m, key, title, body, url) => { const t = localMs(k, m, tz); if (t > at && t <= end) out.push({ at: t, key, title: String(title).slice(0, 120), body: String(body || '').slice(0, 240), url: url || '/app/#journee' }); };
  const tasks = (state.tasks || []).filter(t => t && typeof t.date === 'string');
  for (let di = 0; di <= 2; di++) {
    const k = addDaysK(T, di), when = di === 0 ? 'aujourd’hui' : di === 1 ? 'demain' : JOURS[dowK(k)];
    const day = [];
    for (const t of tasks) {
      if (t.allDay) continue;
      if (t.rec) { if (recMatches(t, k) && !(t.skip || []).includes(k)) day.push({ t, id: t.id + '@' + k }); }
      else if (t.date === k && t.status !== 'faite') day.push({ t, id: t.id });
    }
    for (const { t, id } of day) {
      const st = Math.round(+t.start) || 0, du = Math.round(+t.dur) || 0, tj = Math.round(+t.trajet) || 0;
      if (on('rappels')) for (const r of (t.reminders || []).slice(0, 6)) add(k, st - tj - r, `r|${id}|${r}`, t.title, `${when} à ${hm(st)}${tj ? ' · pars à ' + hm(st - tj) : ''}${t.lieu ? ' · ' + t.lieu : ''}`);
      if (on('debut')) add(k, st, `d|${id}`, 'C’est l’heure : ' + t.title, `${hm(st)} → ${hm(st + du)}`);
      if (on('fin') && du >= 15) add(k, st + du - 5, `f|${id}`, t.title + ' se termine bientôt', 'Fin prévue à ' + hm(st + du));
      if (on('depart') && tj) add(k, st - tj, `p|${id}`, 'Pars maintenant : ' + t.title, `${t.lieu || ''} · ${tj} min de trajet`.replace(/^ · /, ''), '/app/#dashboard');
    }
    const timed = day.map(x => x.t).sort((a, b) => a.start - b.start);
    if (on('matin')) add(k, wake + 15, `m|${k}`, 'Ta journée', timed.length ? `${timed.length} tâche${timed.length > 1 ? 's' : ''} · première à ${hm(timed[0].start)}` : 'Rien de prévu : journée libre', '/app/#dashboard');
    if (on('retard') && di === 0) { const late = tasks.filter(t => !t.rec && t.movable && t.date < T && t.status !== 'faite' && !(state.dismissed || []).includes(t.id)).length; if (late) add(k, 1080, `l|${k}`, late + ' tâche(s) en retard', 'Ouvre Tempo pour les reporter en un clic', '/app/#dashboard'); }
    if (on('anniv')) { const tk = addDaysK(k, (state.notif && state.notif.birthdays) || 0); for (const e of state.events || []) if (e && e.type === 'anniv' && typeof e.date === 'string' && e.date.slice(5) === tk.slice(5)) add(k, 540, `a|${e.id || e.title}|${k}`, 'Anniversaire : ' + e.title, tk === k ? 'C’est aujourd’hui' : 'Le ' + tk.slice(8) + '/' + tk.slice(5, 7)); }
    if (on('bilan') && dowK(k) === 0) { const s = weekStats(state, addDaysK(k, -6)); if (s.planned) add(k, 1080, `b|${k}`, 'Ton bilan de la semaine', `${s.done}/${s.planned} tâches faites${s.late ? ' · ' + s.late + ' en retard' : ''}`, '/app/#dashboard'); }
  }
  return out.slice(0, 200);
}

export async function rebuildQueue(env, userId, state) {
  const sub = await env.DB.prepare('SELECT tz FROM push_subs WHERE user_id = ? LIMIT 1').bind(userId).first();
  if (!sub) return;
  const u = await env.DB.prepare(`SELECT plan, plan_until, ${SEAT_SQL} AS seat FROM users u WHERE id = ?2`).bind(now(), userId).first();
  if (!state) { const r = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(userId).first(); state = r ? JSON.parse(r.data) : { tasks: [] }; }
  const items = buildQueue(state, sub.tz || 'Europe/Paris', isPlus(env, u));
  const stmts = [env.DB.prepare("DELETE FROM push_queue WHERE user_id = ? AND key NOT LIKE 'e|%'").bind(userId)];
  for (const x of items) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO push_queue (user_id, key, at, payload) VALUES (?, ?, ?, ?)').bind(userId, x.key, x.at, JSON.stringify({ title: x.title, body: x.body, url: x.url, tag: x.key })));
  stmts.push(env.DB.prepare('UPDATE push_subs SET built_at = ? WHERE user_id = ?').bind(now(), userId));
  await env.DB.batch(stmts);
}
// Alerte immédiate « créneau pris par X » pour un proche abonné aux notifications
export async function queueNow(env, userId, key, msg) {
  if (!(await env.DB.prepare('SELECT 1 FROM push_subs WHERE user_id = ? LIMIT 1').bind(userId).first())) return;
  await env.DB.prepare('INSERT OR REPLACE INTO push_queue (user_id, key, at, payload) VALUES (?, ?, ?, ?)').bind(userId, 'e|' + key, now(), JSON.stringify({ ...msg, tag: 'e|' + key })).run();
}

// Chaque minute : envoi de ce qui est dû (au plus 40 envois par passage).
export async function pushTick(env) {
  if (!pushReady(env)) return;
  const due = (await env.DB.prepare('SELECT q.user_id, q.key, q.payload, s.endpoint, s.p256dh, s.auth FROM push_queue q JOIN push_subs s ON s.user_id = q.user_id WHERE q.at <= ? AND q.at > ? ORDER BY q.at LIMIT 40').bind(now() + 30e3, now() - 20 * 60e3).all()).results || [];
  const done = new Set();
  for (const d of due) { try { await sendPush(env, d, JSON.parse(d.payload)); } catch (e) { } done.add(d.user_id + '\u0000' + d.key); }
  for (const k of done) { const [u, key] = k.split('\u0000'); await env.DB.prepare('DELETE FROM push_queue WHERE user_id = ? AND key = ?').bind(u, key).run(); }
  await env.DB.prepare('DELETE FROM push_queue WHERE at <= ?').bind(now() - 20 * 60e3).run();
}
// Toutes les 15 minutes : recalcul des files qui datent de plus de 3 heures (le planning n'a pas bougé, mais la fenêtre avance).
export async function pushRefresh(env) {
  if (!pushReady(env)) return;
  const rows = (await env.DB.prepare('SELECT DISTINCT user_id FROM push_subs WHERE built_at IS NULL OR built_at < ? LIMIT 25').bind(now() - 3 * 3600e3).all()).results || [];
  for (const r of rows) await rebuildQueue(env, r.user_id).catch(() => { });
}

// Routes connectées : /push/key, /push/sub, /push/test
export async function pushRoutes(env, req, path, method, user) {
  if (path === '/push/key' && method === 'GET') return pushReady(env) ? json({ key: env.VAPID_PUBLIC_KEY }) : err(503, 'Notifications pas encore configurées');
  if (path === '/push/sub' && method === 'POST') {
    if (!pushReady(env)) return err(503, 'Notifications pas encore configurées');
    const b = await readJson(req), s = b.sub || {}, k = s.keys || {};
    let ep; try { ep = new URL(String(s.endpoint || '')); } catch (e) { return err(400, 'Abonnement invalide'); }
    if (ep.protocol !== 'https:' || !/^[A-Za-z0-9_-]{80,100}$/.test(k.p256dh || '') || !/^[A-Za-z0-9_-]{16,30}$/.test(k.auth || '')) return err(400, 'Abonnement invalide');
    let tz = String(b.tz || 'Europe/Paris').slice(0, 60); try { new Intl.DateTimeFormat('en', { timeZone: tz }); } catch (e) { tz = 'Europe/Paris'; }
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?').bind(user.id).first();
    if (n.n >= 10) await env.DB.prepare('DELETE FROM push_subs WHERE user_id = ? AND endpoint IN (SELECT endpoint FROM push_subs WHERE user_id = ? ORDER BY created_at LIMIT 1)').bind(user.id, user.id).run();
    await env.DB.prepare('INSERT INTO push_subs (endpoint, user_id, p256dh, auth, tz, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz').bind(ep.href, user.id, k.p256dh, k.auth, tz, now()).run();
    await rebuildQueue(env, user.id);
    return json({ ok: true });
  }
  if (path === '/push/sub' && method === 'DELETE') {
    const b = await readJson(req); await env.DB.prepare('DELETE FROM push_subs WHERE user_id = ? AND endpoint = ?').bind(user.id, String(b.endpoint || '')).run();
    if (!(await env.DB.prepare('SELECT 1 FROM push_subs WHERE user_id = ?').bind(user.id).first())) await env.DB.prepare('DELETE FROM push_queue WHERE user_id = ?').bind(user.id).run();
    return json({ ok: true });
  }
  if (path === '/push/test' && method === 'POST') {
    if (!pushReady(env)) return err(503, 'Notifications pas encore configurées');
    const subs = (await env.DB.prepare('SELECT endpoint, p256dh, auth FROM push_subs WHERE user_id = ?').bind(user.id).all()).results || [];
    let ok = 0; for (const s of subs) if (await sendPush(env, s, { title: 'Tempo', body: 'Les notifications fonctionnent sur cet appareil ✓', tag: 'test', url: '/app/#reglages' }).catch(() => false)) ok++;
    return json({ ok: true, sent: ok, devices: subs.length });
  }
  return null;
}
