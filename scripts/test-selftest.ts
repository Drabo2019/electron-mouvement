// « Tester mon circuit » : chaque montage reçoit ses défauts attendus (calculés à la main), et les montages sains n'en ont aucun.
import assert from 'node:assert/strict';
import { connect, addPart, type Circuit } from '../src/core/circuit';
import { fromNetlist } from '../src/core/netlist';
import { selfTest } from '../src/core/selftest';
import type { State } from '../src/core/behaviour';
import { changes, entry, record } from '../src/core/testlog';
import type { State } from '../src/core/behaviour';
import { changes, entry, record } from '../src/core/testlog';
import { sample } from '../src/core/sample';
import { sample555 } from '../src/core/sample555';
import { sampleRelay } from '../src/core/sampleRelay';
import { OPAMP_IDS, sampleOpamp } from '../src/core/sampleOpamp';

const net = (s: string) => { const r = fromNetlist(s); assert.deepEqual(r.warnings, []); return r.circuit; };
const bad = (c: Circuit) => selfTest(c).filter(x => x.status === 'fail' || x.status === 'warn').map(x => `${x.status} ${x.code} ${x.args[0] ?? ''}`.trim()).sort();
const expect = (name: string, c: Circuit, want: string[]) => assert.deepEqual(bad(c), [...want].sort(), name);

// montages sains : aucun défaut
for (const [name, c] of [['LED', sample], ['NE555', sample555()], ['relais', sampleRelay()], ...OPAMP_IDS.map(k => [k, sampleOpamp(k)])] as [string, Circuit][]) expect(name, c, []);

const led = (v: string, r: string, extra = '') => net(`title: t
V1 battery ${v} @0,400
R1 resistor ${r} @500,200
D1 led red @900,200
GND1 ground @900,800
V1.+ R1.1
R1.2 D1.A
D1.K GND1
V1.- GND1
${extra}`);

// 9 V, 470 Ω : (9 − 2) / 470 = 15 mA, sain
expect('LED 470', led('9V', '470'), []);
// 24 V, 470 Ω : 47 mA (LED détruite) ; la résistance dissipe 0,047² × 470 = 1,03 W sur 1/4 W
expect('LED 24 V', led('24V', '470'), ['fail ledCurrent D1', 'fail powerOver R1']);
// 9 V, 270 Ω : 25,9 mA (au-dessus de 25 mA) ; R1 dissipe 0,0259² × 270 = 181 mW, plus de 70 % de 1/4 W
expect('LED 270', led('9V', '270'), ['warn ledCurrent D1', 'warn powerHigh R1']);
// pile reliée en direct
expect('court-circuit', led('9V', '470', 'V1.+ GND1'), ['fail sourceShort V1']);

// sans masse : le reste n'est pas calculé
const nog = net(`title: t
V1 battery 9V @0,400
R1 resistor 470 @500,200
V1.+ R1.1
R1.2 V1.-`);
expect('sans masse', nog, ['fail noGround']);
assert.ok(selfTest(nog).some(x => x.code === 'blocked'), 'calculs bloqués sans masse');

// LED à l'envers
expect('LED inversée', net(`title: t
V1 battery 9V @0,400
R1 resistor 470 @500,200
D1 led red @900,200
GND1 ground @900,800
V1.+ R1.1
R1.2 D1.K
D1.A GND1
V1.- GND1`), ['fail ledReversed D1']);

// pièce posée sans fils
expect('pièce isolée', addPart(led('9V', '470'), 'resistor', 'R9', { resistance: '1k' }, [1500, 900]), ['fail unwired R9.1', 'fail unwired R9.2']);
// broche en l'air
expect('broche en l\'air', connect(addPart(led('9V', '470'), 'resistor', 'R9', { resistance: '1k' }, [1500, 900]), 'R9.1', 'R1.1'), ['fail unwired R9.2']);

// défaut visible seulement bouton appuyé : 9 V sur une LED sans résistance
const push = net(`title: t
V1 battery 9V @0,400
S1 button @500,200
D1 led red @900,200
GND1 ground @900,800
V1.+ S1.1
S1.2 D1.A
D1.K GND1
V1.- GND1`);
const pr = selfTest(push);
assert.ok(pr.some(x => x.code === 'ledCurrent' && x.pressed) && pr.some(x => x.code === 'sourceShort' && x.pressed), 'bouton appuyé : ' + JSON.stringify(pr));

