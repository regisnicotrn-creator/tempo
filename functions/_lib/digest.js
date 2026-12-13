// tempo+ : e-mail du matin (à l'heure choisie), bilan de la semaine (dimanche 18 h), trajets avec trafic (TomTom).
// Variables Cloudflare : TOMTOM_KEY (secret). Les e-mails passent par Resend (RESEND_API_KEY, MAIL_FROM).
import { json, err, now, readJson, sendMail, mailLayout, escHtml, recMatches, isPlus, SEAT_SQL } from '../api/[[path]].js';
import { localToday, syncUser } from './calsync.js';

const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const addDaysK = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const dow = k => new Date(k + 'T12:00:00Z').getUTCDay();
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dayName = k => { const [y, m, d] = k.split('-').map(Number); return `${JOURS[dow(k)]} ${d} ${MOIS[m - 1]}`; };
const durTxt = m => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + pad(m % 60) : '') : m + ' min';
function localNow(tz) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return +p.hour * 60 + +p.minute; }

// Tâches d'un jour (répétitions et tâches sur plusieurs jours comprises), triées.
export function dayItems(state, k) {
  const out = [];
  for (const t of state.tasks || []) {
    if (!t || typeof t.date !== 'string') continue;
    let it = null;
    if (t.rec) { if (recMatches(t, k)) it = { start: t.start, dur: t.dur, allDay: !!t.allDay }; }
    else if (t.endDate && t.endDate > t.date) { if (k === t.date) it = { start: t.start, dur: 1440 - t.start, multi: 'début' }; else if (k === t.endDate) it = { start: 0, dur: +t.end || 0, multi: 'fin' }; else if (k > t.date && k < t.endDate) it = { allDay: true, start: 0, dur: 1440 }; }
    else if (t.date === k) it = { start: t.start, dur: t.dur, allDay: !!t.allDay };
    if (it) out.push({ ...it, title: String(t.title || 'Tâche'), lieu: t.lieu || '', trajet: +t.trajet || 0, done: t.status === 'faite' && !t.rec, imp: t.importance || 2, cat: t.cat });
  }
  return out.sort((a, b) => (b.allDay ? 1 : 0) - (a.allDay ? 1 : 0) || a.start - b.start);
}

function morningMail(name, state, k, appUrl) {
  const it = dayItems(state, k), timed = it.filter(x => !x.allDay), all = it.filter(x => x.allDay);
  const late = (state.tasks || []).filter(t => t && !t.rec && t.movable && t.date < k && t.status !== 'faite' && !(state.dismissed || []).includes(t.id));
  const busy = timed.reduce((a, x) => a + x.dur + x.trajet, 0);
  const row = x => `<tr><td style="padding:6px 10px 6px 0;color:#5EEAD4;font-family:monospace;white-space:nowrap;vertical-align:top">${x.allDay ? 'journée' : hm(x.start)}</td><td style="padding:6px 0;color:#E8ECF1">${escHtml(x.title)}${x.imp >= 3 ? ' <span style="color:#FB923C">!!</span>' : ''}${x.lieu ? `<div style="color:#8B95A3;font-size:13px">${escHtml(x.lieu)}${x.trajet ? ` · pars à ${hm(x.start - x.trajet)}` : ''}</div>` : ''}</td></tr>`;
  const body = (it.length ? `${timed.length} tâche${timed.length > 1 ? 's' : ''} aujourd’hui${busy ? ', ' + durTxt(busy) + ' de planifié' : ''}.<table style="margin-top:14px;border-collapse:collapse;width:100%">${[...all, ...timed].slice(0, 20).map(row).join('')}</table>` : 'Rien de prévu aujourd’hui. Profite, ou ajoute une tâche en un clic.')
    + (late.length ? `<p style="margin-top:16px">${late.length} tâche${late.length > 1 ? 's' : ''} en retard à replacer : ${late.slice(0, 3).map(t => '« ' + escHtml(t.title) + ' »').join(', ')}${late.length > 3 ? '…' : ''}</p>` : '');
  const subj = it.length ? `Ta journée : ${timed.length} tâche${timed.length > 1 ? 's' : ''}${timed[0] ? ', première à ' + hm(timed[0].start) : ''}` : 'Ta journée est libre';
  const text = `Bonjour ${name}, ${dayName(k)}.\n` + [...all, ...timed].map(x => `${x.allDay ? 'journée' : hm(x.start)}  ${x.title}${x.lieu ? ' (' + x.lieu + ')' : ''}`).join('\n') + `\n\n${appUrl}/app/`;
  return { subj, html: mailLayout(`Bonjour ${name}, voici ton ${dayName(k)}`, body, 'Ouvrir Tempo', appUrl + '/app/#journee'), text };
}

