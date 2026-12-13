import assert from 'node:assert/strict';
import type { Circuit, Wire } from '../src/core/circuit';
import { compare, partPins, holeAt } from '../src/core/breadboard';
import { drc, mountHoles, pcbKey, ratsnest, autoRoute } from '../src/core/pcb';
import { sample } from '../src/core/sample';
import { sync, netSig, stripGen } from '../src/core/sync';
import { sample555 } from '../src/core/sample555';
import { addPart } from '../src/core/circuit';

// 1. Un exemple du schéma apparaît partout : plaque (pièces + cavaliers) et carte (empreintes).
let c = sync(sample, 'schematic');
assert.ok(c.parts.filter(p => p.type !== 'ground').every(p => p.views.breadboard && p.views.pcb), 'toutes les pièces sont posées sur la plaque et la carte');
assert.deepEqual(compare(c), [], 'la plaque correspond au schéma');
assert.ok(c.wires.some(w => w.view === 'breadboard' && w.gen === 'sch'), 'cavaliers générés');
assert.equal(ratsnest(c).length, 3, 'chevelu de la carte');
const r = autoRoute(c); assert.equal(r.failed, 0); assert.ok(r.circuit.wires.filter(w => w.view === 'pcb').every(w => w.gen === 'pcb'), 'pistes marquées');
assert.equal(ratsnest(r.circuit).length, 0);
assert.deepEqual(stripGen(r.circuit).wires.filter(w => w.view === 'pcb'), [], 'les pistes du routeur se retirent');
// 2. Idempotent : une seconde passe ne change rien.
assert.equal(sync(c, 'schematic'), c, 'rien à refaire');
// 3. Un fil ajouté dans le schéma est suivi sur la plaque.
let d = addPart(c, 'resistor', 'R2', { resistance: '1k' }); d = sync(d, 'schematic'); assert.ok(d.parts.find(p => p.label === 'R2')!.views.breadboard && d.parts.find(p => p.label === 'R2')!.views.pcb, 'nouvelle pièce placée');
const R1 = d.parts.find(p => p.label === 'R1')!, R2 = d.parts.find(p => p.label === 'R2')!;
d = { ...d, wires: [...d.wires, { id: d.nextId, view: 'schematic', points: [[0, 0], [0, 0]], from: { part: R1.id, pin: '2' }, to: { part: R2.id, pin: '1' } }], nextId: d.nextId + 1 }; d = sync(d, 'schematic');
assert.deepEqual(compare(d), [], 'la plaque suit le nouveau fil');
// pièces de la carte sans chevauchement
const P = d.parts.filter(p => p.views.pcb).map(p => p.views.pcb!.at.join()); assert.equal(new Set(P).size, P.length, 'positions distinctes');
// 4. Suppression d'une liaison : les cavaliers sont recalculés, la plaque reste fidèle.
d = { ...d, wires: d.wires.filter(w => !(w.from?.part === R1.id && w.to?.part === R2.id)) }; d = sync(d, 'schematic'); assert.deepEqual(compare(d), [], 'plaque fidèle après suppression');
// 5. Plaque → schéma : des cavaliers tracés à la main deviennent des fils de schéma.
let e: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
e = addPart(e, 'resistor', 'R1', { resistance: '1k' }, [0, 0]); e = addPart(e, 'led', 'LED1', { color: 'Red' }, [600, 0]);
e = sync(e, 'schematic'); const rr = e.parts[0], ll = e.parts[1];
const hole = (p: typeof rr, pin: string) => partPins(p).find(q => q.pin === pin)!.hole!; const [ha, hb] = [hole(rr, '2'), hole(ll, 'A')];
const xy = (h: string) => { const [c0, r0] = h.split(':'); return [+c0 * 100, { a: 300, b: 400, c: 500, d: 600, e: 700, f: 900, g: 1000, h: 1100, i: 1200, j: 1300 }[r0 as 'a']] as [number, number]; };
void xy; void holeAt;
// relie deux bandes libres : R1.2 et LED.A (mêmes colonnes + cavalier entre deux trous libres des bandes)
const strips = (h: string) => h.split(':')[0];
const freeA = `${+strips(ha) === 0 ? 1 : strips(ha)}:b`; void freeA;
const wire: Wire = { id: e.nextId, view: 'breadboard', points: [[+ha.split(':')[0] * 100, 400], [+hb.split(':')[0] * 100, 400]] };
const f2 = { ...e, wires: [...e.wires, wire], nextId: e.nextId + 1 }; const g = sync(f2, 'breadboard');
const lnk = g.wires.filter(w => w.view === 'schematic' && w.gen === 'bb'); console.log('liens issus de la plaque :', lnk.length, ha, hb);
assert.equal(lnk.length, 1, 'le cavalier tracé sur la plaque devient un fil de schéma'); assert.ok(netSig(g) !== netSig(e));
// supprimer le cavalier retire le fil issu de la plaque
const g2 = sync({ ...g, wires: g.wires.filter(w => w.view !== 'breadboard') }, 'breadboard'); assert.equal(g2.wires.filter(w => w.view === 'schematic').length, 0, 'fil de plaque retiré avec le cavalier');
// 6. Trous de fixation : carte, DRC, routeur.
let h = sync(sample555(), 'schematic'); h = { ...h, board: { ...(h.board as object), w: 2400, h: 1400, holes: true } as never };
assert.equal(mountHoles(h.board as never).length, 4); const rt = autoRoute(h); assert.equal(rt.failed, 0, '555 routé malgré les trous');
console.log(drc(rt.circuit).filter(m => /fixation/.test(m))); assert.deepEqual(drc(rt.circuit).filter(m => /fixation/.test(m)), [], 'cuivre loin des trous');
assert.notEqual(pcbKey(h), pcbKey({ ...h, board: { ...(h.board as object), holes: false } as never }), 'la clé change avec les trous');
console.log('tests synchronisation OK');
