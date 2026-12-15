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
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const clampM = m => Math.max(300, Math.min(720, Math.round(m / 15) * 15));
const durTxt = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + pad(m % 60) : '');
// Résumé du jour : titre, deux phrases utiles, et la frise compacte que le téléphone dessine en image.
export function daySummary(timed, wake, bed, cats) {
  const n = timed.length, busy = timed.reduce((a, t) => a + Math.max(0, Math.round(+t.dur) || 0), 0);
  if (!n) return { title: 'Ta journée : rien de prévu', body: 'Journée libre. Profite, ou ajoute ce qui te trotte dans la tête.', day: { w: wake, b: bed, s: [], f: [] } };
  const first = timed[0], fixed = timed.find(t => t.movable === false);
  let gap = null, cur = Math.max(wake, 480);
  for (const t of timed) { const s = Math.round(+t.start) || 0; if (s - cur >= 60 && (!gap || s - cur > gap[1] - gap[0])) gap = [cur, s]; cur = Math.max(cur, s + (Math.round(+t.dur) || 0)); }
  if (bed - 60 - cur >= 60 && (!gap || bed - 60 - cur > gap[1] - gap[0])) gap = [cur, bed - 60];
  const lead = fixed ? `Premier rendez-vous à ${hm(fixed.start)}, ${String(fixed.title).slice(0, 40)}.` : `Tu commences à ${hm(first.start)} avec ${String(first.title).slice(0, 40)}.`;
  return { title: `Ta journée : ${n} tâche${n > 1 ? 's' : ''}, ${durTxt(busy)} occupée${busy >= 120 ? 's' : ''}`, body: lead + (gap ? ` Créneau libre de ${hm(gap[0])} à ${hm(gap[1])}.` : ''),
    day: { w: wake, b: bed, s: timed.slice(0, 14).map(t => [Math.round(+t.start) || 0, Math.round(+t.dur) || 0, ((cats.get(t.cat) || {}).color || '#5EEAD4').slice(0, 7)]), f: gap ? [gap] : [] } };
}

