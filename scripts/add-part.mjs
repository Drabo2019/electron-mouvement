// Ajoute au catalogue une pièce proposée par un utilisateur (la fiche JSON de l'issue GitHub « Catalogue : … »).
// Usage : node scripts/add-part.mjs fiche.json      (un objet ou un tableau d'objets au format du catalogue)
// Vérifie la fiche, l'ajoute à scripts/community-parts.json, puis régénère public/catalog/extra.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const file = process.argv[2]; if (!file) { console.error('usage : node scripts/add-part.mjs fiche.json'); process.exit(1); }
const raw = JSON.parse(readFileSync(file, 'utf8')); const incoming = Array.isArray(raw) ? raw : [raw];
const DB = 'scripts/community-parts.json'; const db = existsSync(DB) ? JSON.parse(readFileSync(DB, 'utf8')) : [];
const known = new Set([...db.map(e => e.id.toLowerCase()), ...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts.map(e => e.id.toLowerCase())]);
for (const e of incoming) {
  const bad = !e.id || !Array.isArray(e.n) || e.n.length < 2 || e.n.length > 64 || e.n.some(x => typeof x !== 'string' || !x.trim()) || (e.ds && !/^https:\/\//.test(e.ds));
  if (bad) { console.error('fiche refusée (numéro, ≥ 2 broches, lien https) :', JSON.stringify(e).slice(0, 120)); continue; }
  if (known.has(e.id.toLowerCase())) { console.error('déjà au catalogue :', e.id); continue; }
  const { id, t, c, n, d, ds, p, a } = e; db.push({ id, t: t || id, c: c || 'ICs', n, ...(d && { d }), ...(ds && { ds }), ...(p && { p }), ...(a && { a }) }); known.add(id.toLowerCase()); console.log('ajoutée :', id);
}
writeFileSync(DB, JSON.stringify(db, null, 1) + '\n');
execFileSync('node', ['scripts/build-extra.mjs'], { stdio: 'inherit' });
