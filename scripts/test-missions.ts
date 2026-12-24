// Chaque mission : pas réussie au départ, réussissable étape par étape avec les gestes de l'application.
import assert from 'node:assert/strict';
import { autoPlace as bbPlace, autoWire, holeXY, partPins } from '../src/core/breadboard';
import { sync } from '../src/core/sync';
import { compare } from '../src/core/breadboard';
import { nextWire, target } from '../src/core/guide';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { MISSIONS, ledMa, progress } from '../src/core/missions';
import { autoPlace, autoRoute, boardOf, fitBoard } from '../src/core/pcb';
import { live, simulate } from '../src/sim';

const get = (id: string) => MISSIONS.find(m => m.id === id)!;
for (const m of MISSIONS) {
  assert.equal(progress(m, m.start()), 0, m.id + ' : rien de réussi au départ');
  assert.ok(m.quiz.options[m.quiz.answer], m.id);
}

// 1. de zéro
const led = get('led'); let c: Circuit = led.start(); const at = (n: number) => assert.equal(progress(led, c), n, `LED étape ${n}`);
c = connect(c, 'VCC1.-', 'GND1.G'); at(1);
c = connect(c, 'VCC1.+', 'R1.1'); at(2);
c = connect(c, 'R1.2', 'LED1.A'); at(3);
c = connect(c, 'LED1.K', 'GND1.G'); at(5);
// court-circuit de la résistance : la LED grillerait, l'étape finale refuse
assert.equal(progress(led, connect(c, 'R1.1', 'R1.2')), 4);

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

