// tempo+ : abonnements Stripe, codes promo et places partagées (Duo, Famille).
// Variables Cloudflare : STRIPE_SECRET_KEY (secret), STRIPE_WEBHOOK_SECRET (secret).
import { json, err, sha256, randomToken, now, readJson } from '../api/[[path]].js';

// Prix en centimes, côté serveur : le navigateur ne choisit jamais le montant.
export const PRICES = { solo: { month: 399, year: 3999, name: 'tempo+ Solo', seats: 0 }, duo: { month: 649, year: 6499, name: 'tempo+ Duo', seats: 1 }, famille: { month: 999, year: 9999, name: 'tempo+ Famille', seats: 5 } };
const MONTH = 30.44 * 864e5;
export const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 32);
export const codeHash = c => sha256('promo:' + normCode(c));

async function stripe(env, path, params, method = 'POST') {
  const body = new URLSearchParams();
  const add = (k, v) => { if (v === undefined || v === null) return; if (typeof v === 'object') for (const [kk, vv] of Object.entries(v)) add(`${k}[${kk}]`, vv); else body.append(k, String(v)); };
  for (const [k, v] of Object.entries(params || {})) add(k, v);
  const r = await fetch('https://api.stripe.com/v1/' + path, { method, headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' }, body: method === 'GET' ? undefined : body });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error('Paiement indisponible : ' + ((d.error && d.error.message) || r.status)), { status: 502 });
  return d;
}

async function findPromo(env, code) {
  if (normCode(code).length < 4) return null;
  const p = await env.DB.prepare('SELECT * FROM promo_codes WHERE code_hash = ?').bind(await codeHash(code)).first();
  if (!p || p.uses >= p.max_uses || (p.until && p.until < now())) return null;
  return p;
}
const promoView = p => ({ label: p.label, kind: p.kind, value: p.value, plan: p.plan, months: p.months });

export async function setPlan(env, userId, sub) {
  const until = sub.until || null;
  await env.DB.prepare(`INSERT INTO subscriptions (user_id, kind, period, source, stripe_customer, stripe_sub, status, until, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET kind = excluded.kind, period = excluded.period, source = excluded.source, stripe_customer = COALESCE(excluded.stripe_customer, subscriptions.stripe_customer), stripe_sub = excluded.stripe_sub, status = excluded.status, until = excluded.until, updated_at = excluded.updated_at`)
    .bind(userId, sub.kind, sub.period || null, sub.source, sub.customer || null, sub.sub || null, sub.status, until, now()).run();
  const on = sub.status === 'active' || sub.status === 'trialing' || sub.status === 'past_due';
  await env.DB.prepare('UPDATE users SET plan = ?, plan_until = ? WHERE id = ?').bind(on ? 'plus' : 'free', on ? until : null, userId).run();
}

export async function subOf(env, userId) {
  return env.DB.prepare('SELECT kind, period, source, status, until, stripe_customer, stripe_sub FROM subscriptions WHERE user_id = ?').bind(userId).first();
}

// Vérification de la signature Stripe (en-tête Stripe-Signature : t=…,v1=…), tolérance 5 minutes.
async function stripeVerify(secret, header, raw) {
  const parts = Object.fromEntries((header || '').split(',').map(x => x.split('=')).filter(x => x.length === 2).map(([k, v]) => [k.trim(), v.trim()]));
  const sigs = (header || '').split(',').filter(x => x.trim().startsWith('v1=')).map(x => x.trim().slice(3));
  const t = +parts.t; if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(t + '.' + raw)))].map(b => b.toString(16).padStart(2, '0')).join('');
  return sigs.some(s => { if (s.length !== mac.length) return false; let d = 0; for (let i = 0; i < s.length; i++) d |= s.charCodeAt(i) ^ mac.charCodeAt(i); return d === 0; });
}

