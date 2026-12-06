import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { importEasyEda } from '../src/modules/easyeda';
import { simulate } from '../src/sim';

// Format reproduit d'après un vrai export EasyEDA (broches absolues, 10 mils/unité, spicePre, T~N/T~P).
const lib = (x: number, y: number, spice: string, pkg: string, ref: string, val: string, pins: [string, string, number, number][]) =>
  `LIB~${x}~${y}~package\`${pkg}\`spicePre\`${spice}\`~0~~gge1~1~yes~yes~~~#@$T~N~${x}~${y}~0~#000080~Arial~~~~~comment~${val}~1~start~gge2~0~#@$T~P~${x}~${y}~0~#000080~Arial~~~~~comment~${ref}~1~start~gge3~0~` +
  pins.map(([n, name, px, py]) => `#@$P~show~0~${n}~${px}~${py}~180~gge9~0^^${px}~${py}^^M ${px} ${py} h 10~#880000^^1~${px}~${py}~0~${name}~start~~~#0000FF^^1~${px}~${py}~0~${n}~end~~~#0000FF^^0~${px}~${py}^^0~M 0 0`).join('');
const flag = (x: number, y: number, name: string) => `F~part_netLabel_${name}~${x}~${y}~270~gge5~~0^^${x}~${y}^^${name}~#000000~${x}~${y}~0~start~1~Times New Roman~9pt~flag_x^^PL~0 0 1 1~#000000~1~0~none~g~0`;
const wire = (...p: number[]) => `W~${p.join(' ')}~#008800~1~0~none~gge8~0`;
const doc = (shape: string[]) => JSON.stringify({ editorVersion: '6.4.7', docType: '5', title: 't', schematics: [{ title: 's', dataStr: { shape } }] });

// Pile 9 V (à 400,300) → R1 470 → LED rouge → GND. Pins : R1 (500,200)-(540,200), LED A(560,200) K(600,200).
const shape = [
  lib(400, 250, 'V', 'BAT-9V', 'BT1', '9V', [['1', '+', 400, 200], ['2', '-', 400, 300]]),
  lib(520, 200, 'R', 'R0603', 'R1', '470', [['1', '1', 500, 200], ['2', '2', 540, 200]]),
  lib(580, 200, 'D', 'LED0603_RED', 'LED1', 'LED', [['1', 'K', 600, 200], ['2', 'A', 560, 200]]),
  flag(500, 300, 'GND'),
  wire(400, 200, 500, 200), wire(540, 200, 560, 200), wire(600, 200, 600, 300, 500, 300), wire(400, 300, 500, 300), 'J~500~300~2.5~#CC0000~gge9~0',
];
let r = importEasyEda(doc(shape), 't');
assert.equal(r.warnings.length, 0, r.warnings.join('|')); assert.equal(r.circuit.parts.filter(p => p.type !== 'ground').length, 3);
const s = simulate(r.circuit); assert.equal(s.warnings.length, 0, s.warnings.join('|'));
assert.ok(Math.abs(s.sol.iElem['LED1'] - 0.0149) < 0.001, 'courant LED ' + s.sol.iElem['LED1']);

// Rail +5V + circuit intégré inconnu + étiquette N
r = importEasyEda(doc([flag(100, 100, '+5V'), flag(100, 300, 'GND'), lib(100, 200, 'R', 'R0603', 'R1', '4k7', [['1', '1', 100, 100], ['2', '2', 100, 300]]), lib(300, 200, 'U', 'SOP8', 'U1', 'NE555', [['1', 'GND', 280, 200], ['2', 'TR', 280, 210], ['3', 'Q', 320, 200]]), 'N~1~2~0~#000~NET1~x']));
assert.ok(r.warnings.some(w => w.includes('U1')) && r.warnings.some(w => w.includes('étiquette')));
assert.ok(Math.abs(simulate(r.circuit).sol.iElem['R1'] - 5 / 4700) < 1e-6);
// Erreurs
assert.throws(() => importEasyEda('{pas du json'), /invalide/); assert.throws(() => importEasyEda('{"a":1}'), /Aucun schéma/);
// Vrai fichier (si présent localement) : NanoEls, 2 résistances et ports d'alimentation
const real = 'C:/Users/drabo/AppData/Local/Temp/claude/s/113540056179/scratchpad/easyeda/nano.json';
if (existsSync(real)) { const x = importEasyEda(readFileSync(real, 'utf8'), 'nano'); assert.equal(x.circuit.parts.filter(p => p.type === 'resistor').length, 2); assert.ok(x.stats.skipped >= 15); assert.ok(x.circuit.parts.some(p => p.type === 'battery' && p.props.voltage === '5V')); console.log('fichier réel :', x.stats); }
console.log('tests EasyEDA OK');
