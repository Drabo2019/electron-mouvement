import assert from 'node:assert/strict';
import { autoPlace, autoWire, compare, deriveFromBoard, holeAt, strip } from '../src/core/breadboard';
import { sample } from '../src/core/sample';
import { simulate } from '../src/sim';

assert.equal(holeAt(500, 300), '5:a'); assert.equal(holeAt(530, 310), '5:a'); assert.equal(holeAt(500, 800), null);
assert.equal(strip('5:b'), strip('5:e')); assert.notEqual(strip('5:b'), strip('5:g')); assert.equal(strip('2:T-'), strip('9:T-'));

let c = sample; assert.ok(compare(c).every(m => /non placée/.test(m)), 'rien placé au départ');
const p = autoPlace(c); assert.deepEqual(p.warnings, []); c = p.circuit;
assert.ok(c.parts.every(x => x.views.breadboard), 'tout est placé');
assert.ok(compare(c).some(m => /à relier/.test(m)), 'sans fils, des liaisons manquent');
const w = autoWire(c); assert.deepEqual(w.warnings, []); c = w.circuit;
assert.deepEqual(compare(c), [], 'plaque conforme au schéma');
const a = simulate(sample), b = simulate(deriveFromBoard(c));
const iA = a.sol.iElem['R1'], iB = b.sol.iElem['R1']; console.log('courant schéma/plaque', iA, iB);
assert.ok(Math.abs(iA - iB) < 1e-9 && iB > 0.01, 'même simulation');
// retirer un fil → à relier
const jw = c.wires.filter(x => x.view === 'breadboard'); const cut = { ...c, wires: c.wires.filter(x => x !== jw[0]) };
assert.ok(compare(cut).some(m => /à relier/.test(m)), 'fil retiré détecté');
// fil en trop → détecté
const extra = { ...c, wires: [...c.wires, { id: 99, view: 'breadboard' as const, points: [[100, 400], [1300, 400]] as [number, number][] }] };
console.log(compare(extra)); assert.ok(compare(extra).length > 0, 'fil en trop détecté');
// pièce pivotée dans une même bande → court-circuit signalé
const v = { ...c, parts: c.parts.map(x => x.label === 'R1' ? { ...x, views: { ...x.views, breadboard: { at: x.views.breadboard!.at, rot: 90 } } } : x) };
assert.ok(compare(v).length > 0, 'R1 verticale : écart signalé');
console.log('tests plaque d\'essai OK');

// pièces du catalogue : chacune se pose entière sur la plaque géante, et se câble comme le reste
{
  const { makePart } = await import('../src/core/catalog');
  const { bbNets, partPins } = await import('../src/core/breadboard');
  const { readFileSync } = await import('node:fs');
  const all = ['parts', 'extra'].flatMap(f => JSON.parse(readFileSync(new URL(`../public/catalog/${f}.json`, import.meta.url), 'utf8')).parts);
  for (const cp of all) {
    const c = makePart({ ...sample, parts: [], wires: [], nextId: 1, bench: { size: 'xl' } } as typeof sample, cp, [0, 0]);
    const r = autoPlace(c); assert.deepEqual(r.warnings, [], cp.id);
    const pins = partPins(r.circuit.parts[0]); assert.ok(pins.length === cp.n.length && pins.every(q => q.hole), cp.id);
    assert.equal(new Set(bbNets(r.circuit).values()).size, cp.n.length, cp.id + ' : broches sur des bandes distinctes');
  }
  console.log('catalogue sur plaque OK', all.length);
}

// une inductance du catalogue câblée sur la plaque est simulée comme sur le schéma (fil en continu)
{
  const { makePart } = await import('../src/core/catalog');
  const ind = { id: 'INDUCTOR', t: 'Inductor', c: '', n: ['1', '2'], sym: 'ind', v: '10µH' };
  let k = makePart(sample, ind, [0, 0]); const id = k.parts.at(-1)!.id;
  const r1 = k.parts.find(x => x.label === 'R1')!;
  // en série dans le montage : le fil arrivant sur R1.1 passe par la bobine
  const i = k.wires.findIndex(w => w.from?.part === r1.id && w.from.pin === '1' || w.to?.part === r1.id && w.to.pin === '1');
  const w0 = k.wires[i], end = w0.from?.part === r1.id ? 'from' : 'to';
  k = { ...k, wires: [...k.wires.map((w, j) => j === i ? { ...w, [end]: { part: id, pin: '1' } } : w), { id: 500, view: 'schematic' as const, points: w0.points, from: { part: id, pin: '2' }, to: { part: r1.id, pin: '1' } }], nextId: 501 };
  const bb = autoWire(autoPlace(k).circuit).circuit; assert.deepEqual(compare(bb), []);
  const i1 = simulate(deriveFromBoard(bb)).sol.iElem['R1']; assert.ok(Math.abs(i1 - iB) < 1e-3, 'courant ' + i1);
  console.log('catalogue simulé sur plaque OK', i1);
}
