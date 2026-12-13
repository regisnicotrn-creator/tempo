// Aperçu uniquement : simule le serveur Tempo dans le navigateur (aucune donnée ne part).
// N'est jamais copié dans public/ ni mis en ligne.
(() => {
  const K = 'tempo-mock2';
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
  const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json' } });
  const orig = window.fetch.bind(window);
  let pending = [];
  const later = () => setTimeout(() => { db.ev++; keep(); pending.push({ id: db.ev, by: 'Marie', date: day(1), start: 1140, dur: 90, title: 'Apéro chez Julie' }); document.dispatchEvent(new Event('visibilitychange')); }, 8000);
  window.fetch = async (u, o = {}) => {
    const url = new URL(typeof u === 'string' ? u : u.url, location.href);
    const i = url.pathname.indexOf('/api/'); if (i < 0) return orig(u, o);
    const p = url.pathname.slice(i + 4), m = (o.method || 'GET').toUpperCase(), b = o.body ? JSON.parse(o.body) : {};
    await new Promise(r => setTimeout(r, 200));
    if (p === '/me' && m === 'GET') return J({ user: db.auth ? { email: db.email, name: db.name, plus: db.plus } : null, google: false, mail: true });
    if (p === '/auth/magic') { db.email = b.email || db.email; keep(); return J({ ok: true }); }
    if (p === '/auth/code') { db.auth = true; db.name = b.name || db.email.split('@')[0]; keep(); return J({ ok: true, user: { email: db.email, name: db.name } }); }
    if (p === '/auth/logout') { db.auth = false; keep(); return J({ ok: true }); }
    if (!db.auth) return J({ error: 'Connexion requise' }, 401);
    if (p === '/me' && m === 'PATCH') { db.name = b.name; keep(); return J({ ok: true }); }
    if (p === '/state') return m === 'GET' ? J({ data: null, updatedAt: 0 }) : J({ ok: true, updatedAt: Date.now() });
    if (p === '/inbox') return J({ items: [] });
    if (p === '/checkout') { db.plus = true; if (!db.people) seed(); keep(); later(); return J({ ok: true }); }
    if (p === '/people' && m === 'GET') return J({ plus: db.plus, lastEvent: db.ev, people: (db.people || []).map(x => ({ ...x, items: x.see ? items(x.id, x.see === 'busy') : [] })), groups: db.groups || [] });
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
