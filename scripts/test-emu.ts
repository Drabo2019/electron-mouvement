// Émulation réelle : un .hex compilé par arduino-cli sur l'Uno, le vrai MicroPython sur le Pico.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { ChipIo } from '../src/core/chip';
import { addPart, type Circuit } from '../src/core/circuit';
import { isReal, loadEngine, MICROPYTHON } from '../src/core/engines';
import { parseHex, parseUf2 } from '../src/core/firmware';
import { session } from '../src/core/mcu';

const file = (p: string) => readFileSync(new URL(p, import.meta.url));
const empty: Circuit = { format: 'electronmouvement', version: 1, title: 'emu', parts: [], wires: [], nextId: 1 };

// fichiers abîmés refusés
assert.throws(() => parseHex(':0100000000FE\n:00000001FF', 100), /somme/);
assert.throws(() => parseHex('bonjour', 100), /illisible/);
assert.throws(() => parseUf2(new Uint8Array(512)), /illisible/);

function watch(volts: Record<number, number> = {}) {
  const seen = { serial: '', pins: new Map<number, string>(), leds: [] as string[] };
  const io: ChipIo = {
    mode: (n, m) => seen.pins.set(n, `in${m}`),
    pwm: (n, duty, hz) => { seen.pins.set(n, `${duty} ${hz}`); if (n === 13 || n === 25) seen.leds.push(String(duty)); },
    volts: n => volts[n], print: t => { seen.serial += t; },
  };
  return { io, seen, volts };
}

// Uno : GPIO, tirage, PWM, impulsion de servo, ADC, port série
{
  const c = addPart(empty, 'uno', 'UNO1', { fw: file('fixtures/avr-test.hex').toString() });
  assert.ok(isReal(c.parts[0]));
  const engine = await loadEngine(c.parts[0]);
  const w = watch({ 14: 2.5 }); const chip = engine(w.io);
  for (let i = 0; i < 120; i++) chip.advance(5);
  assert.match(w.seen.serial, /^pret\n1 51[12]\n/, w.seen.serial);
  assert.deepEqual(w.seen.leds.slice(0, 4), ['1', '0', '1', '0']);
  const [duty, hz] = w.seen.pins.get(6)!.split(' ').map(Number); assert.ok(Math.abs(duty - 64 / 255) < 0.01 && hz > 970 && hz < 985, `PWM ${duty} ${hz}`);
  assert.equal(w.seen.pins.get(9), '0.05 50');
  assert.equal(w.seen.pins.get(2), 'in2');
  w.volts[2] = 0; w.seen.serial = '';
  for (let i = 0; i < 80; i++) chip.advance(5);
  assert.match(w.seen.serial, /0 51[12]\n/, 'bouton appuyé');
  // dans le circuit : la LED intégrée clignote et le moniteur série suit
  const s = session(c, new Map([[1, engine]]));
  assert.deepEqual([...s.advance(60, c, new Set()).leds], [1]);
  const f = s.advance(100, c, new Set()); assert.equal(f.leds.size, 0); assert.match(f.serial, /pret/); assert.equal(f.e, undefined);
}

// Pico : MicroPython démarre, reçoit le script et le fait tourner
{
  const code = 'from machine import Pin, ADC, PWM\nfrom time import sleep\nled = Pin(25, Pin.OUT)\nb = Pin(2, Pin.IN, Pin.PULL_UP)\np = PWM(Pin(6))\np.freq(1000)\np.duty_u16(16384)\nprint("pret", sum(range(10)))\nwhile True:\n    led.on()\n    sleep(0.1)\n    led.off()\n    sleep(0.1)\n    print(b.value(), ADC(26).read_u16() >> 6)\n';
  const c = addPart(empty, 'pico', 'PICO1', { lang: 'py', py: code, real: '1' });
  assert.ok(isReal(c.parts[0]));
  const engine = await loadEngine(c.parts[0], async () => new Uint8Array(file(`../public/${MICROPYTHON}`)));
  const w = watch({ 26: 1.65 }); const chip = engine(w.io);
  const start = Date.now();
  for (let i = 0; i < 1200 && (w.seen.serial.match(/\n/g)?.length ?? 0) < 3; i++) chip.advance(5);
  console.log(`Pico : ${Date.now() - start} ms de calcul`);
  assert.match(w.seen.serial, /^pret 45\n1 51[12]\n/, JSON.stringify(w.seen.serial));
  assert.deepEqual(w.seen.leds.slice(0, 3), ['1', '0', '1']);
  const [duty, hz] = w.seen.pins.get(6)!.split(' ').map(Number); assert.ok(Math.abs(duty - 0.25) < 0.01 && Math.abs(hz - 1000) < 5, `PWM ${duty} ${hz}`);
}
console.log('émulation : ok');