export function weekStats(state, monday) {
  const days = [...Array(7)].map((_, i) => addDaysK(monday, i)), cats = Object.fromEntries((state.cats || []).map(c => [c.id, c.name]));
  let planned = 0, done = 0, mins = 0; const byCat = {};
  for (const k of days) for (const x of dayItems(state, k)) { if (x.allDay) continue; planned++; if (x.done) { done++; mins += x.dur; byCat[cats[x.cat] || 'Autre'] = (byCat[cats[x.cat] || 'Autre'] || 0) + x.dur; } }
  const late = (state.tasks || []).filter(t => t && !t.rec && t.movable && t.date >= monday && t.date <= days[6] && t.status !== 'faite').length;
  const next = days.map(k => addDaysK(k, 7)).reduce((a, k) => a + dayItems(state, k).filter(x => !x.allDay).length, 0);
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return { planned, done, mins, late, next, top };
}
function weeklyMail(name, state, k, appUrl) {
  const monday = addDaysK(k, -((dow(k) + 6) % 7)), s = weekStats(state, monday), rate = s.planned ? Math.round(s.done / s.planned * 100) : 0;
  const big = (v, l) => `<td style="padding:10px 14px;background:#161B22;border-radius:10px;text-align:center"><div style="font-size:24px;font-weight:700;color:#E8ECF1">${v}</div><div style="font-size:12px;color:#8B95A3">${l}</div></td>`;
  const body = `<table style="border-collapse:separate;border-spacing:6px;width:100%"><tr>${big(s.done + '/' + s.planned, 'tâches faites')}${big(rate + ' %', 'réussite')}${big(durTxt(s.mins), 'de travail fait')}</tr></table>`
    + (s.top.length ? `<p style="margin-top:14px">Où est passé ton temps : ${s.top.map(([n, m]) => `${escHtml(n)} ${durTxt(m)}`).join(' · ')}.</p>` : '')
    + (s.late ? `<p>${s.late} tâche${s.late > 1 ? 's' : ''} pas encore faite${s.late > 1 ? 's' : ''} cette semaine : « Réorganise ma semaine » les replace en un clic.</p>` : '<p>Aucune tâche en retard, bravo.</p>')
    + `<p>La semaine prochaine : ${s.next} tâche${s.next > 1 ? 's' : ''} prévue${s.next > 1 ? 's' : ''}.</p>`;
  return { subj: `Ton bilan de la semaine : ${s.done} tâche${s.done > 1 ? 's' : ''} faite${s.done > 1 ? 's' : ''}`, html: mailLayout(`${name}, ta semaine en bref`, body, 'Voir mes statistiques', appUrl + '/app/#stats'), text: `Bilan : ${s.done}/${s.planned} tâches faites, ${durTxt(s.mins)}. ${s.late} en retard. Semaine prochaine : ${s.next} tâches.` };
}

// Tâche planifiée (toutes les 15 minutes) : e-mails puis synchro des agendas.
export async function cron(env) {
  const appUrl = (env.APP_URL || '').replace(/\/$/, '');
  if (env.RESEND_API_KEY && env.MAIL_FROM && appUrl) {
    const rows = (await env.DB.prepare(`SELECT p.*, u.name, u.email, u.plan, u.plan_until, ${SEAT_SQL} AS seat FROM mail_prefs p JOIN users u ON u.id = p.user_id WHERE p.daily_at IS NOT NULL OR p.weekly = 1 LIMIT 500`).bind(now()).all()).results || [];
    let sent = 0;
    for (const r of rows) {
      if (sent >= 30 || !isPlus(env, r)) continue;
      const tz = r.tz || 'Europe/Paris', k = localToday(tz), nm = localNow(tz);
      const wantDaily = r.daily_at != null && nm >= r.daily_at && nm < r.daily_at + 180 && r.last_daily !== k;
      const wantWeekly = r.weekly && dow(k) === 0 && nm >= 1080 && r.last_weekly !== k;
      if (!wantDaily && !wantWeekly) continue;
      const st = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(r.user_id).first(); const state = st ? JSON.parse(st.data) : { tasks: [] };
      const name = r.name || r.email.split('@')[0];
      try {
        if (wantDaily) { const m = morningMail(name, state, k, appUrl); await sendMail(env, r.email, m.subj, m.html, m.text); await env.DB.prepare('UPDATE mail_prefs SET last_daily = ? WHERE user_id = ?').bind(k, r.user_id).run(); sent++; }
        if (wantWeekly) { const m = weeklyMail(name, state, k, appUrl); await sendMail(env, r.email, m.subj, m.html, m.text); await env.DB.prepare('UPDATE mail_prefs SET last_weekly = ? WHERE user_id = ?').bind(k, r.user_id).run(); sent++; }
      } catch (e) { }
    }
  }
  // Agendas : ceux pas synchronisés depuis 15 minutes, sauf si le planning vient d'être modifié sur un appareil.
  const due = (await env.DB.prepare('SELECT DISTINCT c.user_id FROM cal_links c LEFT JOIN states s ON s.user_id = c.user_id WHERE (c.last_sync IS NULL OR c.last_sync < ?) AND (s.updated_at IS NULL OR s.updated_at < ?) LIMIT 5').bind(now() - 14 * 60e3, now() - 2 * 60e3).all()).results || [];
  for (const d of due) { const u = await env.DB.prepare(`SELECT id, plan, plan_until, ${SEAT_SQL} AS seat FROM users u WHERE id = ?2`).bind(now(), d.user_id).first(); if (u && isPlus(env, u)) await syncUser(env, u.id, 14 * 60e3).catch(() => { }); }
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()).run();
}

