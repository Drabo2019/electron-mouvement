// Points de mesure guidés : ordre du trajet, rôle de chaque point, trou de sonde.
import assert from 'node:assert/strict';
import { guidePoints, placeLabels, pointHole } from '../src/core/guidepoints';
import { deriveFromBoard, pinAtHole } from '../src/core/breadboard';
import { sample } from '../src/core/sample';
import { sample555 } from '../src/core/sample555';

// pile → R → LED → masse
const led = guidePoints(sample);
assert.deepEqual(led.map(p => [p.kind, p.names.join(' ')]), [['supply', 'VCC1.+ R1.1'], ['output', 'R1.2 LED1.A'], ['ground', 'VCC1.- LED1.K']]);
assert.deepEqual(led.map(p => p.from), [undefined, 1, 2]);

// NE555 : temporisation → sortie 3 → LED
const c = sample555(), pts = guidePoints(deriveFromBoard(c));
const of = (name: string) => pts.find(p => p.names.includes(name))!;
assert.equal(of('U1.2').kind, 'input');
assert.equal(of('LED1.A').kind, 'output');
assert.ok(of('U1.3').n < of('LED1.A').n, 'la sortie du NE555 précède la LED');
assert.equal(of('LED1.A').from, of('U1.3').n);
assert.equal(pts[0].kind, 'supply'); assert.equal(pts.at(-1)!.kind, 'ground');
// chaque point a un trou relié au même réseau
for (const p of pts) { const h = pointHole(c, p.pins)!; assert.ok(h, 'trou du point ' + p.n); assert.ok(p.pins.includes(pinAtHole(c, h)!), `point ${p.n} : ${h}`); }
assert.deepEqual(guidePoints({ ...sample, parts: [], wires: [] }), []);
// étiquettes : la 2e se décale, la 3e n'a plus de place, une étiquette forcée reste
const at: [number, number][] = [[0, 0], [0, 30]];
assert.deepEqual(placeLabels([{ w: 40, h: 20, at }, { w: 40, h: 20, at }, { w: 40, h: 20, at }, { w: 40, h: 20, at, force: true }]), [0, 1, -1, 0]);
console.log('points guidés : ok', pts.map(p => `${p.n}:${p.kind}:${p.names[0]}`).join(' '));
