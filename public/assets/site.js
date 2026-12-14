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
  // Ouvert : fond flouté derrière le menu, et les trois barres deviennent une croix.
  const bg = $('.burger'), nv = $('.nv');
  if (bg && nv) {
    const BARS = bg.innerHTML, CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const veil = document.createElement('div'); veil.className = 'nvbg'; veil.hidden = true; document.body.append(veil);
    const set = o => { nv.classList.toggle('open', o); veil.hidden = !o; document.body.classList.toggle('menu-open', o); bg.setAttribute('aria-expanded', o); bg.setAttribute('aria-label', o ? (en ? 'Close menu' : 'Fermer le menu') : (en ? 'Menu' : 'Menu')); bg.innerHTML = o ? CROSS : BARS; };
    bg.addEventListener('click', () => set(!nv.classList.contains('open')));
    veil.addEventListener('click', () => set(false));
    nv.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nv.classList.contains('open')) { set(false); bg.focus(); } });
  }

  // 4. Installer l'application (Chrome, Edge, Android : invite native ; sinon, la marche à suivre).
  let prompt = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // Marche à suivre illustrée, selon l'appareil (iPhone : aucun navigateur ne propose de bouton automatique).
  const SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const DOTS = '<b style="font-size:18px;line-height:1">⋮</b>', INST = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 8v6M9 11l3 3 3-3M8 21h8"/></svg>';
  const steps = () => {
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios) return en ? [[SHARE, 'Tap the <b>Share</b> button (bottom of Safari, or top right in Chrome)'], [PLUS, 'Scroll down and tap <b>Add to Home Screen</b>'], ['✓', 'Tap <b>Add</b>: Tempo now opens full screen, like an app']]
      : [[SHARE, 'Touche le bouton <b>Partager</b> (en bas dans Safari, en haut à droite dans Chrome)'], [PLUS, 'Fais défiler et touche <b>Sur l’écran d’accueil</b>'], ['✓', 'Touche <b>Ajouter</b> : Tempo s’ouvre en plein écran, comme une appli']];
    if (/Android/.test(ua)) return en ? [[DOTS, 'Open your browser’s <b>⋮</b> menu (top right)'], [INST, 'Tap <b>Install app</b> or <b>Add to Home screen</b>'], ['✓', 'Confirm: the Tempo icon appears with your apps']]
      : [[DOTS, 'Ouvre le menu <b>⋮</b> du navigateur (en haut à droite)'], [INST, 'Touche <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>'], ['✓', 'Confirme : l’icône Tempo arrive avec tes applis']];
    if (/Firefox\//.test(ua)) return en ? [['!', 'Firefox can’t install web apps. Open this page in <b>Chrome</b> or <b>Edge</b>, then click <b>Install</b>.']] : [['!', 'Firefox ne sait pas installer d’application web. Ouvre cette page dans <b>Chrome</b> ou <b>Edge</b>, puis clique sur <b>Installer</b>.']];
    if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return en ? [[SHARE, 'In Safari, open the <b>File</b> menu (or the Share button)'], [PLUS, 'Choose <b>Add to Dock</b>']] : [[SHARE, 'Dans Safari, ouvre le menu <b>Fichier</b> (ou le bouton Partager)'], [PLUS, 'Choisis <b>Ajouter au Dock</b>']];
    return en ? [[INST, 'Click the <b>install icon</b> at the right of the address bar'], [DOTS, 'Or open the browser menu <b>⋮</b>, then <b>Install Tempo</b>'], ['✓', 'Tempo opens in its own window, and works offline']]
      : [[INST, 'Clique sur l’<b>icône d’installation</b> à droite de la barre d’adresse'], [DOTS, 'Ou ouvre le menu <b>⋮</b> du navigateur, puis <b>Installer Tempo</b>'], ['✓', 'Tempo s’ouvre dans sa propre fenêtre, même hors ligne']];
  };
  const dlg = () => {
    let d = $('#instDlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'instDlg'; d.setAttribute('aria-labelledby', 'instT');
      d.innerHTML = `<h2 id="instT">${en ? 'Install Tempo' : 'Installer Tempo'}</h2><ol class="isteps"></ol><p class="note">${en ? 'Free, no app store needed. The app updates itself and works offline.' : 'Gratuit, sans passer par un store. L’application se met à jour toute seule et marche hors ligne.'}</p><div class="ctas"><a class="btn" href="/app/">${en ? 'Open in the browser' : 'Ouvrir dans le navigateur'}</a><button class="btn pri" type="button">OK</button></div>`;
      d.querySelector('button').addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      document.body.append(d);
    }
    d.querySelector('.isteps').innerHTML = steps().map(([ic, t]) => `<li><span class="iic" aria-hidden="true">${ic}</span><span>${t}</span></li>`).join(''); d.showModal();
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
