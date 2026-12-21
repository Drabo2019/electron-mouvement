// Chaque mission : pas réussie au départ, réussissable étape par étape avec les gestes de l'application.
import assert from 'node:assert/strict';
import { autoPlace as bbPlace, autoWire } from '../src/core/breadboard';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { MISSIONS, ledMa, progress } from '../src/core/missions';
import { autoPlace, autoRoute, boardOf, fitBoard } from '../src/core/pcb';
import { simulate } from '../src/sim';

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

// 5. transistor interrupteur
const q = get('npn'); let n = q.start(); const step = (m: typeof q, x: Circuit, k: number) => assert.equal(progress(m, x), k, `${m.id} étape ${k}`);
const unwire = (x: Circuit, a: string, b: string) => { const id = (l: string) => x.parts.find(p => p.label === l)!.id; return { ...x, wires: x.wires.filter(w => !(w.from?.part === id(a) && w.to?.part === id(b))) }; };
n = addPart(n, 'npn', 'Q1'); step(q, n, 1);
n = connect(connect(unwire(n, 'LED1', 'GND1'), 'LED1.K', 'Q1.C'), 'Q1.E', 'GND1.G'); step(q, n, 2);
n = addPart(n, 'button', 'SW1'); step(q, n, 3);
n = addPart(n, 'resistor', 'R2', { resistance: '10k' }); step(q, n, 4);
step(q, connect(connect(n, 'VCC1.+', 'SW1.1'), 'SW1.2', 'Q1.B'), 4); // sans résistance de base : refusé
n = connect(connect(connect(n, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R2.1'), 'R2.2', 'Q1.B'); step(q, n, 5);
n = connect(connect(addPart(n, 'resistor', 'R3', { resistance: '100k' }), 'Q1.B', 'R3.1'), 'R3.2', 'GND1.G'); step(q, n, 6);

// 6. relais
const rel = get('relay'); let r = rel.start();
r = addPart(r, 'relay', 'K1', { coil: '5V' }); step(rel, r, 0);
r.parts.find(p => p.label === 'K1')!.props.coil = '9V'; step(rel, { ...r }, 1);
r = connect(connect(r, 'K1.A1', 'VCC1.+'), 'K1.A2', 'Q1.C'); step(rel, r, 2);
r = addPart(r, 'diode', 'D1');
step(rel, connect(connect(r, 'D1.A', 'VCC1.+'), 'D1.K', 'Q1.C'), 2); // diode à l'envers : refusée
r = connect(connect(r, 'D1.K', 'VCC1.+'), 'D1.A', 'Q1.C'); step(rel, r, 3);
r = addPart(addPart(r, 'resistor', 'R3', { resistance: '1k' }), 'led', 'LED1', { color: 'Green' });
r = connect(connect(connect(connect(r, 'K1.COM', 'VCC1.+'), 'K1.NO', 'R3.1'), 'R3.2', 'LED1.A'), 'LED1.K', 'GND1.G'); step(rel, r, 4);

// 7. clignotant
const t = get('ne555'); let u = t.start();
u = connect(u, 'U1.2', 'U1.6'); step(t, u, 1);
u = connect(connect(addPart(u, 'resistor', 'R2', { resistance: '10k' }), 'R2.1', 'VCC1.+'), 'R2.2', 'U1.7'); step(t, u, 2);
u = connect(connect(addPart(u, 'resistor', 'R3', { resistance: '47k' }), 'R3.1', 'U1.7'), 'R3.2', 'U1.6'); step(t, u, 3);
const cap = (value: string) => connect(connect(addPart(u, 'capacitor', 'C2', { capacitance: value }), 'C2.1', 'U1.6'), 'C2.2', 'GND1.G');
step(t, cap('1000u'), 4); // trop lent : pas de clignotement visible
step(t, cap('100n'), 4); // trop rapide pour l'œil
step(t, cap('10u'), 5);

// 12. AOP inverseur : deux résistances aux bonnes valeurs, l'entrée + à la masse, puis la sortie à −4,7 V
const inv = get('aopinv'); let v = inv.start();
v = addPart(v, 'resistor', 'R1', { resistance: '10k' }); step(inv, v, 1);
step(inv, connect(connect(v, 'V3.+', 'R1.1'), 'R1.2', 'U1.2'), 2);
step(inv, connect(connect(addPart(v, 'resistor', 'R9', { resistance: '22k' }), 'V3.+', 'R9.1'), 'R9.2', 'U1.2'), 1); // mauvaise valeur : refusée
v = connect(connect(v, 'V3.+', 'R1.1'), 'R1.2', 'U1.2'); step(inv, v, 2);
v = connect(connect(addPart(v, 'resistor', 'R2', { resistance: '47k' }), 'U1.3', 'R2.1'), 'R2.2', 'U1.2'); step(inv, v, 3);
v = connect(v, 'U1.1', 'GND1.G'); step(inv, v, 5);
const vo = (x: Circuit) => simulate(x).pinV[`${x.parts.find(p => p.label === 'U1')!.id}.3`];
assert.ok(Math.abs(vo(v) + 4.7) < 0.3, `sortie ${vo(v)}`);
assert.equal(progress(inv, v), 5); // gain 4,7 obtenu : toutes les étapes sont faites, la dernière aussi
step(inv, { ...v, parts: v.parts.map(p => p.label === 'R2' ? { ...p, props: { ...p.props, resistance: '100k' } } : p) }, 2); // R2 changée : plus la bonne valeur

// 13. AOP comparateur : câbler le seuil, la LED bascule avec le potentiomètre
const cmp = get('aopcmp'); let o = cmp.start();
o = connect(o, 'V3.+', 'U1.2'); step(cmp, o, 1);
o = connect(o, 'P1.2', 'U1.1'); step(cmp, o, 2);
o = connect(o, 'U1.3', 'R1.1'); step(cmp, o, 4);
step(cmp, { ...o, parts: o.parts.map(p => p.label === 'V3' ? { ...p, props: { ...p.props, voltage: '10V' } } : p) }, 3); // seuil à 10 V : à 30 % (8,4 V) la LED reste éteinte

// 14. MOSFET : pièce du catalogue, LED pilotée par la grille, résistance de rappel
import { readFileSync } from 'node:fs';
import { makePart, type CatPart } from '../src/core/catalog';
const mosCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'IRLZ44N')!;
const mosM = get('mosfet'); let mo = mosM.start(); step(mosM, mo, 0);
mo = makePart(mo, mosCat, [600, 400]); step(mosM, mo, 1); const ql = mo.parts.find(p => p.props.sym === 'nmos')!.label; // broches : 1 = G, 2 = D, 3 = S
mo = unwire(mo, 'LED1', 'GND1'); // supprime LED.K → masse (le fil de la pile reste)
mo = connect(connect(mo, 'LED1.K', ql + '.2'), ql + '.3', 'GND1.G'); step(mosM, mo, 2);
mo = addPart(mo, 'button', 'SW1'); step(mosM, mo, 3);
mo = connect(connect(mo, 'VCC1.+', 'SW1.1'), 'SW1.2', ql + '.1'); step(mosM, mo, 4);
mo = connect(connect(addPart(mo, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', ql + '.1'), 'R9.2', 'GND1.G'); step(mosM, mo, 5);
assert.ok(ledMa(mo, true) > 3 && ledMa(mo, false) < 0.1, 'LED commandée par la grille');

// le départ d'une mission ne modifie pas l'exemple partagé
const s = btn.start(); s.parts[0].props.voltage = '1V';
assert.equal(btn.start().parts[0].props.voltage, '9V');
console.log('tests missions OK');
