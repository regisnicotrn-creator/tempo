// API Tempo : Cloudflare Pages Functions + D1.
// Variables à définir dans Cloudflare (Réglages > Variables et secrets) :
//   APP_URL               https://ton-domaine.fr (sans / final)
//   RESEND_API_KEY        clé API Resend (secret) pour envoyer les e-mails
//   MAIL_FROM             "Tempo <bonjour@ton-domaine.fr>" (domaine vérifié chez Resend)
//   GOOGLE_CLIENT_ID      identifiant OAuth Google (facultatif)
//   GOOGLE_CLIENT_SECRET  secret OAuth Google (secret, facultatif)
// Liaison D1 : DB (voir schema.sql)

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const err = (status, error) => json({ error }, status);
const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const now = () => Date.now();
const EMAIL_RE = /^[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]{1,190}\.[a-z]{2,24}$/i;
const SESSION_DAYS = 30;
const COOKIE = '__Host-tempo';
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);

function getCookie(req, name) { const c = req.headers.get('Cookie') || ''; const m = c.match(new RegExp('(?:^|;\\s*)' + name.replace(/[-_]/g, '\\$&') + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : null; }
const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

async function currentUser(env, req) {
  const tok = getCookie(req, COOKIE); if (!tok) return null;
  const row = await env.DB.prepare('SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(tok), now()).first();
  return row || null;
}
async function createSession(env, userId) {
  const tok = randomToken();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(await sha256(tok), userId, now() + SESSION_DAYS * 864e5, now()).run();
  return setCookie(COOKIE, tok, SESSION_DAYS * 86400);
}
async function userByEmail(env, email, name, googleSub) {
  email = email.toLowerCase();
  let u = await env.DB.prepare('SELECT id, email, name FROM users WHERE email = ?').bind(email).first();
  if (!u) { const id = randomToken(12); await env.DB.prepare('INSERT INTO users (id, email, name, google_sub, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, email, (name || email.split('@')[0]).slice(0, 60), googleSub || null, now()).run(); u = { id, email, name }; }
  else if (googleSub) await env.DB.prepare('UPDATE users SET google_sub = COALESCE(google_sub, ?) WHERE id = ?').bind(googleSub, u.id).run();
  return u;
}
async function sendMail(env, to, subject, html, text) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw Object.assign(new Error('Envoi d’e-mails non configuré'), { status: 503 });
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, text }) });
  if (!r.ok) throw Object.assign(new Error('Envoi de l’e-mail impossible'), { status: 502 });
}
const mailLayout = (title, body, cta, url) => `<!doctype html><html><body style="margin:0;background:#0D1015;font-family:Inter,Arial,sans-serif;color:#E8ECF1"><div style="max-width:480px;margin:0 auto;padding:32px 24px"><div style="font-size:22px;font-weight:700">tempo<span style="color:#5EEAD4">.</span></div><h1 style="font-size:20px;margin:24px 0 12px">${escHtml(title)}</h1><div style="color:#B4BDC9;font-size:15px;line-height:1.5">${body}</div>${cta ? `<p style="margin:28px 0"><a href="${escHtml(url)}" style="background:#5EEAD4;color:#062A24;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px;display:inline-block">${escHtml(cta)}</a></p>` : ''}<p style="color:#8B95A3;font-size:12px">Si tu n’attendais pas ce message, ignore-le simplement.</p></div></body></html>`;

// Règle de récurrence : même logique que le client, une date à la fois (aucune boucle possible).
const pk = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const kd = d => d.toISOString().slice(0, 10);
function recMatches(t, k) {
  const r = t.rec; if (!r || k < t.date || (r.until && k > r.until) || (t.skip || []).includes(k)) return false;
  const d = pk(k), s = pk(t.date), n = Math.round((d - s) / 864e5), every = Math.max(1, r.every || 1);
  if (r.freq === 'daily') return n % every === 0;
  if (r.freq === 'weekly') { const days = r.days && r.days.length ? r.days : [s.getUTCDay()]; if (!days.includes(d.getUTCDay())) return false; const mon = x => new Date(x - ((x.getUTCDay() + 6) % 7) * 864e5); return Math.round((mon(d) - mon(s)) / 6048e5) % every === 0; }
  if (r.freq === 'monthly') return d.getUTCDate() === s.getUTCDate() && ((d.getUTCFullYear() - s.getUTCFullYear()) * 12 + d.getUTCMonth() - s.getUTCMonth()) % every === 0;
  return false;
}
function sharedItems(state, scope, cats) {
  const out = [], tasks = (state.tasks || []).filter(t => scope !== 'cats' || cats.includes(t.cat)), color = id => ((state.cats || []).find(c => c.id === id) || {}).color;
  const start = new Date(Date.now() - 7 * 864e5);
  for (let i = 0; i < 68; i++) {
    const k = kd(new Date(start.getTime() + i * 864e5));
    for (const t of tasks) {
      if (!(t.rec ? recMatches(t, k) : t.date === k)) continue;
      out.push(scope === 'busy' ? { date: k, start: t.start, dur: t.dur } : { date: k, start: t.start, dur: t.dur, title: String(t.title || '').slice(0, 120), color: color(t.cat) });
      if (out.length > 3000) return out;
    }
  }
  return out;
}
async function readJson(req, max = 16384) {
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
    // Protection CSRF : les écritures exigent l'en-tête X-Tempo et la même origine.
    if (method !== 'GET' && method !== 'HEAD') {
      const origin = req.headers.get('Origin');
      if (req.headers.get('X-Tempo') !== '1' || (origin && origin !== new URL(appUrl).origin && origin !== url.origin)) return err(403, 'Requête refusée');
    }
    const ip = req.headers.get('CF-Connecting-IP') || '0';

    if (path === '/me' && method === 'GET') { const u = await currentUser(env, req); return json({ user: u ? { email: u.email, name: u.name } : null, google: !!env.GOOGLE_CLIENT_ID }); }

    // Connexion / création de compte par e-mail : code à 6 chiffres valable 10 minutes, 5 essais au maximum.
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

    // À partir d'ici, il faut être connecté.
    const user = await currentUser(env, req);
    if (!user) return err(401, 'Connexion requise');

    if (path === '/state' && method === 'GET') { const r = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(user.id).first(); return json(r ? { data: JSON.parse(r.data), updatedAt: r.updated_at } : { data: null, updatedAt: 0 }); }
    if (path === '/state' && method === 'PUT') {
      const body = await readJson(req, 2_000_000);
      if (!body.data || typeof body.data !== 'object' || !Array.isArray(body.data.tasks)) return err(400, 'Données invalides');
      const cur = await env.DB.prepare('SELECT data, updated_at FROM states WHERE user_id = ?').bind(user.id).first();
      if (cur && body.base && cur.updated_at > body.base) return json({ error: 'Conflit', data: JSON.parse(cur.data), updatedAt: cur.updated_at }, 409);
      const at = now();
      await env.DB.prepare('INSERT INTO states (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at').bind(user.id, JSON.stringify(body.data), at).run();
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
    return err(404, 'Introuvable');
  } catch (e) {
    return err(e.status || 500, e.status ? e.message : 'Erreur interne');
  }
}
