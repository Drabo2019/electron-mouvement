// MicroPython : le langage compris, les broches pilotées, la PWM (LED, buzzer, servo), l'ADC et l'export Wokwi.
import assert from 'node:assert/strict';
import { BOARDS } from '../src/core/boards';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { codeOf, compileFor, session } from '../src/core/mcu';
import { exportWokwi } from '../src/core/wokwi';

const NONE: ReadonlySet<number> = new Set();
const empty: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
const board = (type: string, py: string) => addPart(empty, type, 'U1', { lang: 'py', py });
const run = (c: Circuit, ms = 100) => session(c).advance(ms, c, NONE);
const near = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const out = (code: string, ms = 100) => { const f = run(board('pico', code), ms); assert.equal(f.e, undefined, f.e); return f.serial; };

// le langage
assert.equal(out('print(7/2, 7//2, -7%3, 2**10, 4/2, 2*1.5, 1<2<3, not [])'), '3.5 3 2 1024 2.0 3.0 True True\n');
assert.equal(out('a, b = 1, 2\na, b = b, a\nprint(a, b, sep="-", end=";")'), '2-1;');
assert.equal(out('t = 3.14159\nn = 5\nprint(f"{t:.2f} V, {n:03d} {n*2} {{}}")'), '3.14 V, 005 10 {}\n');
assert.equal(out('l = [1, 2]\nl.append(3)\nl[-1] += 10\nprint(l, len(l), sum(l), 2 in l, max(l))'), '[1, 2, 13] 3 16 True 13\n');
assert.equal(out('s = 0\nfor i in range(10):\n    if i == 2:\n        continue\n    elif i > 4:\n        break\n    s += i\nprint(s)'), '8\n');
assert.equal(out('for i, x in enumerate(["a", "b"]):\n\tprint(i, x)'), '0 a\n1 b\n');
assert.equal(out('n = 0\ndef plus(k=1):\n    global n\n    n += k\n    return n\nplus()\nplus(k=4)\nprint(n)'), '5\n');
// une variable employée comme indice reste globale dans une fonction
assert.equal(out('i = 0\nj = 1\nl = [0, 0]\ndef f():\n    l[i + j] = 9\nf()\nprint(l)'), '[0, 9]\n');
assert.equal(out('"""Docstring"""\nif __name__ == "__main__":\n    x = (1,\n         2); print(x)'), '(1, 2)\n');
assert.equal(out('try:\n    print("a")\nexcept KeyboardInterrupt:\n    print("b")\nfinally:\n    print("c")'), 'a\nc\n');
const failing = (code: string, expected: RegExp) => assert.match(run(board('pico', code)).e ?? '', expected, code);
failing('x = 1\nprint(y)', /Ligne 2 : « y » n'est pas défini/);
failing('print("v=" + 3)', /str\(\)/);
failing('n = 0\ndef f():\n    n += 1\nf()', /global n/);
failing('print(1/0)', /division par zéro/);
failing('def f():\n    f()\nf()', /récursion/);
failing('x = [0] * 10**9', /liste trop longue/);
// refusés dès l'écriture, avec la ligne
const refused = (code: string, expected: RegExp) => assert.throws(() => compileFor(board('pico', code).parts[0]), expected, code);
refused('x = 1\nclass A:\n    pass', /Ligne 2 : « class »/);
refused('import network', /network/);
refused('while True\n    pass', /Ligne 1 : « : » attendu/);
refused('if 1:\nprint(1)', /bloc indenté/);
refused('d = {}', /dictionnaires/);
refused('print("a)', /guillemet/);
// aucun accès au JavaScript sous-jacent
failing('print(constructor)', /n'est pas défini/);
failing('x = [].constructor', /pas encore pris en charge/);
failing('from machine import Pin\nPin.__proto__', /pas encore pris en charge/);

// le temps : sleep avance l'horloge simulée, une boucle sans sleep ne bloque pas
assert.equal(out('import time\nwhile True:\n    print(time.ticks_ms(), end=" ")\n    time.sleep(0.5)', 1200), '0 500 1000 ');
run(board('pico', 'while True:\n    pass'), 5000);

// programme proposé : la LED intégrée clignote
for (const type of ['pico', 'esp32']) {
  const c = addPart(empty, type, 'U1', { lang: 'py' }); const s = session(c);
  assert.equal(codeOf(c.parts[0]), BOARDS[type].py);
  assert.equal(s.advance(100, c, NONE).leds.size, 1);
  assert.equal(s.advance(500, c, NONE).leds.size, 0);
}
assert.equal(codeOf(addPart(empty, 'uno', 'U1', { lang: 'py' }).parts[0]), BOARDS.uno.code); // pas de MicroPython sur l'Uno

// bouton avec résistance de tirage interne
let k = addPart(board('esp32', 'from machine import Pin\nb = Pin(15, Pin.IN, Pin.PULL_UP)\nled = Pin(2, Pin.OUT)\nwhile True:\n    led.value(not b.value())'), 'button', 'SW1');
k = connect(connect(k, 'U1.D15', 'SW1.1'), 'SW1.2', 'U1.GND');
const kb = session(k);
assert.equal(kb.advance(20, k, NONE).leds.size, 0);
assert.equal(kb.advance(20, k, new Set([k.parts[1].id])).leds.size, 1);

// ADC : le potentiomètre au quart
for (const [type, wiper, code, full] of [['pico', 'GP26', 'ADC(26).read_u16()', 65535], ['pico', 'GP26', 'ADC(0).read_u16()', 65535], ['esp32', 'D32', 'ADC(Pin(32)).read()', 4095]] as const) {
  let c = addPart(board(type, `from machine import Pin, ADC\nprint(${code})`), 'potentiometer', 'P1', { resistance: '10k', pos: '25' });
  c = connect(connect(connect(c, 'P1.1', 'U1.GND'), `P1.2`, `U1.${wiper}`), 'P1.3', 'U1.3V3');
  near(+run(c).serial, full / 4, full / 200);
}
failing('from machine import ADC\nADC(5)', /entrée analogique/);

// PWM : courant moyen d'une LED
const lamp = (set: string) => {
  let c = addPart(addPart(board('esp32', `from machine import Pin, PWM\np = PWM(Pin(4), freq=1000)\np.${set}`), 'resistor', 'R1', { resistance: '470' }), 'led', 'LED1', { color: 'Red' });
  c = connect(connect(connect(c, 'U1.D4', 'R1.1'), 'R1.2', 'LED1.A'), 'LED1.K', 'U1.GND');
  const f = run(c); assert.equal(f.e, undefined, f.e); return (f.r.sol.iElem.LED1 ?? 0) * 1000;
};
const full = lamp('duty_u16(65535)'); assert.ok(full > 1, String(full));
near(lamp('duty_u16(16384)'), full / 4, 0.01); near(lamp('duty(512)'), full / 2, 0.01); near(lamp('deinit()'), 0, 0.001);

// PWM : buzzer à la fréquence demandée, servo à 50 Hz
let bz = connect(connect(addPart(board('pico', 'from machine import Pin, PWM\nfrom time import sleep_ms\nb = PWM(Pin(17))\nb.freq(440)\nb.duty_u16(32768)\nsleep_ms(200)\nb.deinit()'), 'buzzer', 'BZ1'), 'U1.GP17', 'BZ1.+'), 'BZ1.-', 'U1.GND');
const bs = session(bz);
assert.deepEqual(Object.values(bs.advance(100, bz, NONE).buzz), [440]);
assert.deepEqual(bs.advance(200, bz, NONE).buzz, {});
for (const set of ['duty_u16(int(1472 / 20000 * 65535))', 'duty_ns(1472000)']) {
  let sv = addPart(board('pico', `from machine import Pin, PWM\ns = PWM(Pin(16), freq=50)\ns.${set}`), 'servo', 'SV1');
  sv = connect(connect(connect(sv, 'U1.GP16', 'SV1.SIG'), 'SV1.GND', 'U1.GND'), 'SV1.VCC', 'U1.VBUS');
  near(Object.values(run(sv).servos)[0], 90, 1);
}

// export Wokwi
const w = exportWokwi(bz);
assert.deepEqual(w.files.map(f => f.name), ['main.py', 'diagram.json']);
assert.match(w.files[1].text, /"env": "micropython-/);
console.log('tests MicroPython OK');
