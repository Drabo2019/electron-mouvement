// Appareils de mesure : chaque résultat est comparé à la valeur attendue par la théorie.
import assert from 'node:assert/strict';
import { TDIVS, acquire, autoset, findTrigger, mathTrace, periodic, view } from '../src/core/scope';
import { capacitance, capture, column, genValue, withBench, type Gen } from '../src/sim/capture';
import { cycleMinMax, dmmShow, track, type DmmMem } from '../src/core/measure';
import { ACCS, antennaFactor, loopField } from '../src/core/saacc';
import { trace } from '../src/core/emc';
import type { Element, Netlist } from '../src/sim/netlist';

const near = (a: number, b: number, tol: number, what: string) => assert.ok(Math.abs(a - b) <= tol, `${what} : ${a} au lieu de ${b}`);
const net = (nodes: number, elements: Partial<Element>[]) => ({ nodes, elements: elements.map((e, i) => ({ label: 'E' + i, partId: i, ...e })), relays: [], gates: [], opamps: [], bjts: [], fets: [], thys: [], switches: [], timers: [], pinNode: new Map(), warnings: [] }) as unknown as Netlist;

// générateur sinus 1 kHz, 2 V crête à vide, sur 1 MΩ (nœud 1) ; diviseur par deux au nœud 2
const g: Gen = { wave: 'sine', f: 1000, amp: 2, off: 0, tr: 20e-9 };
const nl = withBench(net(3, [{ kind: 'R', a: 1, b: 2, value: 1e5 }, { kind: 'R', a: 2, b: 0, value: 1e5 }]), { gen: { node: 1, g } });

// déclenchement : front montant à 1 V, placé au centre de l'écran ; front descendant ; mode Normal sans front
for (const slope of ['rise', 'fall'] as const) {
  const a = acquire(nl, [1, 2], { tdiv: 2e-4, src: 'ch1', mode: 'auto', slope, level: 1, hpos: 0 }, true); assert.equal(a.status, 'trig');
  const w = view(a, 2e-4, 0), mid = w.t.findIndex(t => t >= 1e-3);
  near(w.raw[0]![mid], 1, 0.05, `niveau au centre (${slope})`); assert.equal(w.raw[0]![mid + 5] > w.raw[0]![mid - 5], slope === 'rise', 'sens du front');
  near(w.raw[1]![mid] / w.raw[0]![mid], 0.5, 0.01, 'diviseur');
}
assert.equal(acquire(nl, [1, 2], { tdiv: 2e-4, src: 'ch1', mode: 'norm', slope: 'rise', level: 5, hpos: 0 }, true).status, 'wait');
assert.equal(acquire(nl, [1, 2], { tdiv: 2e-4, src: 'ch1', mode: 'auto', slope: 'rise', level: 5, hpos: 0 }, true).status, 'auto');
assert.equal(acquire(nl, [1, 2], { tdiv: 2e-4, src: 'off', mode: 'auto', slope: 'rise', hpos: 0 }, true).status, 'free');
// position horizontale : le point de déclenchement se déplace de 2 divisions vers la droite
const h = view(acquire(nl, [1], { tdiv: 2e-4, src: 'ch1', mode: 'auto', slope: 'rise', level: 0, hpos: 2 }, true), 2e-4, 2);
near(h.raw[0]![h.t.findIndex(t => t >= 7 * 2e-4)], 0, 0.1, 'position horizontale');
// STOP : la mémoire se relit à une base de temps plus rapide
const mem = acquire(nl, [1], { tdiv: 2e-4, src: 'ch1', mode: 'auto', slope: 'rise', level: 0, hpos: 0 }, true); assert.ok(view(mem, 2e-5, 0).raw[0]!.length === 500);
assert.equal(findTrigger([0, 1, 2], [1, 1, 1], 1, 'rise', 0, 2), null);

