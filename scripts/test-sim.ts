import assert from 'node:assert/strict';
import { parseDez, type Circuit } from '../src/core/circuit';
import { parseValue } from '../src/core/library';
import { buildNetlist, toSpice } from '../src/sim/netlist';
import { solveDC, solveTransient } from '../src/sim/solver';
import { live, simulate } from '../src/sim';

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
// 9) NE555 astable : T = 0,693 (Ra + 2 Rb) C ≈ 0,72 s, la LED clignote
const astable = (extra: any[] = []) => mk([P(1, 'battery', 'V1', { voltage: '9V' }), P(2, 'dip8', 'U1', { model: 'NE555' }), P(3, 'resistor', 'Ra', { resistance: '10k' }), P(4, 'resistor', 'Rb', { resistance: '47k' }), P(5, 'capacitor', 'C1', { capacitance: '10u' }), P(6, 'resistor', 'R1', { resistance: '470' }), P(7, 'led', 'LED1', { color: 'Red' }), P(8, 'ground', 'G1', {})],
  [W(10, '1.-', '8.G'), W(11, '2.1', '8.G'), W(12, '1.+', '2.8'), W(13, '2.4', '2.8'), W(14, '1.+', '3.1'), W(15, '3.2', '2.7'), W(16, '2.7', '4.1'), W(17, '4.2', '2.6'), W(18, '2.6', '2.2'), W(19, '2.6', '5.1'), W(20, '5.2', '8.G'), W(21, '2.3', '6.1'), W(22, '6.2', '7.A'), W(23, '7.K', '8.G'), ...extra]);
const next = live(astable())!; const lit: boolean[] = []; for (let i = 0; i < 4000; i++) lit.push(next(1).sol.iElem['LED1'] > 0.005);
const rises = lit.flatMap((x, i) => i && x && !lit[i - 1] ? [i] : []); assert.ok(rises.length >= 4, 'la LED clignote');
near((rises[3] - rises[1]) / 2 * 0.001, 0.693 * (10e3 + 2 * 47e3) * 10e-6, 0.02, 'période');
const on = lit.slice(rises[1], rises[2]).filter(Boolean).length / (rises[2] - rises[1]); near(on, 57 / 104, 0.02, 'rapport cyclique');
assert.ok(!Object.keys(next(1).sol.iElem).some(k => k.startsWith('U1')), 'éléments internes masqués');
const dc = simulate(astable()); assert.ok(dc.warnings.some(w => w.includes('oscille'))); assert.ok(!dc.warnings.some(w => w.includes('non simulé')));
const held = astable(); held.wires = held.wires.filter(w => w.id !== 13).concat(W(30, '2.4', '8.G')); const h = live(held)!; assert.ok(h(2000).sol.iElem['LED1'] < 0.001, 'RESET à la masse : sortie basse');
assert.equal(live(led), null); assert.match(toSpice(astable()), /NE555\) non exporté/); assert.doesNotMatch(toSpice(astable()), /U1\.r/);
const trace = solveTransient(buildNetlist(astable()), 2, 2000); const out = buildNetlist(astable()).pinNode.get('2.3')!; assert.ok(trace.v.some(v => v[out] > 7) && trace.v.slice(100).some(v => v[out] < 1), 'tracé temporel');
console.log('tests simulation OK');