// 15. Thyristor : LED en série avec le thyristor, gâchette commandée par bouton + résistance
const thM = get('thyristor'); let th = thM.start(); step(thM, th, 0);
const thCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'BT169')!;
th = makePart(th, thCat, [600, 400]); step(thM, th, 1); const qt = th.parts.find(p => p.props.sym === 'scr')!.label; // broches : 1 = K, 2 = G, 3 = A
th = unwire(th, 'LED1', 'GND1');
th = connect(connect(th, 'LED1.K', qt + '.3'), qt + '.1', 'GND1.G'); step(thM, th, 2);
th = addPart(addPart(th, 'button', 'SW1'), 'resistor', 'R9', { resistance: '1k' }); step(thM, th, 3);
th = connect(connect(connect(th, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R9.1'), 'R9.2', qt + '.2'); step(thM, th, 4);
assert.ok(ledMa(th, true) > 3 && ledMa(th, false) < 0.1, 'LED commandée par la gâchette');

// 16. Triac : LED en série avec MT2-MT1, gâchette commandée par bouton + résistance
const trM = get('triac'); let tr = trM.start(); step(trM, tr, 0);
const trCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'BT136')!;
tr = makePart(tr, trCat, [600, 400]); step(trM, tr, 1); const qr = tr.parts.find(p => p.props.sym === 'triac')!.label; // broches : 1 = MT1, 2 = MT2, 3 = G
tr = unwire(tr, 'LED1', 'GND1');
tr = connect(connect(tr, 'LED1.K', qr + '.2'), qr + '.1', 'GND1.G'); step(trM, tr, 2);
tr = addPart(addPart(tr, 'button', 'SW1'), 'resistor', 'R9', { resistance: '1k' }); step(trM, tr, 3);
tr = connect(connect(connect(tr, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R9.1'), 'R9.2', qr + '.3'); step(trM, tr, 4);
assert.ok(ledMa(tr, true) > 3 && ledMa(tr, false) < 0.1, 'LED commandée par le triac');

// 17. Diac : bloque sous 9 V, conduit à 48 V (seuil de claquage ~32 V)
const diM = get('diac'); let di = diM.start(); step(diM, di, 0);
const diCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'DIAC')!;
di = makePart(di, diCat, [600, 400]); step(diM, di, 1); const qd = di.parts.find(p => p.props.sym === 'diac')!.label; // broches : 1 = MT1, 2 = MT2
di = unwire(di, 'LED1', 'GND1');
di = connect(connect(di, 'LED1.K', qd + '.1'), qd + '.2', 'GND1.G'); step(diM, di, 2);
di = { ...di, parts: di.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage: '48V' } } : p.label === 'R1' ? { ...p, props: { ...p.props, resistance: '2.2k' } } : p) }; step(diM, di, 3);

// 18. IGBT : comme le MOSFET, LED sur le collecteur, grille commandée par bouton + résistance de rappel
const igM = get('igbt'); let ig = igM.start(); step(igM, ig, 0);
const igCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'IGBT')!;
ig = makePart(ig, igCat, [600, 400]); step(igM, ig, 1); const qi = ig.parts.find(p => p.props.sym === 'igbt')!.label; // broches : 1 = G, 2 = C, 3 = E
ig = unwire(ig, 'LED1', 'GND1');
ig = connect(connect(ig, 'LED1.K', qi + '.2'), qi + '.3', 'GND1.G'); step(igM, ig, 2);
ig = addPart(ig, 'button', 'SW1'); step(igM, ig, 3);
ig = connect(connect(ig, 'VCC1.+', 'SW1.1'), 'SW1.2', qi + '.1'); step(igM, ig, 4);
ig = connect(connect(addPart(ig, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', qi + '.1'), 'R9.2', 'GND1.G'); step(igM, ig, 5);
assert.ok(ledMa(ig, true) > 3 && ledMa(ig, false) < 0.1, 'LED commandée par la grille de l\'IGBT');

// 19. JFET : conduit à grille nulle, se bloque par autopolarisation (résistance de source)
const jfM = get('jfet'); let jf = jfM.start(); step(jfM, jf, 0);
const jfCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'J201')!;
jf = makePart(jf, jfCat, [600, 400]); step(jfM, jf, 1); const qj = jf.parts.find(p => p.props.sym === 'njf')!.label; // broches : 1 = D, 2 = S, 3 = G
jf = unwire(jf, 'LED1', 'GND1');
jf = connect(connect(jf, 'LED1.K', qj + '.1'), qj + '.3', 'GND1.G'); step(jfM, jf, 2);
jf = connect(jf, qj + '.2', 'GND1.G'); step(jfM, jf, 3); assert.ok(ledMa(jf, false) > 3, 'JFET passant à grille nulle');
jf = { ...jf, wires: jf.wires.filter(w => !((w.from?.part === jf.parts.find(p => p.label === qj)!.id && w.from.pin === '2') || (w.to?.part === jf.parts.find(p => p.label === qj)!.id && w.to.pin === '2'))) };
jf = connect(connect(addPart(jf, 'resistor', 'R9', { resistance: '22k' }), 'R9.1', qj + '.2'), 'R9.2', 'GND1.G'); step(jfM, jf, 4);

// 20. MOSFET canal P : côté positif, grille tirée à la masse par le bouton, rappel vers le +
const pmM = get('pmos'); let pm = pmM.start(); step(pmM, pm, 0);
const pmCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'IRF9540N')!;
pm = makePart(pm, pmCat, [600, 400]); step(pmM, pm, 1); const qp = pm.parts.find(p => p.props.sym === 'pmos')!.label; // broches : 1 = G, 2 = D, 3 = S
pm = unwire(pm, 'VCC1', 'R1');
pm = connect(connect(pm, 'VCC1.+', qp + '.3'), qp + '.2', 'R1.1'); step(pmM, pm, 2);
pm = addPart(pm, 'button', 'SW1'); step(pmM, pm, 3);
pm = connect(connect(pm, qp + '.1', 'SW1.1'), 'SW1.2', 'GND1.G'); step(pmM, pm, 4);
pm = connect(connect(addPart(pm, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', qp + '.1'), 'R9.2', 'VCC1.+'); step(pmM, pm, 5);
assert.ok(ledMa(pm, true) > 3 && ledMa(pm, false) < 0.1, 'LED commandée par le MOSFET canal P');

// AO3401 (version CMS) : mêmes broches G, D, S, la mission l'accepte aussi
const aoCat = (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === 'AO3401')!;
let ao = makePart(pmM.start(), aoCat, [600, 400]); step(pmM, ao, 1); const qa = ao.parts.find(p => p.props.sym === 'pmos')!.label;
ao = unwire(ao, 'VCC1', 'R1'); ao = connect(connect(ao, 'VCC1.+', qa + '.3'), qa + '.2', 'R1.1'); step(pmM, ao, 2);
ao = addPart(ao, 'button', 'SW1'); ao = connect(connect(ao, qa + '.1', 'SW1.1'), 'SW1.2', 'GND1.G'); ao = connect(connect(addPart(ao, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', qa + '.1'), 'R9.2', 'VCC1.+'); step(pmM, ao, 5);

// 21. Transistor PNP : côté positif, base tirée à la masse par bouton + résistance, rappel vers le +
const pnM = get('pnp'); let pn = pnM.start(); step(pnM, pn, 0);
const pnCat = (JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts as CatPart[]).find(p => p.id === '2N3906') ?? (JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts as CatPart[]).find(p => p.id === '2N3906')!;
pn = makePart(pn, pnCat, [600, 400]); step(pnM, pn, 1); const qn = pn.parts.find(p => p.props.sym === 'pnp')!.label; // broches : 1 = B, 2 = C, 3 = E
pn = unwire(pn, 'VCC1', 'R1');
pn = connect(connect(pn, 'VCC1.+', qn + '.3'), qn + '.2', 'R1.1'); step(pnM, pn, 2);
pn = addPart(addPart(pn, 'button', 'SW1'), 'resistor', 'R8', { resistance: '10k' }); step(pnM, pn, 3);
pn = connect(connect(connect(pn, qn + '.1', 'R8.1'), 'R8.2', 'SW1.1'), 'SW1.2', 'GND1.G'); step(pnM, pn, 4);
pn = connect(connect(addPart(pn, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', qn + '.1'), 'R9.2', 'VCC1.+'); step(pnM, pn, 5);
assert.ok(ledMa(pn, true) > 3 && ledMa(pn, false) < 0.1, 'LED commandée par le PNP');

// les autres PNP du catalogue passent aussi toutes les étapes
for (const id of ['BC557', 'TIP32C', 'TIP127']) {
  const cp = ([...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts] as CatPart[]).find(p => p.id === id)!; let x = makePart(pnM.start(), cp, [600, 400]); step(pnM, x, 1); const qx = x.parts.find(p => p.props.sym === 'pnp')!.label;
  x = unwire(x, 'VCC1', 'R1'); x = connect(connect(x, 'VCC1.+', qx + '.3'), qx + '.2', 'R1.1'); step(pnM, x, 2);
  x = addPart(addPart(x, 'button', 'SW1'), 'resistor', 'R8', { resistance: '10k' }); x = connect(connect(connect(x, qx + '.1', 'R8.1'), 'R8.2', 'SW1.1'), 'SW1.2', 'GND1.G');
  x = connect(connect(addPart(x, 'resistor', 'R9', { resistance: '100k' }), 'R9.1', qx + '.1'), 'R9.2', 'VCC1.+'); step(pnM, x, 5);
}

// 22. Inductance : en série la LED reste allumée, en parallèle elle est court-circuitée
const inM = get('inductor'); let id = inM.start(); step(inM, id, 0);
const inCat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts].find((p: CatPart) => p.id === 'INDUCTOR') as CatPart;
id = makePart(id, inCat, [600, 400]); step(inM, id, 1); const ql2 = id.parts.find(p => p.props.sym === 'ind')!.label;
id = unwire(id, 'R1', 'LED1');
id = connect(connect(id, 'R1.2', ql2 + '.1'), ql2 + '.2', 'LED1.A'); step(inM, id, 2); assert.ok(ledMa(id, false) > 3, 'LED allumée avec l\'inductance en série');
// en parallèle : on retire l'inductance de la série et on la met sur les deux broches de la LED
const idQ = connect(connect(connect(unwire(unwire(id, 'R1', ql2), ql2, 'LED1'), 'R1.2', 'LED1.A'), ql2 + '.1', 'LED1.A'), ql2 + '.2', 'LED1.K');
step(inM, idQ, 3); assert.ok(ledMa(idQ, false) < 0.1, 'LED court-circuitée par l\'inductance');

// 23. Zener : montée en inverse en série avec la LED, seuil de 5,1 V + LED
const zeM = get('zener'); let ze = zeM.start(); step(zeM, ze, 0);
const zeCat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts].find((p: CatPart) => p.id === 'ZENER') as CatPart;
ze = makePart(ze, zeCat, [600, 400]); step(zeM, ze, 1); const qz = ze.parts.find(p => p.props.sym === 'zen')!.label; // broches : 1 = A, 2 = K
ze = unwire(ze, 'LED1', 'GND1');
ze = connect(connect(ze, 'LED1.K', qz + '.2'), qz + '.1', 'GND1.G'); step(zeM, ze, 2); assert.ok(ledMa(ze, false) > 1, 'LED allumée à 9 V avec la Zener');
ze = { ...ze, parts: ze.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage: '6V' } } : p) }; step(zeM, ze, 3);
// la Zener montée dans l'autre sens ne bloque rien : la LED reste allumée à 6 V, l'étape finale refuse
const zeRev = connect(connect(unwire(unwire(ze, 'LED1', qz), qz, 'GND1'), 'LED1.K', qz + '.1'), qz + '.2', 'GND1.G'); assert.ok(ledMa(zeRev, false) > 1, 'Zener à l\'endroit : simple diode'); assert.notEqual(progress(zeM, zeRev), 3);

// 24. Schottky : en série sur le fil positif, la LED garde plus de courant sous 3 V qu'avec une diode ordinaire
const shM = get('schottky'); let sh = shM.start(); step(shM, sh, 0);
const allCat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts] as CatPart[];
const shCat = allCat.find(p => p.id === '1N5819')!;
sh = makePart(sh, shCat, [600, 400]); step(shM, sh, 1); const qs = sh.parts.find(p => p.props.sym === 'sch')!.label; // broches : 1 = A, 2 = K
sh = unwire(sh, 'VCC1', 'R1');
sh = connect(connect(sh, 'VCC1.+', qs + '.1'), qs + '.2', 'R1.1'); step(shM, sh, 2);
const low = (c: Circuit): Circuit => ({ ...c, parts: c.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage: '3V' } } : p.label === 'R1' ? { ...p, props: { ...p.props, resistance: '100' } } : p) });
sh = low(sh); step(shM, sh, 3);
// une diode ordinaire à la place ne donne pas assez de courant : l'étape finale refuse
const siBase = unwire(unwire(sh, 'VCC1', qs), qs, 'R1'); const siD = makePart({ ...siBase, parts: siBase.parts.filter(p => p.label !== qs) }, allCat.find(p => p.id === '1N4148')!, [600, 400]);
const qd2 = siD.parts.find(p => p.props.sym === 'dio')!.label; const si = connect(connect(siD, 'VCC1.+', qd2 + '.1'), qd2 + '.2', 'R1.1');
assert.ok(ledMa(si, false) < 6 && ledMa(si, false) > 3, 'diode ordinaire : LED allumée mais plus faible'); assert.notEqual(progress(shM, si), 3);

// BAT54 (petit signal), SS34, 1N5822 et SB560 : mêmes broches, passent aussi toutes les étapes
for (const id of ['BAT54', 'SS34', '1N5822', 'SB560']) { const bat = allCat.find(p => p.id === id)!; let x = makePart(shM.start(), bat, [600, 400]); step(shM, x, 1); const qb = x.parts.find(p => p.props.sym === 'sch')!.label;
  x = unwire(x, 'VCC1', 'R1'); x = connect(connect(x, 'VCC1.+', qb + '.1'), qb + '.2', 'R1.1'); step(shM, x, 2); step(shM, low(x), 3); }

// 25. TVS : résistance série + TVS en inverse ; à 24 V la LED reste dans sa plage, sans TVS elle serait en surintensité
const tvM = get('tvs'); let tv = tvM.start(); step(tvM, tv, 0);
const tvCat = allCat.find(p => p.id === 'TVS-UNI')!;
tv = makePart(tv, tvCat, [600, 400]); step(tvM, tv, 1); const qv = tv.parts.find(p => p.props.sym === 'tvs')!.label; // broches : 1 = A, 2 = K
tv = unwire(tv, 'VCC1', 'R1');
tv = connect(connect(addPart(tv, 'resistor', 'R9', { resistance: '100' }), 'VCC1.+', 'R9.1'), 'R9.2', 'R1.1'); step(tvM, tv, 2);
tv = connect(connect(tv, qv + '.2', 'R1.1'), qv + '.1', 'GND1.G'); step(tvM, tv, 3);
const surge = (c: Circuit): Circuit => ({ ...c, parts: c.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage: '24V' } } : p) });
tv = surge(tv); step(tvM, tv, 4);
// sans la TVS, la surtension grille la LED : l'étape finale refuse
const noTvs = surge({ ...tv, parts: tv.parts.filter(p => p.label !== qv), wires: tv.wires.filter(w => ![w.from?.part, w.to?.part].includes(tv.parts.find(p => p.label === qv)!.id)) }); assert.ok(ledMa(noTvs, false) > 25); assert.notEqual(progress(tvM, noTvs), 4);

