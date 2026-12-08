// Transistor NPN : simulation, avertissements, SPICE, plaque d'essai, circuit imprimé et exports KiCad (les deux brochages).
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoPlace, autoWire, compare, deriveFromBoard } from '../src/core/breadboard';
import { LIB, NPNS, pinPos } from '../src/core/library';
import { autoRoute, drc, pads, schNet } from '../src/core/pcb';
import { exportKicadSch } from '../src/export/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { importKicadSch } from '../src/import/kicad';
import { simulate } from '../src/sim';
import { buildNetlist, toSpice } from '../src/sim/netlist';
import { solveTransient } from '../src/sim/solver';

// pièces : [type, nom, valeur, x, y du circuit imprimé]
function make(list: [string, string, string, number, number][], links: string, rot = 0, flip = false): any {
  const parts = list.map(([type, label, value, x, y], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [i * 600, 0] as [number, number], rot: 0 }, ...(type === 'ground' ? {} : { pcb: { at: [x, y] as [number, number], rot, flip } }) } }));
  const wires = links.split(', ').map((l, i) => { const [from, to] = l.split(' ').map(s => { const [lab, pin] = s.split('.'); return { part: parts.find(p => p.label === lab)!.id, pin }; }); return { id: 100 + i, view: 'schematic', points: [from, to].map(e => pinPos(parts[e.part - 1] as any, e.pin)!), from, to }; });
  return { format: 'electronmouvement', version: 1, title: 'npn', nextId: 500, board: { w: 2400, h: 1800 }, parts, wires };
}
// Commande d'une LED : le bouton envoie un petit courant dans la base ; R3 maintient le transistor bloqué au repos.
const lamp = (model = 'BC547', rot = 0, flip = false) => make([['battery', 'V1', '9V', 400, 400], ['button', 'SW1', '', 1100, 400], ['resistor', 'R1', '10k', 1800, 400], ['resistor', 'R2', '470', 400, 1100], ['led', 'LED1', 'Red', 1100, 1100], ['npn', 'Q1', model, 1800, 1100], ['resistor', 'R3', '100k', 1100, 1500], ['ground', 'GND1', '', 0, 0]],
  'V1.+ SW1.1, SW1.2 R1.1, R1.2 Q1.B, Q1.B R3.1, R3.2 GND1.G, V1.+ R2.1, R2.2 LED1.A, LED1.K Q1.C, Q1.E GND1.G, V1.- GND1.G', rot, flip);
const run = (c: any, down: boolean) => simulate(c, new Set(down ? [2] : []));
const at = (c: any, r: ReturnType<typeof run>, label: string, pin: string) => r.pinV[`${c.parts.find((p: any) => p.label === label).id}.${pin}`];

