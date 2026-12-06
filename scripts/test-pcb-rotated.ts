// Cartes avec pièces pivotées (0/90/180/270) : routage 2 couches + vias, sans erreur de DRC. FULL=1 : 24 cartes.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, pads, ratsnest, viasOf } from '../src/core/pcb';
import { gerberFiles } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { makeRot } from './pcb-gen';
const full = !!process.env.FULL; const cfgs: [number, number][] = full ? [[15, 5], [20, 5], [25, 5], [30, 6]] : [[15, 5], [20, 5]];
let tot = 0, links = 0, failed = 0, bad = 0, maxVias = 0; const lines: string[] = []; let keep: any = null;
for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 6 : 3); s++) {
  const c = makeRot(N, cols, s); const rots = new Set(c.parts.map((p: any) => p.views.pcb.rot)); assert.equal(rots.size > 1, true, 'rotations variées');
  const r = autoRoute(c); const d = drc(r.circuit).filter(m => !/non routée/.test(m)); tot++; links += r.routed + r.failed; failed += r.failed; maxVias = Math.max(maxVias, r.vias);
  if (d.length) { bad++; lines.push(`DRC N=${N} s=${s}: ${d.slice(0, 2)}`); } if (r.failed) lines.push(`échec N=${N} s=${s}: ${r.failed}/${r.routed + r.failed}`); if (r.vias >= 3 && !keep) keep = { c, r };
  assert.equal(ratsnest(r.circuit).length, r.failed);
}
console.log(`${tot} cartes pivotées, ${links} liaisons, ${failed} non routées, ${bad} avec erreur DRC, max ${maxVias} vias`); lines.forEach(l => console.log('  ' + l));
assert.equal(bad, 0, 'aucune erreur de DRC'); assert.ok(failed <= Math.ceil(links * 0.03), 'au plus 3 % non routées'); assert.ok(maxVias >= 1, 'des vias sont utilisés');
{ const c = makeRot(8, 4, 1); const P = pads(c); const p = c.parts.find((x: any) => x.views.pcb.rot === 90 && x.type === 'resistor') ?? c.parts.find((x: any) => x.views.pcb.rot === 90); if (p) { const q = P.filter(x => x.part.id === p.id); assert.equal(q[0].x, q[1].x, 'à 90° les pastilles sont alignées verticalement'); assert.equal(Math.abs(q[0].y - q[1].y) > 0, true); } }
if (process.argv[2]) { const dir = process.argv[2]; const c = keep.r.circuit; writeFileSync(dir + '/r.kicad_pcb', exportKicadPcb(c)); for (const f of gerberFiles(c)) writeFileSync(dir + '/mine/' + f.name, f.text); console.log('exporté :', viasOf(c).length, 'vias,', c.parts.length, 'pièces, rotations', [...new Set(c.parts.map((x: any) => x.views.pcb.rot))].join('/')); }
console.log('tests cartes pivotées OK');
