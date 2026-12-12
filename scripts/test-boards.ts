// Cartes programmables : le programme pilote le circuit, lit les boutons, et le projet s'exporte vers Wokwi.
import assert from 'node:assert/strict';
import { BOARDS } from '../src/core/boards';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { LIB } from '../src/core/library';
import { compileFor, session } from '../src/core/mcu';
import { compare, autoPlace, autoWire } from '../src/core/breadboard';
import { sampleEsp32 } from '../src/core/sampleEsp32';
import { nextStep } from '../src/core/steps';
import { exportWokwi } from '../src/core/wokwi';
import { exportKicadSch } from '../src/export/kicad';
import { simulate } from '../src/sim';

const NONE: ReadonlySet<number> = new Set();
// le programme proposé par chaque carte se compile et fait clignoter sa LED intégrée
for (const type of Object.keys(BOARDS).filter(t => !BOARDS[t].noSim)) { // le PIC n'est pas simulé (test-step6.ts)
  const c = addPart({ format: 'electronmouvement', version: 1, title: type, parts: [], wires: [], nextId: 1 }, type, 'U1');
  compileFor(c.parts[0]);
  const s = session(c);
  assert.deepEqual([...s.advance(100, c, NONE).leds], [1], type);
  const off = s.advance(500, c, NONE); assert.equal(off.leds.size, 0, type); assert.match(off.serial, /allumé\néteint\n/);
  assert.equal(Object.keys(LIB[type].pins).length, BOARDS[type].left.length + BOARDS[type].right.length, 'broches uniques');
}

// l'exemple ESP32 : les deux LED alternent, courant correct
const c = sampleEsp32(); const s = session(c);
const ma = (f: ReturnType<typeof s.advance>, l: string) => (f.r.sol.iElem[l] ?? 0) * 1000;
const a = s.advance(100, c, NONE); assert.ok(ma(a, 'LED1') > 0.8 && ma(a, 'LED1') < 2 && Math.abs(ma(a, 'LED2')) < 0.001, `${ma(a, 'LED1')}`);
const b = s.advance(500, c, NONE); assert.ok(ma(b, 'LED2') > 2 && ma(b, 'LED2') < 4 && Math.abs(ma(b, 'LED1')) < 0.001, `${ma(b, 'LED2')}`);
assert.equal(a.e, undefined);
assert.equal(nextStep(c, 'schematic').k, 'step_sim');
assert.deepEqual(compare(autoWire(autoPlace(c).circuit).circuit), []);
assert.match(exportKicadSch(c).warnings.join(), /1 pièce/);

// LED sans résistance : avertissement de courant
const raw = connect(connect(addPart(addPart({ ...c, parts: [], wires: [], nextId: 1 }, 'uno', 'UNO1', { code: 'void setup(){pinMode(8,OUTPUT);digitalWrite(8,HIGH);}\nvoid loop(){}' }), 'led', 'LED1'), 'UNO1.D8', 'LED1.A'), 'LED1.K', 'UNO1.GND');
assert.match(session(raw).advance(10, raw, NONE).r.warnings.join('\n'), /UNO1\.D8 : \d+ mA/);

// bouton avec tirage interne
const code = 'void setup(){pinMode(15,INPUT_PULLUP);pinMode(2,OUTPUT);}\nvoid loop(){digitalWrite(2,digitalRead(15)==LOW);delay(5);}';
let k: Circuit = addPart(addPart({ ...c, parts: [], wires: [], nextId: 1 }, 'esp32', 'ESP1', { code }), 'button', 'SW1');
k = connect(connect(k, 'ESP1.D15', 'SW1.1'), 'SW1.2', 'ESP1.GND');
const sw = k.parts[1].id; const kb = session(k);
assert.equal(kb.advance(20, k, NONE).leds.size, 0);
assert.equal(kb.advance(20, k, new Set([sw])).leds.size, 1);
assert.equal(kb.advance(20, k, new Set()).leds.size, 0);
assert.ok(simulate(k).warnings.every(w => !w.includes('mA')));

// export Wokwi : types, noms de broches, masses réunies
const w = exportWokwi(c); assert.deepEqual(w.warnings, []);
assert.deepEqual(w.files.map(f => f.name), ['sketch.ino', 'diagram.json']);
const d = JSON.parse(w.files[1].text);
assert.deepEqual(d.parts.map((p: any) => p.type), ['wokwi-esp32-devkit-v1', 'wokwi-resistor', 'wokwi-led', 'wokwi-resistor', 'wokwi-led']);
const links = d.connections.map((x: string[]) => [x[0], x[1]].sort().join(' '));
for (const l of ['esp1_1:D2 r1_2:1', 'led1_3:A r1_2:2', 'esp1_1:D4 r2_4:1', 'led2_5:A r2_4:2']) assert.ok(links.includes(l), l);
assert.equal(d.connections.filter((x: string[]) => x[2] === 'black').length, 2);
assert.ok(d.connections.some((x: string[]) => x[1] === '$serialMonitor:RX'));
assert.match(w.files[0].text, /#define LED2 4/);
console.log('tests cartes OK');
