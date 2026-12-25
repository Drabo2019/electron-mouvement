// Transitoires : chaque circuit de la leçon est comparé à la théorie.
import assert from 'node:assert/strict';
import { fromNetlist } from '../src/core/netlist';
import { measure, transient } from '../src/core/transient';
import { buildNetlist, toSpice } from '../src/sim/netlist';
import { TR_PROJECTS } from '../src/learn/projectsTr';

const src = (id: string) => (TR_PROJECTS.find(p => p.id === id)!.src as { net: string }).net;
const near = (x: number | null, want: number, tol: number, what: string) => { console.log(`  ${what} : ${x}`); assert.ok(x !== null && Math.abs(x - want) <= tol, `${what} : ${x} au lieu de ${want}`); };
function sim(net: string, dur: number, pin: string, press?: [number, number]) {
  const { circuit: c, warnings } = fromNetlist(net); assert.deepEqual(warnings, []);
  const nl = buildNetlist(c), id = (l: string) => c.parts.find(p => p.label === l)!.id;
  const r = transient(nl, dur, press && { ids: c.parts.filter(p => p.type === 'button').map(p => p.id), on: press[0], off: press[1] });
  const [l, p] = pin.split('.'), node = nl.pinNode.get(`${id(l)}.${p}`)!;
  return { c, r, v: r.v.map(x => x[node]), i: (k: string) => r.i.map(x => x[k] ?? 0) };
}

const rc = sim(src('tr-rc'), 8e-3, 'C1.1'), m = measure(rc.r.t, rc.v);
near(m.final, 5, 1e-4, 'RC : valeur finale'); near(m.tau, 1e-3, 1e-6, 'RC : τ'); near(m.rise, 2.197e-3, 1e-6, 'RC : montée'); near(m.overshoot, 0, 0.1, 'RC : dépassement');
// fenêtre trop courte (4 τ) : pas de valeur finale plutôt que des mesures fausses
const slow = src('tr-rc').replace('R1 resistor 1k ', 'R1 resistor 2k '), short = sim(slow, 8e-3, 'C1.1'), sm = measure(short.r.t, short.v);
assert.deepEqual([sm.final, sm.rise, sm.tau], [null, null, null], 'RC 2k sur 8 ms : ' + JSON.stringify(sm));
const long = sim(slow, 16e-3, 'C1.1'), lm = measure(long.r.t, long.v);
near(lm.tau, 2e-3, 2e-5, 'RC 2k : τ'); near(lm.rise, 4.394e-3, 4e-5, 'RC 2k : montée');
const rl = sim(src('tr-rl'), 1e-3, 'L1.1'), il = measure(rl.r.t, rl.i('L1'));
near(il.final, 0.05, 1e-4, 'RL : courant final'); near(il.tau, 1e-4, 2e-6, 'RL : τ');
const rlc = sim(src('tr-rlc'), 8e-3, 'C1.1'), q = measure(rlc.r.t, rlc.v);
near(q.overshoot, 72.92, 0.05, 'RLC : dépassement'); near(q.freq, 1583.6, 1, 'RLC : oscillation');
near(measure(rlc.r.t, sim(src('tr-rlc').replace('R1 resistor 20 ', 'R1 resistor 200 '), 8e-3, 'C1.1').v).overshoot, 0, 0.5, 'RLC critique : dépassement');

const coil = sim(src('tr-coil'), 1e-3, 'R1.1', [0, 5e-4]), peak = Math.min(...coil.v);
console.log('  bobine sans protection :', peak); assert.ok(peak < -365 && peak > -375, 'pointe ' + peak); // théorie : ≈ 370 V (0,12 A × √(L/C), amortie par R)
const withDiode = src('tr-coil').replace('V1.+ SW1.1', 'D1 diode @600,800,270\nD1.K R1.1\nD1.A GND1\nV1.+ SW1.1');
const clamped = Math.min(...sim(withDiode, 1e-3, 'R1.1', [0, 5e-4]).v);
console.log('  avec diode :', clamped); assert.ok(clamped > -1.2 && clamped < -0.5, 'roue libre ' + clamped);

const s = sim(src('tr-surge'), 2e-4, 'R2.1'), top = Math.max(...s.v);
console.log('  charge avec TVS :', top); assert.ok(top > 11 && top < 13.5, 'TVS ' + top);
near(Math.max(...sim(src('tr-surge'), 2e-4, 'V1.+').v), 100, 0.5, 'impulsion : crête');
const open = sim(src('tr-surge').replace('R1.2 D1.2\nD1.2 R2.1', 'R1.2 R2.1').replace(/^D1.*\n/gm, ''), 2e-4, 'R2.1');
near(Math.max(...open.v), 100 * 1000 / 1047, 1, 'charge sans TVS');
assert.match(toSpice(s.c), /EXP\(0 /);
console.log('tests transitoires OK');
