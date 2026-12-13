// Tempo · petit script du site vitrine : anciens liens vers l'application, menu mobile,
// bouton « Télécharger l'app », impression du planning de la semaine.
(() => {
  const en = document.documentElement.lang === 'en';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // 1. Les anciens liens (tempo/#dashboard, invitations, partages, retour de connexion) ouvrent l'application.
  const h = location.hash.slice(1);
  if (/^(dashboard|journee|semaine|mois|annee|stats|objectifs|partage|reglages|connecte)$|^(invitation|partage)=/.test(h)) { location.replace('/app/' + location.hash); return; }

  // 2. Déjà utilisateur : les boutons principaux ouvrent directement son planning.
  let me = null; try { me = JSON.parse(localStorage.getItem('tempo-v1') || 'null'); } catch (e) { }
  if (me && me.onboarded) $$('[data-cta]').forEach(a => { a.textContent = en ? 'Open my planner' : 'Ouvrir mon planning'; });

  // 3. Menu mobile.
  const bg = $('.burger'), nv = $('.nv');
  if (bg && nv) bg.addEventListener('click', () => { const o = nv.classList.toggle('open'); bg.setAttribute('aria-expanded', o); });

  // 4. Installer l'application (Chrome, Edge, Android : invite native ; sinon, la marche à suivre).
  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const how = () => {
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios) return en ? 'Open this page in Safari, tap the Share button, then “Add to Home Screen”. Tempo then opens like an app, full screen.' : 'Ouvre cette page dans Safari, touche le bouton Partager puis « Sur l’écran d’accueil ». Tempo s’ouvre ensuite comme une application, en plein écran.';
    if (/Android/.test(ua)) return en ? 'Open your browser’s ⋮ menu, then “Install app” or “Add to Home screen”.' : 'Ouvre le menu ⋮ de ton navigateur puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
    if (/Firefox\//.test(ua)) return en ? 'Firefox can’t install web apps. Open this page in Chrome or Edge, then click the install icon in the address bar. You can also simply bookmark Tempo.' : 'Firefox ne sait pas installer d’application web. Ouvre cette page dans Chrome ou Edge, puis clique sur l’icône d’installation dans la barre d’adresse. Tu peux aussi simplement mettre Tempo en favori.';
    if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return en ? 'In Safari on Mac, open the File menu, then “Add to Dock”.' : 'Dans Safari sur Mac, ouvre le menu Fichier puis « Ajouter au Dock ».';
    return en ? 'Click the install icon on the right of the address bar, or open the browser menu, then “Install Tempo”.' : 'Clique sur l’icône d’installation à droite de la barre d’adresse, ou ouvre le menu du navigateur puis « Installer Tempo ».';
  };
  const dlg = () => {
    let d = $('#instDlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'instDlg'; d.setAttribute('aria-labelledby', 'instT');
      d.innerHTML = `<h2 id="instT">${en ? 'Install Tempo' : 'Installer Tempo'}</h2><p></p><p class="note">${en ? 'Free, no app store needed. The app updates itself and works offline.' : 'Gratuit, sans passer par un store. L’application se met à jour toute seule et fonctionne hors ligne.'}</p><div class="ctas"><a class="btn" href="/app/">${en ? 'Use it in the browser' : 'L’utiliser dans le navigateur'}</a><button class="btn pri" value="ok">${en ? 'Got it' : 'Compris'}</button></div>`;
      d.querySelector('button').addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      document.body.append(d);
    }
    d.querySelector('p').textContent = how(); d.showModal();
  };
  $$('[data-install]').forEach(b => {
    if (standalone) { b.hidden = true; return; }
    b.addEventListener('click', async () => {
      if (prompt) { const p = prompt; prompt = null; p.prompt(); try { await p.userChoice; } catch (e) { } return; }
      dlg();
    });
  });

  // 5. Planning de la semaine à imprimer : dates de la semaine choisie, première heure, impression d'une seule feuille.
  const wk = $('#wkStart');
  if (wk) {
    const days = en ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] : ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    const fmt = d => d.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short' });
    const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const draw = () => {
      const v = wk.value ? monday(new Date(wk.value + 'T12:00')) : null;
      $$('[data-day]').forEach(el => { const i = +el.dataset.day, d = v && new Date(v.getTime() + i * 864e5); el.textContent = days[i] + (d ? ' ' + fmt(d) : ''); });
      $$('[data-weekof]').forEach(el => { el.textContent = v ? (en ? 'Week of ' : 'Semaine du ') + v.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : (en ? 'Week of ____________' : 'Semaine du ____________'); });
    };
    const now = new Date(); if (now.getDay() === 0) now.setDate(now.getDate() + 1);
    wk.value = iso(monday(now)); wk.addEventListener('change', draw); draw();
    const hs = $('#wkFrom'), body = $('#hoursBody');
    const rows = () => {
      const a = +hs.value, n = 15; let out = '';
      for (let i = 0; i < n; i++) { const hh = (a + i) % 24; out += `<tr><td class="h">${en ? (hh % 12 || 12) + (hh < 12 ? 'am' : 'pm') : hh + 'h'}</td>${'<td></td>'.repeat(7)}</tr>`; }
      body.innerHTML = out;
    };
    if (hs && body) { hs.addEventListener('change', rows); rows(); }
    $$('[data-print]').forEach(b => b.addEventListener('click', () => { document.body.dataset.print = b.dataset.print; print(); }));
    addEventListener('afterprint', () => { delete document.body.dataset.print; });
  }

  // 6. Hors ligne et installation : le même service worker que l'application.
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => { });
})();
