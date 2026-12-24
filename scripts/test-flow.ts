// Courant dans les fils, tensions des bandes et ampèremètre, comparés au calcul à la main.
import assert from 'node:assert/strict';
import { deriveFromBoard, holeXY } from '../src/core/breadboard';
import { stripVolts, wireCurrents, withAmmeter, SHUNT } from '../src/core/flow';
import { simulate } from '../src/sim';
import type { Circuit } from '../src/core/circuit';

const w = (id: number, a: string, b: string) => ({ id, view: 'breadboard' as const, points: [holeXY(a), holeXY(b)] });
// 9 V, 1 kΩ : pile en 1a/5a (colonnes 0 et 4), résistance en 10a/14a
const part = (id: number, type: string, label: string, props: Record<string, string>, x: number, y: number) => ({ id, type, label, props, views: { breadboard: { at: [x, y] as [number, number], rot: 0 } } });
const c: Circuit = { v: 1, title: '', nextId: 20, parts: [part(1, 'battery', 'V1', { voltage: '9V' }, 300, 300), part(2, 'resistor', 'R1', { resistance: '1k' }, 1100, 300)],
  wires: [w(10, '5:b', '9:b'), w(11, '13:c', '1:c')] } as Circuit;
const r = simulate(deriveFromBoard(c));
const i = wireCurrents(c, r.sol.iElem);
assert.ok(Math.abs(i.get(10)! - (-0.009)) < 1e-5 || Math.abs(i.get(10)! - 0.009) < 1e-5, 'courant du fil : ' + i.get(10));
// pile : + à gauche (colonne 1), donc le fil 5b→9b part de la borne − : le courant y circule de 9b vers 5b
const v = stripVolts(c, r.pinV); assert.ok(Math.abs(Math.abs(v('1:e')! - v('5:e')!) - 9) < 1e-3, 'tension entre les bandes de la pile');
assert.equal(v('20:a'), undefined);
// le courant sort du + (colonne 1), traverse R de la colonne 13 à la 9 et revient au − : les deux fils sont décrits à contre-courant
assert.ok(v('1:e')! > v('5:e')! && i.get(10)! < 0 && i.get(11)! < 0, `sens : ${i.get(10)} ${i.get(11)}`);
// ampèremètre à la place du fil 10
const open = { ...c, wires: [c.wires[1]] }; const m = withAmmeter(deriveFromBoard(open), open, '5:d', '9:d')!;
const amps = simulate(m).sol.iElem[SHUNT]; assert.ok(Math.abs(Math.abs(amps) - 0.009) < 1e-5, 'ampèremètre : ' + amps);
assert.equal(withAmmeter(deriveFromBoard(open), open, '5:d', '25:a'), null);
console.log('flux : ok');