// Webhook Stripe : appelé par Stripe, sans cookie ni en-tête X-Tempo.
export async function stripeWebhook(env, req) {
  if (!env.STRIPE_WEBHOOK_SECRET) return err(503, 'Webhook non configuré');
  const raw = await req.text();
  if (raw.length > 500000 || !(await stripeVerify(env.STRIPE_WEBHOOK_SECRET, req.headers.get('Stripe-Signature'), raw))) return err(400, 'Signature invalide');
  const ev = JSON.parse(raw), o = ev.data && ev.data.object || {};
  const periodEnd = s => { const e = s.current_period_end || (s.items && s.items.data && s.items.data[0] && s.items.data[0].current_period_end); return e ? e * 1000 : null; };
  if (ev.type === 'checkout.session.completed' && o.mode === 'subscription') {
    const uid = o.client_reference_id || (o.metadata || {}).user, kind = (o.metadata || {}).kind;
    if (uid && PRICES[kind]) await setPlan(env, uid, { kind, period: (o.metadata || {}).period, source: 'stripe', customer: o.customer, sub: o.subscription, status: 'active' });
    if (o.metadata && o.metadata.promo) await env.DB.prepare('UPDATE promo_codes SET uses = uses + 1 WHERE code_hash = ?').bind(o.metadata.promo).run();
  }
  if (ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') {
    const row = await env.DB.prepare('SELECT user_id, kind, period FROM subscriptions WHERE stripe_sub = ?').bind(o.id).first()
      || ((o.metadata || {}).user ? { user_id: o.metadata.user, kind: o.metadata.kind, period: o.metadata.period } : null);
    if (row && PRICES[row.kind]) {
      const status = ev.type === 'customer.subscription.deleted' ? 'canceled' : o.status;
      // Résilié en fin de période : tempo+ reste actif jusqu'à la date payée.
      await setPlan(env, row.user_id, { kind: row.kind, period: row.period, source: 'stripe', customer: o.customer, sub: o.id, status, until: o.cancel_at_period_end ? periodEnd(o) : null });
    }
  }
  return json({ received: true });
}

