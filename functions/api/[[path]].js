// API Tempo : Cloudflare Pages Functions + D1.
// Variables à définir dans Cloudflare (Réglages > Variables et secrets) :
//   APP_URL               https://ton-domaine.fr (sans / final)
//   RESEND_API_KEY        clé API Resend (secret) pour envoyer les e-mails
//   MAIL_FROM             "Tempo <bonjour@ton-domaine.fr>" (domaine vérifié chez Resend)
//   GOOGLE_CLIENT_ID      identifiant OAuth Google (facultatif)
//   GOOGLE_CLIENT_SECRET  secret OAuth Google (secret, facultatif)
//   PLUS_FOR_ALL          "1" pour ouvrir les fonctions tempo+ à tous (bêta, avant Stripe)
//   PERSO                 "1" pour la version personnelle : pas d'e-mail, pas d'offre, connexion par code personnel
//   PERSO_EMAILS          adresses autorisées en version personnelle, séparées par des virgules
//   PERSO_CODE            code personnel à 6 chiffres (secret)
//   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET   paiement (voir functions/_lib/billing.js)
//   MS_CLIENT_ID, MS_CLIENT_SECRET, SYNC_KEY   synchro Outlook et Google (voir functions/_lib/calsync.js)
//   TOMTOM_KEY            trafic en temps réel (voir functions/_lib/digest.js)
// Liaison D1 : DB (voir schema.sql)
import { billingRoutes, stripeWebhook, subOf } from '../_lib/billing.js';
import { syncRoutes, syncPublicRoutes } from '../_lib/calsync.js';
import { digestRoutes } from '../_lib/digest.js';
import { pushRoutes, rebuildQueue, queueNow } from '../_lib/push.js';

export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
export const err = (status, error) => json({ error }, status);
const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async s => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const now = () => Date.now();
const EMAIL_RE = /^[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]{1,190}\.[a-z]{2,24}$/i;
const SESSION_DAYS = 30;
const sessDays = env => env && env.PERSO === '1' ? 365 : SESSION_DAYS; // version personnelle : connecté pour un an
const COOKIE = '__Host-tempo';
export const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);

export function getCookie(req, name) { const c = req.headers.get('Cookie') || ''; const m = c.match(new RegExp('(?:^|;\\s*)' + name.replace(/[-_]/g, '\\$&') + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : null; }
export const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

const FREE_DEVICES = 2;
// tempo+ : abonnement à soi, ou place offerte par un proche abonné Duo ou Famille (table seats).
export const isPerso = env => env.PERSO === '1';
const persoEmails = env => String(env.PERSO_EMAILS || '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
export const isPlus = (env, u) => !!u && (env.PLUS_FOR_ALL === '1' || isPerso(env) || !!u.seat || (u.plan === 'plus' && (!u.plan_until || u.plan_until > now())));
export const SEAT_SQL = "(SELECT o.id FROM seats st JOIN users o ON o.id = st.owner_id WHERE st.user_id = u.id AND o.plan = 'plus' AND (o.plan_until IS NULL OR o.plan_until > ?1) LIMIT 1)";
export async function currentUser(env, req) {
  const tok = getCookie(req, COOKIE); if (!tok) return null;
  const row = await env.DB.prepare(`SELECT u.id, u.email, u.name, u.plan, u.plan_until, ${SEAT_SQL} AS seat FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?2 AND s.expires_at > ?1`).bind(now(), await sha256(tok)).first();
  return row || null;
}
async function createSession(env, userId) {
  const tok = randomToken();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(await sha256(tok), userId, now() + sessDays(env) * 864e5, now()).run();
  // Offre gratuite : synchro sur 2 appareils. Au-delà, l'appareil connecté depuis le plus longtemps est déconnecté.
  const u = await env.DB.prepare(`SELECT plan, plan_until, ${SEAT_SQL} AS seat FROM users u WHERE id = ?2`).bind(now(), userId).first();
  if (!isPlus(env, u)) await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash NOT IN (SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)').bind(userId, userId, FREE_DEVICES).run();
  return setCookie(COOKIE, tok, sessDays(env) * 86400);
}
async function userByEmail(env, email, name, googleSub) {
  email = email.toLowerCase();
  let u = await env.DB.prepare('SELECT id, email, name FROM users WHERE email = ?').bind(email).first();
  if (!u) { const id = randomToken(12); await env.DB.prepare('INSERT INTO users (id, email, name, google_sub, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, email, (name || email.split('@')[0]).slice(0, 60), googleSub || null, now()).run(); u = { id, email, name }; }
  else if (googleSub) await env.DB.prepare('UPDATE users SET google_sub = COALESCE(google_sub, ?) WHERE id = ?').bind(googleSub, u.id).run();
  return u;
}
export async function sendMail(env, to, subject, html, text) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw Object.assign(new Error('Envoi d’e-mails non configuré'), { status: 503 });
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, text }) });
  if (!r.ok) throw Object.assign(new Error('Envoi de l’e-mail impossible'), { status: 502 });
}
export const mailLayout = (title, body, cta, url) => `<!doctype html><html><body style="margin:0;background:#0D1015;font-family:Inter,Arial,sans-serif;color:#E8ECF1"><div style="max-width:480px;margin:0 auto;padding:32px 24px"><div style="font-size:22px;font-weight:700">tempo<span style="color:#5EEAD4">.</span></div><h1 style="font-size:20px;margin:24px 0 12px">${escHtml(title)}</h1><div style="color:#B4BDC9;font-size:15px;line-height:1.5">${body}</div>${cta ? `<p style="margin:28px 0"><a href="${escHtml(url)}" style="background:#5EEAD4;color:#062A24;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px;display:inline-block">${escHtml(cta)}</a></p>` : ''}<p style="color:#8B95A3;font-size:12px">Si tu n’attendais pas ce message, ignore-le simplement.</p></div></body></html>`;

