import assert from 'node:assert/strict';
import { autoPlace, autoRoute, drc, fitBoard, pads, ratsnest, segDist } from '../src/core/pcb';
import { sample } from '../src/core/sample';

assert.ok(Math.abs(segDist([5, 5], [0, 0], [10, 0]) - 5) < 1e-9);
let c = fitBoard(autoPlace(sample)); assert.equal(pads(c).length, 6, '3 pièces × 2 pastilles (la masse n\'a pas d\'empreinte)');
assert.equal(ratsnest(c).length, 3, '3 liaisons à router (4 réseaux de pastilles → pile+ /R1.1, R1.2/LED.A, LED.K/pile−)');
assert.ok(drc(c).some(m => /non routée/.test(m)));
const r = autoRoute(c); console.log('routées', r.routed, 'échecs', r.failed); assert.equal(r.failed, 0); c = r.circuit;
assert.equal(ratsnest(c).length, 0, 'plus de chevelu');
console.log(drc(c)); assert.deepEqual(drc(c), [], 'DRC propre');
// court-circuit volontaire : piste reliant pile+ et pile−
const P = pads(c); const a = P.find(p => p.key.endsWith('.+'))!, b = P.find(p => p.key.endsWith('.-'))!;
const bad = { ...c, wires: [...c.wires, { id: 900, view: 'pcb' as const, points: [[a.x, a.y], [b.x, b.y]] as [number, number][], layer: 'F' as const }] };
assert.ok(drc(bad).some(m => /Court-circuit/.test(m)), 'court-circuit détecté');
console.log('tests PCB OK');
import { writeFileSync } from 'node:fs';
import { gerberFiles, zip } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { parseSexpr } from '../src/import/sexpr';
{
  const gf = gerberFiles(c); assert.equal(gf.length, 7);
  for (const f of gf.filter(x => !x.name.endsWith('.drl'))) { assert.match(f.text, /%FSLAX46Y46\*%/); assert.ok(f.text.trimEnd().endsWith('M02*')); }
  const cu = gf.find(f => f.name.endsWith('F_Cu.gtl'))!.text; assert.equal((cu.match(/D03\*/g) || []).length, 6, '6 pastilles'); assert.ok(/D01\*/.test(cu), 'pistes présentes');
  const z = zip(gf); assert.equal(String.fromCharCode(z[0], z[1]), 'PK');
  const out = process.argv[2]; const kp = exportKicadPcb(c); parseSexpr(kp);
  if (out) { writeFileSync(out + '/t.kicad_pcb', kp); writeFileSync(out + '/t.zip', z); for (const f of gf) writeFileSync(out + '/g_' + f.name, f.text); }
  console.log('tests export fabrication OK');
}
