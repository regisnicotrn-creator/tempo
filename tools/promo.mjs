// Crée des codes promo pour tempo+ et affiche le SQL à exécuter dans la base D1 « tempo ».
// Les codes ne sont stockés que hachés : note-les bien, ils ne s'affichent qu'une fois.
// Exemples :
//   node tools/promo.mjs --n 6 --label "Testeur" --kind free --plan famille --months 12
//   node tools/promo.mjs --n 1 --label "Lancement" --kind percent --value 30 --uses 200 --code LANCEMENT30
// Puis : npx wrangler d1 execute tempo --remote --command "<SQL affiché>"
import { createHash, randomInt } from 'node:crypto';
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(x => { const [k, ...v] = x.trim().split(' '); return [k, v.join(' ')]; }));
const n = +(a.n || 1), kind = a.kind === 'percent' ? 'percent' : 'free', AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const norm = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
const hash = c => createHash('sha256').update('promo:' + norm(c)).digest('base64url');
const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const rnd = k => Array.from({ length: k }, () => AL[randomInt(32)]).join('');
const codes = a.code ? [a.code] : Array.from({ length: n }, () => `TEMPO-${rnd(4)}-${rnd(4)}`);
const rows = codes.map(c => `(${q(hash(c))}, ${q(a.label || 'Code')}, '${kind}', ${+(a.value || 0)}, ${a.plan ? q(a.plan) : 'NULL'}, ${+(a.months || 1)}, ${+(a.uses || 1)}, 0, NULL, ${Date.now()})`);
console.log('Codes :\n' + codes.join('\n'));
console.log('\nSQL :\nINSERT INTO promo_codes (code_hash, label, kind, value, plan, months, max_uses, uses, until, created_at) VALUES ' + rows.join(', ') + ';');
