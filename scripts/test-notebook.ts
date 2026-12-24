// Cahier : calculs, gomme, et conservation dans le fichier du projet.
import assert from 'node:assert/strict';
import { box, calc, eng, hit, penPath, solve, type Item } from '../src/core/notebook';
import { parseDez, serialize } from '../src/core/circuit';

const near = (src: string, v: number) => assert.ok(Math.abs(calc(src)! - v) <= Math.abs(v) * 1e-9, `${src} → ${calc(src)} ≠ ${v}`);
near('(9-2)/20mA', 350); near('(9 V - 2 V) / 0,02 A', 350); near('4,7k || 4,7k', 2350); near('2*pi*1kHz*100nF', 2 * Math.PI * 1e-4);
near('sqrt(0.25W/100Ω)', 0.05); near('-2^2', -4); near('1.5e3+2', 1502);
for (const bad of ['', '2+', 'alert(1)', '1/0', 'R1', '(2']) assert.equal(calc(bad), null, bad);
assert.equal(eng(4700, true), '4,7 k'); assert.equal(eng(0.02, false), '20 m'); assert.equal(eng(0, false), '0');
assert.equal(solve('R = (9-2)/20mA =\nbonjour\nx =', true), 'R = (9-2)/20mA = 350\nbonjour\nx =');

const line: Item = { k: 'line', c: 'ink', w: 3, p: [0, 0, 100, 100] };
assert.ok(hit(line, 50, 52, 8)); assert.ok(!hit(line, 90, 10, 8));
const pen: Item = { k: 'pen', c: 'ink', w: 3, p: [0, 0, 50, 100, 0, 50] };
assert.ok(hit(pen, 50, 5, 8)); assert.ok(!hit(pen, 50, 40, 8));
assert.ok(hit({ k: 'oval', c: 'ink', w: 2, p: [0, 0, 100, 60] }, 50, 0, 6)); assert.ok(!hit({ k: 'oval', c: 'ink', w: 2, p: [0, 0, 100, 60] }, 50, 30, 6));
assert.deepEqual(box(pen), [0, 0, 100, 0]);
assert.ok(penPath(pen.p, 3).startsWith('M') && !penPath([1, 1, 50], 3).includes('NaN'));

const c = parseDez(serialize({ format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1, notebook: { paper: 'dots', pages: [[line]] } }));
assert.deepEqual(c.notebook, { paper: 'dots', pages: [[line]] });
console.log('notebook ok');
