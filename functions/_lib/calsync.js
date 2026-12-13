// tempo+ : synchronisation dans les deux sens avec Google Agenda et Outlook.
// Variables Cloudflare : GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (déjà utilisés pour la connexion Google),
// MS_CLIENT_ID / MS_CLIENT_SECRET (application Microsoft Entra), SYNC_KEY (secret : chiffre les accès stockés).
//
// Principe : une table de correspondance (clé Tempo -> identifiant de l'événement + empreinte de la dernière
// version commune). Une modification d'un côté seulement est recopiée de l'autre ; si les deux ont changé,
// Tempo l'emporte. Les tâches répétées sont envoyées occurrence par occurrence sur 30 jours.
import { json, err, sha256, randomToken, now, readJson, getCookie, setCookie, recMatches } from '../api/[[path]].js';

const BACK = 7, AHEAD = 60, REC_AHEAD = 30, MAX_WRITES = 35;
const pad = n => String(n).padStart(2, '0');
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const addDaysK = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const diffDaysK = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const localToday = tz => new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const PROVIDERS = {
  google: {
    label: 'Google Agenda', ok: env => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email https://www.googleapis.com/auth/calendar.events', id: env => env.GOOGLE_CLIENT_ID, secret: env => env.GOOGLE_CLIENT_SECRET,
    extra: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' }
  },
  outlook: {
    label: 'Outlook', ok: env => !!(env.MS_CLIENT_ID && env.MS_CLIENT_SECRET),
    auth: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize', token: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    scope: 'offline_access User.Read Calendars.ReadWrite', id: env => env.MS_CLIENT_ID, secret: env => env.MS_CLIENT_SECRET, extra: { prompt: 'select_account' }
  }
};

// ---------- chiffrement des accès (AES-GCM, clé dérivée de SYNC_KEY)
async function aes(env) { if (!env.SYNC_KEY || env.SYNC_KEY.length < 16) throw Object.assign(new Error('Synchro non configurée (SYNC_KEY)'), { status: 503 }); return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.SYNC_KEY)), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function seal(env, s) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(env), new TextEncoder().encode(s))); }
async function unseal(env, s) { const [iv, ct] = s.split('.'); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await aes(env), unb64(ct))); }

async function accessToken(env, prov, link) {
  const P = PROVIDERS[prov], rt = await unseal(env, link.refresh_enc);
  const r = await fetch(P.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: P.id(env), client_secret: P.secret(env), refresh_token: rt, grant_type: 'refresh_token', ...(prov === 'outlook' ? { scope: P.scope } : {}) }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw Object.assign(new Error(d.error === 'invalid_grant' ? 'Accès retiré : reconnecte ton agenda' : 'Connexion à l’agenda impossible'), { status: 502, revoked: d.error === 'invalid_grant' });
  if (d.refresh_token && d.refresh_token !== rt) await env.DB.prepare('UPDATE cal_links SET refresh_enc = ? WHERE user_id = ? AND provider = ?').bind(await seal(env, d.refresh_token), link.user_id, prov).run();
  return d.access_token;
}