// 26. Diode : à l'envers elle coupe la LED, retournée elle la rallume (1N4148 et 1N4007)
for (const id of ['1N4148', '1N4007']) {
  const dM = get('diode'); let d = dM.start(); step(dM, d, 0);
  const cp = allCat.find(p => p.id === id)!; d = makePart(d, cp, [600, 400]); step(dM, d, 1); const qd = d.parts.find(p => p.props.sym === 'dio')!.label; // broches : 1 = A, 2 = K
  const base = unwire(d, 'R1', 'LED1');
  const rev = connect(connect(base, 'R1.2', qd + '.2'), qd + '.1', 'LED1.A'); step(dM, rev, 2); assert.ok(ledMa(rev, false) < 0.1, 'diode à l\'envers : LED éteinte');
  const fwd = connect(connect(base, 'R1.2', qd + '.1'), qd + '.2', 'LED1.A'); step(dM, fwd, 3); assert.ok(ledMa(fwd, false) > 3, 'diode passante : LED allumée');
}

// 27. Condensateur : bouton, puis condensateur du bouton vers la masse ; 1000 µF retarde l'extinction, 100 µF non
const caM = get('capacitor'); let ca = caM.start(); step(caM, ca, 0);
const caCat = allCat.find(p => p.id === 'CAP-ELEC')!;
ca = makePart(ca, caCat, [600, 400]); step(caM, ca, 1); const qc = ca.parts.find(p => p.props.sym === 'capp')!.label; // broches : 1 = +, 2 = −
ca = addPart(unwire(ca, 'VCC1', 'R1'), 'button', 'SW1'); ca = connect(connect(ca, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R1.1'); step(caM, ca, 2);
const caBad = connect(connect(ca, 'R1.1', qc + '.2'), qc + '.1', 'GND1.G'); assert.equal(progress(caM, caBad), 2, 'condensateur à l\'envers refusé');
ca = connect(connect(ca, 'R1.1', qc + '.1'), qc + '.2', 'GND1.G'); step(caM, ca, 3); // 100 µF par défaut : trop court
ca = { ...ca, parts: ca.parts.map(p => p.label === qc ? { ...p, props: { ...p.props, value: '1000µF' } } : p) }; step(caM, ca, 4);

// 28. Photorésistance : en série avec la LED, éteinte à 10 kΩ, allumée à 1 kΩ (lumière), éteinte à 1 MΩ (nuit)
const ldM = get('ldr'); let ld = ldM.start(); step(ldM, ld, 0);
const ldCat = allCat.find(p => p.id === 'LDR')!;
ld = makePart(ld, ldCat, [600, 400]); step(ldM, ld, 1); const qLdr = ld.parts.find(p => p.props.sym === 'ldr')!.label;
ld = unwire(ld, 'R1', 'LED1'); ld = connect(connect(ld, 'R1.2', qLdr + '.1'), qLdr + '.2', 'LED1.A'); step(ldM, ld, 2); assert.ok(ledMa(ld, false) < 3, 'LDR à 10 kΩ : LED éteinte');
const setLdr = (c: Circuit, v: string): Circuit => ({ ...c, parts: c.parts.map(p => p.label === qLdr ? { ...p, props: { ...p.props, value: v } } : p) });
ld = setLdr(ld, '1k'); step(ldM, ld, 3); ld = setLdr(ld, '1M'); step(ldM, ld, 4);

// 29. Fusible : en série sur le fil positif, calibre choisi près du courant normal (FUSE et PTC-RESETTABLE)
for (const id of ['FUSE', 'PTC-RESETTABLE']) {
  const fM = get('fuse'); let f = fM.start(); step(fM, f, 0);
  f = makePart(f, allCat.find(p => p.id === id)!, [600, 400]); step(fM, f, 1); const qf = f.parts.find(p => p.props.sym === 'fuse')!.label;
  f = unwire(f, 'VCC1', 'R1'); f = connect(connect(f, 'VCC1.+', qf + '.1'), qf + '.2', 'R1.1'); step(fM, f, 2); assert.ok(ledMa(f, false) > 3, 'LED allumée avec le fusible');
  const rate = (v: string): Circuit => ({ ...f, parts: f.parts.map(p => p.label === qf ? { ...p, props: { ...p.props, value: v } } : p) });
  step(fM, rate('1A'), 2); step(fM, rate('100mA'), 3); step(fM, rate('20mA'), 2);
}

// 30. Thermistance CTN : en série avec la LED, éteinte à 10 kΩ, allumée à 1 kΩ (chaud), éteinte à 100 kΩ (froid)
const ntM = get('ntc'); let nt = ntM.start(); step(ntM, nt, 0);
nt = makePart(nt, allCat.find(p => p.id === 'NTC')!, [600, 400]); step(ntM, nt, 1); const qNtc = nt.parts.find(p => p.props.sym === 'ntc')!.label;
nt = unwire(nt, 'R1', 'LED1'); nt = connect(connect(nt, 'R1.2', qNtc + '.1'), qNtc + '.2', 'LED1.A'); step(ntM, nt, 2); assert.ok(ledMa(nt, false) < 3, 'CTN à 10 kΩ : LED éteinte');
const setNtc = (c: Circuit, v: string): Circuit => ({ ...c, parts: c.parts.map(p => p.label === qNtc ? { ...p, props: { ...p.props, value: v } } : p) });
nt = setNtc(nt, '1k'); step(ntM, nt, 3); nt = setNtc(nt, '100k'); step(ntM, nt, 4);

// 31. Thermistance CTP : en série avec la LED, allumée à 100 Ω, éteinte à 10 kΩ (surchauffe)
const ptM = get('ptc'); let pt = ptM.start(); step(ptM, pt, 0);
pt = makePart(pt, allCat.find(p => p.id === 'PTC')!, [600, 400]); step(ptM, pt, 1); const qPtc = pt.parts.find(p => p.props.sym === 'ptc')!.label;
pt = unwire(pt, 'R1', 'LED1'); pt = connect(connect(pt, 'R1.2', qPtc + '.1'), qPtc + '.2', 'LED1.A'); step(ptM, pt, 2); assert.ok(ledMa(pt, false) > 3, 'CTP à 100 Ω : LED allumée');
pt = { ...pt, parts: pt.parts.map(p => p.label === qPtc ? { ...p, props: { ...p.props, value: '10k' } } : p) }; step(ptM, pt, 3);

// 32. Varistance : résistance série + varistance réglée à 12 V ; à 24 V la LED reste dans sa plage, à 275 V non
const mvM = get('mov'); let mv = mvM.start(); step(mvM, mv, 0);
mv = makePart(mv, allCat.find(p => p.id === 'VARISTOR')!, [600, 400]); step(mvM, mv, 1); const qMov = mv.parts.find(p => p.props.sym === 'mov')!.label;
mv = unwire(mv, 'VCC1', 'R1');
mv = connect(connect(addPart(mv, 'resistor', 'R9', { resistance: '100' }), 'VCC1.+', 'R9.1'), 'R9.2', 'R1.1'); step(mvM, mv, 2);
mv = connect(connect(mv, qMov + '.1', 'R1.1'), qMov + '.2', 'GND1.G'); step(mvM, mv, 3);
const setMov = (c: Circuit, v: string): Circuit => ({ ...c, parts: c.parts.map(p => p.label === qMov ? { ...p, props: { ...p.props, value: v } } : p) });
assert.ok(ledMa(surge(mv), false) > 25, 'varistance 275 V : la surtension passe');
mv = setMov(mv, '12V'); step(mvM, mv, 4); mv = surge(mv); step(mvM, mv, 5);

// 33. Potentiomètre en rhéostat : en série avec la LED, vive à 0 %, à peine allumée à 100 %
const poM = get('pot'); let po = poM.start(); step(poM, po, 0);
po = addPart(po, 'potentiometer', 'P1', { resistance: '10k' }); step(poM, po, 1);
po = unwire(po, 'R1', 'LED1'); po = connect(connect(po, 'R1.2', 'P1.1'), 'P1.2', 'LED1.A'); step(poM, po, 2);
const setPot = (c: Circuit, pos: string): Circuit => ({ ...c, parts: c.parts.map(p => p.label === 'P1' ? { ...p, props: { ...p.props, pos } } : p) });
po = setPot(po, '0'); step(poM, po, 3); po = setPot(po, '100'); step(poM, po, 4);

// 34. Buzzer actif : sonne en direct sur la pile, puis seulement bouton enfoncé ; muet inversé
const bzM = get('buzzer'); let bz = bzM.start(); step(bzM, bz, 0);
bz = makePart(bz, allCat.find(p => p.id === 'BUZZER-ACTIVE')!, [600, 700]); step(bzM, bz, 1); const qBz = bz.parts.find(p => p.props.pn === 'BUZZER-ACTIVE')!.label;
step(bzM, connect(connect(bz, 'VCC1.+', qBz + '.2'), qBz + '.1', 'GND1.G'), 1); // inversé : muet
step(bzM, connect(connect(bz, 'VCC1.+', qBz + '.1'), qBz + '.2', 'GND1.G'), 2);
bz = connect(connect(connect(addPart(bz, 'button', 'SW9'), 'VCC1.+', 'SW9.1'), 'SW9.2', qBz + '.1'), qBz + '.2', 'GND1.G'); step(bzM, bz, 3);

// 35. Ding-dong : une note ne suffit pas, il faut l'aiguë puis la grave
const meM = get('melody'); let me = meM.start(); step(meM, me, 0);
me = addPart(addPart(me, 'button', 'SW1'), 'buzzer', 'BZ1');
me = connect(connect(connect(connect(me, 'UNO1.D2', 'SW1.1'), 'SW1.2', 'UNO1.GND'), 'UNO1.D8', 'BZ1.+'), 'BZ1.-', 'UNO1.GND2'); step(meM, me, 1);
const prog = (body: string): Circuit => ({ ...me, parts: me.parts.map(p => p.type === 'uno' ? { ...p, props: { ...p.props, code: `void setup() { pinMode(2, INPUT_PULLUP); }\nvoid loop() { if (digitalRead(2) == LOW) { ${body} } else { noTone(8); } }` } } : p) });
step(meM, prog('tone(8, 660);'), 2);
step(meM, prog('tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);'), 3);

// 36. Découverte du relais : bobine par bouton, contact NO puis NC
const rdM = get('relaydir'); let rl9 = rdM.start(); step(rdM, rl9, 0);
rl9 = addPart(rl9, 'relay', 'K1', { coil: '9V' }); step(rdM, rl9, 1);
rl9 = connect(connect(connect(addPart(rl9, 'button', 'SW1'), 'VCC1.+', 'SW1.1'), 'SW1.2', 'K1.A1'), 'K1.A2', 'GND1.G'); step(rdM, rl9, 2);
rl9 = connect(connect(unwire(rl9, 'VCC1', 'R1'), 'VCC1.+', 'K1.COM'), 'K1.NO', 'R1.1'); step(rdM, rl9, 3);
rl9 = addPart(addPart(rl9, 'resistor', 'R9', { resistance: '470' }), 'led', 'LED9', { color: 'Green' });
rl9 = connect(connect(connect(rl9, 'K1.NC', 'R9.1'), 'R9.2', 'LED9.A'), 'LED9.K', 'GND1.G'); step(rdM, rl9, 4);

// 37. Auto-maintien : marche, maintien par le contact, arrêt NF
const laM = get('latch'); let la = laM.start(); step(laM, la, 0);
la = addPart(la, 'relay', 'K1', { coil: '9V' }); step(laM, la, 1);
la = connect(connect(unwire(la, 'VCC1', 'R1'), 'K1.A2', 'GND1.G'), 'K1.A1', 'R1.1'); step(laM, la, 2);
la = addPart(la, 'button', 'SW1'); step(laM, connect(connect(la, 'VCC1.+', 'SW1.1'), 'SW1.2', 'K1.A1'), 3);
step(laM, connect(connect(connect(connect(la, 'VCC1.+', 'SW1.1'), 'SW1.2', 'K1.A1'), 'VCC1.+', 'K1.COM'), 'K1.NO', 'K1.A1'), 4);
la = addPart(la, 'button', 'SW2', { contact: 'NC' });
la = connect(connect(connect(connect(connect(la, 'VCC1.+', 'SW2.1'), 'SW2.2', 'SW1.1'), 'SW1.2', 'K1.A1'), 'SW2.2', 'K1.COM'), 'K1.NO', 'K1.A1'); step(laM, la, 5);

// 33. Transformateur : rien en continu, la LED s'allume en alternatif, moins fort en 2:1
const xfM = get('xfmr'); let xf = xfM.start(); step(xfM, xf, 0);
xf = makePart(xf, allCat.find(p => p.id === 'TRANSFORMER')!, [600, 400]); step(xfM, xf, 1); const qX = xf.parts.find(p => p.props.sym === 'xfmr')!.label;
xf = connect(connect(unwire(xf, 'VCC1', 'R1'), 'VCC1.+', qX + '.1'), qX + '.2', 'GND1.G');
xf = connect(connect(xf, qX + '.3', 'R1.1'), qX + '.4', 'GND1.G'); step(xfM, xf, 2);
xf = { ...xf, parts: xf.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage: '9V~' } } : p) }; step(xfM, xf, 3);
const ma1 = ledMa(xf, false);
xf = { ...xf, parts: xf.parts.map(p => p.label === qX ? { ...p, props: { ...p.props, value: '2:1' } } : p) }; step(xfM, xf, 4);
assert.ok(ma1 > 12 && ma1 < 16 && ledMa(xf, false) > 3 && ledMa(xf, false) < 7, `transformateur ${ma1} puis ${ledMa(xf, false)} mA`);

