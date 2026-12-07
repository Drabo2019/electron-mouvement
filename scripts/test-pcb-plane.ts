// Plan de masse, textes de sérigraphie sans chevauchement, textes KiCad en miroir face B : routage sans erreur DRC (îlots de masse compris), plan présent dans le Gerber et la zone dans le .kicad_pcb. FULL=1 : 30 cartes.
import assert from 'node:assert/strict';
import { autoRoute, copper, drc, pads, planeGroups, planeIslands, planeNet, ratsnest, schNet, stitchVias } from '../src/core/pcb';
import { gerberFiles, labelPlacements } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { makeGnd } from './pcb-gen';

const full = !!process.env.FULL; const cfgs: [number, number][] = full ? [[8, 4], [12, 4], [15, 5], [20, 5], [20, 4], [24, 6]] : [[12, 4], [20, 5]];
let boards = 0, links = 0, vias = 0;
for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 5 : 2); s++) {
  const c0 = makeGnd(N, cols, s); assert.ok(planeNet(c0), 'masse présente'); const before = ratsnest(c0).length;
  const r = autoRoute(c0); assert.equal(r.failed, 0, `non routées (${N},${cols},${s})`);
  assert.deepEqual(drc(r.circuit), [], `DRC (${N},${cols},${s})`); assert.equal(planeIslands(r.circuit).length, 0, 'îlots de masse');
  assert.equal(labelPlacements(r.circuit).reduce((s, l) => s + l.hits, 0), 0, 'textes de sérigraphie sans chevauchement de pastille ni de texte');
  boards++; links += before; vias += r.vias;
  if (boards === 1) {
    const g = gerberFiles(r.circuit).find(f => /masse-B_Cu/.test(f.name))!.text; assert.ok(/G36\*/.test(g) && /%LPC\*%/.test(g) && /G37\*/.test(g), 'plan dans le Gerber B');
    assert.ok(!/G36\*/.test(gerberFiles(r.circuit).find(f => /masse-F_Cu/.test(f.name))!.text), 'pas de plan sur F');
    assert.ok(/\(zone \(net \d+\)[^]*\(layer "B\.Cu"\)/.test(exportKicadPcb(r.circuit)), 'zone dans le .kicad_pcb');
    const kp = exportKicadPcb(r.circuit); const nf = r.circuit.parts.filter((p: any) => p.views.pcb?.flip).length; assert.ok(nf > 0); assert.equal(kp.split('(justify mirror)').length - 1, 2 * nf, 'textes face B en miroir dans KiCad');
    const none = { ...r.circuit, board: { ...r.circuit.board, plane: undefined } } as any; assert.ok(!/G36/.test(gerberFiles(none).map(f => f.text).join('')), 'sans plan : pas de région');
  }
}
{ // vias flottants dans le plan : cuivre isolé avec dégagement (comme KiCad), jamais relié à la masse ; un via posé sur une broche de masse en fait partie
  const c0 = makeGnd(20, 5, 2); const fl = [[9000, 750, 2100], [9001, 1750, 2150], [9002, 225, 1975], [9003, 1075, 225], [9004, 275, 2275], [9005, 2725, 1275], [9006, 1325, 1300], [9007, 1725, 1800]].map(([id, x, y]) => ({ id, x, y }));
  const r = autoRoute({ ...c0, vias: fl }); assert.equal(r.failed, 0); assert.deepEqual(drc(r.circuit), [], 'DRC avec vias flottants'); assert.equal(planeIslands(r.circuit).length, 0);
  const cp = copper(r.circuit); for (const v of fl) assert.notEqual(cp.comp('v' + v.id), cp.comp('plane'), 'via flottant non relié à la masse');
  const gb = gerberFiles(r.circuit); assert.ok(/C,1.219200/.test(gb.find(f => /masse-B_Cu/.test(f.name))!.text), 'dégagement autour des vias flottants dans le plan');
  assert.equal((gb.find(f => /.drl$/.test(f.name))!.text.match(/^X/gm) ?? []).length, pads(r.circuit).length + (r.circuit.vias as any[]).length, 'perçage : pastilles + vias');
  const g = pads(c0).find(p => schNet(c0)(p.key) === planeNet(c0))!; const on = copper({ ...c0, vias: [{ id: 9100, x: g.x, y: g.y }] }); assert.equal(on.comp('v9100'), on.comp('plane'), 'via sur une broche de masse : relié au plan'); }
{ // via de masse (gnd) : relié au plan, sans dégagement dans le Gerber, sur le réseau de masse dans KiCad ; signalé s'il est enfermé hors du plan
  const c = autoRoute(makeGnd(12, 4, 1)).circuit; const V = c.vias as any[] ?? []; let ok: any;
  for (let y = 100; y < c.board.h - 100 && !ok; y += 25) for (let x = 100; x < c.board.w - 100 && !ok; x += 25) { const t = { ...c, vias: [...V, { id: 9200, x, y, gnd: true }] }; if (!drc(t).length && pads(c).every(p => Math.hypot(p.x - x, p.y - y) > 100)) ok = t; }
  assert.ok(ok, 'emplacement libre'); const v = ok.vias.at(-1); const cp = copper(ok); assert.equal(cp.comp('v9200'), cp.comp('plane'), 'via de masse relié au plan');
  const cut = gerberFiles(ok).find(f => /masse-B_Cu/.test(f.name))!.text.split('%LPC*%')[1].split('%LPD*%')[0];
  const at = `X${Math.round(v.x * 25400)}Y${Math.round((ok.board.h - v.y) * 25400)}D03*`; assert.ok(!cut.includes(at), 'pas de dégagement autour du via de masse');
  const kp = exportKicadPcb(ok); const gp = pads(ok).find(p => schNet(ok)(p.key) === planeNet(ok))!; const znet = kp.match(/\(zone \(net (\d+)\)/)![1];
  assert.ok(gp && kp.includes(`(via (at ${+(v.x * 0.0254).toFixed(4)} ${+(v.y * 0.0254).toFixed(4)}) (size 0.8128) (drill 0.4064) (layers "F.Cu" "B.Cu") (net ${znet})`), 'via sur le réseau de la zone');
  const x = v.x, y = v.y, ring = { id: 9300, view: 'pcb', layer: 'B', width: 16, points: [[x - 50, y - 50], [x + 50, y - 50], [x + 50, y + 50], [x - 50, y + 50], [x - 50, y - 50]] };
  assert.ok(drc({ ...ok, wires: [...ok.wires, ring] }).some(m => m.includes('via 9200 isolé')), 'via enfermé : signalé'); }
{ // plan sur les deux faces : routage sans erreur, une région et une zone par face, couture par via de masse, îlots flottants retirés du Gerber
  for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 5 : 2); s++) { const c = makeGnd(N, cols, s); c.board.plane = 'FB'; const r = autoRoute(c); assert.equal(r.failed, 0, `deux faces non routées (${N},${cols},${s})`); assert.deepEqual(drc(r.circuit), [], `deux faces DRC (${N},${cols},${s})`); }
  const c0 = makeGnd(12, 4, 1); c0.board.plane = 'FB'; const c = autoRoute(c0).circuit;
  const g = gerberFiles(c); for (const l of ['F_Cu', 'B_Cu']) assert.ok(/G36\*/.test(g.find(f => f.name.includes('masse-' + l))!.text), 'région sur ' + l);
  assert.equal(exportKicadPcb(c).split('(zone (net ').length - 1, 2, 'une zone KiCad par face');
  let ok: any; for (let y = 100; y < c.board.h - 100 && !ok; y += 25) for (let x = 100; x < c.board.w - 100 && !ok; x += 25) { const t = { ...c, vias: [...(c.vias as any[] ?? []), { id: 9200, x, y, gnd: true }] }; if (!drc(t).length && pads(c).every(p => Math.hypot(p.x - x, p.y - y) > 150)) ok = t; }
  const { x, y } = ok.vias.at(-1); const ring = (id: number, layer: string) => ({ id, view: 'pcb', layer, width: 16, points: [[x - 50, y - 50], [x + 50, y - 50], [x + 50, y + 50], [x - 50, y + 50], [x - 50, y - 50]] });
  const isolated = (wires: any[]) => drc({ ...ok, wires: [...ok.wires, ...wires] }).some(m => m.includes('via 9200 isolé'));
  assert.ok(!isolated([ring(9300, 'B')]), 'enfermé sur une face : relié par l\'autre'); assert.ok(isolated([ring(9300, 'B'), ring(9301, 'F')]), 'enfermé sur les deux faces : signalé');
  const inRing = (t: any, face: string) => planeGroups(t).dead.some(d => d.face === face && d.y === Math.round(y / 10) * 10 && d.x0 <= x && d.x1 >= x);
  const empty = { ...c, wires: [...c.wires, ring(9300, 'B')] }; assert.ok(inRing(empty, 'B'), 'îlot flottant détecté'); assert.ok(!inRing(empty, 'F') && !inRing(c, 'B'), 'cuivre relié conservé');
  assert.ok(!inRing({ ...ok, wires: [...ok.wires, ring(9300, 'B')] }, 'B'), 'un via de masse sauve l\'îlot'); }
{ // couture automatique : plan sur les deux faces seulement, DRC propre, tous reliés, idempotente, conservée après un nouveau routage
  for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 5 : 2); s++) { const c0 = makeGnd(N, cols, s); c0.board.plane = 'FB'; const c = autoRoute(c0).circuit; const r = stitchVias(c);
    assert.ok(r.added > 10, `couture (${N},${cols},${s})`); assert.deepEqual(drc(r.circuit), [], `couture DRC (${N},${cols},${s})`);
    const cp = copper(r.circuit); assert.ok((r.circuit.vias as any[]).filter(v => v.stitch).every(v => cp.comp('v' + v.id) === cp.comp('plane')), 'vias de couture reliés au plan');
    assert.equal(stitchVias(r.circuit).circuit.vias!.length, r.circuit.vias!.length, "relancer remplace, n'ajoute pas"); }
  const c = makeGnd(12, 4, 1); assert.equal(stitchVias(c).added, 0, 'une seule face : pas de couture');
  c.board.plane = 'FB'; const r = autoRoute(stitchVias(c).circuit); assert.equal(r.failed, 0, 'la couture ne gêne pas le routage'); assert.deepEqual(drc(r.circuit), []); assert.ok((r.circuit.vias as any[]).some(v => v.stitch), 'couture reposée'); }
{ // freins thermiques : fente et 4 rayons dans le Gerber, réglages KiCad, pastille privée de rayons signalée
  const c0 = makeGnd(12, 4, 1); const c = autoRoute(c0).circuit; const g = pads(c).find(p => schNet(c)(p.key) === planeNet(c))!;
  const gb = gerberFiles(c).find(f => /masse-B_Cu/.test(f.name))!.text; assert.ok(/C,2\.032000/.test(gb) && /C,0\.508000/.test(gb), 'fente 2,032 mm et rayons 0,508 mm');
  const kp = exportKicadPcb(c); assert.ok(kp.includes('(connect_pads (clearance') && kp.includes('(thermal_gap 0.254) (thermal_bridge_width 0.508)') && kp.includes('(thermal_bridge_angle 90)'));
  assert.equal(planeGroups(c).starved.length, 0, 'aucun frein appauvri après routage');
  const wall = (id: number, dx: number, dy: number) => ({ id, view: 'pcb' as const, layer: 'B', width: 16, points: [[g.x + dx * 48 - dy * 30, g.y + dy * 48 - dx * 30], [g.x + dx * 48 + dy * 30, g.y + dy * 48 + dx * 30]] as [number, number][] });
  const cut = { ...c, wires: [...c.wires, wall(9400, 1, 0), wall(9401, -1, 0), wall(9402, 0, 1)] }; assert.ok(planeGroups(cut).starved.some(s => s.pad.key === g.key), 'un seul rayon : signalé'); assert.ok(drc(cut).some(m => m.includes('frein thermique'))); }
console.log(`${boards} cartes avec plan de masse, ${links} liaisons, ${vias} vias, 0 erreur DRC`); console.log('tests plan de masse OK');
