// L'exemple NE555 est cohérent dans les trois vues : il clignote, la plaque est conforme, la carte passe DRC et CEM.
import assert from 'node:assert/strict';
import { compare, deriveFromBoard } from '../src/core/breadboard';
import { cemCheck } from '../src/core/cem';
import { drc } from '../src/core/pcb';
import { sample555 } from '../src/core/sample555';
import { live } from '../src/sim';

const c = sample555();
for (const [name, circuit] of [['schéma', c], ['plaque', deriveFromBoard(c)]] as const) {
  const next = live(circuit)!; let rises = 0, was = false;
  for (let i = 0; i < 4000; i++) { const lit = next(1).sol.iElem['LED1'] > 0.005; if (lit && !was) rises++; was = lit; }
  assert.ok(rises >= 5, `${name} : la LED clignote (${rises})`);
}
assert.deepEqual(compare(c), [], 'plaque conforme au schéma');
assert.deepEqual(drc(c), [], 'DRC');
assert.deepEqual(cemCheck(c), [], 'CEM');
console.log('tests exemple NE555 OK');
