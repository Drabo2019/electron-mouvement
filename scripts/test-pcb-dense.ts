// Cartes denses pseudo-aléatoires (2 couches, vias) : le routeur ne doit créer aucune erreur de DRC. FULL=1 : 30 cartes.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, ratsnest, viasOf } from '../src/core/pcb';
import { exportKicadPcb } from '../src/export/kicadpcb';
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
export function make(N: number, cols: number, dx: number, dy: number, seedv: number): any {
  seed = seedv; const pins: string[] = []; for (let i = 1; i <= N; i++) pins.push(`${i}.1`, `${i}.2`);
  for (let i = pins.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pins[i], pins[j]] = [pins[j], pins[i]]; }
  const nets: string[][] = []; let k = 0; while (k < pins.length) { const sz = rnd() < 0.2 && k + 3 <= pins.length ? 3 : 2; nets.push(pins.slice(k, k + sz)); k += sz; }
  const parts = Array.from({ length: N }, (_, i) => ({ id: i + 1, type: 'resistor', label: 'R' + (i + 1), props: { resistance: '1k' }, views: { schematic: { at: [0, 0] as [number, number] }, pcb: { at: [400 + dx * (i % cols), 400 + dy * Math.floor(i / cols)] as [number, number], rot: 0 } } }));
  const wires: any[] = []; let id = 1000; for (const n of nets) for (let i = 1; i < n.length; i++) { const [a, pa] = n[i - 1].split('.'), [b, pb] = n[i].split('.'); wires.push({ id: id++, view: 'schematic', points: [[0, 0], [0, 0]], from: { part: +a, pin: pa }, to: { part: +b, pin: pb } }); }
  return { format: 'electronmouvement', version: 1, title: 'dense', nextId: 5000, board: { w: 400 + dx * cols, h: 400 + dy * Math.ceil(N / cols) }, parts, wires };
}
const full = !!process.env.FULL; const cfgs: [number, number, number, number][] = full ? [[20, 5, 500, 300], [24, 6, 500, 300], [30, 6, 500, 300], [24, 6, 480, 260], [30, 6, 480, 280]] : [[20, 5, 500, 300], [24, 6, 500, 300]];
let tot = 0, links = 0, failed = 0, bad = 0, maxVias = 0; const lines: string[] = []; let keep: any = null;
for (const [N, cols, dx, dy] of cfgs) for (let s = 1; s <= (full ? 6 : 2); s++) {
  const c = make(N, cols, dx, dy, s); const r = autoRoute(c); const d = drc(r.circuit).filter(m => !/non routée/.test(m)); tot++; links += r.routed + r.failed; failed += r.failed; maxVias = Math.max(maxVias, r.vias);
  if (d.length) { bad++; lines.push(`DRC N=${N} ${dx}x${dy} s=${s}: ${d.slice(0, 2)}`); } if (r.failed) lines.push(`échec N=${N} ${dx}x${dy} s=${s}: ${r.failed}/${r.routed + r.failed}`);
  if (r.vias >= 5 && !keep) keep = { c, r };
  assert.equal(ratsnest(r.circuit).length, r.failed, 'seules les liaisons en échec restent');
}
console.log(`${tot} cartes, ${links} liaisons, ${failed} non routées, ${bad} cartes avec erreur DRC, max ${maxVias} vias`); lines.forEach(l => console.log('  ' + l));
assert.equal(bad, 0, 'aucune erreur de DRC'); assert.ok(failed <= Math.ceil(links * 0.03), 'au plus 3 % de liaisons non routées'); assert.ok(maxVias >= 1, 'des vias sont utilisés');
if (process.argv[2] && keep) { writeFileSync(process.argv[2] + '/d.kicad_pcb', exportKicadPcb(keep.r.circuit)); writeFileSync(process.argv[2] + '/d.dez', JSON.stringify(keep.c)); console.log('exporté :', viasOf(keep.r.circuit).length, 'vias'); }
console.log('tests cartes denses OK');