// Bloqué puis saturé
const c = lamp(); const off = run(c, false), on = run(c, true);
assert.ok(off.sol.iElem['LED1'] < 1e-6, 'relâché : éteinte');
assert.ok(on.sol.iElem['LED1'] > 0.013, 'appuyé : allumée'); assert.ok(at(c, on, 'Q1', 'C') < 0.2, 'saturé : Vce faible');
const vbe = at(c, on, 'Q1', 'B'); assert.ok(vbe > 0.6 && vbe < 0.8, `Vbe ${vbe}`);
// Régime linéaire : Ic = 200 × Ib
const lin = make([['battery', 'V1', '9V', 0, 0], ['resistor', 'R1', '1meg', 0, 0], ['resistor', 'R2', '1k', 0, 0], ['npn', 'Q1', 'BC547', 0, 0], ['ground', 'GND1', '', 0, 0]], 'V1.+ R1.1, R1.2 Q1.B, V1.+ R2.1, R2.2 Q1.C, Q1.E GND1.G, V1.- GND1.G');
const l = simulate(lin).sol; assert.ok(Math.abs(l.iElem['Q1'] / l.iBase['Q1'] - 200) < 1, 'gain'); assert.ok(Math.abs(l.iBase['Q1'] - 8.35e-6) < 3e-7, `Ib ${l.iBase['Q1']}`);
// Émetteur suiveur : la sortie reste environ 0,65 V sous la base
const fol = make([['battery', 'V1', '9V', 0, 0], ['resistor', 'Ra', '10k', 0, 0], ['resistor', 'Rb', '10k', 0, 0], ['resistor', 'Re', '1k', 0, 0], ['npn', 'Q1', '2N3904', 0, 0], ['ground', 'GND1', '', 0, 0]], 'V1.+ Ra.1, Ra.2 Q1.B, Q1.B Rb.1, Rb.2 GND1.G, V1.+ Q1.C, Q1.E Re.1, Re.2 GND1.G, V1.- GND1.G');
const f = simulate(fol); const drop = at(fol, f, 'Q1', 'B') - at(fol, f, 'Q1', 'E'); assert.ok(drop > 0.55 && drop < 0.75 && at(fol, f, 'Q1', 'E') > 3.5);
// Montages mal protégés : avertissements
const bad = make([['battery', 'V1', '9V', 0, 0], ['npn', 'Q1', 'BC547', 0, 0], ['ground', 'GND1', '', 0, 0]], 'V1.+ Q1.B, V1.+ Q1.C, Q1.E GND1.G, V1.- GND1.G');
const w = simulate(bad).warnings.join('\n'); assert.match(w, /résistance de base/); assert.match(w, /au collecteur/);
// Transitoire : temporisation RC sur la base
const rc = make([['battery', 'V1', '9V', 0, 0], ['resistor', 'R1', '100k', 0, 0], ['capacitor', 'C1', '10u', 0, 0], ['resistor', 'R3', '100k', 0, 0], ['resistor', 'R2', '1k', 0, 0], ['npn', 'Q1', 'BC547', 0, 0], ['ground', 'GND1', '', 0, 0]], 'V1.+ R1.1, R1.2 C1.1, C1.2 GND1.G, R1.2 R3.1, R3.2 Q1.B, V1.+ R2.1, R2.2 Q1.C, Q1.E GND1.G, V1.- GND1.G');
const nl = buildNetlist(rc); const tr = solveTransient(nl, 3); const vc = tr.v.map(v => v[nl.pinNode.get('6.C')!]);
assert.ok(vc[1] > 8.9 && Math.abs(vc[vc.length - 1] - 0.7) < 0.15, 'le collecteur tombe après la charge');
assert.match(toSpice(c), /QQ1 \d+ \d+ 0 QNPN[\s\S]*\.model QNPN NPN/);

// Plaque d'essai, circuit imprimé et KiCad pour chaque modèle
let k = 0;
for (const model of Object.keys(NPNS)) {
  const bb = autoWire(autoPlace(lamp(model)).circuit); assert.deepEqual(bb.warnings, []); assert.deepEqual(compare(bb.circuit), [], model);
  const wired = deriveFromBoard(bb.circuit); assert.ok(run(wired, false).sol.iElem['LED1'] < 1e-6); assert.ok(run(wired, true).sol.iElem['LED1'] > 0.013, 'plaque ' + model);
  const order = NPNS[model].order;
  for (const rot of [0, 90, 180, 270]) for (const flip of [false, true]) {
    const r = autoRoute(lamp(model, rot, flip)); assert.equal(r.failed, 0, `routage ${model} ${rot} ${flip}`); assert.deepEqual(drc(r.circuit), []);
    assert.deepEqual(pads(r.circuit).filter(p => p.part.label === 'Q1').map(p => p.pin).join(''), order);
    if (process.argv[2]) { writeFileSync(`${process.argv[2]}/q${k}.kicad_sch`, exportKicadSch(r.circuit).text); writeFileSync(`${process.argv[2]}/q${k}.kicad_pcb`, exportKicadPcb(r.circuit)); k++; }
  }
  // même numéro de broche dans le schéma et sur la carte
  const sym = exportKicadSch(lamp(model)).text.split(`(symbol "EM:Q_NPN_${order}"`)[1];
  for (const [i, pin] of [...order].entries()) assert.match(sym, new RegExp(`\\(name "${pin}"[^\\n]*\\(number "${i + 1}"`));
  const back = importKicadSch(exportKicadSch(lamp(model)).text, 'q'); assert.deepEqual(back.warnings, []);
  const q = back.circuit.parts.find(p => p.label === 'Q1')!; assert.equal(q.type, 'npn'); assert.equal(q.props.model, model);
  const sw = back.circuit.parts.find(p => p.label === 'SW1')!; assert.ok(simulate(back.circuit, new Set([sw.id])).sol.iElem['LED1'] > 0.013);
  assert.equal(new Set(['B', 'C', 'E'].map(p => schNet(back.circuit)(`${q.id}.${p}`))).size, 3);
}
console.log('tests transistor NPN OK');
