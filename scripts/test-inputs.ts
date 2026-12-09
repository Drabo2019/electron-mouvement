// Entrées et PWM : analogRead, analogWrite, tone, Servo, potentiomètre, buzzer, servomoteur, et les missions de programmation.
import assert from 'node:assert/strict';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { session } from '../src/core/mcu';
import { MISSIONS, progress } from '../src/core/missions';
import { compare, autoPlace as bbPlace, autoWire } from '../src/core/breadboard';
import { autoPlace, autoRoute, drc, fitBoard } from '../src/core/pcb';
import { SketchError, compile } from '../src/core/sketch';
import { exportWokwi } from '../src/core/wokwi';
import { exportKicadSch } from '../src/export/kicad';

const NONE: ReadonlySet<number> = new Set();
const empty: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
const board = (type: string, code: string) => addPart(empty, type, 'U1', { code });
const run = (c: Circuit, ms = 100) => session(c).advance(ms, c, NONE);
const near = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

// analogRead : chaque carte a sa résolution et ses broches ; le potentiomètre fait diviseur
for (const [type, supply, wiper, pin, full] of [['uno', '5V', 'A0', 'A0', 1023], ['esp32', '3V3', 'D32', '32', 4095], ['pico', '3V3', 'GP26', '26', 1023]] as const) {
  let c = addPart(board(type, `void setup(){Serial.println(analogRead(${pin}));}\nvoid loop(){}`), 'potentiometer', 'P1', { resistance: '10k', pos: '25' });
  c = connect(connect(connect(c, 'P1.1', 'U1.GND'), 'P1.2', `U1.${wiper}`), 'P1.3', `U1.${supply}`);
  near(+run(c).serial, full / 4, full / 200);
}
assert.match(run(board('uno', 'void setup(){analogRead(8);}\nvoid loop(){}')).e!, /Ligne 1 : la broche 8 n'a pas d'entrée analogique/);

