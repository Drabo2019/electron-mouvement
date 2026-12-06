import assert from 'node:assert/strict';
import { parseDez, type Circuit } from '../src/core/circuit';
import { parseValue } from '../src/core/library';
import { buildNetlist, toSpice } from '../src/sim/netlist';
import { solveDC, solveTransient } from '../src/sim/solver';
import { simulate } from '../src/sim';

const P = (id: number, type: string, label: string, props: Record<string, string>, at: [number, number] = [0, 0], rot = 0) => ({ id, type, label, props, views: { schematic: { at, rot } } });
const W = (id: number, a: string, b: string) => { const [pa, pina] = a.split('.'), [pb, pinb] = b.split('.'); return { id, view: 'schematic' as const, points: [[0, 0], [0, 0]] as [number, number][], from: { part: +pa, pin: pina }, to: { part: +pb, pin: pinb } }; };
const mk = (parts: any[], wires: any[]): Circuit => ({ format: 'electronmouvement', version: 1, title: 't', parts, wires, nextId: 100 } as Circuit);
const near = (a: number, b: number, tol: number, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} attendu ${b} ±${tol}, obtenu ${a}`);

assert.equal(parseValue('470Ω'), 470); assert.equal(parseValue('4.7k'), 4700); assert.equal(parseValue('2.2meg'), 2.2e6);
near(parseValue('100nF'), 1e-7, 1e-12); assert.equal(parseValue('9V'), 9); assert.equal(parseValue('1M'), 1e6); assert.equal(parseValue('5m'), 0.005);

// 1) Diviseur 9 V, 1k / 2k : le nœud milieu = 6 V
const div = mk([P(1, 'battery', 'V1', { voltage: '9V' }), P(2, 'resistor', 'R1', { resistance: '1k' }), P(3, 'resistor', 'R2', { resistance: '2k' }), P(4, 'ground', 'G1', {})],
  [W(10, '1.+', '2.1'), W(11, '2.2', '3.1'), W(12, '3.2', '4.G'), W(13, '1.-', '4.G')]);
let r = simulate(div); near(r.pinV['2.2'], 6, 1e-6, 'milieu'); near(r.sol.iSrc['V1'], 0.003, 1e-8, 'courant');
assert.equal(r.warnings.length, 0);

// 2) LED rouge + 470 Ω sous 9 V : ~15 mA, Vf ≈ 2 V
const led = mk([P(1, 'battery', 'V1', { voltage: '9V' }), P(2, 'resistor', 'R1', { resistance: '470' }), P(3, 'led', 'LED1', { color: 'Red' }), P(4, 'ground', 'G1', {})],
  [W(10, '1.+', '2.1'), W(11, '2.2', '3.A'), W(12, '3.K', '4.G'), W(13, '1.-', '4.G')]);
r = simulate(led); near(r.pinV['3.A'], 2, 0.1, 'Vf'); near(r.sol.iElem['LED1'], 0.0149, 0.001, 'I LED'); assert.equal(r.warnings.length, 0);

// 3) LED sans résistance : avertissement destruction (et convergence)
const burn = mk([P(1, 'battery', 'V1', { voltage: '3V' }), P(3, 'led', 'LED1', { color: 'Red' }), P(4, 'ground', 'G1', {})], [W(10, '1.+', '3.A'), W(12, '3.K', '4.G'), W(13, '1.-', '4.G')]);
assert.ok(simulate(burn).warnings.some(w => w.includes('détruite')));

// 4) Diode inverse : ~0 courant
const rev = mk([P(1, 'battery', 'V1', { voltage: '5V' }), P(2, 'resistor', 'R1', { resistance: '1k' }), P(3, 'diode', 'D1', {}), P(4, 'ground', 'G1', {})],
  [W(10, '1.+', '2.1'), W(11, '2.2', '3.K'), W(12, '3.A', '4.G'), W(13, '1.-', '4.G')]);
near(simulate(rev).sol.iElem['R1'], 0, 1e-6, 'inverse');

// 5) Transitoire RC : à t = τ, V = 63,2 % (Euler arrière : tolérance 1 %)
const rc = mk([P(1, 'battery', 'V1', { voltage: '5V' }), P(2, 'resistor', 'R1', { resistance: '1k' }), P(3, 'capacitor', 'C1', { capacitance: '1u' }), P(4, 'ground', 'G1', {})],
  [W(10, '1.+', '2.1'), W(11, '2.2', '3.1'), W(12, '3.2', '4.G'), W(13, '1.-', '4.G')]);
const nl = buildNetlist(rc); const tr = solveTransient(nl, 5e-3, 1000); const node = nl.pinNode.get('3.1')!;
near(tr.v[200][node], 5 * (1 - Math.exp(-1)), 0.05, 'RC à τ'); near(tr.v[1000][node], 5, 0.05, 'RC final');

// 6) Erreurs : pas de masse, nœud flottant
assert.ok(buildNetlist(mk([P(1, 'resistor', 'R1', { resistance: '1k' })], [])).warnings.some(w => w.includes('masse')));
// 7) Export SPICE
const sp = toSpice(led); assert.match(sp, /^VV1 \d+ \d+ DC 9/m); assert.match(sp, /\.model MLED1 D\(IS=/); assert.match(sp, /\.end/);
// 8) Compat .dez : broches alternatives
const alt = JSON.parse(JSON.stringify(div)); alt.wires[1].to.pin = 'pin1'; alt.wires[1].from.pin = 'pin2';
near(simulate(alt).pinV['2.2'], 6, 1e-6, 'alias pins');
console.log('tests simulation OK');
