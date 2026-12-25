// Sondes de champ proche : sensibilité et résolution des boucles, distance, points chauds, injection.
import assert from 'node:assert/strict';
import { PROBES, harmonicNear, hotSpots, nodeZ, probeLevel, probeLines, probeOf, probeVolt } from '../src/core/probes';
import type { Src } from '../src/core/emc';
import type { Netlist } from '../src/sim/netlist';

const src: Src[] = [{ x: 1000, y: 500, sig: { f0: 1e5, pp: 0.02, mean: 0.01, duty: 0.5, sine: false, rms: 0.014 } }];
const v = (id: string, x = 1000, h = 3, n = 11) => probeVolt(probeOf(id), src, x, 500, h, n, 20e-9, 'bb');
assert.ok(v('h50') > v('h20') && v('h20') > v('h10') && v('h10') > v('h5'), 'grande boucle = plus sensible');
assert.ok(v('h5', 1400) / v('h5') < v('h50', 1400) / v('h50'), 'petite boucle = plus précise');
assert.ok(v('h10', 1000, 10) < v('h10'), 'le niveau baisse avec la hauteur');
assert.ok(v('e') > 0 && v('e', 1400) < v('e'));
assert.ok(probeVolt(probeOf('h10'), src, 1000, 500, 3, 11, 20e-9, 'cu') < v('h10'), 'plan de masse : moins de champ');
assert.equal(harmonicNear(1e5, 1e6, src, 20e-9) % 2, 1, 'rapport cyclique 50 % : harmonique impaire');
assert.ok(probeLines(probeOf('h20'), src, 1000, 500, 3, 1e5, 1e7, 20e-9, 'bb', 9000).length > 40);
assert.equal(PROBES.length, 6);
const slow: Src[] = [{ x: 1000, y: 500, sig: { ...src[0].sig, f0: 1.25 } }];
const lv = (rbw: number) => probeLevel(probeOf('h20'), slow, 1000, 500, 3, 1.25, 800001, 20e-9, 'bb', rbw);
assert.ok(Math.abs(20 * Math.log10(lv(9000) / lv(1000)) - 10 * Math.log10(9)) < 0.5, 'signal lent : la puissance croît avec la RBW');
assert.ok(probeLines(probeOf('h20'), slow, 1000, 500, 3, 1.25, 1e6, 20e-9, 'bb', 9000).some(l => l.v > 0));
const c = { id: 0, parts: [], wires: [] } as never;
assert.deepEqual(hotSpots(c, [{ x: 0, y: 0, v: 2 }, { x: 100, y: 0, v: 1.5 }, { x: 900, y: 0, v: 1 }]).map(q => q.x), [0, 900], 'maxima séparés');
// impédance : 10 kΩ seul au nœud 1 ; nœud 2 tenu par 100 nF → bien moins sensible
const nl = { nodes: 3, elements: [{ kind: 'R', a: 1, b: 0, value: 1e4 }, { kind: 'R', a: 2, b: 0, value: 1e4 }, { kind: 'C', a: 2, b: 0, value: 1e-7 }] } as unknown as Netlist;
const Z = nodeZ(nl, 1e6);
assert.ok(Z[1] > 8000 && Z[1] <= 1e4 && Z[2] < 2, `Z ${Z}`);
console.log('tests sondes OK');
