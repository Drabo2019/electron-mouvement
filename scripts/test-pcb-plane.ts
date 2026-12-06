// Plan de masse : routage sans erreur DRC (îlots de masse compris), plan présent dans le Gerber et la zone dans le .kicad_pcb. FULL=1 : 30 cartes.
import assert from 'node:assert/strict';
import { autoRoute, drc, planeIslands, planeNet, ratsnest } from '../src/core/pcb';
import { gerberFiles } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { makeGnd } from './pcb-gen';

const full = !!process.env.FULL; const cfgs: [number, number][] = full ? [[8, 4], [12, 4], [15, 5], [20, 5], [20, 4], [24, 6]] : [[12, 4], [20, 5]];
let boards = 0, links = 0, vias = 0;
for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 5 : 2); s++) {
  const c0 = makeGnd(N, cols, s); assert.ok(planeNet(c0), 'masse présente'); const before = ratsnest(c0).length;
  const r = autoRoute(c0); assert.equal(r.failed, 0, `non routées (${N},${cols},${s})`);
  assert.deepEqual(drc(r.circuit), [], `DRC (${N},${cols},${s})`); assert.equal(planeIslands(r.circuit).length, 0, 'îlots de masse');
  boards++; links += before; vias += r.vias;
  if (boards === 1) {
    const g = gerberFiles(r.circuit).find(f => /masse-B_Cu/.test(f.name))!.text; assert.ok(/G36\*/.test(g) && /%LPC\*%/.test(g) && /G37\*/.test(g), 'plan dans le Gerber B');
    assert.ok(!/G36\*/.test(gerberFiles(r.circuit).find(f => /masse-F_Cu/.test(f.name))!.text), 'pas de plan sur F');
    assert.ok(/\(zone \(net \d+\)[^]*\(layer "B\.Cu"\)/.test(exportKicadPcb(r.circuit)), 'zone dans le .kicad_pcb');
    const none = { ...r.circuit, board: { ...r.circuit.board, plane: undefined } } as any; assert.ok(!/G36/.test(gerberFiles(none).map(f => f.text).join('')), 'sans plan : pas de région');
  }
}
console.log(`${boards} cartes avec plan de masse, ${links} liaisons, ${vias} vias, 0 erreur DRC`); console.log('tests plan de masse OK');
