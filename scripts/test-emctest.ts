// « Tester la CEM » : montages dont le résultat est calculé à la main.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { connect } from '../src/core/circuit';
import { makePart, type CatPart } from '../src/core/catalog';
import { fromNetlist } from '../src/core/netlist';
import { emcTest, type EmcCat } from '../src/core/emctest';
import { sample } from '../src/core/sample';
import { sample555 } from '../src/core/sample555';

const net = (s: string) => { const r = fromNetlist(s); assert.deepEqual(r.warnings, []); return r.circuit; };
const run = (name: string, c: ReturnType<typeof net>, cat: EmcCat) => { const r = emcTest(c, [cat]); console.log(name, cat, JSON.stringify(r.map(x => [x.status, x.code, ...x.args]))); return r; };
const led = net(`title: t
V1 battery 9V @0,400
R1 resistor 470 @500,200
D1 led red @900,200
GND1 ground @900,800
V1.+ R1.1
R1.2 D1.A
D1.K GND1
V1.- GND1`);
const rail = (cap: string) => net(`title: t
V1 battery 9V @0,400
C1 capacitor ${cap} @500,400
R1 resistor 470 @900,200
D1 led red @1300,200
GND1 ground @900,800
V1.+ C1.1
C1.2 GND1
V1.+ R1.1
R1.2 D1.A
D1.K GND1
V1.- GND1`);
const bad = (c: ReturnType<typeof net>, cat: EmcCat) => emcTest(c, [cat]).filter(x => x.status !== 'ok').map(x => `${x.status} ${x.code} ${x.args[0] ?? ''}`.trim()).sort();
const is = (name: string, c: ReturnType<typeof net>, cat: EmcCat, want: string[]) => assert.deepEqual(bad(c, cat), [...want].sort(), `${name} ${cat}`);
const value = (c: ReturnType<typeof net>, cat: EmcCat, code: string) => parseFloat(emcTest(c, [cat]).find(x => x.code === code)!.args[1]);
const near = (got: number, want: number, tol: number, msg: string) => assert.ok(Math.abs(got - want) <= tol, `${msg} : ${got} au lieu de ${want}`);

// Aucun signal qui découpe : rien à émettre
for (const c of [led, rail('100n'), sample]) assert.deepEqual(emcTest(c, ['emission']).map(x => x.code), ['noSwitching'], 'continu');
// ESD +4 kV sur une LED sans protection : I = (4000 − 2) / (330 + 470) = 5 A ; en −4 kV la LED voit 4 kV en inverse
is('LED nue', led, 'esd', ['fail ledPulse D1', 'fail reverseVolt D1']);
near(value(led, 'esd', 'ledPulse'), 5, 0.1, 'courant ESD');
// Un 100 nF absorbe la charge de l'ESD (150 pF × 4 kV = 0,6 µC → ±6 V)
is('LED + 100 nF', rail('100n'), 'esd', []);
// Surge 500 V : I = (509 − 2) / (2 + 470) = 1,07 A ; un 100 nF n'y change rien, 100 µF réduit la tension sans suffire en inverse
is('LED nue', led, 'surge', ['fail ledPulse D1', 'fail reverseVolt D1']);
near(value(led, 'surge', 'ledPulse'), 1.07, 0.03, 'courant surge');
is('LED + 100 µF', rail('100u'), 'surge', ['fail reverseVolt D1']);
// NE555 : la salve dépasse 18 V avec le découplage de l'exemple, le choc de foudre bien plus
assert.ok(bad(sample555(), 'burst').includes('fail overVolt U1'));
assert.ok(value(sample555(), 'surge', 'overVolt') > 300);
// valeur stable quand on affine le pas : à 2000 pas, une inversion fictive de 28,5 V apparaissait sur la LED
assert.ok(!bad(sample555(), 'surge').includes('fail reverseVolt LED1'));
assert.ok(bad(sample555(), 'esd').length === 0);

// 100 Ω en série + TVS 12 V (mission « TVS ») : protégé contre les trois essais
const allCat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts] as CatPart[];
const tvCat = allCat.find(p => p.id === 'TVS-UNI')!;
let tvs = makePart(net(`title: t
V1 battery 9V @0,400
R9 resistor 100 @300,200
R1 resistor 470 @600,200
D1 led red @900,200
GND1 ground @900,800
V1.+ R9.1
R9.2 R1.1
R1.2 D1.A
D1.K GND1
V1.- GND1`), tvCat, [600, 400]);
const q = tvs.parts.find(p => p.props.sym === 'tvs')!.label;
tvs = connect(connect(tvs, `${q}.2`, 'R1.1'), `${q}.1`, 'GND1.G');
for (const cat of ['esd', 'burst', 'surge'] as const) is('TVS + 100 Ω', tvs, cat, []);
// La même TVS sans résistance : au choc de foudre elle encaisse (500 − 13) / 2,3 ≈ 200 A, au-delà de ce qu'une petite TVS supporte
let bare = makePart(led, tvCat, [600, 400]); const b = bare.parts.find(p => p.props.sym === 'tvs')!.label;
bare = connect(connect(bare, `${b}.2`, 'V1.+'), `${b}.1`, 'GND1.G');
assert.ok(bad(bare, 'surge').some(x => x.startsWith('warn tvsOverload')), JSON.stringify(bad(bare, 'surge')));

assert.deepEqual(emcTest(net(`title: t
V1 battery 9V @0,400
R1 resistor 470 @500,200
V1.+ R1.1
R1.2 V1.-`), ['esd']).map(x => x.code).filter(c => c !== 'ok_esd'), ['noGround']);
// CI : un capteur alimenté directement. Sans condensateur la RF reste sur le rail ; avec 100 nF, à 150 kHz :
// Z = 10,6 Ω ∥ 100 µH (94 Ω) ≈ 12 Ω, derrière 150 Ω + 100 nF → 7,64 × 12 / |150 − j22,6| ≈ 0,60 V ; 10 µF : quelques mV
const sensor = (cap: string) => net(`title: t
V1 battery 5V @0,400
${cap ? `C1 capacitor ${cap} @500,400\n` : ''}DS1 ds18b20 @900,400
GND1 ground @900,800
${cap ? 'V1.+ C1.1\nC1.2 GND1\n' : ''}V1.+ DS1.VCC
DS1.GND GND1
V1.- GND1`);
const ripple = (cap: string) => { const r = run(`capteur ${cap}`, sensor(cap), 'ci').find(x => x.code === 'ciDisturb'); return r ? { status: r.status, f: r.args[3] } : null; };
assert.equal(ripple('')!.status, 'fail');
assert.equal(ripple('100n')!.status, 'warn');
assert.equal(ripple('10u'), null);
assert.equal(value(sensor(''), 'ri', 'riPickup'), 764);
assert.deepEqual(bad(sensor('100n'), 'ri'), []);
run('555', sample555(), 'ci'); run('555', sample555(), 'ri');
assert.deepEqual(emcTest(led, ['ci', 'ri']).map(x => x.code).filter(c => !c.startsWith('ok_')), ['noSensitive', 'noSensitive']);
console.log('tests « Tester la CEM » OK');
