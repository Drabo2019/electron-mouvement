// L'exemple relais est cohérent dans les trois vues : le bouton colle le relais, la plaque est conforme, la carte passe DRC et CEM.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { compare, deriveFromBoard } from '../src/core/breadboard';
import { cemCheck } from '../src/core/cem';
import { drc } from '../src/core/pcb';
import { sampleRelay } from '../src/core/sampleRelay';
import { exportKicadSch } from '../src/export/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { simulate } from '../src/sim';

const c = sampleRelay(); const sw = c.parts.find(p => p.label === 'SW1')!.id;
for (const [name, circuit] of [['schéma', c], ['plaque', deriveFromBoard(c)]] as const) {
  assert.ok(simulate(circuit).sol.iElem['LED1'] < 1e-6, `${name} : éteinte au repos`);
  const s = simulate(circuit, new Set([sw])).sol;
  assert.ok(s.iElem['LED1'] > 0.006 && Math.abs(s.iElem['K1'] - 0.0393) < 0.002, `${name} : relais collé`);
  assert.ok(s.iElem['Q1'] / s.iBase['Q1'] < 12, `${name} : transistor saturé (gain forcé ~10)`);
}
assert.deepEqual(compare(c), [], 'plaque conforme au schéma');
assert.deepEqual(drc(c), [], 'DRC');
assert.deepEqual(cemCheck(c), [], 'CEM');
if (process.argv[2]) { writeFileSync(`${process.argv[2]}/l0.kicad_sch`, exportKicadSch(c).text); writeFileSync(`${process.argv[2]}/l0.kicad_pcb`, exportKicadPcb(c)); }
console.log('tests exemple relais OK');