// ---------- format commun d'un événement : { title, date, start, dur, allDay, endDate, end, lieu, note }
const hhmm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
function parseLocal(s) { const m = String(s || '').match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}))?/); return m ? { k: m[1], min: m[2] ? +m[2] * 60 + +m[3] : 0 } : null; }
function fromParts(title, a, b, allDay, lieu, note) {
  if (!a || !b) return null;
  const ev = { title: String(title || 'Sans titre').slice(0, 120), lieu: String(lieu || '').slice(0, 120), note: String(note || '').slice(0, 2000), date: a.k, start: allDay ? 0 : a.min, allDay: !!allDay };
  if (allDay) { const last = addDaysK(b.k, -1); ev.dur = 1440; if (last > a.k) { ev.endDate = last; ev.end = 1440; } }
  else {
    const tot = diffDaysK(a.k, b.k) * 1440 + b.min - a.min;
    if (b.k > a.k && !(b.k === addDaysK(a.k, 1) && b.min === 0)) { ev.endDate = b.k; ev.end = b.min; ev.dur = tot; } else ev.dur = Math.max(5, tot);
  }
  return ev;
}
export const fp = e => { let h = 5381; const s = [e.title, e.date, e.allDay ? 'J' : e.start, e.allDay ? '' : e.dur, e.endDate || '', e.endDate ? e.end : '', e.lieu || ''].join('|'); for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
function endOf(e) { if (e.allDay) return { k: addDaysK(e.endDate || e.date, 1), min: 0 }; if (e.endDate) return { k: e.endDate, min: e.end }; const t = e.start + e.dur; return { k: addDaysK(e.date, Math.floor(t / 1440)), min: t % 1440 }; }

const API = {
  google: {
    async list(tok, from, to, tz) {
      const out = []; let page = '';
      for (let i = 0; i < 4; i++) {
        const q = new URLSearchParams({ singleEvents: 'true', timeMin: from + 'T00:00:00Z', timeMax: to + 'T23:59:59Z', maxResults: '1000', timeZone: tz, showDeleted: 'false' }); if (page) q.set('pageToken', page);
        const r = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?' + q, { headers: { Authorization: 'Bearer ' + tok } });
        if (!r.ok) throw Object.assign(new Error('Lecture de Google Agenda impossible'), { status: 502 });
        const d = await r.json();
        for (const x of d.items || []) { if (x.status === 'cancelled') continue; const ad = !!(x.start && x.start.date); const e = fromParts(x.summary, parseLocal(ad ? x.start.date : x.start && x.start.dateTime), parseLocal(ad ? x.end.date : x.end && x.end.dateTime), ad, x.location, x.description); if (e) { e.id = x.id; out.push(e); } }
        if (!d.nextPageToken) break; page = d.nextPageToken;
      }
      return out;
    },
    body(e, tz) { const en = endOf(e); return { summary: e.title, location: e.lieu || undefined, description: e.note || undefined, start: e.allDay ? { date: e.date } : { dateTime: `${e.date}T${hhmm(e.start)}:00`, timeZone: tz }, end: e.allDay ? { date: en.k } : { dateTime: `${en.k}T${hhmm(en.min)}:00`, timeZone: tz } }; },
    async write(tok, method, id, e, tz) {
      const u = 'https://www.googleapis.com/calendar/v3/calendars/primary/events' + (id ? '/' + encodeURIComponent(id) : '');
      const r = await fetch(u, { method, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: e ? JSON.stringify(this.body(e, tz)) : undefined });
      if (method === 'DELETE') return r.ok || r.status === 404 || r.status === 410;
      if (!r.ok) return null; return (await r.json()).id;
    },
    async account(tok) { const r = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok } }); return r.ok ? (await r.json()).email : ''; }
  },
  outlook: {
    async list(tok, from, to, tz) {
      const out = []; let u = 'https://graph.microsoft.com/v1.0/me/calendarView?' + new URLSearchParams({ startDateTime: from + 'T00:00:00', endDateTime: to + 'T23:59:59', $top: '500', $select: 'id,subject,start,end,isAllDay,location,bodyPreview,isCancelled' });
      for (let i = 0; i < 4 && u; i++) {
        const r = await fetch(u, { headers: { Authorization: 'Bearer ' + tok, Prefer: `outlook.timezone="${tz}"` } });
        if (!r.ok) throw Object.assign(new Error('Lecture d’Outlook impossible'), { status: 502 });
        const d = await r.json();
        for (const x of d.value || []) { if (x.isCancelled) continue; const e = fromParts(x.subject, parseLocal(x.start && x.start.dateTime), parseLocal(x.end && x.end.dateTime), x.isAllDay, x.location && x.location.displayName, x.bodyPreview); if (e) { e.id = x.id; out.push(e); } }
        u = d['@odata.nextLink'] || '';
      }
      return out;
    },
    body(e, tz) { const en = endOf(e); return { subject: e.title, isAllDay: !!e.allDay, location: { displayName: e.lieu || '' }, body: { contentType: 'text', content: e.note || '' }, start: { dateTime: `${e.date}T${e.allDay ? '00:00' : hhmm(e.start)}:00`, timeZone: tz }, end: { dateTime: `${en.k}T${hhmm(en.min)}:00`, timeZone: tz } }; },
    async write(tok, method, id, e, tz) {
      const u = 'https://graph.microsoft.com/v1.0/me/events' + (id ? '/' + encodeURIComponent(id) : '');
      const r = await fetch(u, { method, headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: e ? JSON.stringify(this.body(e, tz)) : undefined });
      if (method === 'DELETE') return r.ok || r.status === 404;
      if (!r.ok) return null; return method === 'POST' ? (await r.json()).id : id;
    },
    async account(tok) { const r = await fetch('https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName', { headers: { Authorization: 'Bearer ' + tok } }); if (!r.ok) return ''; const d = await r.json(); return d.mail || d.userPrincipalName || ''; }
  }
};

