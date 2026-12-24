// Résultats attendus (calculés à la main) sur le schéma, la plaque à bandes, la plaque cuivrée et après bascule de l'une à l'autre.
import assert from 'node:assert/strict';
import { compare, deriveFromBoard, setSupport, type Sub } from '../src/core/breadboard';
import type { Circuit } from '../src/core/circuit';
import { fromNetlist } from '../src/core/netlist';
import { sample } from '../src/core/sample';
import { sample555 } from '../src/core/sample555';
import { sampleEsp32 } from '../src/core/sampleEsp32';
import { OPAMP_IDS, sampleOpamp, type OpampId } from '../src/core/sampleOpamp';
import { sampleRelay } from '../src/core/sampleRelay';
import { sync } from '../src/core/sync';
import { PROJECTS } from '../src/learn/projects';
import { live, simulate } from '../src/sim';
import { buildNetlist } from '../src/sim/netlist';
import { stepper } from '../src/sim/solver';

const id = (c: Circuit, label: string) => c.parts.find(p => p.label === label)!.id;
const volts = (c: Circuit, pin: string, down = false) => { const [l, p] = pin.split('.'); return simulate(c, new Set(down ? c.parts.filter(q => q.type === 'button').map(q => q.id) : [])).pinV[`${id(c, l)}.${p}`]; };
const mA = (c: Circuit, label: string, down = false) => (simulate(c, new Set(down ? c.parts.filter(q => q.type === 'button').map(q => q.id) : [])).sol.iElem[label] ?? 0) * 1000;
const close = (x: number, want: number, tol: number, what: string) => assert.ok(Math.abs(x - want) <= tol, `${what} : ${x.toFixed(3)} au lieu de ${want}`);
const at = (c: Circuit, pos: string): Circuit => ({ ...c, parts: c.parts.map(p => p.type === 'potentiometer' ? { ...p, props: { ...p.props, pos } } : p) });
// clignotements de LED1 : fréquence mesurée sur 6 s
const hertz = (c: Circuit) => { const run = live(c)!; let n = 0, on = false; for (let t = 0; t < 6000; t++) { const now = (run(1).sol.iElem.LED1 ?? 0) > 0.003; if (now && !on) n++; on = now; } return n / 6; };

// Ce que chaque circuit doit faire, quel que soit le support.
const checks: Record<string, (c: Circuit) => void> = {
  led: c => close(mA(c, 'LED1'), (9 - 2) / 470 * 1000, 0.6, 'LED 470 Ω'),
  '555': c => { const r = (l: string) => parseFloat(c.parts.find(p => p.label === l)!.props.resistance) * 1000, f = parseFloat(c.parts.find(p => p.label === 'C1')!.props.capacitance) * 1e-6; close(hertz(c), 1.44 / ((r('R2') + 2 * r('R3')) * f), 0.25, 'NE555 (Hz)'); },
  relay: c => { assert.ok(mA(c, 'LED1') < 0.1, 'relais au repos'); assert.ok(mA(c, 'LED1', true) > 3, 'relais collé'); },
  'aop-inv': c => close(volts(c, 'U1.3'), -4.7, 0.05, 'inverseur'),
  'aop-noninv': c => close(volts(c, 'U1.3'), 5.7, 0.05, 'non inverseur'),
  'aop-follower': c => close(volts(c, 'U1.3'), 3, 0.05, 'suiveur'),
  'aop-sum': c => close(volts(c, 'U1.3'), -3, 0.05, 'additionneur'),
  'aop-diff': c => close(volts(c, 'U1.3'), 2, 0.05, 'soustracteur'),
  'aop-int': c => { close(volts(c, 'U1.3', true), 0, 0.05, 'intégrateur, remise à zéro'); close(volts(c, 'U1.3'), -10.5, 0.1, 'intégrateur, saturé au repos'); // et la rampe : −V·t/(R·C) = −1 V par ms
    const nl = buildNetlist(c), next = stepper(nl, 1e-5), down = new Set(c.parts.filter(p => p.type === 'button').map(p => p.id)), out = nl.pinNode.get(`${id(c, 'U1')}.3`)!;
    for (let i = 0; i < 500; i++) next(down); let v = 0; for (let i = 0; i < 500; i++) v = next().sol.v[out]; close(v, -5, 0.2, 'intégrateur, 5 ms après le bouton'); },
  'aop-cmp': c => { assert.ok(mA(at(c, '30'), 'LED1') > 3, 'comparateur à 30 %'); assert.ok(mA(at(c, '70'), 'LED1') < 0.1, 'comparateur à 70 %'); },
  'led-ohm': c => close(mA(c, 'LED1'), (9 - 2) / 470 * 1000, 0.6, 'LED 470 Ω'),
  'button-led': c => { assert.ok(mA(c, 'LED1') < 0.1); close(mA(c, 'LED1', true), 14.9, 0.6, 'bouton enfoncé'); },
  'pot-divider': c => assert.ok(mA(at(c, '100'), 'LED1') !== mA(at(c, '0'), 'LED1'), 'potentiomètre sans effet'),
};
const builders: [string, () => Circuit][] = [
  ['led', () => sample], ['555', sample555], ['relay', sampleRelay], ['esp32', sampleEsp32],
  ...OPAMP_IDS.map(k => [k, () => sampleOpamp(k as OpampId)] as [string, () => Circuit]),
  ...PROJECTS.flatMap(p => 'net' in p.src ? [[p.id, () => fromNetlist((p.src as { net: string }).net).circuit] as [string, () => Circuit]] : []),
];
for (const [name, build] of builders) {
  const fresh = build(); const check = checks[name] ?? (() => {});
  const start = sync(structuredClone({ ...fresh, wires: fresh.wires.filter(w => w.view === 'schematic') }), 'schematic');
  check(start);
  let c = start;
  for (const sub of ['bb', 'cu', 'bb'] as Sub[]) {
    if (((c.bench as { sub?: Sub } | undefined)?.sub ?? 'bb') !== sub) c = sync(setSupport(c, sub), 'breadboard'); // comme le bouton « À bandes / Cuivrée »
    assert.deepEqual(compare(c), [], `${name} ${sub} : la plaque diffère du schéma`);
    const real = deriveFromBoard(c);
    try { check(real); } catch (e) { throw new Error(`${name} sur ${sub} : ${(e as Error).message}`); }
    // chaque broche a la même tension sur la plaque que sur le schéma
    const a = simulate(start).pinV, b = simulate(real).pinV;
    for (const p of start.parts) for (const [k, v] of Object.entries(a)) if (k.startsWith(p.id + '.')) close(b[k] ?? 0, v, 0.05, `${name} ${sub} ${p.label}.${k.split('.')[1]}`);
  }
}
console.log(`✓ ${builders.length} circuits : valeurs attendues sur schéma, plaque à bandes et plaque cuivrée`);
