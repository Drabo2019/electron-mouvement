// Pincement : le point entre les doigts les suit, le grossissement suit leur écartement et reste borné.
import assert from 'node:assert/strict';
import { pinch, type Zoom } from '../src/core/zoom';

const box = { left: 10, top: 20, width: 400, height: 300 }, size: [number, number] = [2000, 1000];
type Two = [[number, number], [number, number]];
// point du dessin affiché sous un point de l'écran
const under = (z: Zoom, [px, py]: [number, number]) => { const s = Math.min(box.width * z.k / size[0], box.height * z.k / size[1]); return [z.x + (px - 210) / s, z.y + (py - 170) / s]; };
const near = (a: number[], b: number[]) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, `${a} ≠ ${b}`));

const z = { k: 1.5, x: 120, y: -40 };
const from: Two = [[100, 100], [200, 100]], to: Two = [[90, 150], [290, 150]];
const n = pinch(z, size, box, from, to);
assert.equal(n.k, 3);
near(under(n, [190, 150]), under(z, [150, 100]));
// deux doigts qui glissent ensemble : déplacement sans zoom
const slid = pinch(z, size, box, from, [[130, 120], [230, 120]]);
assert.equal(slid.k, 1.5); near(under(slid, [180, 120]), under(z, [150, 100]));
// bornes et doigts confondus
assert.equal(pinch(z, size, box, from, [[0, 0], [10000, 0]]).k, 8);
assert.equal(pinch(z, size, box, from, [[150, 100], [151, 100]]).k, 0.4);
assert.equal(pinch(z, size, box, [[1, 1], [1, 1]], to).k, 1.5);
console.log('tests zoom OK');
