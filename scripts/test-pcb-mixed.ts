// Cartes mixtes (résistances, LED, condensateurs, diodes, piles) : routage 2 couches + vias, sans erreur de DRC. FULL=1 : 24 cartes.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, ratsnest, viasOf } from '../src/core/pcb';
import { exportKicadPcb } from '../src/export/kicadpcb';
const KINDS: [string, string, string[], Record<string, string>][] = [['resistor', 'R', ['1', '2'], { resistance: '470' }], ['led', 'LED', ['A', 'K'], { color: 'Red' }], ['capacitor', 'C', ['1', '2'], { capacitance: '100n' }], ['diode', 'D', ['A', 'K'], { model: '1N4148' }], ['battery', 'VCC', ['+', '-'], { voltage: '9V' }]];
let seed = 1; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
export function make(N: number, cols: number, seedv: number): any {
  seed = seedv; const dx = 500, dy = 300; const cnt: Record<string, number> = {};
  const parts = Array.from({ length: N }, (_, i) => { const [type, pre, , props] = KINDS[i % KINDS.length]; cnt[type] = (cnt[type] ?? 0) + 1;
    return { id: i + 1, type, label: pre + cnt[type], props, views: { schematic: { at: [0, 0] as [number, number] }, pcb: { at: [400 + dx * (i % cols), 400 + dy * Math.floor(i / cols)] as [number, number], rot: 0 } } }; });
  const pins: { part: number; pin: string }[] = parts.flatMap((p, i) => KINDS[i % KINDS.length][2].map(pin => ({ part: p.id, pin })));
  for (let i = pins.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pins[i], pins[j]] = [pins[j], pins[i]]; }
  const wires: any[] = []; let id = 1000, k = 0;
  while (k + 2 <= pins.length) { const sz = rnd() < 0.2 && k + 3 <= pins.length ? 3 : 2; const g = pins.slice(k, k + sz); k += sz; for (let i = 1; i < g.length; i++) wires.push({ id: id++, view: 'schematic', points: [[0, 0], [0, 0]], from: g[i - 1], to: g[i] }); }
  return { format: 'electronmouvement', version: 1, title: 'mixte', nextId: 5000, board: { w: 400 + dx * cols, h: 400 + dy * Math.ceil(N / cols) }, parts, wires };
}
const full = !!process.env.FULL; const cfgs: [number, number][] = full ? [[15, 5], [20, 5], [25, 5], [30, 6]] : [[15, 5], [20, 5]];
let tot = 0, links = 0, failed = 0, bad = 0, maxVias = 0; const lines: string[] = []; let keep: any = null;
for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 6 : 3); s++) {
  const c = make(N, cols, s); const r = autoRoute(c); const d = drc(r.circuit).filter(m => !/non routée/.test(m)); tot++; links += r.routed + r.failed; failed += r.failed; maxVias = Math.max(maxVias, r.vias);
  if (d.length) { bad++; lines.push(`DRC N=${N} s=${s}: ${d.slice(0, 2)}`); } if (r.failed) lines.push(`échec N=${N} s=${s}: ${r.failed}/${r.routed + r.failed}`); if (r.vias >= 3 && !keep) keep = { c, r };
  assert.equal(ratsnest(r.circuit).length, r.failed);
}
console.log(`${tot} cartes mixtes, ${links} liaisons, ${failed} non routées, ${bad} avec erreur DRC, max ${maxVias} vias`); lines.forEach(l => console.log('  ' + l));
assert.equal(bad, 0, 'aucune erreur de DRC'); assert.ok(failed <= Math.ceil(links * 0.03), 'au plus 3 % non routées'); assert.ok(maxVias >= 1, 'des vias sont utilisés');
if (process.argv[2] && keep) { writeFileSync(process.argv[2] + '/m.kicad_pcb', exportKicadPcb(keep.r.circuit)); console.log('exporté :', viasOf(keep.r.circuit).length, 'vias,', keep.c.parts.length, 'pièces'); }
console.log('tests cartes mixtes OK');
