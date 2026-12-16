// Point d'entrée pour un déploiement en « Worker » Cloudflare (npx wrangler deploy).
// Les fichiers du site (dossier public/) sont servis directement par Cloudflare ;
// seules les adresses /api/* passent par ce code, qui réutilise l'API de functions/.
import { onRequest } from '../functions/api/[[path]].js';
import { cron } from '../functions/_lib/digest.js';
import { pushTick, pushRefresh } from '../functions/_lib/push.js';
import PAGES from './pages.js';

// sitemap.xml et robots.txt sont générés ici pour porter l'adresse réelle du site
// (le domaine définitif, ou l'adresse workers.dev en attendant).
const xmlEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function sitemap(base) {
  const day = '2026-12-13';
  const urls = PAGES.map(p => {
    const alt = p.alt ? `\n    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${xmlEsc(base + p.path)}"/>\n    <xhtml:link rel="alternate" hreflang="${p.lang === 'fr' ? 'en' : 'fr'}" href="${xmlEsc(base + p.alt)}"/>` : '';
    return `  <url>\n    <loc>${xmlEsc(base + p.path)}</loc>${alt}\n    <lastmod>${day}</lastmod>\n    <priority>${p.prio.toFixed(1)}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const path = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
      return onRequest({ request, env, params: { path }, waitUntil: ctx.waitUntil.bind(ctx) });
    }
    // Version personnelle (PERSO = "1") : pas de site vitrine ni de pages légales, tout mène à l'appli.
    if (env.PERSO === '1') {
      const p = url.pathname;
      if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      if (p === '/manifest.webmanifest') {
        const m = await (await env.ASSETS.fetch(request)).json();
        Object.assign(m, { name: 'Tempo perso', short_name: 'Tempo perso', id: '/app/?perso' });
        return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache' } });
      }
      if (!/^\/(app\/|assets\/|sw\.js$|favicon)/.test(p)) return Response.redirect(url.origin + '/app/', 302);
      return env.ASSETS.fetch(request);
    }
    const base = (env.SITE_URL || env.APP_URL || url.origin).replace(/\/$/, '');
    if (url.pathname === '/sitemap.xml') return new Response(sitemap(base), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
    if (url.pathname === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
    return env.ASSETS.fetch(request);
  },
  // Chaque minute : notifications push dues. Toutes les 15 minutes : e-mails du matin, bilan du dimanche, synchro Google et Outlook.
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    if (event.cron === '* * * * *') ctx.waitUntil(pushTick(env));
    else ctx.waitUntil(Promise.all([cron(env), pushRefresh(env)]));
  }
};