// Occurrences Tempo à envoyer : tâches simples et répétitions des 30 prochains jours.
function tempoSide(state, prov, from, to) {
  const out = new Map();
  for (const t of state.tasks || []) {
    if (!t || typeof t.date !== 'string' || (t.ext && t.ext.p !== prov)) continue;
    const base = { title: String(t.title || 'Tâche').slice(0, 120), lieu: String(t.lieu || '').slice(0, 120), note: String(t.note || '').slice(0, 2000), allDay: !!t.allDay };
    if (t.rec) {
      const lim = addDaysK(from, BACK + REC_AHEAD);
      for (let k = t.date > from ? t.date : from; k <= lim && k <= to; k = addDaysK(k, 1)) if (recMatches(t, k)) out.set(t.id + '|' + k, { ...base, date: k, start: Math.round(+t.start) || 0, dur: Math.round(+t.dur) || 30 });
      continue;
    }
    const e = { ...base, date: t.date, start: Math.round(+t.start) || 0, dur: Math.round(+t.dur) || 30 };
    if (t.endDate && t.endDate > t.date) { e.endDate = t.endDate; e.end = Math.round(+t.end) || 0; }
    if (t.allDay) { e.start = 0; e.dur = 1440; if (e.endDate) e.end = 1440; }
    const last = e.endDate || e.date;
    if (last < from || e.date > to) continue;
    out.set(t.id, e);
  }
  return out;
}
const exists = (state, key) => { const [id, k] = key.split('|'); const t = (state.tasks || []).find(x => x && x.id === id); return !!t && (!k || (t.rec && recMatches(t, k) && !(t.skip || []).includes(k))); };
const uid = () => randomToken(9).replace(/[-_]/g, 'x');

