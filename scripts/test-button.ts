// Bouton poussoir : simulation (repos / appuyé), monostable NE555, plaque d'essai, circuit imprimé et aller-retour KiCad.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoPlace, autoWire, compare, deriveFromBoard } from '../src/core/breadboard';
import { LIB, pinPos } from '../src/core/library';
import { autoRoute, drc, pads } from '../src/core/pcb';
import { exportKicadSch } from '../src/export/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { importKicadSch } from '../src/import/kicad';
import { live, simulate } from '../src/sim';

// pièces : [type, nom, valeur, x, y du circuit imprimé]
function make(list: [string, string, string, number, number][], links: string, rot = 0, flip = false): any {
  const parts = list.map(([type, label, value, x, y], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [i * 600, 0] as [number, number], rot: 0 }, ...(type === 'ground' ? {} : { pcb: { at: [x, y] as [number, number], rot, flip } }) } }));
  const wires = links.split(', ').map((l, i) => { const [from, to] = l.split(' ').map(s => { const [lab, pin] = s.split('.'); return { part: parts.find(p => p.label === lab)!.id, pin }; }); return { id: 100 + i, view: 'schematic', points: [from, to].map(e => pinPos(parts[e.part - 1] as any, e.pin)!), from, to }; });
  return { format: 'electronmouvement', version: 1, title: 'bouton', nextId: 500, board: { w: 2400, h: 1800 }, parts, wires };
}
const lamp = (rot = 0, flip = false) => make([['battery', 'V1', '9V', 400, 400], ['button', 'SW1', '', 1100, 400], ['resistor', 'R1', '470', 1800, 400], ['led', 'LED1', 'Red', 1100, 1100], ['ground', 'GND1', '', 0, 0]],
  'V1.+ SW1.1, SW1.2 R1.1, R1.2 LED1.A, LED1.K GND1.G, V1.- GND1.G', rot, flip);
const I = (c: any, down: boolean) => simulate(c, new Set(down ? [2] : [])).sol.iElem['LED1'];
assert.ok(I(lamp(), false) < 1e-6, 'relâché : éteinte'); assert.ok(Math.abs(I(lamp(), true) - 0.0149) < 0.001, 'appuyé : allumée');

// Monostable : une impulsion de 50 ms donne un éclat de 1,1 R C = 1,1 s
const mono = make([['battery', 'V1', '9V', 0, 0], ['button', 'SW1', '', 0, 0], ['dip8', 'U1', 'NE555', 0, 0], ['resistor', 'Rt', '10k', 0, 0], ['resistor', 'R', '100k', 0, 0], ['capacitor', 'C', '10u', 0, 0], ['resistor', 'R1', '470', 0, 0], ['led', 'LED1', 'Red', 0, 0], ['ground', 'GND1', '', 0, 0]],
  'V1.+ U1.8, U1.8 U1.4, U1.8 Rt.1, Rt.2 U1.2, U1.2 SW1.1, SW1.2 GND1.G, U1.8 R.1, R.2 U1.7, U1.7 U1.6, U1.6 C.1, C.2 GND1.G, U1.3 R1.1, R1.2 LED1.A, LED1.K GND1.G, V1.- GND1.G, U1.1 GND1.G');
const next = live(mono)!; const lit = (down: boolean) => next(1, new Set(down ? [2] : [])).sol.iElem['LED1'] > 0.005;
let before = 0; for (let i = 0; i < 200; i++) before += +lit(false); assert.equal(before, 0, 'au repos');
let n = 0; for (let i = 0; i < 3000; i++) n += +lit(i < 50); assert.ok(Math.abs(n / 1000 - 1.1) < 0.05, `éclat de ${n} ms`);

// Plaque d'essai : à cheval sur la rainure, conforme, et la LED reste éteinte tant qu'on n'appuie pas
const bb = autoWire(autoPlace({ ...lamp(), parts: lamp().parts }).circuit); assert.deepEqual(bb.warnings, []); assert.deepEqual(compare(bb.circuit), []);
const wired = deriveFromBoard(bb.circuit); assert.ok(I(wired, false) < 1e-6); assert.ok(I(wired, true) > 0.01);

// Circuit imprimé : 4 pastilles, deux numéros ; routage et DRC dans toutes les orientations
let k = 0;
for (const rot of [0, 90, 180, 270]) for (const flip of [false, true]) {
  const r = autoRoute(lamp(rot, flip)); assert.equal(r.failed, 0, `routage ${rot} ${flip}`); assert.deepEqual(drc(r.circuit), []);
  assert.deepEqual(pads(r.circuit).filter(p => p.part.label === 'SW1').map(p => p.pin), ['1', '2', '1', '2']);
  const text = exportKicadPcb(r.circuit); const sw = text.split('(footprint "EM:button"')[1].split('\n )')[0];
  assert.deepEqual([...sw.matchAll(/\(pad "(\d)"/g)].map(m => m[1]), ['1', '2', '1', '2']);
  if (process.argv[2]) writeFileSync(`${process.argv[2]}/b${k++}.kicad_pcb`, text);
}
const back = importKicadSch(exportKicadSch(lamp()).text, 'b'); assert.deepEqual(back.warnings, []);
const sw = back.circuit.parts.find(p => p.label === 'SW1')!; assert.equal(sw.type, 'button'); assert.ok(simulate(back.circuit, new Set([sw.id])).sol.iElem['LED1'] > 0.01);
console.log('tests bouton poussoir OK');
