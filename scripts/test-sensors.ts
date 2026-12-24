// Modules capteurs et afficheurs : chaque module branché sur chaque carte, son programme lit la valeur réglée.
import assert from 'node:assert/strict';
import { autoPlace, autoWire, compare, deriveFromBoard } from '../src/core/breadboard';
import { BOARDS } from '../src/core/boards';
import type { Circuit } from '../src/core/circuit';
import { LIB } from '../src/core/library';
import { session } from '../src/core/mcu';
import { autoPlace as pcbPlace, autoRoute, drc, fitBoard } from '../src/core/pcb';
import { connectDemo } from '../src/core/sensordemos';
import { SENSORS } from '../src/core/sensors';
import { exportKicadSch } from '../src/export/kicad';

const make = (board: string, type: string, props: Record<string, string> = {}): Circuit => connectDemo({ format: 'electronmouvement', version: 1, title: type, nextId: 3, wires: [],
  parts: [{ id: 1, type: board, label: 'B1', props: {}, views: { schematic: { at: [0, 0] } } }, { id: 2, type, label: 'M1', props, views: { schematic: { at: [1500, 0] } } }] } as Circuit, 2);
const run = (c: Circuit, ms = 3000) => { const s = session(c); let f = s.advance(0, c, new Set()); for (let t = 0; t < ms; t += 50) f = s.advance(50, c, new Set()); assert.equal(f.e, undefined, f.e); return f; };
const BOARD_KEYS = ['uno', 'esp32', 'pico', 'stm32'];

// valeur réglée → ce que le programme écrit sur le moniteur série
const EXPECT: Record<string, [Record<string, string>, RegExp]> = {
  dht22: [{ temp: '31.5', hum: '72' }, /31\.5 °C {2}72 %/], ds18b20: [{ temp: '-12.3' }, /-12\.3 °C/], bme280: [{ temp: '19.5', hum: '40', pres: '990' }, /°C : 19\.5\n% : 40\nhPa : 990/],
  bh1750: [{ lux: '740' }, /lux : 740/], mpu6050: [{ tilt: '90', turn: '10' }, /accel Y : 16384\naccel Z : 0\ngyro X : 1310/], max30102: [{ bpm: '100' }, /BPM : (9[6-9]|10[0-4])\n/],
  hcsr04: [{ dist: '57' }, /57\.0 cm/], pir: [{ motion: '1' }, /Mouvement détecté/], irobst: [{ obst: '1' }, /Obstacle/], soil: [{ soil: '100' }, /sol : \d+/], mq2: [{ gas: '50' }, /gaz : \d+/], ldrmod: [{ lux: '0' }, /lumière.*: \d+/], ds3231: [{}, /\d+:\d+:\d+/],
};
for (const board of BOARD_KEYS) for (const type of Object.keys(SENSORS)) {
  const c = make(board, type, EXPECT[type]?.[0]); const f = run(c);
  if (type === 'oled') { const s = f.screens[2]; assert.ok(s?.px && s.px.reduce((a, b) => a + b, 0) > 200, `${board} : OLED vide`); }
  else if (type === 'lcd1602') { const s = f.screens[2]; assert.match(s?.lines?.[0] ?? '', /^Bonjour !/, `${board} : LCD`); assert.match(s!.lines![1], /^\d+ s/); assert.ok(s!.light); }
  else assert.match(f.serial, EXPECT[type][1], `${board} ${type} : ${f.serial.slice(-200)}`);
}

// analogique : la lecture suit la grandeur, dans le bon sens
const adc = (type: string, key: string, v: string) => +/: (\d+)\n$/.exec(run(make('uno', type, { [key]: v })).serial)![1];
assert.ok(adc('soil', 'soil', '0') > adc('soil', 'soil', '100'), 'sol sec : tension plus haute');
assert.ok(Math.abs(adc('mq2', 'gas', '50') - 512) < 30, 'MQ-2 à 50 % : mi-échelle');
assert.ok(adc('ldrmod', 'lux', '20000') < adc('ldrmod', 'lux', '10'), 'LDR : AO baisse quand il fait clair');

// erreurs de câblage : le module ne répond pas, comme en vrai
const cut = (c: Circuit, pin: string): Circuit => ({ ...c, wires: c.wires.filter(w => !(w.from?.part === 2 && w.from.pin === pin)) });
assert.match(run(cut(make('uno', 'dht22'), 'DATA')).serial, /pas de réponse/);
assert.match(run(cut(make('uno', 'dht22'), 'VCC')).serial, /pas de réponse/);
assert.match(run(cut(make('uno', 'oled'), 'SDA')).serial, /OLED introuvable/);
assert.match(run(cut(make('esp32', 'max30102'), 'GND')).serial, /introuvable/);
assert.match(run(make('uno', 'max30102', { finger: '0' })).serial, /Posez un doigt/);
assert.match(run(cut(make('uno', 'ds18b20'), 'DQ')).serial, /-127\.0/);

// plaque, circuit imprimé, KiCad : chaque module
for (const type of Object.keys(SENSORS)) {
  const c = make('uno', type); const bb = autoWire(autoPlace(c).circuit); assert.deepEqual(bb.warnings, [], type); assert.deepEqual(compare(bb.circuit), [], type);
  assert.ok(deriveFromBoard(bb.circuit).wires.length >= c.wires.length, type);
  const only = { ...c, wires: [], parts: c.parts.slice(1).concat({ id: 9, type: 'connector4', label: 'J1', props: {}, views: { schematic: { at: [0, 0] as [number, number] } } }) };
  const r = autoRoute(fitBoard(pcbPlace(only))); assert.deepEqual(drc(r.circuit), [], type);
  const k = exportKicadSch(c); assert.match(k.warnings.join(), /^1 pièce/, type); /* la carte elle-même n'a pas de symbole */ assert.ok(k.text.includes('EM:' + type));
  assert.equal(Object.keys(LIB[type].pins).length, SENSORS[type].pins.length);
}
// deux modules I²C sur le même bus, sur la plaque
let two = make('uno', 'oled'); two = connectDemo({ ...two, nextId: two.nextId + 1, parts: [...two.parts, { id: two.nextId, type: 'bme280', label: 'M2', props: {}, views: { schematic: { at: [1500, 900] } } }] }, two.nextId);
const tb = autoWire(autoPlace(two).circuit); assert.deepEqual(tb.warnings, []); assert.deepEqual(compare(tb.circuit), []);
assert.ok(Object.keys(BOARDS).length);
console.log('tests capteurs et afficheurs OK');