// 34. Quartz : bloque le continu et le 1 kHz, laisse passer sa fréquence
const qzM = get('quartz'); let xt = qzM.start(); step(qzM, xt, 0);
xt = makePart(xt, allCat.find(p => p.id === 'XTAL-32K')!, [600, 400]); step(qzM, xt, 1); const qY = xt.parts.find(p => p.props.sym === 'xtal')!.label;
xt = connect(connect(unwire(xt, 'VCC1', 'R1'), 'VCC1.+', qY + '.1'), qY + '.2', 'R1.1'); step(qzM, xt, 2);
const feed = (voltage: string): Circuit => ({ ...xt, parts: xt.parts.map(p => p.label === 'VCC1' ? { ...p, props: { ...p.props, voltage } } : p) });
step(qzM, feed('9V~1k'), 3); step(qzM, feed('9V~32.768k'), 4);
const t0 = Date.now(), maQ = ledMa(feed('9V~32.768k'), false);
assert.ok(maQ > 5 && maQ < 20 && ledMa(feed('9V~16k'), false) < 3, `quartz ${maQ} mA`);
console.log('quartz', maQ.toFixed(1), 'mA,', Date.now() - t0, 'ms pour deux simulations');

// 35. Interrupteur : la LED suit la position, puis chaque position allume sa LED
const swM = get('toggle'); let sw = swM.start(); step(swM, sw, 0);
sw = makePart(sw, allCat.find(p => p.id === 'SW-TOGGLE')!, [600, 400]); step(swM, sw, 1);
sw = connect(connect(unwire(sw, 'VCC1', 'R1'), 'VCC1.+', 'SW1.2'), 'SW1.1', 'R1.1'); step(swM, sw, 2);
const thrown = (c: Circuit): Circuit => ({ ...c, parts: c.parts.map(p => p.label === 'SW1' ? { ...p, props: { ...p.props, pos: '2' } } : p) });
assert.ok(ledMa(sw, false) > 3 && ledMa(thrown(sw), false) < 0.1); step(swM, thrown(sw), 3);
sw = addPart(addPart(sw, 'resistor', 'R2', { resistance: '1k' }), 'led', 'LED2');
sw = connect(connect(connect(sw, 'SW1.3', 'R2.1'), 'R2.2', 'LED2.A'), 'LED2.K', 'GND1.G'); step(swM, sw, 4); step(swM, thrown(sw), 4);