// Routes connectées : /promo, /checkout, /billing/portal, /seats
export async function billingRoutes(env, req, path, method, user, appUrl, plus) {
  if (path === '/promo' && method === 'POST') {
    const p = await findPromo(env, (await readJson(req)).code);
    if (!p) return err(404, 'Code inconnu ou déjà utilisé');
    if (await env.DB.prepare('SELECT 1 FROM promo_uses WHERE code_hash = ? AND user_id = ?').bind(p.code_hash, user.id).first()) return err(409, 'Tu as déjà utilisé ce code');
    return json({ ok: true, promo: promoView(p) });
  }
  if (path === '/checkout' && method === 'POST') {
    const b = await readJson(req), kind = PRICES[b.plan] ? b.plan : null, period = b.period === 'month' ? 'month' : 'year';
    const code = b.code ? await findPromo(env, b.code) : null;
    if (b.code && !code) return err(404, 'Code inconnu ou déjà utilisé');
    const cur = await subOf(env, user.id);
    if (cur && cur.source === 'stripe' && ['active', 'trialing', 'past_due'].includes(cur.status)) return err(409, 'Tu as déjà un abonnement tempo+ : gère-le depuis Réglages');
    // Code de gratuité : tempo+ activé tout de suite, sans paiement.
    if (code && code.kind === 'free') {
      if (await env.DB.prepare('SELECT 1 FROM promo_uses WHERE code_hash = ? AND user_id = ?').bind(code.code_hash, user.id).first()) return err(409, 'Tu as déjà utilisé ce code');
      const taken = await env.DB.prepare('UPDATE promo_codes SET uses = uses + 1 WHERE code_hash = ? AND uses < max_uses').bind(code.code_hash).run();
      if (!taken.meta || !taken.meta.changes) return err(404, 'Code déjà utilisé');
      await env.DB.prepare('INSERT INTO promo_uses (code_hash, user_id, at) VALUES (?, ?, ?)').bind(code.code_hash, user.id, now()).run();
      const from = cur && cur.until && cur.until > now() ? cur.until : now();
      const k = PRICES[code.plan] ? code.plan : (kind || 'solo');
      await setPlan(env, user.id, { kind: k, period: null, source: 'promo', status: 'active', until: Math.round(from + code.months * MONTH) });
      return json({ ok: true, free: true, kind: k, until: Math.round(from + code.months * MONTH) });
    }
    if (!kind) return err(400, 'Offre inconnue');
    if (!env.STRIPE_SECRET_KEY) return err(501, 'Le paiement en ligne arrive très bientôt. Les codes de gratuité fonctionnent déjà.');
    const P = PRICES[kind], params = {
      mode: 'subscription', client_reference_id: user.id, locale: 'fr', success_url: appUrl + '/app/#bienvenue-plus', cancel_url: appUrl + '/app/#offres',
      'line_items[0][quantity]': 1, 'line_items[0][price_data][currency]': 'eur', 'line_items[0][price_data][unit_amount]': P[period],
      'line_items[0][price_data][recurring][interval]': period, 'line_items[0][price_data][product_data][name]': P.name,
      metadata: { user: user.id, kind, period, promo: code ? code.code_hash : '' }, subscription_data: { metadata: { user: user.id, kind, period } }
    };
    if (cur && cur.stripe_customer) params.customer = cur.stripe_customer; else params.customer_email = user.email;
    if (code && code.kind === 'percent') {
      const cp = await stripe(env, 'coupons', { percent_off: Math.min(100, Math.max(1, code.value)), duration: code.months > 1 ? 'repeating' : 'once', duration_in_months: code.months > 1 ? code.months : undefined, max_redemptions: 1, name: code.label.slice(0, 40) });
      params['discounts[0][coupon]'] = cp.id;
    }
    const s = await stripe(env, 'checkout/sessions', params);
    return json({ ok: true, url: s.url });
  }
  if (path === '/billing/portal' && method === 'POST') {
    const cur = await subOf(env, user.id);
    if (!cur || !cur.stripe_customer || !env.STRIPE_SECRET_KEY) return err(404, 'Aucun abonnement payant à gérer');
    const s = await stripe(env, 'billing_portal/sessions', { customer: cur.stripe_customer, return_url: appUrl + '/app/#reglages' });
    return json({ ok: true, url: s.url });
  }
  // Places partagées : Duo offre tempo+ à 1 proche, Famille à 5 proches.
  if (path === '/seats' && method === 'POST') {
    const id = String((await readJson(req)).user || '');
    const cur = await subOf(env, user.id), P = cur && PRICES[cur.kind];
    if (!plus || !P || !P.seats || user.seat) return err(402, 'Partager tempo+ fait partie des offres Duo et Famille');
    if (!(await env.DB.prepare('SELECT 1 FROM links WHERE owner_id = ? AND peer_id = ?').bind(user.id, id).first())) return err(404, 'Personne introuvable');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM seats WHERE owner_id = ?').bind(user.id).first();
    if (n.n >= P.seats) return err(409, P.seats === 1 ? 'Ta place Duo est déjà utilisée' : `Tes ${P.seats} places sont déjà utilisées`);
    const other = await env.DB.prepare('SELECT owner_id FROM seats WHERE user_id = ?').bind(id).first();
    if (other && other.owner_id !== user.id) return err(409, 'Cette personne profite déjà de tempo+ par un autre proche');
    const own = await env.DB.prepare("SELECT 1 FROM users WHERE id = ? AND plan = 'plus' AND (plan_until IS NULL OR plan_until > ?)").bind(id, now()).first();
    if (own) return err(409, 'Cette personne a déjà son propre tempo+');
    await env.DB.prepare('INSERT OR IGNORE INTO seats (owner_id, user_id, created_at) VALUES (?, ?, ?)').bind(user.id, id, now()).run();
    return json({ ok: true });
  }
  const m = path.match(/^\/seats\/([A-Za-z0-9_-]{6,40})$/);
  if (m && method === 'DELETE') { await env.DB.prepare('DELETE FROM seats WHERE owner_id = ? AND user_id = ?').bind(user.id, m[1]).run(); return json({ ok: true }); }
  return null;
}
