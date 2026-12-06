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

// --- vias : deux obstacles qui interdisent un chemin sur une seule couche ---
{
  const { viasOf } = await import('../src/core/pcb');
  const mkR = (id: number, label: string, at: [number, number]) => ({ id, type: 'resistor', label, props: { resistance: '1k' }, views: { schematic: { at: [0, 0] as [number, number] }, pcb: { at, rot: 0 } } });
  let v: typeof sample = { format: 'electronmouvement', version: 1, title: 'vias', nextId: 20, board: { w: 1800, h: 1200 },
    parts: [mkR(1, 'R1', [400, 300]), mkR(2, 'R2', [1400, 900])],
    wires: [
      { id: 10, view: 'schematic', points: [[0, 0], [0, 0]], from: { part: 1, pin: '2' }, to: { part: 2, pin: '1' } },
      { id: 11, view: 'pcb', points: [[900, 0], [900, 1200]], layer: 'F', width: 16 },   // mur dessus (vertical)
      { id: 12, view: 'pcb', points: [[0, 600], [1800, 600]], layer: 'B', width: 16 },   // mur dessous (horizontal)
    ] };
  assert.equal(ratsnest(v).length, 1);
  const r = autoRoute(v); console.log('vias: routées', r.routed, 'échecs', r.failed, 'vias', r.vias);
  assert.equal(r.failed, 0); assert.ok(r.vias >= 1, 'un via est nécessaire'); v = r.circuit; assert.equal(viasOf(v).length, r.vias);
  assert.equal(ratsnest(v).length, 0, 'liaison complète via le via');
  const d = drc(v).filter(m => !/hors de la carte/.test(m)); console.log(d); assert.deepEqual(d, [], 'DRC propre avec via');
  // sans le via, la liaison n'est pas continue
  assert.equal(ratsnest({ ...v, vias: [] }).length, 1, 'retirer le via coupe la liaison');
  // via posé sur une piste d'un autre réseau → détecté
  const bad = { ...v, vias: [...viasOf(v), { id: 777, x: 900, y: 300 }] };
  assert.ok(drc(bad).some(m => /Via 777/.test(m)), 'via sur piste étrangère détecté');
  const gf = gerberFiles(v); const cu = gf.find(f => f.name.endsWith('F_Cu.gtl'))!.text; assert.equal((cu.match(/D03\*/g) || []).length, 4 + r.vias, 'pastilles + vias sur F.Cu');
  assert.ok(/T2C0\.406/.test(gf.find(f => f.name.endsWith('.drl'))!.text), 'second foret pour les vias');
  const kp = exportKicadPcb(v); parseSexpr(kp); assert.equal((kp.match(/\(via /g) || []).length, r.vias);
  if (process.argv[2]) writeFileSync(process.argv[2] + '/v.kicad_pcb', kp);
  console.log('tests vias OK');
}