// périodes, fréquence et AUTOSET
const p = periodic(nl, 1, 0, true); near(p.f, 1000, 2, 'fréquence'); near(p.duty, 0.5, 0.02, 'rapport cyclique');
const au = autoset(nl, [1, 2], true); assert.ok(TDIVS.includes(au.tdiv)); assert.equal(au.tdiv, 2e-4, 'deux périodes à l\'écran'); assert.equal(au.v[0], 2); assert.equal(au.v[1], 1); assert.deepEqual(au.p, [2, -2]);
assert.deepEqual(mathTrace([3, 4], [1, 1], 'sub'), [2, 3]); assert.deepEqual(mathTrace([3], [2], 'mul'), [6]); assert.equal(mathTrace([1], null, 'add'), null);

// générateur : rapport cyclique 25 %, dent de scie, continu, bruit borné et reproductible
const q = (wave: Gen['wave'], duty?: number) => Array.from({ length: 1000 }, (_, i) => genValue({ wave, f: 1000, amp: 1, off: 0.5, tr: 0, duty }, i * 1e-6 + 5e-7));
near(q('square', 0.25).filter(v => v > 0.5).length / 1000, 0.25, 0.005, 'rapport cyclique'); near(q('tri', 0.99)[495], 0.5, 0.02, 'dent de scie à mi-course');
assert.ok(q('dc').every(v => v === 0.5)); const nz = q('noise'); assert.ok(nz.every(v => v >= -0.5 && v <= 1.5) && new Set(nz).size > 15); assert.deepEqual(nz, q('noise'));
// sortie chargée par 50 Ω : la moitié de la tension à vide
const half = capture(withBench(net(2, [{ kind: 'R', a: 1, b: 0, value: 50 }]), { gen: { node: 1, g } }), 2e-3, 200);
near(Math.max(...column(half, 1)), 1, 0.01, 'charge 50 Ω');

// capacimètre : 100 nF, 470 µF, 100 nF avec 10 kΩ en parallèle, rien, court-circuit
const C = (value: number, extra: Partial<Element>[] = []) => capacitance(net(2, [{ kind: 'C', a: 1, b: 0, value }, ...extra]), 1, 0);
near(C(1e-7), 1e-7, 2e-9, '100 nF'); near(C(4.7e-4), 4.7e-4, 1e-5, '470 µF'); near(C(1e-7, [{ kind: 'R', a: 1, b: 0, value: 1e4 }]), 1e-7, 3e-9, '100 nF // 10 kΩ');
assert.ok(capacitance(net(2, [{ kind: 'R', a: 1, b: 0, value: 1e6 }]), 1, 0) < 1e-10); assert.ok(isNaN(C(1e-7, [{ kind: 'R', a: 1, b: 0, value: 1 }])));

// multimètre : MIN/MAX et REL
let m: DmmMem = cycleMinMax({}); for (const x of [3, 5, 2]) m = track(m, x);
assert.equal(dmmShow(m, 2).x, 5); m = cycleMinMax(m); assert.equal(dmmShow(m, 2).x, 2); m = cycleMinMax(m); assert.equal(m.mm, undefined);
assert.equal(dmmShow({ rel: 3 }, 5).x, 2);

// analyseur : facteur d'antenne, champ d'une boucle (×3,3 plus fort à 3 m), plancher relevé par l'atténuateur
assert.equal(ACCS.length, 5); near(antennaFactor(100e6), 11, 0.01, 'AF 100 MHz'); near(antennaFactor(10e6), 18, 0.01, 'AF borné');
near(loopField(1e-3, 100e6, 1e-4, 10), 2.63e-6, 1e-8, 'champ'); near(loopField(1, 1e8, 1e-4, 3) / loopField(1, 1e8, 1e-4, 10), 10 / 3, 1e-9, 'distance');
const floor = (att: number) => Math.max(...trace([], 0, 1e5, 1e7, 9000, 50, () => att).map(x => x.pk));
near(floor(20) - floor(0), 20, 1e-9, 'atténuateur');
console.log('appareils de mesure : ok');
