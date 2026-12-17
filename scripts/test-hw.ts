import assert from 'node:assert/strict';
import { LineSplitter, parseSample, compare, MAX_LINE } from '../src/hw/bridge';
import { Session } from '../src/hw/session';
import { DemoBridge } from '../src/hw/transports';

// Découpage : paquets coupés, \r\n, lignes vides
const sp = new LineSplitter();
assert.deepEqual(sp.push('V=1.'), []); assert.deepEqual(sp.push('5\r\nV=2'), ['V=1.5']); assert.deepEqual(sp.push('\n\n'), ['V=2']);
assert.deepEqual(sp.push('a\rb\n'), ['a', 'b']);
// Mémoire : flux sans fin de ligne ne s'accumule pas
const big = new LineSplitter(); big.push('x'.repeat(MAX_LINE + 10)); assert.deepEqual(big.push('\nok\n'), ['ok']);
// Analyse
assert.deepEqual(parseSample('A0=512 A1=3.3'), { A0: 512, A1: 3.3 });
assert.deepEqual(parseSample('t:1.2,v:-3.4e1'), { t: 1.2, v: -34 });
assert.deepEqual(parseSample('1.5, 2, 3'), { ch0: 1.5, ch1: 2, ch2: 3 });
assert.deepEqual(parseSample('{"bme280_temp":17.0,"soil_soil":40.5}'), { bme280_temp: 17, soil_soil: 40.5 }); // message JSON du firmware du Studio IoT
assert.equal(parseSample('Hello world'), null); assert.equal(parseSample(''), null); assert.equal(parseSample('1,,x'), null);
// Jumeau numérique
assert.ok(compare(4.9, 5).ok); assert.ok(!compare(3, 5).ok); assert.equal(Math.round(compare(4.5, 5).pct), -10);
// Session + démo
let t = 0; const d = new DemoBridge(); const s = new Session(d, () => (t += 100));
d.onData = c => s.feed(c); // sans timers
d.tick(); d.tick(); d.tick();
assert.equal(s.samples.length, 3); assert.ok(s.channels.has('V') && s.channels.has('T'));
assert.ok(Math.abs(s.latest('V')! - 5 * (1 - Math.exp(-0.3))) < 0.01, 'charge RC à 0.3 s');
assert.match(s.csv(), /^t_ms,V,T\n/); assert.equal(s.csv().trim().split('\n').length, 4);
// Plafonds
for (let i = 0; i < 6000; i++) s.feed(`V=${i}\n`); assert.equal(s.samples.length, 5000); assert.equal(s.lines.length, 500);
// Envoi refusé si non connecté ; envoi OK si ouvert
await assert.rejects(() => s.send('V=3'));
const s2 = new Session(new DemoBridge()); await s2.connect(); assert.ok(s2.open); await s2.send('V=3'); assert.equal(s2.lines.at(-1)!.dir, 'tx'); await s2.disconnect(); assert.ok(!s2.open);
// Échec d'ouverture : erreur remontée, pas d'exception
const bad = { kind: 'serial', onData() {}, onClose() {}, open: async () => { throw new Error('refusé'); }, close: async () => {}, write: async () => {} } as any;
const s3 = new Session(bad); await s3.connect(); assert.equal(s3.error, 'refusé'); assert.ok(!s3.open);
console.log('tests matériel OK');
