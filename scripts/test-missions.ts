// Chaque mission : pas réussie au départ, réussissable étape par étape avec les gestes de l'application.
import assert from 'node:assert/strict';
import { autoPlace as bbPlace, autoWire } from '../src/core/breadboard';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { MISSIONS, ledMa, progress } from '../src/core/missions';
import { autoPlace, autoRoute, boardOf, fitBoard } from '../src/core/pcb';

const get = (id: string) => MISSIONS.find(m => m.id === id)!;
for (const m of MISSIONS) {
  assert.equal(progress(m, m.start()), 0, m.id + ' : rien de réussi au départ');
  assert.ok(m.quiz.options[m.quiz.answer], m.id);
}

// 1. de zéro
const led = get('led'); let c: Circuit = led.start(); const at = (n: number) => assert.equal(progress(led, c), n, `LED étape ${n}`);
c = addPart(c, 'battery', 'VCC1', { voltage: '9V' }); at(1);
c = addPart(c, 'resistor', 'R1', { resistance: '1k' }); at(2);
c = addPart(c, 'led', 'LED1', { color: 'Red' }); at(3);
c = addPart(c, 'ground', 'GND1'); at(4);
c = connect(c, 'VCC1.-', 'GND1.G'); at(5);
c = connect(c, 'VCC1.+', 'R1.1'); at(6);
c = connect(c, 'R1.2', 'LED1.A'); at(7);
c = connect(c, 'LED1.K', 'GND1.G'); at(9);
// court-circuit de la résistance : la LED grillerait, l'étape finale refuse
assert.equal(progress(led, connect(c, 'R1.1', 'R1.2')), 8);

// 2. bouton en série
const btn = get('button'); let b = btn.start();
b = addPart(b, 'button', 'SW1'); assert.equal(progress(btn, b), 1);
const r1 = b.parts.find(p => p.label === 'R1')!, vcc = b.parts.find(p => p.label === 'VCC1')!;
b = { ...b, wires: b.wires.filter(w => !(w.from?.part === vcc.id && w.to?.part === r1.id)) };
b = connect(connect(b, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R1.1');
assert.ok(ledMa(b, true) > 3 && ledMa(b, false) < 0.1);
assert.equal(progress(btn, b), 2);

// 3. plaque d'essai
const bb = get('breadboard'); const p = bbPlace(bb.start()).circuit;
assert.equal(progress(bb, p), 1); assert.equal(progress(bb, autoWire(p).circuit), 2);

// 4. carte
const pcb = get('pcb'); let k = fitBoard(autoPlace(pcb.start()));
assert.equal(progress(pcb, k), 1);
k = { ...k, board: { ...boardOf(k), plane: 'B' } }; assert.equal(progress(pcb, k), 2);
assert.equal(progress(pcb, autoRoute(k).circuit), 4);

// le départ d'une mission ne modifie pas l'exemple partagé
const s = btn.start(); s.parts[0].props.voltage = '1V';
assert.equal(btn.start().parts[0].props.voltage, '9V');
console.log('tests missions OK');