// 36. Photodiode : LED éteinte dans le noir, allumée à 50 µA, éteinte sous le seuil fixé par R2
const phM = get('photo'); let ph = phM.start(); step(phM, ph, 0);
ph = makePart(ph, allCat.find(p => p.id === 'PHOTODIODE')!, [1000, 900]); step(phM, ph, 1); const pD = ph.parts.find(p => p.props.sym === 'pd')!.label;
ph = connect(connect(ph, pD + '.2', 'VCC1.+'), pD + '.1', 'Q1.B'); step(phM, ph, 2);
const shine = (value: string): Circuit => ({ ...ph, parts: ph.parts.map(p => p.label === pD ? { ...p, props: { ...p.props, value } } : p) });
const maP = ledMa(shine('50µA'), false); step(phM, shine('50µA'), 3);
assert.ok(maP > 5 && maP < 12 && ledMa(ph, false) < 0.1 && ledMa(shine('5µA'), false) < 0.1, `photodiode ${maP} mA`);

// 37. Optocoupleur : le bouton allume la LED de l'autre côté, sans liaison électrique ; même résultat avec un 4N35
const opM = get('opto'); let op = opM.start(); step(opM, op, 0);
for (const [pn, a, k, col, em] of [['pc817', 1, 2, 4, 3], ['4n35', 1, 2, 5, 4]] as const) {
  let x = makePart(opM.start(), allCat.find(p => p.id === pn)!, [1700, 900]); step(opM, x, 1); const u = x.parts.at(-1)!.label;
  x = connect(connect(x, 'R2.2', `${u}.${a}`), `${u}.${k}`, 'VCC2.-'); step(opM, x, 2);
  x = connect(connect(unwire(x, 'LED1', 'GND1'), 'LED1.K', `${u}.${col}`), `${u}.${em}`, 'GND1.G'); step(opM, x, 3);
  assert.ok(ledMa(x, true) > 5 && ledMa(x, true) < 8 && ledMa(x, false) < 0.01, `${pn} ${ledMa(x, true)} mA`);
}

