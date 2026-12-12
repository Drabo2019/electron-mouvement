// STM32 Blue Pill, PIC (éditeur et export seulement) et pages web ESP32.
import assert from 'node:assert/strict';
import { runTool } from '../src/ai/assistant';
import { addPart, connect, type Circuit } from '../src/core/circuit';
import { session } from '../src/core/mcu';
import { arduinoServer, previewDoc, pythonServer } from '../src/core/webpage';
import { exportWokwi } from '../src/core/wokwi';

const NONE: ReadonlySet<number> = new Set();
const empty: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
const board = (type: string, label: string, code?: string) => addPart(empty, type, label, code ? { code } : {});

// STM32 : broches nommées PA0…, LED externe, PWM refusée hors des sorties de minuterie, entrée analogique
let c = board('stm32', 'STM1', 'void setup(){pinMode(PA1,OUTPUT);digitalWrite(PA1,HIGH);analogWrite(PB12,200);Serial.println(analogRead(PA0));}\nvoid loop(){}');
c = connect(connect(connect(addPart(addPart(c, 'resistor', 'R1', { resistance: '1k' }), 'led', 'LED1'), 'STM1.PA1', 'R1.1'), 'R1.2', 'LED1.A'), 'LED1.K', 'STM1.GND');
c = connect(c, 'STM1.PA0', 'STM1.3V3');
const f = session(c).advance(10, c, NONE);
assert.equal(f.e, undefined);
assert.ok(f.r.sol.iElem.LED1 > 0.0008 && f.r.sol.iElem.LED1 < 0.002, `${f.r.sol.iElem.LED1}`);
assert.equal(f.serial, '1023\n');
assert.match(f.r.warnings.join('\n'), /PB12 n'a pas de PWM/);
const bad = board('stm32', 'STM1', 'void setup(){analogRead(PB12);}\nvoid loop(){}');
assert.match(session(bad).advance(10, bad, NONE).e!, /PB12/);

// export Wokwi : type de carte et noms de broches sans le « P »
const d = JSON.parse(exportWokwi(c).files[1].text);
assert.equal(d.parts[0].type, 'board-stm32-bluepill');
const ends = d.connections.flatMap((x: string[]) => [x[0], x[1]]);
for (const e of ['stm1_1:A1', 'stm1_1:GND.1', 'stm1_1:3V3.1', 'stm1_1:A9']) assert.ok(ends.includes(e), e);

// PIC : rien n'est exécuté, c'est dit à l'écran, et pas d'export Wokwi
const pic = board('pic', 'PIC1');
const p = session(pic).advance(100, pic, NONE);
assert.equal(p.e, undefined); assert.equal(p.leds.size, 0); assert.match(p.r.warnings.join(), /n'est pas simulé/);
const w = runTool(pic, 'write_code', { board: 'PIC1', language: 'cpp', code: 'void main(void) {}' });
assert.match(w.result, /sans vérification/);
assert.throws(() => exportWokwi(pic), /Aucune carte/);

// page web : la page ne peut pas sortir du texte qui la contient, ni charger quoi que ce soit dans l'aperçu
const html = '<p>é "x" \\n )HTML" )HTML0"</p>';
assert.ok(arduinoServer(html).includes(`R"HTML1(${html})HTML1"`));
assert.equal(JSON.parse(/^PAGE = (.*)$/m.exec(pythonServer(html))![1]), html);
assert.match(previewDoc(html), /default-src 'none'/);
console.log('tests étape 6 OK');
