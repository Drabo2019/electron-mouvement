import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { exportKicadSch } from '../src/export/kicad';
import { importKicadSch } from '../src/import/kicad';
import { sample } from '../src/core/sample';
import { simulate } from '../src/sim';
import { parseSexpr } from '../src/import/sexpr';

const { text, warnings } = exportKicadSch(sample);
parseSexpr(text); // s-expression valide
if (process.argv[2]) writeFileSync(process.argv[2], text);
const back = importKicadSch(text, 'rt');
assert.equal(back.circuit.parts.length, sample.parts.length, 'même nombre de pièces');
const part = (c: typeof sample, l: string) => c.parts.find(p => p.label === l);
// partition des broches en réseaux
const nets = (c: typeof sample) => {
  const par = new Map<string, string>(); const f = (a: string): string => { if (!par.has(a)) par.set(a, a); return par.get(a)! === a ? a : (par.set(a, f(par.get(a)!)), par.get(a)!); };
  const lab = (id: number) => { const p = c.parts.find(x => x.id === id)!; return p.type === 'ground' ? 'GND' : p.label; };
  for (const w of c.wires) if (w.from && w.to) { const a = lab(w.from.part) + '.' + w.from.pin, b = lab(w.to.part) + '.' + w.to.pin; par.set(f(a), f(b)); }
  const g = new Map<string, string[]>(); for (const k of [...par.keys()]) { const r = f(k); g.set(r, [...(g.get(r) ?? []), k]); }
  return [...g.values()].map(x => x.filter(y => !y.startsWith('GND')).sort().join('|')).filter(Boolean).sort().join(' ; ');
};
void part;
const a = simulate(sample), b = simulate(back.circuit);
console.log('avertissements export:', warnings, '| import:', back.warnings);
console.log(JSON.stringify(a.nodes ?? Object.keys(a)).slice(0, 200));
console.log(nets(sample)); console.log(nets(back.circuit));
assert.equal(nets(back.circuit), nets(sample), 'connectivité identique après aller-retour');
console.log('tests export KiCad OK');