// 38. Supercondensateur : bouton, supercondensateur (la LED reste allumée), puis résistance de charge ; animé à l'écran
const scM = get('supercap'); let sc = scM.start(); step(scM, sc, 0);
sc = makePart(sc, allCat.find(p => p.id === 'CAP-SUPER-5V5')!, [600, 900]); step(scM, sc, 1); const sL = sc.parts.at(-1)!.label;
sc = addPart(unwire(sc, 'VCC1', 'R1'), 'button', 'SW1'); sc = connect(connect(sc, 'VCC1.+', 'SW1.1'), 'SW1.2', 'R1.1'); step(scM, sc, 2);
assert.equal(progress(scM, connect(connect(sc, 'R1.1', sL + '.2'), sL + '.1', 'GND1.G')), 2, 'supercondensateur à l\'envers refusé');
sc = connect(connect(sc, 'R1.1', sL + '.1'), sL + '.2', 'GND1.G'); step(scM, sc, 3); assert.ok(live(sc), 'simulation animée');
sc = addPart(unwire(sc, 'SW1', 'R1'), 'resistor', 'R2', { resistance: '47' }); sc = connect(connect(sc, 'SW1.2', 'R2.1'), 'R2.2', 'R1.1'); step(scM, sc, 4);

// 39. Ferrite : en série elle divise l'ondulation par deux, avec 100 nF elle la supprime
const feM = get('ferrite'); let fe = feM.start(); step(feM, fe, 0);
fe = makePart(fe, allCat.find(p => p.id === 'FERRITE-BEAD')!, [600, 100]); step(feM, fe, 1); const fL = fe.parts.at(-1)!.label;
fe = connect(connect(unwire(fe, 'VCC2', 'R1'), 'VCC2.+', fL + '.1'), fL + '.2', 'R1.1'); step(feM, fe, 2);
fe = addPart(fe, 'capacitor', 'C1', { capacitance: '100n' }); fe = connect(connect(fe, 'R1.1', 'C1.1'), 'C1.2', 'GND1.G'); step(feM, fe, 3);
assert.ok(Math.abs(simulate(fe).sol.v[1]) >= 0 && live(fe) === null);

