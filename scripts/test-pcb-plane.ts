// Plan de masse, textes de sérigraphie sans chevauchement, textes KiCad en miroir face B : routage sans erreur DRC (îlots de masse compris), plan présent dans le Gerber et la zone dans le .kicad_pcb. FULL=1 : 30 cartes.
import assert from 'node:assert/strict';
import { autoRoute, copper, drc, pads, planeIslands, planeNet, ratsnest, schNet } from '../src/core/pcb';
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
console.log(`${boards} cartes avec plan de masse, ${links} liaisons, ${vias} vias, 0 erreur DRC`); console.log('tests plan de masse OK');