export function buildQueue(state, tz, plus, at = Date.now(), hours = 36) {
  const types = (state.notif && state.notif.types) || {}, on = k => types[k] !== false && (plus || !PLUS_TYPES.includes(k));
  const T = localToday(tz, at), end = at + hours * 3600e3, out = [], wake = (state.rhythm && state.rhythm.wake) || 420;
  const add = (k, m, key, title, body, url, more) => { const t = localMs(k, m, tz); if (t > at && t <= end) out.push({ at: t, key, title: String(title).slice(0, 120), body: String(body || '').slice(0, 240), url: url || '/app/#journee', ...(more || {}) }); };
  const cats = new Map((state.cats || []).filter(c => c && c.id).map(c => [c.id, c]));
  // Ce qui personnalise la notification : la tâche visée, ses boutons, sa couleur de catégorie, l'étiquette qui remplace l'ancienne.
  const taskMore = (t, id, kind) => { const c = cats.get(t.cat) || {}; return { id, kind, tag: 't|' + id, color: /^#[0-9a-f]{6}$/i.test(c.color || '') ? c.color : '#5EEAD4', cat: String(c.name || '').slice(0, 30), ...(kind === 'dep' && t.lieu ? { lieu: String(t.lieu).slice(0, 120), geo: Array.isArray(t.geo) ? t.geo.slice(0, 2).map(Number) : null } : {}) }; };
  const taskUrl = id => '/app/#tache=' + encodeURIComponent(id);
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
      const note = t.note ? String(t.note).split('\n')[0].slice(0, 90) : '';
      if (on('rappels')) for (const r of (t.reminders || []).slice(0, 6)) add(k, st - tj - r, `r|${id}|${r}`, r < 1440 && di === 0 ? `${t.title} à ${hm(st)}` : t.title, `${r < 60 && di === 0 ? 'Dans ' + r + ' min, jusqu’à ' + hm(st + du) : when.charAt(0).toUpperCase() + when.slice(1) + ' à ' + hm(st)}${tj ? ' · pars à ' + hm(st - tj) : ''}${t.lieu ? '\n' + t.lieu : ''}${note ? '\n' + note : ''}`, taskUrl(id), taskMore(t, id, t.lieu ? 'dep' : 'task'));
      if (on('debut')) add(k, st, `d|${id}`, 'C’est l’heure : ' + t.title, `${hm(st)} → ${hm(st + du)}${t.lieu ? '\n' + t.lieu : ''}`, taskUrl(id), taskMore(t, id, t.lieu ? 'dep' : 'task'));
      if (on('fin') && du >= 15) add(k, st + du - 5, `f|${id}`, t.title + ' se termine bientôt', 'Fin prévue à ' + hm(st + du), taskUrl(id), taskMore(t, id, 'task'));
      if (on('depart') && tj) add(k, st - tj, `p|${id}`, 'Pars maintenant pour ' + t.title, `Rendez-vous à ${hm(st)} · ${tj} min de trajet${t.lieu ? '\n' + t.lieu : ''}`, taskUrl(id), taskMore(t, id, 'dep'));
    }
    const timed = day.map(x => x.t).sort((a, b) => a.start - b.start);
    if (on('matin')) { const d = daySummary(timed, wake, (state.rhythm && state.rhythm.bed) || 1380, cats); const mAt = Number.isFinite(+(state.notif && state.notif.matinAt)) && state.notif.matinAt !== null ? clampM(+state.notif.matinAt) : wake + 15; add(k, mAt, `m|${k}`, d.title, d.body, '/app/#journee', { kind: 'day', tag: 'm|' + k, day: d.day, dateLabel: JOURS[dowK(k)] + ' ' + (+k.slice(8)) + ' ' + MOIS[+k.slice(5, 7) - 1] }); }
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
  for (const x of items) { const { at, key, ...msg } = x; stmts.push(env.DB.prepare('INSERT OR REPLACE INTO push_queue (user_id, key, at, payload) VALUES (?, ?, ?, ?)').bind(userId, key, at, JSON.stringify({ tag: key, ...msg }))); }
  stmts.push(env.DB.prepare('UPDATE push_subs SET built_at = ? WHERE user_id = ?').bind(now(), userId));
  await env.DB.batch(stmts);
}
// Alerte immédiate « créneau pris par X » pour un proche abonné aux notifications
export async function queueNow(env, userId, key, msg, at) {
  if (!(await env.DB.prepare('SELECT 1 FROM push_subs WHERE user_id = ? LIMIT 1').bind(userId).first())) return;
  await env.DB.prepare('INSERT OR REPLACE INTO push_queue (user_id, key, at, payload) VALUES (?, ?, ?, ?)').bind(userId, 'e|' + key, at || now(), JSON.stringify({ tag: 'e|' + key, ...msg })).run();
}
// Boutons des notifications, sans ouvrir l'appli : « Fait » coche la tâche, « Reporter » renvoie le rappel plus tard.
const ID_RE = /^[A-Za-z0-9_-]{1,40}(@\d{4}-\d{2}-\d{2})?$/;
export function markDone(state, id, at) {
  const tasks = state.tasks || (state.tasks = []);
  let t;
  if (id.includes('@')) {
    const [mid, k] = id.split('@'), master = tasks.find(x => x && x.id === mid);
    if (!master) return null;
    t = tasks.find(x => x && x.parent === mid && x.date === k);
    if (!t) {
      if (!master.rec || !recMatches(master, k) || (master.skip || []).includes(k)) return null;
      const { rec, skip, ...rest } = master;
      t = { ...rest, id: 'n' + Math.random().toString(36).slice(2, 12), date: k, rec: null, skip: [], parent: mid, subs: (master.subs || []).map(s => ({ ...s, done: false, real: 0 })), real: 0 };
      master.skip = [...(master.skip || []), k]; tasks.push(t);
    }
  } else t = tasks.find(x => x && x.id === id);
  if (!t || t.rec) return null;
  if (t.status !== 'faite') { t.status = 'faite'; t.doneAt = at; t.real = t.real || Math.round(+t.dur) || 0; (t.subs || []).forEach(s => { s.done = true; }); }
  return t;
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

// Routes connectées : /push/key, /push/sub, /push/act, /push/test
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
  if (path === '/push/act' && method === 'POST') {
    const b = await readJson(req), act = String(b.act || ''), id = String(b.id || '');
    if (act === 'done') {
      if (!ID_RE.test(id)) return err(400, 'Tâche inconnue');
      const row = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(user.id).first();
      if (!row) return err(404, 'Tâche introuvable');
      const state = JSON.parse(row.data), at = now(), t = markDone(state, id, at);
      if (!t) return err(404, 'Tâche introuvable');
      state.updatedAt = at;
      await env.DB.prepare('UPDATE states SET data = ?, updated_at = ? WHERE user_id = ?').bind(JSON.stringify(state), at, user.id).run();
      await env.DB.prepare('DELETE FROM push_queue WHERE user_id = ? AND key LIKE ?').bind(user.id, 'e|snz|t|' + id + '|%').run();
      await rebuildQueue(env, user.id, state).catch(() => { });
      return json({ ok: true, title: String(t.title || '').slice(0, 120) });
    }
    if (act === 'snooze') {
      const min = b.min === 60 ? 60 : 15, m = b.msg || {};
      const msg = { title: String(m.title || 'Tempo').slice(0, 120), body: String(m.body || '').slice(0, 240), url: typeof m.url === 'string' && m.url.startsWith('/app/') ? m.url.slice(0, 200) : '/app/#journee', kind: ['task', 'dep', 'day'].includes(m.kind) ? m.kind : undefined, id: ID_RE.test(String(m.id || '')) ? m.id : undefined, color: /^#[0-9a-f]{6}$/i.test(m.color || '') ? m.color : undefined, cat: m.cat ? String(m.cat).slice(0, 30) : undefined, lieu: m.lieu ? String(m.lieu).slice(0, 120) : undefined, geo: Array.isArray(m.geo) && m.geo.length === 2 && m.geo.every(Number.isFinite) ? m.geo : undefined, tag: String(m.tag || 'snz').slice(0, 120), snoozed: true };
      if (m.day && typeof m.day === 'object') msg.day = m.day;
      if (JSON.stringify(msg).length > 3000) delete msg.day;
      await queueNow(env, user.id, 'snz|' + msg.tag + '|' + now(), msg, now() + min * 60e3);
      return json({ ok: true, min });
    }
    return err(400, 'Action inconnue');
  }
  if (path === '/push/test' && method === 'POST') {
    if (!pushReady(env)) return err(503, 'Notifications pas encore configurées');
    const subs = (await env.DB.prepare('SELECT endpoint, p256dh, auth FROM push_subs WHERE user_id = ?').bind(user.id).all()).results || [];
    let ok = 0; for (const s of subs) if (await sendPush(env, s, { title: 'Tempo', body: 'Les notifications fonctionnent sur cet appareil ✓', tag: 'test', url: '/app/#reglages' }).catch(() => false)) ok++;
    return json({ ok: true, sent: ok, devices: subs.length });
  }
  return null;
}
