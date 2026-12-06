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
