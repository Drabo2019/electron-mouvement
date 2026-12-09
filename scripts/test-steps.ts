// « Prochaine étape » : chaque vue propose la bonne action, et rien à corriger sur les exemples.
import assert from 'node:assert/strict';
import { autoPlace, autoWire } from '../src/core/breadboard';
import { sample } from '../src/core/sample';
import { sample555 } from '../src/core/sample555';
import { sampleRelay } from '../src/core/sampleRelay';
import { loosePins, nextStep } from '../src/core/steps';

const empty = { format: 'electronmouvement' as const, version: 1, title: 'v', parts: [], wires: [], nextId: 1 };
assert.equal(nextStep(empty, 'schematic').k, 'step_add');
for (const c of [sample, sample555(), sampleRelay()]) {
  assert.deepEqual(loosePins(c), [], c.title);
  assert.equal(nextStep(c, 'schematic').act, 'sim', c.title);
}
assert.equal(nextStep(sample555(), 'breadboard').k, 'step_ok_bb');
assert.equal(nextStep(sample555(), 'pcb').act, 'gerber');
assert.equal(nextStep(sampleRelay(), 'pcb').act, 'gerber');

assert.equal(nextStep({ ...sample, parts: sample.parts.filter(p => p.type !== 'battery') }, 'schematic').act, 'battery');
assert.equal(nextStep({ ...sample, parts: sample.parts.filter(p => p.type !== 'ground') }, 'schematic').act, 'ground');
const cut = { ...sample, wires: sample.wires.filter(w => w.id !== 11) };
assert.deepEqual(loosePins(cut), ['R1.2', 'LED1.A']);
assert.equal(nextStep(cut, 'schematic').k, 'step_pins');

// de zéro sur la plaque : placer, puis câbler, puis essayer
assert.equal(nextStep(sample, 'breadboard').act, 'place');
const placed = autoPlace(sample).circuit;
assert.equal(nextStep(placed, 'breadboard').act, 'wire');
assert.equal(nextStep(autoWire(placed).circuit, 'breadboard').act, 'sim');
assert.equal(nextStep(sample, 'pcb').act, 'place');
console.log('tests prochaine étape OK');
