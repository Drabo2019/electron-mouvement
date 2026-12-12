// Catalogue de brochages : fichier généré valide, pièce ajoutée au schéma, enregistrée dans le .dez, relue sans le catalogue, non simulée.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addPart, parseDez, serialize, type Circuit } from '../src/core/circuit';
import { LIB } from '../src/core/library';
import { layout, makePart, pinName, search, typeOf, type CatPart } from '../src/core/catalog';
import { onBreadboard } from '../src/core/breadboard';
import { buildNetlist } from '../src/sim/netlist';
import { exportKicadSch } from '../src/export/kicad';
import { exportWokwi } from '../src/core/wokwi';

const list: CatPart[] = JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts;
assert.ok(list.length >= 250, `${list.length} brochages`);
assert.equal(new Set(list.map(p => p.id.toLowerCase())).size, list.length, 'identifiants uniques');
for (const p of list) { assert.ok(p.n.length >= 2 && p.n.every(Boolean), p.id); assert.ok(p.t && p.c, p.id); }

// recherche : numéro, alias, catégorie, sans accent ni casse
assert.ok(search(list, '74hc595').some(p => p.id === '74HC595'));
assert.ok(search(list, 'lm2904').some(p => p.id === 'LM358'), 'alias');
assert.ok(search(list, 'ssd1306').length >= 1);
assert.equal(search(list, 'zzzz-inconnu').length, 0);

// 74HC595 : 16 broches, bien nommées
const hc = list.find(p => p.id === '74HC595')!; assert.equal(hc.n.length, 16); assert.ok(hc.n.includes('SRCLK') || hc.n.includes('SHCP') || hc.n.some(n => /SH/.test(n)), hc.n.join(' '));

// disposition : 1..N, moitié gauche (de haut en bas), moitié droite (de bas en haut) ; toutes les broches sur la grille de 100 mils
for (const n of [2, 3, 8, 14, 16, 28]) {
  const l = layout(n); assert.equal(Object.keys(l).length, n);
  for (const [x, y] of Object.values(l)) { assert.ok(Math.abs(x) === 200 && y % 100 === 0, `${n} : ${x},${y}`); }
  assert.equal(new Set(Object.values(l).map(([x, y]) => `${x},${y}`)).size, n, `${n} : positions distinctes`);
}
assert.deepEqual(layout(8)['1'], [-200, -100]); assert.deepEqual(layout(8)['5'], [200, 200]); assert.deepEqual(layout(8)['8'], [200, -100]); // comme le DIP-8 de l'application

// ajout au schéma, câblage d'une broche, aller-retour .dez dans un « nouveau processus » (LIB vidée du type)
let c: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
c = makePart(c, hc, [0, 0]); c = makePart(c, hc, [800, 0]);
assert.deepEqual(c.parts.map(p => p.label), ['U1', 'U2']);
const type = typeOf('74HC595'); assert.equal(c.parts[0].type, type); assert.equal(LIB[type].kind, 'P');
assert.equal(pinName(c.parts[0], '1'), hc.n[0]);
const text = serialize(c); delete LIB[type];
const back = parseDez(text); assert.ok(LIB[type], 'restauré sans réseau'); assert.equal(Object.keys(LIB[type].pins).length, 16); assert.equal(back.parts.length, 2);

// pièce non simulée : prévenue dans la simulation, jamais posée sur la plaque, ignorée par les exports sans les casser
assert.equal(onBreadboard(back.parts[0]), false);
const warn = buildNetlist(back).warnings.join('\n'); assert.match(warn, /74HC595.*non simulée/);
assert.doesNotThrow(() => exportKicadSch(back)); assert.doesNotThrow(() => exportWokwi(addPart(back, 'uno', 'B1')));
console.log(`catalogue : ${list.length} brochages, OK`);
