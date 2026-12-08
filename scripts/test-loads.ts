// Moteur et relais : simulation, plaque d'essai, circuit imprimé, alertes de roue libre et aller-retour KiCad.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoPlace, autoWire, compare, deriveFromBoard } from '../src/core/breadboard';
import { cemCheck } from '../src/core/cem';
import { LIB, pinPos } from '../src/core/library';
import { autoPlace as pcbPlace, autoRoute, drc, fitBoard, pads } from '../src/core/pcb';
import { exportKicadSch } from '../src/export/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { gerberFiles } from '../src/export/gerber';
import { importKicadSch } from '../src/import/kicad';
import { simulate } from '../src/sim';

// pièces : [type, nom, valeur, x, y, rotation du circuit imprimé]
type Row = [string, string, string, number, number, number?];
function make(list: Row[], links: string, plane?: string): any {
  const parts = list.map(([type, label, value, x, y, rot], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [i * 600, 0] as [number, number], rot: 0 }, ...(type === 'ground' ? {} : { pcb: { at: [x, y] as [number, number], rot: rot ?? 0 } }) } }));
  const wires = links.split(', ').map((l, i) => { const [from, to] = l.split(' ').map(s => { const [lab, pin] = s.split('.'); return { part: parts.find(p => p.label === lab)!.id, pin }; }); return { id: 100 + i, view: 'schematic', points: [from, to].map(e => pinPos(parts[e.part - 1] as any, e.pin)!), from, to }; });
  return { format: 'electronmouvement', version: 1, title: 'charges', nextId: 500, board: { w: 3000, h: 2400, plane }, parts, wires };
}
const NETS = 'V1.+ SW1.1, SW1.2 R1.1, R1.2 Q1.B, Q1.E GND1.G, V1.- GND1.G';
// Relais 5 V commandé par un transistor ; son contact NO allume une LED, le contact NC une autre.
const relay = (diode = true, flipped = false, dx = 0, plane?: string) => make([['battery', 'V1', '5V', 400, 1900], ['button', 'SW1', '', 1000, 1900], ['resistor', 'R1', '1k', 1700, 1900], ['npn', 'Q1', 'PN2222A', 2400, 1900], ['relay', 'K1', '5V', 900, 700],
  ['resistor', 'R2', '330', 2200, 500], ['led', 'LED1', 'Green', 2200, 900], ['resistor', 'R3', '330', 2200, 1300], ['led', 'LED2', 'Red', 2700, 1300], ...(diode ? [['diode', 'D1', '1N4007', 420 - dx, 700, 90] as Row] : []), ['ground', 'GND1', '', 0, 0]],
  `${NETS}, V1.+ K1.A1, K1.A2 Q1.C, V1.+ K1.COM, K1.NO R2.1, R2.2 LED1.A, LED1.K GND1.G, K1.NC R3.1, R3.2 LED2.A, LED2.K GND1.G` + (diode ? (flipped ? ', D1.A K1.A1, D1.K K1.A2' : ', D1.K K1.A1, D1.A K1.A2') : ''), plane);
const state = (c: any, down: boolean) => simulate(c, new Set(down ? [2] : []));
const lit = (c: any, down: boolean) => { const s = state(c, down).sol.iElem; return [s.LED1 > 0.003, s.LED2 > 0.003]; };
assert.deepEqual(lit(relay(), false), [false, true], 'au repos : NC'); assert.deepEqual(lit(relay(), true), [true, false], 'collé : NO');
assert.ok(Math.abs(state(relay(), true).sol.iElem.K1 - 0.069) < 0.004, 'courant de bobine');
const weak = relay(); weak.parts.find((p: any) => p.label === 'K1').props.coil = '12V'; assert.deepEqual(lit(weak, true), [false, true]); assert.match(state(weak, true).warnings.join(), /collage non garanti/);

// Alertes : diode absente, à l'envers, trop loin, correcte
const cem = (c: any) => cemCheck(c).filter(m => /roue libre|balais|bornes/.test(m));
assert.match(cem(relay(false))[0], /pas de diode de roue libre/); assert.match(cem(relay(true, true))[0], /à l'envers/);
assert.match(cem(relay(true, false, -2300))[0], /rapprochez/); assert.deepEqual(cem(relay()), []);

// Moteur : diode et condensateur
const motor = (extra: boolean) => make([['battery', 'V1', '5V', 400, 400], ['button', 'SW1', '', 1100, 400], ['resistor', 'R1', '1k', 1800, 400], ['npn', 'Q1', 'PN2222A', 2400, 400], ['motor', 'M1', '100', 1200, 1000],
  ...(extra ? [['diode', 'D1', '1N4007', 1200, 1200] as Row, ['capacitor', 'C1', '100n', 1200, 800] as Row] : []), ['ground', 'GND1', '', 0, 0]],
  `${NETS}, V1.+ M1.1, M1.2 Q1.C` + (extra ? ', D1.K M1.1, D1.A M1.2, C1.1 M1.1, C1.2 M1.2' : ''));
assert.ok(state(motor(true), true).sol.iElem.M1 > 0.045 && state(motor(true), false).sol.iElem.M1 < 1e-6);
assert.equal(cem(motor(false)).length, 2);
// D1 horizontale sous le moteur : K doit être du côté de la borne 1 (à gauche)
const m = motor(true); m.parts.find((p: any) => p.label === 'D1').views.pcb.rot = 180; assert.deepEqual(cem(m), []);

// Plaque d'essai
for (const c of [relay(), motor(true)]) { const bb = autoWire(autoPlace(c).circuit); assert.deepEqual(bb.warnings, []); assert.deepEqual(compare(bb.circuit), []); assert.ok(state(deriveFromBoard(bb.circuit), true).sol.iElem.Q1 > 0.04); }

// Circuit imprimé : routage, DRC (sans plan, avec plans), placement auto, exports
let k = 0;
const save = (c: any) => { gerberFiles(c); if (process.argv[2]) { writeFileSync(`${process.argv[2]}/l${k}.kicad_sch`, exportKicadSch(c).text); writeFileSync(`${process.argv[2]}/l${k}.kicad_pcb`, exportKicadPcb(c)); k++; } };
for (const plane of [undefined, 'F', 'B', 'FB']) for (const c of [relay(true, false, 0, plane), motor(true)]) {
  c.board.plane = plane; const r = autoRoute(c); assert.equal(r.failed, 0, `routage ${plane}`); assert.deepEqual(drc(r.circuit), [], `DRC ${plane}`); save(r.circuit);
}
for (const c of [relay(), motor(true)]) {
  c.parts.forEach((p: any) => delete p.views.pcb); delete c.board; const r = autoRoute(fitBoard(pcbPlace(c))); assert.deepEqual(drc(r.circuit), [], 'placement auto'); save(r.circuit);
}
assert.deepEqual(pads(relay()).filter(p => p.part.label === 'K1').map(p => [p.pin, p.d, p.drill]), ['COM', 'A1', 'NO', 'NC', 'A2'].map(p => [p, 100, 51]));

const back = importKicadSch(exportKicadSch(relay()).text, 'r'); assert.deepEqual(back.warnings, []);
const sw = back.circuit.parts.find(p => p.label === 'SW1')!; assert.ok(simulate(back.circuit, new Set([sw.id])).sol.iElem.LED1 > 0.003);
const mb = importKicadSch(exportKicadSch(motor(true)).text, 'm'); assert.deepEqual(mb.warnings, []); assert.equal(mb.circuit.parts.find(p => p.label === 'M1')!.props.resistance, '100');
console.log('tests moteur et relais OK');
