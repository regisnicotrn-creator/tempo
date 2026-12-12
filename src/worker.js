// Point d'entrée pour un déploiement en « Worker » Cloudflare (npx wrangler deploy).
// Les fichiers du site (dossier public/) sont servis directement par Cloudflare ;
// seules les adresses /api/* passent par ce code, qui réutilise l'API de functions/.
import { onRequest } from '../functions/api/[[path]].js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const path = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
      return onRequest({ request, env, params: { path }, waitUntil: ctx.waitUntil.bind(ctx) });
    }
    return env.ASSETS.fetch(request);
  }
};