// Règle de récurrence : même logique que le client, une date à la fois (aucune boucle possible).
const pk = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const kd = d => d.toISOString().slice(0, 10);
export function recMatches(t, k) {
  const r = t.rec; if (!r || k < t.date || (r.until && k > r.until) || (t.skip || []).includes(k)) return false;
  const d = pk(k), s = pk(t.date), n = Math.round((d - s) / 864e5), every = Math.max(1, r.every || 1);
  if (r.freq === 'daily') return n % every === 0;
  if (r.freq === 'weekly') { const days = r.days && r.days.length ? r.days : [s.getUTCDay()]; if (!days.includes(d.getUTCDay())) return false; const mon = x => new Date(x - ((x.getUTCDay() + 6) % 7) * 864e5); return Math.round((mon(d) - mon(s)) / 6048e5) % every === 0; }
  if (r.freq === 'monthly') return d.getUTCDate() === s.getUTCDate() && ((d.getUTCFullYear() - s.getUTCFullYear()) * 12 + d.getUTCMonth() - s.getUTCMonth()) % every === 0;
  return false;
}
// Créneaux visibles par un proche selon le niveau d'accès : all (tout), cats (catégories choisies), busy (occupé seulement).
function sharedItems(state, scope, cats, back = 7, days = 68) {
  const out = [], tasks = (state.tasks || []).filter(t => t && typeof t.date === 'string' && (scope !== 'cats' || cats.includes(t.cat))), color = id => ((state.cats || []).find(c => c.id === id) || {}).color;
  const start = new Date(Date.now() - back * 864e5);
  for (let i = 0; i < days; i++) {
    const k = kd(new Date(start.getTime() + i * 864e5));
    for (const t of tasks) {
      let it = null;
      if (t.rec) { if (recMatches(t, k)) it = { start: t.start, dur: t.dur, allDay: !!t.allDay }; }
      else if (t.endDate && t.endDate > t.date) {
        if (k === t.date) it = { start: t.start, dur: 1440 - t.start };
        else if (k === t.endDate) it = { start: 0, dur: +t.end || 0 };
        else if (k > t.date && k < t.endDate) it = { start: 0, dur: 1440, allDay: true };
      } else if (t.date === k) it = { start: t.start, dur: t.dur, allDay: !!t.allDay };
      if (!it || !(it.dur > 0)) continue;
      it.date = k; it.start = Math.round(+it.start) || 0; it.dur = Math.round(+it.dur) || 0;
      if (scope !== 'busy') { it.title = String(t.title || '').slice(0, 120); it.color = color(t.cat); }
      out.push(it);
      if (out.length > 4000) return out;
    }
  }
  return out;
}
// Notification push « créneau pris par X » (tempo+, si le proche l'a gardée activée)
async function foyerPush(env, pr, user, fresh, cl) {
  const peer = await env.DB.prepare(`SELECT u.plan, u.plan_until, ${SEAT_SQL} AS seat, (SELECT json_extract(data, '$.notif.types.foyer') FROM states WHERE user_id = u.id) AS f FROM users u WHERE u.id = ?2`).bind(now(), pr.peer_id).first();
  if (!peer || !isPlus(env, peer) || peer.f === 0) return;
  const p2 = n => String(n).padStart(2, '0'), hmS = m => p2(Math.floor(m / 60) % 24) + ':' + p2(m % 60);
  for (const x of fresh) {
    if (pr.level === 'cats' && !cl.includes(x.cat)) continue;
    const when = x.date.slice(8) + '/' + x.date.slice(5, 7) + (x.allDay ? ', toute la journée' : ' ' + hmS(x.start) + '–' + hmS(x.start + x.dur));
    await queueNow(env, pr.peer_id, user.id + '|' + x.date + '|' + x.start, { title: 'Créneau pris par ' + (user.name || 'un proche'), body: when + (pr.level !== 'busy' && x.title ? ' · ' + x.title : ''), url: '/app/#commun' });
  }
}
// Créneaux nouveaux entre deux versions du planning (tâches ajoutées ou déplacées, dans les 60 prochains jours).
function newSlots(before, after) {
  const old = new Map((before.tasks || []).map(t => [t.id, t])), today = kd(new Date()), lim = kd(new Date(Date.now() + 60 * 864e5)), out = [];
  for (const t of after.tasks || []) {
    if (!t || typeof t !== 'object' || typeof t.date !== 'string') continue;
    const o = old.get(t.id);
    if (o && o.date === t.date && o.start === t.start && o.dur === t.dur) continue;
    if (t.date < today || t.date > lim || t.status === 'faite') continue;
    out.push({ title: String(t.title || '').slice(0, 120), cat: t.cat, date: t.date, start: Math.round(+t.start) || 0, dur: Math.round(+t.dur) || 0, allDay: !!t.allDay, rec: !!t.rec, moved: !!o });
  }
  return out;
}
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsFold = l => { const out = []; while (l.length > 73) { out.push(l.slice(0, 73)); l = ' ' + l.slice(73); } out.push(l); return out.join('\r\n'); };
const icsDT = (k, m) => k.replace(/-/g, '') + 'T' + pad(Math.floor(m / 60) % 24) + pad(m % 60) + '00';
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const nextDay = k => kd(new Date(pk(k).getTime() + 864e5));
function buildIcs(state, name) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tempo//Planning//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsText(name), 'X-WR-TIMEZONE:Europe/Paris', 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H', 'BEGIN:VTIMEZONE', 'TZID:Europe/Paris', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'], stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  for (const t of (state.tasks || []).slice(0, 5000)) {
    if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t.date || '')) continue;
    const st = Math.round(+t.start) || 0, end = st + (Math.round(+t.dur) || 30), dEnd = kd(new Date(pk(t.date).getTime() + Math.floor(end / 1440) * 864e5));
    L.push('BEGIN:VEVENT', 'UID:' + String(t.id).replace(/[^A-Za-z0-9@_-]/g, '') + '@tempo', 'DTSTAMP:' + stamp, ...(t.allDay ? ['DTSTART;VALUE=DATE:' + t.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + nextDay(t.date).replace(/-/g, '')] : ['DTSTART;TZID=Europe/Paris:' + icsDT(t.date, st), 'DTEND;TZID=Europe/Paris:' + icsDT(dEnd, end % 1440)]), 'SUMMARY:' + icsText(String(t.title || 'Tâche').slice(0, 200)));
    if (t.lieu) L.push('LOCATION:' + icsText(String(t.lieu).slice(0, 200)));
    if (t.note) L.push('DESCRIPTION:' + icsText(String(t.note).slice(0, 2000)));
    const r = t.rec, F = r && { daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY' }[r.freq];
    if (F) { L.push('RRULE:FREQ=' + F + (r.every > 1 ? ';INTERVAL=' + Math.round(r.every) : '') + (r.freq === 'weekly' && Array.isArray(r.days) && r.days.length ? ';BYDAY=' + r.days.map(d => BYDAY[d]).filter(Boolean).join(',') : '') + (/^\d{4}-\d{2}-\d{2}$/.test(r.until || '') ? ';UNTIL=' + r.until.replace(/-/g, '') + 'T235959' : '')); (t.skip || []).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).forEach(k => L.push((t.allDay ? 'EXDATE;VALUE=DATE:' + k.replace(/-/g, '') : 'EXDATE;TZID=Europe/Paris:' + icsDT(k, st)))); }
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n') + '\r\n';
}
export async function readJson(req, max = 16384) {
  const len = +(req.headers.get('Content-Length') || 0); if (len > max) throw Object.assign(new Error('Requête trop volumineuse'), { status: 413 });
  const txt = await req.text(); if (txt.length > max) throw Object.assign(new Error('Requête trop volumineuse'), { status: 413 });
  try { return JSON.parse(txt || '{}'); } catch (e) { throw Object.assign(new Error('JSON invalide'), { status: 400 }); }
}
function cleanTask(t) {
  const date = String(t.date || ''), start = Math.round(+t.start), dur = Math.round(+t.dur);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(start >= 0 && start < 1440) || !(dur >= 5 && dur <= 720)) throw Object.assign(new Error('Créneau invalide'), { status: 400 });
  return { title: String(t.title || 'Tâche').slice(0, 120), date, start, dur, lieu: String(t.lieu || '').slice(0, 120), msg: String(t.msg || '').slice(0, 300) };
}