// familles choisies : on ne rend que celles demandées
assert.deepEqual([...new Set(selfTest(led('24V', '470'), ['wiring', 'short']).map(x => x.cat))], ['wiring', 'short']);
assert.deepEqual(selfTest(led('9V', '470')).map(x => x.code), ['ok_wiring', 'ok_short', 'ok_power', 'ok_limits']);
console.log('tests « Tester mon circuit » OK');

// ── Fonctionnement attendu ──
const expecting = (c: Circuit, ...e: [string, State, string?][]): Circuit => ({ ...c, expect: e.map(([l, is, b]) => ({ part: c.parts.find(p => p.label === l)!.id, is, when: b ? c.parts.find(p => p.label === b)!.id : 0 })) });
const got = (c: Circuit) => selfTest(c, ['behaviour']).map(k => `${k.code} ${k.args[0]} ${k.exp?.got ?? ''}`.trim()).sort();
const behaves = (name: string, c: Circuit, want: string[]) => assert.deepEqual(got(c), [...want].sort(), name);

behaves('LED allumée', expecting(sample, ['LED1', 'on']), ['expectMet LED1 on']);
behaves('LED attendue éteinte', expecting(sample, ['LED1', 'off']), ['expectFail LED1 on']);
// NE555 : T = 0,693 × (10k + 2 × 47k) × 10 µF = 0,72 s
behaves('clignotant', expecting(sample555(), ['LED1', 'blink']), ['expectMet LED1 blink']);
behaves('clignotant attendu fixe', expecting(sample555(), ['LED1', 'on']), ['expectFail LED1 blink']);
// C1 = 100 µF : période 7,2 s, invisible sur une fenêtre de 2 s
const slow = sample555(); behaves('clignotant lent', expecting({ ...slow, parts: slow.parts.map(p => p.label === 'C1' ? { ...p, props: { capacitance: '100u' } } : p) }, ['LED1', 'blink']), ['expectMet LED1 blink']);
// relais : rien au repos ; bouton maintenu, la bobine colle et la LED s'allume
behaves('relais', expecting(sampleRelay(), ['K1', 'off'], ['LED1', 'off'], ['K1', 'on', 'SW1'], ['LED1', 'on', 'SW1']), ['expectMet K1 off', 'expectMet LED1 off', 'expectMet K1 on', 'expectMet LED1 on']);
behaves('bouton et LED', expecting(push, ['D1', 'off'], ['D1', 'on', 'S1']), ['expectMet D1 off', 'expectMet D1 on']);
behaves('pièce supprimée', { ...sample, expect: [{ part: 999, when: 0, is: 'on' }] }, ['expectGone']);
behaves('sans masse', { ...nog, expect: [{ part: nog.parts[1].id, when: 0, is: 'on' }] }, ['expectUnknown R1']);
assert.deepEqual(selfTest(sample, ['behaviour']), [], 'sans attente : rien');

// ── Historique ──
const at = (c: Circuit, t: number) => entry(selfTest(c), t);
const bad24 = at(led('24V', '470'), 1), good = at(led('9V', '470'), 3);
assert.equal(record(record([], bad24), at(led('24V', '470'), 2)).length, 1, 'même résultat : une seule entrée');
assert.equal(record(record([], bad24), good).length, 2);
assert.deepEqual(changes(bad24, good).fixed.map(k => k.code).sort(), ['ledCurrent', 'powerOver']);
assert.deepEqual(changes(good, bad24).appeared.map(k => k.code).sort(), ['ledCurrent', 'powerOver']);
// masse retirée : les limites ne sont plus calculées, elles ne sont donc pas « corrigées »
const cut = led('24V', '470'), gnd = cut.parts.find(p => p.type === 'ground')!.id;
assert.deepEqual(changes(bad24, at({ ...cut, parts: cut.parts.filter(p => p.id !== gnd), wires: cut.wires.filter(w => w.from?.part !== gnd && w.to?.part !== gnd) }, 4)).fixed, [], 'calcul bloqué : rien de corrigé');
assert.equal(record(Array.from({ length: 20 }, () => bad24), good).length, 20, 'vingt entrées au plus');
// attente changée : l'ancien écart n'est pas « corrigé » ; circuit réparé avec la même attente : il l'est
const wrong = at(expecting(sample, ['LED1', 'off']), 1);
assert.deepEqual(changes(wrong, at(expecting(sample, ['LED1', 'on']), 2)).fixed, []);
const dark = expecting(led('9V', '470'), ['D1', 'on']), open = { ...dark, wires: dark.wires.slice(1) };
assert.ok(changes(at(open, 1), at(dark, 2)).fixed.some(k => k.code === 'expectFail'));
console.log('tests « fonctionnement attendu » et historique OK');