// 40. Régulateur : 5 V en sortie sous 9 V et 12 V, chute de tension sous 7 V, courant pris sur la pile
const rgM = get('regul'); let rg = rgM.start(); step(rgM, rg, 0);
rg = makePart(rg, allCat.find(p => p.id === 'L7805')!, [600, 600]); step(rgM, rg, 1); const rU = rg.parts.at(-1)!; // broches : 1 IN, 2 GND, 3 OUT
rg = connect(connect(connect(unwire(rg, 'VCC1', 'R1'), 'VCC1.+', `${rU.label}.1`), `${rU.label}.3`, 'R1.1'), `${rU.label}.2`, 'GND1.G'); step(rgM, rg, 2);
rg = addPart(addPart(rg, 'capacitor', 'C1', { capacitance: '330n' }), 'capacitor', 'C2', { capacitance: '100n' });
rg = connect(connect(connect(connect(rg, `${rU.label}.1`, 'C1.1'), 'C1.2', 'GND1.G'), `${rU.label}.3`, 'C2.1'), 'C2.2', 'GND1.G'); step(rgM, rg, 3);
const fed = (v: string) => { const x = { ...rg, parts: rg.parts.map(p => p.label === 'VCC1' ? { ...p, props: { voltage: v } } : p) }; return { x, r: simulate(x) }; };
step(rgM, fed('12V').x, 4);
for (const [v, out] of [['9V', 5], ['12V', 5], ['6V', 4], ['1V', 0]] as const) assert.ok(Math.abs(fed(v).r.pinV[`${rU.id}.3`] - out) < 0.05, `régulateur ${v} : ${fed(v).r.pinV[`${rU.id}.3`]} V`);
const inMa = fed('12V').r.sol.iSrc.VCC1 * 1000, outMa = ledMa(fed('12V').x, false); assert.ok(inMa > outMa + 3 && inMa < outMa + 10, `entrée ${inMa} mA, sortie ${outMa} mA`);

// 41. Découpage : LM2596 + bobine + Schottky + pont diviseur ; la pile fournit bien moins de courant que la charge
const dcM = get('decoup'); let dc = dcM.start(); step(dcM, dc, 0);
const addCat = (c: Circuit, id: string, at: [number, number]) => { const x = makePart(c, allCat.find(p => p.id === id)!, at); return { x, l: x.parts.at(-1)!.label, id: x.parts.at(-1)!.id }; };
const lm = addCat(dc, 'LM2596', [600, 400]); dc = lm.x; step(dcM, dc, 1); const U = lm.l; // broches : 1 VIN, 2 OUT, 3 GND, 4 FB
dc = connect(connect(unwire(dc, 'VCC1', 'R1'), 'VCC1.+', `${U}.1`), `${U}.3`, 'GND1.G'); step(dcM, dc, 2);
const lx = addCat(dc, 'INDUCTOR', [1300, 300]), dx = addCat(lx.x, '1N5822', [1100, 800]); dc = dx.x;
dc = connect(connect(connect(connect(dc, `${U}.2`, `${lx.l}.1`), `${lx.l}.2`, 'R1.1'), 'GND1.G', `${dx.l}.1`), `${dx.l}.2`, `${U}.2`); step(dcM, dc, 3);
dc = addPart(addPart(dc, 'resistor', 'R2', { resistance: '3k' }), 'resistor', 'R3', { resistance: '1k' });
dc = connect(connect(connect(connect(dc, 'R1.1', 'R2.1'), 'R2.2', `${U}.4`), `${U}.4`, 'R3.1'), 'R3.2', 'GND1.G'); step(dcM, dc, 4);
dc = addPart(addPart(dc, 'capacitor', 'C1', { capacitance: '100u' }), 'capacitor', 'C2', { capacitance: '220u' });
dc = connect(connect(connect(connect(dc, `${U}.1`, 'C1.1'), 'C1.2', 'GND1.G'), 'R1.1', 'C2.1'), 'C2.2', 'GND1.G'); step(dcM, dc, 5);
const dr = simulate(dc), iBat = dr.sol.iSrc.VCC1, iLoad = dr.sol.iElem.R1;
assert.ok(Math.abs(iLoad - 0.492) < 0.01 && iBat > 0.24 && iBat < 0.29, `découpage : pile ${iBat} A, charge ${iLoad} A`);

// 42. Portes logiques : 74HC00 alimenté et découplé, NON-ET puis ET fabriqué avec deux portes
const gtM = get('gates'); let gt = gtM.start(); step(gtM, gt, 0);
const ic = addCat(gt, '74HC00', [1100, 500]); gt = ic.x; step(gtM, gt, 1); const G = ic.l; // broches : 1 1A, 2 1B, 3 1Y, 4 2A, 5 2B, 6 2Y, 7 GND, 14 VCC
gt = addPart(gt, 'capacitor', 'C1', { capacitance: '100n' });
for (const [a, b] of [['VCC1.+', `${G}.14`], [`${G}.7`, 'GND1.G'], [`${G}.14`, 'C1.1'], ['C1.2', 'GND1.G']]) gt = connect(gt, a, b); step(gtM, gt, 2);
const s1 = addCat(gt, 'SW-TOGGLE', [500, 200]), s2 = addCat(s1.x, 'SW-TOGGLE', [500, 900]); gt = s2.x;
for (const [sw, pin] of [[s1.l, 1], [s2.l, 2]] as const) gt = connect(connect(connect(gt, `${sw}.2`, `${G}.${pin}`), `${sw}.1`, 'GND1.G'), `${sw}.3`, 'VCC1.+');
const nand = connect(gt, `${G}.3`, 'R1.1'); step(gtM, nand, 3);
assert.ok(ledMa(nand, false) > 5 && ledMa(nand, false) < 10, `porte ${ledMa(nand, false)} mA`);
let and = connect(connect(gt, `${G}.3`, `${G}.4`), `${G}.3`, `${G}.5`); and = connect(and, `${G}.6`, 'R1.1'); step(gtM, and, 4);
assert.ok(ledMa(and, false) < 0.01);