// Une passe de synchro pour un agenda. Retourne { changed } (le planning Tempo a été modifié).
export async function syncOne(env, userId, prov, budget = { writes: MAX_WRITES }) {
  const link = await env.DB.prepare('SELECT * FROM cal_links WHERE user_id = ? AND provider = ?').bind(userId, prov).first();
  if (!link) return { changed: false };
  const tz = (await env.DB.prepare('SELECT tz FROM mail_prefs WHERE user_id = ?').bind(userId).first() || {}).tz || 'Europe/Paris';
  const today = localToday(tz), from = addDaysK(today, -BACK), to = addDaysK(today, AHEAD);
  let tok;
  try { tok = await accessToken(env, prov, link); }
  catch (e) { await env.DB.prepare('UPDATE cal_links SET last_error = ?, last_sync = ? WHERE user_id = ? AND provider = ?').bind(e.message, now(), userId, prov).run(); return { changed: false, error: e.message }; }
  const A = API[prov], ext = await A.list(tok, from, to, tz), extById = new Map(ext.map(e => [e.id, e]));
  const row = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(userId).first();
  const state = row ? JSON.parse(row.data) : { tasks: [] }; state.tasks = state.tasks || [];
  const map = JSON.parse(link.map || '{}'), byExt = new Map(Object.entries(map).map(([k, v]) => [v.e, k]));
  for (const t of state.tasks) if (t && t.ext && t.ext.p === prov && !byExt.has(t.ext.id)) { byExt.set(t.ext.id, t.id); map[t.id] = map[t.id] || { e: t.ext.id, h: '' }; }
  let changed = false; const force = new Set(), inWin = d => d >= from && d <= to, before = tempoSide(state, prov, from, to);

  // 1. Ce qui a changé dans l'agenda externe -> Tempo
  for (const e of ext) {
    const key = byExt.get(e.id);
    if (!key) {
      const id = uid(), cat = (state.cats || [])[0];
      state.tasks.push({ id, title: e.title, cat: cat ? cat.id : null, date: e.date, start: e.start, dur: e.dur, est: Math.min(e.dur, 720), allDay: e.allDay, endDate: e.endDate || null, end: e.endDate ? e.end : null, lieu: e.lieu, note: e.note, type: 'ponctuelle', movable: false, importance: 2, energy: 'moyenne', seq: '0/0', status: 'prevue', real: 0, geo: null, trajet: 0, rec: null, skip: [], doneAt: null, subs: [], reminders: [], ext: { p: prov, id: e.id } });
      map[id] = { e: e.id, h: fp(e), d: e.date }; byExt.set(e.id, id); changed = true; continue;
    }
    const ent = map[key], h = fp(e);
    if (ent.h === h) continue;
    const mineNow = before.get(key);
    if (mineNow && fp(mineNow) !== ent.h) { force.add(key); continue; } // modifié des deux côtés : Tempo l'emporte
    const t = !key.includes('|') && state.tasks.find(x => x && x.id === key);
    if (t && !t.rec) { Object.assign(t, { title: e.title, date: e.date, start: e.start, dur: e.dur, allDay: e.allDay, endDate: e.endDate || null, end: e.endDate ? e.end : null, lieu: e.lieu }); if (t.ext) t.note = e.note; ent.h = h; ent.d = e.date; changed = true; }
    else force.add(key); // répétition modifiée à l'extérieur : Tempo reste la référence
  }
  // 2. Supprimé dans l'agenda externe -> supprimé dans Tempo (une répétition : seulement ce jour-là)
  for (const [key, ent] of Object.entries(map)) {
    if (extById.has(ent.e) || !ent.d || !inWin(ent.d)) continue;
    const [id, k] = key.split('|'), i = state.tasks.findIndex(x => x && x.id === id);
    if (i >= 0) { if (k) { const t = state.tasks[i]; t.skip = [...new Set([...(t.skip || []), k])]; } else state.tasks.splice(i, 1); changed = true; }
    delete map[key];
  }
  if (changed) {
    state.updatedAt = now();
    const w = await env.DB.prepare('UPDATE states SET data = ?, updated_at = ? WHERE user_id = ? AND updated_at = ?').bind(JSON.stringify(state), now(), userId, row ? row.updated_at : 0).run();
    if (!row) await env.DB.prepare('INSERT OR IGNORE INTO states (user_id, data, updated_at) VALUES (?, ?, ?)').bind(userId, JSON.stringify(state), now()).run();
    else if (!w.meta || !w.meta.changes) return { changed: false, busy: true }; // modifié entre-temps sur un appareil : on réessaiera
  }
  // 3. Tempo -> agenda externe (créations, modifications, suppressions)
  const mine = tempoSide(state, prov, from, to);
  try {
    for (const [key, e] of mine) {
      if (budget.writes <= 0) break;
      const ent = map[key], h = fp(e);
      if (!ent) { budget.writes--; const id = await A.write(tok, 'POST', null, e, tz); if (id) { map[key] = { e: id, h, d: e.date }; byExt.set(id, key); } }
      else if (ent.h !== h || force.has(key)) { budget.writes--; if (await A.write(tok, 'PATCH', ent.e, e, tz)) { ent.h = h; ent.d = e.date; } }
    }
    for (const [key, ent] of Object.entries(map)) {
      if (budget.writes <= 0) break;
      if (mine.has(key) || exists(state, key)) continue;
      budget.writes--; if (await A.write(tok, 'DELETE', ent.e)) delete map[key];
    }
  } finally {
    await env.DB.prepare('UPDATE cal_links SET map = ?, last_sync = ?, last_error = NULL WHERE user_id = ? AND provider = ?').bind(JSON.stringify(map), now(), userId, prov).run();
  }
  return { changed };
}

export async function syncUser(env, userId, minGap = 60e3) {
  const links = (await env.DB.prepare('SELECT provider, last_sync FROM cal_links WHERE user_id = ?').bind(userId).all()).results || [];
  let changed = false, error = null; const budget = { writes: MAX_WRITES };
  for (const l of links) { if (l.last_sync && now() - l.last_sync < minGap) continue; try { const r = await syncOne(env, userId, l.provider, budget); changed = changed || r.changed; error = error || r.error || null; } catch (e) { error = e.message || 'Synchro impossible'; await env.DB.prepare('UPDATE cal_links SET last_error = ?, last_sync = ? WHERE user_id = ? AND provider = ?').bind(String(error).slice(0, 200), now(), userId, l.provider).run(); } }
  return { changed, error };
}