export async function onRequest(ctx) {
  const { request: req, env, params } = ctx;
  const path = '/' + (params.path || []).join('/'), method = req.method, url = new URL(req.url);
  const appUrl = (env.APP_URL || url.origin).replace(/\/$/, '');
  try {
    if (!env.DB) return path === '/me' ? json({ user: null, google: false, db: false }) : err(503, 'Base de données non branchée');
    if (path === '/stripe/webhook' && method === 'POST') return stripeWebhook(env, req);
    // Protection CSRF : les écritures exigent l'en-tête X-Tempo et la même origine.
    if (method !== 'GET' && method !== 'HEAD') {
      const origin = req.headers.get('Origin');
      if (req.headers.get('X-Tempo') !== '1' || (origin && origin !== new URL(appUrl).origin && origin !== url.origin)) return err(403, 'Requête refusée');
    }
    const ip = req.headers.get('CF-Connecting-IP') || '0';

    if (path === '/me' && method === 'GET') {
      const u = await currentUser(env, req); let sub = null, prefs = null;
      if (u) {
        const s = await subOf(env, u.id); if (s) sub = { kind: s.kind, period: s.period, source: s.source, status: s.status, until: s.until, manage: !!(s.stripe_customer && env.STRIPE_SECRET_KEY) };
        if (u.seat && !(s && ['active', 'trialing', 'past_due'].includes(s.status) && (!s.until || s.until > now()))) { const o = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(u.seat).first(); sub = { kind: 'invite', by: o ? o.name : '', source: 'seat', status: 'active' }; }
        prefs = await env.DB.prepare('SELECT daily_at, weekly FROM mail_prefs WHERE user_id = ?').bind(u.id).first();
      }
      return json({ perso: isPerso(env), user: u ? { email: u.email, name: u.name, plus: isPlus(env, u), sub, prefs } : null, google: !!env.GOOGLE_CLIENT_ID, mail: !!(env.RESEND_API_KEY && env.MAIL_FROM), pay: !!env.STRIPE_SECRET_KEY, traffic: !!env.TOMTOM_KEY, push: !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) });
    }
    { const r = await syncPublicRoutes(env, req, path, method, url, appUrl, currentUser); if (r) return r; }

    // Connexion / création de compte par e-mail : code à 6 chiffres valable 10 minutes, 5 essais au maximum.
    // Version personnelle : pas d'envoi d'e-mail. On se connecte avec une adresse autorisée et le code personnel (secret PERSO_CODE).
    // Les essais ratés sont comptés dans magic_tokens (10 par adresse IP et 30 au total par heure au maximum).
    if (isPerso(env) && path === '/auth/magic' && method === 'POST') return json({ ok: true, perso: true });
    if (isPerso(env) && path === '/auth/code' && method === 'POST') {
      const body = await readJson(req); const e = String(body.email || '').trim().toLowerCase(), code = String(body.code || '').replace(/\D/g, '');
      const fails = await env.DB.prepare("SELECT SUM(ip = ?) AS mine, COUNT(*) AS n FROM magic_tokens WHERE email = '#perso-fail' AND created_at > ?").bind(ip, now() - 3600e3).first();
      if (fails && ((fails.mine || 0) >= 10 || fails.n >= 30)) return err(429, 'Trop d’essais, réessaie dans une heure');
      const want = String(env.PERSO_CODE || '').replace(/\D/g, '');
      const ok = want.length >= 6 && EMAIL_RE.test(e) && persoEmails(env).includes(e) && (await sha256('c:' + code)) === (await sha256('c:' + want));
      if (!ok) {
        await env.DB.prepare('INSERT INTO magic_tokens (token_hash, email, ip, expires_at, created_at, attempts, salt) VALUES (?, ?, ?, ?, ?, 0, ?)').bind(randomToken(16), '#perso-fail', ip, now(), now(), '').run();
        return err(400, want.length < 6 ? 'Code personnel pas encore réglé dans Cloudflare' : 'Adresse ou code incorrect');
      }
      const name = String(body.name || '').trim().slice(0, 40);
      const u = await userByEmail(env, e, name || undefined);
      return json({ ok: true, user: { email: u.email, name: u.name } }, 200, { 'Set-Cookie': await createSession(env, u.id) });
    }
    if (path === '/auth/magic' && method === 'POST') {
      const { email } = await readJson(req); const e = String(email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(e)) return err(400, 'Adresse e-mail invalide');
      const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM magic_tokens WHERE (email = ? OR ip = ?) AND created_at > ?').bind(e, ip, now() - 15 * 60e3).first();
      if (recent && recent.n >= 5) return err(429, 'Trop de demandes, réessaie dans quelques minutes');
      const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, code = String(n).padStart(6, '0');
      await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE email = ? AND used = 0').bind(e).run();
      const salt = randomToken(12); // le code n'est stocké que haché, avec un sel
      await env.DB.prepare('INSERT INTO magic_tokens (token_hash, email, ip, expires_at, created_at, attempts, salt) VALUES (?, ?, ?, ?, ?, 0, ?)').bind(await sha256(salt + ':' + e + ':' + code), e, ip, now() + 10 * 60e3, now(), salt).run();
      try {
        await sendMail(env, e, `${code} est ton code Tempo`, mailLayout('Ton code de connexion', `Saisis ce code dans Tempo pour confirmer ton adresse :<div style="font-size:34px;letter-spacing:8px;font-weight:700;color:#E8ECF1;margin:18px 0;font-family:monospace">${code}</div>Il est valable 10 minutes. Ne le communique à personne.`), `Ton code Tempo : ${code} (valable 10 minutes).`);
      } catch (x) { await env.DB.prepare('DELETE FROM magic_tokens WHERE email = ? AND salt = ?').bind(e, salt).run(); throw x; }
      return json({ ok: true });
    }
    if (path === '/auth/code' && method === 'POST') {
      const body = await readJson(req); const e = String(body.email || '').trim().toLowerCase(), code = String(body.code || '').replace(/\D/g, '');
      if (!EMAIL_RE.test(e) || code.length !== 6) return err(400, 'Code invalide');
      const row = await env.DB.prepare('SELECT rowid AS id, token_hash, salt, attempts FROM magic_tokens WHERE email = ? AND used = 0 AND expires_at > ? ORDER BY created_at DESC LIMIT 1').bind(e, now()).first();
      if (!row) return err(400, 'Code expiré : demande un nouveau code');
      if (row.attempts >= 5) { await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE rowid = ?').bind(row.id).run(); return err(429, 'Trop d’essais : demande un nouveau code'); }
      if (await sha256(row.salt + ':' + e + ':' + code) !== row.token_hash) { await env.DB.prepare('UPDATE magic_tokens SET attempts = attempts + 1 WHERE rowid = ?').bind(row.id).run(); return err(400, `Code incorrect (${4 - row.attempts} essai(s) restant(s))`); }
      await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE rowid = ?').bind(row.id).run();
      const name = String(body.name || '').trim().slice(0, 40);
      const u = await userByEmail(env, e, name || undefined);
      return json({ ok: true, user: { email: u.email, name: u.name } }, 200, { 'Set-Cookie': await createSession(env, u.id) });
    }
    if (path === '/auth/verify' && method === 'GET') {
      const tok = url.searchParams.get('t') || '';
      const row = await env.DB.prepare('SELECT email FROM magic_tokens WHERE token_hash = ? AND expires_at > ? AND used = 0').bind(await sha256(tok), now()).first();
      if (!row) return Response.redirect(appUrl + '/app/#reglages', 302);
      await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE token_hash = ?').bind(await sha256(tok)).run();
      const u = await userByEmail(env, row.email);
      return new Response(null, { status: 302, headers: { Location: appUrl + '/app/#connecte', 'Set-Cookie': await createSession(env, u.id) } });
    }
    if (path === '/auth/google' && method === 'GET') {
      if (!env.GOOGLE_CLIENT_ID) return Response.redirect(appUrl + '/app/#reglages', 302);
      const state = randomToken(16);
      const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: appUrl + '/api/auth/google/callback', response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' });
      return new Response(null, { status: 302, headers: { Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q, 'Set-Cookie': setCookie('__Host-tempo-oauth', state, 600) } });
    }
    if (path === '/auth/google/callback' && method === 'GET') {
      const state = url.searchParams.get('state'), code = url.searchParams.get('code');
      if (!state || state !== getCookie(req, '__Host-tempo-oauth') || !code) return Response.redirect(appUrl + '/app/#reglages', 302);
      const tr = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: appUrl + '/api/auth/google/callback', grant_type: 'authorization_code' }) });
      if (!tr.ok) return Response.redirect(appUrl + '/app/#reglages', 302);
      const { access_token } = await tr.json();
      const ui = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + access_token } }).then(r => r.json());
      if (!ui.email || !ui.email_verified) return Response.redirect(appUrl + '/app/#reglages', 302);
      const u = await userByEmail(env, ui.email, ui.given_name || ui.name, ui.sub);
      const h = new Headers({ Location: appUrl + '/app/#connecte' });
      h.append('Set-Cookie', await createSession(env, u.id)); h.append('Set-Cookie', setCookie('__Host-tempo-oauth', '', 0));
      return new Response(null, { status: 302, headers: h });
    }
    if (path === '/auth/logout' && method === 'POST') {
      const tok = getCookie(req, COOKIE); if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(tok)).run();
      return json({ ok: true }, 200, { 'Set-Cookie': setCookie(COOKIE, '', 0) });
    }

    // Lien d'invitation public (sans compte)
    let m = path.match(/^\/invites\/([A-Za-z0-9_-]{16,80})(\/(ics|accept|decline))?$/);
    if (m) {
      const inv = await env.DB.prepare('SELECT i.id, i.payload, i.status, i.sender_id, i.to_email, u.name AS sender_name, u.email AS sender_email FROM invites i JOIN users u ON u.id = i.sender_id WHERE i.token_hash = ?').bind(await sha256(m[1])).first();
      if (!inv) return err(404, 'Invitation introuvable');
      const p = JSON.parse(inv.payload);
      if (!m[3] && method === 'GET') return json({ invite: { ...p, from: inv.sender_name, status: inv.status } });
      if (m[3] === 'ics' && method === 'GET') {
        const dt = (k, mm) => k.replace(/-/g, '') + 'T' + pad(Math.floor(mm / 60) % 24) + pad(mm % 60) + '00', e = p.start + p.dur;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tempo//FR', 'BEGIN:VEVENT', 'UID:' + inv.id + '@tempo', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + dt(p.date, p.start), 'DTEND:' + dt(p.date, Math.min(e, 1439)), 'SUMMARY:' + p.title.replace(/[,;\\]/g, '\\$&'), p.lieu ? 'LOCATION:' + p.lieu.replace(/[,;\\]/g, '\\$&') : null, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
        return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="tempo.ics"', 'Cache-Control': 'no-store' } });
      }
      if ((m[3] === 'accept' || m[3] === 'decline') && method === 'POST') {
        if (inv.status !== 'pending') return json({ ok: true, status: inv.status });
        const st = m[3] === 'accept' ? 'accepted' : 'declined';
        await env.DB.prepare('UPDATE invites SET status = ? WHERE id = ?').bind(st, inv.id).run();
        await env.DB.prepare('DELETE FROM inbox WHERE invite_id = ?').bind(inv.id).run();
        try { await sendMail(env, inv.sender_email, `${inv.to_email} a ${st === 'accepted' ? 'accepté' : 'refusé'} « ${p.title} »`, mailLayout(st === 'accepted' ? 'Créneau accepté' : 'Créneau refusé', `${escHtml(inv.to_email)} a ${st === 'accepted' ? 'accepté' : 'refusé'} « ${escHtml(p.title)} » le ${escHtml(p.date)} à ${hm(p.start)}.`), ''); } catch (e) { }
        return json({ ok: true, status: st });
      }
      return err(405, 'Méthode non autorisée');
    }
    m = path.match(/^\/shared\/([A-Za-z0-9_-]{16,80})$/);
    if (m && method === 'GET') {
      const sh = await env.DB.prepare('SELECT s.scope, s.cats, s.owner_id, u.name FROM shares s JOIN users u ON u.id = s.owner_id WHERE s.token_hash = ? AND s.revoked = 0').bind(await sha256(m[1])).first();
      if (!sh) return err(404, 'Partage introuvable');
      const st = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(sh.owner_id).first();
      const data = st ? JSON.parse(st.data) : {};
      return json({ owner: sh.name, scope: sh.scope, items: sharedItems(data, sh.scope, JSON.parse(sh.cats || '[]')) });
    }

    // Lien d'abonnement au calendrier (Google Agenda, Apple Calendrier, Outlook le relisent régulièrement).
    m = path.match(/^\/cal\/([A-Za-z0-9_-]{20,80})\.ics$/);
    if (m && method === 'GET') {
      const u = await env.DB.prepare(`SELECT id, name, plan, plan_until, ${SEAT_SQL} AS seat FROM users u WHERE cal_token_hash = ?2`).bind(now(), await sha256(m[1])).first();
      if (!u || !isPlus(env, u)) return new Response('Lien inconnu ou désactivé', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      const st = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(u.id).first();
      return new Response(buildIcs(st ? JSON.parse(st.data) : {}, 'Tempo · ' + (u.name || '')), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=900' } });
    }

    // À partir d'ici, il faut être connecté.
    const user = await currentUser(env, req);
    if (!user) return err(401, 'Connexion requise');

    // VDI (veille diagnostic immobilier) : dates d'entrée en vigueur des textes suivis, lues sur le Worker VDI.
    // Variable VDI_URL (adresse du Worker, sans / final) et secret VDI_ACCES (son mot de passe), réglés dans Cloudflare.
    if (path === '/vdi' && method === 'GET') {
      const base = String(env.VDI_URL || '').replace(/\/$/, '');
      if (!/^https:\/\//.test(base) || !env.VDI_ACCES) return json({ on: false, items: [] });
      try {
        // Entre deux Workers du même compte, Cloudflare refuse l'appel direct par l'adresse workers.dev (erreur 1042) :
        // on passe par la liaison de service VDI quand elle existe.
        const r = env.VDI && env.VDI.fetch ? await env.VDI.fetch(new Request(base + '/echeances', { headers: { 'x-acces': env.VDI_ACCES } }))
          : await fetch(base + '/echeances', { headers: { 'x-acces': env.VDI_ACCES } });
        if (!r.ok) return json({ on: true, items: [], error: 'VDI a répondu ' + r.status });
        if (!(r.headers.get('content-type') || '').includes('json')) return json({ on: true, items: [], error: 'Réponse VDI inattendue' });
        const d = await r.json(), str = (v, n) => String(v == null ? '' : v).slice(0, n);
        const items = (Array.isArray(d.items) ? d.items : []).slice(0, 500).filter(x => x && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.id && x.title).map(x => ({
          id: str(x.id, 120), date: x.date, label: str(x.label, 40), title: str(x.title, 200), phrase: str(x.phrase, 400), urgence: str(x.urgence, 12),
          themes: (Array.isArray(x.themes) ? x.themes : []).slice(0, 8).map(t => str(t, 30)),
          lien: base + '/#fiche=' + encodeURIComponent(str(x.id, 120)),
          source: /^https:\/\//.test(x.source || '') ? str(x.source, 500) : ''
        }));
        return json({ on: true, url: base, items, maj: str(d.lastUpdate, 10) });
      } catch (e) { return json({ on: true, items: [], error: 'VDI injoignable' }); }
    }

    if (path === '/me' && method === 'PATCH') { const name = String((await readJson(req)).name || '').trim().slice(0, 40); if (name) await env.DB.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name, user.id).run(); return json({ ok: true }); }
    if (path === '/state' && method === 'GET') { const r = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(user.id).first(); return json(r ? { data: JSON.parse(r.data), updatedAt: r.updated_at } : { data: null, updatedAt: 0 }); }
    if (path === '/state' && method === 'PUT') {
      const body = await readJson(req, 2_000_000);
      if (!body.data || typeof body.data !== 'object' || !Array.isArray(body.data.tasks)) return err(400, 'Données invalides');
      const cur = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(user.id).first();
      if (cur && body.base && cur.updated_at > body.base) return json({ error: 'Conflit', data: JSON.parse(cur.data), updatedAt: cur.updated_at }, 409);
      const at = now();
      await env.DB.prepare('INSERT INTO states (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at').bind(user.id, JSON.stringify(body.data), at).run();
      // Proches : chaque nouveau créneau devient une alerte « créneau pris par X », selon ce que je leur montre.
      if (cur) {
        const fresh = newSlots(JSON.parse(cur.data), body.data).slice(0, 10);
        if (fresh.length) {
          const peers = (await env.DB.prepare('SELECT peer_id, level, cats FROM links WHERE owner_id = ?').bind(user.id).all()).results || [];
          for (const pr of peers) {
            const cl = JSON.parse(pr.cats || '[]');
            for (const x of fresh) {
              if (pr.level === 'cats' && !cl.includes(x.cat)) continue;
              const { cat, ...pl } = x;
              await env.DB.prepare('INSERT INTO events (user_id, from_id, payload, created_at) VALUES (?, ?, ?, ?)').bind(pr.peer_id, user.id, JSON.stringify(pr.level === 'busy' ? { date: x.date, start: x.start, dur: x.dur, allDay: x.allDay } : pl), at).run();
            }
            await foyerPush(env, pr, user, fresh, cl).catch(() => { });
          }
          await env.DB.prepare('DELETE FROM events WHERE created_at < ?').bind(at - 30 * 864e5).run();
        }
      }
      await rebuildQueue(env, user.id, body.data).catch(() => { }); // notifications push à venir
      return json({ ok: true, updatedAt: at });
    }
    if (path === '/shares' && method === 'POST') {
      const { email, scope, cats } = await readJson(req); const e = String(email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(e)) return err(400, 'Adresse e-mail invalide');
      if (!['all', 'cats', 'busy'].includes(scope)) return err(400, 'Portée invalide');
      const cl = Array.isArray(cats) ? cats.map(String).slice(0, 50) : [];
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM shares WHERE owner_id = ? AND created_at > ?').bind(user.id, now() - 864e5).first();
      if (n && n.n >= 30) return err(429, 'Trop de partages aujourd’hui');
      const tok = randomToken(), id = randomToken(12);
      await env.DB.prepare('INSERT INTO shares (id, owner_id, token_hash, email, scope, cats, created_at, revoked) VALUES (?, ?, ?, ?, ?, ?, ?, 0)').bind(id, user.id, await sha256(tok), e, scope, JSON.stringify(cl), now()).run();
      const link = `${appUrl}/app/#partage=${tok}`, what = scope === 'busy' ? 'ses créneaux occupés' : scope === 'cats' ? 'une partie de son planning' : 'son planning';
      const mailed = await sendMail(env, e, `${user.name} partage ${what} avec toi`, mailLayout(`${user.name} partage ${what}`, 'Tu peux le consulter à tout moment, en lecture seule, avec ce lien personnel. Ne le transfère pas.', 'Voir le planning', link), `${user.name} partage ${what} avec toi : ${link}`).then(() => true, () => false);
      return json({ ok: true, id, link, mailed });
    }
    m = path.match(/^\/shares\/([A-Za-z0-9_-]{6,40})$/);
    if (m && method === 'DELETE') { await env.DB.prepare('UPDATE shares SET revoked = 1 WHERE id = ? AND owner_id = ?').bind(m[1], user.id).run(); return json({ ok: true }); }
    if (path === '/invites' && method === 'POST') {
      const body = await readJson(req); const e = String(body.to || '').trim().toLowerCase();
      if (!EMAIL_RE.test(e)) return err(400, 'Adresse e-mail invalide');
      const task = cleanTask(body.task || {});
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM invites WHERE sender_id = ? AND created_at > ?').bind(user.id, now() - 864e5).first();
      if (n && n.n >= 50) return err(429, 'Trop d’envois aujourd’hui');
      const tok = randomToken(), id = randomToken(12);
      await env.DB.prepare('INSERT INTO invites (id, token_hash, sender_id, to_email, payload, assign, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, await sha256(tok), user.id, e, JSON.stringify(task), body.assign ? 1 : 0, 'pending', now()).run();
      const rcpt = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(e).first();
      if (rcpt) await env.DB.prepare('INSERT INTO inbox (id, user_id, invite_id, token, payload, from_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(randomToken(12), rcpt.id, id, tok, JSON.stringify(task), user.name, now()).run();
      const link = `${appUrl}/app/#invitation=${tok}`, d = pk(task.date);
      const when = `${d.getUTCDate()}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} à ${hm(task.start)}`;
      const mailed = await sendMail(env, e, `${user.name} te propose : ${task.title}`, mailLayout(`${user.name} te propose un créneau`, `<b style="color:#E8ECF1">${escHtml(task.title)}</b><br>${when} · ${task.dur} min${task.lieu ? '<br>' + escHtml(task.lieu) : ''}${task.msg ? `<br><br>« ${escHtml(task.msg)} »` : ''}`, 'Voir et répondre', link), `${user.name} te propose : ${task.title}, le ${when}. Réponds ici : ${link}`).then(() => true, () => false);
      return json({ ok: true, id, link, mailed });
    }
    if (path === '/inbox' && method === 'GET') {
      const r = await env.DB.prepare('SELECT b.id, b.token, b.payload, b.from_name FROM inbox b JOIN invites i ON i.id = b.invite_id WHERE b.user_id = ? AND i.status = ? ORDER BY b.created_at DESC LIMIT 50').bind(user.id, 'pending').all();
      return json({ items: (r.results || []).map(x => ({ id: x.id, token: x.token, from: x.from_name, ...JSON.parse(x.payload) })) });
    }
    // ---------- Proches et groupes
    // Chaque lien est à sens unique : ce que owner montre à peer. Les groupes sont des listes privées de proches.
    const plus = isPlus(env, user);
    const LEVELS = ['all', 'cats', 'busy'];
    const defLevel = kind => kind === 'amis' ? 'busy' : 'all';
    const isPeer = async id => !!(await env.DB.prepare('SELECT 1 FROM links WHERE owner_id = ? AND peer_id = ?').bind(user.id, id).first());
    if (path === '/people' && method === 'GET') {
      const r = (await env.DB.prepare(`SELECT u.id, u.name, mine.level AS give, mine.cats AS give_cats, theirs.level AS see, theirs.cats AS see_cats, s.data
        FROM links mine JOIN users u ON u.id = mine.peer_id LEFT JOIN links theirs ON theirs.owner_id = mine.peer_id AND theirs.peer_id = mine.owner_id LEFT JOIN states s ON s.user_id = mine.peer_id
        WHERE mine.owner_id = ? ORDER BY u.name`).bind(user.id).all()).results || [];
      const people = r.map(x => ({ id: x.id, name: x.name, give: x.give, giveCats: JSON.parse(x.give_cats || '[]'), see: x.see || null, items: x.see ? sharedItems(x.data ? JSON.parse(x.data) : {}, x.see, JSON.parse(x.see_cats || '[]'), 7, plus ? 400 : 14) : [] }));
      const gr = (await env.DB.prepare('SELECT id, name, kind FROM groups WHERE owner_id = ? ORDER BY created_at').bind(user.id).all()).results || [];
      const gm = (await env.DB.prepare('SELECT m.group_id, m.user_id FROM group_members m JOIN groups g ON g.id = m.group_id WHERE g.owner_id = ?').bind(user.id).all()).results || [];
      const last = await env.DB.prepare('SELECT MAX(id) AS id FROM events WHERE user_id = ?').bind(user.id).first();
      const seatRows = (await env.DB.prepare('SELECT user_id FROM seats WHERE owner_id = ?').bind(user.id).all()).results || [], sub = await subOf(env, user.id);
      const seatMax = user.seat ? 0 : (sub && ['active', 'trialing', 'past_due'].includes(sub.status) ? ({ duo: 1, famille: 5 }[sub.kind] || 0) : 0);
      people.forEach(p => { p.seat = seatRows.some(x => x.user_id === p.id); });
      return json({ plus, seats: { max: seatMax, used: seatRows.length }, people, groups: gr.map(g => ({ ...g, members: gm.filter(m => m.group_id === g.id).map(m => m.user_id) })), lastEvent: (last && last.id) || 0 });
    }
    m = path.match(/^\/people\/([A-Za-z0-9_-]{6,40})$/);
    if (m && method === 'PATCH') {
      const b = await readJson(req); if (!LEVELS.includes(b.give)) return err(400, 'Choix invalide');
      const cl = Array.isArray(b.cats) ? b.cats.map(String).slice(0, 50) : [];
      await env.DB.prepare('UPDATE links SET level = ?, cats = ? WHERE owner_id = ? AND peer_id = ?').bind(b.give, JSON.stringify(cl), user.id, m[1]).run();
      return json({ ok: true });
    }
    if (m && method === 'DELETE') {
      await env.DB.prepare('DELETE FROM links WHERE (owner_id = ? AND peer_id = ?) OR (owner_id = ? AND peer_id = ?)').bind(user.id, m[1], m[1], user.id).run();
      await env.DB.prepare('DELETE FROM group_members WHERE user_id = ? AND group_id IN (SELECT id FROM groups WHERE owner_id = ?)').bind(m[1], user.id).run();
      await env.DB.prepare('DELETE FROM group_members WHERE user_id = ? AND group_id IN (SELECT id FROM groups WHERE owner_id = ?)').bind(user.id, m[1]).run();
      return json({ ok: true });
    }
    if (path === '/groups' && method === 'POST') {
      if (!plus) return err(402, 'Les groupes font partie de tempo+');
      const b = await readJson(req), kind = ['couple', 'famille', 'amis', 'autre'].includes(b.kind) ? b.kind : 'autre';
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM groups WHERE owner_id = ?').bind(user.id).first(); if (n.n >= 20) return err(429, '20 groupes au maximum');
      const id = randomToken(12), name = String(b.name || '').trim().slice(0, 40) || { couple: 'Couple', famille: 'Famille', amis: 'Amis', autre: 'Groupe' }[kind];
      await env.DB.prepare('INSERT INTO groups (id, owner_id, name, kind, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, user.id, name, kind, now()).run();
      return json({ ok: true, id, name, kind });
    }
    m = path.match(/^\/groups\/([A-Za-z0-9_-]{6,40})$/);
    if (m && (method === 'PATCH' || method === 'DELETE')) {
      const g = await env.DB.prepare('SELECT id FROM groups WHERE id = ? AND owner_id = ?').bind(m[1], user.id).first(); if (!g) return err(404, 'Groupe introuvable');
      if (method === 'DELETE') { await env.DB.prepare('DELETE FROM groups WHERE id = ?').bind(g.id).run(); return json({ ok: true }); }
      const b = await readJson(req);
      if (b.name) await env.DB.prepare('UPDATE groups SET name = ? WHERE id = ?').bind(String(b.name).trim().slice(0, 40), g.id).run();
      if (Array.isArray(b.members)) {
        await env.DB.prepare('DELETE FROM group_members WHERE group_id = ?').bind(g.id).run();
        for (const id of b.members.slice(0, 50)) if (await isPeer(String(id))) await env.DB.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').bind(g.id, String(id)).run();
      }
      return json({ ok: true });
    }
    if (path === '/invite' && method === 'POST') {
      if (!plus) return err(402, 'Inviter des proches fait partie de tempo+');
      const b = await readJson(req), gid = b.group ? String(b.group) : null;
      if (gid && !(await env.DB.prepare('SELECT 1 FROM groups WHERE id = ? AND owner_id = ?').bind(gid, user.id).first())) return err(404, 'Groupe introuvable');
      const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
      await env.DB.prepare('INSERT INTO people_invites (code_hash, owner_id, group_id, until, created_at) VALUES (?, ?, ?, ?, ?)').bind(await sha256(code), user.id, gid, now() + 7 * 864e5, now()).run();
      const link = `${appUrl}/app/#rejoindre=${code}`, to = String(b.email || '').trim().toLowerCase();
      let mailed = false;
      if (to && EMAIL_RE.test(to)) mailed = await sendMail(env, to, `${user.name} t’invite à partager vos plannings sur Tempo`, mailLayout(`${user.name} t’invite sur Tempo`, 'Vous verrez vos disponibilités et pourrez caler des moments ensemble. Le compte Tempo est gratuit. Ce lien est valable 7 jours.', 'Accepter l’invitation', link), `${user.name} t’invite sur Tempo : ${link}`).then(() => true, () => false);
      return json({ ok: true, code, link, mailed });
    }
    if (path === '/join' && method === 'POST') {
      const code = String((await readJson(req)).code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 8) return err(400, 'Code invalide');
      const inv = await env.DB.prepare('SELECT i.owner_id, i.group_id, g.kind, u.name FROM people_invites i JOIN users u ON u.id = i.owner_id LEFT JOIN groups g ON g.id = i.group_id WHERE i.code_hash = ? AND i.until > ?').bind(await sha256(code), now()).first();
      if (!inv) return err(404, 'Invitation expirée : demande un nouveau lien');
      if (inv.owner_id === user.id) return err(400, 'C’est ta propre invitation');
      const lv = defLevel(inv.kind);
      await env.DB.prepare('INSERT OR IGNORE INTO links (owner_id, peer_id, level, cats, created_at) VALUES (?, ?, ?, ?, ?)').bind(inv.owner_id, user.id, lv, '[]', now()).run();
      await env.DB.prepare('INSERT OR IGNORE INTO links (owner_id, peer_id, level, cats, created_at) VALUES (?, ?, ?, ?, ?)').bind(user.id, inv.owner_id, lv, '[]', now()).run();
      if (inv.group_id) await env.DB.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').bind(inv.group_id, user.id).run();
      return json({ ok: true, name: inv.name, level: lv });
    }
    if (path === '/events' && method === 'GET') {
      const since = Math.max(0, +url.searchParams.get('since') || 0);
      const r = (await env.DB.prepare('SELECT e.id, e.payload, e.created_at, u.name FROM events e JOIN users u ON u.id = e.from_id WHERE e.user_id = ? AND e.id > ? ORDER BY e.id LIMIT 30').bind(user.id, since).all()).results || [];
      const last = await env.DB.prepare('SELECT MAX(id) AS id FROM events WHERE user_id = ?').bind(user.id).first();
      return json({ items: r.map(x => ({ id: x.id, by: x.name, at: x.created_at, ...JSON.parse(x.payload) })), last: (last && last.id) || 0 });
    }
    // Tâche commune : seules les personnes choisies la reçoivent (à accepter ou refuser).
    if (path === '/common' && method === 'POST') {
      if (!plus) return err(402, 'Les tâches communes font partie de tempo+');
      const b = await readJson(req), task = cleanTask(b.task || {}), ids = Array.isArray(b.with) ? [...new Set(b.with.map(String))].slice(0, 20) : [];
      let sent = 0;
      for (const id of ids) {
        if (!(await isPeer(id))) continue;
        const tok = randomToken(), iid = randomToken(12), to = await env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(id).first();
        await env.DB.prepare('INSERT INTO invites (id, token_hash, sender_id, to_email, payload, assign, status, created_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)').bind(iid, await sha256(tok), user.id, to.email, JSON.stringify({ ...task, common: true }), 'pending', now()).run();
        await env.DB.prepare('INSERT INTO inbox (id, user_id, invite_id, token, payload, from_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(randomToken(12), id, iid, tok, JSON.stringify({ ...task, common: true }), user.name, now()).run();
        sent++;
      }
      return json({ ok: true, sent });
    }
    // Lot 4 : paiement et codes promo, synchro des agendas, e-mails et trafic.
    for (const routes of [billingRoutes, syncRoutes, digestRoutes, pushRoutes]) { const r = await routes(env, req, path, method, user, appUrl, plus, url); if (r) return r; }
    // ---------- tempo+ : lien d'abonnement au calendrier
    if (path === '/cal' && method === 'POST') {
      if (!plus) return err(402, 'Le lien d’abonnement fait partie de tempo+');
      const tok = randomToken(24);
      await env.DB.prepare('UPDATE users SET cal_token_hash = ? WHERE id = ?').bind(await sha256(tok), user.id).run();
      return json({ ok: true, url: `${appUrl}/api/cal/${tok}.ics` });
    }
    if (path === '/cal' && method === 'DELETE') { await env.DB.prepare('UPDATE users SET cal_token_hash = NULL WHERE id = ?').bind(user.id).run(); return json({ ok: true }); }
    return err(404, 'Introuvable');
  } catch (e) {
    return err(e.status || 500, e.status ? e.message : 'Erreur interne');
  }
}