// Routes connectées : /mailprefs, /route, /mail/test
export async function digestRoutes(env, req, path, method, user, appUrl, plus, url) {
  if (path === '/mailprefs' && method === 'PUT') {
    if (!plus) return err(402, 'Les e-mails de résumé font partie de tempo+');
    const b = await readJson(req), at = b.daily_at == null || b.daily_at === '' ? null : Math.round(+b.daily_at);
    if (at != null && !(at >= 240 && at <= 720)) return err(400, 'Heure invalide');
    let tz = String(b.tz || 'Europe/Paris').slice(0, 60); try { new Intl.DateTimeFormat('en', { timeZone: tz }); } catch (e) { tz = 'Europe/Paris'; }
    // Pour ne pas recevoir le résumé d'aujourd'hui en double, on marque le jour comme déjà envoyé si l'heure est passée.
    const k = localToday(tz), past = at != null && localNow(tz) >= at;
    await env.DB.prepare('INSERT INTO mail_prefs (user_id, daily_at, weekly, tz, last_daily) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET daily_at = excluded.daily_at, weekly = excluded.weekly, tz = excluded.tz, last_daily = CASE WHEN ? THEN COALESCE(mail_prefs.last_daily, excluded.last_daily) ELSE mail_prefs.last_daily END')
      .bind(user.id, at, b.weekly ? 1 : 0, tz, past ? k : null, past ? 1 : 0).run();
    return json({ ok: true, mail: !!(env.RESEND_API_KEY && env.MAIL_FROM) });
  }
  if (path === '/mail/test' && method === 'POST') {
    if (!plus) return err(402, 'Les e-mails de résumé font partie de tempo+');
    const st = await env.DB.prepare('SELECT data FROM states WHERE user_id = ?').bind(user.id).first(), tz = ((await env.DB.prepare('SELECT tz FROM mail_prefs WHERE user_id = ?').bind(user.id).first()) || {}).tz || 'Europe/Paris';
    const m = morningMail(user.name || 'toi', st ? JSON.parse(st.data) : { tasks: [] }, localToday(tz), appUrl);
    await sendMail(env, user.email, m.subj, m.html, m.text);
    return json({ ok: true });
  }
  // Trajet en voiture avec le trafic en temps réel (TomTom). from/to : « lat,lon ».
  if (path === '/route' && method === 'GET') {
    if (!plus) return err(402, 'Le trafic en temps réel fait partie de tempo+');
    if (!env.TOMTOM_KEY) return err(503, 'Trafic pas encore configuré');
    const pt = s => { const m = String(s || '').match(/^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/); return m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180 ? (+m[1]).toFixed(5) + ',' + (+m[2]).toFixed(5) : null; };
    const a = pt(url.searchParams.get('from')), b = pt(url.searchParams.get('to'));
    if (!a || !b) return err(400, 'Coordonnées invalides');
    const q = new URLSearchParams({ key: env.TOMTOM_KEY, traffic: 'true', travelMode: 'car', routeType: 'fastest', computeTravelTimeFor: 'all' });
    const r = await fetch(`https://api.tomtom.com/routing/1/calculateRoute/${a}:${b}/json?${q}`);
    if (!r.ok) return err(502, 'Trafic indisponible pour le moment');
    const s = ((await r.json()).routes || [])[0]; if (!s) return err(404, 'Aucun itinéraire');
    const sum = s.summary;
    return json({ min: Math.max(1, Math.round(sum.travelTimeInSeconds / 60)), delay: Math.round((sum.trafficDelayInSeconds || 0) / 60), usual: Math.round((sum.noTrafficTravelTimeInSeconds || sum.travelTimeInSeconds) / 60), km: Math.round(sum.lengthInMeters / 100) / 10 }, 200, { 'Cache-Control': 'private, max-age=120' });
  }
  return null;
}