// 43. CAN/CNA : potentiomètre sur A0 filtré par 100 nF, programme 2 bits, échelle R-2R
const cnM = get('can'); let cn = cnM.start(); const unoId = cn.parts[0].id;
cn = addPart(cn, 'potentiometer', 'P1');
cn = connect(connect(connect(cn, 'P1.1', 'UNO1.GND'), 'P1.3', 'UNO1.5V'), 'P1.2', 'UNO1.A0'); step(cnM, cn, 1);
cn = connect(connect(addPart(cn, 'capacitor', 'C1', { capacitance: '100n' }), 'C1.1', 'UNO1.A0'), 'C1.2', 'UNO1.GND'); step(cnM, cn, 2);
cn = { ...cn, parts: cn.parts.map(p => p.id === unoId ? { ...p, props: { ...p.props, code: 'void setup() { pinMode(8, OUTPUT); pinMode(9, OUTPUT); }\nvoid loop() { int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2); }' } } : p) }; step(cnM, cn, 3);
for (const [l, v] of [['R1', '20k'], ['R2', '20k'], ['R3', '10k'], ['R4', '20k']]) cn = addPart(cn, 'resistor', l, { resistance: v });
cn = connect(connect(connect(cn, 'UNO1.D8', 'R1.1'), 'R1.2', 'R2.1'), 'R2.2', 'UNO1.GND'); step(cnM, cn, 4);
const dacC = connect(connect(connect(cn, 'R1.2', 'R3.1'), 'UNO1.D9', 'R4.1'), 'R4.2', 'R3.2'); step(cnM, dacC, 5);
// sans le 10 k (D9 directement sur A), la sortie ne suit plus les marches
assert.equal(progress(cnM, connect(dacC, 'R3.1', 'R3.2')), 4);

// 44. Microcontrôleur : capteur sur A0, transistor sur D8, pompe avec diode, découplage, programme à seuil
const mcM = get('mcu'); let mc = mcM.start(); const mcuId = mc.parts[0].id;
mc = addPart(mc, 'potentiometer', 'P1');
mc = connect(connect(connect(mc, 'P1.1', 'UNO1.GND'), 'P1.3', 'UNO1.5V'), 'P1.2', 'UNO1.A0'); step(mcM, mc, 1);
mc = addPart(addPart(mc, 'npn', 'Q1'), 'resistor', 'R1', { resistance: '1k' });
mc = connect(connect(connect(mc, 'UNO1.D8', 'R1.1'), 'R1.2', 'Q1.B'), 'Q1.E', 'UNO1.GND'); step(mcM, mc, 2);
mc = addPart(addPart(mc, 'motor', 'M1'), 'diode', 'D1');
mc = connect(connect(connect(connect(mc, 'M1.1', 'UNO1.5V'), 'M1.2', 'Q1.C'), 'D1.K', 'UNO1.5V'), 'D1.A', 'Q1.C'); step(mcM, mc, 3);
mc = connect(connect(addPart(mc, 'capacitor', 'C1', { capacitance: '100n' }), 'C1.1', 'UNO1.5V'), 'C1.2', 'UNO1.GND'); step(mcM, mc, 4);
const mcProg = (test: string) => ({ ...mc, parts: mc.parts.map(p => p.id === mcuId ? { ...p, props: { ...p.props, code: `void setup() { pinMode(8, OUTPUT); }\nvoid loop() { if (analogRead(A0) ${test} 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); }` } } : p) });
step(mcM, mcProg('<'), 5);
// décision inversée : la pompe arroserait une terre déjà mouillée
step(mcM, mcProg('>'), 4);

// le départ d'une mission ne modifie pas l'exemple partagé
const s = btn.start(); s.parts[0].props.voltage = '1V';
assert.equal(btn.start().parts[0].props.voltage, '9V');
console.log('tests missions OK');

// la mission LED se réussit aussi entièrement sur la plaque (fils posés trou à trou)
{ let c = sync(led.start(), 'schematic'); const hole = (ref: string) => { const [lab, pin] = ref.split('.'); const q = partPins(c.parts.find(x => x.label === lab)!).find(x => x.pin === pin)!;
    return holeXY(q.hole!.endsWith('-') ? q.hole! : q.hole!.replace(/:a$/, ':c')); };
  for (const [a, b] of [['VCC1.-', 'GND1.G'], ['VCC1.+', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'GND1.G']])
    c = sync({ ...c, nextId: c.nextId + 1, wires: [...c.wires, { id: c.nextId, view: 'breadboard', points: [hole(a), hole(b)] }] }, 'breadboard');
  assert.equal(progress(led, c), 5, 'LED sur la plaque'); }

// le guide fil par fil mène au bout de la mission LED, sans court-circuit
{ let c = sync(led.start(), 'schematic'), n = 0;
  for (let w = nextWire(c, 'led'); w && n < 8; w = nextWire(c, 'led'), n++) { c = sync(w.circuit, 'breadboard'); assert.equal(progress(led, c), [1, 2, 3, 5][n], 'fil ' + n); }
  assert.equal(n, 4); assert.equal(progress(led, c), 5); assert.deepEqual(compare(target(c, 'led')), []); }
// et s'adapte si la résistance est prise dans l'autre sens
{ let c = sync(led.start(), 'schematic'); const hole = (lab: string, pin: string) => holeXY(partPins(c.parts.find(x => x.label === lab)!).find(x => x.pin === pin)!.hole!.replace(/:a$/, ':c'));
  c = sync({ ...c, nextId: c.nextId + 1, wires: [...c.wires, { id: c.nextId, view: 'breadboard', points: [hole('VCC1', '+'), hole('R1', '2')] }] }, 'breadboard');
  for (let w = nextWire(c, 'led'), n = 0; w && n < 8; w = nextWire(c, 'led'), n++) c = sync(w.circuit, 'breadboard');
  assert.equal(progress(led, c), 5); }
