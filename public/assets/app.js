import { T as I18T, installI18n, EN_DATES } from './i18n.js';
// Tempo · planning intelligent. Code client, sans dépendance.
// Toutes les chaînes venant de l'utilisateur passent par esc() avant d'entrer dans le HTML.
'use strict';

// ---------------------------------------------------------------- utilitaires
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(Math.round(m % 60));
const dur = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + pad(r) : '') : r + ' min'; };
const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const JOURSL = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; };
const TODAY = () => key(new Date());
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 12);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CHEV = '<svg class="chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="margin-left:auto;flex:none"><path d="M3 7.5 6 10 11 4" fill="none" stroke="var(--accInk)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CALI = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="flex:none"><rect x="2" y="3" width="12" height="11" rx="2.5" fill="none" stroke="var(--mute)" stroke-width="1.4"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="var(--mute)" stroke-width="1.4" stroke-linecap="round"/></svg>';

const I18N = {
  fr: { dashboard: 'Dashboard', journee: 'Journée', semaine: 'Semaine', mois: 'Mois', annee: 'Année', stats: 'Statistiques', objectifs: 'Objectifs et habitudes', commun: 'Agenda commun', priorites: 'Matrice des priorités', offres: 'Offres tempo+', compte: 'Mon compte', partage: 'Partage', reglages: 'Réglages', hello: 'Bonjour', frise: 'Frise du jour', theme: 'Thème', accueil: 'Accueil', plus: 'Plus', add: '+ Tâche', day: 'voici ta journée' },
  en: { dashboard: 'Dashboard', journee: 'Day', semaine: 'Week', mois: 'Month', annee: 'Year', stats: 'Statistics', objectifs: 'Goals & habits', commun: 'Shared calendar', priorites: 'Priority matrix', offres: 'tempo+ plans', compte: 'My account', partage: 'Sharing', reglages: 'Settings', hello: 'Hello', frise: 'Today timeline', theme: 'Theme', accueil: 'Home', plus: 'More', add: '+ Task', day: 'here is your day' }
};
const tr = k => (I18N[S.lang] || I18N.fr)[k] || I18N.fr[k] || k;

const THEMES = {
  sombre: { n: 'Sombre', bg: '#0D1015', surf: '#161B22', surf2: '#1A2028', side: '#11151B', field: '#0F1318', line: '#1E242D', line2: '#2A313B', ink: '#E8ECF1', ink2: '#B4BDC9', mute: '#8B95A3', faint: '#5B6470', meal: '#262D36', dark: true, sw: '#0D1015' },
  clair: { n: 'Clair', bg: '#F5F6F8', surf: '#FFFFFF', surf2: '#FFFFFF', side: '#FFFFFF', field: '#FFFFFF', line: '#E6E8EC', line2: '#D5D9E0', ink: '#15181E', ink2: '#3E4552', mute: '#5B6270', faint: '#9AA1AC', meal: '#EEF0F3', sw: '#F5F6F8' },
  ambre: { n: 'Anti lumière bleue', bg: '#F7EEDC', surf: '#FFF9EE', surf2: '#FFF9EE', side: '#F3E6CC', field: '#FFFCF5', line: '#E6D5B5', line2: '#D9C3A0', ink: '#3A2A1B', ink2: '#5A4630', mute: '#6E5638', faint: '#A68F6E', meal: '#EFE1C6', warm: true, sw: '#F7EEDC' },
  pastel: { n: 'Pastel', bg: '#FAF6FF', surf: '#FFFFFF', surf2: '#FFFFFF', side: '#F4EEFC', field: '#FFFFFF', line: '#E9E1F7', line2: '#DDD2F0', ink: '#2E2440', ink2: '#4A3E5E', mute: '#6B5F80', faint: '#A397B5', meal: '#EFE8FA', sw: 'linear-gradient(135deg,#F4EEFC,#FBD6E5)' },
  // Thèmes tempo+ : ils changent aussi les polices, les formes et les effets (voir app.css, html[data-th=…]). Chacun a sa couleur d'accent.
  fluo: { n: 'Fluo', plus: true, bg: '#07070A', surf: '#101016', surf2: '#13131B', side: '#0A0A0E', field: '#0B0B10', line: '#1D1D27', line2: '#2A2A38', ink: '#F2F2F7', ink2: '#C3C3D1', mute: '#9090A3', faint: '#5C5C6E', meal: '#1A1A24', dark: true, acc: { c: '#C6FF00', ink: '#C6FF00', on: '#0B0F00' }, sw: 'linear-gradient(135deg,#07070A,#C6FF00)' },
  diy: { n: 'DIY', plus: true, bg: '#D9C3A0', surf: '#FFFDF6', surf2: '#FFFDF6', side: '#D2BA94', field: '#FFFDF6', line: '#E4D6BE', line2: '#BFA37A', ink: '#2A2622', ink2: '#4A4239', mute: '#6B5E4E', faint: '#9C8C76', meal: '#EFE3CC', acc: { c: '#F25C3B', ink: '#C2401F', on: '#FFFFFF' }, sw: 'linear-gradient(135deg,#D9C3A0,#F25C3B)' },
  aurore: { n: 'Aurore', plus: true, bg: '#060B1A', surf: 'rgba(20,32,58,.62)', surf2: '#13203A', side: 'rgba(8,16,34,.78)', field: 'rgba(10,20,40,.7)', line: 'rgba(124,245,200,.14)', line2: 'rgba(160,180,230,.24)', ink: '#EAF2FF', ink2: '#BCCBE6', mute: '#8FA2C4', faint: '#5D6E8E', meal: 'rgba(40,60,100,.5)', dark: true, acc: { c: '#7CF5C8', ink: '#7CF5C8', on: '#062A20' }, sw: 'linear-gradient(135deg,#060B1A,#7CF5C8)' },
  zen: { n: 'Zen', plus: true, bg: '#F4F1EA', surf: '#F4F1EA', surf2: '#FBFAF6', side: '#EFEBE2', field: '#FBFAF6', line: '#DAD4C8', line2: '#C9C1B2', ink: '#1F1D1A', ink2: '#3D3A35', mute: '#6A655C', faint: '#A39D92', meal: '#E9E4D9', acc: { c: '#C8372D', ink: '#A82A21', on: '#FFFFFF' }, sw: 'linear-gradient(135deg,#F4F1EA,#1F1D1A)' },
  cyber: { n: '2077', plus: true, bg: '#03060D', surf: 'rgba(10,22,38,.82)', surf2: '#0A1626', side: 'rgba(4,10,20,.9)', field: '#050C17', line: '#0F2A3A', line2: '#16405A', ink: '#E6FBFF', ink2: '#AFCFDA', mute: '#7FA3B2', faint: '#4D6B78', meal: '#0E2233', dark: true, acc: { c: '#00F0FF', ink: '#00F0FF', on: '#00161A' }, sw: 'linear-gradient(135deg,#03060D,#00F0FF)' },
  fleurs: { n: 'Fleurs', plus: true, bg: '#FFF4F2', surf: '#FFFFFF', surf2: '#FFFFFF', side: '#FFECEA', field: '#FFFFFF', line: '#F6DDE0', line2: '#EEC7CD', ink: '#3A2430', ink2: '#5A3E4C', mute: '#866A78', faint: '#B79DAA', meal: '#FBE7EA', acc: { c: '#E8577E', ink: '#C2386A', on: '#FFFFFF' }, sw: 'linear-gradient(135deg,#FFF4F2,#E8577E)' }
};
const themeOk = k => THEMES[k] && (!THEMES[k].plus || isPlus());
const ACCENTS = [
  { c: '#5EEAD4', ink: '#0F766E', on: '#062A24', n: 'Bleu-vert' }, { c: '#60A5FA', ink: '#1D4ED8', on: '#0B1B3A', n: 'Bleu' },
  { c: '#A78BFA', ink: '#6D28D9', on: '#1E1240', n: 'Violet' }, { c: '#FBBF24', ink: '#B45309', on: '#2A1D06', n: 'Ambre' },
  { c: '#FB7185', ink: '#BE123C', on: '#3A0A14', n: 'Corail' }
];
const PALETTE = ['#60A5FA', '#F472B6', '#FBBF24', '#A78BFA', '#34D399', '#FB923C', '#F87171', '#22D3EE', '#A3E635', '#E879F9', '#94A3B8', '#2DD4BF'];
// Vacances scolaires 2026-2027 (calendrier officiel, éducation nationale). Fin = dernier jour de vacances.
const HOL = {
  all: [['2026-10-17', '2026-11-01', 'Toussaint'], ['2026-12-19', '2027-01-03', 'Noël'], ['2027-07-03', '2027-08-31', 'Été']],
  A: [['2027-02-13', '2027-02-28', 'Hiver'], ['2027-04-10', '2027-04-25', 'Printemps']],
  B: [['2027-02-20', '2027-03-07', 'Hiver'], ['2027-04-17', '2027-05-02', 'Printemps']],
  C: [['2027-02-06', '2027-02-21', 'Hiver'], ['2027-04-03', '2027-04-18', 'Printemps']]
};
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
const ferCache = {};
function feries(y) {
  if (ferCache[y]) return ferCache[y];
  const p = easter(y), o = {};
  [['01-01', "Jour de l'an"], ['05-01', 'Fête du travail'], ['05-08', 'Victoire 1945'], ['07-14', 'Fête nationale'], ['08-15', 'Assomption'], ['11-01', 'Toussaint'], ['11-11', 'Armistice'], ['12-25', 'Noël']].forEach(([d, n]) => o[y + '-' + d] = n);
  o[key(addDays(p, 1))] = 'Lundi de Pâques'; o[key(addDays(p, 39))] = 'Ascension'; o[key(addDays(p, 50))] = 'Lundi de Pentecôte';
  return ferCache[y] = o;
}

// ---------------------------------------------------------------- état
const REAL = 'tempo-v1', DEMO_KEY = 'tempo-demo';
let DEMO = localStorage.getItem('tempo-mode') === 'demo', STORE = DEMO ? DEMO_KEY : REAL;
const mk = o => Object.assign({ id: uid(), title: '', cat: 'perso', date: TODAY(), start: 600, dur: 30, est: 30, type: 'ponctuelle', movable: true, importance: 2, energy: 'moyenne', seq: '0/0', status: 'prevue', real: 0, subs: [], lieu: '', geo: null, trajet: 0, reminders: [], rec: null, skip: [], doneAt: null }, o);
function blank() {
  return {
    v: 1, updatedAt: 0, theme: 'sombre', accent: 0, zone: 'A', lang: /^fr\b/i.test(navigator.language || 'fr') ? 'fr' : 'en', onboarded: false,
    cats: [{ id: 'pro', name: 'Pro', color: '#60A5FA', show: true }, { id: 'perso', name: 'Perso', color: '#F472B6', show: true }, { id: 'sport', name: 'Sport', color: '#FBBF24', show: true }],
    tasks: [], events: [], history: {}, habits: [], goals: [], inbox: [], sent: [], shares: [], dismissed: [], notified: {}, book: [], memo: {},
    a11y: { size: 100, cb: false }, rhythm: { wake: 420, bed: 1380 }, notif: { def: 15, birthdays: 3, types: {} }, dayOv: {},
    filters: { hol: true, fer: true, anniv: true, conge: true },
    sync: { google: false, outlook: false, apple: false }, mailp: { at: null, weekly: false }, home: null, geoOn: false, bilanSeen: null, bilanParty: null,
    run: null, sel: null, day: TODAY(), weekOff: 0, month: null, year: null, statsRange: 30
  };
}
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(STORE)) || {}); } catch (e) { S = blank(); }
if (S.lang === 'en') { Object.entries(EN_DATES).forEach(([k, v]) => ({ JOURS, JOURSL, MOIS, MC })[k].splice(0, 12, ...v)); installI18n(); }
let saveT = null;
function save(local) {
  S.updatedAt = Date.now();
  try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast('Stockage local plein : exporte tes données depuis Réglages.'); }
  if (!local && !DEMO) { clearTimeout(saveT); saveT = setTimeout(pushState, 1500); }
}
const WAKE = () => S.rhythm.wake, BED = () => S.rhythm.bed;
const ovOf = k => (S.dayOv || {})[k] || null, WAKEk = k => ovOf(k)?.wake ?? WAKE(), BEDk = k => ovOf(k)?.bed ?? BED();

// ---------------------------------------------------------------- thème
function applyTheme() {
  const tk = themeOk(S.theme) ? S.theme : 'sombre', th = THEMES[tk], a = ACCENTS[S.accent] || ACCENTS[0], r = document.documentElement.style;
  document.documentElement.dataset.th = tk;
  let acc = a.c, ink = th.dark ? a.c : a.ink, on = a.on;
  if (th.acc) { acc = th.acc.c; ink = th.acc.ink; on = th.acc.on; }
  if (th.warm && S.accent <= 2) { acc = '#C2410C'; ink = '#9A3412'; on = '#FFFFFF'; }
  Object.entries({ bg: th.bg, surf: th.surf, surf2: th.surf2, side: th.side, field: th.field, line: th.line, line2: th.line2, ink: th.ink, ink2: th.ink2, mute: th.mute, faint: th.faint, meal: th.meal, acc, accInk: ink, onAcc: on }).forEach(([k, v]) => r.setProperty('--' + k, v));
  r.setProperty('--accSoft', `color-mix(in srgb, ${acc} ${th.dark ? 14 : 16}%, ${th.surf2})`);
  r.setProperty('--shadow', th.dark ? '0 18px 40px rgba(0,0,0,.45)' : '0 12px 32px rgba(30,30,60,.14)');
  r.colorScheme = th.dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = th.bg.startsWith('#') ? th.bg : '#0D1015';
  document.body.style.zoom = S.a11y.size / 100;
  document.body.classList.toggle('cb', S.a11y.cb);
  document.documentElement.lang = S.lang;
  const label = `<span style="width:14px;height:14px;border-radius:7px;flex:none;background:${th.sw};box-shadow:inset 0 0 0 1.5px var(--line2)"></span>${esc(th.n)}${CHEV}`;
  ['#themeD', '#themeM'].forEach(s => { const b = $(s); if (b) b.innerHTML = label; });
}
const catOf = id => S.cats.find(c => c.id === id) || { id: '?', name: 'Sans catégorie', color: '#94A3B8', show: true };
const catIdx = id => (S.cats.findIndex(c => c.id === id) % 3) + 1;
const blkStyle = t => { const c = catOf(t.cat).color, th = THEMES[S.theme]; return `background-color:color-mix(in srgb, ${c} ${th.dark ? 20 : 22}%, var(--surf));border-color:${t.status === 'encours' ? c : 'transparent'}`; };

// ---------------------------------------------------------------- moteur
const MEALS_DEF = [[450, 30, 'Petit-déjeuner'], [750, 60, 'Déjeuner'], [1170, 60, 'Dîner']];
const mealsCfg = k => { const o = k && S.dayOv && S.dayOv[k]; if (o && o.meals && o.meals.length === 3) return o.meals; return S.rhythm.meals && S.rhythm.meals.length === 3 ? S.rhythm.meals : MEALS_DEF.map(([s, d]) => ({ s, d })); };
const MEALS = k => mealsCfg(k).map((m, i) => [m.s, m.d, MEALS_DEF[i][2]]).filter(m => m[1] > 0);
const ENERGY = h => { if (h < 8) return 0.45; if (h < 11.5) return 1; if (h < 12.5) return 0.75; if (h < 14.5) return 0.3; if (h < 16) return 0.6; if (h < 18.5) return 0.75; if (h < 21) return 0.5; return 0.3; };
const energyAt = m => ENERGY(m / 60);
const energySmooth = m => (energyAt(m - 45) + 2 * energyAt(m) + energyAt(m + 45)) / 4;
const family = s => s.trim().toLowerCase().replace(/\s+/g, ' ');

// Récurrence : on teste une date donnée contre la règle, sans jamais générer de liste.
// Aucune boucle n'est possible, même pour une série « sans fin ».
function recMatches(t, k) {
  const r = t.rec; if (!r || k < t.date || (r.until && k > r.until) || (t.skip || []).includes(k)) return false;
  const n = diffDays(t.date, k), every = Math.max(1, r.every || 1), d = parseKey(k);
  if (r.freq === 'daily') return n % every === 0;
  if (r.freq === 'weekly') { const days = r.days && r.days.length ? r.days : [parseKey(t.date).getDay()]; if (!days.includes(d.getDay())) return false; const mon = x => addDays(x, -((x.getDay() + 6) % 7)); return Math.round((mon(d) - mon(parseKey(t.date))) / 604800000) % every === 0; }
  if (r.freq === 'yearly') { const s = parseKey(t.date); if (d.getDate() !== s.getDate() || d.getMonth() !== s.getMonth()) return false; return (d.getFullYear() - s.getFullYear()) % every === 0; }
  if (r.freq === 'monthly') { const s = parseKey(t.date); if (d.getDate() !== s.getDate()) return false; return ((d.getFullYear() - s.getFullYear()) * 12 + d.getMonth() - s.getMonth()) % every === 0; }
  return false;
}
const recLabel = r => { if (!r) return ''; const e = r.every > 1 ? r.every + ' ' : ''; let s = r.freq === 'daily' ? (e ? `tous les ${e}jours` : 'tous les jours') : r.freq === 'weekly' ? (e ? `toutes les ${e}semaines` : 'chaque semaine') + (r.days && r.days.length ? ' · ' + r.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(x => JOURS[x]).join(' ') : '') : r.freq === 'yearly' ? (e ? `tous les ${e}ans` : 'chaque année') : (e ? `tous les ${e}mois` : 'chaque mois'); return s + (r.until ? ` · jusqu’au ${parseKey(r.until).getDate()} ${MC[parseKey(r.until).getMonth()]}` : ' · sans fin'); };
function dayTasks(k) {
  const out = [];
  for (const t of S.tasks) {
    if (t.rec) { if (recMatches(t, k)) out.push(Object.assign({}, t, { id: t.id + '@' + k, master: t.id, date: k, status: 'prevue', real: 0, subs: t.subs.map(s => ({ ...s, done: false, real: 0 })), occ: true })); }
    else if (t.endDate && t.endDate > t.date) { if (k >= t.date && k <= t.endDate) out.push(segOf(t, k)); }
    else if (t.date === k) out.push(t);
  }
  return out.sort((a, b) => a.start - b.start);
}
// Tâche sur plusieurs jours : une portion par jour (premier jour, jours entiers, dernier jour).
function segOf(t, k) {
  const first = k === t.date, last = k === t.endDate, ds = d => JOURS[parseKey(d).getDay()];
  const from = `depuis ${ds(t.date)} ${hm(t.start)}`, to = `jusqu’à ${ds(t.endDate)} ${hm(t.end)}`;
  if (first) return Object.assign({}, t, { dur: Math.max(15, 1440 - t.start), seg: 'first', segTxt: to });
  if (last && t.end > WAKEk(k)) return Object.assign({}, t, { date: k, start: WAKEk(k), dur: t.end - WAKEk(k), seg: 'last', segTxt: from + ', fin ' + hm(t.end) });
  return Object.assign({}, t, { date: k, allDay: true, seg: last ? 'last' : 'mid', segTxt: last ? 'fin à ' + hm(t.end) : from + ' · ' + to });
}
const timed = k => dayTasks(k).filter(t => !t.allDay), allDayOn = k => dayTasks(k).filter(t => t.allDay);
function findTask(id) {
  if (!id) return null;
  if (id.includes('@')) { const [m, k] = id.split('@'); const t = S.tasks.find(x => x.id === m); return t && recMatches(t, k) ? dayTasks(k).find(x => x.id === id) : S.tasks.find(x => x.parent === m && x.date === k) || null; }
  return S.tasks.find(x => x.id === id) || null;
}
// Une occurrence modifiée devient une tâche à part, la série est sautée ce jour-là.
function mut(id) {
  if (!id || !id.includes('@')) return S.tasks.find(x => x.id === id);
  const [m, k] = id.split('@'), master = S.tasks.find(x => x.id === m);
  if (!master) return null;
  const ex = S.tasks.find(x => x.parent === m && x.date === k); if (ex) return ex;
  const o = mk({ ...master, id: uid(), date: k, rec: null, skip: [], parent: m, subs: master.subs.map(s => ({ ...s, id: uid(), done: false, real: 0 })), status: 'prevue', real: 0 });
  master.skip = [...(master.skip || []), k];
  S.tasks.push(o);
  if (S.sel === id) S.sel = o.id;
  if (S.run && S.run.id === id) S.run.id = o.id;
  return o;
}
function proposed(title, base) {
  const h = S.history[family(title)]; if (!h || !h.length) return null;
  let r = h[0]; h.forEach(x => r = 0.3 * x + 0.7 * r);
  const w = h.length / (h.length + 3);
  return { v: Math.max(5, Math.round((w * r + (1 - w) * (base || r)) / 5) * 5), n: h.length };
}
const subW = s => s.d || 10, progress = t => t.subs.length ? t.subs.filter(s => s.done).reduce((a, s) => a + subW(s), 0) / t.subs.reduce((a, s) => a + subW(s), 0) : (t.status === 'faite' ? 1 : 0);
function busy(k, ignore) {
  const b = MEALS(k).map(([s, d, n]) => [s, s + d, true, n]); if (WAKEk(k) > WAKE()) b.push([WAKE(), WAKEk(k), true, 'Sommeil']); if (BEDk(k) < BED()) b.push([BEDk(k), BED(), true, 'Sommeil']);
  dayTasks(k).forEach(t => { if (t.id === ignore || t.master === ignore) return; if (t.allDay && t.seg === 'last') return; if (t.allDay) b.push([WAKE(), BED(), true, t.title]); else b.push([t.start - (t.trajet || 0), t.start + t.dur, !t.movable, t.title]); });
  // Tâche commune : les créneaux pris des participants comptent aussi.
  if (M && M.kind === 'task' && M.with && M.with.length && PEO) M.with.forEach(id => { const p = PEO.people.find(x => x.id === id); if (p) peerIv(p, k).forEach(x => b.push(x.all ? [WAKE(), BED(), true, p.name] : [x.s, x.e, true, p.name])); });
  return b;
}
const load = k => timed(k).reduce((a, t) => a + t.dur + (t.trajet || 0), 0) / Math.max(60, BED() - WAKE() - 150);
const conflict = (k, s, d, ignore) => busy(k, ignore).find(([x, y]) => s < y && s + d > x);
const onLeave = k => S.events.some(e => e.type === 'conge' && k >= e.date && k <= (e.end || e.date));
function suggest(d, energy, ignore, maxDays, importance) {
  const out = [], base = new Date(), nm = nowMin(), imp = importance || 2;
  for (let o = 0; o < (maxDays || 7); o++) {
    const k = key(addDays(base, o)); if (onLeave(k)) continue;
    const b = busy(k, ignore), l = load(k);
    for (let s = Math.max(480, Math.ceil(WAKEk(k) / 15) * 15); s + d <= BEDk(k) - 30; s += 15) {
      if (o === 0 && s < nm + 10) continue;
      if (b.some(([x, y]) => s < y + 10 && s + d + 10 > x)) continue;
      let e = 0, n = 0; for (let m = s; m < s + d; m += 15) { e += energyAt(m); n++; } e /= n;
      const em = energy === 'haute' ? e : energy === 'basse' ? 1 - Math.abs(e - 0.35) : 1 - Math.abs(e - 0.65);
      const adj = b.some(([x, y]) => Math.abs(y + 10 - s) < 1 || Math.abs(s + d + 10 - x) < 1) ? 1 : 0.4;
      const soon = 1 - o / (maxDays || 7);
      out.push({ k, s, em, o, l, sc: 0.35 * em + 0.25 * soon * (imp / 2) + 0.15 * adj + 0.15 * Math.max(0, 1 - l) + 0.10 * (s < 720 ? 0.8 : 0.5) });
    }
  }
  out.sort((a, b) => b.sc - a.sc);
  const pick = [];
  for (const c of out) { if (pick.every(p => p.k !== c.k || Math.abs(p.s - c.s) >= 150)) pick.push(c); if (pick.length === 3) break; }
  return pick.map(c => ({ ...c, why: c.em > 0.85 ? (energy === 'haute' ? 'ton énergie est haute à ce moment' : 'bon accord avec ton énergie') : c.o === 0 ? 'libre aujourd’hui, sans rien décaler' : c.l < 0.4 ? 'journée légère, peu de charge' : 'créneau libre, énergie correcte' }));
}
const dayLabel = k => { const d = parseKey(k); if (k === TODAY()) return 'Aujourd’hui'; if (k === key(addDays(new Date(), 1))) return 'Demain'; return cap(JOURS[d.getDay()]) + ' ' + d.getDate() + ' ' + MC[d.getMonth()]; };
function replan(t, over) {
  if (over <= 0) return 0;
  let moved = 0, cursor = t.start + t.dur + over;
  timed(t.date).filter(x => x.id !== t.id && x.start >= t.start && x.status === 'prevue').forEach(x => {
    if (!x.movable) { cursor = Math.max(cursor, x.start + x.dur); return; }
    if (x.start < cursor) { const m = mut(x.id); m.start = Math.ceil(cursor / 5) * 5; moved++; cursor = m.start + m.dur; }
  });
  return moved;
}
function holidayOn(k) { const r = [...HOL.all, ...(HOL[S.zone] || [])].find(([a, b]) => k >= a && k <= b); return r ? { t: r[2], a: r[0], b: r[1] } : null; }
const EVC = { anniv: '#F472B6', conge: '#A78BFA', fete: '#FB923C', periode: '#22D3EE', fer: '#FB923C', hol: '#34D399', vdi: '#7C4DDB' };
// VDI (veille diagnostic immobilier) : dates d'entrée en vigueur lues via /api/vdi, gardées sur l'appareil pour le hors ligne.
let VDI = (() => { try { return JSON.parse(localStorage.getItem('tempo-vdi') || 'null') || { on: false, items: [] }; } catch (e) { return { on: false, items: [] }; } })();
const vdiOn = () => VDI.on && S.filters.vdi !== false;
const vdiBy = id => (VDI.items || []).find(x => x.id === id);
async function loadVdi() {
  if (!API.ok || !S.user || DEMO) return;
  try { const d = await api('/vdi'); if (!d.on) { VDI = { on: false, items: [] }; } else if (!d.error) { VDI = { on: true, url: d.url || '', items: d.items || [], maj: d.maj || '' }; } try { localStorage.setItem('tempo-vdi', JSON.stringify(VDI)); } catch (e) { } render(); } catch (e) { }
}
const vdiDay = k => (VDI.items || []).filter(v => v.date === k);
function vdiOpen(k) { if (vdiDay(k).length) { M = { kind: 'vdi', k, opened: false }; renderModal(); } }
function vdiModal() {
  const d = parseKey(M.k), vs = vdiDay(M.k);
  return `<div class="modal" role="dialog" aria-label="Échéances VDI"><div class="top"><h2 style="margin:0">${vdiBadge}${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
  <p class="muted small" style="margin:0">${vs.length > 1 ? vs.length + ' textes entrent en vigueur à cette date.' : 'Un texte entre en vigueur à cette date.'}</p>
  ${vs.map(v => `<section class="card col" style="gap:6px;border-color:color-mix(in srgb, ${EVC.vdi} 45%, var(--line))"><b>${esc(v.title)}</b><span class="muted small">${esc(v.label || '')}${(v.themes || []).length ? ' · ' + esc(v.themes.join(', ')) : ''}</span>${v.phrase ? `<p class="ink2" style="margin:0">${esc(v.phrase)}</p>` : ''}<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn pri sm" href="${esc(v.lien)}">Ouvrir la fiche dans VDI</a>${v.source ? `<a class="btn sm" href="${esc(v.source)}" target="_blank" rel="noopener">Texte officiel</a>` : ''}</div></section>`).join('')}</div>`;
}
function eventsOn(k) {
  const md = k.slice(5), out = [];
  if (S.filters.fer) { const f = feries(+k.slice(0, 4))[k]; if (f) out.push({ t: f + ' · férié', c: EVC.fer, kind: 'fer' }); }
  for (const e of S.events) {
    const hit = e.yearly ? e.date.slice(5) === md : (k >= e.date && k <= (e.end || e.date)); if (!hit) continue;
    if (e.type === 'anniv' && !S.filters.anniv) continue; if (e.type === 'conge' && !S.filters.conge) continue; if (e.type === 'fete' && !S.filters.fer) continue;
    out.push({ t: e.title, c: EVC[e.type] || EVC.periode, kind: e.type, long: !e.yearly && e.end && e.end !== e.date, e });
  }
  if (vdiOn()) { const vs = vdiDay(k); if (vs.length) out.push({ t: vs.length === 1 ? 'VDI · ' + vs[0].title : `VDI · ${vs.length} échéances`, c: EVC.vdi, kind: 'vdi', k, n: vs.length }); }
  return out;
}
// Périodes longues (vacances, congés, périodes) : affichées en fines lignes.
function longItems(k) {
  const out = [], h = S.filters.hol && holidayOn(k);
  if (h) out.push({ t: 'Vacances de ' + h.t + ' · zone ' + S.zone, c: EVC.hol, d: `${parseKey(h.a).getDate()} ${MC[parseKey(h.a).getMonth()]} → ${parseKey(h.b).getDate()} ${MC[parseKey(h.b).getMonth()]}` });
  eventsOn(k).filter(e => e.long).forEach(e => out.push({ t: e.t, c: e.c, d: `${parseKey(e.e.date).getDate()} ${MC[parseKey(e.e.date).getMonth()]} → ${parseKey(e.e.end).getDate()} ${MC[parseKey(e.e.end).getMonth()]}` }));
  return out;
}
const dayEvents = k => eventsOn(k).filter(e => !e.long);

// ---------------------------------------------------------------- minuteur
const seqOf = t => { const [w, p, n, lp] = (t.seq || '0/0').split('/').map(Number); return w ? { w, p: p || 0, n: n || 0, lp: lp || p || 0 } : null; };
// Découpe une séquence (Pomodoro ou personnalisée) en blocs travail / pause sur la durée de la tâche
function seqSegs(sq, total) { const out = []; let t = 0, i = 0; while (t < total && out.length < 400) { const w = Math.min(sq.w, total - t); out.push({ k: 'w', d: w, i }); t += w; if (t >= total) break; const lp = sq.n && (i + 1) % sq.n === 0, p = Math.min(lp ? sq.lp : sq.p, total - t); if (p > 0) { out.push({ k: lp ? 'L' : 'p', d: p, i }); t += p; } i++; } return out; }
function seqAt(sq, total, e) { const segs = seqSegs(sq, total); let t = 0; for (let j = 0; j < segs.length; j++) { const g = segs[j]; if (e < t + g.d) return { g, j, left: t + g.d - e, frac: (e - t) / g.d, segs }; t += g.d; } return { g: null, j: segs.length, left: 0, frac: 1, segs }; }
const seqLabel = sq => sq ? `${sq.w} min de travail, ${sq.p} min de pause${sq.n ? `, longue pause de ${sq.lp} min tous les ${sq.n} blocs` : ''}` : 'Sans séquence';
const SEQ_PRESETS = ['0/0', '25/5/4/15', '30/5', '50/10', '90/20'];
const seqOpts = cur => { const L = [...SEQ_PRESETS, ...(S.mySeqs || [])]; if (cur && !L.includes(cur) && cur !== 'custom') L.push(cur); return [...L.map(v => ({ v, label: v === '0/0' ? 'Sans séquence' : v === '25/5/4/15' ? 'Pomodoro classique · 25 min, pause 5, longue pause 15' : seqLabel(seqOf({ seq: v })) })), { sep: true }, { v: 'custom', label: 'Personnalisée…' }]; };
function elapsed() { const r = S.run; if (!r) return 0; return r.acc + (r.paused ? 0 : (Date.now() - r.since)); }
// Position dans la séquence : le temps réel plus les blocs passés volontairement (« prendre ma pause » plus tôt). Le temps réel, lui, reste juste.
const seqE = () => (elapsed() + ((S.run && S.run.off) || 0)) / 60000;
function startTask(id) {
  if (S.run && S.run.id !== id) finishTask(S.run.id, true);
  const t = mut(id); if (!t) return;
  t.status = 'encours'; S.run = { id: t.id, acc: 0, since: Date.now(), paused: false }; S.sel = t.id; save(); render();
}
function pauseTask() { const r = S.run; if (!r) return; if (r.paused) { r.since = Date.now(); r.paused = false; } else { r.acc += Date.now() - r.since; r.paused = true; } save(); render(); }
function finishTask(id, silent) {
  const t = mut(id); if (!t) return;
  const ran = S.run && S.run.id === t.id;
  const real = ran ? Math.max(1, Math.round(elapsed() / 60000)) : t.dur;
  t.real = real; t.status = 'faite'; t.doneAt = Date.now(); t.subs.forEach(s => s.done = true);
  if (ran) S.run = null;
  const f = family(t.title), before = proposed(t.title, t.est), h = S.history[f] || [];
  const med = h.length ? [...h].sort((a, b) => a - b)[Math.floor(h.length / 2)] : real, outlier = h.length >= 3 && (real < med / 3 || real > med * 3);
  if (ran && !outlier) S.history[f] = [...h, real].slice(-30);
  const after = proposed(t.title, t.est), moved = ran ? replan(t, real - t.dur) : 0;
  save(); render();
  if (!silent) toast(`Terminé${ran ? ' en ' + dur(real) : ''}${outlier ? ' · mesure trop éloignée de tes habitudes, non retenue' : ''}${before && after && before.v !== after.v ? ` · prochaine estimation ${dur(before.v)} → ${dur(after.v)}` : ''}${moved ? ` · ${moved} tâche(s) décalée(s), les non déplaçables n’ont pas bougé` : ''}`);
}

// ---------------------------------------------------------------- composants : listes et calendrier sur mesure
const SEL = {};
let POP = null;
const optInner = o => `${o.sw ? `<span class="dot" style="background:${o.sw};width:12px;height:12px;border-radius:4px"></span>` : ''}${o.dot ? `<span style="width:14px;height:14px;border-radius:7px;flex:none;background:${o.dot};box-shadow:inset 0 0 0 1.5px var(--line2)"></span>` : ''}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.label)}</span>`;
function sel(id, value, options, onChange, attrs, wheel) {
  SEL[id] = { value, options, onChange, wheel };
  const o = options.find(x => String(x.v) === String(value)) || { label: 'Choisir…' };
  return `<button type="button" class="field" data-sel="${id}" aria-haspopup="listbox" aria-expanded="false" ${attrs || ''}>${optInner(o)}${CHEV}</button>`;
}
function datef(id, value, onChange, attrs) {
  SEL[id] = { value, onChange, date: true };
  const d = value ? parseKey(value) : null;
  return `<button type="button" class="field" data-date="${id}" aria-haspopup="dialog" aria-expanded="false" ${attrs || ''}>${CALI}<span>${d ? cap(JOURSL[d.getDay()]) + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') : 'Choisir une date'}</span>${CHEV}</button>`;
}
function closePop() { if (!POP) return; POP.anchor.setAttribute('aria-expanded', 'false'); const a = POP.anchor; $('#poplayer').innerHTML = ''; POP = null; if (document.body.contains(a)) a.focus({ preventScroll: true }); }
const MOBILE = () => innerWidth <= 820;
// Style « projecteur » sur mobile : le champ reste net, le reste est flouté.
function spotlight(anchor) {
  const r = anchor.getBoundingClientRect(), c = anchor.cloneNode(true);
  c.removeAttribute('data-sel'); c.removeAttribute('data-date'); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
  c.classList.add('spotfield'); c.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  return '<div class="popbg"></div>' + c.outerHTML;
}
function placeSpot(el, anchor) {
  const r = anchor.getBoundingClientRect(), w = Math.min(innerWidth - 16, Math.max(r.width, 260)), left = clamp(r.left, 8, innerWidth - w - 8);
  const below = innerHeight - r.bottom - 16, above = r.top - 16, down = below >= 240 || below >= above;
  el.style.left = left + 'px'; el.style.width = w + 'px'; el.style.maxHeight = Math.max(160, Math.min(440, down ? below : above)) + 'px';
  if (down) el.style.top = (r.bottom + 8) + 'px'; else { el.style.top = 'auto'; el.style.bottom = (innerHeight - r.top + 8) + 'px'; }
}
// Roue pour les heures (mobile)
function openWheel(anchor, id, s) {
  const opts = s.options.filter(o => !o.sep), cur = Math.max(0, opts.findIndex(o => String(o.v) === String(s.value)));
  const tag = o => o.meta ? (o.meta.startsWith('pris') ? `<span class="wtag busy">${esc(o.meta.slice(0, 22))}</span>` : `<span class="wtag">${esc(o.meta.split(' · ')[0])}</span>`) : '';
  const isDur = s.wheel === 'dur', nm = nowMin(), nowI = isDur ? -1 : opts.findIndex(o => +o.v >= nm), freeI = isDur ? -1 : opts.findIndex((o, i) => i >= Math.max(0, nowI) && o.meta && !o.meta.startsWith('pris'));
  $('#poplayer').innerHTML = `<div class="popbg"></div><div class="pop wheelbox" role="dialog" aria-label="${isDur ? 'Choisir une durée' : 'Choisir une heure'}"><div class="whd"><button type="button" data-wcancel>Annuler</button><b>${isDur ? 'Choisir la durée' : 'Choisir l’heure'}</b><button type="button" class="ok" data-wok>OK</button></div>
    <div class="wheel"><div class="wband" aria-hidden="true"></div><div class="wlist" role="listbox" tabindex="0" aria-label="${isDur ? 'Durées' : 'Heures'}">${opts.map((o, i) => `<button type="button" class="wi" role="option" data-wi="${i}" aria-selected="${i === cur}"><span>${esc(o.label)}</span>${tag(o)}</button>`).join('')}</div></div>
    <div class="chipline" style="justify-content:center;margin-top:10px">${isDur ? [15, 30, 45, 60, 90, 120].map(v => { const i = opts.findIndex(o => +o.v === v); return i < 0 ? '' : `<button type="button" class="tag wq" data-wgo="${i}">${dur(v)}</button>`; }).join('') : ''}${nowI >= 0 ? `<button type="button" class="tag wq" data-wgo="${nowI}">Maintenant</button>` : ''}${freeI >= 0 ? `<button type="button" class="tag wq" data-wgo="${freeI}">Prochain créneau libre</button>` : ''}</div></div>`;
  const el = $('#poplayer .pop'), L = el.querySelector('.wlist'); POP = { el, anchor, id, kind: 'wheel', opts, i: cur };
  anchor.setAttribute('aria-expanded', 'true');
  const IH = 44, upd = () => { const i = clamp(Math.round(L.scrollTop / IH), 0, opts.length - 1); POP.i = i; L.querySelectorAll('.wi').forEach((b, j) => { b.classList.toggle('c', j === i); b.classList.toggle('n', Math.abs(j - i) === 1); b.setAttribute('aria-selected', j === i); }); };
  L.scrollTop = cur * IH; upd(); let raf; L.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); });
  L.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); L.scrollTo({ top: (POP.i + (e.key === 'ArrowDown' ? 1 : -1)) * IH, behavior: 'smooth' }); } else if (e.key === 'Enter') { e.preventDefault(); wheelOk(); } });
  L.focus({ preventScroll: true });
}
function wheelOk() { const s = SEL[POP.id], o = POP.opts[POP.i]; closePop(); if (o) s.onChange(o.v, o); }
function placePop(el, anchor) {
  if (MOBILE()) { if (el.classList.contains('spot')) placeSpot(el, anchor); else el.classList.add('sheet'); return; }
  const r = anchor.getBoundingClientRect(), z = S.a11y.size / 100, w = Math.max(r.width * z, el.offsetWidth);
  let left = r.left * z, top = r.bottom * z + 6;
  if (left + w > innerWidth - 8) left = Math.max(8, innerWidth - w - 8);
  if (top + el.offsetHeight > innerHeight - 8 && r.top * z - el.offsetHeight - 6 > 8) top = r.top * z - el.offsetHeight - 6;
  el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.minWidth = r.width * z + 'px';
}
function openSelect(anchor) {
  const id = anchor.dataset.sel, s = SEL[id]; if (!s) return;
  closePop();
  const html = s.options.map((o, i) => o.sep ? '<div class="popsep"></div>' : `<button type="button" class="opt" role="option" data-i="${i}" aria-selected="${String(o.v) === String(s.value)}" ${o.disabled ? 'aria-disabled="true"' : ''}>${optInner(o)}${o.meta ? `<span class="meta">${esc(o.meta)}</span>` : ''}${String(o.v) === String(s.value) ? CHECK : ''}</button>`).join('');
  const isTime = s.options.length > 6 && s.options.every(o => o.sep || /^\d\d:\d\d$/.test(o.label));
  if (isTime || s.wheel) return openWheel(anchor, id, s);
  const search = s.options.length > 7 && !isTime ? `<label class="popsearch"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Rechercher…" aria-label="Rechercher dans la liste" autocomplete="off"></label>` : '';
  $('#poplayer').innerHTML = (MOBILE() ? spotlight(anchor) : '') + `<div class="pop${MOBILE() ? ' spot' : ''}" role="listbox" tabindex="-1">${search}${html}</div>`;
  const el = $('#poplayer .pop'); POP = { el, anchor, id, kind: 'sel' };
  anchor.setAttribute('aria-expanded', 'true');
  placePop(el, anchor);
  (el.querySelector('[aria-selected=true]') || el.querySelector('.opt:not([aria-disabled])'))?.focus({ preventScroll: true });
  el.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
}
let calView = null;
function openDate(anchor, keepMonth) {
  const id = anchor.dataset.date, s = SEL[id]; if (!s) return;
  if (!keepMonth) { const d = s.value ? parseKey(s.value) : new Date(); calView = [d.getFullYear(), d.getMonth()]; }
  if (POP && !keepMonth) closePop();
  const [y, m] = calView, first = new Date(y, m, 1), st = addDays(first, -((first.getDay() + 6) % 7));
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = addDays(st, i), k = key(d); if (i >= 35 && d.getMonth() !== m) break;
    const n = Math.min(3, Math.round(load(k) * 4)), cls = ['cald', d.getMonth() !== m ? 'out' : '', holidayOn(k) ? 'hol' : '', feries(d.getFullYear())[k] ? 'fer' : '', k === TODAY() ? 'today' : '', k === s.value ? 'sel' : ''].join(' ');
    cells += `<button type="button" class="${cls}" data-k="${k}" aria-label="${d.getDate()} ${MOIS[d.getMonth()]}${feries(d.getFullYear())[k] ? ', férié' : ''}"><span>${d.getDate()}</span><i>${'<b></b>'.repeat(n)}</i></button>`;
  }
  const t = new Date(), nextMon = addDays(t, ((8 - t.getDay()) % 7) || 7);
  const html = `<div class="pop cal" role="dialog" aria-label="Choisir une date"><div class="top" style="margin-bottom:10px"><b class="num" style="font-size:15px">${cap(MOIS[m])} ${y}</b><span class="ml" style="display:flex;gap:6px"><button type="button" class="ibtn" data-cal="-1" aria-label="Mois précédent">‹</button><button type="button" class="ibtn" data-cal="1" aria-label="Mois suivant">›</button></span></div>
    <div class="calg small muted" style="margin-bottom:4px">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span style="text-align:center">${x}</span>`).join('')}</div><div class="calg">${cells}</div>
    <div class="chipline" style="margin-top:12px">${[['Aujourd’hui', key(t)], ['Demain', key(addDays(t, 1))], ['Lundi prochain', key(nextMon)]].map(([l, k]) => `<button type="button" class="tag" style="padding:5px 10px;border:1px solid var(--line2);background:none" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="row small muted" style="gap:12px;margin-top:10px"><span><span class="dot" style="background:color-mix(in srgb,#34D399 25%,transparent);box-shadow:inset 0 0 0 1px #34D399"></span> vacances</span><span style="color:#FB923C">férié</span><span>• charge du jour</span></div></div>`;
  $('#poplayer').innerHTML = (MOBILE() ? '<div class="popbg"></div>' : '') + html;
  const el = $('#poplayer .pop'); POP = { el, anchor, id, kind: 'date' };
  anchor.setAttribute('aria-expanded', 'true');
  placePop(el, anchor);
  if (!keepMonth) (el.querySelector('.cald.sel') || el.querySelector('.cald.today') || el.querySelector('.cald'))?.focus({ preventScroll: true });
}
function popClick(e) {
  if (!POP) return false;
  if (!POP.el.contains(e.target)) { if (!POP.anchor.contains(e.target)) { closePop(); } return false; }
  const s = SEL[POP.id];
  if (POP.kind === 'wheel') { const L = POP.el.querySelector('.wlist'), wi = e.target.closest('[data-wi],[data-wgo]'); if (wi) { L.scrollTo({ top: +(wi.dataset.wi ?? wi.dataset.wgo) * 44, behavior: 'smooth' }); return true; } if (e.target.closest('[data-wok]')) { wheelOk(); return true; } if (e.target.closest('[data-wcancel]')) { closePop(); return true; } return true; }
  if (POP.kind === 'sel') { const b = e.target.closest('.opt'); if (!b || b.getAttribute('aria-disabled')) return true; const o = s.options[+b.dataset.i]; closePop(); s.onChange(o.v, o); return true; }
  const nav = e.target.closest('[data-cal]'); if (nav) { const d = new Date(calView[0], calView[1] + +nav.dataset.cal, 1); calView = [d.getFullYear(), d.getMonth()]; openDate(POP.anchor, true); return true; }
  const day = e.target.closest('[data-k]'); if (day) { closePop(); s.onChange(day.dataset.k); return true; }
  return true;
}
function popKey(e) {
  if (!POP) return false;
  if (e.key === 'Escape') { closePop(); return true; }
  if (POP.kind === 'wheel') return false;
  if (e.target.matches && e.target.matches('.popsearch input') && e.key === 'ArrowDown') { e.preventDefault(); POP.el.querySelector('.opt:not([hidden]):not([aria-disabled])')?.focus(); return true; }
  const items = [...POP.el.querySelectorAll(POP.kind === 'sel' ? '.opt:not([aria-disabled]):not([hidden])' : '.cald')];
  const i = items.indexOf(document.activeElement);
  const mv = POP.kind === 'sel' ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
  if (mv[e.key] != null) { e.preventDefault(); items[clamp(i + mv[e.key], 0, items.length - 1)]?.focus(); return true; }
  if (e.key === 'Tab') { closePop(); return false; }
  return false;
}

let toastT;
function toast(s) { document.querySelectorAll('.toast').forEach(x => x.remove()); const L = document.createElement('div'); L.className = 'toast'; L.setAttribute('role', 'status'); L.textContent = s; document.body.appendChild(L); clearTimeout(toastT); toastT = setTimeout(() => L.remove(), 4800); }
function tipAt(e, html) { let t = $('.tip'); if (!html) { t?.remove(); return; } if (!t) { t = document.createElement('div'); t.className = 'tip'; document.body.appendChild(t); } t.innerHTML = html; t.style.left = Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 12) + 'px'; t.style.top = (e.clientY - t.offsetHeight - 10) + 'px'; }

// ---------------------------------------------------------------- composants : frise, to-do, minuteur
const pct = m => ((m - WAKE()) / (BED() - WAKE()) * 100).toFixed(2) + '%';
const wpct = (s, e) => ((e - s) / (BED() - WAKE()) * 100).toFixed(2) + '%';
// Énergie en fondu : dégradé continu, plus lumineux quand l'énergie est haute.
function energyGradient(dir, base, max, min) {
  const stops = [], span = BED() - WAKE();
  for (let i = 0; i <= 32; i++) { const m = WAKE() + span * i / 32, p = Math.round(min + (max - min) * energySmooth(m)); stops.push(`color-mix(in srgb, var(--acc) ${p}%, ${base}) ${(i / 32 * 100).toFixed(1)}%`); }
  return `linear-gradient(${dir},${stops.join(',')})`;
}
const adChip = t => `<button class="tag" data-act="open" data-id="${t.id}" title="Toute la journée" style="color:color-mix(in srgb, ${catOf(t.cat).color} 75%, var(--ink));background:color-mix(in srgb, ${catOf(t.cat).color} 14%, var(--surf));border:1px solid ${catOf(t.cat).color};cursor:pointer">${esc(t.title)} · journée</button>`;
const vdiBadge = '<b style="display:inline-block;margin-right:5px;padding:0 4px;border-radius:4px;font-size:10px;line-height:15px;color:#fff;background:linear-gradient(135deg,#6c3bd1,#0b8a73)">VDI</b>';
const chip = x => x.kind === 'vdi' ? `<button type="button" class="tag" data-act="vdi" data-k="${x.k}" title="${esc(x.t)}" style="cursor:pointer;font:inherit;font-size:11px;max-width:260px;overflow:hidden;text-overflow:ellipsis;border:1px dashed ${x.c};color:color-mix(in srgb, ${x.c} 75%, var(--ink));background:color-mix(in srgb, ${x.c} 14%, var(--surf))">${vdiBadge}${esc(x.t.replace(/^VDI · /, ''))}</button>` : `<span class="tag" style="color:color-mix(in srgb, ${x.c} 75%, var(--ink));background:color-mix(in srgb, ${x.c} 14%, var(--surf))">${esc(x.t)}</span>`;
const wazeUrl = t => { const g = t && t.geo; return g && isFinite(g[0]) && isFinite(g[1]) ? `https://www.waze.com/ul?ll=${(+g[0]).toFixed(6)},${(+g[1]).toFixed(6)}&navigate=yes` : 'https://www.waze.com/ul?q=' + encodeURIComponent(t.lieu || '') + '&navigate=yes'; };
const WAZE_ICON = '<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" stroke="#0B1A2A" stroke-width="2" d="M16 4C9.4 4 4 9 4 15.2c0 2.6 1 4.6 2.2 6-.2 1.6-1.2 2.6-2.4 3.1 1.9 1.1 4.6.9 6.4-.4 1.7.8 3.7 1.3 5.8 1.3 6.6 0 12-5 12-11.2S22.6 4 16 4z"/><circle cx="12" cy="13.5" r="1.6" fill="#0B1A2A"/><circle cx="20" cy="13.5" r="1.6" fill="#0B1A2A"/><path d="M11.5 18c1.2 1.4 2.7 2 4.5 2s3.3-.6 4.5-2" fill="none" stroke="#0B1A2A" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="27" r="2.2" fill="#0B1A2A"/><circle cx="21" cy="27" r="2.2" fill="#0B1A2A"/></svg>';
const wazeBtn = t => `<a class="waze" href="${esc(wazeUrl(t))}" target="_blank" rel="noopener noreferrer" aria-label="Y aller avec Waze : ${esc(t.lieu)}">${WAZE_ICON}<span>Y aller avec Waze</span></a>`;
const gmapsUrl = t => { const g = t && t.geo; return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + (g && isFinite(g[0]) && isFinite(g[1]) ? (+g[0]).toFixed(6) + ',' + (+g[1]).toFixed(6) : encodeURIComponent(t.lieu || '')); };
const GMAPS_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>';
const navBtns = t => `<div class="navbtns">${wazeBtn(t)}<a class="gmaps" href="${esc(gmapsUrl(t))}" target="_blank" rel="noopener noreferrer" aria-label="Y aller avec Google Maps : ${esc(t.lieu)}">${GMAPS_ICON}<span>Google Maps</span></a></div>`;
const choice = (label, act, cur, opts) => `<fieldset class="choice"><legend>${label}</legend>${opts.map(o => `<button type="button" data-act="${act}" data-v="${o.v}" aria-pressed="${o.v === cur}"><i aria-hidden="true"></i><span><b>${o.t}</b><small>${o.d}</small></span></button>`).join('')}</fieldset>`;
const impMark = t => (t.segTxt ? ` <span class="segt">${esc(t.segTxt)}</span>` : '') + (t.importance === 3 && t.urgent === true ? '<span class="imp" title="Urgente et importante">🔥</span>' : t.importance === 3 ? '<span class="imp" title="Importance haute">!!</span>' : '') + (t.note ? ' <span class="nic" title="Note" aria-label="Note">✎</span>' : '');
function frise(k) {
  const ts = timed(k).filter(t => catOf(t.cat).show), hrs = [];
  for (let h = Math.ceil(WAKE() / 60); h < BED() / 60; h += 2) hrs.push(`<span>${pad(h)}h</span>`);
  const tot = ts.reduce((a, t) => a + t.dur, 0), free = Math.max(0, BED() - WAKE() - 150 - tot - ts.reduce((a, t) => a + (t.trajet || 0), 0));
  const tags = [...longItems(k), ...dayEvents(k)];
  return `<div class="top" style="margin-bottom:8px"><h2>${tr('frise')}</h2><span class="muted">${dur(tot)} de tâches · ${dur(free)} libres</span><span class="chipline ml">${allDayOn(k).filter(t => catOf(t.cat).show).map(adChip).join('')}${tags.map(chip).join('')}</span></div>
  <div class="frise"><div class="frin"><div class="hours">${hrs.join('')}</div>
    <div class="lane thin grid">${MEALS(k).map(([s, d, n]) => `<div class="blk meal" title="${n}" style="left:${pct(s)};width:${wpct(s, s + d)}"></div>`).join('')}<div class="blk sleep" style="left:${pct(BEDk(k) - 30)};right:0;top:3px;bottom:3px;padding:0" title="Sommeil"></div></div>
    <div class="lane">${ts.map(t => `${t.trajet ? `<div class="blk trajet" style="left:${pct(t.start - t.trajet)};width:${wpct(0, t.trajet)}" title="Trajet ${t.trajet} min"></div>` : ''}<button class="blk ${t.status === 'faite' ? 'done' : ''}" data-pat="${catIdx(t.cat)}" style="left:${pct(t.start)};width:calc(${wpct(t.start, t.start + t.dur)} - 3px);${blkStyle(t)}" data-act="sel" data-id="${t.id}" title="${esc(t.title)} · ${hm(t.start)}">${esc(t.title)}${impMark(t)}<small>${hm(t.start)} · ${dur(t.dur)}</small></button>`).join('')}
    ${k === TODAY() && nowMin() > WAKE() && nowMin() < BED() ? `<div class="now" style="left:${pct(nowMin())}"></div>` : ''}</div>
    <div class="efade" style="background:${energyGradient('90deg', 'var(--surf)', 85, 8)}" role="img" aria-label="Énergie de la journée : pic de 9 h à 11 h 30, creux de 13 h à 14 h 30"></div></div></div>
    <div class="row small muted" style="margin-top:6px;gap:16px"><span>Énergie en fondu : plus c’est lumineux, plus tu es efficace</span><span class="hideM">Hachures : trajet</span><span class="ml">Charge ${Math.round(load(k) * 100)} %</span></div>`;
}
function todoView(t) {
  const p = proposed(t.title, t.est), c = catOf(t.cat), done = t.subs.filter(s => s.done).length;
  return `<div class="col" style="gap:10px">
    <div class="top" style="gap:6px"><span class="tag" style="color:color-mix(in srgb, ${c.color} 80%, var(--ink));background:color-mix(in srgb, ${c.color} 16%, var(--surf))">${esc(c.name)}</span>${t.occ || t.parent ? `<span class="tag">↻ ${esc(recLabel((findTask(t.master || t.parent) || {}).rec))}</span>` : ''}${!t.movable ? '<span class="tag">non déplaçable</span>' : ''}${t.importance === 3 && t.urgent === true ? '<span class="tag" style="color:#F87171">urgente et importante</span>' : t.importance === 3 ? '<span class="tag" style="color:#FB923C">importance haute</span>' : t.urgent === true ? '<span class="tag" style="color:#F87171">urgente</span>' : t.importance === 1 ? '<span class="tag">importance basse</span>' : ''}${t.missed && t.status !== 'faite' ? `<span class="tag" title="Pas faite à l’heure prévue : Tempo l’a replacée">replacée${t.missed > 1 ? ' ' + t.missed + ' fois' : ''}</span>` : ''}${t.assigned ? `<span class="tag">confiée à ${esc(t.assigned)}</span>` : ''}${t.ext ? `<span class="tag" title="Synchronisé avec ton agenda">${t.ext.p === 'google' ? 'Google Agenda' : 'Outlook'}</span>` : ''}<span class="muted small ml">${t.subs.length ? done + '/' + t.subs.length + ' faites' : ''}</span></div>
    <h2 style="font-size:19px">${esc(t.title)}</h2>
    <div class="muted small">${dayLabel(t.date)} · ${hm(t.start)} → ${hm(t.start + t.dur)}${t.reminders && t.reminders.length ? ' · rappels ' + t.reminders.slice().sort((a, b) => a - b).map(r => remLabel(r).replace(' avant', '')).join(', ') + ' avant' : ''}</div>
    ${t.lieu ? `<div class="row small ink2" style="gap:8px;align-items:center"><span>${esc(t.lieu)}${trj(t) ? ` · trajet ${trj(t)} min · <b class="link">pars à ${hm(t.start - trj(t))}</b>${trafTxt(t)}` : ''}</span></div>${navBtns(t)}` : ''}
    ${t.note ? `<div class="tnote">${esc(t.note)}</div>` : ''}
    <div class="top" style="gap:8px"><span class="ink2">Durée</span><span style="width:130px">${sel('tdur', t.dur, durOpts(t.dur), v => { mut(t.id).dur = +v; save(); render(); }, 'aria-label="Durée"', 'dur')}</span>
    ${p && Math.abs(p.v - t.dur) >= 5 ? `<span class="muted small">tes ${p.n} dernières fois : ${dur(p.v)}</span><button class="btn sm" data-act="usep" data-id="${t.id}" data-v="${p.v}">Passer à ${dur(p.v)}</button>` : p ? `<span class="muted small">calée sur tes ${p.n} dernières fois</span>` : ''}</div>
    ${t.subs.length ? `<div class="todo">${t.subs.map((s, i) => `<div class="subrow" ${t.subs.length > 1 ? `draggable="true" data-sdrag="${t.id}|${i}"` : ''}><label><input type="checkbox" class="check" ${s.done ? 'checked' : ''} data-act="sub" data-id="${t.id}" data-i="${i}"><span class="${s.done ? 'ok' : ''}">${esc(s.t)}</span><span class="d">${s.d ? (s.done && s.real ? s.real + ' / ' : '') + s.d + ' min' : ''}</span></label>${t.subs.length > 1 ? `<span class="ord sm"><button class="ibtn" aria-label="Monter ${esc(s.t)}" data-act="submv" data-id="${t.id}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="ibtn" aria-label="Descendre ${esc(s.t)}" data-act="submv" data-id="${t.id}" data-i="${i}" data-d="1" ${i === t.subs.length - 1 ? 'disabled' : ''}>↓</button></span>` : ''}</div>`).join('')}</div>` : ''}
    <form class="row" style="gap:6px" data-form="addsub" data-id="${t.id}"><input name="t" class="inp" maxlength="120" placeholder="Ajouter une sous-tâche" aria-label="Nouvelle sous-tâche" style="flex:1 1 160px;min-height:38px"><input name="d" class="inp" type="number" inputmode="numeric" min="0" max="600" step="5" placeholder="min" aria-label="Durée en minutes (facultatif)" style="width:80px;min-height:38px"><button class="btn sm" style="min-height:38px">Ajouter</button></form>
    <div class="row" style="gap:8px"><button class="btn sm" data-act="edit" data-id="${t.id}">Modifier</button>${t.occ || t.parent ? `<button class="btn sm" data-act="series" data-id="${t.id}">↻ Modifier la série</button>` : ''}<button class="btn sm" data-act="send" data-id="${t.id}">Envoyer à quelqu’un</button>${t.movable ? `<button class="btn sm" data-act="postpone" data-id="${t.id}">Reporter</button>` : ''}<button class="btn sm" data-act="del" data-id="${t.id}">Supprimer</button></div>
  </div>`;
}
const FSBTN = t => `<button class="btn fsb" data-act="focus" data-id="${t.id}" aria-label="Minuteur plein écran" title="Minuteur plein écran"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>`;
function timerView(t, size) {
  size = size || 112;
  const sq = seqOf(t), running = S.run && S.run.id === t.id, e = running ? elapsed() / 60000 : 0;
  let phase = 'Prête', left = t.dur, frac = 0, blk = '';
  if (running) {
    if (sq) { const a = seqAt(sq, t.dur, seqE()); if (!a.g) { phase = 'Séquence terminée'; left = 0; frac = 1; } else { phase = a.g.k === 'w' ? 'Travail · bloc ' + (a.g.i + 1) : a.g.k === 'L' ? 'Longue pause' : 'Pause'; left = a.left; frac = a.frac; } }
    else { phase = 'En cours'; left = Math.max(0, t.dur - e); frac = Math.min(1, e / t.dur); }
  }
  if (sq) { let t0 = 0; seqSegs(sq, t.dur).forEach(g => { const a = clamp(((running ? seqE() : 0) - t0) / g.d, 0, 1); blk += `<span title="${g.k === 'w' ? 'Travail' : g.k === 'L' ? 'Longue pause' : 'Pause'} · ${g.d} min" style="flex:${g.d};background:linear-gradient(90deg,${g.k === 'w' ? 'var(--acc)' : 'var(--mute)'} ${a * 100}%,var(--line) 0)"></span>`; t0 += g.d; }); }
  const mm = Math.floor(left), ss = Math.floor((left - mm) * 60), r = size / 2 - 8, C = 2 * Math.PI * r;
  return `<div class="row" style="align-items:center;gap:16px">
    <div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${/Pause|pause/.test(phase) ? 'var(--mute)' : 'var(--acc)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><div class="num" style="font-size:${Math.round(size / 4.6)}px" role="timer" aria-label="Temps restant">${pad(mm)}:${pad(ss)}</div></div>
    <div style="flex:1 1 150px;display:flex;flex-direction:column;gap:8px">
      <div class="muted small">${phase}${sq ? ` · séquence ${seqLabel(sq)}` : ''}${running ? ` · ${dur(e)} faits` : ''}</div>
      ${sq ? `<div class="seqbar">${blk}</div>` : ''}
      <div class="row" style="gap:8px">${running ? `<button class="btn" data-act="pause">${S.run.paused ? 'Reprendre' : 'Pause'}</button><button class="btn pri" data-act="finish" data-id="${t.id}">Terminer</button>${FSBTN(t)}` : t.status === 'faite' ? `<span class="muted">Faite${t.real ? ' en ' + dur(t.real) : ''}</span>` : `<button class="btn pri" data-act="start" data-id="${t.id}">▶ Démarrer</button><button class="btn" data-act="finish" data-id="${t.id}">Marquer faite</button>${FSBTN(t)}`}</div>
    </div></div>`;
}
function currentTask() {
  const T = TODAY(), n = nowMin(), ts = timed(T);
  if (S.run) { const r = findTask(S.run.id); if (r) return r; S.run = null; }
  if (S.sel) { const s = findTask(S.sel); if (s && s.date === T) return s; }
  return ts.find(t => t.status === 'prevue' && t.start <= n && t.start + t.dur >= n) || ts.find(t => t.status === 'prevue' && t.start > n) || ts.find(t => t.status === 'prevue') || ts[ts.length - 1];
}
const pending = () => S.tasks.filter(t => !t.rec && t.movable && t.date < TODAY() && t.status !== 'faite' && !S.dismissed.includes(t.id));
const streak = h => { let n = 0, d = new Date(); if (!h.days[key(d)]) d = addDays(d, -1); while (h.days[key(d)] && n < 3660) { n++; d = addDays(d, -1); } return n; };
function widgetInner() {
  const t = currentTask(); if (!t) return '<span class="muted">Rien en cours</span>';
  const running = S.run && S.run.id === t.id, e = running ? elapsed() / 60000 : 0, sq = seqOf(t);
  let left = t.dur - e; if (running && sq) left = seqAt(sq, t.dur, seqE()).left;
  const mm = Math.max(0, Math.floor(left)), ss = Math.max(0, Math.floor((left - mm) * 60));
  return `<div class="small" style="opacity:.7">${running ? 'En cours' : 'Prochaine · ' + hm(t.start)}</div><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(t.title)}</b><div class="num" style="font-size:24px;color:var(--accInk)">${running ? pad(mm) + ':' + pad(ss) : dur(t.dur)}</div>`;
}
function upcomingList(n, days) {
  const out = [], t = new Date();
  for (let i = 0; i < (days || 90) && out.length < n; i++) {
    const k = key(addDays(t, i)), h = S.filters.hol && holidayOn(k);
    if (h && h.a === k) out.push({ t: 'Vacances de ' + h.t, i, k, c: EVC.hol });
    if (h && h.b === key(addDays(t, i - 1)) && i > 0) out.push({ t: 'Rentrée scolaire · zone ' + S.zone, i, k, c: EVC.hol });
    eventsOn(k).forEach(e => { if (out.length < n && !(e.long && e.e.date !== k) && !out.some(x => x.t === e.t)) out.push({ t: e.t, i, k, c: e.c }); });
  }
  return out.slice(0, n);
}
const jPill = i => i < 1 ? '' : `<span class="jx ${i <= 3 ? 'j3' : i <= 7 ? 'j7' : ''}">${S.lang === 'en' ? 'D' : 'J'}-${i}</span>`;
const whenLabel = (i, k) => i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : i < 7 ? JOURS[parseKey(k).getDay()] + ' ' + parseKey(k).getDate() : parseKey(k).getDate() + ' ' + MC[parseKey(k).getMonth()];

// ---------------------------------------------------------------- vues
function vDashboard() {
  const T = TODAY(), d = new Date(), cur = currentTask(), pend = pending(), L = load(T);
  const plans = pend.slice(0, 8).map(t => { const rest = Math.max(5, Math.round(t.dur * (1 - progress(t)) / 5) * 5); return { t, rest, s: suggest(rest, t.energy, t.id, 7, t.importance)[0] }; });
  const nm = nowMin(), go = timed(T).find(t => t.trajet && t.status === 'prevue' && t.start - t.trajet > nm - 5);
  const up = upcomingList(6), todayList = timed(T).filter(t => catOf(t.cat).show).sort((a, b) => a.start - b.start);
  const empty = !S.tasks.length;
  return `<div class="top"><div><div class="muted small">${cap(JOURSL[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}</div><h1>${tr('hello')}${S.user || S.userName ? ' ' + esc((S.user && S.user.name) || S.userName) : ''}, ${tr('day')}</h1></div>
    <form data-form="quick" class="ml" style="display:flex;gap:8px;flex:1 1 300px;justify-content:flex-end"><input class="inp" name="q" maxlength="160" style="max-width:340px" placeholder="« Dentiste jeudi 14h 1h rappel la veille »" aria-label="Saisie rapide d’une tâche"><button type="button" class="btn mic hideM" data-act="voice" aria-label="Dicter une tâche" title="Dicter une tâche (touche V)">${MIC}</button><button class="btn pri">${tr('add')}</button></form></div>
  ${S.inbox.length ? `<section class="card top" style="border-color:var(--accInk)"><span><b>${esc(S.inbox[0].from)}</b> t’envoie « ${esc(S.inbox[0].title)} » ${dayLabel(S.inbox[0].date).toLowerCase()} à ${hm(S.inbox[0].start)}</span><span class="row ml" style="gap:8px"><button class="btn sm pri" data-act="accept" data-id="${S.inbox[0].id}">Accepter</button><button class="btn sm" data-act="decline" data-id="${S.inbox[0].id}">Refuser</button></span></section>` : ''}
  <section class="card">${frise(T)}</section>
  ${todayList.length > 1 ? dayAcc(T, { ts: todayList, title: 'Ma journée', autoOpen: false }) : ''}
  ${L > 0.85 ? `<section class="card alert top"><span><b>Journée chargée (${Math.round(L * 100)} %).</b> <span class="ink2">Allège pour garder de la marge.</span></span><button class="btn sm ml" data-act="lighten">Alléger</button></section>` : ''}
  <div class="row" style="align-items:stretch">
    <section class="card col" style="flex:1.3 1 380px;gap:12px">${cur ? todoView(cur) + `<div style="border-top:1px solid var(--line);padding-top:12px;margin-top:auto" data-timerbox>${timerView(cur, 72)}</div>` : `<div class="empty">${empty ? 'Ton planning est vide.<br><br><button class="btn pri" data-act="add">Ajouter ma première tâche</button>' : 'Rien de prévu pour le reste de la journée.'}</div>`}</section>
    <div class="col" style="flex:1 1 300px;max-width:440px">
      ${bilanBox()}
      ${go ? `<section class="card"><div class="lbl">Rappel trajet</div><b>Pars à ${hm(go.start - trj(go))}</b> <span class="ink2">pour ${esc(go.title)} · ${esc(go.lieu)}, ${trj(go)} min de trajet</span>${trafTxt(go)}<div style="margin-top:10px">${navBtns(go)}</div></section>` : ''}
      <section class="card col" style="gap:10px"><div class="top"><b>À venir</b><a href="#annee" class="small muted ml" style="text-decoration:none">Voir l’année →</a></div>
        ${up.map(x => `<div class="lineitem"><span class="bar" style="background:${x.c}"></span><span style="flex:1">${esc(x.t)}</span><span class="muted small">${whenLabel(x.i, x.k)}</span>${jPill(x.i)}</div>`).join('') || '<span class="muted">Rien dans les 3 prochains mois.</span>'}</section>
      ${plans.length ? `<section class="card col" style="gap:10px" aria-label="Tâches en retard"><div class="top"><b>${pend.length} tâche(s) en retard</b><span class="muted small ml">Choisis quoi faire pour chacune</span></div>${isPlus() ? '<button class="btn sm light" data-act="reorg">✦ Réorganise ma semaine en un clic</button>' : ''}
        ${plans.map(({ t, rest, s }) => `<div class="odue"><label class="chk" style="align-items:flex-start;gap:10px"><input type="checkbox" class="check" data-act="osel" data-id="${t.id}" ${OUNSEL.has(t.id) ? '' : 'checked'} aria-label="Sélectionner ${esc(t.title)}"><span style="min-width:0"><b>${esc(t.title)}</b><span class="muted small" style="display:block">Prévue ${dayLabel(t.date).toLowerCase()} · reste ${dur(rest)}${progress(t) > 0 ? ` · ${Math.round(progress(t) * 100)} % fait` : ''}</span><span class="small ${s ? 'link' : 'muted'}" style="display:block">${s ? `Proposé : ${dayLabel(s.k).toLowerCase()} à ${hm(s.s)}` : 'Aucun créneau libre sur 7 jours'}</span></span></label>
          <div class="oacts"><button class="btn sm pri" data-act="oreport" data-id="${t.id}">Reporter…</button><button class="btn sm" data-act="odone" data-id="${t.id}">✓ Faite</button><button class="btn sm" data-act="oskip" data-id="${t.id}">Ignorer</button><button class="btn sm" data-act="odel" data-id="${t.id}">Supprimer</button></div></div>`).join('')}
        ${pend.length > 1 ? `<div class="row" style="gap:8px"><button class="btn light" style="flex:1" data-act="oreportsel">Reporter la sélection (${pend.filter(t => !OUNSEL.has(t.id)).length})</button><button class="btn" style="flex:1" data-act="oskipsel">Ignorer la sélection</button></div>` : ''}</section>` : ''}
      ${S.habits.length ? `<section class="card col" style="gap:6px"><div class="top"><b>Habitudes</b><a href="#objectifs" class="small muted ml" style="text-decoration:none">Tout voir</a></div>
        ${S.habits.map(h => `<label class="chk" style="justify-content:space-between"><span style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="check" ${h.days[T] ? 'checked' : ''} data-act="habit" data-id="${h.id}">${esc(h.name)}</span><span class="muted small">série ${streak(h)} j</span></label>`).join('')}</section>` : ''}
    </div></div>`;
}
const DAYH = 40;
function vJournee() {
  const k = S.day, d = parseKey(k), ts = timed(k).filter(t => catOf(t.cat).show), adt = allDayOn(k).filter(t => catOf(t.cat).show), sel = (S.sel && findTask(S.sel) && findTask(S.sel).date === k ? findTask(S.sel) : null) || ts.find(t => t.status !== 'faite') || ts[0];
  const y = m => (m - WAKE()) / 60 * DAYH, H = (BED() - WAKE()) / 60 * DAYH;
  const hrs = []; for (let h = Math.ceil(WAKE() / 60); h <= BED() / 60; h += 2) hrs.push(`<span style="top:${y(h * 60) - 6}px">${pad(h)}h</span>`);
  const li = longItems(k), ev = dayEvents(k);
  const bg = `repeating-linear-gradient(180deg,var(--line) 0 1px,transparent 1px ${DAYH}px),linear-gradient(90deg,transparent 0%,var(--surf) 70%),${energyGradient('180deg', 'var(--surf)', 10, 0)}`;
  return `<div class="top"><button class="ibtn" aria-label="Jour précédent" data-act="day" data-d="-1">‹</button><h1>${cap(JOURSL[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}</h1><button class="ibtn" aria-label="Jour suivant" data-act="day" data-d="1">›</button><div class="seg" role="group" aria-label="Affichage" style="width:auto"><button data-act="daymode" data-v="grille" aria-pressed="${S.dayMode !== 'liste'}">Grille</button><button data-act="daymode" data-v="liste" aria-pressed="${S.dayMode === 'liste'}">Liste</button></div>${k !== TODAY() ? '<button class="btn sm" data-act="today">Aujourd’hui</button>' : ''}<span class="chipline">${adt.map(adChip).join('')}${ev.map(chip).join('')}</span><span class="muted small hideM ml">Clique un créneau vide pour ajouter une tâche</span><button class="btn pri" data-act="add" data-day="${k}">${tr('add')}</button></div>
  <div class="dayw">${S.dayMode === 'liste' ? dayList(k) : `<section class="card tl"><div class="tlh" style="height:${H}px">${hrs.join('')}</div>
    <div class="estrip" style="height:${H}px;background:${energyGradient('180deg', 'var(--surf)', 85, 8)}" role="img" aria-label="Énergie de la journée"></div>
    <div class="tlc" data-tl="${k}" style="height:${H}px;background:${bg}">
    ${MEALS(k).map(([s, dd, n]) => `<button type="button" class="blk meal" data-act="dayov" data-k="${k}" title="Modifier pour ce jour" style="top:${y(s)}px;height:${Math.max(20, dd / 60 * DAYH - 2)}px">${n} · ${hm(s)}${ovOf(k)?.meals ? ' · modifié' : ''}</button>`).join('')}
    ${WAKEk(k) > WAKE() ? `<button type="button" class="blk sleep" data-act="dayov" data-k="${k}" style="top:0;height:${y(WAKEk(k))}px">Lever · ${hm(WAKEk(k))}</button>` : ''}
    <button type="button" class="blk sleep" data-act="dayov" data-k="${k}" title="Modifier pour ce jour" style="top:${y(Math.min(BEDk(k), BED()) - 30)}px;height:${Math.max(DAYH / 2, y(BED()) - y(Math.min(BEDk(k), BED()) - 30))}px">Sommeil · ${hm(BEDk(k) % 1440)}${ovOf(k)?.bed != null ? ' · modifié' : ''}</button>
    ${(() => { const oc = overlapCols(ts); return ts.map(t => { const top0 = Math.max(0, y(t.start)), late = t.start + t.dur > BEDk(k), h = Math.max(22, Math.min(t.dur / 60 * DAYH - 2, H - top0 - 2)), small = h < 36; return `${t.trajet ? `<div class="blk trajet" style="top:${y(t.start - t.trajet)}px;height:${t.trajet / 60 * DAYH}px;border-radius:6px 6px 0 0"></div>` : ''}<button class="blk ${t.status === 'faite' ? 'done' : ''}" data-pat="${catIdx(t.cat)}" style="top:${Math.min(top0, H - 24)}px;height:${h}px;padding:${small ? '3px 10px' : '7px 10px'};${colStyle(oc, t.id, 2)}${blkStyle(t)};${sel && sel.id === t.id ? 'box-shadow:0 0 0 2px var(--accInk)' : ''}" data-act="sel" data-id="${t.id}"><b>${esc(t.title)}</b>${impMark(t)}${late ? ' <span class="small" style="color:#FB923C">· finit après le coucher</span>' : ''}${small ? ` <span class="ink2 small">· ${hm(t.start)}${!t.movable ? ' · fixe' : ''}</span>` : `<small>${hm(t.start)} → ${hm(t.start + t.dur)} · ${dur(t.dur)}${!t.movable ? ' · ne bouge pas' : ''}${t.status === 'encours' ? ' · en cours' : ''}${t.occ ? ' · ↻' : ''}</small>`}</button>`; }).join(''); })()}
    ${k === TODAY() && nowMin() > WAKE() && nowMin() < BED() ? `<div style="position:absolute;left:-8px;right:0;top:${y(nowMin())}px;border-top:2px solid var(--accInk);pointer-events:none"></div>` : ''}
  </div>${li.length ? `<div class="plines">${li.map(x => `<div class="pline" title="${esc(x.t)} · ${esc(x.d)}" style="height:${H}px;color:${x.c}"><i style="background:${x.c}"></i><span>${esc(x.t)}</span></div>`).join('')}</div>` : ''}</section>`}
  <div class="panel">${sel ? `<section class="card">${todoView(sel)}</section><section class="card" data-timerbox>${timerView(sel)}</section>` : '<section class="card empty">Aucune tâche ce jour-là.<br>Clique un créneau pour en ajouter une.</section>'}
  ${li.length ? `<section class="card col" style="gap:8px"><b>Périodes en cours</b>${li.map(x => `<div class="lineitem"><span class="bar" style="background:${x.c};height:30px"></span><div><div>${esc(x.t)}</div><div class="muted small">${esc(x.d)}</div></div></div>`).join('')}</section>` : ''}</div></div>`;
}
// Lot 9 : liste repliable des tâches d'une journée. Ligne repliée : heure, couleur, titre, case Fait, Waze.
// La tâche en cours (ou la prochaine) reste dépliée ; « Tout déplier / Tout replier » est retenu (S.accAll).
let ACC_OPEN = {};
function dayAcc(k, o = {}) {
  const ts = o.ts || timed(k).filter(t => catOf(t.cat).show).sort((a, b) => a.start - b.start);
  if (!ts.length) return o.empty || '';
  const n = nowMin(), cur = k === TODAY() ? ts.find(t => t.status !== 'faite' && t.start <= n && t.start + t.dur > n) || ts.find(t => t.status !== 'faite' && t.start >= n) : null;
  const isOpen = t => ACC_OPEN[t.id] != null ? ACC_OPEN[t.id] : S.accAll ? S.accAll === 'open' : o.autoOpen !== false && !!cur && t.id === cur.id;
  const allOpen = ts.every(isOpen), nd = ts.filter(t => t.status === 'faite').length;
  return `<section class="card col acc" aria-label="${esc(o.title || 'Ma journée')}"><div class="top" style="gap:8px"><b>${esc(o.title || 'Ma journée')}</b><span class="muted small">${nd}/${ts.length} faite${nd > 1 ? 's' : ''}</span>${o.extra || ''}<button type="button" class="btn sm ml" data-act="accall" data-v="${allOpen ? 'closed' : 'open'}">${allOpen ? 'Tout replier' : 'Tout déplier'}</button></div>
    <ul class="acclist">${ts.map(t => accItem(t, isOpen(t), !!cur && cur.id === t.id)).join('')}</ul></section>`;
}
function accItem(t, open, now) {
  const c = catOf(t.cat), done = t.status === 'faite', bid = 'acc-' + String(t.id).replace(/[^\w-]/g, '_');
  return `<li class="acci${done ? ' done' : ''}${now ? ' cur' : ''}" style="--cc:${c.color}"><div class="acch">
    <button type="button" class="accchk" data-act="${done ? 'unfinish' : 'finish'}" data-id="${t.id}" aria-pressed="${done}" aria-label="${done ? 'Faite, annuler' : 'Marquer comme faite'} : ${esc(t.title)}">${done ? '✓' : ''}</button>
    <button type="button" class="acct" data-act="acctog" data-id="${t.id}" aria-expanded="${open}" aria-controls="${bid}"><span class="num">${t.allDay ? 'Jour' : hm(t.start)}</span><span class="dot" style="background:${c.color}" aria-hidden="true"></span><span class="tt">${esc(t.title)}${impMark(t)}</span>${now ? '<span class="nowtag">en cours</span>' : ''}<span class="chev" aria-hidden="true">▾</span></button>
    ${t.lieu && !done ? `<a class="wz" href="${esc(wazeUrl(t))}" target="_blank" rel="noopener noreferrer" aria-label="Y aller avec Waze : ${esc(t.lieu)}" title="Y aller avec Waze">${WAZE_ICON}</a>` : ''}</div>
    ${open ? `<div class="accb" id="${bid}">${todoView(t)}</div>` : ''}</li>`;
}
// Vue liste : trier et réordonner les tâches d'un jour
const SORTS = [{ v: 'heure', label: 'Par heure' }, { v: 'importance', label: 'Par importance' }, { v: 'categorie', label: 'Par catégorie' }, { v: 'duree', label: 'Par durée' }];
function dayList(k) {
  const by = S.daySort || 'heure', all = timed(k).filter(t => catOf(t.cat).show);
  const cmp = { heure: (a, b) => a.start - b.start, importance: (a, b) => b.importance - a.importance || a.start - b.start, categorie: (a, b) => catIdx(a.cat) - catIdx(b.cat) || a.start - b.start, duree: (a, b) => b.dur - a.dur || a.start - b.start }[by];
  const ts = all.slice().sort(cmp), can = false;
  return `<div class="col tl-list" style="gap:10px;flex:1 1 440px"><div class="ml" style="width:190px;align-self:flex-end">${sel('dsort', by, SORTS, v => { S.daySort = v; save(); render(); })}</div>
    ${dayAcc(k, { ts, title: ts.length + ' tâche' + (ts.length > 1 ? 's' : ''), empty: '<section class="card empty">Aucune tâche ce jour-là.</section>' })}</div>`;
}
function orderList(k, ts, can, openAct) {
  return `<ol class="dlist" ${can ? 'data-dl="' + k + '"' : ''}>${ts.map((t, i) => `<li class="dli ${t.status === 'faite' ? 'done' : ''}" ${can && t.movable ? `draggable="true" data-drag="${t.id}" data-dk="${k}"` : ''}>
      <span class="dot" style="background:${catOf(t.cat).color}"></span><span class="num small" style="width:44px;flex:none">${hm(t.start)}</span>
      <button class="grow" style="text-align:left;min-width:0" data-act="${openAct}" data-id="${t.id}"><b>${esc(t.title)}</b>${impMark(t)}<span class="muted small" style="display:block">${dur(t.dur)} · ${esc(catOf(t.cat).name)}${t.movable ? '' : ' · 🔒 fixe'}</span></button>
      ${can ? `<span class="ord"><button class="ibtn" aria-label="Monter ${esc(t.title)}" data-act="mvup" data-id="${t.id}" data-k="${k}" ${!t.movable || i === 0 ? 'disabled' : ''}>↑</button><button class="ibtn" aria-label="Descendre ${esc(t.title)}" data-act="mvdn" data-id="${t.id}" data-k="${k}" ${!t.movable || i === ts.length - 1 ? 'disabled' : ''}>↓</button></span>` : ''}</li>`).join('') || '<li class="muted">Aucune tâche ce jour-là.</li>'}</ol>`;
}
// Échange les horaires de deux tâches du même jour (en gardant l'ordre chronologique des créneaux)
function swapTasks(k, idA, idB) {
  const a = findTask(idA), b = findTask(idB); if (!a || !b || a.id === b.id) return; if (!a.movable || !b.movable) { toast('Une tâche fixe ne peut pas être déplacée'); return; }
  const [P, Q] = a.start <= b.start ? [a, b] : [b, a], p = P.start, q = Q.start, qd = Q.dur, pd = P.dur;
  const tq = mut(Q.id), tp = mut(P.id); tq.start = p; tp.start = Math.round(Math.max(p + qd, q + qd - pd) / 5) * 5;
  save(); render(); toast(`« ${tq.title} » passe à ${hm(tq.start)}, « ${tp.title} » à ${hm(tp.start)}`);
}
function moveInList(k, id, dir) {
  const ts = timed(k).filter(t => catOf(t.cat).show).sort((a, b) => a.start - b.start), i = ts.findIndex(t => t.id === id);
  let j = i + dir; while (ts[j] && !ts[j].movable) j += dir; if (i < 0 || !ts[j]) return;
  swapTasks(k, ts[i].id, ts[j].id);
}
// Colonnes pour les tâches qui se chevauchent (jour et semaine)
function overlapCols(ts) { const out = {}, sorted = ts.slice().sort((a, b) => a.start - b.start || b.dur - a.dur); let group = [], end = -1; const flush = () => { const ends = []; group.forEach(t => { let c = ends.findIndex(e => e <= t.start); if (c < 0) { c = ends.length; ends.push(0); } ends[c] = t.start + t.dur; out[t.id] = [c, 0]; }); group.forEach(t => out[t.id][1] = ends.length); group = []; }; sorted.forEach(t => { if (t.start >= end && group.length) { flush(); end = -1; } group.push(t); end = Math.max(end, t.start + t.dur); }); if (group.length) flush(); return out; }
const colStyle = (oc, id, gap) => { const [c, n] = oc[id] || [0, 1]; return n > 1 ? `left:calc(${(c / n * 100).toFixed(2)}% + ${gap}px);right:auto;width:calc(${(100 / n).toFixed(2)}% - ${gap * 2}px);` : ''; };
function weekDays() { const t = new Date(), mon = addDays(t, -((t.getDay() + 6) % 7) + S.weekOff * 7); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(mon, i)); }
function vSemaine() {
  const days = weekDays(), ks = days.map(key), WH = 30;
  const y = m => (m - WAKE()) / 60 * WH, H = (BED() - WAKE()) / 60 * WH;
  const hrs = []; for (let h = Math.ceil(WAKE() / 60); h <= BED() / 60 - 1; h += 3) hrs.push(`<span style="position:absolute;right:0;top:${y(h * 60)}px;font-size:11px;color:var(--mute)">${pad(h)}h</span>`);
  const tot = {}; ks.forEach(k => timed(k).forEach(x => tot[x.cat] = (tot[x.cat] || 0) + x.dur));
  const labels = {}; ks.forEach((k, i) => [...longItems(k), ...dayEvents(k), ...allDayOn(k).filter(t => catOf(t.cat).show).map(t => ({ t: t.title, c: catOf(t.cat).color }))].forEach(x => { const lk = x.kind === 'vdi' ? '\u0001VDI' : x.t, o = (labels[lk] = labels[lk] || { c: x.c, days: [], vdi: x.kind === 'vdi' ? {} : null }); o.days.push(i); if (o.vdi) o.vdi[i] = x; }));
  const L = Object.entries(labels);
  const bg = `repeating-linear-gradient(180deg,var(--wband) 0 ${WH}px,transparent ${WH}px ${WH * 2}px)`;
  const nm = nowMin(), T0 = TODAY(), dark = THEMES[S.theme].dark;
  const isLate = x => x.status !== 'faite' && x.movable && !x.rec && x.date < T0;
  const isPast = x => x.status === 'faite' || x.date < T0 || (x.date === T0 && x.start + x.dur <= nm);
  const zap = []; for (let m = Math.ceil(WAKE() / 60) * 60; m < BED(); m += 60) if (energyAt(m + 30) >= 0.9) zap.push(`<span class="wzap" style="top:${y(m) + 8}px" title="Énergie haute vers ${pad(m / 60)}h" aria-hidden="true">⚡</span>`);
  const wkBlk = x => { const c = catOf(x.cat).color, late = isLate(x), past = !late && isPast(x);
    return late ? 'background:color-mix(in srgb, #FB923C 12%, var(--surf));border:1.5px dashed #FB923C;color:var(--lateInk)'
      : past ? `background:var(--line);color:var(--mute);border-color:transparent${x.status === 'faite' ? '' : ';opacity:.8'}`
      : `background:${c};color:#0D1015;font-weight:650;border-color:${x.status === 'encours' || (x.date === T0 && x.start <= nm) ? 'var(--ink)' : 'transparent'};box-shadow:0 4px 12px color-mix(in srgb, ${c} 28%, transparent)`; };
  const wkTxt = x => (isLate(x) ? '↻ ' : x.status === 'faite' ? '✓ ' : '') + esc(x.title);
  const dayHead = (d, k) => { const ts = timed(k).filter(t => catOf(t.cat).show), done = ts.filter(t => t.status === 'faite').length, rest = ts.filter(t => !isPast(t)).reduce((a, t) => a + t.dur, 0);
    return `<button class="whead2 ${k === T0 ? 'today' : ''}" data-act="goday" data-k="${k}" aria-label="${cap(JOURSL[d.getDay()])} ${d.getDate()} : ${rest ? 'reste ' + dur(rest) : 'rien à faire'}"><span class="top" style="flex-wrap:nowrap;gap:4px"><b>${cap(JOURS[d.getDay()])} ${d.getDate()}</b><span class="ml small">${rest ? 'reste ' + dur(rest) : ts.length ? 'terminé' : ''}</span></span><span class="wprog"><i style="width:${ts.length ? Math.round(done / ts.length * 100) : 0}%"></i></span></button>`; };
  return `<div class="top"><button class="ibtn" aria-label="Semaine précédente" data-act="week" data-d="-1">‹</button><h1>Du ${days[0].getDate()} ${MC[days[0].getMonth()]} au ${days[6].getDate()} ${MC[days[6].getMonth()]}</h1><button class="ibtn" aria-label="Semaine suivante" data-act="week" data-d="1">›</button>${S.weekOff ? '<button class="btn sm" data-act="thisweek">Cette semaine</button>' : ''}
    <span class="row muted small hideM ml" style="gap:12px">${S.cats.filter(c => tot[c.id]).map(c => `<span style="display:flex;gap:5px;align-items:center"><span class="dot" style="background:${c.color}"></span>${esc(c.name)} ${dur(tot[c.id])}</span>`).join('')}</span>${!S.weekOff ? `<button class="btn" data-act="reorg" title="Replace les tâches en retard, trop serrées ou qui se chevauchent">✦ Réorganise ma semaine${isPlus() ? '' : ' ' + PLUSB}</button>` : ''}<button class="btn pri" data-act="add">${tr('add')}</button></div>
  <section class="card wk-grid" style="overflow-x:auto">
  ${L.length ? `<div class="allday"><div class="muted small" style="grid-column:1;grid-row:1 / ${L.length + 1};align-self:center">Périodes</div>${L.map(([t, o], r) => { if (o.vdi) return o.days.map(i => `<button type="button" class="adbar" data-act="vdi" data-k="${ks[i]}" title="${esc(o.vdi[i].t)}" style="cursor:pointer;font:inherit;font-size:11px;text-align:left;grid-row:${r + 1};grid-column:${i + 2} / ${i + 3};border:1px dashed ${o.c};background:color-mix(in srgb, ${o.c} 10%, var(--surf))">${vdiBadge}${o.vdi[i].n > 1 ? o.vdi[i].n + ' textes' : esc(o.vdi[i].t.replace(/^VDI · /, ''))}</button>`).join(''); const segs = []; o.days.forEach(i => { const l = segs[segs.length - 1]; if (l && l[1] === i - 1) l[1] = i; else segs.push([i, i]); }); return segs.map(([a, b]) => `<div class="adbar" title="${esc(t)}" style="grid-row:${r + 1};grid-column:${a + 2} / ${b + 3};border-color:${o.c};background:color-mix(in srgb, ${o.c} 10%, var(--surf))">${esc(t)}</div>`).join(''); }).join('')}</div>` : ''}
  <div class="week"><div style="position:relative;margin-top:46px">${hrs.join('')}${zap.join('')}</div>
  ${days.map(d => { const k = key(d), past = k < T0 ? H : k === T0 ? clamp(y(nm), 0, H) : 0; return `<div style="display:flex;flex-direction:column;gap:6px">${dayHead(d, k)}<div class="wcol ${k === T0 ? 'today' : ''}" data-tl="${k}" data-scale="${WH}" style="height:${H}px;background:${bg}">${past ? `<div class="wpast" style="height:${past}px;background:${dark ? 'rgba(0,0,0,.32)' : 'rgba(20,24,32,.05)'}"></div>` : ''}${k === T0 && nm > WAKE() && nm < BED() ? `<div class="wnow" style="top:${y(nm)}px"></div>` : ''}
    ${MEALS(k).map(([s, dd, n]) => `<button type="button" class="blk meal" data-act="dayov" data-k="${k}" aria-label="${n} ${hm(s)}, modifier pour ce jour" style="top:${y(s)}px;height:${dd / 60 * WH}px;padding:0;left:0;right:0;opacity:.6"></button>`).join('')}
    ${(() => { const wt = timed(k).filter(t => catOf(t.cat).show), oc = overlapCols(wt); return wt.map(x => `<button class="blk wk" data-pat="${catIdx(x.cat)}" style="top:${Math.min(Math.max(0, y(x.start)), H - 16)}px;height:${Math.max(16, Math.min(x.dur / 60 * WH - 1, H - Math.max(0, y(x.start)) - 1))}px;${colStyle(oc, x.id, 1)}${wkBlk(x)}" data-act="open" data-id="${x.id}" title="${esc(x.title)} · ${hm(x.start)}${isLate(x) ? ' · en retard, à reporter' : x.status === 'faite' ? ' · faite' : ''}">${wkTxt(x)}</button>`).join(''); })()}</div></div>`; }).join('')}</div>
  <p class="muted small" style="margin:10px 0 0">Couleur pleine : à faire · gris : faite ou passée · ↻ pointillé orange : en retard, à reporter · ⚡ : énergie haute. Clique un créneau vide pour ajouter une tâche.</p></section>
  <div class="agenda">${days.map(d => { const k = key(d), li = [...longItems(k), ...dayEvents(k)], ts = dayTasks(k).filter(t => catOf(t.cat).show); return `<section class="card col" style="gap:8px;${k === TODAY() ? 'border-color:var(--accInk)' : ''}"><div class="top"><button class="num" style="font-size:15px" data-act="goday" data-k="${k}">${cap(JOURSL[d.getDay()])} ${d.getDate()}</button><button class="btn sm ml" data-act="addday" data-k="${k}">+ Ajouter</button></div>${li.length ? `<div class="chipline">${li.map(chip).join('')}</div>` : ''}${ts.map(x => `<button class="top" style="gap:10px;text-align:left;padding:6px 0;flex-wrap:nowrap" data-act="open" data-id="${x.id}"><span class="dot" style="background:${catOf(x.cat).color}"></span><span class="muted small" style="width:44px;flex:none">${x.allDay ? 'Journée' : hm(x.start)}</span><span class="${x.status === 'faite' ? 'done' : ''}" style="flex:1">${esc(x.title)}</span><span class="muted small">${dur(x.dur)}</span></button>`).join('') || '<span class="muted small">Journée libre</span>'}</section>`; }).join('')}</div>`;
}
const ZONES = [{ v: 'A', label: 'Zone A · Lyon, Bordeaux, Grenoble…' }, { v: 'B', label: 'Zone B · Lille, Nantes, Strasbourg…' }, { v: 'C', label: 'Zone C · Paris, Toulouse, Montpellier…' }];
function filtersPanel() {
  return `<section class="card col" style="gap:4px"><div class="lbl">Afficher</div>
    ${S.cats.map(c => `<label class="chk"><input type="checkbox" class="check" ${c.show ? 'checked' : ''} data-act="fcat" data-id="${c.id}" style="accent-color:${c.color}">${esc(c.name)}</label>`).join('')}
    ${[['hol', 'Vacances scolaires', EVC.hol], ['fer', 'Fêtes et fériés', EVC.fer], ['anniv', 'Anniversaires', EVC.anniv], ['conge', 'Mes congés', EVC.conge], ...(VDI.on ? [['vdi', 'Échéances VDI', EVC.vdi]] : [])].map(([f, n, c]) => `<label class="chk"><input type="checkbox" class="check" ${f === 'vdi' ? (S.filters.vdi !== false ? 'checked' : '') : S.filters[f] ? 'checked' : ''} data-act="filt" data-f="${f}" style="accent-color:${c}">${n}</label>`).join('')}
    <div class="f" style="margin-top:8px">Zone scolaire${sel('zone', S.zone, ZONES, v => { S.zone = v; save(); render(); })}</div>
    <button class="btn sm" data-act="addev" style="margin-top:8px">+ Anniversaire, événement ou congé</button>
    <p class="muted small" style="margin:6px 0 0">Vacances 2026-2027 d’après le calendrier officiel de l’Éducation nationale.</p></section>`;
}
function vMois() {
  const t = new Date(), m = S.month || [t.getFullYear(), t.getMonth()], first = new Date(m[0], m[1], 1), st = addDays(first, -((first.getDay() + 6) % 7));
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = addDays(st, i), k = key(d); if (i >= 35 && d.getMonth() !== m[1]) break;
    const h = S.filters.hol && holidayOn(k), ev = eventsOn(k), ts = dayTasks(k).filter(x => catOf(x.cat).show);
    cells.push(`<div class="mcell ${d.getMonth() !== m[1] ? 'out' : ''} ${k === TODAY() ? 'today' : ''} ${h ? 'hol' : ''}" data-cell="${k}"><div class="mhead"><button class="dn" data-act="goday" data-k="${k}" aria-label="Ouvrir le ${d.getDate()} ${MOIS[d.getMonth()]}">${d.getDate()}</button>${h && (h.a === k || d.getDay() === 1 || d.getDate() === 1) ? `<span class="small hideM" style="color:${EVC.hol}">${h.t}</span>` : ''}<button class="plus" data-act="addday" data-k="${k}" aria-label="Ajouter une tâche le ${d.getDate()}">+</button></div>${ev.slice(0, 2).map(e => e.kind === 'vdi' ? `<button type="button" class="ev" data-act="vdi" data-k="${e.k}" title="${esc(e.t)}" style="font:inherit;font-size:11px;display:block;max-width:100%;border:1px dashed ${e.c};text-align:left;cursor:pointer;background:color-mix(in srgb, ${e.c} 18%, var(--surf))">${vdiBadge}${esc(e.t.replace(/^VDI · /, ''))}</button>` : `<span class="ev" style="background:color-mix(in srgb, ${e.c} 18%, var(--surf))">${esc(e.t)}</span>`).join('')}${ts.slice(0, 1).map(x => `<span class="ev" style="background:color-mix(in srgb, ${catOf(x.cat).color} 16%, var(--surf))">${esc(x.title)}</span>`).join('')}<span class="bars">${ev.map(e => `<span style="flex:20;background:${e.c}"></span>`).join('')}${ts.map(x => `<span style="flex:${x.dur};background:${catOf(x.cat).color}"></span>`).join('')}</span></div>`);
  }
  return `<div class="top"><button class="ibtn" aria-label="Mois précédent" data-act="month" data-d="-1">‹</button><h1>${cap(MOIS[m[1]])} ${m[0]}</h1><button class="ibtn" aria-label="Mois suivant" data-act="month" data-d="1">›</button><span class="muted small hideM ml">Clique un jour pour y ajouter une tâche, son numéro pour l’ouvrir</span><button class="btn pri" data-act="add">${tr('add')}</button></div>
  <div class="row" style="align-items:flex-start"><section style="flex:999 1 520px;display:flex;flex-direction:column;gap:6px"><div class="mgrid muted small">${['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(x => `<span style="padding-left:4px">${x}</span>`).join('')}</div><div class="mgrid">${cells.join('')}</div></section>
  <div class="col" style="flex:1 1 240px">${upcomingCard()}${filtersPanel()}</div></div>`;
}
const upcomingCard = () => { const up = upcomingList(6, 120); return `<section class="card col" style="gap:8px"><div class="lbl">À venir</div>${up.map(x => `<div class="lineitem"><span class="bar" style="background:${x.c}"></span><span style="flex:1">${esc(x.t)}</span><span class="muted small">${x.i === 0 ? 'aujourd’hui' : 'J-' + x.i}</span></div>`).join('') || '<span class="muted">Rien de prévu.</span>'}</section>`; };
const curYear = () => S.year || new Date().getFullYear();
function vAnnee() {
  const y = curYear();
  const months = MOIS.map((n, mi) => {
    const f = new Date(y, mi, 1), lead = (f.getDay() + 6) % 7, len = new Date(y, mi + 1, 0).getDate(); let c = ''; for (let i = 0; i < lead; i++) c += '<span></span>';
    for (let d = 1; d <= len; d++) {
      const k = y + '-' + pad(mi + 1) + '-' + pad(d), h = S.filters.hol && holidayOn(k), ev = eventsOn(k), cg = ev.some(e => e.kind === 'conge'), fr = S.filters.fer && feries(y)[k], an = ev.some(e => e.kind === 'anniv'), wd = new Date(y, mi, d).getDay();
      c += `<button data-act="addday" data-k="${k}" title="${esc([h ? 'Vacances de ' + h.t : '', ...ev.map(e => e.t)].filter(Boolean).join(' · ') || 'Ajouter une tâche')}" style="background:${cg ? 'color-mix(in srgb,#A78BFA 40%,var(--surf))' : h ? 'color-mix(in srgb,#34D399 22%,var(--surf))' : 'transparent'};color:${fr ? '#EA580C' : wd === 0 || wd === 6 ? 'var(--mute)' : 'var(--ink)'};${fr ? 'box-shadow:inset 0 0 0 1.5px #FB923C;font-weight:700' : ''}${k === TODAY() ? ';outline:2px solid var(--accInk)' : ''}">${d}${an ? '<i></i>' : ''}</button>`;
    }
    return `<section class="card" style="padding:10px 12px"><button class="num" style="font-size:14px" data-act="gomonth" data-y="${y}" data-m="${mi}">${cap(n)}</button><div class="mini" style="margin-top:6px">${c}</div></section>`;
  });
  const conges = S.events.filter(e => e.type === 'conge' && (e.date.startsWith(String(y)) || (e.end || '').startsWith(String(y))));
  let jours = 0; conges.forEach(e => { let n = 0; for (let d = parseKey(e.date); key(d) <= (e.end || e.date) && n < 400; d = addDays(d, 1), n++) { const w = d.getDay(); if (d.getFullYear() === y && w && w !== 6 && !feries(y)[key(d)]) jours++; } });
  const ponts = Object.keys(feries(y)).filter(k => [2, 4].includes(parseKey(k).getDay())).sort().map(parseKey);
  return `<div class="top"><button class="ibtn" aria-label="Année précédente" data-act="year" data-d="-1">‹</button><h1>${y}</h1><button class="ibtn" aria-label="Année suivante" data-act="year" data-d="1">›</button>
    <span class="row muted small hideM" style="gap:12px;margin-left:12px"><span><span class="dot" style="background:color-mix(in srgb,#34D399 40%,var(--surf))"></span> Vacances zone ${S.zone}</span><span><span class="dot" style="background:#A78BFA"></span> Mes congés</span><span style="color:#EA580C">Férié</span><span><span class="dot" style="width:6px;height:6px;background:#F472B6"></span> Anniversaire</span></span><button class="btn pri ml" data-act="add">${tr('add')}</button></div>
  <div class="row" style="align-items:flex-start"><div class="ygrid" style="flex:999 1 560px">${months.join('')}</div>
  <div class="col" style="flex:1 1 240px"><section class="card col" style="gap:8px"><div class="lbl">Mes congés ${y}</div><div><span class="num" style="font-size:30px">${jours}</span> <span class="muted">jours ouvrés posés</span></div>${conges.map(e => `<div class="small">${esc(e.title)} <span class="muted">· ${parseKey(e.date).getDate()} ${MC[parseKey(e.date).getMonth()]}${e.end && e.end !== e.date ? ' → ' + parseKey(e.end).getDate() + ' ' + MC[parseKey(e.end).getMonth()] : ''}</span></div>`).join('')}${ponts.length ? `<div class="muted small">Ponts possibles : ${ponts.map(d => JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MC[d.getMonth()]).join(', ')}</div>` : ''}<button class="btn sm" data-act="addev" data-type="conge">+ Poser des congés</button></section>${filtersPanel()}</div></div>
  <p class="muted small" style="margin:0">Clique un jour pour y ajouter une tâche, le nom d’un mois pour l’ouvrir.</p>`;
}
function vObjectifs() {
  const T = TODAY(), days = [...Array(14)].map((_, i) => key(addDays(new Date(), i - 13)));
  return `<div class="top"><h1>${tr('objectifs')}</h1></div><div class="grid2">
  <section class="card col" style="gap:12px"><div class="top"><h2>Objectifs</h2><button class="btn sm ml" data-act="newgoal">+ Objectif</button></div>
    ${S.goals.map(g => { const done = g.parts.filter(p => { const t = findTask(p.taskId); return t && t.status === 'faite'; }).length, placed = g.parts.filter(p => p.taskId && findTask(p.taskId)).length; return `<div class="col" style="gap:8px;border-top:1px solid var(--line);padding-top:10px"><div class="top"><b>${esc(g.title)}</b><span class="muted small ml">avant le ${parseKey(g.due).getDate()} ${MOIS[parseKey(g.due).getMonth()]}</span></div><div style="height:8px;border-radius:4px;background:var(--line)"><div style="width:${done / Math.max(1, g.parts.length) * 100}%;height:8px;border-radius:4px;background:var(--acc)"></div></div>${g.parts.map(p => { const t = findTask(p.taskId); return `<div class="top small" style="justify-content:space-between"><span>${esc(p.t)} <span class="muted">· ${dur(p.d)}</span></span><span class="${t ? 'link' : 'muted'}">${t ? (t.status === 'faite' ? 'faite' : dayLabel(t.date) + ' ' + hm(t.start)) : 'à placer'}</span></div>`; }).join('')}<div class="row" style="gap:8px">${placed < g.parts.length ? `<button class="btn sm pri" data-act="spread" data-id="${g.id}">Répartir dans mon planning</button>` : '<span class="muted small">Toutes les étapes sont planifiées.</span>'}<button class="btn sm ml" data-act="delgoal" data-id="${g.id}">Supprimer</button></div></div>`; }).join('') || '<p class="muted" style="margin:0">Un objectif se découpe en étapes, que Tempo place sur tes meilleurs créneaux avant l’échéance.</p>'}</section>
  <section class="card col" style="gap:12px"><div class="top"><h2>Habitudes et séries</h2><button class="btn sm ml" data-act="newhabit">+ Habitude</button></div>
    ${S.habits.map(h => `<div class="col" style="gap:6px;border-top:1px solid var(--line);padding-top:10px"><div class="top"><label class="chk"><input type="checkbox" class="check" ${h.days[T] ? 'checked' : ''} data-act="habit" data-id="${h.id}"><b>${esc(h.name)}</b></label><span class="num ml" style="font-size:18px">${streak(h)} <span class="muted small">jours d’affilée</span></span><button class="ibtn" data-act="delhabit" data-id="${h.id}" aria-label="Supprimer l’habitude ${esc(h.name)}">✕</button></div><div class="hb" aria-label="14 derniers jours">${days.map(k => `<span title="${k}" style="${h.days[k] ? 'background:var(--acc)' : ''}"></span>`).join('')}</div></div>`).join('') || '<p class="muted" style="margin:0">Coche chaque jour ce que tu veux ancrer : lecture, sport, méditation…</p>'}</section></div>`;
}
const SCOPES = [{ v: 'all', label: 'Tout le planning, avec les détails' }, { v: 'cats', label: 'Seulement certaines catégories' }, { v: 'busy', label: 'Seulement les créneaux pris, sans détail' }];
let shareDraft = { scope: 'busy', cats: [] };
function vPartage() {
  const live = API.ok && S.user;
  return `<div class="top"><h1>${tr('partage')}</h1></div><div class="grid2 masonry">
  ${peopleCard()}
  ${groupsCard()}
  ${calCard()}
  <section class="card col" style="gap:12px"><h2>Partager mon planning</h2>
    <form data-form="share" class="col" style="gap:12px">
      <label class="f">Avec qui<input class="inp" name="email" type="email" maxlength="200" ${live ? 'required' : ''} placeholder="prenom@exemple.fr" autocomplete="email"></label>
      <div class="f">Ce que la personne voit${sel('scope', shareDraft.scope, SCOPES, v => { shareDraft.scope = v; render(); })}</div>
      ${shareDraft.scope === 'cats' ? `<div class="chips" role="group" aria-label="Catégories partagées">${S.cats.map(c => `<button type="button" data-act="sharecat" data-id="${c.id}" aria-pressed="${shareDraft.cats.includes(c.id)}"><span class="dot" style="background:${c.color};margin-right:6px"></span>${esc(c.name)}</button>`).join('')}</div>` : ''}
      <p class="muted small" style="margin:0">${shareDraft.scope === 'busy' ? 'La personne voit seulement « occupé » sur tes créneaux : idéal pour trouver un moment commun sans rien dévoiler.' : shareDraft.scope === 'cats' ? 'Seules les tâches des catégories choisies sont visibles, avec leur titre et leur horaire.' : 'La personne voit toutes tes tâches, leur titre, leur horaire et leur catégorie. Lecture seule.'}</p>
      <div class="row" style="gap:8px">${live ? '<button class="btn pri">Partager par e-mail</button>' : ''}<button type="button" class="btn${live ? '' : ' pri'}" data-act="shareics">Exporter ce partage en .ics</button></div>
      ${live ? '' : `<p class="small" style="margin:0;color:var(--ink2)">${API.ok ? 'Connecte-toi pour partager par lien, mis à jour en direct.' : 'Le partage par lien en direct arrive quand le serveur est branché. En attendant, l’export .ics fonctionne avec Google Agenda, Outlook et Apple Calendrier.'}</p>`}
    </form></section>
  <section class="card col" style="gap:10px"><h2>Partages actifs</h2>${S.shares.length ? S.shares.map(s => `<div class="set"><div class="grow"><b>${esc(s.email)}</b><div class="muted small">${esc((SCOPES.find(x => x.v === s.scope) || {}).label || '')}${s.scope === 'cats' ? ' : ' + s.cats.map(c => esc(catOf(c).name)).join(', ') : ''}</div></div><button class="btn sm" data-act="unshare" data-id="${s.id}">Arrêter</button></div>`).join('') : '<p class="muted" style="margin:0">Aucun partage pour l’instant.</p>'}
    <div style="border-top:1px solid var(--line);padding-top:10px" class="small ink2">Pour envoyer <b>une seule tâche</b> sans partager ton planning : ouvre la tâche puis « Envoyer à quelqu’un ». La personne reçoit le créneau par e-mail et peut l’accepter, même sans compte.</div></section>
  <section class="card col" style="gap:10px"><h2>Tâches reçues</h2>${S.inbox.map(x => `<div class="set"><div class="grow"><b>${esc(x.title)}</b><div class="muted small">de ${esc(x.from)} · ${dayLabel(x.date)} ${hm(x.start)} · ${dur(x.dur)}${x.msg ? ' · « ' + esc(x.msg) + ' »' : ''}</div></div><button class="btn sm pri" data-act="accept" data-id="${x.id}">Accepter</button><button class="btn sm" data-act="decline" data-id="${x.id}">Refuser</button></div>`).join('') || '<p class="muted" style="margin:0">Aucune tâche en attente.</p>'}</section>
  <section class="card col" style="gap:10px"><h2>Tâches envoyées</h2>${S.sent.slice(-8).reverse().map(x => `<div class="set"><div class="grow"><b>${esc(x.title)}</b><div class="muted small">à ${esc(x.to)} · ${dayLabel(x.date)} ${hm(x.start)}${x.assign ? ' · confiée' : ''}</div></div><span class="tag">${x.status === 'accepted' ? 'acceptée' : x.status === 'declined' ? 'refusée' : x.via === 'mail' ? 'envoyée par ta messagerie' : 'en attente'}</span></div>`).join('') || '<p class="muted" style="margin:0">Rien d’envoyé pour l’instant.</p>'}</section></div>`;
}
const remLabel = m => m % 1440 === 0 ? (m === 1440 ? 'la veille' : m / 1440 + ' jours avant') : m >= 60 && m % 60 === 0 ? m / 60 + ' h avant' : m >= 60 ? Math.floor(m / 60) + ' h ' + pad(m % 60) + ' avant' : m + ' min avant';
const REM_PRESETS = [5, 15, 30, 60, 180, 1440, 2880];
const NTYPES = [['rappels', 'Rappels de mes tâches', 'Ceux que tu choisis pour chaque tâche (15 min, 1 h, la veille…)'], ['debut', 'Début d’une tâche', 'À l’heure prévue'], ['fin', 'Fin imminente', '5 minutes avant la fin d’une tâche ou du minuteur'], ['depart', 'Heure de départ', 'Quand il faut partir pour une tâche avec trajet'], ['matin', 'Résumé du matin', 'Le programme du jour, au lever'], ['bilan', 'Bilan de la semaine', 'Le dimanche à 18 h, avec des confettis si tu as tout fait'], ['retard', 'Tâches en retard', 'Un rappel à 18 h s’il reste des tâches à reporter'], ['urgent', 'Tâche urgente pas faite', 'Tempo la replace sur le prochain créneau libre et te prévient'], ['anniv', 'Anniversaires', 'Selon le délai choisi plus bas'], ['foyer', 'Créneaux pris par mes proches', 'Quand un proche prend un nouveau créneau']];
const PLUS_N = ['depart', 'matin', 'bilan', 'foyer']; // notifications réservées à tempo+
const MATIN = () => S.notif.matinAt != null ? S.notif.matinAt : WAKE() + 15; // heure du résumé du jour
const notifOn = k => (!PLUS_N.includes(k) || isPlus()) && (S.notif.types || {})[k] !== false;
const REM = [{ v: '0', label: 'Aucun rappel' }, { v: '15', label: '15 min avant' }, { v: '60', label: '1 h avant' }, { v: '15,60', label: '1 h et 15 min avant' }, { v: '1440', label: 'La veille' }];
function timeOptions(from, to, step) { const o = []; for (let m = from; m <= to; m += step) o.push({ v: m, label: hm(m) }); return o; }
function vReglages() {
  const sw = (on, act, extra) => `<button class="switch" role="switch" aria-checked="${!!on}" data-act="${act}" ${extra || ''}></button>`;
  const np = 'Notification' in window ? Notification.permission : 'unsupported';
  return `<div class="top"><h1>${tr('reglages')}</h1></div><div class="grid2 masonry">
  <section class="card"><h2>Application</h2>
    <div class="set"><span class="grow">${standalone() ? 'Tempo est installé sur cet appareil' : 'Installer Tempo sur cet appareil'}<div class="muted small">Une icône sur ton écran d’accueil ou ton bureau, et Tempo s’ouvre comme une vraie application, même hors ligne.</div></span>${standalone() ? '' : '<button class="btn sm pri" data-act="install">Installer</button>'}</div>
    <div class="set"><span class="grow">Dicter une tâche<div class="muted small">Bouton micro ou touche V : « Dentiste jeudi 14 h, rappel la veille ».</div></span><button class="btn sm" data-act="voice">Essayer</button></div>
    <div class="set"><span class="grow">Aide, guide et questions fréquentes</span><a class="btn sm" href="${S.lang === 'en' ? '/en/faq' : '/faq'}">Ouvrir</a></div></section>
  <section class="card"><h2>Compte et données</h2>
    <div class="set"><span class="av">${S.user ? esc((S.user.name || '?')[0].toUpperCase()) : '?'}</span><div class="grow"><b>${S.user ? esc(S.user.name) : 'Sans compte'}</b><div class="muted small">${S.user ? esc(S.user.email) + ' · ' + (isPlus() ? SUBN[S.user.sub && S.user.sub.kind] || 'tempo+' : 'Gratuit') : 'Tes données restent sur cet appareil.'}</div></div><a class="btn sm ${S.user ? '' : 'pri'}" href="#compte">${S.user ? 'Mon compte' : 'Créer mon compte'}</a></div>
    <div class="set"><span class="grow">Sauvegarde complète (.json)</span><button class="btn sm" data-act="exportjson">Télécharger</button><label class="btn sm" style="cursor:pointer">Restaurer<input type="file" accept="application/json,.json" data-act="importjson" class="sr"></label></div>
    <div class="set"><span class="grow">Exporter mon planning (.ics)</span><button class="btn sm" data-act="ics">Télécharger</button></div>
    <div class="set"><span class="grow">Importer un agenda (.ics de Google, Outlook, Apple)<div class="muted small">Événements, répétitions et listes de tâches (VTODO) compris.</div></span><label class="btn sm" style="cursor:pointer">Choisir un fichier<input type="file" accept="text/calendar,.ics" data-act="importics" class="sr"></label></div>
    <div class="set"><span class="grow">Importer depuis Todoist, TickTick ou un tableur (.csv)<div class="muted small">Todoist : Paramètres › Sauvegardes, ou « Exporter en CSV » sur un projet. TickTick : Paramètres › Compte › Générer une sauvegarde. Les tâches sans date sont placées sur tes meilleurs créneaux.</div></span><label class="btn sm" style="cursor:pointer">Choisir un fichier<input type="file" accept=".csv,text/csv" data-act="importcsv" class="sr"></label></div>
    <div class="set"><span class="grow">${DEMO ? 'Tu es en mode exemple' : 'Voir un exemple de planning'}<div class="muted small">${DEMO ? 'Les données affichées sont fictives.' : 'Une copie de démonstration : ton planning n’est ni modifié ni effacé.'}</div></span><button class="btn sm" data-act="${DEMO ? 'exitdemo' : 'sample'}">${DEMO ? 'Revenir à mon planning' : 'Voir l’exemple'}</button></div>
    <div class="set"><span class="grow" style="color:#F87171">Effacer toutes mes données de cet appareil</span><button class="btn sm" data-act="wipe">Effacer</button></div></section>
  <section class="card"><h2>Apparence</h2>
    <div class="set"><span class="grow">Thème</span><div style="width:220px">${sel('theme2', S.theme, THEMEOPTS(), setTheme)}</div></div>
    <div class="set"><span class="grow">Couleur de mise en avant</span><div class="sw">${ACCENTS.map((x, i) => `<button aria-label="${x.n}" aria-pressed="${i === S.accent}" style="background:${x.c}" data-act="accent" data-i="${i}"></button>`).join('')}</div></div>
    <div class="set"><span class="grow">Taille du texte</span><div style="width:160px">${sel('size', S.a11y.size, [90, 100, 110, 120, 130].map(v => ({ v, label: v + ' %' })), v => { S.a11y.size = +v; save(true); render(); })}</div></div>
    <div class="set"><span class="grow">Mode daltonien (motifs sur les catégories)</span>${sw(S.a11y.cb, 'cb')}</div>
    <div class="set"><span class="grow">Langue</span><div style="width:200px">${sel('lang', S.lang, [{ v: 'fr', label: 'Français' }, { v: 'en', label: 'English' }], v => { S.lang = v; save(true); location.reload(); })}</div></div></section>
  <section class="card"><div class="top"><h2>Catégories</h2><button class="btn sm ml" data-act="newcat">+ Catégorie</button></div>${S.cats.map(c => `<div class="set"><span class="dot" style="background:${c.color};width:22px;height:22px;border-radius:7px"></span><span class="grow">${esc(c.name)}</span><button class="btn sm" data-act="editcat" data-id="${c.id}">Modifier</button></div>`).join('')}</section>
  ${bookCard()}
  ${syncCard()}
  ${mailCard()}
  ${trafficCard()}
  <section class="card"><h2>Mon rythme et mes rappels</h2>
    <div class="set"><span class="grow">Lever</span><div style="width:130px">${sel('wake', S.rhythm.wake, timeOptions(300, 660, 15), v => { S.rhythm.wake = +v; save(); render(); })}</div></div>
    <div class="set"><span class="grow">Coucher</span><div style="width:130px">${sel('bed', S.rhythm.bed, timeOptions(1200, 1440, 15).map(o => ({ ...o, label: o.v === 1440 ? '00:00' : o.label })), v => { S.rhythm.bed = +v; save(); render(); })}</div></div>
    ${mealsCfg().map((m, i) => `<div class="set"><span class="grow">${MEALS_DEF[i][2]}</span><div class="row" style="gap:8px;flex-wrap:nowrap"><div style="width:110px">${sel('meal' + i, m.s, timeOptions(i === 0 ? 300 : i === 1 ? 600 : 1020, i === 0 ? 600 : i === 1 ? 900 : 1320, 15), v => { const c = mealsCfg().map(x => ({ ...x })); c[i].s = +v; S.rhythm.meals = c; save(); render(); })}</div><div style="width:130px">${sel('meald' + i, m.d, [{ v: 0, label: 'Pas de repas' }, { v: 15, label: '15 min' }, { v: 30, label: '30 min' }, { v: 45, label: '45 min' }, { v: 60, label: '1 h' }, { v: 90, label: '1 h 30' }], v => { const c = mealsCfg().map(x => ({ ...x })); c[i].d = +v; S.rhythm.meals = c; save(); render(); })}</div></div></div>`).join('')}
    <div class="muted small" style="padding:4px 0 8px">Tempo ne propose jamais de tâche pendant tes repas. Choisis « Pas de repas » pour libérer ce créneau.</div>
    <div class="lbl" style="margin-top:14px">Notifications que je veux recevoir</div>
    ${NTYPES.map(([k, t, d]) => PLUS_N.includes(k) && !isPlus() ? `<div class="set"><span class="grow">${t} ${PLUSB}<div class="muted small">${d}</div></span><a class="btn sm" href="#offres">Débloquer</a></div>` : `<div class="set"><span class="grow">${t}${PLUS_N.includes(k) ? ' ' + PLUSB : ''}<div class="muted small">${d}</div></span><button type="button" class="switch" role="switch" aria-checked="${notifOn(k)}" data-act="ntype" data-k="${k}" aria-label="${t}"></button></div>`).join('')}
    <div class="set"><span class="grow">Rappel par défaut des nouvelles tâches</span><div style="width:210px">${sel('defrem', String(S.notif.def ?? 15).replace(/^$/, '0'), REM, v => { S.notif.def = v; save(); render(); })}</div></div>
    ${isPlus() && notifOn('matin') ? `<div class="set"><span class="grow">Heure du résumé du jour<div class="muted small">Ta journée en une notification, avec son image : nombre de tâches, premier rendez-vous, créneau libre.</div></span><div style="width:210px">${sel('matinat', S.notif.matinAt == null ? -1 : S.notif.matinAt, [{ v: -1, label: 'Au réveil (' + hm(WAKE() + 15) + ')' }, ...[...Array(10)].map((_, i) => ({ v: 330 + i * 30, label: hm(330 + i * 30) }))], v => { S.notif.matinAt = +v < 0 ? null : +v; save(); render(); toast(+v < 0 ? 'Résumé du jour au réveil' : 'Résumé du jour à ' + hm(+v)); })}</div></div>` : ''}
    <div class="set"><span class="grow">Rappel des anniversaires</span><div style="width:210px">${sel('bday', S.notif.birthdays, [{ v: 0, label: 'Le jour même' }, { v: 1, label: 'La veille' }, { v: 3, label: '3 jours avant' }, { v: 7, label: 'Une semaine avant' }], v => { S.notif.birthdays = +v; save(); render(); })}</div></div>
    ${pushRow(np)}</section>
  <section class="card"><h2>À propos</h2><p class="ink2" style="margin:8px 0">Tempo fonctionne d’abord sur ton appareil : rien ne part sur Internet sans compte. Aucun traceur publicitaire, aucune police ou ressource chargée depuis un autre site.</p><p class="muted small" style="margin:0">Polices Inter et Space Grotesk sous licence SIL Open Font License 1.1.</p></section></div>`;
}

// ---------------------------------------------------------------- statistiques (sans IA : uniquement du calcul)
function doneIn(fromK, toK) { return S.tasks.filter(t => !t.rec && t.status === 'faite' && t.date >= fromK && t.date <= toK); }

// ---- Statistiques complémentaires : sommeil, charge, catégories, bilan (calculs locaux, sans IA)
const daysBack = n => { const out = []; for (let i = n - 1; i >= 0; i--) out.push(key(addDays(new Date(), -i))); return out; };
const sleepOf = k => { const nx = key(addDays(parseKey(k), 1)); return (1440 - BEDk(k)) + WAKEk(nx); }; // nuit de k à k+1, d'après tes horaires
function barChart(vals, W, opts) {
  const CH = 130, n = vals.length, bw = (W - 34) / n, max = Math.max(opts.min || 1, ...vals.map(v => v.v));
  const ref = opts.ref != null ? `<line x1="30" x2="${W}" y1="${CH - opts.ref / max * (CH - 10)}" y2="${CH - opts.ref / max * (CH - 10)}" stroke="var(--mute)" stroke-dasharray="4 4"/><text x="${W}" y="${CH - opts.ref / max * (CH - 10) - 4}" text-anchor="end" style="paint-order:stroke;stroke:var(--surf);stroke-width:4px;fill:var(--ink2)">${opts.refLabel}</text>` : '';
  return `<svg class="chart" viewBox="0 0 ${W} ${CH + 22}" width="100%" role="img" aria-label="${opts.aria}"><line x1="30" y1="${CH}" x2="${W}" y2="${CH}" stroke="var(--line2)"/><text x="0" y="12">${opts.fmt(max)}</text><text x="0" y="${CH}">0</text>
    ${vals.map((v, i) => { const h = Math.max(v.v ? 3 : 0, v.v / max * (CH - 10)), x = 34 + i * bw; return `<g data-tip="${esc(v.tip)}"><rect x="${x}" y="0" width="${bw}" height="${CH}" fill="transparent"/><rect x="${x + 1}" y="${CH - h}" width="${Math.max(2, bw - 2)}" height="${h}" rx="${Math.min(4, bw / 3)}" fill="${v.hot ? 'var(--accInk)' : 'color-mix(in srgb, var(--accInk) 55%, var(--surf))'}"/></g>`; }).join('')}
    ${ref}${vals.map((v, i) => v.lab ? `<text x="${34 + i * bw + bw / 2}" y="${CH + 15}" text-anchor="middle">${v.lab}</text>` : '').join('')}</svg>`;
}
function loadCard(range, W) {
  const ks = daysBack(Math.min(range, 28)), vals = ks.map((k, i) => { const l = Math.round(load(k) * 100), d = parseKey(k); return { v: l, hot: l >= 85, tip: `${cap(JOURSL[d.getDay()])} ${d.getDate()} ${MC[d.getMonth()]} · charge ${l} %`, lab: ks.length <= 7 || i % 7 === 0 ? d.getDate() + ' ' + MC[d.getMonth()] : '' }; });
  const avg = Math.round(vals.reduce((a, v) => a + v.v, 0) / vals.length), over = vals.filter(v => v.hot).length;
  const byWd = [0, 0, 0, 0, 0, 0, 0], cnt = [0, 0, 0, 0, 0, 0, 0]; daysBack(range).forEach(k => { const w = parseKey(k).getDay(); byWd[w] += load(k); cnt[w]++; });
  const top = byWd.map((v, i) => [cnt[i] ? v / cnt[i] : 0, i]).sort((a, b) => b[0] - a[0])[0];
  return `<h2>Charge de travail</h2><div class="row small ink2" style="gap:14px"><span><b class="num" style="font-size:20px;color:var(--ink)">${avg} %</b> en moyenne</span><span><b style="color:var(--ink)">${over}</b> jour(s) au-dessus de 85 %</span><span>Jour le plus chargé : <b style="color:var(--ink)">${JOURSL[top[1]]}</b></span></div>
    ${barChart(vals, W, { aria: 'Charge de travail par jour', fmt: v => v + ' %', min: 100, ref: 85, refLabel: 'seuil 85 %' })}<p class="muted small" style="margin:0">Charge = temps planifié (tâches et trajets) par rapport à ton temps disponible de la journée.</p>`;
}
function sleepCard(range, W) {
  const ks = daysBack(Math.min(range, 28)).map(k => key(addDays(parseKey(k), -1))), sl = ks.map(sleepOf);
  const avg = sl.reduce((a, b) => a + b, 0) / sl.length, short = sl.filter(x => x < 420).length;
  const beds = ks.map(BEDk), mb = beds.reduce((a, b) => a + b, 0) / beds.length, sd = Math.round(Math.sqrt(beds.reduce((a, b) => a + (b - mb) ** 2, 0) / beds.length));
  const vals = ks.map((k, i) => { const d = parseKey(k); return { v: sl[i], hot: sl[i] < 420, tip: `Nuit du ${d.getDate()} ${MC[d.getMonth()]} · ${dur(sl[i])} (coucher ${hm(BEDk(k) % 1440)})`, lab: ks.length <= 7 || i % 7 === 0 ? d.getDate() + ' ' + MC[d.getMonth()] : '' }; });
  return `<h2>Sommeil</h2><div class="row small ink2" style="gap:14px"><span><b class="num" style="font-size:20px;color:var(--ink)">${dur(Math.round(avg))}</b> par nuit</span><span><b style="color:var(--ink)">${short}</b> nuit(s) de moins de 7 h</span><span>Régularité du coucher : <b style="color:var(--ink)">${sd <= 15 ? 'très régulière' : sd <= 45 ? 'assez régulière' : 'irrégulière'}</b></span></div>
    ${barChart(vals, W, { aria: 'Durée de sommeil par nuit', fmt: v => Math.round(v / 60) + ' h', min: 540, ref: 420, refLabel: '7 h' })}<p class="muted small" style="margin:0">D’après tes horaires de lever et de coucher (Réglages et modifications jour par jour). Les nuits courtes sont mises en avant.</p>`;
}
function catTable(byCat, total, done, planned) {
  if (!byCat.length) return '';
  return `<table class="data"><thead><tr><th>Catégorie</th><th class="n">Réalisé</th><th class="n">Part</th><th class="n">Tâches</th><th class="n">Moy. / tâche</th></tr></thead><tbody>${byCat.map(x => { const n = done.filter(t => t.cat === x.c.id).length; return `<tr><td><span class="dot" style="background:${x.c.color}"></span> ${esc(x.c.name)}</td><td class="n">${dur(x.m)}</td><td class="n">${Math.round(x.m / Math.max(1, total) * 100)} %</td><td class="n">${n}</td><td class="n">${dur(Math.round(x.m / Math.max(1, n)))}</td></tr>`; }).join('')}</tbody></table>`;
}
function bilanCard(range, from, T, done, total, byCat, fams) {
  const prevFrom = key(addDays(parseKey(from), -range)), prevTo = key(addDays(parseKey(from), -1));
  const prev = doneIn(prevFrom, prevTo).reduce((a, t) => a + (t.real || (t.allDay ? 0 : t.dur)), 0);
  const delta = prev ? Math.round((total - prev) / prev * 100) : null;
  const ks = daysBack(range), avgLoad = Math.round(ks.reduce((a, k) => a + load(k), 0) / ks.length * 100);
  const sl = ks.map(k => sleepOf(key(addDays(parseKey(k), -1)))), avgSl = sl.reduce((a, b) => a + b, 0) / sl.length;
  const shortCount = sl.filter(x => x < 420).length, under = fams.filter(f => f.gap > 0.15)[0], over = fams.filter(f => f.gap < -0.15)[0];
  const lines = [];
  lines.push(`Tu as réalisé <b>${dur(total)}</b> de travail sur ${range === 84 ? '12 semaines' : range + ' jours'}${delta != null ? `, soit <b>${delta >= 0 ? '+' : ''}${delta} %</b> par rapport à la période précédente` : ''}.`);
  if (byCat[0]) lines.push(`Ta catégorie principale est <b>${esc(byCat[0].c.name)}</b> (${Math.round(byCat[0].m / Math.max(1, total) * 100)} % de ton temps)${byCat[1] ? `, devant ${esc(byCat[1].c.name)}` : ''}.`);
  lines.push(`Ta charge moyenne est de <b>${avgLoad} %</b>${avgLoad >= 85 ? ' : c’est élevé, pense à alléger certaines journées' : avgLoad < 40 ? ' : il te reste de la marge' : ' : un bon équilibre'}.`);
  lines.push(`Tu dors en moyenne <b>${dur(Math.round(avgSl))}</b> par nuit${shortCount ? `, avec ${shortCount} nuit(s) de moins de 7 h` : ''}.`);
  if (under) lines.push(`Tu sous-estimes surtout « ${esc(under.title)} » (<b>+${Math.round(under.gap * 100)} %</b>) : Tempo prévoit déjà plus de temps pour cette tâche.`);
  if (over) lines.push(`« ${esc(over.title)} » te prend moins de temps que prévu (${Math.round(over.gap * 100)} %).`);
  return `<section class="card col bilan" style="gap:8px;margin-bottom:16px"><h2>Bilan</h2><ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px" class="ink2">${lines.map(l => `<li>${l}</li>`).join('')}</ul></section>`;
}
function vStats() {
  const range = S.statsRange, T = TODAY(), from = key(addDays(new Date(), -(range - 1)));
  const done = doneIn(from, T), planned = S.tasks.filter(t => !t.rec && t.date >= from && t.date <= T);
  const total = done.reduce((a, t) => a + (t.real || (t.allDay ? 0 : t.dur)), 0);
  const byCat = S.cats.map(c => ({ c, m: done.filter(t => t.cat === c.id).reduce((a, t) => a + (t.real || (t.allDay ? 0 : t.dur)), 0) })).filter(x => x.m > 0).sort((a, b) => b.m - a.m);
  const withReal = done.filter(t => t.real && t.est);
  const ok = withReal.filter(t => Math.abs(t.real - t.est) / t.est <= 0.15).length;
  const fam = {}; withReal.forEach(t => { const f = family(t.title); (fam[f] = fam[f] || { title: t.title, n: 0, est: 0, real: 0 }); fam[f].n++; fam[f].est += t.est; fam[f].real += t.real; });
  const fams = Object.values(fam).filter(f => f.n >= 1).map(f => ({ ...f, gap: (f.real - f.est) / f.est })).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap)).slice(0, 8);
  const weeks = []; const mon = addDays(new Date(), -((new Date().getDay() + 6) % 7));
  for (let i = 11; i >= 0; i--) { const a = addDays(mon, -7 * i), b = addDays(a, 6); weeks.push({ a, m: doneIn(key(a), key(b)).reduce((s, t) => s + (t.real || (t.allDay ? 0 : t.dur)), 0) }); }
  const maxCat = Math.max(1, ...byCat.map(x => x.m)), maxW = Math.max(60, ...weeks.map(w => w.m));
  const mainEl = $('#main'), cs = mainEl ? getComputedStyle(mainEl) : null, inner = mainEl ? mainEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : 900;
  const cols = Math.max(1, Math.floor((inner + 16) / 346)), W = Math.max(280, Math.round((inner - 16 * (cols - 1)) / cols - 38)), Wf = Math.max(280, Math.round(inner - 38)), BH = 22;
  const catChart = byCat.length ? `<svg class="chart" viewBox="0 0 ${W} ${byCat.length * (BH + 10)}" width="100%" role="img" aria-label="Temps réalisé par catégorie">${byCat.map((x, i) => { const w = Math.max(4, (W - 200) * x.m / maxCat), yy = i * (BH + 10); return `<g data-tip="${esc(x.c.name)} · ${dur(x.m)} · ${Math.round(x.m / total * 100)} %"><text x="0" y="${yy + 15}" class="val">${esc(x.c.name)}</text><rect x="110" y="${yy}" width="${w}" height="${BH}" rx="4" fill="${x.c.color}"/><text x="${116 + w}" y="${yy + 15}">${dur(x.m)} · ${Math.round(x.m / total * 100)} %</text></g>`; }).join('')}</svg>` : '<div class="empty">Termine des tâches pour voir où passe ton temps.</div>';
  const CH = 150, bw = (W - 40) / 12;
  const weekChart = `<svg class="chart" viewBox="0 0 ${W} ${CH + 24}" width="100%" role="img" aria-label="Heures réalisées par semaine sur 12 semaines"><line x1="30" y1="${CH}" x2="${W}" y2="${CH}" stroke="var(--line2)"/><text x="0" y="12">${Math.round(maxW / 60)} h</text><text x="0" y="${CH}">0</text>${weeks.map((w, i) => { const h = w.m / maxW * (CH - 10), x = 34 + i * bw; return `<g data-tip="Semaine du ${w.a.getDate()} ${MC[w.a.getMonth()]} · ${dur(w.m)}"><rect x="${x}" y="0" width="${bw - 2}" height="${CH}" fill="transparent"/><rect x="${x + 4}" y="${CH - Math.max(h, w.m ? 3 : 0)}" width="${bw - 10}" height="${Math.max(h, w.m ? 3 : 0)}" rx="4" fill="var(--acc)" opacity="${i === 11 ? 1 : 0.7}"/>${i % 2 === 1 || i === 11 ? `<text x="${x + bw / 2 - 1}" y="${CH + 16}" text-anchor="middle">${w.a.getDate()} ${MC[w.a.getMonth()]}</text>` : ''}</g>`; }).join('')}</svg>`;
  const maxG = Math.max(0.2, ...fams.map(f => Math.abs(f.gap))), mid = Wf / 2 + 60, half = Wf - mid - 70;
  const gapChart = fams.length ? `<svg class="chart" viewBox="0 0 ${Wf} ${fams.length * 30 + 20}" width="100%" role="img" aria-label="Écart entre durée estimée et durée réelle"><text x="${mid - 6}" y="10" text-anchor="end">plus rapide</text><text x="${mid + 6}" y="10">plus long</text><line x1="${mid}" y1="14" x2="${mid}" y2="${fams.length * 30 + 18}" stroke="var(--mute)"/>${fams.map((f, i) => { const w = Math.abs(f.gap) / maxG * half, yy = 20 + i * 30, pos = f.gap >= 0; return `<g data-tip="${esc(f.title)} · prévu ${dur(f.est / f.n)}, réel ${dur(f.real / f.n)} en moyenne (${f.n} fois)"><text x="0" y="${yy + 14}" class="val">${esc(f.title.length > 26 ? f.title.slice(0, 25) + '…' : f.title)}</text><rect x="${pos ? mid + 1 : mid - 1 - w}" y="${yy}" width="${Math.max(2, w)}" height="20" rx="4" fill="${pos ? '#E76624' : '#338CED'}"/><text x="${pos ? mid + w + 6 : mid - w - 6}" y="${yy + 14}" text-anchor="${pos ? 'start' : 'end'}">${pos ? '+' : '−'}${Math.round(Math.abs(f.gap) * 100)} %</text></g>`; }).join('')}</svg>` : '<div class="empty">Utilise Démarrer et Terminer pour comparer tes estimations au temps réel.</div>';
  const rate = planned.length ? Math.round(done.length / planned.length * 100) : 0;
  return `<div class="top"><h1>${tr('stats')}</h1><div class="seg ml" role="group" aria-label="Période">${[[7, '7 jours'], [30, '30 jours'], [84, '12 semaines']].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${range === v}">${l}</button>`).join('')}</div></div>
  <div class="row">${[[dur(total), 'de travail réalisé'], [done.length, 'tâches terminées'], [rate + ' %', 'des tâches prévues faites'], [withReal.length ? Math.round(ok / withReal.length * 100) + ' %' : '–', 'd’estimations justes (à 15 % près)']].map(([n, l]) => `<section class="card stat" style="flex:1 1 180px"><span class="num">${n}</span><span class="muted">${l}</span></section>`).join('')}</div>
  ${bilanCard(range, from, T, done, total, byCat, fams)}
  <div class="grid2">
    <section class="card col" style="gap:10px"><h2>Où passe ton temps</h2>${catChart}${catTable(byCat, total, done, planned)}</section>
    <section class="card col" style="gap:10px"><h2>Heures par semaine</h2>${weekChart}</section>
    <section class="card col" style="gap:10px">${loadCard(range, W)}</section>
    <section class="card col" style="gap:10px">${sleepCard(range, W)}</section>
    <section class="card col full" style="gap:10px"><div class="top"><h2>Estimé ou réel : où tu te trompes</h2><span class="muted small ml">en moyenne par type de tâche</span></div>${gapChart}
      ${fams.length ? `<details><summary class="small muted" style="cursor:pointer">Voir le tableau</summary><table class="data" style="margin-top:8px"><thead><tr><th>Tâche</th><th class="n">Fois</th><th class="n">Prévu</th><th class="n">Réel</th><th class="n">Écart</th></tr></thead><tbody>${fams.map(f => `<tr><td>${esc(f.title)}</td><td class="n">${f.n}</td><td class="n">${dur(f.est / f.n)}</td><td class="n">${dur(f.real / f.n)}</td><td class="n">${f.gap >= 0 ? '+' : '−'}${Math.round(Math.abs(f.gap) * 100)} %</td></tr>`).join('')}</tbody></table></details>` : ''}</section>
  </div>`;
}

// ---------------------------------------------------------------- fenêtres
let M = null;
const freeColors = () => PALETTE.filter(c => !S.cats.some(x => x.color.toLowerCase() === c.toLowerCase()));
function firstFree(k, d) { const b = busy(k), st = k === TODAY() ? Math.ceil((nowMin() + 10) / 15) * 15 : 540; for (let s = Math.max(st, 480); s + d <= BED() - 30; s += 15) if (!b.some(([x, y]) => s < y && s + d > x)) return s; return 600; }
function openTask(pre) {
  pre = pre || {};
  const t = pre.id ? findTask(pre.id) : null, master = t && (t.occ || t.parent) ? findTask(t.master || t.parent) : t && t.rec ? t : null;
  const defRem = String(S.notif.def ?? '15');
  M = t ? { kind: 'task', id: t.id, title: t.title, cat: t.cat, d: t.dur, allDay: !!t.allDay, userD: true, energy: t.energy, importance: t.importance, urgent: t.urgent, movable: t.movable, recurring: !!(master && master.rec), rec: master && master.rec ? { ...master.rec } : { freq: 'weekly', every: 1, days: [parseKey(t.date).getDay()], until: null }, scope: t.occ || t.parent ? 'one' : 'all', reminders: (t.reminders || []).join(',') || '0', with: (t.with || []).slice(), note: t.note || '', multi: !!(t.endDate && t.endDate > t.date), endDate: t.endDate || t.date, end: t.end != null ? t.end : Math.min(1425, t.start + t.dur), lieu: t.lieu, geo: t.geo || null, trajet: t.trajet, mode: 'manual', mday: t.date, mat: t.start, pick: 0, seq: t.seq }
    : { kind: 'task', id: null, title: pre.title || '', cat: S.cats[0] ? S.cats[0].id : null, d: pre.d || 30, allDay: false, userD: !!pre.d, energy: 'moyenne', importance: 2, urgent: undefined, movable: true, recurring: false, rec: { freq: 'weekly', every: 1, days: [parseKey(pre.day || TODAY()).getDay()], until: null }, reminders: defRem === '' ? '0' : defRem, with: [], note: '', multi: false, endDate: null, end: 420, lieu: '', geo: null, trajet: 0, mode: pre.at != null || pre.day ? 'manual' : 'sugg', mday: pre.day || TODAY(), mat: pre.at != null ? pre.at : null, pick: 0, seq: '0/0' };
  if (!t) { if (pre.lieu) { M.lieu = pre.lieu; M.geo = pre.geo || null; M.trajet = pre.trajet || 0; M.bookHint = pre.bookName || null; } applyMemo(); applyGuess(); const p = M.title && proposed(M.title, M.d); if (p && !pre.d) M.d = p.v; if (M.mat == null) M.mat = firstFree(M.mday, M.d); }
  renderModal();
}
function withField() {
  if (!PEO || !PEO.people.some(p => p.see) || !isPlus()) return '';
  const ppl = PEO.people.filter(p => p.see), gs = PEO.groups.filter(g => g.members.some(id => ppl.some(p => p.id === id)));
  const gOn = g => { const ids = g.members.filter(id => ppl.some(p => p.id === id)); return ids.length && ids.every(x => M.with.includes(x)); };
  return `<div class="f">Avec… <span class="muted small">(tâche commune, facultatif)</span><div class="chips withc" role="group" aria-label="Participants">${gs.map(g => `<button type="button" data-act="mwith" data-v="g:${g.id}" aria-pressed="${!!gOn(g)}">👥 ${esc(g.name)}</button>`).join('')}${ppl.map(p => `<button type="button" data-act="mwith" data-v="${esc(p.id)}" aria-pressed="${M.with.includes(p.id)}"><span class="dot" style="background:${pColor(p.id)};margin-right:6px"></span>${esc(p.name)}</button>`).join('')}</div>${M.with.length ? `<span class="muted small">Seules ces personnes verront la tâche et la recevront dans leur planning. ${M.mode === 'sugg' ? 'Les créneaux proposés tiennent compte de leurs disponibilités.' : ''}</span>` : ''}</div>`;
}
function commonStrip(k, s, d, ignore) {
  const a = WAKE(), b = BED(), L = m => ((clamp(m, a, b) - a) / (b - a) * 100).toFixed(2) + '%', W = (x, y) => ((clamp(y, a, b) - clamp(x, a, b)) / (b - a) * 100).toFixed(2) + '%';
  const me = { name: (S.user && S.user.name) || 'Moi', c: 'var(--acc)', iv: myIv(k).filter(x => !(ignore && false)) };
  const rows = [me, ...M.with.map(id => PEO.people.find(p => p.id === id)).filter(Boolean).map(p => ({ name: p.name, c: pColor(p.id), iv: peerIv(p, k) }))];
  const hit = r => r.iv.some(x => s < x.e && s + d > x.s);
  return `<div class="cstrip">${rows.map(r => `<div class="csr"><span class="csn" style="color:${r.c}">${esc(r.name)}</span><span class="csl${hit(r) ? ' bad' : ''}">${r.iv.map(x => `<i style="left:${L(x.s)};width:${W(x.s, x.e)};background:${r.c}"></i>`).join('')}<b style="left:${L(s)};width:${W(s, s + d)}"></b></span></div>`).join('')}
    <div class="top muted small" style="justify-content:space-between"><span>${hm(a)}</span><span>${rows.filter(hit).length ? '<span style="color:#EA580C">Pris : ' + rows.filter(hit).map(r => esc(r.name)).join(', ') + '</span>' : 'Tout le monde est libre'}</span><span>${hm(b)}</span></div>
    <button type="button" class="btn sm" data-act="mbig" style="align-self:flex-start">Voir en grand et choisir sur l’agenda commun</button></div>`;
}
function availStrip(k, s, d, ignore) {
  const b = busy(k, ignore);
  return `<div class="avail" aria-hidden="true">${b.map(([x, y, , n]) => `<div title="${esc(n)} ${hm(x)}–${hm(y)}" style="left:${pct(x)};width:${wpct(x, y)};background:var(--line2)"></div>`).join('')}<div style="left:${pct(s)};width:${wpct(s, s + d)};background:var(--acc);opacity:.85"></div></div><div class="top muted small" style="justify-content:space-between;margin-top:-8px"><span>${hm(WAKE())}</span><span>gris : déjà pris · couleur : ta tâche</span><span>${hm(BED())}</span></div>`;
}
function durOpts(cur) { const v = []; for (let m = 5; m <= 60; m += 5) v.push(m); for (let m = 75; m <= 240; m += 15) v.push(m); for (let m = 270; m <= 600; m += 30) v.push(m); if (cur && !v.includes(cur)) { v.push(cur); v.sort((a, b) => a - b); } return v.map(m => ({ v: m, label: dur(m) })); }
function timeSelOpts(k, d, ignore) {
  const b = busy(k, ignore), out = [];
  for (let m = WAKE(); m < BED(); m += 15) { const c = b.find(([x, y]) => m < y && m + d > x); out.push({ v: m, label: hm(m), meta: c ? 'pris · ' + c[3] : energyAt(m) >= 0.9 ? 'libre · énergie haute' : 'libre' }); }
  return out;
}
const CATOPTS = () => [...S.cats.map(c => ({ v: c.id, label: c.name, sw: c.color })), { sep: true }, { v: '__new', label: '+ Nouvelle catégorie' }];
function taskModal() {
  const p = M.title ? proposed(M.title, M.d) : null, ign = M.id ? (M.id.split('@')[0]) : null;
  const sl = M.mode === 'sugg' ? suggest(M.d, M.energy, ign, 7, M.importance) : []; M.slots = sl;
  const cf = M.allDay ? (x => x ? [x.start, x.start + x.dur, true, x.title] : null)(timed(M.mday).find(x => x.id !== M.id && x.master !== M.id)) : M.mode === 'manual' && conflict(M.mday, M.mat, M.d, M.id);
  const pick = M.mode === 'manual' ? { k: M.mday, s: M.mat } : sl[M.pick];
  const nc = M.newCat;
  const r = M.rec;
  const sw = (on, act, label, desc) => `<div class="set mset"><span class="grow">${label}${desc ? `<div class="muted small">${desc}</div>` : ''}</span><button type="button" class="switch" role="switch" aria-checked="${on}" data-act="${act}" aria-label="${label}"></button></div>`;
  const remShown = [...new Set([15, 60, 1440, ...remArr()])].sort((a, b) => a - b);
  const moreOn = M.more || M.allDay || M.multi || M.recurring || M.seqCustom || (M.seq && M.seq !== '0/0') || (M.with && M.with.length) || M.energy !== 'moyenne';
  const recap = pick ? [dayLabel(pick.k) + (M.allDay ? ', toute la journée' : ' ' + hm(pick.s) + ' → ' + hm(pick.s + M.d)), M.allDay || M.multi ? '' : dur(M.d), remArr().length ? (remArr().length > 1 ? 'rappels ' : 'rappel ') + remArr().slice().sort((a, b) => a - b).map(remLabel).join(', ') : 'sans rappel', M.lieu ? '📍 ' + M.lieu.split(',')[0] : ''].filter(Boolean).join(' · ') : 'Choisis un créneau';
  return `<form class="modal tm" data-form="task" aria-label="${M.id ? 'Modifier la tâche' : 'Nouvelle tâche'}"><div class="top"><h2>${M.id ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    ${M.id && (M.scope === 'one' || M.recurring) && findTask(M.id) && (findTask(M.id).occ || findTask(M.id).parent) ? `<div class="seg" role="group" aria-label="Portée de la modification"><button type="button" data-act="mscope" data-v="one" aria-pressed="${M.scope === 'one'}">Cette fois</button><button type="button" data-act="mscope" data-v="all" aria-pressed="${M.scope === 'all'}">Toute la série</button></div><button type="button" class="link small" style="align-self:flex-start;margin-top:-6px" data-act="series" data-id="${M.id}">Décaler toute la série d’un jour, changer l’adresse partout… →</button>` : ''}
    <section class="msec" aria-labelledby="ms1"><h3 id="ms1"><span aria-hidden="true">✏️</span> La tâche</h3>
    ${M.nlp && M.nlp.length ? `<div class="okline small" role="status">Compris : ${M.nlp.map(esc).join(' · ')}</div>` : ''}
    <label class="f">Titre<input class="inp" name="title" value="${esc(M.title)}" maxlength="120" required data-live="title" autocomplete="off" placeholder="Ex. Dentiste, Appeler la banque…"></label>
    ${M.guessHint ? `<div class="okline small" role="status">Deviné : ${esc(M.guessHint)} <button type="button" class="link" data-act="guessundo">Annuler</button></div>` : ''}
    ${M.memoHint ? `<div class="okline small" role="status">Rempli comme la dernière fois : ${esc(M.memoHint)} <button type="button" class="link" data-act="memoundo">Annuler</button></div>` : ''}
    ${M.bookHint ? `<div class="okline small" role="status">Adresse de « ${esc(M.bookHint)} » reprise de ton répertoire</div>` : ''}
    <div class="row" style="gap:10px"><div class="f" style="flex:1 1 180px">Catégorie${nc ? '' : sel('mcat', M.cat, CATOPTS(), v => { if (v === '__new') { M.newCat = { name: '', color: freeColors()[0] || PALETTE[0] }; } else { M.cat = v; M.userCat = true; } renderModal(); })}</div>
      <div class="f" style="flex:1 1 150px">Durée${M.multi && !M.allDay ? '<span class="field" style="pointer-events:none">Plusieurs jours</span>' : M.allDay ? '<span class="field" style="pointer-events:none">Toute la journée</span>' : sel('mdur', M.d, durOpts(M.d), v => { M.d = +v; M.userD = true; renderModal(); }, 'aria-label="Durée"', 'dur')}</div></div>
    ${nc ? `<div class="card col" style="gap:10px;background:var(--field);padding:12px"><div class="top"><b class="small">Nouvelle catégorie</b><button type="button" class="ml small muted" data-act="cancelcat">Annuler</button></div><input class="inp" data-live="ncname" maxlength="40" placeholder="Nom, par exemple Famille" value="${esc(nc.name)}" aria-label="Nom de la catégorie"><div class="sw" role="group" aria-label="Couleur">${PALETTE.map(c => { const taken = S.cats.some(x => x.color.toLowerCase() === c.toLowerCase()); return `<button type="button" style="background:${c}" aria-label="${c}${taken ? ', déjà prise' : ''}" aria-pressed="${nc.color === c}" ${taken ? 'disabled' : ''} data-act="nccolor" data-c="${c}"></button>`; }).join('')}</div><span class="muted small">Les couleurs déjà prises sont grisées.</span></div>` : ''}
    ${p ? `<div class="muted small" style="margin-top:-6px">Proposé ${dur(p.v)} d’après tes ${p.n} dernières fois. Tu restes libre de changer.</div>` : ''}
    <div class="f" role="group" aria-label="Priorité">Priorité<div class="chips">${PRIOS.map(([q, l]) => `<button type="button" data-act="mprio" data-v="${q}" aria-pressed="${prioOf(M) === q}">${l}</button>`).join('')}</div>${prioOf(M) === 1 ? `<div class="muted small" style="margin-top:6px">${M.movable && !M.allDay && !M.recurring ? 'Si elle n’est pas faite à l’heure, Tempo la replace aussitôt sur le prochain créneau libre et te prévient.' : 'Elle passe en tête de ta matrice des priorités.'}</div>` : ''}</div>
    </section>
    <section class="msec" aria-labelledby="ms2"><h3 id="ms2"><span aria-hidden="true">📅</span> Quand</h3>
    ${M.allDay ? '' : choice('Comment choisir le créneau ?', 'mmode', M.mode, [{ v: 'sugg', t: 'Tempo me propose', d: 'Les meilleurs créneaux libres' }, { v: 'manual', t: 'Je choisis moi-même', d: 'Le jour et l’heure de mon choix' }])}
    ${M.mode === 'sugg' ? `<div class="col" style="gap:8px">${sl.map((s, i) => `<button type="button" class="slot" data-act="mpick" data-i="${i}" aria-pressed="${i === M.pick}"><b>${dayLabel(s.k)} ${hm(s.s)} → ${hm(s.s + M.d)}</b>${i === 0 ? ' <span class="small link">· recommandé</span>' : ''}<div class="muted small">${cap(s.why)}</div></button>`).join('') || '<div class="muted">Aucun créneau libre sur 7 jours : choisis toi-même.</div>'}</div>`
    : `<div class="row" style="gap:10px"><div class="f" style="flex:1 1 220px">Jour${datef('mday', M.mday, v => { M.mday = v; renderModal(); })}</div>${M.allDay ? '' : `<div class="f" style="flex:1 1 160px">Heure${sel('mat', M.mat, timeSelOpts(M.mday, M.d, M.id), v => { M.mat = +v; renderModal(); })}</div>`}</div>${M.multi && !M.allDay ? `<div class="row" style="gap:10px"><div class="f" style="flex:1 1 220px">Fin le${datef('mend', M.endDate, v => { M.endDate = v <= M.mday ? key(addDays(parseKey(M.mday), 1)) : v; renderModal(); })}</div><div class="f" style="flex:1 1 160px">à${sel('mendt', M.end, timeOptions(0, 1425, 15), v => { M.end = +v; renderModal(); })}</div></div><div class="okline small">${esc(multiLabel())}</div>` : M.allDay ? '' : M.with && M.with.length ? commonStrip(M.mday, M.mat, M.d, M.id) : availStrip(M.mday, M.mat, M.d, M.id)}<div class="small" style="color:${cf ? '#EA580C' : 'var(--accInk)'}">${cf ? 'Chevauche « ' + esc(cf[3]) + ' » (' + hm(cf[0]) + '–' + hm(cf[1]) + '). Tu peux quand même planifier.' : 'Créneau libre.'}</div>`}
    ${M.allDay || M.multi ? '' : sw(!M.movable, 'mmov', 'Heure fixe (rendez-vous)', M.movable ? 'Désactivé : Tempo peut la décaler si ta journée déborde.' : 'Activé : elle ne bouge jamais de son heure.')}
    </section>
    <section class="msec" aria-labelledby="ms3"><h3 id="ms3"><span aria-hidden="true">📍</span> Lieu, rappels et note</h3>
    <div class="row" style="gap:10px"><div class="f adr" style="flex:2 1 180px"><label for="lieuIn">Adresse</label><input id="lieuIn" class="inp" data-live="lieu" maxlength="120" value="${esc(M.lieu)}" placeholder="Ex. 10 rue de la Paix, Lyon" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="adrList"><div id="adrList" class="adrlist" role="listbox" hidden></div>${M.geo ? '<span class="small link">✓ Adresse précise : Waze ira au bon endroit</span>' : ''}${M.lieu && M.lieu.trim().length > 3 && !bookHas(M.lieu) ? '<button type="button" class="small link" data-act="booksave" style="text-align:left">☆ Enregistrer dans Lieux et personnes</button>' : ''}</div>${M.lieu ? `<label class="f" style="flex:1 1 100px">Trajet (min)<input class="inp" data-live="trajet" type="number" inputmode="numeric" min="0" max="240" step="5" value="${M.trajet}"></label>` : ''}</div>
    <div class="f" role="group" aria-label="Rappels">Rappels<div class="chips">${remShown.map(m => `<button type="button" data-act="mremt" data-v="${m}" aria-pressed="${remArr().includes(m)}">${remLabel(m)}</button>`).join('')}<button type="button" data-act="mremother" aria-expanded="${!!M.remOther}">Autre…</button></div>
      ${M.remOther ? `<div class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><input class="inp" data-live="remn" type="number" inputmode="numeric" min="1" max="99" value="${M.remN || 45}" style="width:76px" aria-label="Durée du rappel">${sel('remu', M.remU || 'min', [{ v: 'min', label: 'minutes avant' }, { v: 'h', label: 'heures avant' }, { v: 'j', label: 'jours avant' }], v => { M.remU = v; renderModal(); })}<button type="button" class="btn" data-act="mremadd">Ajouter</button></div>` : ''}</div>
    <label class="f">Note<textarea class="inp" data-live="note" rows="2" maxlength="2000" placeholder="Code de la porte, questions à poser, infos utiles…">${esc(M.note || '')}</textarea></label>
    </section>
    <details class="msec more"${moreOn ? ' open' : ''}><summary><span aria-hidden="true">⚙️</span> Plus d’options <span class="muted small">énergie, répétition, plusieurs jours, Pomodoro</span></summary>
    <div class="col" style="gap:14px;margin-top:12px">
    ${withField()}
    <div class="f" role="group" aria-label="Énergie demandée">Énergie demandée<div class="chips">${['haute', 'moyenne', 'basse'].map(v => `<button type="button" data-act="men" data-v="${v}" aria-pressed="${M.energy === v}">${cap(v)}</button>`).join('')}</div></div>
    ${sw(M.recurring, 'mrec', 'Se répète', M.recurring ? '' : 'Chaque jour, chaque semaine, chaque mois…')}
    ${M.recurring ? `<div class="card col" style="gap:10px;background:var(--field);padding:12px">
      <div class="row" style="gap:10px"><div class="f" style="flex:1 1 150px">Répéter${sel('rfreq', r.freq, [{ v: 'daily', label: 'Chaque jour' }, { v: 'weekly', label: 'Chaque semaine' }, { v: 'monthly', label: 'Chaque mois' }, { v: 'yearly', label: 'Chaque année' }], v => { r.freq = v; renderModal(); })}</div>
      <div class="f" style="flex:1 1 120px">Tous les${sel('revery', r.every, [1, 2, 3, 4].map(v => ({ v, label: v === 1 ? (r.freq === 'daily' ? '1 jour' : r.freq === 'weekly' ? '1 semaine' : r.freq === 'yearly' ? '1 an' : '1 mois') : v + (r.freq === 'daily' ? ' jours' : r.freq === 'weekly' ? ' semaines' : r.freq === 'yearly' ? ' ans' : ' mois') })), v => { r.every = +v; renderModal(); })}</div></div>
      ${r.freq === 'weekly' ? `<div class="chips" role="group" aria-label="Jours">${[1, 2, 3, 4, 5, 6, 0].map(dd => `<button type="button" data-act="rday" data-v="${dd}" aria-pressed="${r.days.includes(dd)}">${cap(JOURS[dd])}</button>`).join('')}</div>` : ''}
      ${choice('Jusqu’à quand ?', 'runtil', r.until ? 'date' : 'never', [{ v: 'never', t: 'Sans fin', d: 'Se répète toujours' }, { v: 'date', t: 'Jusqu’à une date', d: 'S’arrête au jour choisi' }])}
      ${r.until ? datef('ruid', r.until, v => { r.until = v < M.mday ? M.mday : v; renderModal(); }) : ''}
      <span class="muted small">À partir du ${parseKey(M.mode === 'manual' ? M.mday : (pick ? pick.k : M.mday)).getDate()} ${MOIS[parseKey(M.mode === 'manual' ? M.mday : (pick ? pick.k : M.mday)).getMonth()]} · ${esc(recLabel(r))}</span></div>` : ''}
    ${sw(M.allDay, 'mallday', 'Toute la journée', M.allDay ? 'Le jour entier est réservé : rien d’autre n’y sera proposé.' : 'Pour un salon, un déménagement, une journée off…')}
    ${M.recurring ? '' : sw(!!M.multi, 'mmulti', 'Se termine un autre jour', M.multi ? 'Le créneau est bloqué du début à la fin, nuits comprises.' : 'Pour un déplacement, un séminaire, une garde de nuit…')}
    <div class="f">Séquence de travail (Pomodoro)${sel('mseq', M.seqCustom ? 'custom' : M.seq, seqOpts(M.seq), v => { if (v === 'custom') { M.seqCustom = true; const q = seqOf({ seq: M.seq }) || { w: 25, p: 5, n: 4, lp: 15 }; M.sq = { w: q.w, p: q.p, n: q.n || 0, lp: q.lp || 15 }; } else { M.seqCustom = false; M.seq = v; } renderModal(); })}</div>
    ${M.seqCustom ? `<div class="card col" style="gap:10px;background:var(--field);padding:12px"><b class="small">Ta séquence</b><div class="row" style="gap:10px">
      <div class="f" style="flex:1 1 120px">Travail${sel('sqw', M.sq.w, [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90, 120].map(v => ({ v, label: v + ' min' })), v => { M.sq.w = +v; renderModal(); }, '', 'dur')}</div>
      <div class="f" style="flex:1 1 120px">Pause${sel('sqp', M.sq.p, [0, 2, 3, 5, 10, 15, 20, 30].map(v => ({ v, label: v ? v + ' min' : 'Aucune' })), v => { M.sq.p = +v; renderModal(); }, '', 'dur')}</div></div>
      <div class="row" style="gap:10px"><div class="f" style="flex:1 1 120px">Longue pause tous les${sel('sqn', M.sq.n, [0, 2, 3, 4, 5, 6].map(v => ({ v, label: v ? v + ' blocs' : 'Jamais' })), v => { M.sq.n = +v; renderModal(); })}</div>
      ${M.sq.n ? `<div class="f" style="flex:1 1 120px">Longue pause${sel('sqlp', M.sq.lp, [10, 15, 20, 25, 30, 45].map(v => ({ v, label: v + ' min' })), v => { M.sq.lp = +v; renderModal(); }, '', 'dur')}</div>` : ''}</div>
      <span class="muted small">${esc(seqLabel({ w: M.sq.w, p: M.sq.p, n: M.sq.n, lp: M.sq.lp }))} · gardée dans ta liste pour les prochaines tâches.</span></div>` : ''}
    </div></details>
    <div class="mfoot"><div class="recap small" aria-live="polite">${recap.split(' · ').map(x => `<span>${esc(x)}</span>`).join(' · ')}</div><div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:nowrap"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri" ${pick ? '' : 'disabled'}>${M.id ? 'Enregistrer' : 'Planifier' + (pick ? ' ' + dayLabel(pick.k).toLowerCase() + (M.allDay ? ', toute la journée' : ' à ' + hm(pick.s)) : '')}</button></div></div></form>`;
}
function multiLabel() { const a = parseKey(M.mday), b = parseKey(M.endDate || M.mday), tot = diffDays(M.mday, M.endDate || M.mday) * 1440 + M.end - (M.mat || 0); return `Du ${JOURSL[a.getDay()]} ${a.getDate()} ${MOIS[a.getMonth()]} à ${hm(M.mat || 0)} au ${JOURSL[b.getDay()]} ${b.getDate()} ${MOIS[b.getMonth()]} à ${hm(M.end)} · ${tot >= 1440 ? Math.floor(tot / 1440) + ' j ' : ''}${dur(tot % 1440)}`; }
function remArr() { return !M || !M.reminders || M.reminders === '0' ? [] : [...new Set(String(M.reminders).split(',').map(Number).filter(x => x > 0))].sort((a, b) => b - a).slice(0, 10); }
function saveTaskModal(title) {
  const pick = M.mode === 'manual' ? { k: M.mday, s: M.mat } : M.slots[M.pick]; if (!pick) return;
  if (M.newCat) { const n = M.newCat.name.trim(); if (!n) { toast('Donne un nom à la nouvelle catégorie'); return; } const c = { id: uid(), name: n.slice(0, 40), color: M.newCat.color, show: true }; S.cats.push(c); M.cat = c.id; M.newCat = null; }
  const rem = remArr();
  if (M.allDay) pick.s = WAKE();
  if (M.seqCustom) { const q = M.sq; M.seq = q.n ? `${q.w}/${q.p}/${q.n}/${q.lp}` : `${q.w}/${q.p}`; if (!SEQ_PRESETS.includes(M.seq)) S.mySeqs = [M.seq, ...(S.mySeqs || []).filter(x => x !== M.seq)].slice(0, 5); }
  const fields = { title: cap(title.slice(0, 120)), cat: M.cat, dur: M.d, energy: M.energy, importance: M.importance, movable: M.movable, allDay: !!M.allDay, reminders: rem, note: (M.note || '').trim().slice(0, 2000), lieu: M.lieu.slice(0, 120), geo: M.lieu ? M.geo || null : null, trajet: M.lieu ? clamp(+M.trajet || 0, 0, 240) : 0, seq: M.seq };
  if (M.urgent !== undefined) fields.urgent = !!M.urgent;
  const multi = M.multi && !M.allDay && M.mode === 'manual' && M.endDate > pick.k;
  fields.with = (M.with || []).slice(0, 20);
  if (multi) Object.assign(fields, { endDate: M.endDate, end: M.end, dur: diffDays(pick.k, M.endDate) * 1440 + M.end - pick.s, movable: false });
  else Object.assign(fields, { endDate: null, end: null });
  const rec = M.recurring && !multi ? { freq: M.rec.freq, every: M.rec.every || 1, days: M.rec.freq === 'weekly' ? (M.rec.days.length ? M.rec.days : [parseKey(pick.k).getDay()]) : [], until: M.rec.until && M.rec.until >= pick.k ? M.rec.until : null } : null;
  let t;
  if (M.id) {
    const cur = findTask(M.id), masterId = cur && (cur.master || cur.parent);
    if (masterId && M.scope === 'all') { t = S.tasks.find(x => x.id === masterId); Object.assign(t, fields, { start: pick.s, rec: rec || t.rec }); if (!rec) { t.rec = { ...t.rec, until: key(addDays(parseKey(cur.date), -1)) }; } }
    else { t = mut(M.id); Object.assign(t, fields, { date: pick.k, start: pick.s }); if (rec && !t.parent) { t.rec = rec; t.type = 'recurrente'; } else if (!rec && t.rec) { t.rec = null; t.type = 'ponctuelle'; } }
  } else {
    t = mk({ ...fields, date: pick.k, start: pick.s, est: M.d, rec, type: rec ? 'recurrente' : 'ponctuelle' });
    S.tasks.push(t);
  }
  remember(t);
  if (fields.with.length && API.ok && S.user && !M.id) api('/common', { method: 'POST', body: JSON.stringify({ with: fields.with, task: { title: t.title, date: pick.k, start: t.allDay ? 540 : pick.s, dur: clamp(t.allDay ? 600 : M.multi ? 720 : t.dur, 5, 720), lieu: t.lieu || '', msg: '' } }) }).then(r => toast(`Proposée à ${fields.with.map(id => (PEO.people.find(p => p.id === id) || {}).name).filter(Boolean).join(', ')} : chacun peut accepter ou refuser`)).catch(e => toast(e.message));
  S.sel = rec && !M.id ? t.id + '@' + pick.k : t.id; S.day = pick.k;
  closeModal(); save(); render();
  toast(`« ${t.title} » ${M && M.id ? 'modifiée' : 'planifiée ' + dayLabel(pick.k).toLowerCase() + (t.allDay ? ', toute la journée' : ' à ' + hm(pick.s))}${rec ? ' · ' + recLabel(rec) : ''}`);
}
function renderModal() {
  const L = $('#layer');
  if (!M) { L.innerHTML = ''; return; }
  const focusSel = document.activeElement && document.activeElement.dataset && (document.activeElement.dataset.live || document.activeElement.dataset.act);
  let h = '';
  if (M.kind === 'task') h = taskModal();
  else if (M.kind === 'book') h = bookModal();
  else if (M.kind === 'group') h = groupModal();
  else if (M.kind === 'report') h = reportModal();
  else if (M.kind === 'reorg') h = reorgModal();
  else if (M.kind === 'series') h = seriesModal();
  else if (M.kind === 'bilan') h = bilanModal();
  else if (M.kind === 'cat') {
    const c = M.id ? catOf(M.id) : { name: '' }; M.color = M.color || c.color || freeColors()[0] || PALETTE[0];
    h = `<form class="modal" data-form="cat"><div class="top"><h2>${M.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div><label class="f">Nom<input class="inp" name="name" maxlength="40" value="${esc(M.name ?? c.name)}" required autocomplete="off" data-live="cname"></label>
      <div class="f">Couleur<div class="sw">${PALETTE.map(x => { const taken = S.cats.some(o => o.id !== M.id && o.color.toLowerCase() === x.toLowerCase()); return `<button type="button" aria-label="${x}${taken ? ', déjà prise' : ''}" aria-pressed="${x === M.color}" style="background:${x}" ${taken ? 'disabled' : ''} data-act="mcol" data-c="${x}"></button>`; }).join('')}</div><span class="muted small">Les couleurs déjà prises sont grisées.</span></div>
      <div class="row" style="gap:8px;justify-content:flex-end">${M.id && S.cats.length > 1 ? '<button type="button" class="btn" data-act="delcat">Supprimer</button>' : ''}<button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Enregistrer</button></div></form>`;
  } else if (M.kind === 'ev') {
    h = `<form class="modal" data-form="ev"><div class="top"><h2>${M.type === 'conge' ? 'Poser des congés' : 'Anniversaire, événement ou congé'}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div><label class="f">Titre<input class="inp" name="title" maxlength="80" required autocomplete="off" placeholder="${M.type === 'conge' ? 'Vacances' : 'Anniv. Julie'}"></label>
      <div class="f">Type${sel('evtype', M.type, [{ v: 'anniv', label: 'Anniversaire (chaque année)', sw: EVC.anniv }, { v: 'fete', label: 'Fête ou événement (chaque année)', sw: EVC.fete }, { v: 'conge', label: 'Congé', sw: EVC.conge }, { v: 'periode', label: 'Période (séminaire, déplacement…)', sw: EVC.periode }], v => { M.type = v; renderModal(); })}</div>
      <div class="row" style="gap:10px"><div class="f" style="flex:1 1 200px">${M.type === 'anniv' || M.type === 'fete' ? 'Date' : 'Début'}${datef('evd', M.date, v => { M.date = v; if (M.end < v) M.end = v; renderModal(); })}</div>${M.type === 'conge' || M.type === 'periode' ? `<div class="f" style="flex:1 1 200px">Fin${datef('eve', M.end, v => { M.end = v < M.date ? M.date : v; renderModal(); })}</div>` : ''}</div>
      <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Ajouter</button></div></form>`;
  } else if (M.kind === 'send') {
    const t = findTask(M.id) || { title: 'Tâche', dur: 60 };
    const live = API.ok && S.user;
    h = `<form class="modal" data-form="send"><div class="top"><h2>Envoyer « ${esc(t.title)} »</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
      <p class="muted small" style="margin:0">Seule cette tâche est envoyée : ton planning reste privé.</p>
      <label class="f">E-mail de la personne<input class="inp" name="to" type="email" required maxlength="200" placeholder="prenom@exemple.fr" autocomplete="email"></label>
      <div class="row" style="gap:10px"><div class="f" style="flex:1 1 200px">Jour${datef('sday', M.sday, v => { M.sday = v; renderModal(); })}</div><div class="f" style="flex:1 1 140px">Heure${sel('sat', M.sat, timeSelOpts(M.sday, t.dur, M.id), v => { M.sat = +v; renderModal(); })}</div></div>
      <label class="f">Message<input class="inp" name="msg" maxlength="300" placeholder="Tu es dispo ?"></label>
      <label class="chk small"><input type="checkbox" class="check" name="assign"> Lui confier la tâche (elle quitte mon planning une fois acceptée)</label>
      <p class="muted small" style="margin:0">${live ? 'La personne reçoit un e-mail avec un lien pour accepter ou refuser, même sans compte Tempo.' : 'Ta messagerie s’ouvre avec un message prêt, et un fichier .ics est téléchargé à joindre : il ajoute le créneau à n’importe quel agenda.'}</p>
      <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Envoyer</button></div></form>`;
  } else if (M.kind === 'dayov') {
    const o = M.ov, dl = dayLabel(M.k);
    h = `<div class="modal"><div class="top"><h2>Repas et sommeil · ${esc(dl)}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
      <p class="muted small" style="margin:0">Ces horaires ne valent que pour ce jour. Tes horaires habituels restent dans Réglages.</p>
      <div class="set"><span class="grow">Lever</span><div style="width:130px">${sel('ovw', o.wake, timeOptions(300, 720, 15), v => { M.ov.wake = +v; renderModal(); })}</div></div>
      ${o.meals.map((m, i) => `<div class="set"><span class="grow">${MEALS_DEF[i][2]}</span><div class="row" style="gap:8px;flex-wrap:nowrap"><div style="width:110px">${sel('ovm' + i, m.s, timeOptions(i === 0 ? 300 : i === 1 ? 600 : 1020, i === 0 ? 660 : i === 1 ? 960 : 1380, 15), v => { M.ov.meals[i].s = +v; renderModal(); })}</div><div style="width:130px">${sel('ovd' + i, m.d, [{ v: 0, label: 'Pas de repas' }, { v: 15, label: '15 min' }, { v: 30, label: '30 min' }, { v: 45, label: '45 min' }, { v: 60, label: '1 h' }, { v: 90, label: '1 h 30' }, { v: 120, label: '2 h' }], v => { M.ov.meals[i].d = +v; renderModal(); })}</div></div></div>`).join('')}
      <div class="set"><span class="grow">Coucher</span><div style="width:130px">${sel('ovb', o.bed, timeOptions(1140, 1500, 15).map(x => ({ ...x, label: hm(x.v % 1440) })), v => { M.ov.bed = +v; renderModal(); })}</div></div>
      <div class="row" style="gap:8px;justify-content:flex-end;margin-top:6px">${ovOf(M.k) ? '<button type="button" class="btn" data-act="ovreset">Revenir aux horaires habituels</button>' : ''}<button type="button" class="btn pri" data-act="ovsave">Enregistrer pour ce jour</button></div></div>`;
  } else if (M.kind === 'vtext') {
    h = `<form class="modal" data-form="vtext"><div class="top"><h2>Dicter une tâche</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
      <div class="okline small">${voiceHint()}</div>
      <input class="inp" name="q" maxlength="200" autocomplete="off" placeholder="« Dentiste jeudi 14h 1h rappel la veille »" aria-label="Ta tâche, un objectif ou une habitude">
      <div class="muted small">Tu peux aussi commencer par « Objectif » ou « Habitude ».</div>
      <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Continuer</button></div></form>`;
  } else if (M.kind === 'goal') {
    h = `<form class="modal" data-form="goal"><div class="top"><h2>Nouvel objectif</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div><label class="f">Objectif<input class="inp" name="title" required maxlength="100" placeholder="Lancer mon site" value="${esc(M.title || '')}"></label><div class="f">Échéance${datef('gdue', M.due, v => { M.due = v; renderModal(); })}</div>
      <label class="f">Étapes, une par ligne : nom ; durée en minutes<textarea name="parts" rows="5" class="inp" maxlength="2000">${esc(M.parts)}</textarea></label>
      <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Créer</button></div></form>`;
  } else if (M.kind === 'habit') {
    h = `<form class="modal" data-form="habit"><div class="top"><h2>Nouvelle habitude</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div><label class="f">Nom<input class="inp" name="name" required maxlength="60" placeholder="Boire 1,5 L d’eau" value="${esc(M.name || '')}"></label><div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Ajouter</button></div></form>`;
  } else if (M.kind === 'more') {
    h = `<div class="modal"><div class="top"><h2>${tr('plus')}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>${isPlus() ? '' : `<a href="#offres" class="btn pri upgm" data-act="close">✦ Passer à tempo+</a>`}${['compte', 'commun', 'priorites', 'stats', 'objectifs', 'partage', 'reglages'].map(v => `<a href="#${v}" class="btn" style="justify-content:flex-start" data-act="close">${tr(v)}${v === 'partage' && S.inbox.length ? ` <span class="badge">${S.inbox.length}</span>` : ''}</a>`).join('')}${VDI.on && VDI.url ? `<a href="${esc(VDI.url)}/" class="btn" style="justify-content:flex-start">${vdiBadge}Ma veille VDI</a>` : ''}<div class="lbl" style="margin-top:6px">Catégories</div><div class="chipline">${S.cats.map(c => `<button class="tag" style="padding:6px 10px;background:color-mix(in srgb, ${c.color} 20%, var(--surf))" data-act="editcat" data-id="${c.id}">${esc(c.name)}</button>`).join('')}<button class="tag" style="padding:6px 10px" data-act="newcat">+ Nouvelle</button></div></div>`;
  } else if (M.kind === 'vdi') {
    h = vdiModal();
  } else if (M.kind === 'confirm') {
    h = `<div class="modal" role="alertdialog" aria-label="${esc(M.title)}"><h2>${esc(M.title)}</h2><p class="ink2" style="margin:0">${esc(M.text)}</p><div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:wrap">${M.buttons.map((b, i) => `<button type="button" class="btn ${b.pri ? 'pri' : ''}" data-act="confirm" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  }
  const scroll = L.querySelector('.modal')?.scrollTop || 0;
  L.innerHTML = `<div class="ov" data-act="closeov">${h}</div>`;
  const md = L.querySelector('.modal'); if (md) { md.scrollTop = scroll; if (!M.opened) { M.opened = true; (md.querySelector('input:not([type=checkbox]),textarea') || md.querySelector('button'))?.focus({ preventScroll: true }); } else if (focusSel) { const el = md.querySelector(`[data-live="${focusSel}"]`); if (el) { el.focus({ preventScroll: true }); const v = el.value; if (el.setSelectionRange && el.type === 'text') el.setSelectionRange(v.length, v.length); } } }
}
function closeModal() { M = null; closePop(); renderModal(); }
function confirmBox(title, text, buttons) { M = { kind: 'confirm', title, text, buttons, opened: false }; renderModal(); }

// ---------------------------------------------------------------- accueil, compte
let AUTH = { step: 'start' };
function renderAuth() {
  const A = $('#authL');
  if (S.onboarded && AUTH.step !== 'mail') { A.innerHTML = ''; return; }
  let body = '';
  if (AUTH.step === 'start') body = `${API.ok ? `${API.google ? `<a class="gbtn" href="/api/auth/google" style="text-decoration:none"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2.1-2 3.2-4.8 3.2-8.2z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>Continuer avec Google</a>
    <div class="muted small" style="text-align:center">ou</div>` : ''}
    <form data-form="authmail" class="col" style="gap:10px"><label class="f">E-mail<input class="inp" name="email" type="email" required maxlength="200" placeholder="prenom@exemple.fr" autocomplete="email"></label>${API.perso ? PCODE() + '<button class="btn pri">Se connecter</button>' : '<button class="btn pri">Recevoir un code</button>'}</form>
    ${API.perso ? '<p class="muted small" style="margin:0;text-align:center">Tempo perso : ton adresse et ton code personnel.</p>' : '<button class="muted small" data-act="skipauth" style="padding:8px">Essayer sans compte</button>'}` : `<button class="btn pri" data-act="skipauth" style="min-height:48px">Commencer</button><p class="muted small" style="margin:0">Tes données restent sur cet appareil. Tu pourras créer un compte plus tard pour les synchroniser.</p>`}`;
  else if (AUTH.step === 'mail') body = `<div class="card">Nous avons envoyé un <b>code à 6 chiffres</b> à <b>${esc(AUTH.email)}</b>. Il est valable 10 minutes.</div>
    <form data-form="authcode" class="col" style="gap:10px"><label class="f">Code reçu par e-mail<input class="inp codein" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="••••••" aria-describedby="codehelp"></label><span id="codehelp" class="muted small">Pense à regarder dans les indésirables.</span><button class="btn pri">Valider</button></form>
    <div class="row" style="gap:12px;justify-content:center"><button class="muted small" data-act="authresend">Renvoyer un code</button><button class="muted small" data-act="authback">Changer d’adresse</button></div>`;
  else body = `<form data-form="onboard" class="col" style="gap:12px"><label class="f">Prénom<input class="inp" name="name" maxlength="40" required value="${esc(S.user ? S.user.name : '')}" autocomplete="given-name"></label>
    <div class="f">Ville, pour les vacances scolaires${sel('ozone', AUTH.zone || 'A', ZONES, v => { AUTH.zone = v; renderAuth(); })}</div>
    <label class="chk small"><input type="checkbox" class="check" name="sample" ${S.tasks.length || API.perso ? '' : 'checked'}> Découvrir d’abord avec un exemple (tu reviens à ton planning vide en un clic)</label>
    <button class="btn pri">Commencer</button></form>`;
  A.innerHTML = `<div class="auth"><div class="authc"><div class="logo" style="font-size:30px">${MARK()}tempo<b>.</b></div><h1 style="font-size:24px">${AUTH.step === 'onboard' ? 'Faisons connaissance' : 'Ton temps, enfin bien rangé'}</h1><p class="ink2" style="margin:0">${AUTH.step === 'onboard' ? 'Deux réponses pour régler tes vacances et ton planning.' : 'Tempo apprend combien de temps prennent vraiment tes tâches et les place au meilleur moment de ta journée.'}</p>${body}</div></div>`;
}

function copyLink(link) { const ok = () => toast('E-mail non envoyé : le lien est copié, colle-le dans un message'); if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, () => toast('Lien à transmettre : ' + link)); else toast('Lien à transmettre : ' + link); }
// Autocomplétion d'adresses : Géoplateforme de l'IGN (Base Adresse Nationale), gratuite et sans clé.
let adrT = null, adrSeq = 0, ADR = [];
function adrSearch(input) {
  clearTimeout(adrT); const q = input.value.trim(), list = $('#adrList'); if (!list) return;
  const mine = M && (M.kind === 'task' || M.kind === 'series') ? bookFind(q) : [];
  if (mine.length) { ADR = mine.map(b => ({ label: b.adr, ctx: (b.kind === 'perso' ? '👤 ' : '📍 ') + b.name, lat: b.geo ? b.geo[0] : NaN, lon: b.geo ? b.geo[1] : NaN, trajet: b.trajet, book: b.name })); list.innerHTML = ADR.map((a, i) => `<button type="button" class="opt" role="option" data-act="adrpick" data-i="${i}"><span>${esc(a.ctx)}<span class="muted small" style="display:block">${esc(a.label)}</span></span></button>`).join(''); list.hidden = false; input.setAttribute('aria-expanded', 'true'); }
  if (q.length < 3) { if (!mine.length) { list.hidden = true; input.setAttribute('aria-expanded', 'false'); } return; }
  adrT = setTimeout(async () => {
    const seq = ++adrSeq;
    try {
      const r = await fetch('https://data.geopf.fr/geocodage/search?autocomplete=1&limit=6&q=' + encodeURIComponent(q.slice(0, 120)), { referrerPolicy: 'no-referrer', credentials: 'omit' });
      if (!r.ok || seq !== adrSeq) return; const j = await r.json(); if (seq !== adrSeq || !$('#adrList')) return;
      ADR = [...mine.map(b => ({ label: b.adr, ctx: (b.kind === 'perso' ? '👤 ' : '📍 ') + b.name, lat: b.geo ? b.geo[0] : NaN, lon: b.geo ? b.geo[1] : NaN, trajet: b.trajet, book: b.name })), ...(j.features || []).filter(f => f.geometry && f.properties && f.properties.label).slice(0, 6).map(f => ({ label: String(f.properties.label).slice(0, 120), ctx: String(f.properties.context || '').slice(0, 80), lat: +f.geometry.coordinates[1], lon: +f.geometry.coordinates[0] }))];
      const L = $('#adrList'); L.innerHTML = ADR.map((a, i) => a.book ? `<button type="button" class="opt" role="option" data-act="adrpick" data-i="${i}"><span>${esc(a.ctx)}<span class="muted small" style="display:block">${esc(a.label)}</span></span></button>` : `<button type="button" class="opt" role="option" data-act="adrpick" data-i="${i}"><span>${esc(a.label)}<span class="muted small" style="display:block">${esc(a.ctx)}</span></span></button>`).join('');
      L.hidden = !ADR.length; input.setAttribute('aria-expanded', String(!!ADR.length));
    } catch (e) { }
  }, 250);
}
// ---------------------------------------------------------------- serveur (Cloudflare Pages Functions + D1), optionnel
const API = { ok: false };
async function api(path, opts = {}) {
  const r = await fetch('/api' + path, { credentials: 'same-origin', ...opts, headers: { 'Content-Type': 'application/json', 'X-Tempo': '1', ...(opts.headers || {}) } });
  const ct = r.headers.get('content-type') || '';
  if (!ct.includes('application/json')) throw Object.assign(new Error('Serveur absent'), { status: 0 });
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error || 'Erreur serveur'), { status: r.status, data });
  return data;
}
async function detectApi() {
  try { const me = await api('/me'); if (me.db === false) { API.ok = false; return; } API.perso = !!me.perso; document.body.classList.toggle('perso', API.perso); API.google = !!me.google && !API.perso; API.mail = !!me.mail; API.pay = !!me.pay; API.traffic = !!me.traffic; API.push = !!me.push; API.ok = API.perso || me.mail !== false || API.google || !!me.user; if (me.user) { if (DEMO) return; S.user = { name: me.user.name || me.user.email.split('@')[0], email: me.user.email, plus: !!me.user.plus, sub: me.user.sub || null }; await pullState(); if (me.user.prefs) S.mailp = { at: me.user.prefs.daily_at, weekly: !!me.user.prefs.weekly }; fetchInbox(); loadPeople(); loadSync().then(() => { syncRun(false); if (view() === 'reglages') render(); }); pushResync(); wantGo(); } else S.user = null; }
  catch (e) { API.ok = e.status > 0 && e.status !== 503; }
}
const syncable = () => { const o = { ...S }; delete o.run; delete o.sel; delete o.user; return o; };
async function pushState() {
  if (!API.ok || !S.user) return;
  try { await api('/state', { method: 'PUT', body: JSON.stringify({ data: syncable(), updatedAt: S.updatedAt, base: S.serverAt || 0 }) }).then(r => { S.serverAt = r.updatedAt; save(true); syncSoon(); }); }
  catch (e) { if (e.status === 409 && e.data && e.data.data) { applyServer(e.data); toast('Ton planning a été modifié sur un autre appareil : version la plus récente chargée.'); } }
}
function applyServer(r) { const keep = { run: S.run, sel: S.sel, user: S.user }; S = Object.assign(blank(), r.data, keep, { serverAt: r.updatedAt }); save(true); render(); }
async function pullState() {
  try { const r = await api('/state'); if (r.data && r.updatedAt > (S.serverAt || 0) && (!S.updatedAt || r.data.updatedAt >= S.updatedAt || !S.tasks.length)) applyServer(r); else pushState(); } catch (e) { }
}
async function fetchInbox() { try { const r = await api('/inbox'); let n = 0; (r.items || []).forEach(x => { if (!S.inbox.some(i => i.id === x.id)) { S.inbox.push(x); n++; } }); if (n) { save(true); render(); } } catch (e) { } }


// ---------------------------------------------------------------- mémoire et répertoire « Lieux et personnes »
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const bookHas = adr => (S.book || []).some(b => norm(b.adr) === norm(adr));
const bookFind = q => { const n = norm(q); if (n.length < 2) return []; return (S.book || []).filter(b => norm(b.name).includes(n) || norm(b.adr).includes(n) || n.includes(norm(b.name))).slice(0, 4); };
// Trouve une entrée du répertoire citée dans un texte (« chez Paul », « au bureau »…)
function bookFor(text, loose) {
  const n = ' ' + norm(text) + ' '; if (n.trim().length < 2) return null;
  const L = (S.book || []).filter(b => b.adr).sort((a, b) => b.name.length - a.name.length);
  if (!loose) return L.find(b => norm(b.name) === n.trim()) || null;
  const rx = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cite = nm => new RegExp(`[ '’](chez|a|au|avec|voir|chez le|chez la) ${rx(nm)}[ ,.;!?]`).test(n) || nm.length > 3 && new RegExp(`[ '’]${rx(nm)}[ ,.;!?]`).test(n);
  const hit = L.find(b => cite(norm(b.name))); if (hit) return hit;
  // Seulement le prénom (« chez Fabrice » pour « Fabrice Martin »), s'il n'y a qu'un seul Fabrice
  const first = b => norm(b.name).split(' ')[0];
  const fs = L.filter(b => norm(b.name).includes(' ') && first(b).length > 2 && new RegExp(`[ '’](chez|avec|voir|chez le|chez la) ${rx(first(b))}[ ,.;!?]`).test(n));
  return fs.length === 1 ? fs[0] : null;
}
// Ce que Tempo retient d'une tâche pour la prochaine fois : adresse, trajet, catégorie, importance.
function remember(t) {
  const k = family(t.title); if (!k || k.length < 3) return;
  const m = S.memo[k] || { n: 0 };
  S.memo[k] = { n: m.n + 1, lieu: t.lieu || '', geo: t.geo || null, trajet: t.trajet || 0, cat: t.cat, importance: t.importance, at: TODAY() };
  const keys = Object.keys(S.memo); if (keys.length > 300) keys.sort((a, b) => (S.memo[a].at || '').localeCompare(S.memo[b].at || '')).slice(0, keys.length - 300).forEach(x => delete S.memo[x]);
}
// Devine la catégorie, le rendez-vous fixe et un rappel d'après le titre (tâche nouvelle seulement, une fois).
const GUESS = [
  { names: ['santé', 'sante', 'médical', 'medical', 'santé et bien-être', 'health'], fb: ['perso', 'personnel', 'famille'], rdv: true, re: /\b(dentiste|m[ée]decin|docteur|g[ée]n[ée]raliste|kin[ée]|ost[ée]o|pharmacie|ophtalmo|dermato|gyn[ée]co|p[ée]diatre|orthodontiste|orthophoniste|vaccin|prise de sang|labo(ratoire)?|radio(graphie)?|irm|scanner|h[ôo]pital|clinique|psy|infirmi[eè]re?|sage-femme|podologue|dentist|doctor)\b/i },
  { names: ['sport', 'sports', 'fitness'], fb: [], re: /\b(sport|salle|muscu|footing|jogging|running|course à pied|yoga|piscine|natation|v[ée]lo|foot|tennis|padel|gym|pilates|crossfit|rando(nn[ée]e)?|boxe|danse)\b/i },
  { names: ['pro', 'travail', 'boulot', 'work', 'bureau'], fb: [], re: /\b(r[ée]union|client|call|visio|point avec|rapport|devis|facture|pr[ée]sentation|compta|mails?|e-mails?|dossier|projet|meeting|entretien annuel|s[ée]minaire)\b/i },
  { names: ['perso', 'personnel', 'famille', 'maison', 'personal'], fb: [], re: /\b(courses|anniversaire|[ée]cole|cr[èe]che|coiffeur|garage|banque|m[ée]nage|lessive|repas|d[îi]ner|cin[ée](ma)?|amis|mairie|notaire|v[ée]t[ée]rinaire|v[ée]to|imp[ôo]ts|papiers)\b/i, rdvRe: /\b(coiffeur|garage|banque|notaire|mairie|v[ée]t[ée]rinaire|v[ée]to)\b/i }
];
function applyGuess() {
  if (!M || M.id || M.guessDone || !M.title || M.title.trim().length < 3) return false;
  const g = GUESS.find(x => x.re.test(M.title)); if (!g) return false;
  M.guessDone = true;
  const what = [], prev = { cat: M.cat, movable: M.movable, reminders: M.reminders };
  if (!M.userCat && !M.memoHint) { const fam = n => family(n).normalize('NFD').replace(/\p{M}/gu, ''); const want = g.names.map(fam), fb = g.fb.map(fam); const c = S.cats.find(c => want.includes(fam(c.name))) || S.cats.find(c => fb.includes(fam(c.name))); if (c && c.id !== M.cat) { M.cat = c.id; what.push(c.name); } }
  if ((g.rdv || (g.rdvRe && g.rdvRe.test(M.title))) && !M.userMov) {
    if (M.movable) { M.movable = false; what.push('heure fixe'); }
    if (!M.userRem && !remArr().includes(60)) { M.reminders = [...remArr(), 60].join(','); what.push('rappel 1 h avant'); }
  }
  if (!what.length) return false;
  M.guessPrev = prev; M.guessHint = what.join(' · '); return true;
}
// Adresse du répertoire citée dans le titre (« Repas chez Fabrice »), tant que l'adresse n'a pas été tapée à la main.
function applyBook() {
  if (!M || M.id || M.userLieu) return false;
  const b = bookFor(M.title || '', true); if (!b || M.lieu === b.adr) return false;
  if (M.lieu && !M.bookHint && !M.memoHint) return false;
  M.lieu = b.adr; M.geo = b.geo || null; if (b.trajet) M.trajet = b.trajet; M.bookHint = b.name; M.memoHint = null; return true;
}
function applyMemo() {
  if (!M || M.id || M.memoDone) return false;
  const m = S.memo && S.memo[family(M.title || '')]; if (!m) return false;
  const what = [];
  M.memoPrev = { lieu: M.lieu, geo: M.geo, trajet: M.trajet, cat: M.cat, importance: M.importance };
  if (m.lieu && !M.lieu) { M.lieu = m.lieu; M.geo = m.geo; M.trajet = m.trajet; what.push(m.lieu.split(',')[0]); }
  if (m.cat && S.cats.some(c => c.id === m.cat) && m.cat !== M.cat) { M.cat = m.cat; what.push(catOf(m.cat).name); }
  if (m.importance && m.importance !== M.importance) { M.importance = m.importance; what.push(m.importance === 3 ? 'importance haute' : m.importance === 1 ? 'importance basse' : 'importance normale'); }
  M.memoDone = true; if (!what.length) return false;
  M.memoHint = what.join(' · '); return true;
}
function bookCard() {
  const L = (S.book || []).slice().sort((a, b) => a.name.localeCompare(b.name));
  return `<section class="card"><div class="top"><h2>Lieux et personnes</h2><button class="btn sm ml" data-act="booknew">+ Ajouter</button></div>
    <p class="muted small" style="margin:4px 0 6px">Enregistre une fois l’adresse du bureau, de la nounou ou de mamie. Ensuite, tape « Dîner chez Mamie » et l’adresse, le trajet et Waze sont déjà prêts.</p>
    ${L.map(b => `<div class="set"><span class="bkic" aria-hidden="true">${b.kind === 'perso' ? '👤' : '📍'}</span><div class="grow"><b>${esc(b.name)}</b><div class="muted small">${esc(b.adr || 'Sans adresse')}${b.tel ? ' · ' + esc(b.tel) : ''}${b.trajet ? ' · ' + b.trajet + ' min de trajet' : ''}</div></div><button class="btn sm" data-act="bookedit" data-id="${b.id}">Modifier</button></div>`).join('') || '<p class="muted" style="margin:0">Ton répertoire est vide pour l’instant.</p>'}
    <div class="set"><span class="grow">Tempo se souvient de tes habitudes<div class="muted small">${Object.keys(S.memo || {}).length} tâche(s) mémorisée(s) : adresse, catégorie et importance sont reprises quand tu retapes le même titre.</div></span>${Object.keys(S.memo || {}).length ? '<button class="btn sm" data-act="memoclear">Oublier</button>' : ''}</div></section>`;
}
function bookModal() {
  const e = M.e;
  return `<form class="modal" data-form="book" aria-label="Lieu ou personne"><div class="top"><h2>${M.id ? 'Modifier' : 'Ajouter'} un lieu ou une personne</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    <div class="seg" role="group" aria-label="Type"><button type="button" data-act="bkkind" data-v="lieu" aria-pressed="${e.kind !== 'perso'}">📍 Lieu</button><button type="button" data-act="bkkind" data-v="perso" aria-pressed="${e.kind === 'perso'}">👤 Personne</button></div>
    <label class="f">${e.kind === 'perso' ? 'Prénom ou surnom' : 'Nom du lieu'}<input class="inp" name="name" data-live="bk" maxlength="40" required value="${esc(e.name || '')}" placeholder="${e.kind === 'perso' ? 'Mamie, Paul, la nounou…' : 'Bureau, salle de sport, école…'}" autocomplete="off"></label>
    <div class="f adr"><label for="bkAdr">Adresse</label><input id="bkAdr" class="inp" name="adr" data-live="bk" maxlength="120" value="${esc(e.adr || '')}" placeholder="Tape une adresse" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="adrList"><div id="adrList" class="adrlist" role="listbox" hidden></div>${e.geo ? '<span class="small link">✓ Adresse précise</span>' : ''}</div>
    <div class="row" style="gap:10px"><label class="f" style="flex:1 1 120px">Trajet habituel (min)<input class="inp" name="trajet" data-live="bk" type="number" inputmode="numeric" min="0" max="240" step="5" value="${e.trajet || ''}" placeholder="15"></label>
    ${e.kind === 'perso' ? `<label class="f" style="flex:2 1 160px">Téléphone (facultatif)<input class="inp" name="tel" data-live="bk" type="tel" maxlength="30" value="${esc(e.tel || '')}" autocomplete="off"></label>` : ''}</div>
    ${e.kind === 'perso' ? `<label class="f">E-mail (facultatif, pour lui envoyer un créneau)<input class="inp" name="email" data-live="bk" type="email" maxlength="200" value="${esc(e.email || '')}" autocomplete="off"></label>` : ''}
    <div class="row" style="gap:8px;justify-content:flex-end">${M.id ? '<button type="button" class="btn" data-act="bookdel" style="margin-right:auto">Supprimer</button>' : ''}<button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Enregistrer</button></div></form>`;
}

// ---------------------------------------------------------------- tempo+ : foyer partagé et lien d'abonnement
const isPlus = () => !!API.perso || !!(S.user && S.user.plus && !DEMO);
const PCODE = () => '<label class="f">Code personnel<input class="inp codein" name="code" type="password" inputmode="numeric" autocomplete="current-password" pattern="[0-9]{6}" maxlength="6" required placeholder="••••••"></label>';
const PLUSB = '<span class="plusb" title="Fait partie de tempo+">tempo+</span>';
let PEO = null, PLACE = null;
const PCOL = ['#F472B6', '#60A5FA', '#FBBF24', '#34D399', '#A78BFA', '#FB923C', '#22D3EE', '#F87171'];
const pColor = id => { const i = PEO ? PEO.people.findIndex(p => p.id === id) : 0; return PCOL[Math.max(0, i) % PCOL.length]; };
const LEVELS = [{ v: 'all', label: 'Tout mon planning' }, { v: 'cats', label: 'Certaines catégories' }, { v: 'busy', label: 'Seulement « occupé »' }];
const SEE = { all: 'tout son planning', cats: 'certaines catégories', busy: 'ses créneaux occupés' };
const GKINDS = [{ v: 'couple', label: 'Couple' }, { v: 'famille', label: 'Famille' }, { v: 'amis', label: 'Amis' }, { v: 'autre', label: 'Autre' }];
const UPG = (txt) => `<a class="btn sm pri upgbtn" href="#offres">${txt || 'Passer à tempo+'}</a>`;
async function loadPeople() {
  if (!API.ok || !S.user || DEMO) { PEO = null; return; }
  try { PEO = await api('/people'); if (typeof PEO.plus === 'boolean') S.user.plus = PEO.plus; if (localStorage.getItem('tempo-ev') === null) localStorage.setItem('tempo-ev', String(PEO.lastEvent || 0)); }
  catch (e) { PEO = null; }
  const pend = localStorage.getItem('tempo-join'); if (pend) { localStorage.removeItem('tempo-join'); await joinCode(pend); return; }
  render();
}
async function joinCode(code) {
  try { const r = await api('/join', { method: 'POST', body: JSON.stringify({ code }) }); await loadPeople(); location.hash = 'partage'; toast(`Tu es relié(e) à ${r.name} : vous voyez ${r.level === 'busy' ? 'vos créneaux occupés' : 'vos plannings'}`); }
  catch (e) { toast(e.message || 'Invitation impossible'); }
}
async function pollEvents() {
  if (!PEO || !S.user || document.hidden) return;
  try {
    const raw = localStorage.getItem('tempo-ev'), since = +raw || 0, r = await api('/events?since=' + since);
    localStorage.setItem('tempo-ev', String(Math.max(since, r.last || 0)));
    if (raw !== null && notifOn('foyer')) r.items.forEach(x => fireNotif(`Créneau pris par ${x.by}`, `${dayLabel(x.date)}${x.allDay ? ', toute la journée' : ' ' + hm(x.start) + '–' + hm(x.start + x.dur)}${x.title ? ' · ' + x.title : ''}`, 'ev' + x.id));
    if (r.items.length) { PEO = await api('/people'); if (['partage', 'commun'].includes(view())) render(); }
  } catch (e) { }
}
function peopleCard() {
  const head = `<div class="top"><h2>Mes proches</h2>${PLUSB}</div>`;
  const pitch = '<p class="ink2" style="margin:0">Relie-toi à ton ou ta partenaire, ta famille ou tes amis. Pour chacun, tu choisis ce qu’il voit de ton planning : tout, certaines catégories, ou seulement « occupé ».</p>';
  if (!S.user) return `<section class="card col" style="gap:10px">${head}${pitch}<p class="muted small" style="margin:0">${API.ok ? 'Crée d’abord ton compte gratuit.' : 'Disponible avec les comptes Tempo, bientôt.'}</p>${API.ok ? '<button class="btn pri" data-act="login" style="align-self:flex-start">Créer un compte</button>' : ''}</section>`;
  const L = PEO ? PEO.people : [];
  return `<section class="card col" style="gap:10px">${head}${L.length ? '' : pitch}
    ${L.map(p => `<div class="pp"><div class="set" style="border:0;padding:0"><span class="av" style="background:${pColor(p.id)};color:#0B0F14">${esc((p.name || '?')[0].toUpperCase())}</span><div class="grow"><b>${esc(p.name)}</b><div class="muted small">Je vois ${p.see ? SEE[p.see] : 'rien pour l’instant'}</div></div><button class="ibtn" data-act="pdel" data-id="${esc(p.id)}" aria-label="Retirer ${esc(p.name)}">✕</button></div>
      ${PEO && PEO.seats && PEO.seats.max ? `<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><span class="small ink2 grow">${p.seat ? 'Profite de ton tempo+' : 'Offrir tempo+ (' + (PEO.seats.max - PEO.seats.used) + ' place' + (PEO.seats.max - PEO.seats.used > 1 ? 's' : '') + ' libre' + (PEO.seats.max - PEO.seats.used > 1 ? 's' : '') + ')'}</span><button type="button" class="switch" style="margin-left:auto" role="switch" aria-checked="${!!p.seat}" data-act="seat" data-id="${esc(p.id)}" aria-label="Offrir tempo+ à ${esc(p.name)}" ${!p.seat && PEO.seats.used >= PEO.seats.max ? 'disabled' : ''}></button></div>` : ''}
      <div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><span class="small ink2" style="flex:none">Il ou elle voit</span><div style="flex:1;min-width:0">${sel('give' + p.id, p.give, LEVELS, v => setGive(p.id, v, p.giveCats))}</div></div>
      ${p.give === 'cats' ? `<div class="chips" role="group" aria-label="Catégories visibles">${S.cats.map(c => `<button type="button" data-act="pcat" data-id="${esc(p.id)}" data-c="${c.id}" aria-pressed="${p.giveCats.includes(c.id)}"><span class="dot" style="background:${c.color};margin-right:6px"></span>${esc(c.name)}</button>`).join('')}</div>` : ''}</div>`).join('')}
    ${isPlus() ? `<form data-form="pinvite" class="col" style="gap:8px;border-top:1px solid var(--line);padding-top:10px"><b class="small">Inviter un proche</b><div class="row" style="gap:8px">${PEO && PEO.groups.length ? `<div style="flex:1 1 150px">${sel('invgrp', INVG || '', [{ v: '', label: 'Sans groupe' }, ...PEO.groups.map(g => ({ v: g.id, label: 'Dans « ' + g.name + ' »' }))], v => { INVG = v; })}</div>` : ''}<input class="inp" name="email" type="email" maxlength="200" placeholder="E-mail (facultatif)" aria-label="E-mail du proche" style="flex:2 1 180px"><button class="btn pri">Inviter</button></div><span class="muted small">Tu reçois aussi un lien à envoyer par SMS ou WhatsApp, valable 7 jours. Ton proche peut garder un compte gratuit.</span></form>`
      : `<div class="row" style="gap:10px;align-items:center;border-top:1px solid var(--line);padding-top:10px"><span class="muted small grow">Inviter des proches, l’agenda commun et les tâches communes font partie de tempo+.</span>${UPG()}</div>`}
    <div class="muted small">Tu as reçu un code d’un proche ?</div>${joinForm()}</section>`;
}
let INVG = '';
function setGive(id, give, cats) { const p = PEO.people.find(x => x.id === id); if (p) { p.give = give; p.giveCats = cats || []; } render(); api('/people/' + id, { method: 'PATCH', body: JSON.stringify({ give, cats: cats || [] }) }).then(() => toast('Réglage enregistré')).catch(e => toast(e.message)); }
function groupsCard() {
  if (!S.user || !isPlus()) return '';
  const G = PEO ? PEO.groups : [];
  return `<section class="card col" style="gap:10px"><div class="top"><h2>Mes groupes</h2><button class="btn sm ml" data-act="gnew">+ Groupe</button></div>
    <p class="muted small" style="margin:0">Des listes de proches pour filtrer l’agenda commun et inviter tout le monde d’un geste dans une tâche.</p>
    ${G.map(g => `<div class="set"><div class="grow"><b>${esc(g.name)}</b><div class="row" style="gap:4px;margin-top:4px">${g.members.map(id => { const p = PEO.people.find(x => x.id === id); return p ? `<span class="tag" style="color:${pColor(id)}">${esc(p.name)}</span>` : ''; }).join('') || '<span class="muted small">Personne pour l’instant</span>'}</div></div><button class="btn sm" data-act="gedit" data-id="${g.id}">Modifier</button></div>`).join('') || '<p class="muted" style="margin:0">Crée par exemple « Couple », « Famille » et « Amis ».</p>'}</section>`;
}
function groupModal() {
  const L = PEO ? PEO.people : [];
  return `<form class="modal" data-form="group" aria-label="Groupe"><div class="top"><h2>${M.id ? 'Modifier le groupe' : 'Nouveau groupe'}</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    <div class="f">Type${sel('gkind', M.gk, GKINDS, v => { const old = (GKINDS.find(x => x.v === M.gk) || {}).label; M.gk = v; if (!M.name || M.name === old) M.name = GKINDS.find(x => x.v === v).label; renderModal(); })}</div>
    <label class="f">Nom<input class="inp" name="name" data-live="gname" maxlength="40" required value="${esc(M.name || '')}"></label>
    <div class="f">Membres${L.length ? `<div class="chips">${L.map(p => `<button type="button" data-act="gmem" data-id="${esc(p.id)}" aria-pressed="${M.members.includes(p.id)}"><span class="dot" style="background:${pColor(p.id)};margin-right:6px"></span>${esc(p.name)}</button>`).join('')}</div>` : '<span class="muted small">Invite d’abord des proches : ils apparaîtront ici.</span>'}</div>
    <span class="muted small">${M.gk === 'amis' ? 'Conseil : pour des amis, montre plutôt « occupé » seulement.' : 'Conseil : en couple ou en famille, on montre souvent tout son planning.'} Ce que chacun voit se règle personne par personne, dans « Mes proches ».</span>
    <div class="row" style="gap:8px;justify-content:flex-end">${M.id ? '<button type="button" class="btn" data-act="gdel" style="margin-right:auto">Supprimer</button>' : ''}<button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri">Enregistrer</button></div></form>`;
}
const joinForm = () => `<form data-form="gjoin" class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" name="code" maxlength="12" placeholder="Code à 8 caractères" autocomplete="off" style="text-transform:uppercase" aria-label="Code d’invitation"><button class="btn">Rejoindre</button></form>`;

// ---------------------------------------------------------------- offres tempo+
let OFFM = false;
const PLANS = [
  { v: 'free', n: 'Gratuit', y: 0, m: 0, sub: 'pour toujours', f: ['Planning intelligent et suggestions', 'Dictée vocale et notifications', 'Lieux et personnes, mémoire', 'Synchro sur 2 appareils'] },
  { v: 'solo', n: 'Solo', y: 39.99, m: 3.99, f: ['Tout le gratuit, sur tous tes appareils', 'Synchro Google Agenda et Outlook, dans les deux sens', 'Trafic en temps réel et alerte « pars maintenant »', 'Réorganise ma semaine en un clic', 'Résumé du matin et bilan de la semaine par e-mail', 'Lien d’abonnement, statistiques sur 12 mois'] },
  { v: 'duo', n: 'Duo', y: 64.99, m: 6.49, per: 2, best: true, f: ['Tout Solo, pour 2 comptes', 'Agenda commun, une ligne par personne', 'Tâches communes avec créneaux suggérés', 'Alerte « créneau pris par… »'] },
  { v: 'famille', n: 'Famille', y: 99.99, m: 9.99, per: 6, f: ['Tout Duo, jusqu’à 6 comptes', 'Groupes : couple, famille, amis', 'Chacun garde son planning privé'] }];
const eur = v => v.toFixed(2).replace('.', ',') + ' €';
function vOffres() {
  const cur = isPlus() ? 'plus' : 'free';
  const sub = S.user && S.user.sub;
  return `<div class="top"><h1>${tr('offres')}</h1></div><p class="ink2" style="margin:-6px 0 14px;max-width:640px">Le planning reste gratuit. tempo+ ajoute la synchro avec tes agendas, le trafic en direct, les résumés par e-mail, et le partage avec tes proches.</p>
  ${isPlus() ? `<section class="card top" style="margin-bottom:14px;border-color:var(--accInk)"><span>Ton offre actuelle : <b>${subLine()}</b></span>${sub && sub.manage ? '<button class="btn sm ml" data-act="portal">Gérer ou résilier</button>' : ''}</section>` : ''}
  ${!sub || sub.source !== 'stripe' ? promoBox() : ''}
  <div class="seg offseg" role="group" aria-label="Facturation"><button type="button" data-act="offm" data-v="y" aria-pressed="${!OFFM}">Annuel · 2 mois offerts</button><button type="button" data-act="offm" data-v="m" aria-pressed="${OFFM}">Mensuel</button></div>
  <div class="offers">${PLANS.map(p => { const price = promoPrice(OFFM ? p.m : p.y), mo = OFFM ? price : price / 12, was = PROMO && PROMO.kind === 'percent' && p.v !== 'free' ? `<s class="muted small" style="margin-right:6px">${eur(OFFM ? p.m : p.y)}</s>` : ''; return `<section class="card offer${p.best ? ' best' : ''}">${p.best ? '<span class="obadge">Le plus choisi</span>' : ''}<h2>${p.n}</h2><div class="oprice">${was}${p.v === 'free' ? '0 €' : eur(price)}<small>${p.v === 'free' ? p.sub : (OFFM ? '/ mois' : '/ an') + (p.per ? ' pour ' + (p.per === 2 ? '2' : 'jusqu’à 6') : '') + (OFFM ? '' : ', soit ' + eur(mo) + '/mois')}</small></div><ul>${p.f.map(x => `<li>${x}</li>`).join('')}</ul>${p.v === 'free' ? `<span class="btn" style="opacity:.7;pointer-events:none">${cur === 'free' ? 'Offre actuelle' : 'Inclus'}</span>` : `<button class="btn ${p.best ? 'pri' : ''}" data-act="offpick" data-v="${p.v}">${cur === 'plus' ? (sub && sub.kind === p.v ? 'Ton offre' : 'Changer pour ' + p.n) : 'Choisir ' + p.n}</button>`}</section>`; }).join('')}</div>
  <p class="muted small" style="margin-top:14px">Équipe : 3,49 € par personne et par mois, à partir de 3 personnes. Paiement sécurisé par Stripe, résiliable en un clic. Avec Duo ou Famille, tu offres tempo+ à tes proches depuis Partage.</p>`;
}

// ---------------------------------------------------------------- agenda commun : une ligne par personne
let CV = { mode: 'day', k: null, grp: 'all' };
const peersOf = grp => { if (!PEO) return []; const g = PEO.groups.find(x => x.id === grp); return PEO.people.filter(p => p.see && (!g || g.members.includes(p.id))); };
function myIv(k) { return dayTasks(k).map(t => t.allDay ? { s: 0, e: 1440, all: true, t: t.title, c: catOf(t.cat).color } : { s: t.start, e: t.start + t.dur, t: t.title, c: catOf(t.cat).color }); }
function peerIv(p, k) { return (p.items || []).filter(x => x.date === k).map(x => x.allDay ? { s: 0, e: 1440, all: true, t: x.title } : { s: x.start, e: x.start + x.dur, t: x.title }); }
function freeIv(k, lanes, min) {
  const a = WAKEk(k), b = BEDk(k), iv = lanes.flatMap(l => l.iv).map(x => [Math.max(a, x.s), Math.min(b, x.e)]).filter(x => x[1] > x[0]).sort((x, y) => x[0] - y[0]);
  const out = []; let t = k === TODAY() ? Math.max(a, Math.ceil(nowMin() / 15) * 15) : a;
  for (const [s, e] of iv) { if (s - t >= (min || 30)) out.push([t, s]); t = Math.max(t, e); }
  if (b - t >= (min || 30)) out.push([t, b]); return out;
}
function lanesFor(k, peers) { return [{ id: 'me', name: (S.user && S.user.name) || 'Moi', c: 'var(--acc)', iv: myIv(k) }, ...peers.map(p => ({ id: p.id, name: p.name, c: pColor(p.id), iv: peerIv(p, k), busyOnly: p.see === 'busy' }))]; }
const cvLabel = () => { const d = parseKey(CV.k); if (CV.mode === 'day') return `<span class="lg">${esc(cap(dayFull(CV.k)))}</span><span class="sm">${esc(cap(JOURS[d.getDay()]) + ' ' + d.getDate() + ' ' + MC[d.getMonth()])}</span>`; if (CV.mode === 'week') { const m = addDays(d, -((d.getDay() + 6) % 7)), e = addDays(m, 6); return `Du ${m.getDate()} ${MC[m.getMonth()]} au ${e.getDate()} ${MC[e.getMonth()]}`; } if (CV.mode === 'month') return cap(MOIS[d.getMonth()]) + ' ' + d.getFullYear(); return String(d.getFullYear()); };
function vCommun() {
  CV.k = CV.k || TODAY();
  const head = `<div class="top cvtop"><h1>${tr('commun')}</h1>${PLUSB}</div>`;
  if (!S.user || !isPlus() || !PEO || !PEO.people.length) {
    const why = !S.user ? (API.ok ? 'Crée ton compte gratuit, puis invite tes proches.' : 'Les comptes Tempo arrivent bientôt.') : !isPlus() ? 'L’agenda commun fait partie de tempo+ Duo et Famille.' : 'Invite un proche depuis Partage › Mes proches pour voir ses disponibilités ici.';
    return head + `<section class="card col cvteaser" style="gap:12px;max-width:640px"><h2>Voir les plannings de tout le monde, l’un sous l’autre</h2><p class="ink2" style="margin:0">Une ligne par personne, et en vert les moments où vous êtes tous libres. Touche un trou vert pour créer une tâche commune.</p><p class="muted" style="margin:0">${why}</p><div class="row" style="gap:8px">${!S.user && API.ok ? '<button class="btn pri" data-act="login">Créer un compte</button>' : S.user && !isPlus() ? UPG() : S.user ? '<a class="btn pri" href="#partage">Inviter un proche</a>' : ''}</div></section>`;
  }
  const peers = peersOf(CV.grp), tabs = [{ v: 'all', label: 'Tout le monde' }, ...PEO.groups.map(g => ({ v: g.id, label: g.name }))];
  const segb = ['day', 'week', 'month', 'year'].map((m, i) => `<button type="button" data-act="cvmode" data-v="${m}" aria-pressed="${CV.mode === m}">${['Journée', 'Semaine', 'Mois', 'Année'][i]}</button>`).join('');
  let body = '';
  if (CV.mode === 'day') body = cvDay(CV.k, peers);
  else if (CV.mode === 'week') { const d = parseKey(CV.k), m = addDays(d, -((d.getDay() + 6) % 7)); body = `<div class="cvweek">${[0, 1, 2, 3, 4, 5, 6].map(i => cvMini(key(addDays(m, i)), peers, true)).join('')}</div>`; }
  else if (CV.mode === 'month') { const d = parseKey(CV.k), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); body = `<div class="cvmonth">${Array.from({ length: n }, (_, i) => cvMini(key(new Date(d.getFullYear(), d.getMonth(), i + 1)), peers, false)).join('')}</div>`; }
  else body = cvYear(peers);
  return head + (PLACE ? `<div class="okline cvplace" role="status">Touche un moment sur la ligne d’une journée pour placer « ${esc(PLACE.title || 'ta tâche')} ». <button class="link" data-act="placecancel">Annuler</button></div>` : '') +
    `<div class="cvbar"><div class="seg" role="group" aria-label="Période">${segb}</div><div class="row cvnav" style="gap:6px;flex-wrap:nowrap"><button class="ibtn" data-act="cvnav" data-d="-1" aria-label="Précédent">‹</button><b class="cvlbl">${CV.mode === 'day' ? cvLabel() : esc(cvLabel())}</b><button class="ibtn" data-act="cvnav" data-d="1" aria-label="Suivant">›</button>${CV.k !== TODAY() ? '<button class="btn sm" data-act="cvtoday">Aujourd’hui</button>' : ''}</div><button class="btn pri cvadd" data-act="cvnew">+ Tâche commune</button></div>
    ${tabs.length > 1 ? `<div class="chips cvtabs" role="group" aria-label="Groupe">${tabs.map(t => `<button type="button" data-act="cvgrp" data-v="${t.v}" aria-pressed="${CV.grp === t.v}">${esc(t.label)}</button>`).join('')}</div>` : ''}
    <section class="card cvcard">${body}</section>`;
}
function cvDay(k, peers) {
  const lanes = lanesFor(k, peers), a = Math.min(WAKEk(k), 420), b = Math.max(BEDk(k), 1320), L = m => ((clamp(m, a, b) - a) / (b - a) * 100).toFixed(2) + '%', W = (s, e) => ((clamp(e, a, b) - clamp(s, a, b)) / (b - a) * 100).toFixed(2) + '%';
  const free = freeIv(k, lanes), hours = []; for (let h = Math.ceil(a / 60); h * 60 <= b; h += 2) hours.push(h);
  const row = l => `<div class="cvlane" data-cvday="${k}">${l.iv.map(x => `<div class="cvb" style="left:${L(x.s)};width:${W(x.s, x.e)};--c:${l.c}" title="${esc((x.t || 'Occupé') + ' · ' + (x.all ? 'toute la journée' : hm(x.s) + '–' + hm(x.e)))}">${x.t ? esc(x.t) : l.busyOnly ? 'Occupé' : ''}</div>`).join('')}</div>`;
  return `<div class="cvd"><div class="cvn"><div class="cvh"></div>${lanes.map(l => `<div class="cvname" style="color:${l.c}">${esc(l.name)}${l.id === 'me' ? '<span class="muted small">&nbsp;(moi)</span>' : ''}</div>`).join('')}<div class="cvname" style="color:var(--free)">Ensemble</div></div>
    <div class="cvs"><div class="cvt" data-a="${a}" data-b="${b}"><div class="cvh">${hours.map((h, i) => `<span style="left:${L(h * 60)};transform:translateX(${i === 0 ? '0' : h * 60 + 60 > b ? '-100%' : '-50%'})">${h}h</span>`).join('')}</div>${lanes.map(row).join('')}
    <div class="cvlane cvfree" data-cvday="${k}">${free.map(([s, e]) => `<button type="button" class="cvf" data-act="cvpick" data-k="${k}" data-s="${s}" style="left:${L(s)};width:${W(s, e)}" title="Tous libres ${hm(s)}–${hm(e)}">${e - s >= 150 ? 'Libres ' + hm(s) + '–' + hm(e) : e - s >= 75 ? hm(s) : ''}</button>`).join('') || '<span class="muted small" style="padding:6px 10px;display:block">Aucun moment libre pour tout le monde</span>'}</div></div></div></div>
    <div class="muted small" style="margin-top:10px">Touche une ligne pour créer une tâche commune à cette heure, ou un moment vert où tout le monde est libre.</div>`;
}
function cvMini(k, peers, big) {
  const lanes = lanesFor(k, peers), a = 360, b = 1440, L = m => ((clamp(m, a, b) - a) / (b - a) * 100).toFixed(1) + '%', W = (s, e) => ((clamp(e, a, b) - clamp(s, a, b)) / (b - a) * 100).toFixed(1) + '%', d = parseKey(k), free = freeIv(k, lanes, 60);
  const lbl = big ? `${cap(JOURS[d.getDay()])} ${d.getDate()}` : `${cap(JOURS[d.getDay()]).slice(0, 3)} ${d.getDate()}`;
  return `<button type="button" class="cvmini${k === TODAY() ? ' today' : ''}" data-act="cvday" data-k="${k}"><span class="cvml">${lbl}${big && free.length ? `<span class="pill">${free.length} moment${free.length > 1 ? 's' : ''} libre${free.length > 1 ? 's' : ''}</span>` : ''}</span><span class="cvmb">${lanes.map(l => `<span class="cvmr">${l.iv.map(x => `<i style="left:${L(x.s)};width:${W(x.s, x.e)};background:${l.c}"></i>`).join('')}</span>`).join('')}<span class="cvmr cvmf">${free.map(([s, e]) => `<i style="left:${L(s)};width:${W(s, e)}"></i>`).join('')}</span></span></button>`;
}
function cvYear(peers) {
  const y = parseKey(CV.k).getFullYear(), lanes = [{ id: 'me', name: (S.user && S.user.name) || 'Moi', c: 'var(--acc)' }, ...peers.map(p => ({ id: p.id, name: p.name, c: pColor(p.id), p }))];
  const busyDays = (l, mo) => { let n = 0; const nd = new Date(y, mo + 1, 0).getDate(); for (let i = 1; i <= nd; i++) { const k = key(new Date(y, mo, i)); const iv = l.id === 'me' ? myIv(k) : peerIv(l.p, k); if (iv.some(x => x.all) || iv.reduce((s, x) => s + x.e - x.s, 0) >= 360) n++; } return n; };
  return `<div class="cvyear" style="--n:${lanes.length}"><div></div>${MC.map((m, i) => `<button type="button" class="cvyh" data-act="cvmonth" data-m="${i}">${m}</button>`).join('')}${lanes.map(l => `<div class="cvname" style="color:${l.c}">${esc(l.name)}</div>${MC.map((_, mo) => { const n = busyDays(l, mo); return `<span class="cvyc" title="${n} jour(s) chargé(s)" style="background:color-mix(in srgb, ${l.c} ${Math.min(85, n * 6)}%, var(--field))">${n || ''}</span>`; }).join('')}`).join('')}</div><div class="muted small" style="margin-top:10px">Chaque case compte les jours très chargés (6 h ou plus, ou journée entière). Touche un mois pour le voir en détail.</div>`;
}
function openCommon(k, s, ids) {
  if (PLACE) { M = PLACE; const from = M.from; PLACE = null; M.mday = k; M.mat = s; M.mode = 'manual'; if (from && from !== '#commun') location.hash = from.slice(1); else render(); setTimeout(renderModal, 60); return; }
  openTask({ day: k, at: s }); M.with = ids || peersOf(CV.grp).map(p => p.id); M.mode = 'manual'; renderModal();
}
function calCard() {
  const head = `<div class="top"><h2>Mon Tempo dans mon agenda</h2>${PLUSB}</div>`, txt = '<p class="ink2" style="margin:0">Un lien d’abonnement fait apparaître ton planning Tempo dans Google Agenda, Apple Calendrier ou Outlook, et il se met à jour tout seul.</p>';
  if (!isPlus()) return `<section class="card col" style="gap:10px">${head}${txt}<p class="muted small" style="margin:0">Fait partie de tempo+. En attendant, l’export .ics (plus bas) fonctionne partout.</p>${S.user ? UPG() : ''}</section>`;
  const u = S.calUrl;
  if (!u) return `<section class="card col" style="gap:10px">${head}${txt}<button class="btn pri" data-act="calnew" style="align-self:flex-start">Créer mon lien d’abonnement</button></section>`;
  const web = u.replace(/^https:/, 'webcal:');
  return `<section class="card col" style="gap:10px">${head}<div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" readonly value="${esc(u)}" aria-label="Lien d’abonnement"><button class="btn" data-act="calcopy">Copier</button></div>
    <div class="row" style="gap:8px"><a class="btn sm pri" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(web)}" target="_blank" rel="noopener noreferrer">Ajouter à Google Agenda</a><a class="btn sm" href="${esc(web)}">Apple Calendrier ou Outlook</a></div>
    <p class="muted small" style="margin:0">Ce lien est personnel : toute personne qui l’a peut voir ton planning. Google Agenda le relit toutes les quelques heures, Apple et Outlook plus souvent.</p>
    <div class="row" style="gap:12px"><button class="muted small" data-act="calnew">Créer un nouveau lien (l’ancien cesse de marcher)</button><button class="muted small" data-act="caloff" style="color:#F87171">Désactiver</button></div></section>`;
}
// ---------------------------------------------------------------- rappels
function fireNotif(title, body, tag, lieu) {
  toast(title + (body ? ' · ' + body : ''));
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (PUSH.on && S.user && !DEMO && SRV_TAG.test(tag || '')) return; // déjà envoyée par le serveur (push), pas de doublon
  const opts = { body, tag, icon: '/assets/icons/icon-192-v3.png', badge: '/assets/icons/icon-192-v3.png', data: lieu ? { waze: wazeUrl(lieu) } : {}, actions: lieu ? [{ action: 'waze', title: 'Y aller avec Waze' }] : [] };
  if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(I18T(title), { ...opts, body: I18T(opts.body) })).catch(() => { });
  else try { const { actions, ...o } = opts; new Notification(I18T(title), { ...o, body: I18T(o.body) }); } catch (e) { }
}
function checkReminders() {
  urgentSweep();
  const now = new Date(), nm = nowMin(), T = TODAY(), Tm = key(addDays(now, 1));
  let changed = false;
  const once = (id, fn) => { if (S.notified[id]) return; S.notified[id] = T; changed = true; fn(); };
  if (notifOn('rappels')) for (let di = 0; di <= 3; di++) { const k = key(addDays(now, di)); for (const t of dayTasks(k)) for (const r of (t.reminders || [])) {
    if (t.status === 'faite') continue;
    const fire = di * 1440 + t.start - (t.trajet || 0) - r, id = t.id + '|' + k + '|' + r;
    if (nm >= fire && nm < fire + 3) once(id, () => fireNotif(t.title, `${di === 0 ? 'aujourd’hui' : di === 1 ? 'demain' : dayLabel(k).toLowerCase()} à ${hm(t.start)}${t.trajet ? ' · pars à ' + hm(t.start - t.trajet) : ''}`, id, t.lieu ? t : null));
  } }
  const todayT = timed(T).filter(t => t.status !== 'faite');
  for (const t of todayT) {
    if (notifOn('debut') && nm >= t.start && nm < t.start + 3) once('deb|' + t.id + '|' + T, () => fireNotif('C’est l’heure : ' + t.title, `${hm(t.start)} → ${hm(t.start + t.dur)}`, 'deb' + t.id));
    if (notifOn('fin') && t.dur >= 15 && nm >= t.start + t.dur - 5 && nm < t.start + t.dur - 2) once('fin|' + t.id + '|' + T, () => fireNotif(t.title + ' se termine bientôt', 'Fin prévue à ' + hm(t.start + t.dur), 'fin' + t.id));
    if (notifOn('depart') && trj(t) && nm >= t.start - trj(t) && nm < t.start - trj(t) + 3) once('dep|' + t.id + '|' + T, () => fireNotif('Pars maintenant : ' + t.title, `${t.lieu || ''} · ${trj(t)} min de trajet${liveOf(t) ? ' avec le trafic actuel' : ''}`, 'dep' + t.id, t.lieu ? t : null));
  }
  if (notifOn('fin') && S.run && !S.run.paused) { const rt = findTask(S.run.id), sq = rt && seqOf(rt); if (sq) { const a = seqAt(sq, rt.dur, seqE()); if (a.g && a.j > 0) once('seq|' + rt.id + '|' + S.run.since + '|' + a.j, () => fireNotif(a.g.k === 'w' ? 'Au travail : bloc ' + (a.g.i + 1) : a.g.k === 'L' ? 'Longue pause : ' + a.g.d + ' min' : 'Pause : ' + a.g.d + ' min', rt.title, 'seq')); } }
  if (notifOn('fin') && S.run && !S.run.paused) { const rt = findTask(S.run.id); if (rt) { const left = rt.dur * 60 - elapsed() / 1000; if (left <= 300 && left > 120) once('runfin|' + rt.id + '|' + T, () => fireNotif('Encore 5 minutes', rt.title, 'runfin')); } }
  if (isPlus() && notifOn('bilan') && parseKey(T).getDay() === 0 && nm >= 1080 && nm < 1320) { const b = bilanWeek(); if (b) once('bilan|' + T, () => fireNotif('Ton bilan de la semaine', `${b.done}/${b.planned} tâches faites · ${dur(b.mins)} de travail${b.late ? ' · ' + b.late + ' en retard' : ''}`, 'bilan')); }
  if (notifOn('matin') && nm >= MATIN() && nm < MATIN() + 105) once('matin|' + T, () => { const n = todayT.length; fireNotif('Ta journée', n ? `${n} tâche(s) · première à ${hm(todayT[0].start)}${allDayOn(T).length ? ' · ' + allDayOn(T).map(x => x.title).join(', ') : ''}` : 'Rien de prévu : journée libre', 'matin'); });
  if (notifOn('retard') && nm >= 1080 && nm < 1260) { const p = pending(); if (p.length) once('retard|' + T, () => fireNotif(p.length + ' tâche(s) en retard', 'Ouvre Tempo pour les reporter en un clic', 'retard')); }
  if (notifOn('anniv') && nm >= 540 && !S.notified['bday|' + T]) { S.notified['bday|' + T] = T; changed = true; const k = key(addDays(now, S.notif.birthdays || 0)); S.events.filter(e => e.type === 'anniv' && e.date.slice(5) === k.slice(5)).forEach(e => fireNotif(e.title, S.notif.birthdays ? `dans ${S.notif.birthdays} jour(s)` : 'aujourd’hui', 'bday' + e.id)); }
  if (changed) { const lim = key(addDays(now, -3)); for (const x in S.notified) if (S.notified[x] < lim) delete S.notified[x]; save(true); }
}

// ---------------------------------------------------------------- fichiers .ics et .json
const icsText = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsFold = l => { const out = []; while (l.length > 73) { out.push(l.slice(0, 73)); l = ' ' + l.slice(73); } out.push(l); return out.join('\r\n'); };
const icsDT = (k, m) => k.replace(/-/g, '') + 'T' + pad(Math.floor(m / 60) % 24) + pad(m % 60) + '00';
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function buildIcs(scope, cats, name) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tempo//Planning//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + icsText(name || 'Tempo')], stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const tasks = S.tasks.filter(t => scope !== 'cats' || cats.includes(t.cat));
  for (const t of tasks) {
    const end = t.start + t.dur, dEnd = key(addDays(parseKey(t.date), Math.floor(end / 1440)));
    L.push('BEGIN:VEVENT', 'UID:' + t.id + '@tempo', 'DTSTAMP:' + stamp, ...(t.allDay ? ['DTSTART;VALUE=DATE:' + t.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + key(addDays(parseKey(t.date), 1)).replace(/-/g, '')] : ['DTSTART:' + icsDT(t.date, t.start), 'DTEND:' + icsDT(dEnd, end % 1440)]), 'SUMMARY:' + icsText(scope === 'busy' ? 'Occupé' : t.title));
    if (scope !== 'busy' && t.lieu) L.push('LOCATION:' + icsText(t.lieu));
    if (scope === 'busy') L.push('TRANSP:OPAQUE', 'CLASS:PRIVATE');
    if (t.rec) { const r = t.rec; L.push('RRULE:FREQ=' + ({ daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY' }[r.freq]) + (r.every > 1 ? ';INTERVAL=' + r.every : '') + (r.freq === 'weekly' && r.days.length ? ';BYDAY=' + r.days.map(d => BYDAY[d]).join(',') : '') + (r.until ? ';UNTIL=' + r.until.replace(/-/g, '') + 'T235959' : '')); (t.skip || []).forEach(k => L.push('EXDATE:' + icsDT(k, t.start))); }
    if (scope !== 'busy') (t.reminders || []).forEach(m => L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(t.title), 'TRIGGER:-PT' + m + 'M', 'END:VALARM'));
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(icsFold).join('\r\n');
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
// RRULE (FREQ, INTERVAL, BYDAY, UNTIL) → règle de récurrence Tempo
function icsRule(v) {
  const o = Object.fromEntries(v.split(';').map(x => x.split('='))), f = { DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', YEARLY: 'yearly' }[o.FREQ]; if (!f) return null;
  const days = (o.BYDAY || '').split(',').map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].indexOf(d.slice(-2))).filter(i => i >= 0);
  const u = o.UNTIL && o.UNTIL.match(/^(\d{4})(\d{2})(\d{2})/);
  return { freq: f, every: Math.max(1, +o.INTERVAL || 1), days: f === 'weekly' ? days : [], until: u ? `${u[1]}-${u[2]}-${u[3]}` : null };
}
let pendingImport = [];
// Place des tâches importées : à leur date si elle existe, sinon sur les meilleurs créneaux des 14 prochains jours
function placeImported(list, catName) {
  let cat = S.cats.find(c => c.name === catName); if (!cat) { cat = { id: uid(), name: catName, color: freeColors()[0] || '#94A3B8', show: true }; S.cats.push(cat); }
  const limit = key(addDays(new Date(), -30)); let placed = 0, later = 0;
  for (const x of list.slice(0, 500)) {
    const d = clamp(Math.round((x.d || 30) / 5) * 5, 5, 720); let day = x.day, at = x.at;
    if (day && day < limit && !x.rec) continue;
    if (!day || at == null) { const sg = suggest(d, 'moyenne', null, 14, x.imp || 2).find(c => !day || c.k === day); if (sg) { day = sg.k; at = sg.s; } else if (day) at = Math.max(WAKE(), 540); else { later++; continue; } }
    const t = mk({ title: cap(x.title).slice(0, 120), cat: cat.id, date: day, start: at, dur: d, est: d, importance: x.imp || 2, rec: x.rec || null, type: x.rec ? 'recurrente' : 'ponctuelle', subs: (x.subs || []).slice(0, 30).map(st => ({ id: uid(), t: st.slice(0, 120), d: 15, done: false, real: 0 })), reminders: [] });
    S.tasks.push(t); placed++;
  }
  return { placed, later };
}
const csvRows = text => { const rows = []; let row = [], f = '', q = false; for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',' || c === ';' && !text.includes(',')) { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; } if (f || row.length) { row.push(f); rows.push(row); } return rows.filter(r => r.some(x => x.trim())); };
// Import Todoist (export .csv), TickTick (sauvegarde .csv) ou tout CSV avec une colonne de titre
function importCsv(text) {
  const rows = csvRows(text.replace(/^\uFEFF/, '')); const hi = rows.findIndex(r => r.some(c => /^(content|title|titre|task|tâche|name|nom)$/i.test(c.trim()))); if (hi < 0) { toast('Colonne de titre introuvable dans ce fichier'); return; }
  const H = rows[hi].map(c => c.trim().toLowerCase()), col = (...n) => H.findIndex(h => n.includes(h)), v = (r, i) => i >= 0 ? (r[i] || '').trim() : '';
  const cT = col('content', 'title', 'titre', 'task', 'tâche', 'name', 'nom'), cType = col('type', 'kind'), cDates = ['due date', 'date', 'échéance', 'due', 'start date'].map(x => H.indexOf(x)).filter(i => i >= 0), cDur = col('duration'), cUnit = col('duration_unit'), cPrio = col('priority', 'priorité'), cInd = col('indent'), cStat = col('status', 'statut', 'completed'), cAll = col('is all day'), cRep = col('repeat'), cBody = col('content') === cT ? col('description') : col('content', 'description'), cList = col('is check list');
  const todoist = H.includes('indent') || H.includes('date_lang'), tick = H.includes('list name') || H.includes('is check list');
  const out = []; let last = null;
  for (const r of rows.slice(hi + 1)) {
    const title = v(r, cT); if (!title) continue;
    const type = v(r, cType).toLowerCase(); if (todoist && type && type !== 'task') continue;
    if (tick && /^(1|2)$/.test(v(r, cStat))) continue; if (!tick && /^(done|completed|terminée?|faite?|1|true)$/i.test(v(r, cStat))) continue;
    if (todoist && +v(r, cInd) > 1 && last) { (last.subs = last.subs || []).push(title); continue; }
    const x = { title, d: 30, imp: 2 };
    const ds = cDates.map(i => v(r, i)).find(Boolean) || '';
    if (ds) { const iso = ds.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); if (iso) { const dt = /[zZ]|[+-]\d{2}:?\d{2}$/.test(ds) ? new Date(ds.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')) : new Date(+iso[1], iso[2] - 1, +iso[3], +(iso[4] || 0), +(iso[5] || 0)); if (!isNaN(dt)) { x.day = key(dt); if (iso[4] && v(r, cAll) !== 'true') x.at = dt.getHours() * 60 + dt.getMinutes(); } } else { const p = parseQuick(ds); x.day = p.day; x.at = p.at; x.rec = p.rec; } }
    if (cRep >= 0 && v(r, cRep)) x.rec = icsRule(v(r, cRep).replace(/^RRULE:/, ''));
    if (cDur >= 0 && +v(r, cDur)) x.d = +v(r, cDur) * (/hour|heure/i.test(v(r, cUnit)) ? 60 : 1);
    const pr = +v(r, cPrio); if (pr) x.imp = todoist ? (pr === 1 ? 3 : pr === 4 ? 1 : 2) : (pr >= 5 ? 3 : pr === 1 ? 1 : 2);
    if (tick && v(r, cList) === 'Y' && cBody >= 0) x.subs = v(r, cBody).split(/\n/).map(l => l.replace(/^[\s▫▪✓✔•\-\[\]x]+/i, '').trim()).filter(Boolean);
    out.push(x); last = x;
  }
  if (!out.length) { toast('Aucune tâche à importer dans ce fichier'); return; }
  const r = placeImported(out, todoist ? 'Todoist' : tick ? 'TickTick' : 'Importé');
  save(); render(); toast(`${r.placed} tâche(s) importée(s)${r.later ? `, ${r.later} sans créneau libre` : ''}`);
}
function importIcs(text) {
  pendingImport = [];
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/); let ev = null, n = 0;
  let cat = S.cats.find(c => c.name === 'Agenda importé'); if (!cat) { cat = { id: uid(), name: 'Agenda importé', color: freeColors()[0] || '#94A3B8', show: true }; S.cats.push(cat); }
  const limit = key(addDays(new Date(), -30));
  const parseDT = v => { const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{2}(Z)?)?/); if (!m) return null; let d = m[6] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 9), +(m[5] || 0)); return { k: key(d), m: d.getHours() * 60 + d.getMinutes(), allDay: !m[4] }; };
  for (const l of lines) {
    if (l === 'BEGIN:VEVENT' || l === 'BEGIN:VTODO') ev = { todo: l === 'BEGIN:VTODO' }; else if ((l === 'END:VEVENT' || l === 'END:VTODO') && ev) {
      if (ev.todo && ev.t && !ev.done && n < 2000) { const due = ev.due || ev.s; pendingImport.push({ title: ev.t.slice(0, 120), day: due ? due.k : null, at: due && !due.allDay ? due.m : null, d: 30, imp: ev.prio ? (ev.prio <= 4 ? 3 : ev.prio >= 6 ? 1 : 2) : 2, rec: ev.rec || null }); n++; }
      else if (!ev.todo && ev.s && ev.t && (ev.s.k >= limit || ev.rec) && n < 2000) {
        if (ev.s.allDay) { S.events.push({ id: uid(), title: ev.t.slice(0, 80), type: 'periode', date: ev.s.k, end: ev.e && ev.e.allDay ? key(addDays(parseKey(ev.e.k), -1)) : ev.s.k }); }
        else { const d = ev.e ? Math.max(5, (diffDays(ev.s.k, ev.e.k) * 1440 + ev.e.m) - ev.s.m) : 60; S.tasks.push(mk({ title: ev.t.slice(0, 120), cat: cat.id, date: ev.s.k, start: ev.s.m, dur: Math.min(d, 720), est: Math.min(d, 720), movable: false, lieu: (ev.l || '').slice(0, 120), seq: '0/0', reminders: [], rec: ev.rec || null, type: ev.rec ? 'recurrente' : 'ponctuelle' })); }
        n++;
      }
      ev = null;
    } else if (ev) { const i = l.indexOf(':'); if (i < 0) continue; const k = l.slice(0, i).split(';')[0], v = l.slice(i + 1); if (k === 'DTSTART') ev.s = parseDT(v); else if (k === 'DTEND') ev.e = parseDT(v); else if (k === 'DUE') ev.due = parseDT(v); else if (k === 'STATUS') ev.done = v === 'COMPLETED'; else if (k === 'PRIORITY') ev.prio = +v; else if (k === 'RRULE') ev.rec = icsRule(v); else if (k === 'SUMMARY') ev.t = v.replace(/\\n/g, ' ').replace(/\\(.)/g, '$1'); else if (k === 'LOCATION') ev.l = v.replace(/\\(.)/g, '$1'); }
  }
  const tp = pendingImport.length ? placeImported(pendingImport, 'Tâches importées') : null; pendingImport = [];
  save(); render(); toast(n ? `${n} élément(s) importé(s)${tp ? ` dont ${tp.placed} tâche(s) placée(s)` : ''}` : 'Aucun événement récent trouvé dans ce fichier');
}
function importJson(text) {
  let d; try { d = JSON.parse(text); } catch (e) { toast('Fichier illisible'); return; }
  if (!d || typeof d !== 'object' || !Array.isArray(d.tasks) || !Array.isArray(d.cats)) { toast('Ce fichier n’est pas une sauvegarde Tempo'); return; }
  confirmBox('Restaurer cette sauvegarde ?', `Elle contient ${d.tasks.length} tâche(s). Tes données actuelles sur cet appareil seront remplacées.`, [{ label: 'Annuler' }, { label: 'Restaurer', pri: true, fn: () => { const keep = { user: S.user }; S = Object.assign(blank(), d, keep, { onboarded: true }); save(); render(); toast('Sauvegarde restaurée'); } }]);
}

// ---------------------------------------------------------------- saisie rapide (sans IA : simple analyse du texte)
// Saisie en langage naturel (français et anglais), sans IA : des règles simples et prévisibles.
// Ex. « Dentiste jeudi 14h 1h rappel la veille », « Sport tous les lundis 18h30 45 min #perso »,
// « Call mum tomorrow 6pm for 20 min remind 1 hour before », « Anniv Léa 12 mars chaque année ».
const NL_DAYS = [['dimanche', 'sunday', 'sun'], ['lundi', 'monday', 'mon'], ['mardi', 'tuesday', 'tue'], ['mercredi', 'wednesday', 'wed'], ['jeudi', 'thursday', 'thu'], ['vendredi', 'friday', 'fri'], ['samedi', 'saturday', 'sat']];
const NL_MONTHS = [['janvier', 'janv', 'january', 'jan'], ['février', 'fevrier', 'févr', 'fevr', 'february', 'feb'], ['mars', 'march', 'mar'], ['avril', 'avr', 'april', 'apr'], ['mai', 'may'], ['juin', 'june', 'jun'], ['juillet', 'juil', 'july', 'jul'], ['août', 'aout', 'august', 'aug'], ['septembre', 'sept', 'september', 'sep'], ['octobre', 'oct', 'october'], ['novembre', 'nov', 'november'], ['décembre', 'decembre', 'déc', 'dec', 'december']];
function parseQuick(q) {
  const o = { title: q, d: null, day: null, at: null, rec: null, rem: [], imp: null, fixed: false, allDay: false, lieu: '', cat: null, seen: [] };
  let s = ' ' + q.replace(/\s+/g, ' ') + ' ';
  const take = (re, fn) => { const m = s.match(re); if (!m) return false; s = s.replace(m[0], ' '); fn(m); return true; };
  const W = '(?=[\\s,.;!?]|$)', B = '(?:^|\\s)';
  const t = new Date(), hmv = (h, m, ap) => { h = +h; m = +m || 0; if (ap) { ap = ap.toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; } return h * 60 + m; };
  const dayIdx = w => NL_DAYS.findIndex(x => x.includes(w.toLowerCase().replace(/s$/, '')));
  const monIdx = w => NL_MONTHS.findIndex(x => x.includes(w.toLowerCase().replace(/\.$/, '')));
  const dayRe = NL_DAYS.flat().join('|'), monRe = NL_MONTHS.flat().join('|');
  // catégorie (#pro) et lieu (@adresse)
  take(new RegExp(B + '#([\\p{L}\\d_-]+)' + W, 'iu'), m => { const c = S.cats.find(c => family(c.name).startsWith(family(m[1])) || c.id === m[1].toLowerCase()); if (c) { o.cat = c.id; o.seen.push(c.name); } });
  take(/\s@\s?([^#!]+?)(?=\s(?:#|!|rappel|remind)|\s*$)/i, m => { o.lieu = m[1].trim(); o.seen.push('lieu : ' + o.lieu); });
  // rappels
  while (take(new RegExp(B + '(?:rappel(?:le)?(?:-moi)?|remind(?: me)?|reminder)\\s+(?:(la veille|the day before|day before)|(\\d+)\\s*(min|minutes?|mn|h|heures?|hours?|j|jours?|days?)(?:\\s+(?:avant|before))?)' + W, 'i'), m => {
    const v = m[1] ? 1440 : +m[2] * (/^(h|heure|hour)/i.test(m[3]) ? 60 : /^(j|jour|day)/i.test(m[3]) ? 1440 : 1); o.rem.push(v); o.seen.push('rappel ' + (m[1] ? 'la veille' : m[2] + ' ' + m[3]));
  }));
  // importance, rendez-vous fixe, toute la journée
  take(new RegExp(B + '(urgente?|urgently|asap|au plus vite)' + W, 'i'), () => { o.imp = 3; o.urg = true; o.seen.push('urgente et importante'); });
  take(new RegExp(B + '(important|importante|prioritaire|priority|!!?)' + W, 'i'), () => { o.imp = 3; if (!o.urg) o.seen.push('importance haute'); });
  if (new RegExp(B + '(rdv|rendez-vous|appointment|meeting|réunion|reunion|médecin|medecin|dentiste|dentist|doctor)' + W, 'i').test(s)) { o.fixed = true; }
  take(new RegExp(B + '(toute la journée|toute la journee|all day|all-day)' + W, 'i'), () => { o.allDay = true; o.seen.push('toute la journée'); });
  // récurrence
  take(new RegExp(B + '(?:tous les jours|chaque jour|every day|daily|quotidien(?:ne)?)' + W, 'i'), () => { o.rec = { freq: 'daily', every: 1, days: [], until: null }; });
  take(new RegExp(B + '(?:tous les|chaque|every)\\s+((?:' + dayRe + ')s?(?:\\s*(?:,|et|and)\\s*(?:' + dayRe + ')s?)*)' + W, 'i'), m => { const ds = m[1].split(/\s*(?:,|et|and)\s*/i).map(dayIdx).filter(i => i >= 0); o.rec = { freq: 'weekly', every: 1, days: ds, until: null }; if (!o.day) o.day = key(addDays(t, ((ds[0] - t.getDay() + 7) % 7))); });
  take(new RegExp(B + '(?:toutes les semaines|chaque semaine|every week|weekly|hebdo(?:madaire)?)' + W, 'i'), () => { o.rec = { freq: 'weekly', every: 1, days: [], until: null }; });
  take(new RegExp(B + '(?:tous les mois|chaque mois|every month|monthly|mensuel(?:le)?)' + W, 'i'), () => { o.rec = { freq: 'monthly', every: 1, days: [], until: null }; });
  take(new RegExp(B + '(?:tous les ans|chaque année|chaque annee|every year|yearly|annually|annuel(?:le)?)' + W, 'i'), () => { o.rec = { freq: 'yearly', every: 1, days: [], until: null }; });
  // durée explicite (« pendant 1h », « for 45 min », « 30 min », « 1h30 de »)
  const durRe = '(\\d+)\\s*(?:h|heures?|hours?|hrs?)\\s*(\\d{1,2})?(?:\\s*(?:min|mn))?|(\\d+)\\s*(?:min|minutes?|mn|mins)';
  const durVal = m => m[1] != null ? +m[1] * 60 + (+m[2] || 0) : +m[3];
  take(new RegExp(B + '(?:pendant|durant|durée|duree|for|during)\\s+(?:' + durRe + ')' + W, 'i'), m => { o.d = durVal(m); });
  if (o.d == null) take(new RegExp(B + '(\\d+)\\s*(?:min|minutes?|mn|mins)' + W, 'i'), m => { o.d = +m[1]; });
  // heure (« 14h », « 14h30 », « 14:30 », « 2pm », « à 9h », « at 9am », midi, noon)
  const tm = [];
  s = s.replace(new RegExp(B + '(?:à|a|at|vers|around)?\\s*(\\d{1,2})(?::|h|\\.)(\\d{2})\\s*(am|pm)?' + W + '|' + B + '(?:à|a|at|vers|around)?\\s*(\\d{1,2})\\s*(h|am|pm)' + W, 'gi'), (m, h1, m1, ap1, h2, u2) => { tm.push(h1 != null ? { v: hmv(h1, m1, ap1), h: true } : { v: hmv(h2, 0, /am|pm/i.test(u2) ? u2 : null), h: /h/i.test(u2), bare: /h/i.test(u2) }); return ' '; });
  take(new RegExp(B + '(?:à\\s+)?(midi|noon)' + W, 'i'), () => tm.push({ v: 720 }));
  if (tm.length >= 2) { o.at = tm[0].v; if (o.d == null) o.d = tm[1].v; }
  else if (tm.length === 1) { if (o.d == null && tm[0].bare && tm[0].v <= 240) o.d = tm[0].v; else o.at = tm[0].v; }
  if (o.at == null) take(new RegExp(B + '(?:le |dans la |in the |this )?(matin|morning|après-midi|apres-midi|afternoon|soir|soirée|evening|tonight|ce soir)' + W, 'i'), m => { o.at = /mat|morn/i.test(m[1]) ? 540 : /apr|after/i.test(m[1]) ? 840 : 1140; });
  // jour
  let dd = null;
  if (take(new RegExp(B + '(après-demain|apres-demain|apres demain|après demain|day after tomorrow)' + W, 'i'), () => { })) dd = addDays(t, 2);
  else if (take(new RegExp(B + '(demain|tomorrow|tmrw)' + W, 'i'), () => { })) dd = addDays(t, 1);
  else if (take(new RegExp(B + "(aujourd['’]?hui|today|ce soir|tonight)" + W, 'i'), m => { if (/soir|night/i.test(m[1]) && o.at == null) o.at = 1140; })) dd = t;
  else if (take(new RegExp(B + '(?:dans|in)\\s+(\\d+)\\s*(jours?|days?|semaines?|weeks?)' + W, 'i'), m => { dd = addDays(t, +m[1] * (/sem|week/i.test(m[2]) ? 7 : 1)); })) { }
  else if (take(new RegExp(B + '(la semaine prochaine|semaine prochaine|next week)' + W, 'i'), () => { dd = addDays(t, ((1 - t.getDay() + 7) % 7) || 7); })) { }
  else if (take(new RegExp(B + '(?:le\\s+|on\\s+)?(\\d{1,2})(?:er)?\\s+(' + monRe + ')\\.?(?:\\s+(\\d{4}))?' + W, 'i'), m => { dd = new Date(m[3] ? +m[3] : t.getFullYear(), monIdx(m[2]), +m[1]); if (!m[3] && key(dd) < TODAY()) dd.setFullYear(dd.getFullYear() + 1); })) { }
  else if (take(new RegExp(B + '(?:on\\s+)?(' + monRe + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?' + W, 'i'), m => { dd = new Date(m[3] ? +m[3] : t.getFullYear(), monIdx(m[1]), +m[2]); if (!m[3] && key(dd) < TODAY()) dd.setFullYear(dd.getFullYear() + 1); })) { }
  else if (take(new RegExp(B + '(?:le\\s+)?(\\d{1,2})[/.](\\d{1,2})(?:[/.](\\d{2,4}))?' + W, 'i'), m => { const en = S.lang === 'en' && +m[1] <= 12 && +m[2] > 12; const D = en ? +m[2] : +m[1], Mo = en ? +m[1] : +m[2]; const y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : t.getFullYear(); dd = new Date(y, Mo - 1, D); if (!m[3] && key(dd) < TODAY()) dd.setFullYear(dd.getFullYear() + 1); })) { }
  else take(new RegExp(B + '(?:le\\s+|on\\s+|ce\\s+|this\\s+)?(' + dayRe + ')\\.?(\\s+(?:prochain|next))?' + W, 'i'), m => { const i = dayIdx(m[1]); dd = addDays(t, ((i - t.getDay() + 7) % 7) || (m[2] ? 7 : (o.at != null && o.at > nowMin() ? 0 : 7))); });
  if (!dd) take(new RegExp(B + '(?:next|prochain)\\s+(' + dayRe + ')' + W, 'i'), m => { dd = addDays(t, ((dayIdx(m[1]) - t.getDay() + 7) % 7) || 7); });
  if (!dd) take(new RegExp(B + '(?:le|the|on the)\\s+(\\d{1,2})(?:er|st|nd|rd|th)?' + W, 'i'), m => { dd = new Date(t.getFullYear(), t.getMonth(), +m[1]); if (key(dd) < TODAY()) dd = new Date(t.getFullYear(), t.getMonth() + 1, +m[1]); });
  if (dd && !isNaN(dd)) o.day = key(dd); else if (o.at != null && !o.day) o.day = TODAY();
  if (o.rec && o.rec.freq === 'weekly' && !o.rec.days.length && o.day) o.rec.days = [parseKey(o.day).getDay()];
  if (o.at != null) o.at = clamp(Math.round(o.at / 5) * 5, 0, 1435);
  if (o.d != null) o.d = clamp(Math.round(o.d / 5) * 5, 5, 720);
  // titre : ce qui reste, sans les petits mots de liaison orphelins
  let title = s.replace(/\s(?:à|a|at|le|on|pour|de|du|for|the|et|and|,)(?=\s*$)/gi, ' ').replace(/^\s*(?:à|le|on|at)\s/i, ' ').replace(/\s+/g, ' ').trim();
  o.title = cap(title || q);
  if (!o.cat) { const c = S.cats.find(c => family(c.name) === family(o.title)); if (c) o.cat = c.id; }
  return o;
}

// ---------------------------------------------------------------- exemple de planning
// Mode exemple : une copie de démonstration séparée, tes vraies données ne sont jamais touchées.
function enterDemo() {
  save(true); const keep = { theme: S.theme, accent: S.accent, zone: S.zone, lang: S.lang, userName: S.userName || (S.user && S.user.name) || 'toi', a11y: S.a11y, rhythm: S.rhythm };
  DEMO = true; STORE = DEMO_KEY; localStorage.setItem('tempo-mode', 'demo');
  S = Object.assign(blank(), keep, { onboarded: true }); loadSample(); S.sel = null; save(true); location.hash = 'dashboard'; render(); toast('Mode exemple : explore librement, rien ne touche ton planning');
}
function exitDemo() {
  DEMO = false; STORE = REAL; localStorage.removeItem('tempo-mode'); localStorage.removeItem(DEMO_KEY);
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(REAL)) || {}); } catch (e) { S = blank(); }
  if (API.ok && S.user) pullState(); location.hash = 'dashboard'; render(); toast('Retour à ton planning');
}
function loadSample() {
  const t = new Date(), T = key(t), k = o => key(addDays(t, o)), n = nowMin();
  const C = { pro: 'pro', perso: 'perso', sport: 'sport' };
  if (!S.cats.some(c => c.id === 'ang')) S.cats.push({ id: 'ang', name: 'Anglais', color: '#A78BFA', show: true });
  const st = l => l.map(([x, m]) => ({ id: uid(), t: x, d: m, done: false, real: 0 }));
  const add = o => { const x = mk(o); S.tasks.push(x); return x; };
  // 8 semaines d'historique pour les statistiques
  const pattern = [['Rédiger le rapport client', C.pro, 510, 120, 1.12], ['Point équipe', C.pro, 660, 30, 1], ['Trier les mails', C.perso, 1140, 30, 1.3], ['Course à pied', C.sport, 960, 45, 1.05], ['Préparer la présentation', C.pro, 840, 90, 1.18], ['Cours d’anglais', 'ang', 1020, 60, 0.95], ['Courses', C.perso, 1080, 30, 1.25]];
  for (let w = 56; w >= 1; w--) { const d = addDays(t, -w), wd = d.getDay(); if (wd === 0) continue; pattern.forEach(([title, cat, start, est, f], i) => { if ((w + i) % 3 === 0 || (wd === 6 && cat === C.pro)) return; const real = Math.round(est * f * (0.85 + ((w * 7 + i * 3) % 10) / 30)); add({ title, cat, date: key(d), start, dur: est, est, real, status: 'faite', doneAt: d.getTime(), movable: title !== 'Point équipe' }); (S.history[family(title)] = S.history[family(title)] || []).push(real); }); }
  Object.keys(S.history).forEach(f => S.history[f] = S.history[f].slice(-12));
  add({ title: 'Rédiger le rapport client', cat: C.pro, date: T, start: 510, dur: 135, est: 120, energy: 'haute', importance: 3, subs: st([['Relire les notes de réunion', 15], ['Structurer le plan', 20], ['Rédiger la synthèse', 45], ['Mettre en forme', 20], ['Relecture finale', 15]]), reminders: [15] });
  add({ title: 'Point équipe', cat: C.pro, date: T, start: 660, dur: 30, est: 30, movable: false, rec: { freq: 'weekly', every: 1, days: [1, 2, 3, 4, 5], until: null }, type: 'recurrente', reminders: [15] });
  add({ title: 'Préparer la présentation', cat: C.pro, date: T, start: 840, dur: 90, est: 90, subs: st([['Rassembler les chiffres', 20], ['Construire les slides', 45], ['Répéter à voix haute', 15]]), reminders: [60, 15] });
  add({ title: 'Course à pied', cat: C.sport, date: T, start: 960, dur: 45, est: 45, energy: 'basse', lieu: 'Parc de la Tête d’Or', trajet: 15, rec: { freq: 'weekly', every: 1, days: [2, 4, 6], until: null }, type: 'recurrente' });
  add({ title: 'Courses', cat: C.perso, date: T, start: 1080, dur: 30, est: 30, energy: 'basse', importance: 1, lieu: 'Supermarché', trajet: 10 });
  add({ title: 'Appeler le plombier', cat: C.perso, date: k(-1), start: 1020, dur: 15, est: 15, energy: 'basse' });
  add({ title: 'Préparer le devis client', cat: C.pro, date: k(1), start: 570, dur: 45, est: 45, importance: 3 });
  add({ title: 'Cours d’anglais', cat: 'ang', date: T, start: 1020, dur: 60, est: 60, movable: false, rec: { freq: 'weekly', every: 1, days: [3], until: key(addDays(t, 120)) }, type: 'recurrente' });
  add({ title: 'Cinéma', cat: C.perso, date: k(2), start: 1245, dur: 120, est: 120, movable: false });
  S.tasks.filter(x => x.date === T && !x.rec && x.start + x.dur < n && x.status !== 'faite').forEach(x => { x.status = 'faite'; x.real = x.dur; x.doneAt = Date.now(); x.subs.forEach(s => s.done = true); });
  const y = t.getFullYear();
  S.events.push({ id: uid(), title: 'Anniv. Maman', date: '1962-' + key(addDays(t, 9)).slice(5), type: 'anniv', yearly: true }, { id: uid(), title: 'Anniv. Léa', date: '2000-' + key(addDays(t, 24)).slice(5), type: 'anniv', yearly: true },
    { id: uid(), title: 'Réveillon', date: '2000-12-24', type: 'fete', yearly: true }, { id: uid(), title: 'Saint-Sylvestre', date: '2000-12-31', type: 'fete', yearly: true }, { id: uid(), title: 'Saint-Valentin', date: '2000-02-14', type: 'fete', yearly: true },
    { id: uid(), title: 'Séminaire équipe', date: k(3), end: k(5), type: 'periode' }, { id: uid(), title: 'Congés d’été', date: (y + 1) + '-07-26', end: (y + 1) + '-08-06', type: 'conge' });
  const hab = (name, p) => { const days = {}; for (let i = 1; i <= 20; i++) if (p(i)) days[k(-i)] = true; return { id: uid(), name, days }; };
  S.habits.push(hab('Lecture 20 min', i => i % 5 !== 0), hab('Sport', i => i % 2 === 1 || i < 4), hab('Méditation', i => i < 6));
  S.dayOv = { [k(-2)]: { bed: 1470 }, [k(-5)]: { bed: 1440 }, [k(-1)]: { wake: 540 }, [k(-9)]: { bed: 1500 }, [k(-16)]: { bed: 1455 } };
  S.goals.push({ id: uid(), title: 'Préparer le salon pro', due: k(30), parts: [['Réserver le stand', 30], ['Concevoir le kakémono', 90], ['Imprimer les flyers', 30], ['Préparer la démo', 120]].map(([t, d]) => ({ id: uid(), t, d, taskId: null })) });
}

// ---------------------------------------------------------------- liens reçus (invitation, planning partagé)
async function handleLinkHash() {
  const h = location.hash.slice(1);
  let m = h.match(/^tache=([A-Za-z0-9_-]{1,40}(?:@\d{4}-\d{2}-\d{2})?)$/);
  if (m) { // ouverte depuis une notification : la fiche de la tâche, sur son jour
    const t = findTask(m[1]);
    if (t) { S.sel = m[1]; S.day = t.date || m[1].split('@')[1] || TODAY(); save(true); } else toast('Cette tâche n’existe plus');
    history.replaceState(null, '', '#journee'); render(); return true;
  }
  m = h.match(/^invitation=([A-Za-z0-9_-]{16,80})$/);
  if (m) {
    try { const inv = await api('/invites/' + m[1]); const x = inv.invite;
      confirmBox(`${x.from} t’envoie une tâche`, `« ${x.title} » ${dayLabel(x.date).toLowerCase()} à ${hm(x.start)} (${dur(x.dur)})${x.msg ? '. Message : « ' + x.msg + ' »' : ''}`, [
        { label: 'Refuser', fn: async () => { await api('/invites/' + m[1] + '/decline', { method: 'POST', body: '{}' }).catch(() => { }); toast('Refusé, la personne est prévenue'); } },
        { label: 'Ajouter à mon agenda (.ics)', fn: () => { location.href = '/api/invites/' + m[1] + '/ics'; } },
        { label: 'Ajouter à Tempo', pri: true, fn: async () => { S.tasks.push(mk({ title: x.title.slice(0, 120), cat: S.cats[0]?.id, date: x.date, start: x.start, dur: x.dur, est: x.dur, movable: false, lieu: x.lieu || '' })); save(); render(); await api('/invites/' + m[1] + '/accept', { method: 'POST', body: '{}' }).catch(() => { }); toast('Ajoutée à ton planning, la personne est prévenue'); } }]);
    } catch (e) { toast(e.status === 404 ? 'Cette invitation n’existe plus' : 'Invitation indisponible pour le moment'); }
    history.replaceState(null, '', '#dashboard'); return true;
  }
  m = h.match(/^agendas=(google|outlook|erreur)$/);
  if (m) { history.replaceState(null, '', '#reglages'); await loadSync(); render(); toast(m[1] === 'erreur' ? 'Connexion à l’agenda annulée ou refusée' : (m[1] === 'google' ? 'Google Agenda' : 'Outlook') + ' connecté : première synchro en cours…'); if (m[1] !== 'erreur') syncRun(true); return true; }
  if (h === 'bienvenue-plus') { history.replaceState(null, '', '#reglages'); await plusWelcome(); return true; }
  m = h.match(/^partage=([A-Za-z0-9_-]{16,80})$/);
  if (m) { try { SHARED = (await api('/shared/' + m[1])); SHARED.token = m[1]; } catch (e) { SHARED = { error: e.status === 404 ? 'Ce partage a été arrêté ou n’existe pas.' : 'Partage indisponible pour le moment.' }; } render(); return true; }
  m = h.match(/^rejoindre=([A-Za-z0-9]{8})$/);
  if (m) { history.replaceState(null, '', '#partage'); if (!S.user) { localStorage.setItem('tempo-join', m[1]); toast('Connecte-toi ou crée ton compte pour accepter l’invitation'); S.onboarded = false; AUTH = { step: 'start' }; render(); return true; } await joinCode(m[1]); return true; }
  if (h === 'connecte') { history.replaceState(null, '', '#dashboard'); await detectApi(); if (S.user && !S.onboarded) { AUTH = { step: 'onboard' }; } render(); return true; }
  return false;
}
let SHARED = null;
function vShared() {
  if (SHARED.error) return `<section class="card empty">${esc(SHARED.error)}</section>`;
  const days = {}; (SHARED.items || []).forEach(i => (days[i.date] = days[i.date] || []).push(i));
  const ks = Object.keys(days).sort().filter(k => k >= TODAY()).slice(0, 21);
  return `<div class="top"><h1>Planning de ${esc(SHARED.owner)}</h1><span class="tag">${esc((SCOPES.find(x => x.v === SHARED.scope) || {}).label || '')}</span><button class="btn sm ml" data-act="leaveshared">Revenir à mon planning</button></div>
  ${ks.map(k => `<section class="card col" style="gap:6px"><b>${dayLabel(k)}</b>${days[k].sort((a, b) => a.start - b.start).map(i => `<div class="top" style="gap:10px;flex-wrap:nowrap"><span class="dot" style="background:${i.color || 'var(--mute)'}"></span><span class="muted small" style="width:96px;flex:none">${hm(i.start)} → ${hm(i.start + i.dur)}</span><span>${esc(i.title || 'Occupé')}</span></div>`).join('')}</section>`).join('') || '<section class="card empty">Rien de prévu dans les trois prochaines semaines.</section>'}`;
}

// ---------------------------------------------------------------- rendu
const VIEWS = { dashboard: vDashboard, journee: vJournee, semaine: vSemaine, mois: vMois, annee: vAnnee, stats: vStats, objectifs: vObjectifs, partage: vPartage, reglages: vReglages, commun: vCommun, priorites: vPriorites, offres: vOffres, compte: vCompte };
const ICONS = { dashboard: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', journee: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', semaine: 'M4 5h16v15H4zM4 10h16M9 5v15M15 5v15', mois: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', annee: 'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z', stats: 'M4 20V10M10 20V4M16 20v-7M22 20H2', plus: 'M5 12h.01M12 12h.01M19 12h.01' };
// Logo : le ruban plié prend la couleur d'accent choisie.
let markN = 0;
const MARK = () => { const n = ++markN; return '<svg class="lm" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lmA' + n + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:color-mix(in srgb,var(--acc) 62%,#fff)"/><stop offset="1" style="stop-color:var(--acc)"/></linearGradient><linearGradient id="lmB' + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--acc) 62%,#000)"/></linearGradient></defs><rect x="40" y="26" width="20" height="58" rx="10" fill="url(#lmB' + n + ')"/><rect x="14" y="16" width="72" height="22" rx="11" fill="url(#lmA' + n + ')"/><path d="M40 38h20l-20 12z" style="fill:color-mix(in srgb,var(--acc) 35%,#000)" opacity=".8"/></svg>'; };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
function view() { const h = location.hash.slice(1); return VIEWS[h] && !(API.perso && h === 'offres') ? h : 'dashboard'; }
let lastView = null, FRISE_AUTO = null;
function render() {
  const v = view();
  for (const k in SEL) delete SEL[k];
  $('#nav').innerHTML = ['dashboard', 'journee', 'semaine', 'mois', 'annee'].map(x => `<a href="#${x}" class="${x === v ? 'on' : ''}" ${x === v ? 'aria-current="page"' : ''}>${icon(x)}${tr(x)}</a>`).join('') + '<hr>' + ['commun', 'priorites', 'stats', 'objectifs', 'partage', 'reglages'].map(x => `<a href="#${x}" class="sub ${x === v ? 'on' : ''}" ${x === v ? 'aria-current="page"' : ''}>${tr(x)}${x === 'partage' && S.inbox.length ? `<span class="badge">${S.inbox.length}</span>` : ''}</a>`).join('') + (isPlus() ? '' : `<a href="#offres" class="sub upg ${v === 'offres' ? 'on' : ''}">✦ Passer à tempo+</a>`) + (VDI.on && VDI.url ? `<hr><a href="${esc(VDI.url)}/" class="sub" title="Ouvrir la veille VDI">${vdiBadge}Ma veille VDI</a>` : '');
  $('#tabbar').innerHTML = [['dashboard', 'accueil'], ['journee', 'journee'], ['semaine', 'semaine'], ['mois', 'mois'], ['annee', 'annee']].map(([x, l]) => `<a href="#${x}" class="${x === v ? 'on' : ''}" ${x === v ? 'aria-current="page"' : ''}>${icon(x)}${tr(l)}</a>`).join('') + `<a href="#" data-act="more" class="${['commun', 'priorites', 'offres', 'compte', 'stats', 'objectifs', 'partage', 'reglages'].includes(v) ? 'on' : ''}">${icon('plus')}${tr('plus')}</a>`;
  $('#cats').innerHTML = S.cats.map(c => `<button style="display:flex;align-items:center;gap:8px;text-align:left" data-act="editcat" data-id="${c.id}" title="Modifier ${esc(c.name)}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('') + '<button class="muted small" style="text-align:left" data-act="newcat">+ Nouvelle catégorie</button>';
  $('#meBox').innerHTML = S.user ? `<span class="av">${esc((S.user.name || '?')[0].toUpperCase())}</span><span style="flex:1;overflow:hidden"><b style="display:block">${esc(S.user.name)}</b><span class="muted small" style="overflow:hidden;text-overflow:ellipsis;display:block">${esc(S.user.email)}</span></span>` : `<span class="av">?</span><span class="small">${API.ok ? 'Sans compte · <b class="link">Créer mon compte</b>' : 'Sans compte · <b class="link">Mon compte</b>'}</span>`;
  $('#meBox').setAttribute('href', '#compte'); $('#avM').setAttribute('href', '#compte'); $('#meBox').classList.toggle('on', v === 'compte');
  { const b = $('#vdiM'); if (b) { const on = !!(VDI.on && VDI.url); b.hidden = !on; if (on) b.setAttribute('href', VDI.url + '/'); } }
  $('#avM').textContent = S.user ? (S.user.name || '?')[0].toUpperCase() : '?';
  document.querySelectorAll('.logo img.lm').forEach(i => { i.outerHTML = MARK(); });
  document.querySelectorAll('.logo').forEach(l => { const b = l.querySelector('b'); if (b) { b.textContent = isPlus() ? '+' : '.'; l.classList.toggle('plus', isPlus()); l.setAttribute('aria-label', isPlus() ? 'tempo+' : 'tempo'); } });
  $('#lblTheme').textContent = tr('theme');
  const oldFr = $('#main .frise'), keepFr = oldFr && FRISE_AUTO != null && Math.abs(oldFr.scrollLeft - FRISE_AUTO) > 2 ? oldFr.scrollLeft : null;
  $('#main').innerHTML = (DEMO && !SHARED ? `<div class="demobar" role="status"><span><b>Mode exemple</b> · ces données sont fictives, ton vrai planning est à l’abri.</span><button class="btn sm pri" data-act="exitdemo">Revenir à mon planning</button></div>` : '') + (SHARED ? vShared() : VIEWS[v]());
  const fr = $('#main .frise'); if (fr) { if (keepFr != null) fr.scrollLeft = keepFr; else { const nw = fr.querySelector('.now'); fr.scrollLeft = nw ? Math.max(0, nw.offsetLeft - fr.clientWidth * 0.3) : 0; FRISE_AUTO = fr.scrollLeft; } }
  applyTheme(); renderAuth();
  if (M) renderModal();
  if (FOCUS) renderFocus();
  if (v === 'dashboard' && !M) setTimeout(bilanParty, 500);
  if (lastView !== v) { lastView = v; document.title = (v === 'dashboard' ? '' : tr(v) + ' · ') + 'Tempo'; }
}
document.addEventListener('toggle', e => { if (M && e.target.matches && e.target.matches('details.more')) M.more = e.target.open; }, true);
addEventListener('hashchange', async () => { if (await handleLinkHash()) return; SHARED = null; closePop(); render(); scrollTo(0, 0); $('#main').focus({ preventScroll: true }); });

// ---------------------------------------------------------------- actions
const THEMEOPTS = () => Object.entries(THEMES).map(([v, t]) => ({ v, label: (t.plus ? '✦ ' : '') + t.n, dot: t.sw }));
function setTheme(v) { if (!themeOk(v)) { toast('Ce thème fait partie de tempo+'); location.hash = '#offres'; return; } S.theme = v; save(true); render(); }
function deleteTask(id) {
  const t = findTask(id); if (!t) return;
  const masterId = t.master || t.parent;
  const done = () => { if (S.run && S.run.id === id) S.run = null; S.sel = null; save(); render(); };
  if (masterId || t.rec) {
    confirmBox('Supprimer une tâche récurrente', `« ${t.title} » se répète. Que veux-tu supprimer ?`, [{ label: 'Annuler' },
      { label: 'Cette fois seulement', fn: () => { const m = S.tasks.find(x => x.id === (masterId || t.id)); if (t.occ) m.skip = [...(m.skip || []), t.date]; else if (t.parent) S.tasks = S.tasks.filter(x => x.id !== t.id); else m.rec.until = key(addDays(parseKey(t.date), -1)); done(); } },
      { label: 'Toute la série', pri: true, fn: () => { const mid = masterId || t.id; S.tasks = S.tasks.filter(x => x.id !== mid && x.parent !== mid); done(); } }]);
  } else { S.tasks = S.tasks.filter(x => x.id !== id); done(); toast('Tâche supprimée'); }
}
function subMove(id, i, j) {
  const t = mut(id); if (!t || i === j || j < 0 || j >= t.subs.length) return;
  const [x] = t.subs.splice(i, 1); t.subs.splice(j, 0, x); save(); render();
}
// Report des tâches en retard : une par une, créneau visible, confirmation
const OUNSEL = new Set();
const restOf = t => Math.max(5, Math.round(t.dur * (1 - progress(t)) / 5) * 5);
const dayFull = k => { const d = parseKey(k); return JOURSL[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; };
function openReport(ids) {
  M = { kind: 'report', queue: ids.slice(), qi: 0, log: [], opened: false }; reportReset(); renderModal();
}
function reportReset() {
  const t = findTask(M.queue[M.qi]); if (!t) return;
  M.mode = 'sugg'; M.pick = 0; M.rest = restOf(t);
  const first = suggest(M.rest, t.energy, t.id, 7, t.importance)[0];
  M.mday = first ? first.k : TODAY(); M.mat = first ? first.s : Math.max(WAKE(), Math.ceil((nowMin() + 15) / 15) * 15);
}
function reportPick() {
  const t = findTask(M.queue[M.qi]); if (!t) return null;
  if (M.mode === 'manual') return { k: M.mday, s: M.mat };
  M.slots = suggest(M.rest, t.energy, t.id, 7, t.importance); return M.slots[M.pick] || null;
}
function dayPreview(k, s, d, t) {
  const items = [...timed(k).filter(x => x.id !== t.id && x.master !== t.id).map(x => ({ s: x.start, e: x.start + x.dur, n: x.title, fixed: !x.movable })), ...MEALS(k).map(([a, b, n]) => ({ s: a, e: a + b, n, meal: true }))].sort((a, b) => a.s - b.s);
  const before = items.filter(x => x.s < s).slice(-2), after = items.filter(x => x.s >= s).slice(0, 2), cf = conflict(k, s, d, t.id);
  const li = x => `<li class="pv"><span class="num">${hm(x.s)}</span><span>${esc(x.n)}${x.fixed ? ' 🔒' : ''}</span></li>`;
  return `<div class="card col" style="gap:8px;background:var(--field);padding:12px"><div class="small ink2"><b>${cap(dayFull(k))}</b> · voici où elle se place</div>${availStrip(k, s, d, t.id)}
    <ol class="pvlist">${before.map(li).join('')}<li class="pv me"><span class="num">${hm(s)}</span><span><b>${esc(t.title)}</b> · ${dur(d)} <span class="small">← ici</span></span></li>${after.map(li).join('')}</ol>
    <div class="small" style="color:${cf ? '#EA580C' : 'var(--accInk)'}">${cf ? `Chevauche « ${esc(cf[3])} » (${hm(cf[0])}–${hm(cf[1])}). Tu peux quand même reporter.` : 'Créneau libre, rien n’est décalé.'}</div></div>`;
}
function reportModal() {
  const t = findTask(M.queue[M.qi]), n = M.queue.length, last = M.log[M.log.length - 1];
  if (!t) return `<div class="modal"><div class="top"><h2>Report terminé</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>${M.log.length ? `<ul class="rlog">${M.log.map(x => `<li>✓ « ${esc(x.title)} » reportée ${esc(x.when)}</li>`).join('')}</ul>` : '<p class="muted">Aucune tâche reportée.</p>'}<div class="row" style="gap:8px;justify-content:flex-end">${M.log.length ? `<button type="button" class="btn" data-act="rgo" data-k="${M.log[0].k}">Voir dans le planning</button>` : ''}<button type="button" class="btn pri" data-act="close">Fermer</button></div></div>`;
  const pick = reportPick(), sl = M.mode === 'sugg' ? M.slots : [];
  return `<div class="modal" aria-label="Reporter ${esc(t.title)}"><div class="top"><h2>Reporter « ${esc(t.title)} »</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    ${last && M.qi > 0 ? `<div class="okline" role="status">✓ « ${esc(last.title)} » reportée ${esc(last.when)}</div>` : ''}
    <div class="muted small">${n > 1 ? `Tâche ${M.qi + 1} sur ${n} · ` : ''}prévue ${dayLabel(t.date).toLowerCase()} · reste ${dur(M.rest)} à faire${progress(t) > 0 ? ` (${Math.round(progress(t) * 100)} % déjà fait)` : ''}</div>
    ${choice('Quand la refaire ?', 'rmode', M.mode, [{ v: 'sugg', t: 'Le plus pertinent', d: 'Tempo propose les meilleurs créneaux' }, { v: 'manual', t: 'Je choisis', d: 'Le jour et l’heure de mon choix' }])}
    ${M.mode === 'sugg' ? `<div class="col" style="gap:8px">${sl.map((x, i) => `<button type="button" class="slot" data-act="rpick" data-i="${i}" aria-pressed="${i === M.pick}"><b>${dayLabel(x.k)} ${hm(x.s)} → ${hm(x.s + M.rest)}</b>${i === 0 ? ' <span class="small link">· le plus pertinent</span>' : ''}<div class="muted small">${cap(x.why)}</div></button>`).join('') || '<div class="muted">Aucun créneau libre sur 7 jours : choisis toi-même.</div>'}</div>`
    : `<div class="row" style="gap:10px"><div class="f" style="flex:1 1 220px">Jour${datef('rday', M.mday, v => { M.mday = v; renderModal(); })}</div><div class="f" style="flex:1 1 160px">Heure${sel('rat', M.mat, timeSelOpts(M.mday, M.rest, t.id), v => { M.mat = +v; renderModal(); })}</div></div>`}
    ${pick ? dayPreview(pick.k, pick.s, M.rest, t) : ''}
    <div class="row" style="gap:8px;justify-content:flex-end;flex-wrap:wrap">${n > 1 ? `<button type="button" class="btn" data-act="rskip">Passer</button>` : `<button type="button" class="btn" data-act="close">Annuler</button>`}<button type="button" class="btn pri" data-act="rok" ${pick ? '' : 'disabled'}>${pick ? `Reporter ${dayLabel(pick.k).toLowerCase()} à ${hm(pick.s)}` : 'Reporter'}</button></div></div>`;
}
function reportConfirm() {
  const t = findTask(M.queue[M.qi]), pick = t && reportPick(); if (!pick) return;
  const m = mut(t.id); m.date = pick.k; m.start = pick.s; m.dur = M.rest; m.status = 'prevue'; m.subs = m.subs.filter(x => !x.done);
  const when = (pick.k === TODAY() ? 'aujourd’hui' : dayFull(pick.k)) + ' à ' + hm(pick.s);
  M.log.push({ title: t.title, when, k: pick.k }); OUNSEL.delete(t.id); save();
  toast(`Tâche reportée ${when}`); reportNext();
}
function reportNext() {
  M.qi++; if (M.qi < M.queue.length) reportReset(); render(); renderModal();
}
function postpone(id) {
  const t = findTask(id); if (!t) return;
  const rest = Math.max(5, Math.round(t.dur * (1 - progress(t)) / 5) * 5), ss = suggest(rest, t.energy, t.id, 7, t.importance), s = ss.find(x => x.k > t.date) || ss[0];
  if (!s) { toast('Aucun créneau libre sur 7 jours'); return; }
  const m = mut(id); m.date = s.k; m.start = s.s; m.dur = rest; m.status = 'prevue'; m.subs = m.subs.filter(x => !x.done);
  save(); render(); toast(`Reportée ${dayLabel(s.k).toLowerCase()} à ${hm(s.s)}`);
}
document.addEventListener('click', e => {
  if (popClick(e)) return;
  const ln = !e.target.closest('[data-act]') && e.target.closest('.cvlane[data-cvday]');
  if (ln) { const t = ln.closest('.cvt'), r = ln.getBoundingClientRect(), a = +t.dataset.a, b = +t.dataset.b, m = Math.round((a + (e.clientX - r.left) / r.width * (b - a)) / 15) * 15; openCommon(ln.dataset.cvday, clamp(m, 0, 1425)); return; }
  const sb = e.target.closest('[data-sel]'); if (sb) { e.preventDefault(); if (POP && POP.anchor === sb) closePop(); else openSelect(sb); return; }
  const db = e.target.closest('[data-date]'); if (db) { e.preventDefault(); if (POP && POP.anchor === db) closePop(); else openDate(db); return; }
  const tl = e.target.closest('[data-tl]');
  if (tl && e.target === tl) {
    const r = tl.getBoundingClientRect(), z = S.a11y.size / 100, scale = +(tl.dataset.scale || DAYH), m = Math.round((WAKE() + (e.clientY - r.top) / (scale * z) * 60) / 15) * 15;
    openTask({ day: tl.dataset.tl, at: clamp(m, WAKE(), BED() - 30) }); return;
  }
  const cell = e.target.closest('[data-cell]'), el = e.target.closest('[data-act]');
  if (!el && cell) { openTask({ day: cell.dataset.cell }); return; }
  if (!el || el.tagName === 'INPUT') return;
  const a = el.dataset.act, id = el.dataset.id;
  if (a === 'closeov') { if (e.target === el) closeModal(); return; }
  switch (a) {
    case 'theme': { if (POP && POP.anchor === el) { closePop(); return; } const fake = el; fake.dataset.sel = 'themeX'; SEL.themeX = { value: S.theme, options: THEMEOPTS(), onChange: setTheme }; openSelect(fake); delete fake.dataset.sel; return; }
    case 'accent': S.accent = +el.dataset.i; save(true); render(); return;
    case 'sel': S.sel = id; break;
    case 'voice': voiceStart(); return;
    case 'install': installApp(); return;
    case 'vstop': voiceStop(false); return;
    case 'vcancel': voiceStop(true); return;
    case 'open': { const t = findTask(id); S.sel = id; if (t) S.day = t.date; save(true); location.hash = 'journee'; return; }
    case 'vdi': vdiOpen(el.dataset.k); return;
    case 'goday': S.day = el.dataset.k; S.sel = null; save(true); location.hash = 'journee'; return;
    case 'addday': openTask({ day: el.dataset.k }); return;
    case 'gomonth': S.month = [+el.dataset.y, +el.dataset.m]; save(true); location.hash = 'mois'; return;
    case 'start': startTask(id); return;
    case 'pause': pauseTask(); return;
    case 'finish': if (FOCUS) focusClose(); finishTask(id); return;
    case 'focus': focusOpen(id); return;
    case 'focusx': focusClose(); render(); return;
    case 'fstart': { startTask(id); if (FOCUS && S.run) FOCUS.id = S.run.id; FOCUSPH = null; renderFocus(); return; }
    case 'fskip': focusSkip(); return;
    case 'fplus': { const t = FOCUS && findTask(FOCUS.id); if (!t) return; const x = mut(t.id); x.dur = clamp(x.dur + 5, 5, 720); if (S.run && S.run.id === t.id) S.run.id = x.id; FOCUS.id = x.id; save(); render(); toast('+5 minutes'); return; }
    case 'fsound': S.focusSound = S.focusSound === false; save(true); renderFocus(); if (S.focusSound) chime('w'); return;
    case 'series': openSeries(id); return;
    case 'sshift': M.shift = clamp(M.shift + +el.dataset.d, -6, 6); renderModal(); return;
    case 'sscope': M.scope = el.dataset.v; renderModal(); return;
    case 'skids': M.kids = !M.kids; renderModal(); return;
    case 'dur': { const t = mut(id); t.dur = clamp(t.dur + +el.dataset.d, 5, 720); break; }
    case 'usep': { const t = mut(id); t.dur = +el.dataset.v; toast('Durée mise à jour : ' + dur(t.dur)); break; }
    case 'day': S.day = key(addDays(parseKey(S.day), +el.dataset.d)); S.sel = null; break;
    case 'today': S.day = TODAY(); break;
    case 'week': S.weekOff += +el.dataset.d; break;
    case 'thisweek': S.weekOff = 0; break;
    case 'month': { const t = new Date(), m = S.month || [t.getFullYear(), t.getMonth()], d = new Date(m[0], m[1] + +el.dataset.d, 1); S.month = [d.getFullYear(), d.getMonth()]; break; }
    case 'year': S.year = curYear() + +el.dataset.d; break;
    case 'add': openTask(el.dataset.day ? { day: el.dataset.day } : {}); if (!el.dataset.day) { M.mode = 'sugg'; renderModal(); } return;
    case 'edit': openTask({ id }); return;
    case 'postpone': openReport([id]); return;
    case 'del': deleteTask(id); return;
    case 'reportall': { let n = 0; pending().forEach(t => { const rest = Math.max(5, Math.round(t.dur * (1 - progress(t)) / 5) * 5), s = suggest(rest, t.energy, t.id, 7, t.importance)[0]; if (s) { t.date = s.k; t.start = s.s; t.dur = rest; t.status = 'prevue'; t.subs = t.subs.filter(x => !x.done); n++; } }); toast(n + ' tâche(s) replacée(s) dans ton planning'); break; }
    case 'dismiss': S.dismissed.push(...pending().map(t => t.id)); break;
    case 'lighten': { const c = timed(TODAY()).filter(t => t.status === 'prevue' && t.movable && t.start > nowMin()).sort((a, b) => a.importance - b.importance || b.dur - a.dur)[0]; if (!c) { toast('Rien de déplaçable aujourd’hui'); return; } const s = suggest(c.dur, c.energy, c.id, 7, c.importance).find(x => x.k > TODAY()); if (s) { const m = mut(c.id); m.date = s.k; m.start = s.s; toast(`« ${c.title} » déplacée ${dayLabel(s.k).toLowerCase()} à ${hm(s.s)}`); } break; }
    case 'newcat': M = { kind: 'cat' }; renderModal(); return;
    case 'editcat': M = { kind: 'cat', id }; renderModal(); return;
    case 'mcol': M.color = el.dataset.c; renderModal(); return;
    case 'delcat': { const cid = M.id, n = S.tasks.filter(t => t.cat === cid).length; confirmBox('Supprimer la catégorie ?', n ? `${n} tâche(s) passeront dans « ${S.cats.find(c => c.id !== cid).name} ».` : 'Elle ne contient aucune tâche.', [{ label: 'Annuler' }, { label: 'Supprimer', pri: true, fn: () => { const to = S.cats.find(c => c.id !== cid).id; S.tasks.forEach(t => { if (t.cat === cid) t.cat = to; }); S.cats = S.cats.filter(c => c.id !== cid); save(); render(); } }]); return; }
    case 'addev': M = { kind: 'ev', type: el.dataset.type || 'anniv', date: TODAY(), end: TODAY() }; renderModal(); return;
    case 'md': M.d = clamp(M.d + +el.dataset.d, 5, 720); M.userD = true; renderModal(); return;
    case 'mimp': M.importance = +el.dataset.v; renderModal(); return;
    case 'mprio': setPrio(M, +el.dataset.v); renderModal(); return;
    case 'men': M.energy = el.dataset.v; M.pick = 0; renderModal(); return;
    case 'adrpick': { clearTimeout(adrT); adrSeq++; const a = ADR[+el.dataset.i]; if (!a || !M) return; const g = isFinite(a.lat) && isFinite(a.lon) ? [a.lat, a.lon] : null; if (M.kind === 'book') { M.e.adr = a.label; M.e.geo = g; } else { M.lieu = a.label; M.geo = g; if (a.trajet) M.trajet = a.trajet; else if (!M.trajet) M.trajet = 15; M.bookHint = a.book || null; } ADR = []; renderModal(); return; }
    case 'mremt': { M.userRem = true; const v = +el.dataset.v, a = remArr(); M.reminders = (a.includes(v) ? a.filter(x => x !== v) : [...a, v]).join(',') || '0'; renderModal(); return; }
    case 'mremadd': { M.userRem = true; const n = clamp(Math.round(+M.remN || 45), 1, 99), m = n * ({ min: 1, h: 60, j: 1440 }[M.remU || 'min']); const a = remArr(); if (a.length >= 10) { toast('10 rappels au maximum'); return; } if (!a.includes(m)) M.reminders = [...a, m].join(','); renderModal(); return; }
    case 'ntype': { S.notif.types = { ...(S.notif.types || {}), [el.dataset.k]: !notifOn(el.dataset.k) }; save(); render(); return; }
    case 'dayov': { const k = el.dataset.k; M = { kind: 'dayov', k, ov: { wake: WAKEk(k), bed: BEDk(k), meals: mealsCfg(k).map(m => ({ ...m })) } }; renderModal(); return; }
    case 'ovsave': { const o = M.ov, base = mealsCfg(), same = o.meals.every((m, i) => m.s === base[i].s && m.d === base[i].d); S.dayOv = { ...(S.dayOv || {}) }; const v = {}; if (!same) v.meals = o.meals; if (o.wake !== WAKE()) v.wake = o.wake; if (o.bed !== BED()) v.bed = o.bed; if (Object.keys(v).length) S.dayOv[M.k] = v; else delete S.dayOv[M.k]; const lim = key(addDays(new Date(), -120)); for (const x in S.dayOv) if (x < lim) delete S.dayOv[x]; toast('Horaires modifiés pour ' + dayLabel(M.k).toLowerCase()); closeModal(); save(); render(); return; }
    case 'ovreset': { S.dayOv = { ...(S.dayOv || {}) }; delete S.dayOv[M.k]; toast('Horaires habituels rétablis'); closeModal(); save(); render(); return; }
    case 'daymode': S.dayMode = el.dataset.v; save(); render(); return;
    case 'mvup': case 'mvdn': moveInList(el.dataset.k || S.day, el.dataset.id, a === 'mvup' ? -1 : 1); return;
    case 'submv': subMove(id, +el.dataset.i, +el.dataset.i + +el.dataset.d); return;
    case 'openlist': S.day = TODAY(); S.dayMode = 'liste'; save(true); location.hash = 'journee'; return;
    case 'odone': finishTask(id); return;
    case 'oskip': S.dismissed.push(id); OUNSEL.delete(id); save(); render(); toast('Tâche ignorée : elle ne sera plus proposée'); return;
    case 'odel': deleteTask(id); return;
    case 'oreport': openReport([id]); return;
    case 'oreportsel': { const ids = pending().filter(t => !OUNSEL.has(t.id)).map(t => t.id); if (!ids.length) { toast('Coche au moins une tâche'); return; } openReport(ids); return; }
    case 'oskipsel': { const ids = pending().filter(t => !OUNSEL.has(t.id)).map(t => t.id); S.dismissed.push(...ids); save(); render(); toast(ids.length + ' tâche(s) ignorée(s)'); return; }
    case 'rmode': if (el.dataset.v === 'manual' && M.mode === 'sugg' && M.slots && M.slots[M.pick]) { M.mday = M.slots[M.pick].k; M.mat = M.slots[M.pick].s; } M.mode = el.dataset.v; renderModal(); return;
    case 'rgo': S.day = el.dataset.k; S.sel = null; closeModal(); save(true); location.hash = 'journee'; return;
    case 'rpick': M.pick = +el.dataset.i; renderModal(); return;
    case 'rok': reportConfirm(); return;
    case 'rskip': reportNext(); return;
    case 'mmov': M.movable = !M.movable; M.userMov = true; renderModal(); return;
    case 'mallday': M.allDay = !M.allDay; if (M.allDay) { M.mode = 'manual'; M.movable = false; } renderModal(); return;
    case 'mmulti': M.multi = !M.multi; if (M.multi) { M.mode = 'manual'; M.allDay = false; M.recurring = false; if (!M.endDate || M.endDate <= M.mday) M.endDate = key(addDays(parseKey(M.mday), 1)); } renderModal(); return;
    case 'mrec': M.recurring = !M.recurring; if (M.recurring) M.multi = false; if (M.recurring && M.mode === 'sugg') M.mode = 'manual'; renderModal(); return;
    case 'mscope': M.scope = el.dataset.v; renderModal(); return;
    case 'rday': { const d = +el.dataset.v, r = M.rec; r.days = r.days.includes(d) ? r.days.filter(x => x !== d) : [...r.days, d]; renderModal(); return; }
    case 'runtil': M.rec.until = el.dataset.v === 'never' ? null : key(addDays(parseKey(M.mday), 90)); renderModal(); return;
    case 'nccolor': M.newCat.color = el.dataset.c; renderModal(); return;
    case 'cancelcat': M.newCat = null; renderModal(); return;
    case 'mpick': M.pick = +el.dataset.i; renderModal(); return;
    case 'mmode': M.mode = el.dataset.v; if (M.mode === 'manual' && M.slots && M.slots[M.pick]) { M.mday = M.slots[M.pick].k; M.mat = M.slots[M.pick].s; } renderModal(); return;
    case 'close': closeModal(); return;
    case 'confirm': { const b = M.buttons[+el.dataset.i]; closeModal(); if (b.fn) b.fn(); return; }
    case 'more': e.preventDefault(); M = { kind: 'more' }; renderModal(); return;
    case 'send': { const t = findTask(id); M = { kind: 'send', id, sday: t.date, sat: t.start }; renderModal(); return; }
    case 'accept': { const x = S.inbox.find(i => i.id === id); if (!x) return; S.inbox = S.inbox.filter(i => i.id !== id); S.tasks.push(mk({ title: x.title, cat: S.cats[0]?.id, date: x.date, start: x.start, dur: x.dur, est: x.dur, movable: false, seq: '0/0', lieu: x.lieu || '' })); if (API.ok && x.token) api('/invites/' + x.token + '/accept', { method: 'POST', body: '{}' }).catch(() => { }); toast(`« ${x.title} » ajoutée ${dayLabel(x.date).toLowerCase()} à ${hm(x.start)}`); break; }
    case 'decline': { const x = S.inbox.find(i => i.id === id); S.inbox = S.inbox.filter(i => i.id !== id); if (API.ok && x && x.token) api('/invites/' + x.token + '/decline', { method: 'POST', body: '{}' }).catch(() => { }); toast('Refusé'); break; }
    case 'sharecat': shareDraft.cats = shareDraft.cats.includes(id) ? shareDraft.cats.filter(c => c !== id) : [...shareDraft.cats, id]; render(); return;
    case 'shareics': { if (shareDraft.scope === 'cats' && !shareDraft.cats.length) { toast('Choisis au moins une catégorie'); return; } download('tempo-partage.ics', buildIcs(shareDraft.scope, shareDraft.cats, 'Planning partagé'), 'text/calendar'); toast('Fichier .ics téléchargé : envoie-le ou importe-le dans un agenda'); return; }
    case 'unshare': { const s = S.shares.find(x => x.id === id); S.shares = S.shares.filter(x => x.id !== id); if (API.ok && s && s.serverId) api('/shares/' + s.serverId, { method: 'DELETE' }).catch(() => { }); toast('Partage arrêté'); break; }
    case 'leaveshared': SHARED = null; history.replaceState(null, '', '#dashboard'); render(); return;
    case 'newgoal': M = { kind: 'goal', due: key(addDays(new Date(), 21)), parts: 'Choisir le nom de domaine ; 30\nRédiger la page d’accueil ; 90\nMettre en ligne ; 45' }; renderModal(); return;
    case 'delgoal': S.goals = S.goals.filter(g => g.id !== id); break;
    case 'newhabit': M = { kind: 'habit' }; renderModal(); return;
    case 'delhabit': S.habits = S.habits.filter(h => h.id !== id); break;
    case 'spread': { const g = S.goals.find(x => x.id === id); let n = 0; g.parts.filter(p => !p.taskId || !findTask(p.taskId)).forEach(p => { const t = mk({ title: p.t, cat: S.cats[0]?.id, dur: p.d, est: p.d, energy: 'haute', importance: 3 }); S.tasks.push(t); const s = suggest(p.d, 'haute', t.id, clamp(diffDays(TODAY(), g.due) + 1, 1, 60), 3).filter(x => x.k <= g.due)[0]; if (s) { t.date = s.k; t.start = s.s; p.taskId = t.id; n++; } else S.tasks.pop(); }); toast(n ? n + ' étape(s) placée(s) avant l’échéance, sur tes meilleurs créneaux' : 'Pas assez de place avant l’échéance'); break; }
    case 'range': S.statsRange = +el.dataset.v; break;
    case 'cb': S.a11y.cb = !S.a11y.cb; break;
    case 'notifperm': Notification.requestPermission().then(() => render()); return;
    case 'ics': download('tempo.ics', buildIcs('all', [], 'Tempo'), 'text/calendar'); return;
    case 'exportjson': download('tempo-sauvegarde-' + TODAY() + '.json', JSON.stringify(syncable(), null, 1), 'application/json'); return;
    case 'sample': enterDemo(); return;
    case 'exitdemo': exitDemo(); return;
    case 'wipe': confirmBox('Effacer toutes les données ?', 'Toutes tes tâches, catégories et réglages seront supprimés de cet appareil. Pense à télécharger une sauvegarde avant.', [{ label: 'Annuler' }, { label: 'Tout effacer', pri: true, fn: () => { localStorage.removeItem(STORE); S = blank(); AUTH = { step: 'start' }; render(); } }]); return;
    case 'booknew': M = { kind: 'book', id: null, e: { kind: 'lieu', name: '', adr: '', geo: null, trajet: '' } }; renderModal(); return;
    case 'bookedit': { const b = S.book.find(x => x.id === id); if (!b) return; M = { kind: 'book', id, e: { ...b } }; renderModal(); return; }
    case 'bkkind': M.e.kind = el.dataset.v; renderModal(); return;
    case 'bookdel': S.book = S.book.filter(x => x.id !== M.id); closeModal(); save(); render(); toast('Supprimé du répertoire'); return;
    case 'booksave': { const prev = M; M = { kind: 'book', id: null, back: prev, e: { kind: 'lieu', name: '', adr: prev.lieu, geo: prev.geo, trajet: prev.trajet || '' } }; renderModal(); return; }
    case 'guessundo': { const p = M.guessPrev; if (p) Object.assign(M, p); M.guessHint = null; M.guessDone = true; renderModal(); return; }
    case 'acctog': ACC_OPEN[id] = el.getAttribute('aria-expanded') !== 'true'; render(); return;
    case 'accall': S.accAll = el.dataset.v; ACC_OPEN = {}; save(); render(); return;
    case 'unfinish': { const t = mut(id); if (t) { t.status = 'prevue'; t.doneAt = null; save(); render(); toast('« ' + t.title + ' » n’est plus marquée comme faite'); } return; }
    case 'mremother': M.remOther = !M.remOther; renderModal(); return;
    case 'memoundo': { const p = M.memoPrev; if (p) Object.assign(M, p); M.memoHint = null; renderModal(); return; }
    case 'memoclear': S.memo = {}; save(); render(); toast('Tempo a oublié tes habitudes'); return;
    case 'pdel': { const p = PEO && PEO.people.find(x => x.id === id); confirmBox(`Retirer ${p ? p.name : 'ce proche'} ?`, 'Vous ne verrez plus vos plannings l’un l’autre. Vos tâches ne sont pas touchées.', [{ label: 'Annuler' }, { label: 'Retirer', pri: true, fn: () => api('/people/' + id, { method: 'DELETE' }).then(loadPeople).then(() => toast('C’est fait')).catch(e => toast(e.message)) }]); return; }
    case 'pcat': { const p = PEO.people.find(x => x.id === id), c = el.dataset.c; setGive(id, 'cats', p.giveCats.includes(c) ? p.giveCats.filter(x => x !== c) : [...p.giveCats, c]); return; }
    case 'gnew': M = { kind: 'group', id: null, gk: 'famille', name: 'Famille', members: [] }; renderModal(); return;
    case 'gedit': { const g = PEO.groups.find(x => x.id === id); if (!g) return; M = { kind: 'group', id, gk: g.kind, name: g.name, members: g.members.slice() }; renderModal(); return; }
    case 'gmem': M.members = M.members.includes(id) ? M.members.filter(x => x !== id) : [...M.members, id]; renderModal(); return;
    case 'gdel': { const gid = M.id; closeModal(); api('/groups/' + gid, { method: 'DELETE' }).then(loadPeople).then(() => toast('Groupe supprimé')).catch(e => toast(e.message)); return; }
    case 'cvmode': CV.mode = el.dataset.v; render(); return;
    case 'cvnav': { const d = parseKey(CV.k), n = +el.dataset.d; CV.k = key(CV.mode === 'day' ? addDays(d, n) : CV.mode === 'week' ? addDays(d, 7 * n) : CV.mode === 'month' ? new Date(d.getFullYear(), d.getMonth() + n, 1) : new Date(d.getFullYear() + n, 0, 1)); render(); return; }
    case 'cvtoday': CV.k = TODAY(); render(); return;
    case 'cvgrp': CV.grp = el.dataset.v; render(); return;
    case 'cvday': CV.k = el.dataset.k; CV.mode = 'day'; render(); return;
    case 'cvmonth': CV.k = key(new Date(parseKey(CV.k).getFullYear(), +el.dataset.m, 1)); CV.mode = 'month'; render(); return;
    case 'cvpick': openCommon(el.dataset.k, +el.dataset.s); return;
    case 'cvnew': openCommon(CV.mode === 'day' ? CV.k : TODAY(), null); if (M) { M.mode = 'sugg'; renderModal(); } return;
    case 'placecancel': { const b = PLACE; PLACE = null; if (b.from && b.from !== '#commun') location.hash = b.from.slice(1); else render(); setTimeout(() => { M = b; renderModal(); }, 60); return; }
    case 'mwith': { const v = el.dataset.v; if (v.startsWith('g:')) { const g = PEO.groups.find(x => x.id === v.slice(2)), ids = g ? g.members.filter(x => PEO.people.some(p => p.id === x && p.see)) : []; const all = ids.length && ids.every(x => M.with.includes(x)); M.with = all ? M.with.filter(x => !ids.includes(x)) : [...new Set([...M.with, ...ids])]; } else M.with = M.with.includes(v) ? M.with.filter(x => x !== v) : [...M.with, v]; M.pick = 0; renderModal(); return; }
    case 'mbig': { PLACE = M; PLACE.from = location.hash || '#dashboard'; CV = { mode: 'day', k: M.mday || TODAY(), grp: CV.grp }; M = null; renderModal(); if (location.hash === '#commun') render(); else location.hash = 'commun'; return; }
    case 'upgrade': location.hash = 'offres'; return;
    case 'reorg': openReorg(); return;
    case 'rotog': M.plan[+el.dataset.i].on = el.checked; renderModal(); return;
    case 'roapply': reorgApply(); return;
    case 'confetti': confetti(); return;
    case 'bilanstats': closeModal(); location.hash = 'stats'; return;
    case 'pushon': pushEnable(); return;
    case 'pushoff': pushDisable(); return;
    case 'pushtest': api('/push/test', { method: 'POST' }).then(r => toast(r.sent ? 'Notification de test envoyée' : 'Aucun appareil n’a répondu : réactive les notifications')).catch(e => toast(e.message || 'Test impossible')); return;
    case 'bilanparty': M = { kind: 'bilan' }; renderModal(); confetti(); return;
    case 'bilanok': S.bilanSeen = el.dataset.k; save(); render(); return;
    case 'syncon': api('/sync/' + el.dataset.p + '/connect', { method: 'POST', body: '{}' }).then(r => { location.href = r.url; }).catch(e => toast(e.message || 'Connexion impossible')); return;
    case 'syncnow': syncRun(true); return;
    case 'syncoff': confirmBox('Déconnecter cet agenda ?', 'Les rendez-vous importés disparaissent de Tempo. Ce que Tempo a déjà envoyé reste dans ton agenda.', [{ label: 'Annuler' }, { label: 'Déconnecter', pri: true, fn: async () => { try { await api('/sync/' + el.dataset.p, { method: 'DELETE' }); await pullState(); await loadSync(); render(); toast('Agenda déconnecté'); } catch (e) { toast(e.message || 'Impossible pour le moment'); } } }]); return;
    case 'mailday': S.mailp = { ...(S.mailp || {}), at: S.mailp && S.mailp.at != null ? null : 450 }; save(); pushMailp(); render(); return;
    case 'mailweek': S.mailp = { ...(S.mailp || {}), weekly: !(S.mailp && S.mailp.weekly) }; save(); pushMailp(); render(); return;
    case 'mailtest': api('/mail/test', { method: 'POST', body: '{}' }).then(() => toast('Exemple envoyé à ' + S.user.email)).catch(e => toast(e.message || 'Envoi impossible')); return;
    case 'geoon': S.geoOn = !S.geoOn; save(); render(); if (S.geoOn && navigator.geolocation) navigator.geolocation.getCurrentPosition(() => trafficTick(), () => { S.geoOn = false; save(); render(); toast('Position refusée : choisis plutôt un lieu de départ'); }); return;
    case 'promooff': PROMO = null; render(); return;
    case 'promoact': if (!S.user) { toast('Crée d’abord ton compte gratuit'); return; } api('/checkout', { method: 'POST', body: JSON.stringify({ code: PROMO.code, plan: PROMO.plan }) }).then(r => plusWelcome(`${SUBN[r.kind] || 'tempo+'} activé jusqu’au ${dateFr(r.until)} !`)).catch(e => toast(e.message || 'Code refusé')); return;
    case 'portal': openPortal(); return;
    case 'seat': { const id = el.dataset.id, p = PEO && PEO.people.find(x => x.id === id); if (!p) return; const on = !p.seat; api(on ? '/seats' : '/seats/' + id, on ? { method: 'POST', body: JSON.stringify({ user: id }) } : { method: 'DELETE' }).then(() => { p.seat = on; PEO.seats.used += on ? 1 : -1; render(); toast(on ? `${p.name} profite maintenant de tempo+` : `${p.name} repasse à l’offre gratuite`); }).catch(e => toast(e.message)); return; }
    case 'wantoff': wantSet(null); render(); return;
    case 'accback': ACC = { step: 'mail', email: ACC.email }; render(); return;
    case 'accresend': api('/auth/magic', { method: 'POST', body: JSON.stringify({ email: ACC.email }) }).then(() => toast('Nouveau code envoyé')).catch(e => toast(e.message || 'Envoi impossible')); return;
    case 'offm': OFFM = el.dataset.v === 'm'; render(); return;
    case 'offpick': if (!S.user) { wantSet({ plan: el.dataset.v, period: OFFM ? 'month' : 'year', code: PROMO && PROMO.kind === 'percent' ? PROMO.code : null }); location.hash = 'compte'; return; } if (S.user.sub && S.user.sub.manage) { openPortal(); return; } api('/checkout', { method: 'POST', body: JSON.stringify({ plan: el.dataset.v, period: OFFM ? 'month' : 'year', code: PROMO && PROMO.kind === 'percent' ? PROMO.code : undefined }) }).then(r => { if (r.url) location.href = r.url; else plusWelcome(); }).catch(e => toast(e.status === 401 ? 'Crée d’abord ton compte gratuit' : e.message || 'Paiement indisponible pour le moment')); return;
    case 'calnew': api('/cal', { method: 'POST', body: '{}' }).then(r => { S.calUrl = r.url; save(); render(); toast('Lien créé : ajoute-le à ton agenda'); }).catch(e => toast(e.message)); return;
    case 'calcopy': if (navigator.clipboard) navigator.clipboard.writeText(S.calUrl).then(() => toast('Lien copié'), () => toast(S.calUrl)); return;
    case 'caloff': api('/cal', { method: 'DELETE' }).then(() => { S.calUrl = null; save(); render(); toast('Lien désactivé'); }).catch(e => toast(e.message)); return;
    case 'login': location.hash = 'compte'; return;
    case 'logout': api('/auth/logout', { method: 'POST', body: '{}' }).catch(() => { }).finally(() => { S.user = null; save(true); render(); toast('Déconnecté. Tes données restent sur cet appareil.'); }); return;
    case 'authback': AUTH = { step: 'start' }; renderAuth(); return;
    case 'authresend': api('/auth/magic', { method: 'POST', body: JSON.stringify({ email: AUTH.email }) }).then(() => toast('Nouveau code envoyé'), err => toast(err.message || 'Envoi impossible')); return;
    case 'skipauth': AUTH = { step: 'onboard' }; renderAuth(); return;
    default: return;
  }
  save(); render();
});
document.addEventListener('change', e => {
  const el = e.target, a = el.dataset.act;
  if (a === 'sub') { const t = mut(el.dataset.id), s = t.subs[+el.dataset.i]; s.done = el.checked; if (s.done && S.run && S.run.id === t.id) s.real = Math.max(1, Math.round(elapsed() / 60000 - t.subs.filter((x, i) => x.done && i !== +el.dataset.i).reduce((q, x) => q + (x.real || 0), 0))); }
  else if (a === 'osel') { if (el.checked) OUNSEL.delete(el.dataset.id); else OUNSEL.add(el.dataset.id); render(); return; }
  else if (a === 'habit') { const h = S.habits.find(x => x.id === el.dataset.id); if (el.checked) h.days[TODAY()] = true; else delete h.days[TODAY()]; if (el.checked) toast(`${h.name} : série de ${streak(h)} jour(s)`); }
  else if (a === 'fcat') catOf(el.dataset.id).show = el.checked;
  else if (a === 'filt') S.filters[el.dataset.f] = el.checked;
  else if (a === 'importics' || a === 'importjson' || a === 'importcsv') { const f = el.files[0]; if (!f) return; if (f.size > 5e6) { toast('Fichier trop lourd (5 Mo maximum)'); return; } f.text().then(a === 'importics' ? importIcs : a === 'importcsv' ? importCsv : importJson); el.value = ''; return; }
  else if (el.dataset.live && M) { const l = el.dataset.live; if (l === 'lieu') { if (el.value !== M.lieu) { M.lieu = el.value; M.geo = null; M.userLieu = true; M.bookHint = null; } } else if (l === 'trajet') M.trajet = clamp(+el.value || 0, 0, 240); else if (l === 'remn') M.remN = el.value; seriesLive(); return; }
  else return;
  save(); render();
});
let DRAG = null;
const dragEl = e => e.target.closest && e.target.closest(DRAG && DRAG.sub ? '[data-sdrag]' : '[data-drag]');
document.addEventListener('dragstart', e => { const li = e.target.closest && e.target.closest('[data-drag],[data-sdrag]'); if (!li) return; DRAG = li.dataset.sdrag ? { sub: li.dataset.sdrag } : { id: li.dataset.drag, k: li.dataset.dk || S.day }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) { } li.classList.add('dragging'); });
document.addEventListener('dragend', () => { DRAG = null; document.querySelectorAll('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over')); });
document.addEventListener('dragover', e => { const li = DRAG && dragEl(e); if (!li) return; e.preventDefault(); document.querySelectorAll('.over').forEach(x => x.classList.remove('over')); if (DRAG.sub ? li.dataset.sdrag !== DRAG.sub : li.dataset.drag !== DRAG.id) li.classList.add('over'); });
document.addEventListener('drop', e => { const li = DRAG && dragEl(e); if (!li) return; e.preventDefault(); const d = DRAG; DRAG = null;
  if (d.sub) { const [a, i] = d.sub.split('|'), [b, j] = li.dataset.sdrag.split('|'); if (a === b) subMove(a, +i, +j); }
  else if (li.dataset.drag !== d.id) swapTasks(d.k, d.id, li.dataset.drag); });
document.addEventListener('input', e => {
  if (e.target.closest && e.target.closest('.popsearch') && POP) { const q = e.target.value.trim().toLowerCase(); POP.el.querySelectorAll('.opt').forEach(o => o.hidden = !!q && !o.textContent.toLowerCase().includes(q)); return; }
  const l = e.target.dataset.live; if (!l || !M) return;
  if (l === 'note') { M.note = e.target.value; return; }
  if (l === 'title') { M.title = e.target.value; clearTimeout(M.tm); M.tm = setTimeout(() => { if (!M) return; const p = proposed(M.title, M.d), mm = !M.id && applyMemo(), gg = !M.id && applyGuess(), bb = !M.id && applyBook(); if ((p && !M.userD && p.v !== M.d) || mm || gg || bb) { if (p && !M.userD) M.d = p.v; renderModal(); } }, 500); }
  else if (l === 'cname') M.name = e.target.value;
  else if (l === 'ncname') M.newCat.name = e.target.value;
  else if (l === 'lieu') { M.lieu = e.target.value; M.geo = null; M.bookHint = null; M.userLieu = true; adrSearch(e.target); seriesLive(); }
  else if (l === 'trajet' && M.kind === 'series') { M.trajet = clamp(+e.target.value || 0, 0, 240); seriesLive(); }
  else if (l === 'bk') { M.e[e.target.name] = e.target.value; if (e.target.name === 'adr') { M.e.geo = null; adrSearch(e.target); } }
  else if (l === 'gcode') M.code = e.target.value;
  else if (l === 'gname') M.name = e.target.value;
});
// ---------------------------------------------------------------- installer l'application
let INSTALL = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; });
addEventListener('appinstalled', () => { INSTALL = null; toast('Tempo est installé'); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installHow() {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return 'Dans Safari, touche le bouton Partager puis « Sur l’écran d’accueil ».';
  if (/Android/.test(ua)) return 'Ouvre le menu ⋮ du navigateur puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
  if (/Firefox\//.test(ua)) return 'Firefox ne sait pas installer d’application web : ouvre Tempo dans Chrome ou Edge, puis clique sur l’icône d’installation dans la barre d’adresse.';
  if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return 'Dans Safari, menu Fichier puis « Ajouter au Dock ».';
  return 'Clique sur l’icône d’installation à droite de la barre d’adresse, ou ouvre le menu du navigateur puis « Installer Tempo ».';
}
async function installApp() {
  if (INSTALL) { const p = INSTALL; INSTALL = null; p.prompt(); try { await p.userChoice; } catch (e) { } return; }
  confirmBox('Installer Tempo', installHow(), [{ label: 'Compris', pri: true, fn: () => { } }]);
}

// ---------------------------------------------------------------- dictée vocale (bouton micro, touche V)
const SPEECH = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
let VOICE = null, VOICE_OFF = false;
// Secours quand le navigateur ne fait pas la dictée : un champ où dicter avec l'outil du système.
function voiceHint() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|Android/.test(ua)) return 'Touche le micro de ton clavier et dis ta tâche.';
  if (/Mac/.test(ua)) return 'Appuie deux fois sur la touche Fn (ou 🌐) pour dicter avec ton Mac.';
  if (/Windows/.test(ua)) return 'Appuie sur Windows + H pour dicter avec Windows.';
  return 'Utilise la dictée de ton système pour remplir ce champ.';
}
function voiceType() { closePop(); M = { kind: 'vtext' }; renderModal(); setTimeout(() => { const i = document.querySelector('[data-form="vtext"] input'); if (i) i.focus(); }, 50); }

function voiceStart() {
  if (VOICE) { voiceStop(false); return; }
  if (!SPEECH || VOICE_OFF) { voiceType(); return; }
  closePop(); if (M) closeModal();
  const rec = new SPEECH(); rec.lang = S.lang === 'en' ? 'en-GB' : 'fr-FR'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
  const v = VOICE = { rec, txt: '', fin: '', err: '', cancel: false, done: false };
  rec.onresult = e => { let fin = '', mid = ''; for (const r of e.results) { if (r.isFinal) fin += r[0].transcript; else mid += r[0].transcript; } v.fin = fin.trim(); v.txt = (fin + ' ' + mid).trim(); if (VOICE === v) voiceDraw(); };
  rec.onerror = e => { v.err = e.error; };
  rec.onend = () => voiceEnd(v);
  try { rec.start(); } catch (e) { VOICE = null; toast('Je n’ai rien entendu, réessaie'); return; }
  voiceDraw();
}
function voiceEnd(v) {
  if (v.done) return; v.done = true; if (VOICE === v) { VOICE = null; voiceDraw(); } if (v.cancel) return;
  const q = (v.fin || v.txt).trim();
  if (q) { quickAdd(q); return; }
  if (v.err === 'network' || v.err === 'service-not-allowed' || v.err === 'language-not-supported') { VOICE_OFF = true; voiceType(); toast('Ton navigateur ne peut pas faire la dictée : utilise celle de ton système'); return; }
  toast(v.err === 'not-allowed' ? 'Autorise le micro pour Tempo dans ton navigateur' : 'Je n’ai rien entendu, réessaie');
}
function voiceStop(cancel) {
  const v = VOICE; if (!v) return; v.cancel = !!cancel;
  try { if (cancel) v.rec.abort(); else v.rec.stop(); } catch (e) { }
  if (cancel) voiceEnd(v); else setTimeout(() => voiceEnd(v), 1500);
}
function voiceDraw() {
  const L = $('#voiceL'); if (!L) return;
  L.innerHTML = VOICE ? `<div class="vov" role="dialog" aria-modal="true" aria-label="Dictée vocale"><div class="vbox"><div class="vwave" aria-hidden="true">${MIC}</div><b>Je t’écoute…</b>
    <div class="vtxt" aria-live="polite">${VOICE.txt ? esc(VOICE.txt) : '<span class="muted">Par exemple : « Dentiste jeudi à 14 h pendant une heure, rappel la veille »</span>'}</div>
    <div class="row" style="gap:8px;justify-content:center"><button class="btn" data-act="vcancel">Annuler</button><button class="btn pri" data-act="vstop">Terminé</button></div>
    <div class="small muted">La reconnaissance vocale est faite par ton navigateur (Google, Apple ou Microsoft).</div></div></div>` : '';
  const b = L.querySelector('[data-act="vstop"]'); if (b) b.focus();
}
// « Objectif … » et « Habitude … » (écrits ou dictés) ouvrent la bonne fenêtre, déjà remplie.
function quickGoalHabit(q) {
  let m = q.match(/^\s*(?:nouvel? )?(?:objectif|goal|new goal)\s*:?\s+(.+)$/i);
  if (m) {
    let rest = m[1], parts = '';
    const st = rest.match(/[,;]?\s*(?:avec (?:les )?étapes|étapes|with steps|steps)\s*:?\s*(.+)$/i);
    if (st) { parts = st[1].split(/\s*(?:,|;| puis | et | then | and )\s*/i).map(x => x.trim()).filter(Boolean).slice(0, 30).map(x => cap(x) + ' ; 30').join('\n'); rest = rest.slice(0, st.index); }
    const o = parseQuick(rest);
    const title = cap(o.title.replace(/\s+(?:pour|avant|d’ici|d'ici|by|before|for|le|on)\s*$/i, '').trim()).slice(0, 100);
    M = { kind: 'goal', title, due: o.day || key(addDays(new Date(), 21)), parts }; renderModal(); return true;
  }
  m = q.match(/^\s*(?:nouvelle )?(?:habitude|habit|new habit)\s*:?\s+(.+)$/i);
  if (m) {
    const name = cap(m[1].replace(/\s*(?:tous les jours|chaque jour|quotidienne(?:ment)?|every day|daily)\s*$/i, '').trim()).slice(0, 60);
    M = { kind: 'habit', name }; renderModal(); return true;
  }
  return false;
}
function quickAdd(q) { if (quickGoalHabit(q)) return; const o = parseQuick(q); openTask({ title: o.title, d: o.d || undefined, day: o.day, at: o.at });
    if (o.cat || o.rem.length) M.guessHint = null;
    if (o.cat) M.cat = o.cat; if (o.imp) M.importance = o.imp; if (o.urg) M.urgent = true; if (o.fixed) M.movable = false; if (o.allDay) M.allDay = true; { const b = bookFor(o.lieu || '') || bookFor(q, true); if (b) { M.lieu = b.adr; M.geo = b.geo || null; if (b.trajet) M.trajet = b.trajet; M.bookHint = b.name; M.memoHint = null; } else if (o.lieu) M.lieu = o.lieu; }
    if (o.rem.length) M.reminders = [...new Set(o.rem)].join(',');
    if (o.rec) { M.recurring = true; M.rec = o.rec; M.mode = 'manual'; if (!o.day) M.mday = TODAY(); if (M.mat == null) M.mat = 540; }
    if (!o.day && !o.rec) M.mode = 'sugg';
    M.nlp = [o.day ? dayLabel(o.day) : '', o.at != null ? hm(o.at) : '', o.d ? dur(o.d) : '', o.rec ? recLabel(o.rec).replace(' · sans fin', '') : '', ...o.seen].filter(Boolean);
    renderModal(); }
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; let kind = f.dataset.form;
  // Version personnelle : adresse et code personnel dans le même formulaire, sans e-mail envoyé.
  if (API.perso && (kind === 'authmail' || kind === 'accmail')) { const email = f.email.value.trim(); if (kind === 'accmail') { const nm = cap(String(f.name.value || '').trim().slice(0, 40)); if (nm) S.userName = nm; ACC = { step: 'code', email }; kind = 'acccode'; } else { AUTH = { step: 'mail', email }; kind = 'authcode'; } }
  if (kind === 'vtext') { const q = f.q.value.trim(); if (!q) return; closeModal(); quickAdd(q); return; }
  if (kind === 'quick') { const q = f.q.value.trim(); if (!q) { openTask(); M.mode = 'sugg'; renderModal(); return; } quickAdd(q); f.q.value = ''; return; }
  if (kind === 'addsub') { const t = mut(f.dataset.id), tt = f.t.value.trim().slice(0, 120); if (!tt) return; t.subs.push({ id: uid(), t: tt, d: +f.d.value ? clamp(+f.d.value, 5, 600) : 0, done: false, real: 0 }); save(); render(); return; }
  if (kind === 'task') { saveTaskModal(f.title.value.trim()); return; }
  if (kind === 'series') { saveSeries(); return; }
  if (kind === 'book') {
    const e = M.e, name = cap(String(f.name.value).trim().slice(0, 40)); if (!name) return;
    const b = { id: M.id || uid(), kind: e.kind === 'perso' ? 'perso' : 'lieu', name, adr: String(f.adr.value).trim().slice(0, 120), geo: e.geo || null, trajet: clamp(Math.round(+f.trajet.value || 0), 0, 240), tel: f.tel ? String(f.tel.value).trim().slice(0, 30) : '', email: f.email ? String(f.email.value).trim().slice(0, 200) : '' };
    if (S.book.some(x => x.id !== b.id && norm(x.name) === norm(b.name))) { toast('« ' + name + ' » existe déjà dans ton répertoire'); return; }
    S.book = [...S.book.filter(x => x.id !== b.id), b]; save();
    if (M.back) { M = M.back; M.bookHint = b.name; if (b.trajet) M.trajet = b.trajet; renderModal(); } else { closeModal(); render(); }
    toast('« ' + name + ' » enregistré : tape « chez ' + name + ' » ou « ' + name + ' » dans une tâche'); return;
  }
  if (kind === 'accmail') { const email = f.email.value.trim(), name = cap(String(f.name.value || '').trim().slice(0, 40)); if (name) S.userName = name; try { await api('/auth/magic', { method: 'POST', body: JSON.stringify({ email }) }); ACC = { step: 'code', email }; render(); } catch (err) { toast(err.message || 'Envoi impossible pour le moment'); } return; }
  if (kind === 'acccode') { const code = f.code.value.replace(/\D/g, ''); if (code.length !== 6) { toast('Le code contient 6 chiffres'); return; } try { const r = await api('/auth/code', { method: 'POST', body: JSON.stringify({ email: ACC.email, code, name: S.userName || '' }) }); S.user = { name: r.user.name || r.user.email.split('@')[0], email: r.user.email }; S.onboarded = true; ACC = { step: 'mail', email: '' }; await pullState(); fetchInbox(); try { const me = await api('/me'); if (me.user) { S.user.plus = !!me.user.plus; S.user.sub = me.user.sub || null; } } catch (e) { } save(); loadPeople(); loadSync(); render(); toast('Compte prêt, tu es connecté(e)'); wantGo(); } catch (err) { toast(err.message || 'Code refusé'); } return; }
  if (kind === 'accname') { const name = cap(String(f.name.value).trim().slice(0, 40)); if (!name) return; S.user.name = name; save(); render(); api('/me', { method: 'PATCH', body: JSON.stringify({ name }) }).then(() => { toast('Prénom enregistré'); loadPeople(); }).catch(e => toast(e.message)); return; }
  if (kind === 'promo') { const code = String(f.code.value).trim().toUpperCase(); if (code.length < 4) { toast('Saisis ton code'); return; } if (!S.user) { wantSet({ code }); location.hash = 'compte'; return; } try { const r = await api('/promo', { method: 'POST', body: JSON.stringify({ code }) }); PROMO = { code, ...r.promo }; render(); } catch (err) { toast(err.message || 'Code refusé'); } return; }
  if (kind === 'pinvite') { const email = f.email.value.trim(); try { const r = await api('/invite', { method: 'POST', body: JSON.stringify({ email, group: INVG || null }) }); if (navigator.clipboard) navigator.clipboard.writeText(r.link).catch(() => { }); confirmBox(email && r.mailed ? 'Invitation envoyée' : 'Lien d’invitation prêt', `${email && r.mailed ? 'Un e-mail est parti à ' + email + '. ' : ''}Le lien est copié. Envoie-le à ton proche par SMS ou WhatsApp : ${r.link} · Ou donne-lui le code ${r.code}, à saisir dans Partage › Mes proches. Valable 7 jours.`, [{ label: 'OK', pri: true }]); f.reset(); } catch (err) { toast(err.message || 'Invitation impossible'); } return; }
  if (kind === 'group') { const name = String(f.name.value).trim().slice(0, 40); if (!name) return; const body = { name, kind: M.gk }, mem = M.members.slice(), gid = M.id; closeModal(); try { const id = gid || (await api('/groups', { method: 'POST', body: JSON.stringify(body) })).id; await api('/groups/' + id, { method: 'PATCH', body: JSON.stringify({ name, members: mem }) }); await loadPeople(); toast('Groupe « ' + name + ' » enregistré'); } catch (err) { toast(err.message || 'Enregistrement impossible'); } return; }
  if (kind === 'gjoin') { const c = String(f.code.value).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 8) { toast('Le code contient 8 caractères'); return; } if (!S.user) { localStorage.setItem('tempo-join', c); S.onboarded = false; AUTH = { step: 'start' }; renderAuth(); return; } await joinCode(c); return; }
  if (kind === 'cat') { const name = f.name.value.trim().slice(0, 40); if (!name) return; if (M.id) { const c = catOf(M.id); c.name = name; c.color = M.color; } else S.cats.push({ id: uid(), name, color: M.color, show: true }); closeModal(); save(); render(); return; }
  if (kind === 'ev') { const long = M.type === 'conge' || M.type === 'periode'; S.events.push({ id: uid(), title: f.title.value.trim().slice(0, 80), type: M.type, date: M.date, end: long ? M.end : M.date, yearly: !long }); closeModal(); save(); render(); toast('Ajouté'); return; }
  if (kind === 'send') {
    const t = findTask(M.id), to = f.to.value.trim().slice(0, 200), msg = f.msg.value.trim().slice(0, 300), assign = f.assign.checked, payload = { title: t.title, date: M.sday, start: M.sat, dur: t.dur, lieu: t.lieu || '', msg };
    if (API.ok && S.user) { try { const r = await api('/invites', { method: 'POST', body: JSON.stringify({ to, assign, task: payload }) }); S.sent.push({ ...payload, to, assign, status: 'pending', via: 'tempo' }); if (assign) mut(M.id).assigned = to; closeModal(); save(); render(); if (r.mailed === false) copyLink(r.link); else toast('Envoyé à ' + to + ' · tu seras prévenu(e) de sa réponse'); } catch (err) { toast(err.message || 'Envoi impossible pour le moment'); } return; }
    const one = mk({ ...t, id: uid(), date: M.sday, start: M.sat, rec: null, reminders: [] }), d = parseKey(M.sday);
    const prevTasks = S.tasks; S.tasks = [one]; const ics = buildIcs('all', [], t.title); S.tasks = prevTasks;
    download('tempo-' + family(t.title).replace(/[^a-z0-9]+/g, '-').slice(0, 30) + '.ics', ics, 'text/calendar');
    const body = `Bonjour,\n\nJe te propose : ${t.title}\nQuand : ${JOURSL[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} à ${hm(M.sat)} (${dur(t.dur)})${t.lieu ? '\nOù : ' + t.lieu : ''}${msg ? '\n\n' + msg : ''}\n\nLe fichier .ics joint ajoute le créneau à ton agenda.\n`;
    location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent('Proposition : ' + t.title) + '&body=' + encodeURIComponent(body);
    S.sent.push({ ...payload, to, assign, status: 'pending', via: 'mail' }); closeModal(); save(); render(); toast('Message prêt dans ta messagerie : joins le fichier .ics téléchargé'); return;
  }
  if (kind === 'share') {
    const email = f.email.value.trim().slice(0, 200);
    if (shareDraft.scope === 'cats' && !shareDraft.cats.length) { toast('Choisis au moins une catégorie'); return; }
    try { const r = await api('/shares', { method: 'POST', body: JSON.stringify({ email, scope: shareDraft.scope, cats: shareDraft.cats }) }); S.shares.push({ id: uid(), serverId: r.id, email, scope: shareDraft.scope, cats: shareDraft.cats.slice() }); save(); render(); if (r.mailed === false) copyLink(r.link); else toast('Invitation envoyée à ' + email); } catch (err) { toast(err.message || 'Partage impossible pour le moment'); } return;
  }
  if (kind === 'goal') { const parts = f.parts.value.split('\n').map(l => l.split(';')).filter(p => p[0].trim()).slice(0, 30).map(([t, d]) => ({ id: uid(), t: t.trim().slice(0, 100), d: clamp(+d || 30, 5, 600), taskId: null })); S.goals.push({ id: uid(), title: f.title.value.trim().slice(0, 100), due: M.due, parts }); closeModal(); save(); render(); return; }
  if (kind === 'habit') { S.habits.push({ id: uid(), name: f.name.value.trim().slice(0, 60), days: {} }); closeModal(); save(); render(); return; }
  if (kind === 'authmail') { const email = f.email.value.trim(); try { await api('/auth/magic', { method: 'POST', body: JSON.stringify({ email }) }); AUTH = { step: 'mail', email }; renderAuth(); } catch (err) { toast(err.message || 'Envoi impossible pour le moment'); } return; }
  if (kind === 'authcode') { const code = f.code.value.replace(/\D/g, ''); if (code.length !== 6) { toast('Le code contient 6 chiffres'); return; } try { const r = await api('/auth/code', { method: 'POST', body: JSON.stringify({ email: AUTH.email, code, name: S.userName || '' }) }); S.user = { name: r.user.name || r.user.email.split('@')[0], email: r.user.email }; AUTH = { step: S.onboarded ? 'done' : 'onboard' }; await pullState(); fetchInbox(); api('/me').then(me => { if (me.user && S.user) { S.user.plus = !!me.user.plus; loadPeople(); render(); } }).catch(() => { }); save(); render(); toast('Adresse confirmée, tu es connecté(e)'); wantGo(); } catch (err) { toast(err.message || 'Code refusé'); } return; }
  if (kind === 'onboard') { const name = cap(f.name.value.trim().slice(0, 40)); if (S.user) { S.user.name = name; api('/me', { method: 'PATCH', body: JSON.stringify({ name }) }).then(loadPeople).catch(() => { }); } S.userName = name; S.zone = AUTH.zone || S.zone; S.onboarded = true; AUTH = { step: 'done' }; save(); if (f.sample.checked) { enterDemo(); return; } render(); toast('Bienvenue ' + name + ' ! Ton planning est prêt.'); return; }
});
document.addEventListener('keydown', e => {
  if (popKey(e)) return;
  if (FOCUS && !M) { if (e.key === 'Escape') { e.preventDefault(); focusClose(); render(); return; } if (e.key === ' ' && !e.target.closest('input,textarea,button,[contenteditable]') && S.run) { e.preventDefault(); pauseTask(); return; } return; }
  if (e.key === 'Escape' && VOICE) { voiceStop(true); return; }
  if (e.key === 'Escape' && M) { closeModal(); return; }
  if ((e.key === 'v' || e.key === 'V') && !M && !VOICE && !e.target.closest('input,textarea,[contenteditable]') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); voiceStart(); return; }
  if (e.key === 'n' && !M && !e.target.closest('input,textarea,[contenteditable]') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openTask(); M.mode = 'sugg'; renderModal(); }
});
document.addEventListener('pointermove', e => { const g = e.target.closest && e.target.closest('[data-tip]'); tipAt(e, g ? esc(g.dataset.tip) : null); }, { passive: true });
let rzT, rzW = innerWidth; addEventListener('resize', () => { if (innerWidth === rzW) return; rzW = innerWidth; closePop(); clearTimeout(rzT); rzT = setTimeout(() => { if (view() === 'stats' && !M) render(); }, 200); });

// ---------------------------------------------------------------- lot 6 : Pomodoro plein écran, matrice des priorités, modifier toute une série
// Pomodoro plein écran : un grand minuteur et rien d'autre. L'écran reste allumé, un petit son marque chaque changement de bloc.
let FOCUS = null, WAKELOCK = null, FOCUSPH = null;
function focusOpen(id) {
  const t = findTask(id); if (!t) return;
  closePop(); if (M) closeModal();
  FOCUS = { id: S.run && findTask(S.run.id) === t ? S.run.id : t.id }; FOCUSPH = null;
  try { const d = document.documentElement; if (d.requestFullscreen && !document.fullscreenElement && matchMedia('(pointer:fine)').matches) d.requestFullscreen().catch(() => { }); } catch (e) { }
  focusWake();
  renderFocus();
  setTimeout(() => { const b = document.querySelector('#focusov .fbtns .btn'); if (b) b.focus({ preventScroll: true }); }, 30);
}
function focusWake() { try { if (navigator.wakeLock && !WAKELOCK) navigator.wakeLock.request('screen').then(w => { WAKELOCK = w; w.addEventListener('release', () => { WAKELOCK = null; }); }).catch(() => { }); } catch (e) { } }
document.addEventListener('visibilitychange', () => { if (FOCUS && !document.hidden) focusWake(); });
function focusClose() {
  lastView = null;
  FOCUS = null; FOCUSPH = null; const o = $('#focusov'); if (o) o.remove(); document.body.classList.remove('focusing');
  try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { }); } catch (e) { }
  try { if (WAKELOCK) WAKELOCK.release(); } catch (e) { } WAKELOCK = null;
}
function focusInfo(t) {
  const sq = seqOf(t), running = !!(S.run && S.run.id === t.id), e = running ? seqE() : 0, segs = sq ? seqSegs(sq, t.dur) : [];
  let k = 'idle', phase = sq ? 'Prête · ' + seqLabel(sq) : 'Prête à démarrer', left = t.dur, frac = 0, next = '', j = -1;
  if (running) {
    if (sq) {
      const a = seqAt(sq, t.dur, seqE()); j = a.j;
      if (!a.g) { k = 'end'; phase = 'Séquence terminée'; left = 0; frac = 1; next = 'Bravo ! Tu peux terminer la tâche.'; }
      else { k = a.g.k === 'w' ? 'w' : 'p'; phase = a.g.k === 'w' ? `Concentration · bloc ${a.g.i + 1} sur ${segs.filter(g => g.k === 'w').length}` : a.g.k === 'L' ? 'Longue pause' : 'Pause'; left = a.left; frac = a.frac; const n = segs[a.j + 1]; next = n ? (n.k === 'w' ? `Ensuite : ${n.d} min de concentration` : `Ensuite : ${n.k === 'L' ? 'longue pause' : 'pause'} de ${n.d} min`) : 'Ensuite : c’est fini !'; }
    } else { left = Math.max(0, t.dur - e); frac = Math.min(1, e / Math.max(1, t.dur)); k = left > 0 ? 'w' : 'end'; phase = left > 0 ? 'Concentration' : 'Temps écoulé'; next = left > 0 ? `Fin prévue à ${hm(nowMin() + left)}` : 'Termine la tâche ou ajoute 5 minutes.'; }
    if (S.run.paused) phase = 'En pause · ' + phase;
  }
  return { k, phase, left, frac, next, j, segs, e, sq, running };
}
const fmtLeft = l => { const s = Math.max(0, Math.round(l * 60)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
const FR = 140, FC = 2 * Math.PI * FR;
function focusSeg(f) { let t0 = 0; return f.segs.map(g => { const a = clamp((f.e - t0) / g.d, 0, 1); t0 += g.d; return `<span title="${g.k === 'w' ? 'Concentration' : g.k === 'L' ? 'Longue pause' : 'Pause'} · ${g.d} min" style="flex:${g.d};background:linear-gradient(90deg,${g.k === 'w' ? 'var(--acc)' : 'var(--mute)'} ${a * 100}%,var(--line2) 0)"></span>`; }).join(''); }
function renderFocus() {
  if (!FOCUS) return;
  const t = findTask(FOCUS.id); if (!t) { focusClose(); return; }
  const f = focusInfo(t), c = catOf(t.cat), snd = S.focusSound !== false;
  let o = $('#focusov');
  if (!o) { o = document.createElement('div'); o.id = 'focusov'; o.className = 'focusov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Minuteur plein écran'); document.body.appendChild(o); document.body.classList.add('focusing'); }
  o.dataset.ph = f.k; o.dataset.paused = f.running && S.run.paused ? '1' : '';
  FOCUSPH = f.k + '|' + f.j;
  o.innerHTML = `<div class="fhead"><span class="tag" style="color:color-mix(in srgb, ${c.color} 80%, var(--ink));background:color-mix(in srgb, ${c.color} 16%, var(--surf))">${esc(c.name)}</span>
      <button type="button" class="ibtn ml" data-act="fsound" aria-pressed="${snd}" aria-label="${snd ? 'Couper le son des changements de bloc' : 'Activer le son des changements de bloc'}" title="${snd ? 'Son activé' : 'Son coupé'}">${snd ? '🔔' : '🔕'}</button>
      <button type="button" class="ibtn" data-act="focusx" aria-label="Quitter le plein écran" title="Quitter (Échap)">✕</button></div>
    <div class="fmid">
      <div class="fphase" data-f="phase">${esc(f.phase)}</div>
      <div class="fring"><svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="${FR}" class="trk"/><circle cx="160" cy="160" r="${FR}" class="arc" data-f="arc" stroke-dasharray="${FC.toFixed(1)}" stroke-dashoffset="${(FC * (1 - f.frac)).toFixed(1)}"/></svg><div class="ftime num" role="timer" aria-label="Temps restant" data-f="time">${fmtLeft(f.left)}</div></div>
      <h2 class="ftitle">${esc(t.title)}</h2>
      <div class="fnext muted" data-f="next">${esc(f.next)}</div>
      ${f.segs.length > 1 ? `<div class="seqbar fseq" data-f="seq">${focusSeg(f)}</div>` : ''}
      ${t.subs.length ? `<div class="fsubs">${t.subs.map((s, i) => `<label class="chk"><input type="checkbox" class="check" ${s.done ? 'checked' : ''} data-act="sub" data-id="${t.id}" data-i="${i}"><span class="${s.done ? 'ok' : ''}">${esc(s.t)}</span></label>`).join('')}</div>` : ''}
    </div>
    <div class="fbtns">${f.running ? `<button type="button" class="btn" data-act="pause">${S.run.paused ? '▶ Reprendre' : '❚❚ Pause'}</button>${f.sq && f.k !== 'end' && f.segs[f.j + 1] ? `<button type="button" class="btn" data-act="fskip">${f.k === 'w' ? 'Prendre ma pause' : 'Reprendre le travail'}</button>` : ''}<button type="button" class="btn" data-act="fplus">+5 min</button><button type="button" class="btn pri" data-act="finish" data-id="${t.id}">✓ Terminer</button>`
      : t.status === 'faite' ? `<span class="muted">Faite${t.real ? ' en ' + dur(t.real) : ''}</span><button type="button" class="btn pri" data-act="focusx">Fermer</button>`
      : `<button type="button" class="btn pri fbig" data-act="fstart" data-id="${t.id}">▶ Démarrer</button>`}</div>
    <div class="muted small fkeys">Espace : pause · Échap : quitter</div>`;
}
function focusTick() {
  if (!FOCUS) return; const o = $('#focusov'), t = findTask(FOCUS.id); if (!o || !t) return;
  const f = focusInfo(t), ph = f.k + '|' + f.j;
  if (ph !== FOCUSPH) { if (f.running && FOCUSPH && FOCUSPH.split('|')[0] !== 'idle') chime(f.k); renderFocus(); return; }
  const q = s => o.querySelector(`[data-f="${s}"]`);
  const tm = q('time'); if (tm) tm.textContent = fmtLeft(f.left);
  const ar = q('arc'); if (ar) ar.setAttribute('stroke-dashoffset', (FC * (1 - f.frac)).toFixed(1));
  const ph2 = q('phase'); if (ph2 && ph2.textContent !== f.phase) ph2.textContent = f.phase;
  const nx = q('next'); if (nx && nx.textContent !== f.next) nx.textContent = f.next;
  const sq = q('seq'); if (sq) sq.innerHTML = focusSeg(f);
  if (f.running && !S.run.paused) document.title = fmtLeft(f.left) + ' · ' + t.title;
}
// Petit carillon fait maison (pas de fichier son) : deux notes montantes pour le travail, descendantes pour la pause.
function chime(k) {
  if (S.focusSound === false) return;
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const a = chime.ctx || (chime.ctx = new A()); if (a.state === 'suspended') a.resume();
    (k === 'w' ? [523, 784] : k === 'end' ? [784, 659, 1047] : [784, 523]).forEach((hz, i) => { const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + i * 0.2; o.type = 'sine'; o.frequency.value = hz; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.45); o.start(s); o.stop(s + 0.5); });
    if (navigator.vibrate) navigator.vibrate(k === 'end' ? [150, 80, 150] : 150);
  } catch (e) { }
}
function focusSkip() { const t = FOCUS && findTask(FOCUS.id); if (!t || !S.run || S.run.id !== t.id) return; const sq = seqOf(t); if (!sq) return; const a = seqAt(sq, t.dur, seqE()); if (!a.g) return; S.run.off = (S.run.off || 0) + Math.ceil(a.left * 60000) + 50; save(true); FOCUSPH = null; renderFocus(); chime(a.g.k === 'w' ? 'p' : 'w'); }

// ---- priorités à la création (lot 7)
const PRIOS = [[1, '🔥 Urgente et importante'], [2, 'Importante'], [3, 'Urgente'], [4, 'Normale']];
// À la création, une tâche n'est urgente que si tu le dis (la matrice, elle, devine d'après la date tant que tu n'as rien choisi).
const prioOf = o => { const i = o.importance === 3, u = o.urgent === true; return i && u ? 1 : i ? 2 : u ? 3 : 4; };
function setPrio(o, q) {
  if (q <= 2) o.importance = 3; else if (o.importance === 3) o.importance = 2;
  if (q === 1 || q === 3) o.urgent = true; else if (o.urgent === true) o.urgent = false;
}
// Premier créneau libre, au plus tôt, sur les prochains jours (mêmes règles que les suggestions).
function earliestSlot(d, ignore, days) {
  const base = new Date(), nm = nowMin();
  for (let o = 0; o < days; o++) {
    const k = key(addDays(base, o)); if (onLeave(k)) continue;
    const b = busy(k, ignore);
    for (let s = Math.max(480, Math.ceil(WAKEk(k) / 15) * 15); s + d <= BEDk(k) - 30; s += 15) {
      if (o === 0 && s < nm + 10) continue;
      if (b.some(([x, y]) => s < y + 10 && s + d + 10 > x)) continue;
      return { k, s };
    }
  }
  return null;
}
// Une tâche urgente et importante pas faite ne reste pas en retard : Tempo la replace aussitôt, au plus tôt, et te prévient.
function urgentSweep() {
  const T = TODAY(), nm = nowMin(); let n = 0;
  for (const t of S.tasks) {
    if (t.importance !== 3 || t.urgent !== true || t.rec || t.status === 'faite' || !t.movable || t.allDay || t.ext || (t.endDate && t.endDate > t.date)) continue;
    if (S.run && S.run.id === t.id) continue;
    if (!(t.date < T || (t.date === T && t.start + t.dur + 15 <= nm))) continue;
    const rest = restOf(t), s = earliestSlot(rest, t.id, 7);
    if (!s) continue;
    if (rest < t.dur) t.subs = t.subs.filter(x => !x.done);
    t.date = s.k; t.start = s.s; t.dur = rest; t.status = 'prevue'; t.missed = (t.missed || 0) + 1;
    if (!(t.reminders || []).length) t.reminders = [10];
    S.dismissed = (S.dismissed || []).filter(x => x !== t.id);
    n++;
    const where = dayLabel(s.k).toLowerCase() + ' à ' + hm(s.s);
    if (notifOn('urgent')) fireNotif('Urgent, pas encore fait : ' + t.title, `Replacée ${where} · rappel ${t.reminders[0] >= 1440 ? 'la veille' : t.reminders[0] + ' min avant'}`, 'urg' + t.id + s.k + s.s);
    else toast(`« ${t.title} » replacée ${where}`);
  }
  if (n) { save(); if (!M) render(); }
}

// Matrice des priorités : deux questions, important ? urgent ? Quatre carrés, quatre attitudes.
const QS = [
  { q: 1, t: 'Urgent et important', h: 'À faire maintenant', d: 'Ta priorité du moment : ne la laisse pas traîner.', c: '#F87171', act: 'start', al: '▶ Démarrer' },
  { q: 2, t: 'Important, pas urgent', h: 'À planifier', d: 'Le carré de la sérénité : bloque un créneau avant que ça devienne urgent.', c: 'var(--acc)', act: 'postpone', al: 'Planifier' },
  { q: 3, t: 'Urgent, pas important', h: 'À alléger ou confier', d: 'Fais-le vite, raccourcis-le, ou envoie-le à quelqu’un.', c: '#FBBF24', act: 'send', al: 'Confier' },
  { q: 4, t: 'Ni urgent ni important', h: 'Plus tard… ou jamais', d: 'Reporte sans culpabiliser, ou supprime.', c: '#94A3B8', act: 'postpone', al: 'Reporter' }
];
const QOPTS = () => QS.map(Q => ({ v: Q.q, label: Q.q + ' · ' + Q.h, meta: Q.t.toLowerCase() }));
const isUrgent = t => t.urgent != null ? !!t.urgent : t.date <= key(addDays(new Date(), 1));
const quadOf = t => { const i = t.importance === 3, u = isUrgent(t); return i && u ? 1 : i ? 2 : u ? 3 : 4; };
// Seulement ce que l'on peut choisir de faire : ni rendez-vous fixes, ni séances récurrentes, ni journées entières.
function matrixTasks() {
  const lim = key(addDays(new Date(), 14)), T = TODAY();
  return S.tasks.filter(t => !t.rec && t.status !== 'faite' && !t.allDay && t.movable && !t.endDate && t.date <= lim && !(t.date < T && S.dismissed.includes(t.id)))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}
function moveQuad(id, q) {
  const t = mut(id); if (!t) return;
  if (q <= 2) t.importance = 3; else if (t.importance === 3) t.importance = 2;
  t.urgent = q === 1 || q === 3;
  save(); render(); toast(`« ${t.title} » → ${QS[q - 1].h}`);
}
function mxCard(t, Q) {
  const c = catOf(t.cat), late = t.date < TODAY(), today = t.date === TODAY();
  const act = Q.q === 1 && !today ? { act: 'open', al: 'Voir' } : Q;
  return `<div class="mxc" draggable="true" data-qdrag="${t.id}"><span class="dot" style="background:${c.color};margin-top:6px"></span>
    <div class="grow" style="min-width:0"><button type="button" class="mxt" data-act="open" data-id="${t.id}">${esc(t.title)}</button><div class="muted small">${late ? '<b style="color:#EA580C">en retard</b> · ' : ''}${dayLabel(t.date)} ${hm(t.start)} · ${dur(t.dur)}</div></div>
    <div class="mxa"><button type="button" class="btn sm" data-act="${act.act}" data-id="${t.id}">${act.al}</button><span class="mxsel">${sel('mx_' + t.id, quadOf(t), QOPTS(), v => moveQuad(t.id, +v), `aria-label="Changer de carré : ${esc(t.title)}" title="Changer de carré"`)}</span></div></div>`;
}
function vPriorites() {
  const ts = matrixTasks(), by = QS.map(Q => ts.filter(t => quadOf(t) === Q.q));
  const quad = (Q, i) => `<section class="card mxq" data-qdrop="${Q.q}" style="--qc:${Q.c}" aria-label="${Q.q}. ${Q.h} (${Q.t})"><div class="top" style="gap:10px"><span class="mxn">${Q.q}</span><div><h2>${Q.h}</h2><div class="muted small">${Q.t}</div></div><span class="mxcount ml">${by[i].length}</span></div>
    <p class="small ink2" style="margin:2px 0 4px">${Q.d}</p><div class="col" style="gap:6px">${by[i].map(t => mxCard(t, Q)).join('') || `<div class="mxempty muted small">${Q.q === 1 ? 'Aucun incendie à éteindre 🎉' : Q.q === 2 ? 'Mets ici ce qui compte vraiment pour toi : sport, projet, famille…' : 'Rien ici'}</div>`}</div></section>`;
  return `<div class="top"><h1>${tr('priorites')}</h1><span class="muted small ml">${ts.length} tâche(s) sur les 14 prochains jours</span></div>
  <p class="muted" style="margin:0 0 14px;max-width:760px">Deux questions pour savoir quoi faire en premier : est-ce <b class="ink2">important</b> pour toi ? Est-ce que ça <b class="ink2">presse</b> ? Glisse une tâche d’un carré à l’autre, ou change-la de carré avec son menu. Une tâche est urgente si elle est prévue d’ici demain, sauf si tu en décides autrement.</p>
  ${by[0].length > 4 ? `<div class="okline small" style="margin-bottom:12px">Beaucoup de tâches dans le carré 1 : c’est souvent le signe qu’il faut en planifier davantage à l’avance (carré 2).</div>` : ''}
  <div class="mx"><span></span><div class="mxh">⏰ Urgent</div><div class="mxh">🗓️ Pas urgent</div>
    <div class="mxv"><span>★ Important</span></div>${quad(QS[0], 0)}${quad(QS[1], 1)}
    <div class="mxv"><span>Pas important</span></div>${quad(QS[2], 2)}${quad(QS[3], 3)}</div>
  <p class="muted small" style="margin-top:12px">Les rendez-vous fixes, les journées entières et les tâches récurrentes n’apparaissent pas ici : seulement ce que tu peux choisir de faire, de décaler ou d’abandonner.</p>`;
}
let QDRAG = null;
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-qdrag]'); if (!c) return; QDRAG = c.dataset.qdrag; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) { } c.classList.add('dragging'); });
document.addEventListener('dragover', e => { if (!QDRAG) return; const z = e.target.closest && e.target.closest('[data-qdrop]'); if (!z) return; e.preventDefault(); document.querySelectorAll('.mxq.over').forEach(x => x !== z && x.classList.remove('over')); z.classList.add('over'); });
document.addEventListener('drop', e => { if (!QDRAG) return; const z = e.target.closest && e.target.closest('[data-qdrop]'), id = QDRAG; QDRAG = null; document.querySelectorAll('.mxq.over,.mxc.dragging').forEach(x => x.classList.remove('over', 'dragging')); if (!z) return; e.preventDefault(); const t = findTask(id); if (t && quadOf(t) !== +z.dataset.qdrop) moveQuad(id, +z.dataset.qdrop); });
document.addEventListener('dragend', () => { if (QDRAG == null) { document.querySelectorAll('.mxq.over').forEach(x => x.classList.remove('over')); return; } QDRAG = null; document.querySelectorAll('.mxq.over,.mxc.dragging').forEach(x => x.classList.remove('over', 'dragging')); });

// Modifier toute une série en une fois : durée, heure, décalage d'un ou plusieurs jours, adresse, catégorie, importance, rappels.
// Le passé n'est jamais réécrit : la série est coupée à la prochaine séance (ou à la date choisie) et seule la suite change.
const shiftK = (k, n) => key(addDays(parseKey(k), n));
function shifted(m, n) {
  const r = { ...m.rec };
  if (r.freq === 'weekly') r.days = (r.days && r.days.length ? r.days : [parseKey(m.date).getDay()]).slice();
  if (!n) return { ...m, rec: r, skip: (m.skip || []).slice() };
  if (r.freq === 'weekly') r.days = [...new Set(r.days.map(d => ((d + n) % 7 + 7) % 7))];
  if (r.until) r.until = shiftK(r.until, n);
  return { ...m, date: shiftK(m.date, n), rec: r, skip: (m.skip || []).map(k => shiftK(k, n)) };
}
function nextOcc(m, fromK, n, noSkip) { const t = noSkip ? { ...m, skip: [] } : m, out = []; for (let i = 0; i < 800 && out.length < n; i++) { const k = shiftK(fromK, i); if (recMatches(t, k)) out.push(k); } return out; }
function openSeries(id) {
  const t = findTask(id), mid = t && (t.master || t.parent || (t.rec ? t.id : null)), m = mid && S.tasks.find(x => x.id === mid);
  if (!m || !m.rec) { toast('Cette tâche ne fait pas partie d’une série'); return; }
  closePop();
  M = { kind: 'series', mid: m.id, from: t.rec ? TODAY() : t.date, scope: 'all', title: m.title, d: m.dur, at: m.start, shift: 0, lieu: m.lieu || '', geo: m.geo || null, trajet: m.trajet || 0, cat: m.cat, importance: m.importance, reminders: (m.reminders || []).join(',') || '0', kids: true };
  M.orig = { d: M.d, at: M.at, lieu: M.lieu, trajet: M.trajet, cat: M.cat, importance: M.importance, reminders: M.reminders };
  renderModal();
}
function seriesCut(m) { const from = M.scope === 'from' ? M.from : TODAY(); const k = nextOcc(m, from, 1, true)[0]; return k && k > m.date ? k : null; }
const seriesChanged = () => [M.d !== M.orig.d && 'durée', M.at !== M.orig.at && 'heure', M.shift && 'jours', (M.lieu !== M.orig.lieu || M.trajet !== M.orig.trajet) && 'adresse', M.cat !== M.orig.cat && 'catégorie', M.importance !== M.orig.importance && 'importance', M.reminders !== M.orig.reminders && 'rappels'].filter(Boolean);
function seriesLive() { if (!M || M.kind !== 'series') return; const c = seriesChanged(), b = $('#schg'), sb = document.querySelector('form[data-form=series] button.btn.pri'); if (b) b.textContent = c.length ? 'Ce qui change : ' + c.join(', ') : 'Rien n’a encore changé'; if (sb) sb.disabled = !c.length; }
function seriesModal() {
  const m = S.tasks.find(x => x.id === M.mid); if (!m) return '<div class="modal">Série introuvable</div>';
  const cut = seriesCut(m), from = cut || m.date, sm = shifted({ ...m, date: from }, M.shift), next = nextOcc(sm, shiftK(M.scope === 'from' ? M.from : TODAY(), Math.min(0, M.shift)), 4).filter(k => k >= TODAY());
  const kids = S.tasks.filter(x => x.parent === m.id && x.status !== 'faite' && x.date >= (cut || (M.scope === 'from' ? M.from : TODAY())));
  const fd = parseKey(M.from), canFrom = M.from > m.date && M.from > TODAY();
  const lbl = k => `${JOURS[parseKey(k).getDay()]} ${parseKey(k).getDate()} ${MC[parseKey(k).getMonth()]}`;
  const changed = seriesChanged();
  const kidN = kids.map(x => ({ k: M.shift ? shiftK(x.date, M.shift) : x.date, s: M.kids && M.at !== M.orig.at ? M.at : x.start, d: M.kids && M.d !== M.orig.d ? M.d : x.dur, kid: true }));
  const prev = [...next.map(k => ({ k, s: M.at, d: M.d })), ...kidN].sort((a, b) => a.k.localeCompare(b.k)).slice(0, 4);
  return `<form class="modal" data-form="series" aria-label="Modifier toute la série"><div class="top"><h2>Modifier toute la série</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    <div class="ink2"><b>« ${esc(m.title)} »</b> <span class="muted small">· ${esc(recLabel(m.rec))}</span></div>
    ${canFrom ? `<div class="seg" role="group" aria-label="À partir de quand"><button type="button" data-act="sscope" data-v="all" aria-pressed="${M.scope === 'all'}">Toutes les prochaines séances</button><button type="button" data-act="sscope" data-v="from" aria-pressed="${M.scope === 'from'}">À partir du ${JOURS[fd.getDay()]} ${fd.getDate()} ${MC[fd.getMonth()]}</button></div>` : ''}
    <div class="row" style="gap:10px"><div class="f" style="flex:1 1 150px">Durée${sel('sdur', M.d, durOpts(M.d), v => { M.d = +v; renderModal(); }, 'aria-label="Durée"', 'dur')}</div>
      <div class="f" style="flex:1 1 150px">Heure de début${sel('sat', M.at, timeOptions(0, 1425, 15), v => { M.at = +v; renderModal(); }, 'aria-label="Heure de début"')}</div></div>
    <div class="f">Décaler les séances<div class="row sshift" style="gap:8px;align-items:center"><button type="button" class="btn sm" data-act="sshift" data-d="-1" ${M.shift <= -6 ? 'disabled' : ''}>← 1 jour plus tôt</button><span class="num" style="min-width:92px;text-align:center">${M.shift ? (M.shift > 0 ? '+' : '−') + Math.abs(M.shift) + ' jour' + (Math.abs(M.shift) > 1 ? 's' : '') : 'Mêmes jours'}</span><button type="button" class="btn sm" data-act="sshift" data-d="1" ${M.shift >= 6 ? 'disabled' : ''}>1 jour plus tard →</button></div>
      ${M.shift ? `<span class="okline small">Nouveau rythme : ${esc(recLabel(sm.rec))}</span>` : ''}</div>
    <div class="row" style="gap:10px"><div class="f adr" style="flex:2 1 180px"><label for="lieuIn">Adresse</label><input id="lieuIn" class="inp" data-live="lieu" maxlength="120" value="${esc(M.lieu)}" placeholder="Aucune adresse" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="adrList"><div id="adrList" class="adrlist" role="listbox" hidden></div>${M.geo ? '<span class="small link">✓ Adresse précise</span>' : ''}</div><label class="f" style="flex:1 1 100px">Trajet (min)<input class="inp" data-live="trajet" type="number" inputmode="numeric" min="0" max="240" step="5" value="${M.trajet || 0}"></label></div>
    <div class="row" style="gap:16px;align-items:flex-end"><div class="f" style="flex:1 1 170px">Catégorie${sel('scat', M.cat, S.cats.map(c => ({ v: c.id, label: c.name, sw: c.color })), v => { M.cat = v; renderModal(); })}</div>
      <div class="f">Importance<div class="chips">${[[1, 'Basse'], [2, 'Normale'], [3, 'Haute']].map(([v, l]) => `<button type="button" data-act="mimp" data-v="${v}" aria-pressed="${M.importance === v}">${l}</button>`).join('')}</div></div></div>
    <div class="f">Rappels<div class="chips" role="group" aria-label="Rappels">${[...new Set([...REM_PRESETS, ...remArr()])].sort((a, b) => a - b).map(x => `<button type="button" data-act="mremt" data-v="${x}" aria-pressed="${remArr().includes(x)}">${remLabel(x)}</button>`).join('')}</div></div>
    ${kids.length ? `<div class="set" style="padding:4px 0;border:0"><span class="grow">Inclure les ${kids.length} séance(s) déjà modifiée(s) une par une<div class="muted small">${M.kids ? 'Elles reçoivent aussi les changements ci-dessus.' : 'Elles gardent leurs réglages ; seul un décalage de jours les déplace.'}</div></span><button type="button" class="switch" role="switch" aria-checked="${M.kids}" data-act="skids" aria-label="Inclure les séances déjà modifiées"></button></div>` : ''}
    <div class="card col" style="gap:6px;background:var(--field);padding:12px"><b class="small" id="schg">${changed.length ? 'Ce qui change : ' + changed.join(', ') : 'Rien n’a encore changé'}</b>
      <span class="muted small">Prochaines séances : ${prev.map(o => `${lbl(o.k)} ${hm(o.s)}–${hm(o.s + o.d)}${o.kid ? ' (modifiée à part)' : ''}`).join(' · ') || 'aucune'}${prev.length >= 4 ? '…' : ''}</span>
      <span class="muted small">Les séances passées ne bougent pas : ton historique reste intact.</span></div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn pri" ${changed.length ? '' : 'disabled'}>Appliquer à la série</button></div></form>`;
}
function saveSeries() {
  let m = S.tasks.find(x => x.id === M.mid); if (!m) { closeModal(); return; }
  const O = M.orig, N = M.shift, ch = {};
  if (M.d !== O.d) { ch.dur = M.d; ch.est = M.d; }
  if (M.at !== O.at) ch.start = M.at;
  if (M.lieu !== O.lieu || M.trajet !== O.trajet) { ch.lieu = M.lieu.slice(0, 120); ch.geo = M.lieu ? M.geo || null : null; ch.trajet = M.lieu ? clamp(+M.trajet || 0, 0, 240) : 0; }
  if (M.cat !== O.cat) ch.cat = M.cat;
  if (M.importance !== O.importance) ch.importance = M.importance;
  if (M.reminders !== O.reminders) ch.reminders = remArr();
  if (!Object.keys(ch).length && !N) { closeModal(); return; }
  const cut = seriesCut(m);
  if (cut) { // la série est coupée en deux : l'ancienne s'arrête la veille, la nouvelle reprend à cette date
    const n = mk({ ...m, id: uid(), date: cut, rec: shifted(m, 0).rec, skip: (m.skip || []).filter(k => k >= cut), subs: m.subs.map(s => ({ ...s, id: uid(), done: false, real: 0 })), ext: null });
    m.rec = { ...m.rec, until: shiftK(cut, -1) }; m.skip = (m.skip || []).filter(k => k < cut);
    S.tasks.forEach(x => { if (x.parent === m.id && x.date >= cut) x.parent = n.id; });
    S.tasks.push(n); m = n;
  }
  const from = cut || m.date, sm = shifted(m, N);
  const doneKids = S.tasks.filter(x => x.parent === m.id && x.status === 'faite').map(x => x.date), kidsOn = M.kids;
  Object.assign(m, ch, { date: sm.date, rec: sm.rec, skip: (m.skip || []).map(k => N && !doneKids.includes(k) ? shiftK(k, N) : k) });
  let nk = 0;
  S.tasks.forEach(x => { if (x.parent !== m.id || x.status === 'faite' || x.date < from) return; if (N) x.date = shiftK(x.date, N); if (kidsOn) Object.assign(x, ch); nk++; });
  const what = [ch.dur && 'durée ' + dur(ch.dur), ch.start != null && 'début ' + hm(ch.start), N && (N > 0 ? '+' : '−') + Math.abs(N) + ' j', ch.lieu != null && (ch.lieu ? 'adresse' : 'adresse retirée'), ch.cat && 'catégorie', ch.importance && 'importance', ch.reminders && 'rappels'].filter(Boolean);
  S.sel = null; closeModal(); save(); render();
  toast(`Série « ${m.title} » mise à jour : ${what.join(', ')}${nk ? ` · ${nk} séance(s) modifiée(s) à part ${kidsOn ? 'aussi mise(s) à jour' : N ? 'déplacée(s)' : 'inchangée(s)'}` : ''}`);
}

// ---------------------------------------------------------------- tempo+ (lot 4) : trafic, réorganisation, bilan, agendas, e-mails
// Trafic en temps réel : avant chaque départ, la durée du trajet est recalculée avec le trafic (TomTom, via le serveur).
const LIVE = {};
const trj = t => { const l = LIVE[t.id]; return l && Date.now() - l.at < 20 * 60e3 ? l.min : (t.trajet || 0); };
const liveOf = t => { const l = LIVE[t.id]; return l && Date.now() - l.at < 20 * 60e3 ? l : null; };
const homeGeo = () => { const b = (S.book || []).find(x => x.id === S.home); return b && b.geo ? b.geo : null; };
const myPos = () => new Promise(res => { if (!S.geoOn || !navigator.geolocation) return res(null); navigator.geolocation.getCurrentPosition(p => res([p.coords.latitude, p.coords.longitude]), () => res(null), { maximumAge: 10 * 60e3, timeout: 8000 }); });
async function trafficTick() {
  if (!isPlus() || !API.traffic || document.hidden) return;
  const T = TODAY(), nm = nowMin();
  const due = timed(T).filter(t => t.geo && isFinite(t.geo[0]) && t.status === 'prevue' && t.start - (t.trajet || 15) - nm < 180 && t.start - nm > -5 && !(LIVE[t.id] && Date.now() - LIVE[t.id].at < 8 * 60e3)).slice(0, 3);
  if (!due.length) return;
  const from = (await myPos()) || homeGeo(); if (!from) return;
  let changed = false;
  for (const t of due) {
    try {
      const r = await api(`/route?from=${(+from[0]).toFixed(5)},${(+from[1]).toFixed(5)}&to=${(+t.geo[0]).toFixed(5)},${(+t.geo[1]).toFixed(5)}`);
      LIVE[t.id] = { min: r.min, delay: r.delay, at: Date.now() }; changed = true;
      const id = 'traf|' + t.id + '|' + T;
      if (notifOn('depart') && t.trajet && r.min >= t.trajet + 5 && !S.notified[id]) { S.notified[id] = T; save(true); fireNotif(`Trafic chargé : pars à ${hm(t.start - r.min)}`, `${t.title} · ${r.min} min de trajet au lieu de ${t.trajet}`, id); }
    } catch (e) { if (e.status === 503 || e.status === 402) return; }
  }
  if (changed && ['dashboard', 'journee'].includes(view()) && !M) render();
}
const trafTxt = t => { const l = liveOf(t); return l ? ` <span class="small ${l.delay >= 5 ? '' : 'muted'}" style="${l.delay >= 5 ? 'color:#FB923C' : ''}">· trafic en direct${l.delay >= 5 ? ' +' + l.delay + ' min' : ', fluide'}</span>` : ''; };

// Réorganise ma semaine : replace les tâches en retard, celles des journées trop chargées et celles qui se chevauchent.
function reorgPlan() {
  const T = TODAY(), nm = nowMin(), dow = (parseKey(T).getDay() + 6) % 7, n = Math.max(3, 7 - dow), ks = [...Array(n)].map((_, i) => key(addDays(parseKey(T), i)));
  const real = id => S.tasks.find(x => x.id === id && !x.rec && !(x.endDate && x.endDate > x.date) && !x.allDay && x.movable && x.status !== 'faite' && !x.ext);
  const cand = new Map();
  pending().forEach(t => { if (real(t.id)) cand.set(t.id, 'en retard'); });
  timed(T).forEach(t => { if (real(t.id) && t.status === 'prevue' && t.start + t.dur <= nm) cand.set(t.id, 'pas faite tout à l’heure'); });
  const cap = Math.max(60, BED() - WAKE() - 150);
  for (const k of ks) {
    let l = load(k); if (l <= 0.9) continue;
    const mov = timed(k).filter(t => real(t.id) && t.status === 'prevue' && !cand.has(t.id) && (k > T || t.start > nm)).sort((a, b) => (a.importance || 2) - (b.importance || 2) || b.dur - a.dur);
    while (l > 0.85 && mov.length) { const t = mov.shift(); cand.set(t.id, 'journée trop chargée'); l -= (t.dur + (t.trajet || 0)) / cap; }
  }
  for (const k of ks) { const ts = timed(k).filter(t => t.status === 'prevue'); ts.forEach((a, i) => ts.slice(i + 1).forEach(b => { if (b.start < a.start + a.dur && real(b.id) && !cand.has(b.id) && (k > T || b.start > nm)) cand.set(b.id, 'chevauche « ' + a.title + ' »'); })); }
  if (!cand.size) return [];
  const list = [...cand.keys()].map(real).filter(Boolean).sort((a, b) => (b.importance || 2) - (a.importance || 2) || b.dur - a.dur);
  const saved = list.map(t => ({ t, d: t.date, s: t.start, du: t.dur }));
  list.forEach(t => { t.date = '0000-00-00'; });
  const plan = [];
  try {
    for (const t of list) {
      const o = saved.find(x => x.t === t), rest = o.d < T ? restOf(Object.assign({}, t, { dur: o.du })) : o.du, s = suggest(rest, t.energy, t.id, n, t.importance)[0];
      if (s && !(s.k === o.d && s.s === o.s)) { t.date = s.k; t.start = s.s; t.dur = rest; plan.push({ id: t.id, title: t.title, fk: o.d, fs: o.s, k: s.k, s: s.s, d: rest, why: cand.get(t.id), on: true }); }
      else { t.date = o.d; t.start = o.s; }
    }
  } finally { saved.forEach(({ t, d, s, du }) => { t.date = d; t.start = s; t.dur = du; }); }
  return plan.sort((a, b) => (a.k + pad(Math.floor(a.s / 60)) + pad(a.s % 60)).localeCompare(b.k + pad(Math.floor(b.s / 60)) + pad(b.s % 60)));
}
function openReorg() {
  if (!isPlus()) { location.hash = 'offres'; toast('« Réorganise ma semaine » fait partie de tempo+'); return; }
  const plan = reorgPlan();
  if (!plan.length) { toast('Ta semaine est déjà bien organisée : rien à déplacer'); return; }
  M = { kind: 'reorg', plan }; renderModal();
}
function reorgModal() {
  const P = M.plan, on = P.filter(x => x.on).length;
  return `<div class="modal" aria-label="Réorganise ma semaine"><div class="top"><h2>Réorganise ma semaine</h2><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    <p class="muted small" style="margin:0">Tempo replace ${P.length} tâche${P.length > 1 ? 's' : ''} sur tes meilleurs créneaux, sans toucher à ce qui est fixe ni aux repas. Décoche ce que tu veux garder tel quel.</p>
    <div class="col" style="gap:8px;max-height:52vh;overflow:auto">${P.map((x, i) => `<label class="chk rorg" style="align-items:flex-start;gap:10px"><input type="checkbox" class="check" data-act="rotog" data-i="${i}" ${x.on ? 'checked' : ''}><span style="min-width:0"><b>${esc(x.title)}</b><span class="muted small" style="display:block">${x.fk < TODAY() ? 'En retard (' + dayLabel(x.fk).toLowerCase() + ')' : dayLabel(x.fk) + ' ' + hm(x.fs)} → <b class="link">${dayLabel(x.k)} ${hm(x.s)}</b> · ${dur(x.d)}</span><span class="small muted" style="display:block">${esc(x.why)}</span></span></label>`).join('')}</div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn" data-act="close">Annuler</button><button type="button" class="btn pri" data-act="roapply" ${on ? '' : 'disabled'}>Appliquer (${on})</button></div></div>`;
}
function reorgApply() {
  const P = M.plan.filter(x => x.on);
  P.forEach(x => { const m = mut(x.id); if (!m) return; if (m.date < TODAY()) m.subs = m.subs.filter(s => !s.done); m.date = x.k; m.start = x.s; m.dur = x.d; m.status = 'prevue'; });
  closeModal(); save(); render(); toast(`${P.length} tâche${P.length > 1 ? 's' : ''} replacée${P.length > 1 ? 's' : ''} sur ta semaine`);
}

// Bilan automatique de la semaine (dimanche soir et lundi)
function bilanWeek() {
  const T = TODAY(), d = parseKey(T), dow = (d.getDay() + 6) % 7, nm = nowMin();
  if (!(dow === 6 && nm >= 1020) && dow !== 0) return null;
  const mon = key(addDays(d, dow === 6 ? -6 : -7)), ks = [...Array(7)].map((_, i) => key(addDays(parseKey(mon), i)));
  if (S.bilanSeen === mon) return null;
  let planned = 0, done = 0, mins = 0; const by = {};
  ks.forEach(k => timed(k).forEach(t => { if (t.occ) return; planned++; if (t.status === 'faite') { done++; mins += t.dur; by[t.cat] = (by[t.cat] || 0) + t.dur; } }));
  if (!planned) return null;
  const late = S.tasks.filter(t => !t.rec && t.movable && t.status !== 'faite' && t.date >= mon && t.date <= ks[6] && t.date < T).length;
  return { mon, planned, done, mins, late, top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3) };
}
function bilanBox() {
  if (!isPlus()) return '';
  const b = bilanWeek(); if (!b) return '';
  const rate = Math.round(b.done / b.planned * 100), st = (v, l) => `<div class="bst"><b>${v}</b><span class="muted small">${l}</span></div>`;
  return `<section class="card col bilanc" style="gap:10px" aria-label="Bilan de la semaine"><div class="top"><b>Bilan de ta semaine</b>${PLUSB}<button class="ibtn ml" data-act="bilanok" data-k="${b.mon}" aria-label="Masquer le bilan">✕</button></div>
    <div class="bsts">${st(b.done + '/' + b.planned, 'tâches faites')}${st(rate + ' %', 'réussite')}${st(dur(b.mins), 'de travail')}</div>
    ${b.top.length ? `<div class="small ink2">Ton temps : ${b.top.map(([c, m]) => `<span style="white-space:nowrap"><span class="dot" style="background:${catOf(c).color};margin-right:4px"></span>${esc(catOf(c).name)} ${dur(m)}</span>`).join(' · ')}</div>` : ''}
    <div class="small ${b.late ? '' : 'ink2'}">${b.late ? `${b.late} tâche${b.late > 1 ? 's' : ''} pas encore faite${b.late > 1 ? 's' : ''}.` : 'Aucune tâche en retard, bravo.'}</div>
    <div class="row" style="gap:8px">${b.late ? '<button class="btn sm pri" data-act="reorg">Réorganise ma semaine</button>' : ''}${rate >= 90 ? '<button class="btn sm pri" data-act="bilanparty">Fêter ça 🎉</button>' : ''}<a class="btn sm" href="#stats">Mes statistiques</a></div></section>`;
}

// Semaine réussie (90 % ou plus) : le bilan s'ouvre en grand, avec des confettis, une fois par semaine.
function bilanParty() {
  if (!isPlus() || M || view() !== 'dashboard') return;
  const b = bilanWeek(); if (!b || b.done / b.planned < 0.9 || S.bilanParty === b.mon) return;
  S.bilanParty = b.mon; save(true); M = { kind: 'bilan' }; renderModal(); confetti();
}
function bilanModal() {
  const b = bilanWeek() || { planned: 0, done: 0, mins: 0, late: 0, top: [], mon: '' }, rate = b.planned ? Math.round(b.done / b.planned * 100) : 0, st = (v, l) => `<div class="bst"><b>${v}</b><span class="muted small">${l}</span></div>`;
  return `<div class="modal bilanw" aria-label="Bilan de la semaine"><div class="top"><span class="plusb">tempo+</span><button type="button" class="ibtn ml" data-act="close" aria-label="Fermer">✕</button></div>
    <div class="bwin"><div class="bwrate num">${rate} %</div><h2>${rate >= 100 ? 'Semaine parfaite !' : 'Semaine réussie !'}</h2><p class="ink2" style="margin:0">${rate >= 100 ? 'Tu as fait toutes tes tâches prévues. Bravo.' : `Tu as fait ${b.done} tâches sur ${b.planned}. Bravo.`}</p></div>
    <div class="bsts">${st(b.done + '/' + b.planned, 'tâches faites')}${st(dur(b.mins), 'de travail')}${st(b.late, 'en retard')}</div>
    ${b.top.length ? `<div class="small ink2" style="text-align:center">Ton temps : ${b.top.map(([c, m]) => `<span style="white-space:nowrap"><span class="dot" style="background:${catOf(c).color};margin-right:4px"></span>${esc(catOf(c).name)} ${dur(m)}</span>`).join(' · ')}</div>` : ''}
    <div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn" data-act="confetti">Encore des confettis</button><button type="button" class="btn pri" data-act="bilanstats">Mes statistiques</button></div></div>`;
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.className = 'confetti'; cv.width = W * dpr; cv.height = H * dpr; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#5EEAD4', cols = [acc, '#FBBF24', '#F472B6', '#60A5FA', '#A78BFA', '#34D399', '#FB923C'];
  const P = [...Array(Math.min(220, Math.round(W / 4)))].map((_, i) => { const left = i % 2 === 0; return { x: left ? -10 : W + 10, y: H * (0.55 + Math.random() * 0.25), vx: (left ? 1 : -1) * (4 + Math.random() * 9), vy: -(9 + Math.random() * 11), r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: cols[i % cols.length], round: Math.random() < 0.25 }; });
  const t0 = performance.now();
  (function step(t) {
    const el = t - t0; g.clearRect(0, 0, W, H);
    for (const p of P) { p.vy += 0.32; p.vx *= 0.985; p.vy = Math.min(p.vy, 7); p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, Math.min(1, (4200 - el) / 800)); g.fillStyle = p.c; if (p.round) { g.beginPath(); g.arc(0, 0, p.w / 2.4, 0, 6.28); g.fill(); } else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); g.restore(); }
    if (el < 4200) requestAnimationFrame(step); else cv.remove();
  })(t0);
}

// Notifications push : elles arrivent même quand Tempo est fermé (téléphone, ordinateur, montre connectée reliée au téléphone).
const PUSHK = 'tempo-push', SRV_TAG = /^(deb|fin|dep|matin|retard|bilan|bday|ev)|\|\d{4}-\d\d-\d\d\|/;
const PUSH = { key: null, on: localStorage.getItem(PUSHK) === '1', busy: false };
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const b64u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function pushSubscribe() {
  const reg = await navigator.serviceWorker.ready;
  if (!PUSH.key) PUSH.key = (await api('/push/key')).key;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(PUSH.key) });
  await api('/push/sub', { method: 'POST', body: JSON.stringify({ sub: sub.toJSON(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) });
}
async function pushEnable() {
  if (!pushSupported()) { toast(isIOS() && !standalone() ? 'Sur iPhone, installe d’abord Tempo sur l’écran d’accueil, puis active les notifications depuis l’appli' : 'Ce navigateur ne gère pas les notifications'); return; }
  PUSH.busy = true; render();
  try {
    if (await Notification.requestPermission() !== 'granted') throw new Error('Notifications refusées : autorise-les dans les réglages du navigateur');
    await pushSubscribe(); PUSH.on = true; localStorage.setItem(PUSHK, '1'); toast('Notifications activées sur cet appareil');
  } catch (e) { toast(e.message || 'Activation impossible pour le moment'); }
  PUSH.busy = false; render();
}
async function pushDisable() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('/push/sub', { method: 'DELETE', body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => { }); await sub.unsubscribe(); } } catch (e) { }
  PUSH.on = false; localStorage.removeItem(PUSHK); render(); toast('Notifications désactivées sur cet appareil');
}
async function pushResync() { if (PUSH.on && S.user && API.push && !DEMO && pushSupported() && Notification.permission === 'granted') try { await pushSubscribe(); } catch (e) { } }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'nav' && (VIEWS[d.hash] || /^tache=/.test(d.hash || ''))) location.hash = d.hash; else if (d.type === 'push-resub') pushResync(); else if (d.type === 'pull' && API.ok && S.user && !DEMO) pullState(); });
function pushRow(np) {
  const hint = isIOS() && !standalone() ? '<div class="muted small">Sur iPhone et iPad : installe d’abord Tempo sur l’écran d’accueil (bouton Partager › Sur l’écran d’accueil).</div>' : '';
  if (S.user && API.push && !DEMO) {
    if (PUSH.on && np === 'granted') return `<div class="set"><span class="grow">Notifications sur cet appareil<div class="muted small">Activées, même quand Tempo est fermé. Elles s’affichent aussi sur ta montre connectée si elle reçoit celles du téléphone.</div></span><button class="btn sm" data-act="pushtest">Tester</button><button class="btn sm" data-act="pushoff">Couper</button></div>`;
    return `<div class="set"><span class="grow">Recevoir les notifications même Tempo fermé<div class="muted small">${np === 'denied' ? 'Bloquées dans les réglages du navigateur : autorise-les pour ce site, puis réessaie.' : 'Rappels, départ, résumé du matin… directement sur ton téléphone, ton ordinateur et ta montre. À activer sur chaque appareil.'}</div>${hint}</span><button class="btn sm pri" data-act="pushon" ${PUSH.busy ? 'disabled' : ''}>${PUSH.busy ? 'Activation…' : 'Activer'}</button></div>`;
  }
  return `<div class="set"><span class="grow">Notifications du navigateur<div class="muted small">${np === 'granted' ? 'Activées. Elles s’affichent tant que Tempo est ouvert dans un onglet ou installé.' : np === 'denied' ? 'Bloquées dans les réglages du navigateur.' : np === 'unsupported' ? 'Non prises en charge par ce navigateur.' : 'Pour recevoir les rappels 1 h et 15 min avant.'}${S.user || DEMO ? '' : ' Avec un compte gratuit, elles arrivent même quand Tempo est fermé.'}</div></span>${np === 'default' ? '<button class="btn sm pri" data-act="notifperm">Activer</button>' : ''}${S.user || DEMO ? '' : '<a class="btn sm" href="#compte">Créer mon compte</a>'}</div>`;
}

// Agendas connectés (synchro dans les deux sens), e-mails, trajets
let SYNC = null, SYNCT = null;
const syncOn = () => !!(isPlus() && SYNC && Object.values(SYNC).some(p => p.connected));
async function loadSync() { if (!API.ok || !S.user || !isPlus() || DEMO) { SYNC = null; return; } try { SYNC = (await api('/sync')).providers; } catch (e) { SYNC = null; } }
async function syncRun(force) {
  if (!syncOn()) return;
  try { const r = await api('/sync/run', { method: 'POST', body: JSON.stringify({ force: !!force }) }); if (r.changed) await pullState(); if (force || r.error) { await loadSync(); if (view() === 'reglages') render(); } if (force) toast(r.error ? r.error : r.changed ? 'Agendas synchronisés : nouveautés ajoutées' : 'Agendas synchronisés'); } catch (e) { if (force) toast(e.message || 'Synchro impossible'); }
}
const syncSoon = () => { if (!syncOn()) return; clearTimeout(SYNCT); SYNCT = setTimeout(() => syncRun(false), 6000); };
const ago = ts => { if (!ts) return 'jamais'; const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `le ${new Date(ts).toLocaleDateString('fr-FR')}`; };
const PLOGO = { google: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3" fill="#fff" stroke="#DADCE0"/><rect x="3" y="4" width="18" height="5" rx="2" fill="#4285F4"/><text x="12" y="18" text-anchor="middle" font-size="8" font-weight="700" fill="#4285F4" font-family="Arial">31</text></svg>', outlook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="#0A64C9"/><text x="12" y="16.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="Arial">O</text></svg>' };
function syncCard() {
  const head = `<div class="top"><h2>Agendas connectés</h2>${PLUSB}</div>`;
  const pitch = '<p class="ink2" style="margin:0">Google Agenda et Outlook, dans les deux sens : tes rendez-vous apparaissent dans Tempo, et tes tâches Tempo dans ton agenda.</p>';
  if (!S.user) return `<section class="card col" style="gap:10px">${head}${pitch}<span class="muted small">Crée d’abord ton compte gratuit.</span></section>`;
  if (!isPlus()) return `<section class="card col" style="gap:10px">${head}${pitch}<div class="row" style="justify-content:flex-end">${UPG()}</div></section>`;
  const P = SYNC || { google: { label: 'Google Agenda' }, outlook: { label: 'Outlook' } };
  return `<section class="card col" style="gap:4px">${head}
    ${Object.entries(P).map(([k, p]) => `<div class="set">${PLOGO[k]}<div class="grow"><b>${esc(p.label)}</b><div class="muted small">${p.connected ? `${esc(p.account || 'Connecté')} · ${p.error ? `<span style="color:#F87171">${esc(p.error)}</span>` : 'synchronisé ' + ago(p.last)}` : p.available === false ? 'Bientôt disponible' : 'Non connecté'}</div></div>${p.connected ? `<button class="btn sm" data-act="syncnow">Synchroniser</button><button class="btn sm" data-act="syncoff" data-p="${k}">Déconnecter</button>` : `<button class="btn sm pri" data-act="syncon" data-p="${k}" ${p.available === false ? 'disabled' : ''}>Connecter</button>`}</div>`).join('')}
    <p class="muted small" style="margin:6px 0 0">Les rendez-vous de ton agenda arrivent dans Tempo comme tâches fixes ; Tempo planifie autour. Mise à jour toutes les 15 minutes et à chaque modification.</p></section>`;
}
const MAILT = timeOptions(300, 660, 15);
function mailCard() {
  const head = `<div class="top"><h2>Résumés par e-mail</h2>${PLUSB}</div>`;
  const pitch = '<p class="ink2" style="margin:0">Chaque matin, ta journée dans ta boîte mail à l’heure de ton choix. Et chaque dimanche à 18 h, le bilan de ta semaine.</p>';
  if (!S.user) return '';
  if (!isPlus()) return `<section class="card col" style="gap:10px">${head}${pitch}<div class="row" style="justify-content:flex-end">${UPG()}</div></section>`;
  const mp = S.mailp || {};
  return `<section class="card col" style="gap:4px">${head}
    <div class="set"><span class="grow">Résumé de ma journée<div class="muted small">Tes tâches, l’heure de départ pour tes trajets et ce qui est en retard.</div></span><button class="switch" role="switch" aria-checked="${mp.at != null}" data-act="mailday" aria-label="Résumé de ma journée"></button></div>
    ${mp.at != null ? `<div class="set"><span class="grow">Envoyé chaque matin à</span><div style="width:130px">${sel('mailat', mp.at, MAILT, v => { S.mailp = { ...S.mailp, at: +v }; save(); pushMailp(); render(); })}</div></div>` : ''}
    <div class="set"><span class="grow">Bilan de la semaine<div class="muted small">Le dimanche à 18 h : tâches faites, temps par catégorie, semaine à venir.</div></span><button class="switch" role="switch" aria-checked="${!!mp.weekly}" data-act="mailweek" aria-label="Bilan de la semaine par e-mail"></button></div>
    <div class="set"><span class="grow muted small">${API.mail ? 'Envoyé à ' + esc(S.user.email) : 'Les e-mails partiront dès que l’envoi sera branché sur le serveur.'}</span><button class="btn sm" data-act="mailtest" ${API.mail ? '' : 'disabled'}>M’envoyer un exemple</button></div></section>`;
}
function pushMailp() { const mp = S.mailp || {}; api('/mailprefs', { method: 'PUT', body: JSON.stringify({ daily_at: mp.at, weekly: !!mp.weekly, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris' }) }).then(() => toast('Réglage enregistré')).catch(e => toast(e.message || 'Réglage non enregistré')); }
function trafficCard() {
  const head = `<div class="top"><h2>Trajets et trafic</h2>${PLUSB}</div>`;
  if (!isPlus()) return `<section class="card col" style="gap:10px">${head}<p class="ink2" style="margin:0">Le temps de trajet recalculé avec le trafic en temps réel, et une alerte « pars maintenant » au bon moment.</p><div class="row" style="justify-content:flex-end">${UPG()}</div></section>`;
  const L = (S.book || []).filter(b => b.kind !== 'perso' && b.geo);
  return `<section class="card col" style="gap:4px">${head}
    <div class="set"><span class="grow">Utiliser ma position<div class="muted small">Quand Tempo est ouvert, le trajet part d’où tu es.</div></span><button class="switch" role="switch" aria-checked="${!!S.geoOn}" data-act="geoon" aria-label="Utiliser ma position"></button></div>
    <div class="set"><span class="grow">Sinon, je pars de<div class="muted small">${L.length ? 'Un lieu de ton répertoire.' : 'Ajoute « Maison » dans Lieux et personnes, avec son adresse.'}</div></span><div style="width:200px">${sel('home', S.home || '', [{ v: '', label: 'Aucun lieu' }, ...L.map(b => ({ v: b.id, label: b.name }))], v => { S.home = v || null; save(); render(); })}</div></div>
    <p class="muted small" style="margin:6px 0 0">${API.traffic ? 'Le trafic est vérifié dans les 3 heures avant chaque tâche avec une adresse précise.' : 'Le trafic en direct s’activera dès que le service sera branché sur le serveur.'}</p></section>`;
}

// Offres : code promo et abonnement en cours
let PROMO = null;
const SUBN = { solo: 'tempo+ Solo', duo: 'tempo+ Duo', famille: 'tempo+ Famille', invite: 'tempo+' };
const dateFr = ts => new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
function subLine() {
  const s = S.user && S.user.sub; if (!isPlus()) return 'Gratuit';
  if (!s) return 'tempo+';
  if (s.kind === 'invite') return `tempo+, offert par ${esc(s.by || 'un proche')}`;
  return `${SUBN[s.kind] || 'tempo+'}${s.source === 'promo' ? ' (code offert)' : ''}${s.until ? (s.source === 'promo' ? ', jusqu’au ' : ', se termine le ') + dateFr(s.until) : ''}`;
}
function subDetail() {
  const s = S.user && S.user.sub; if (!s) return 'Toutes les fonctions tempo+ sont actives.';
  if (s.kind === 'invite') return `Offert par ${esc(s.by || 'un proche')}`;
  if (s.source === 'promo') return 'Code offert' + (s.until ? ', jusqu’au ' + dateFr(s.until) : '');
  return (s.period === 'month' ? 'Paiement mensuel' : 'Paiement annuel') + (s.until ? ', se termine le ' + dateFr(s.until) : '');
}
function promoBox() {
  if (PROMO) return `<div class="card promo ok top" role="status"><span>✓ Code <b>${esc(PROMO.code)}</b> : ${PROMO.kind === 'free' ? `${SUBN[PROMO.plan] || 'tempo+'} offert ${PROMO.months} mois` : `-${PROMO.value} %${PROMO.months > 1 ? ' pendant ' + PROMO.months + ' mois' : ' sur le premier paiement'}`}</span><span class="row ml" style="gap:8px">${PROMO.kind === 'free' ? '<button class="btn sm pri" data-act="promoact">Activer gratuitement</button>' : ''}<button class="btn sm" data-act="promooff">Retirer</button></span></div>`;
  return `<form data-form="promo" class="row promo" style="gap:8px;flex-wrap:nowrap;max-width:420px"><input class="inp" name="code" maxlength="32" placeholder="Code promo ou code testeur" autocomplete="off" style="text-transform:uppercase" aria-label="Code promo"><button class="btn">Appliquer</button></form>`;
}

function openPortal() { api('/billing/portal', { method: 'POST', body: '{}' }).then(r => { location.href = r.url; }).catch(e => toast(e.message || 'Indisponible pour le moment')); }
async function plusWelcome(msg) {
  PROMO = null;
  try { const me = await api('/me'); if (me.user && S.user) { S.user.plus = !!me.user.plus; S.user.sub = me.user.sub || null; } } catch (e) { }
  await loadPeople(); await loadSync(); save(true); location.hash = 'reglages'; render();
  toast(msg || 'Bienvenue dans tempo+ ! Connecte tes agendas et choisis tes résumés ici.');
}
const promoPrice = v => PROMO && PROMO.kind === 'percent' ? Math.round(v * (100 - PROMO.value)) / 100 : v;

// ---------------------------------------------------------------- Mon compte : créer, se connecter, offre et abonnement
// Offre choisie avant d'avoir un compte : gardée le temps de créer le compte (même après un passage par Google).
const wantGet = () => { try { const w = JSON.parse(localStorage.getItem('tempo-want') || 'null'); return w && Date.now() - w.at < 3600e3 ? w : null; } catch (e) { return null; } };
const wantSet = w => { if (w) localStorage.setItem('tempo-want', JSON.stringify({ ...w, at: Date.now() })); else localStorage.removeItem('tempo-want'); };
async function wantGo() {
  const w = wantGet(); if (!w || !S.user) return; wantSet(null);
  try {
    if (w.code && !w.plan) { const r = await api('/promo', { method: 'POST', body: JSON.stringify({ code: w.code }) }); PROMO = { code: w.code, ...r.promo }; if (PROMO.kind !== 'free') { location.hash = 'offres'; render(); toast('Code appliqué : choisis ton offre'); return; } w.plan = PROMO.plan; }
    if (isPlus() && !w.code) { location.hash = 'offres'; render(); return; }
    const r = await api('/checkout', { method: 'POST', body: JSON.stringify({ plan: w.plan, period: w.period || 'year', code: w.code || undefined }) });
    if (r.url) { location.href = r.url; return; }
    await plusWelcome(r.free ? `${SUBN[r.kind] || 'tempo+'} activé jusqu’au ${dateFr(r.until)} !` : undefined);
  } catch (e) { location.hash = 'offres'; render(); toast(e.message || 'Paiement indisponible pour le moment'); }
}
let ACC = { step: 'mail', email: '' };
const GBTN = `<a class="gbtn" href="/api/auth/google" style="text-decoration:none"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2.1-2 3.2-4.8 3.2-8.2z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>Continuer avec Google</a>`;
function wantBox() {
  const w = wantGet(); if (!w) return '';
  const P = PLANS.find(x => x.v === w.plan);
  const what = P ? `tempo+ ${P.n}, ${eur(w.period === 'month' ? P.m : P.y)} ${w.period === 'month' ? 'par mois' : 'par an'}${w.code ? ' avec le code ' + esc(w.code) : ''}` : `le code ${esc(w.code)}`;
  return `<div class="card top wantb" role="status"><span>Offre choisie : <b>${what}</b>.<span class="muted small" style="display:block">Crée ton compte : ${P ? 'tu passes ensuite directement au paiement' : 'ton code est appliqué juste après'}.</span></span><button class="btn sm ml" data-act="wantoff">Annuler</button></div>`;
}
function vCompte() {
  const head = `<div class="top"><h1>${tr('compte')}</h1></div>`;
  if (!S.user) {
    const why = `<ul class="accwhy"><li>Ton planning sauvegardé et synchronisé sur tes appareils</li><li>Partager tes créneaux avec tes proches</li><li>Passer à tempo+ quand tu veux</li></ul>`;
    if (!API.ok) return `${head}<div class="accw"><section class="card col" style="gap:12px"><h2>La création de compte ouvre très bientôt</h2><p class="ink2" style="margin:0">Pour l’instant, Tempo fonctionne sans compte : ton planning reste sur cet appareil et tout marche déjà.</p>${why}<p class="muted small" style="margin:0">En attendant, tu peux garder une copie de ton planning avec « Sauvegarde complète » dans les Réglages.</p></section></div>`;
    const form = ACC.step === 'code'
      ? `<div class="card" style="background:var(--field)">Nous avons envoyé un <b>code à 6 chiffres</b> à <b>${esc(ACC.email)}</b>. Il est valable 10 minutes.</div>
        <form data-form="acccode" class="col" style="gap:10px"><label class="f">Code reçu par e-mail<input class="inp codein" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="••••••"></label><span class="muted small">Pense à regarder dans les indésirables.</span><button class="btn pri">Valider et continuer</button></form>
        <div class="row" style="gap:12px;justify-content:center"><button class="muted small" data-act="accresend">Renvoyer un code</button><button class="muted small" data-act="accback">Changer d’adresse</button></div>`
      : `${API.google ? GBTN + '<div class="muted small" style="text-align:center">ou avec ton e-mail</div>' : ''}
        <form data-form="accmail" class="col" style="gap:10px"><label class="f">Prénom<input class="inp" name="name" maxlength="40" value="${esc(S.userName || '')}" autocomplete="given-name"></label><label class="f">E-mail<input class="inp" name="email" type="email" required maxlength="200" placeholder="prenom@exemple.fr" autocomplete="email" value="${esc(ACC.email || '')}"></label>${API.perso ? PCODE() + '<button class="btn pri">Se connecter</button>' : '<button class="btn pri">Recevoir mon code</button>'}</form>
        ${API.perso ? '<p class="muted small" style="margin:0">Tempo perso : le code personnel est celui que tu as réglé dans Cloudflare.</p>' : '<p class="muted small" style="margin:0">Pas de mot de passe : un code à 6 chiffres arrive par e-mail. Le même formulaire sert pour créer ton compte ou te reconnecter.</p>'}`;
    return `${head}<div class="accw">${wantBox()}<section class="card col" style="gap:12px"><h2>${ACC.step === 'code' ? 'Vérifie ta boîte mail' : 'Créer mon compte ou me connecter'}</h2>${ACC.step === 'code' ? '' : `<p class="ink2" style="margin:0">Le compte est gratuit. Ton planning actuel est gardé et envoyé sur ton compte.</p>${why}`}${form}</section></div>`;
  }
  const sub = S.user.sub;
  return `${head}<div class="accw">${wantBox()}
    <section class="card col" style="gap:4px"><div class="set"><span class="av" style="width:44px;height:44px;font-size:18px">${esc((S.user.name || '?')[0].toUpperCase())}</span><div class="grow"><b>${esc(S.user.name)}</b><div class="muted small">${esc(S.user.email)} · synchronisé</div></div></div>
      <form data-form="accname" class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" name="name" maxlength="40" value="${esc(S.user.name)}" aria-label="Prénom"><button class="btn">Renommer</button></form></section>
    <section class="card col offre" style="gap:10px"><div class="top"><h2>Mon offre</h2>${isPlus() ? PLUSB : ''}</div>
      <div class="set" style="border:0;padding:0"><div class="grow"><b>${isPlus() ? SUBN[sub && sub.kind] || 'tempo+' : 'Gratuit'}</b><div class="muted small">${isPlus() ? subDetail() : 'Planning intelligent, dictée, lieux et personnes, synchro sur 2 appareils.'}</div></div>${sub && sub.manage ? '<button class="btn sm" data-act="portal">Gérer ou résilier</button>' : `<a class="btn sm ${isPlus() ? '' : 'pri'}" href="#offres">${isPlus() ? 'Voir les offres' : 'Passer à tempo+'}</a>`}</div>
      ${!sub || sub.source !== 'stripe' ? `<div class="lbl" style="margin-top:6px">Code promo ou code testeur</div>${promoBox().replace('margin-bottom:14px', '')}` : ''}
      ${isPlus() ? '<p class="muted small" style="margin:0">Agendas connectés, résumés par e-mail et trajets se règlent dans <a href="#reglages">Réglages</a>.</p>' : ''}</section>
    <section class="card col" style="gap:10px"><h2>Appareils</h2><p class="ink2" style="margin:0">${isPlus() ? 'Connecte-toi sur autant d’appareils que tu veux : téléphone, ordinateur, tablette.' : 'L’offre gratuite synchronise 2 appareils. Au-delà, le plus ancien est déconnecté. tempo+ : appareils illimités.'}</p>
      <div class="row" style="gap:8px"><button class="btn" data-act="logout">Se déconnecter de cet appareil</button></div></section></div>`;
}

// ---------------------------------------------------------------- démarrage
if (S.run && !findTask(S.run.id)) S.run = null;
const tickTimers = () => { focusTick(); if (S.run && !S.run.paused) { const t = findTask(S.run.id); if (t) document.querySelectorAll('[data-timerbox]').forEach(b => { b.innerHTML = timerView(t, b.closest('.panel') ? 112 : 72); }); } };
(async () => {
  if (!S.onboarded) AUTH = { step: 'start' };
  render();
  await detectApi();
  if (!(await handleLinkHash())) render();
  loadVdi(); setInterval(loadVdi, 3600000);
  setInterval(tickTimers, 1000);
  setInterval(checkReminders, 30000); checkReminders();
  setInterval(pollEvents, 120000); setInterval(trafficTick, 300000); setTimeout(trafficTick, 4000); setInterval(() => syncRun(false), 600000); document.addEventListener('visibilitychange', () => { if (!document.hidden) pollEvents(); });
  setInterval(() => { if (!S.run && !M && !POP && ['dashboard', 'journee'].includes(view()) && !document.activeElement?.closest('form')) render(); }, 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => { });
})();
