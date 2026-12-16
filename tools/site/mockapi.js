// Aperçu uniquement : simule le serveur Tempo dans le navigateur (aucune donnée ne part).
// N'est jamais copié dans public/ ni mis en ligne.
(() => {
  // ?perso=1 : simule la version personnelle (code de démonstration 123456)
  const PERSO = !!window.MOCK_PERSO || /[?&]perso=1/.test(location.search);
  const K = PERSO ? 'tempo-mock-perso' : 'tempo-mock2';
  const db = JSON.parse(localStorage.getItem(K) || 'null') || { auth: false, name: 'Gis', email: 'gis@exemple.fr', plus: false, people: null, groups: null, cal: null, ev: 0 };
  const keep = () => localStorage.setItem(K, JSON.stringify(db));
  const kd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return kd(d); };
  // Semaine type de chacun (0 = dimanche)
  const PAT = {
    marie: { 1: [[480, 960, 'Travail']], 2: [[480, 720, 'Travail'], [1110, 1200, 'Yoga']], 3: [[780, 1080, 'Travail']], 4: [[480, 960, 'Travail']], 5: [[480, 780, 'Travail'], [1170, 1290, 'Ciné']], 6: [[840, 1020, 'Courses']], 0: [[600, 720, 'Marché']] },
    leo: { 1: [[510, 990, 'École']], 2: [[510, 990, 'École']], 3: [[510, 720, 'École'], [840, 930, 'Foot']], 4: [[510, 990, 'École']], 5: [[510, 990, 'École'], [1080, 1140, 'Piano']], 6: [[600, 720, 'Match']] },
    paul: { 1: [[540, 1110]], 2: [[540, 1110]], 3: [[540, 1110]], 4: [[540, 1110], [1200, 1320]], 5: [[540, 1020]], 6: [[1200, 1440]] }
  };
  const items = (id, busy) => { const out = []; for (let i = -7; i < 120; i++) { const d = new Date(); d.setDate(d.getDate() + i); (PAT[id][d.getDay()] || []).forEach(([s, e, t]) => out.push(busy ? { date: kd(d), start: s, dur: e - s } : { date: kd(d), start: s, dur: e - s, title: t })); } if (id === 'marie') out.push({ date: day(9), start: 0, dur: 1440, allDay: true, title: 'Séminaire à Nantes' }); return out; };
  const seed = () => { db.people = [{ id: 'marie', name: 'Marie', give: 'all', giveCats: [], see: 'all' }, { id: 'leo', name: 'Léo', give: 'all', giveCats: [], see: 'all' }, { id: 'paul', name: 'Paul', give: 'busy', giveCats: [], see: 'busy' }]; db.groups = [{ id: 'gcouple', name: 'Couple', kind: 'couple', members: ['marie'] }, { id: 'gfam', name: 'Famille', kind: 'famille', members: ['marie', 'leo'] }, { id: 'gamis', name: 'Amis', kind: 'amis', members: ['paul'] }]; };
  // Notifications push simulées : l'aperçu n'a pas de vrai service worker ni d'autorisation du navigateur.
  try {
    let perm = 'default'; const fakeSub = { endpoint: 'https://push.exemple/apercu', toJSON: () => ({ endpoint: 'https://push.exemple/apercu', keys: { p256dh: 'x', auth: 'y' } }), unsubscribe: async () => true };
    let subbed = false; const reg = { pushManager: { getSubscription: async () => subbed ? fakeSub : null, subscribe: async () => { subbed = true; return fakeSub; } }, showNotification: async (t, o) => window.__mockNotif(t, o && o.body) };
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { ready: Promise.resolve(reg), register: async () => reg, addEventListener() { }, controller: null } });
    if (!window.PushManager) window.PushManager = function () { };
    const N = function (t, o) { window.__mockNotif(t, o && o.body); };
    Object.defineProperty(N, 'permission', { get: () => perm }); N.requestPermission = async () => (perm = 'granted');
    window.Notification = N;
    window.__mockNotif = (t, b) => { const d = document.createElement('div'); d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;top:14px;right:14px;z-index:99;max-width:320px;background:#1d232c;color:#E8ECF1;border:1px solid #2c3440;border-radius:14px;padding:12px 14px;box-shadow:0 12px 30px rgba(0,0,0,.45);font:14px Inter,system-ui,sans-serif;display:flex;gap:10px;align-items:flex-start'; d.innerHTML = '<img src="../assets/icons/icon-192-v3.png" width="36" height="36" style="border-radius:9px" alt=""><div><b style="display:block"></b><span style="color:#B4BDC9"></span><div style="color:#8B95A3;font-size:11px;margin-top:4px">Notification (aperçu)</div></div>'; d.querySelector('b').textContent = t; d.querySelector('span').textContent = b || ''; document.body.appendChild(d); setTimeout(() => d.remove(), 6000); };
  } catch (e) { }
  const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json' } });
  const orig = window.fetch.bind(window);
  let pending = [];
  const later = () => setTimeout(() => { db.ev++; keep(); pending.push({ id: db.ev, by: 'Marie', date: day(1), start: 1140, dur: 90, title: 'Apéro chez Julie' }); document.dispatchEvent(new Event('visibilitychange')); }, 8000);
  window.fetch = async (u, o = {}) => {
    const url = new URL(typeof u === 'string' ? u : u.url, location.href);
    const i = url.pathname.indexOf('/api/'); if (i < 0) return orig(u, o);
    const p = url.pathname.slice(i + 4), m = (o.method || 'GET').toUpperCase(), b = o.body ? JSON.parse(o.body) : {};
    await new Promise(r => setTimeout(r, 200));
    if (p === '/me' && m === 'GET') return PERSO ? J({ perso: true, user: db.auth ? { email: db.email, name: db.name, plus: true, sub: null, prefs: null } : null, google: false, mail: false, pay: false, traffic: false, push: true }) : J({ user: db.auth ? { email: db.email, name: db.name, plus: db.plus, sub: db.sub || null, prefs: db.prefs || null } : null, google: false, mail: true, pay: true, traffic: true, push: true });
    if (p === '/auth/magic') { db.email = b.email || db.email; keep(); return J({ ok: true }); }
    if (p === '/auth/code') { if (PERSO) { if (b.code !== '123456') return new Response(JSON.stringify({ error: 'Adresse ou code incorrect' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); db.email = String(b.email || '').trim().toLowerCase(); } db.auth = true; db.name = b.name || db.email.split('@')[0]; keep(); return J({ ok: true, user: { email: db.email, name: db.name } }); }
    if (p === '/auth/logout') { db.auth = false; keep(); return J({ ok: true }); }
    if (!db.auth) return J({ error: 'Connexion requise' }, 401);
    if (p === '/me' && m === 'PATCH') { db.name = b.name; keep(); return J({ ok: true }); }
    if (p === '/state') { if (m === 'GET') return J(db.state ? { data: db.state, updatedAt: db.stateAt } : { data: null, updatedAt: 0 }); db.state = b.data; db.stateAt = Date.now(); keep(); return J({ ok: true, updatedAt: db.stateAt }); }
    if (p === '/inbox') return J({ items: [] });
    // Codes de l'aperçu : TEMPO-TEST-2026 (Famille offert 12 mois) et BIENVENUE20 (-20 %)
    const PROMOS = { TEMPOTEST2026: { label: 'Testeur', kind: 'free', value: 0, plan: 'famille', months: 12 }, BIENVENUE20: { label: 'Bienvenue', kind: 'percent', value: 20, plan: null, months: 1 } };
    const pc = c => PROMOS[String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '')];
    if (p === '/promo') return pc(b.code) ? J({ ok: true, promo: pc(b.code) }) : J({ error: 'Code inconnu ou déjà utilisé' }, 404);
    if (p === '/checkout') {
      const c = b.code && pc(b.code), until = Date.now() + 365 * 864e5;
      db.plus = true; db.sub = c && c.kind === 'free' ? { kind: c.plan, source: 'promo', status: 'active', until } : { kind: b.plan, period: b.period, source: 'stripe', status: 'active', manage: true };
      if (!db.people) seed(); keep(); later(); return J(c && c.kind === 'free' ? { ok: true, free: true, kind: c.plan, until } : { ok: true });
    }
    if (p === '/billing/portal') return J({ error: 'Dans l’aperçu, il n’y a pas de vrai paiement à gérer' }, 404);
    if (p === '/seats' && m === 'POST') { const x = db.people.find(y => y.id === b.user); if (x) x.seat = true; keep(); return J({ ok: true }); }
    if (p.startsWith('/seats/')) { const x = db.people.find(y => y.id === p.split('/')[2]); if (x) x.seat = false; keep(); return J({ ok: true }); }
    if (p === '/mailprefs') { db.prefs = { daily_at: b.daily_at, weekly: b.weekly ? 1 : 0 }; keep(); return J({ ok: true, mail: true }); }
    if (p === '/mail/test') return J({ ok: true });
    if (p === '/push/key') return J({ key: 'BO_UtHiaEzWMJiavP6LpGRIJN3-n2mYbRGnXqI8FIS70JgsyLa3JN-wqAF9Zc-U36YNy4lfpG_eIFUIQc3-PevM' });
    if (p === '/push/sub') return J({ ok: true });
    if (p === '/push/test') { setTimeout(() => window.__mockNotif && window.__mockNotif('Tempo', 'Les notifications fonctionnent sur cet appareil ✓'), 900); return J({ ok: true, sent: 1, devices: 1 }); }
    if (p.startsWith('/route')) { const dl = 4 + Math.round(Math.random() * 10); return J({ min: 18 + dl, delay: dl, usual: 18, km: 9.4 }); }
    db.sync = db.sync || { google: { label: 'Google Agenda', available: true, connected: false }, outlook: { label: 'Outlook', available: true, connected: false } };
    if (p === '/sync' && m === 'GET') return J({ providers: db.sync });
    if (/^\/sync\/(google|outlook)\/connect$/.test(p)) { const k = p.split('/')[2]; db.sync[k] = { ...db.sync[k], connected: true, account: db.email, last: null, fresh: true }; keep(); return J({ ok: true, url: '#agendas=' + k }); }
    if (/^\/sync\/(google|outlook)$/.test(p) && m === 'DELETE') { const k = p.split('/')[2]; db.sync[k] = { label: db.sync[k].label, available: true, connected: false }; if (db.state) { db.state.tasks = db.state.tasks.filter(t => !(t.ext && t.ext.p === k)); db.state.updatedAt = Date.now() + 1; db.stateAt = Date.now(); } keep(); return J({ ok: true }); }
    if (p === '/sync/run') {
      let changed = false;
      for (const k of ['google', 'outlook']) { const L = db.sync[k]; if (!L.connected) continue; if (L.fresh && db.state) {
        const ev = k === 'google' ? [['Réunion client', 1, 570, 90, 'Lyon Part-Dieu'], ['Dentiste', 2, 1020, 45, ''], ['Anniversaire de Lucie', 4, 1170, 150, 'Chez Lucie']] : [['Point d’équipe', 1, 840, 60, 'Teams'], ['Formation sécurité', 3, 540, 180, '']];
        ev.forEach(([t, d, st, du, l], i) => db.state.tasks.push({ id: 'x' + k + i + Date.now().toString(36), title: t, cat: (db.state.cats[0] || {}).id, date: day(d), start: st, dur: du, est: du, lieu: l, geo: null, trajet: 0, type: 'ponctuelle', movable: false, importance: 2, energy: 'moyenne', seq: '0/0', status: 'prevue', real: 0, subs: [], reminders: [], rec: null, skip: [], doneAt: null, ext: { p: k, id: 'e' + i } }));
        db.state.updatedAt = Date.now() + 1; db.stateAt = Date.now(); L.fresh = false; changed = true; }
        L.last = Date.now(); }
      keep(); return J({ changed, error: null });
    }
    if (p === '/people' && m === 'GET') return J({ plus: db.plus, seats: { max: db.sub && db.sub.kind === 'famille' ? 5 : db.sub && db.sub.kind === 'duo' ? 1 : 0, used: (db.people || []).filter(x => x.seat).length }, lastEvent: db.ev, people: (db.people || []).map(x => ({ ...x, items: x.see ? items(x.id, x.see === 'busy') : [] })), groups: db.groups || [] });
    if (p.startsWith('/people/')) { const id = p.split('/')[2]; if (m === 'DELETE') { db.people = db.people.filter(x => x.id !== id); db.groups.forEach(g => g.members = g.members.filter(x => x !== id)); } else { const x = db.people.find(y => y.id === id); if (x) { x.give = b.give; x.giveCats = b.cats || []; } } keep(); return J({ ok: true }); }
    if (p === '/groups' && m === 'POST') { if (!db.plus) return J({ error: 'Les groupes font partie de tempo+' }, 402); const g = { id: 'g' + Date.now(), name: b.name, kind: b.kind, members: [] }; db.groups.push(g); keep(); return J({ ok: true, id: g.id }); }
    if (p.startsWith('/groups/')) { const id = p.split('/')[2], g = db.groups.find(x => x.id === id); if (m === 'DELETE') db.groups = db.groups.filter(x => x.id !== id); else if (g) { if (b.name) g.name = b.name; if (b.members) g.members = b.members; } keep(); return J({ ok: true }); }
    if (p === '/invite') return J({ ok: true, code: 'K7MQ2XPA', link: location.origin + '/app/#rejoindre=K7MQ2XPA', mailed: !!b.email });
    if (p === '/join') { if (!db.people) seed(); keep(); return J({ ok: true, name: 'Marie', level: 'all' }); }
    if (p.startsWith('/events')) { const it = pending; pending = []; return J({ items: it, last: db.ev }); }
    if (p === '/common') return J({ ok: true, sent: (b.with || []).length });
    if (p === '/cal') return m === 'POST' ? J({ ok: true, url: 'https://tempo.exemple.fr/api/cal/' + Math.random().toString(36).slice(2, 14) + '.ics' }) : J({ ok: true });
    return J({ error: 'Introuvable' }, 404);
  };
})();
