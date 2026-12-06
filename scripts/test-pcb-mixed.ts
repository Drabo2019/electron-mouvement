// Cartes mixtes (résistances, LED, condensateurs, diodes, piles) : routage 2 couches + vias, sans erreur de DRC. FULL=1 : 24 cartes.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, ratsnest, viasOf } from '../src/core/pcb';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { make } from './pcb-gen';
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
