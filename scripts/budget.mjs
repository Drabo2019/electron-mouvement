import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const dir = 'dist/assets', LIMIT = 300 * 1024;
let total = 0;
for (const f of readdirSync(dir).filter(f => /\.(js|css)$/.test(f))) { const n = gzipSync(readFileSync(`${dir}/${f}`)).length; console.log(f.padEnd(34), (n / 1024).toFixed(1) + ' Ko gz'); if (/^index-/.test(f)) total += n; }
const html = gzipSync(readFileSync('dist/index.html')).length; total += html;
console.log('Chargement initial (index js/css + html):', (total / 1024).toFixed(1), 'Ko gz / budget 300');
if (total > LIMIT) { console.error('BUDGET DÉPASSÉ'); process.exit(1); }