// analogWrite : le courant moyen suit le rapport cyclique, LED comprise
const lamp = (duty: number, pin = 9) => {
  let c = addPart(addPart(board('uno', `void setup(){pinMode(${pin},OUTPUT);analogWrite(${pin},${duty});}\nvoid loop(){}`), 'resistor', 'R1', { resistance: '470' }), 'led', 'LED1', { color: 'Red' });
  c = connect(connect(connect(c, `U1.D${pin}`, 'R1.1'), 'R1.2', 'LED1.A'), 'LED1.K', 'U1.GND');
  const f = run(c); return { ma: (f.r.sol.iElem.LED1 ?? 0) * 1000, w: f.r.warnings.join('\n') };
};
const full = lamp(255).ma; assert.ok(full > 5 && full < 8, String(full));
near(lamp(64).ma, full * 64 / 255, 0.01); near(lamp(0).ma, 0, 0.001);
assert.match(lamp(64, 8).w, /la broche 8 n'a pas de PWM/); near(lamp(200, 8).ma, full, 0.01);

// tone : le buzzer sonne à la bonne fréquence, s'arrête après la durée, et reste muet en continu
const bell = (code: string) => connect(connect(addPart(board('uno', code), 'buzzer', 'BZ1'), 'U1.D8', 'BZ1.+'), 'BZ1.-', 'U1.GND');
let c = bell('void setup(){tone(8,440,200);}\nvoid loop(){}'); let s = session(c);
assert.deepEqual(Object.values(s.advance(100, c, NONE).buzz), [440]);
assert.deepEqual(s.advance(200, c, NONE).buzz, {});
assert.deepEqual(run(bell('void setup(){pinMode(8,OUTPUT);digitalWrite(8,HIGH);}\nvoid loop(){}')).buzz, {});

// Servo : angle suivi seulement si le servo est alimenté
const arm = (powered: boolean) => {
  let x = addPart(board('uno', '#include <Servo.h>\nServo s;\nvoid setup(){s.attach(6);s.write(30);Serial.print(s.read());}\nvoid loop(){}'), 'servo', 'SV1');
  x = connect(connect(x, 'U1.D6', 'SV1.SIG'), 'SV1.GND', 'U1.GND'); return powered ? connect(x, 'SV1.VCC', 'U1.5V') : x;
};
assert.deepEqual(Object.values(run(arm(true)).servos), [30]); assert.equal(run(arm(true)).serial, '30');
assert.deepEqual(Object.values(run(arm(false)).servos), [90]);
assert.throws(() => compile('Servo s;\nvoid setup(){}\nvoid loop(){}'), (e: Error) => e instanceof SketchError && /Servo\.h/.test(e.message));
assert.throws(() => compile('#include <Wire.h>\nvoid setup(){}\nvoid loop(){}'), /bibliothèque/);

// export Wokwi : noms de broches, bibliothèque ; export KiCad : rien d'écarté hormis la carte
const w = exportWokwi(arm(true)); assert.deepEqual(w.warnings, []);
assert.deepEqual(w.files.map(f => f.name), ['sketch.ino', 'diagram.json', 'libraries.txt']);
assert.match(w.files[1].text, /sv1_2:PWM/); assert.match(w.files[1].text, /sv1_2:V\+/);
assert.match(exportKicadSch(arm(true)).warnings.join(), /^1 pièce/);

// les trois pièces vont aussi sur la plaque et sur le circuit imprimé
let k = addPart(addPart(addPart(addPart(empty, 'battery', 'VCC1', { voltage: '5V' }), 'potentiometer', 'P1', { resistance: '10k' }), 'buzzer', 'BZ1'), 'servo', 'SV1');
k = addPart(k, 'ground', 'GND1');
for (const [a, b] of [['VCC1.-', 'GND1.G'], ['P1.1', 'GND1.G'], ['P1.3', 'VCC1.+'], ['P1.2', 'SV1.SIG'], ['SV1.VCC', 'VCC1.+'], ['SV1.GND', 'GND1.G'], ['BZ1.+', 'P1.2'], ['BZ1.-', 'GND1.G']]) k = connect(k, a, b);
assert.deepEqual(compare(autoWire(bbPlace(k).circuit).circuit), []);
assert.deepEqual(drc(autoRoute(fitBoard(autoPlace(k))).circuit), []);

// missions de programmation : rien de réussi au départ, puis étape par étape
const get = (id: string) => MISSIONS.find(m => m.id === id)!;
const step = (id: string, x: Circuit, n: number) => assert.equal(progress(get(id), x), n, `${id} étape ${n}`);
const program = (x: Circuit, code: string): Circuit => ({ ...x, parts: x.parts.map(p => p.type === 'uno' ? { ...p, props: { ...p.props, code } } : p) });
const wires = (x: Circuit, ...l: [string, string][]) => l.reduce((acc, [a, b]) => connect(acc, a, b), x);
const sketch = (setup: string, loop: string, top = '') => `${top}\nvoid setup(){${setup}}\nvoid loop(){${loop}}`;

let m = get('blink').start(); step('blink', m, 0);
m = addPart(addPart(m, 'resistor', 'R1', { resistance: '470' }), 'led', 'LED1', { color: 'Red' }); step('blink', m, 1);
m = wires(m, ['UNO1.D8', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'UNO1.GND']); step('blink', m, 2);
step('blink', program(m, sketch('pinMode(8,OUTPUT);', 'digitalWrite(8,HIGH);')), 2);
step('blink', program(m, 'void setup( {'), 2);
step('blink', program(m, sketch('pinMode(8,OUTPUT);', 'digitalWrite(8,HIGH);delay(500);digitalWrite(8,LOW);delay(500);')), 3);
step('blink', program(m, sketch('pinMode(8,OUTPUT);', 'digitalWrite(8,HIGH);delay(1000);digitalWrite(8,LOW);delay(1000);')), 3);

m = get('doorbell').start(); step('doorbell', m, 0);
m = addPart(addPart(m, 'button', 'SW1'), 'buzzer', 'BZ1'); step('doorbell', m, 1);
m = wires(m, ['UNO1.D2', 'SW1.1'], ['SW1.2', 'UNO1.GND']); step('doorbell', m, 2);
m = wires(m, ['UNO1.D8', 'BZ1.+'], ['BZ1.-', 'UNO1.GND']); step('doorbell', m, 3);
step('doorbell', program(m, sketch('', 'tone(8,440);')), 3);
step('doorbell', program(m, sketch('pinMode(2,INPUT_PULLUP);', 'if(digitalRead(2)==LOW) tone(8,440); else noTone(8);')), 4);

m = get('dimmer').start(); step('dimmer', m, 0);
m = addPart(m, 'potentiometer', 'P1', { resistance: '10k' }); step('dimmer', m, 1);
m = wires(m, ['P1.1', 'UNO1.GND'], ['P1.2', 'UNO1.A0'], ['P1.3', 'UNO1.5V']); step('dimmer', m, 2);
step('dimmer', program(m, sketch('pinMode(9,OUTPUT);', 'digitalWrite(9, analogRead(A0)>300);')), 2);
step('dimmer', program(m, sketch('pinMode(9,OUTPUT);', 'analogWrite(9, analogRead(A0)/4);delay(10);')), 3);

m = get('servo').start(); step('servo', m, 0);
m = addPart(m, 'servo', 'SV1'); step('servo', m, 1);
m = wires(m, ['SV1.VCC', 'UNO1.5V'], ['SV1.GND', 'UNO1.GND'], ['SV1.SIG', 'UNO1.D6']); step('servo', m, 2);
m = wires(addPart(m, 'capacitor', 'C1', { capacitance: '100u' }), ['C1.1', 'SV1.VCC'], ['C1.2', 'UNO1.GND']); step('servo', m, 3);
step('servo', program(m, sketch('s.attach(6);', 's.write(90);', '#include <Servo.h>\nServo s;')), 3);
step('servo', program(m, sketch('s.attach(6);', 's.write(map(analogRead(A0),0,1023,0,180));delay(20);', '#include <Servo.h>\nServo s;')), 4);
console.log('tests entrées et PWM OK');
