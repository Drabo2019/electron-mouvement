import assert from 'node:assert/strict';
import { parseSexpr } from '../src/import/sexpr';
import { importKicadSch } from '../src/import/kicad';
import { parseValue } from '../src/core/library';
import { simulate } from '../src/sim';

const pin = (x: number, y: number, a: number, name: string, n: string, len = 1.27) => `(pin passive line (at ${x} ${y} ${a}) (length ${len}) (name "${name}" (effects (font (size 1.27 1.27)))) (number "${n}" (effects (font (size 1.27 1.27)))))`;
const inst = (lib: string, x: number, y: number, rot: number, ref: string, val: string, extra = '') => `(symbol (lib_id "${lib}") (at ${x} ${y} ${rot}) ${extra} (unit 1) (in_bom yes) (uuid "u-${ref}") (property "Reference" "${ref}" (at 0 0 0)) (property "Value" "${val}" (at 0 0 0)))`;
const wire = (a: number, b: number, c: number, d: number) => `(wire (pts (xy ${a} ${b}) (xy ${c} ${d})) (stroke (width 0) (type default)) (uuid "w${a}${b}${c}${d}"))`;
const sch = (body: string) => `(kicad_sch (version 20230121) (generator "eeschema")
 (lib_symbols
  (symbol "Device:R" (property "Reference" "R" (at 0 0 0)) (symbol "R_0_1" (rectangle (start -1 -2) (end 1 2))) (symbol "R_1_1" ${pin(0, 3.81, 270, '~', '1')} ${pin(0, -3.81, 90, '~', '2')}))
  (symbol "Device:LED" (symbol "LED_1_1" ${pin(-3.81, 0, 0, 'K', '1', 2.54)} ${pin(3.81, 0, 180, 'A', '2', 2.54)}))
  (symbol "Device:Battery" (symbol "Battery_1_1" ${pin(0, 5.08, 270, '+', '1')} ${pin(0, -5.08, 90, '-', '2')}))
  (symbol "Device:C" (symbol "C_1_1" ${pin(0, 3.81, 270, '~', '1')} ${pin(0, -3.81, 90, '~', '2')}))
  (symbol "power:GND" (power) (symbol "GND_1_1" (pin power_in line (at 0 0 270) (length 0) (name "GND") (number "1"))))
  (symbol "power:+5V" (power) (symbol "+5V_1_1" (pin power_in line (at 0 0 90) (length 0) (name "+5V") (number "1"))))
  (symbol "MCU:ATmega328P" (symbol "ATmega328P_1_1" ${pin(0, 0, 0, 'VCC', '7')} ${pin(0, 2, 0, 'GND', '8')} ${pin(0, 4, 0, 'X', '9')}))
 )
 ${body}
)`;

// LED + 470 Ω sur pile 9 V. Masse posée au milieu du fil du bas (jonction), R tourné de 90°.
const led = sch(`
 ${inst('Device:Battery', 50.8, 63.5, 0, 'BT1', '9V')}
 ${inst('Device:R', 63.5, 55.88, 90, 'R1', '470')}
 ${inst('Device:LED', 76.2, 55.88, 180, 'D1', 'LED')}
 ${inst('power:GND', 65.41, 68.58, 0, '#PWR01', 'GND')}
 ${wire(50.8, 58.42, 50.8, 55.88)} ${wire(50.8, 55.88, 59.69, 55.88)} ${wire(67.31, 55.88, 72.39, 55.88)}
 ${wire(80.01, 55.88, 80.01, 68.58)} ${wire(50.8, 68.58, 80.01, 68.58)}
 (junction (at 65.41 68.58) (diameter 0) (color 0 0 0 0))`);
let r = importKicadSch(led, 'test');
assert.equal(r.circuit.parts.filter(p => p.type !== 'ground').length, 3); assert.equal(r.circuit.parts.filter(p => p.type === 'ground').length, 1);
assert.equal(r.warnings.length, 0, r.warnings.join('|'));
let s = simulate(r.circuit); assert.equal(s.warnings.length, 0, s.warnings.join('|'));
assert.ok(Math.abs(s.sol.iElem['D1'] - 0.0149) < 0.001, 'courant LED importée ' + s.sol.iElem['D1']);
assert.ok(Math.abs(s.sol.iSrc['BT1'] - 0.0149) < 0.001);

// Rail +5V (symbole d'alimentation) + condensateur RC, étiquette de réseau, pièce inconnue
const rc = sch(`
 ${inst('power:+5V', 40, 40, 0, '#PWR02', '+5V')} ${inst('power:GND', 40, 80, 0, '#PWR03', 'GND')}
 ${inst('Device:R', 40, 50, 0, 'R1', '4k7')} ${inst('Device:C', 40, 70, 0, 'C1', '1u')}
 ${inst('MCU:ATmega328P', 100, 100, 0, 'U1', 'ATmega328P')}
 ${wire(40, 40, 40, 46.19)} ${wire(40, 53.81, 40, 66.19)} ${wire(40, 73.81, 40, 80)}
 (label "OUT" (at 40 60 0))`);
r = importKicadSch(rc); assert.ok(r.warnings.some(w => w.includes('U1')), 'pièce inconnue signalée'); assert.equal(r.stats.skipped, 1);
assert.ok(r.circuit.parts.some(p => p.type === 'battery' && p.props.voltage === '5V'), 'source 5 V créée');
s = simulate(r.circuit); const v = Object.values(s.pinV); assert.ok(v.some(x => Math.abs(x - 5) < 1e-6), 'le rail est à 5 V');

// Erreurs et entrées hostiles
assert.throws(() => importKicadSch('(kicad_sch (version 1)'), /équilibrées/);
assert.throws(() => importKicadSch('hello'), /kicad_sch/);
assert.throws(() => importKicadSch('(kicad_sch ' + 'x'.repeat(2_000_001) + ')'), /volumineux/);
assert.equal(importKicadSch('(kicad_sch (version 20230121))').circuit.parts.length, 0);
// Analyseur : chaînes, échappements, profondeur
assert.deepEqual(parseSexpr('(a "b \\"c\\"" (d e))'), ['a', 'b "c"', ['d', 'e']]);
assert.ok(parseSexpr('('.repeat(20000) + ')'.repeat(20000)).length === 1, 'profondeur sans dépassement de pile');
assert.equal(parseValue('4k7'), 4700); assert.equal(parseValue('2M2'), 2.2e6); assert.equal(parseValue('1u5'), 1.5e-6);
console.log('tests KiCad OK');
