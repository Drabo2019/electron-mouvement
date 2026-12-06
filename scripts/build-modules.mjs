// Construit chaque module optionnel en fichier autonome + manifeste avec empreintes SHA-256.
import { build } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const mods = JSON.parse(readFileSync('scripts/modules.json', 'utf8')); const out = 'dist/modules'; mkdirSync(out, { recursive: true });
const list = [];
for (const m of mods) {
  await build({ configFile: false, logLevel: 'warn', build: { target: 'es2020', minify: true, outDir: out, emptyOutDir: false, lib: { entry: m.entry, formats: ['es'], fileName: () => `${m.id}.js` } } });
  const buf = readFileSync(`${out}/${m.id}.js`);
  list.push({ id: m.id, name: m.name, version: m.version, license: m.license, file: `modules/${m.id}.js`, size: buf.length, sha256: createHash('sha256').update(buf).digest('hex') });
  console.log(`module ${m.id}: ${(buf.length / 1024).toFixed(1)} Ko, sha256 ${list.at(-1).sha256.slice(0, 12)}…`);
}
writeFileSync(`${out}/manifest.json`, JSON.stringify({ modules: list }, null, 1));
