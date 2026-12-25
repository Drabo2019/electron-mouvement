// « Tester mon circuit » : chaque montage reçoit ses défauts attendus (calculés à la main), et les montages sains n'en ont aucun.
import assert from 'node:assert/strict';
import { connect, addPart, type Circuit } from '../src/core/circuit';
import { fromNetlist } from '../src/core/netlist';
import { selfTest } from '../src/core/selftest';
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
