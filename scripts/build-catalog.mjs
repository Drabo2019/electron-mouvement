// Convertit les fichiers parts/*.txt de designElectronics (MIT, © 2026 Nesara Hippla) en un JSON compact : public/catalog/parts.json.
// Usage : node scripts/build-catalog.mjs <dossier parts> [sortie]
// Seuls le brochage et les métadonnées sont gardés (pas de modèle de simulation : voir core/catalog.ts).
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const dir = process.argv[2]; const out = process.argv[3] ?? 'public/catalog/parts.json';
if (!dir) { console.error('usage : node scripts/build-catalog.mjs <dossier parts> [sortie]'); process.exit(1); }

export function parseParts(text) {
  const blocks = []; let cur = null, key = null;
  for (const raw of text.split(/\r?\n/)) {
    if (/^\s*#/.test(raw) || !raw.trim()) { if (!raw.trim()) key = null; continue; }
    const h = /^\[([^\]]+)\]\s*$/.exec(raw);
    if (h) { cur = { name: h[1].trim(), f: {} }; blocks.push(cur); key = null; continue; }
    if (!cur) continue;
    if (/^[ \t]/.test(raw) && key) { cur.f[key] += ' ' + raw.trim(); continue; }
    const m = /^([A-Za-z0-9_.]+)\s*=\s*(.*)$/.exec(raw); if (m) { key = m[1]; cur.f[key] = m[2].trim(); }
  }
  return blocks;
}

const list = [];
for (const file of readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
  for (const b of parseParts(readFileSync(join(dir, file), 'utf8'))) {
    const f = b.f; if (!f.pins) continue;
    const tokens = f.pins.split(/\s+/).filter(Boolean);
    if (tokens.some(x => /^(EP|TAB):/i.test(x) || /^[A-Z]{1,2}\d{1,2}:/.test(x))) continue; // boîtiers BGA / pastille : hors périmètre
    const pins = tokens.map(x => x.replace(/^~/, '/')); // « ~RESET » (actif bas) → « /RESET »
    if (pins.length < 2 || pins.length > 64) continue;
    const e = { id: b.name, t: f.title ?? '', c: f.category ?? '', n: pins };
    if (f.desc) e.d = f.desc;
    if (f.package) e.p = f.package.split(',').map(s => s.trim()).filter(Boolean);
    if (f.aliases) e.a = f.aliases.split(',').map(s => s.trim()).filter(Boolean);
    if (f.datasheet) e.ds = f.datasheet;
    if (f.symbol && f.symbol !== 'box') e.sym = f.symbol; // pièces discrètes : garder la forme demandée
    list.push(e);
  }
}
// --- Cartes, capteurs, afficheurs et puces déclarés comme appels C++ dans src/catalog.cpp : board(...), sensor(...), display(...), chip(...).
// On ne lit que les arguments qui sont des chaînes littérales (les listes passées par variable sont déjà dans parts/*.txt).
export function cppCalls(src) {
  const calls = []; const re = /^\s*(board|sensor|display|chip)\(/gm; let m;
  while ((m = re.exec(src))) {
    let i = re.lastIndex, depth = 1, inStr = false, cur = '', args = [];
    for (; i < src.length && depth > 0; i++) {
      const ch = src[i];
      if (inStr) { cur += ch; if (ch === '\\') cur += src[++i]; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') { inStr = true; cur += ch; } else if ('({['.includes(ch)) { depth++; cur += ch; } else if (')}]'.includes(ch)) { depth--; if (depth > 0) cur += ch; } else if (ch === ',' && depth === 1) { args.push(cur.trim()); cur = ''; } else cur += ch;
    }
    args.push(cur.trim()); calls.push({ fn: m[1], args });
  }
  return calls;
}
const lit = a => { // « "ab" "cd" » ou « "ab" + variable » → texte des littéraux ; null si l'argument n'est pas une chaîne
  if (!a || !a.startsWith('"')) return null; const parts = [...a.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x => x[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\'));
  return parts.length ? parts[0] + (a.replace(/"((?:[^"\\]|\\.)*)"/g, '').trim().replace(/\s+/g, '') === '' ? parts.slice(1).join('') : '') : null;
};
const cppEntries = []; try {
  for (const { fn, args } of cppCalls(readFileSync(join(dir, '..', 'src', 'catalog.cpp'), 'utf8'))) {
    const id = lit(args[0]), t = lit(args[1]); if (!id || !t) continue;
    let pins, c, d;
    if (fn === 'board') { const a = lit(args[2]), b = lit(args[3]); if (a == null || b == null) continue; pins = [a, b].join(',').split(','); c = 'Microcontroller'; d = lit(args.at(-1)); }
    else if (fn === 'sensor') { const a = lit(args[2]); if (a == null) continue; pins = a.split(','); c = 'Sensors'; d = lit(args[6]); }
    else if (fn === 'display') { const a = lit(args[2]); if (a == null) continue; pins = a.split(','); c = 'Displays'; d = lit(args[7]); }
    else { const a = lit(args[5]); if (a == null) continue; pins = a.split(','); c = lit(args[2]) ?? 'ICs'; d = lit(args[6]); }
    pins = pins.map(s => s.trim()).filter(Boolean); if (pins.length < 2 || pins.length > 64) continue;
    const e = { id: id.toUpperCase() === id ? id : id, t, c, n: pins }; if (d) e.d = d; cppEntries.push(e);
  }
} catch (e) { console.warn('catalog.cpp non lu :', e.message); }
const have = new Set(list.flatMap(e => [e.id.toLowerCase(), ...(e.a ?? []).map(x => x.toLowerCase())]));
for (const e of cppEntries) if (!have.has(e.id.toLowerCase().replace(/_/g, '')) && !have.has(e.id.toLowerCase())) { list.push(e); have.add(e.id.toLowerCase()); }

const ids = new Set(); const dup = list.filter(e => ids.has(e.id) || !ids.add(e.id)).map(e => e.id);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ source: 'designElectronics (MIT, © 2026 Nesara Hippla)', parts: list }));
const cats = {}; for (const e of list) cats[e.c] = (cats[e.c] ?? 0) + 1;
console.log(`${list.length} brochages${dup.length ? `, doublons ignorés : ${dup.join(' ')}` : ''}`); console.log(cats);