// ---------- routes
export async function syncPublicRoutes(env, req, path, method, url, appUrl, currentUser) {
  const m = path.match(/^\/sync\/(google|outlook)\/callback$/);
  if (!m || method !== 'GET') return null;
  const prov = m[1], P = PROVIDERS[prov], back = s => Response.redirect(appUrl + '/app/#agendas=' + s, 302);
  const user = await currentUser(env, req), state = url.searchParams.get('state'), code = url.searchParams.get('code');
  if (!user || !state || state !== getCookie(req, '__Host-tempo-sync') || !code) return back('erreur');
  const r = await fetch(P.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: P.id(env), client_secret: P.secret(env), redirect_uri: appUrl + '/api/sync/' + prov + '/callback', grant_type: 'authorization_code', ...(prov === 'outlook' ? { scope: P.scope } : {}) }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.refresh_token) return back('erreur');
  const account = await API[prov].account(d.access_token).catch(() => '');
  await env.DB.prepare('INSERT INTO cal_links (user_id, provider, account, refresh_enc, map, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, provider) DO UPDATE SET account = excluded.account, refresh_enc = excluded.refresh_enc, last_error = NULL')
    .bind(user.id, prov, String(account).slice(0, 200), await seal(env, d.refresh_token), '{}', now()).run();
  const h = new Headers({ Location: appUrl + '/app/#agendas=' + prov }); h.append('Set-Cookie', setCookie('__Host-tempo-sync', '', 0));
  return new Response(null, { status: 302, headers: h });
}

export async function syncRoutes(env, req, path, method, user, appUrl, plus) {
  if (path === '/sync' && method === 'GET') {
    const L = (await env.DB.prepare('SELECT provider, account, last_sync, last_error FROM cal_links WHERE user_id = ?').bind(user.id).all()).results || [];
    return json({ providers: Object.fromEntries(Object.entries(PROVIDERS).map(([k, P]) => { const l = L.find(x => x.provider === k); return [k, { label: P.label, available: P.ok(env) && !!env.SYNC_KEY, connected: !!l, account: l ? l.account : null, last: l ? l.last_sync : null, error: l ? l.last_error : null }]; })) });
  }
  let m = path.match(/^\/sync\/(google|outlook)\/connect$/);
  if (m && method === 'POST') {
    if (!plus) return err(402, 'La synchro avec tes agendas fait partie de tempo+');
    const P = PROVIDERS[m[1]]; if (!P.ok(env) || !env.SYNC_KEY) return err(503, 'Synchro ' + P.label + ' pas encore configurée');
    const st = randomToken(16), q = new URLSearchParams({ client_id: P.id(env), redirect_uri: appUrl + '/api/sync/' + m[1] + '/callback', response_type: 'code', scope: P.scope, state: st, ...P.extra });
    return json({ ok: true, url: P.auth + '?' + q }, 200, { 'Set-Cookie': setCookie('__Host-tempo-sync', st, 600) });
  }
  if (path === '/sync/run' && method === 'POST') {
    if (!plus) return json({ changed: false });
    const b = await readJson(req).catch(() => ({}));
    return json(await syncUser(env, user.id, b.force ? 10e3 : 60e3));
  }
  m = path.match(/^\/sync\/(google|outlook)$/);
  if (m && method === 'DELETE') {
    // Déconnexion : on retire de Tempo les événements importés ; les copies envoyées restent dans l'agenda.
    const row = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(user.id).first();
    if (row) { const s = JSON.parse(row.data); const n = (s.tasks || []).length; s.tasks = (s.tasks || []).filter(t => !(t && t.ext && t.ext.p === m[1])); if (s.tasks.length !== n) await env.DB.prepare('UPDATE states SET data = ?, updated_at = ? WHERE user_id = ?').bind(JSON.stringify(s), now(), user.id).run(); }
    await env.DB.prepare('DELETE FROM cal_links WHERE user_id = ? AND provider = ?').bind(user.id, m[1]).run();
    return json({ ok: true });
  }
  return null;
}
