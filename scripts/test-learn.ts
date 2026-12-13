// Projets guidés et import par collage : chaque projet se charge, se simule et fait l'aller-retour en texte.
import assert from 'node:assert/strict';
import { BOARDS } from '../src/core/boards';
import { fromNetlist, fromWokwi, looksLikePython, looksLikeSketch, placeCode, toNetlist } from '../src/core/netlist';
import { boardParts, session } from '../src/core/mcu';
import { loosePins } from '../src/core/steps';
import { exportWokwi } from '../src/core/wokwi';
import { sample555 } from '../src/core/sample555';
import { simulate } from '../src/sim';
import { PROJECTS, pick } from '../src/learn/projects';
import { LINKS, PATHS } from '../src/learn/resources';

const ids = new Set<string>();
for (const p of PROJECTS) {
  assert.ok(!ids.has(p.id), 'id en double ' + p.id); ids.add(p.id);
  for (const l of ['fr', 'en'] as const) { const t = pick(p.t, l); assert.ok(t.title && t.goal && t.steps.length >= 4 && t.parts.length && t.observe && t.pitfalls, `${p.id} ${l} incomplet`); }
  if (!('net' in p.src)) continue;
  const { circuit: c, warnings } = fromNetlist(p.src.net);
  assert.deepEqual(warnings, [], p.id);
  assert.deepEqual(loosePins(c), [], `${p.id} : broches libres`);
  // aller-retour texte : mêmes pièces, mêmes liaisons, mêmes programmes
  const back = fromNetlist(toNetlist(c)).circuit;
  assert.deepEqual(back.parts.map(x => [x.label, x.type, x.props, x.views.schematic]), c.parts.map(x => [x.label, x.type, x.props, x.views.schematic]), p.id + ' pièces');
  assert.deepEqual(back.wires.map(w => [w.from, w.to, w.points]), c.wires.map(w => [w.from, w.to, w.points]), p.id + ' fils');
  // simulation : aucun avertissement de surintensité, les programmes se compilent et tournent
  const boards = boardParts(c);
  if (boards.length) { const f = session(c).advance(1500, c, new Set()); assert.equal(f.e, undefined, `${p.id} : ${f.e}`); assert.ok(f.r.sol, p.id); }
  else assert.ok(simulate(c, new Set(c.parts.filter(x => x.type === 'button').map(x => x.id))).sol, p.id);
}
// LED allumée dans les projets sans carte
const led = fromNetlist(PROJECTS[0].src && 'net' in PROJECTS[0].src ? PROJECTS[0].src.net : '').circuit;
const i = simulate(led).sol.iElem['LED1']; assert.ok(i > 0.012 && i < 0.018, 'LED ~15 mA : ' + i);
const dim = fromNetlist((PROJECTS.find(p => p.id === 'pot-divider')!.src as { net: string }).net).circuit;
assert.ok(simulate(dim).sol.iElem['LED1'] > 0.001, 'diviseur : LED allumée');
const motor = fromNetlist((PROJECTS.find(p => p.id === 'npn-motor')!.src as { net: string }).net).circuit;
const sw = motor.parts.find(p => p.label === 'SW1')!.id;
assert.ok(simulate(motor).sol.iElem['M1'] < 1e-4, 'moteur arrêté au repos');
assert.ok(simulate(motor, new Set([sw])).sol.iElem['M1'] > 0.05, 'moteur tourne bouton appuyé');

// erreurs claires
assert.throws(() => fromNetlist('R1 resistr 1k'), /type inconnu/);
assert.throws(() => fromNetlist('R1 resistor 1k\nR1 resistor 1k'), /double/);
assert.throws(() => fromNetlist('UNO1 uno\nUNO1.D99 UNO1.D2'), /Broche inconnue/);
assert.throws(() => fromNetlist('R1 resistor 1k\nR1.1 R2.1'), /Pièce inconnue/);
assert.throws(() => fromNetlist('@code UNO1\nvoid setup(){}'), /sans @end/);

// Wokwi : notre export se relit
const w = exportWokwi(fromNetlist((PROJECTS.find(p => p.id === 'uno-blink')!.src as { net: string }).net).circuit);
const diag = w.files.find(f => f.name === 'diagram.json')!.text;
const r = fromWokwi(diag);
assert.equal(r.circuit.parts.length, 3, 'Wokwi : uno + R + LED');
assert.ok(r.circuit.wires.length >= 3, 'Wokwi : liaisons reprises');
assert.deepEqual(loosePins(r.circuit).filter(x => !x.startsWith('UNO')), [], 'Wokwi : pas de broche libre côté composants');
assert.throws(() => fromWokwi('{"a":1}'), /diagram\.json/);

// code collé
assert.ok(looksLikeSketch('void setup(){}\nvoid loop(){}') && !looksLikeSketch('print(1)'));
assert.ok(looksLikePython('from machine import Pin\nled=Pin(2)') && !looksLikePython('void setup(){}'));
const withCode = placeCode({ format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 }, 'void setup(){}\nvoid loop(){}', 'cpp');
assert.equal(withCode.circuit.parts[0].type, 'uno'); assert.ok(BOARDS.uno);
assert.equal(placeCode(withCode.circuit, 'x=1', 'cpp').circuit.parts.length, 1, 'carte existante réutilisée');

// ressources : liens bien formés, parcours cohérents
const seen = new Set<string>();
for (const l of LINKS) {
  assert.match(l.url, /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i, l.id);
  assert.ok(!seen.has(l.id), 'lien en double ' + l.id); seen.add(l.id);
  assert.ok(l.fr && l.en && l.name, l.id);
}
for (const p of PATHS) for (const s of p.steps) { for (const id of s.res ?? []) assert.ok(seen.has(id), `parcours ${p.id} : ressource ${id}`); if (s.project) assert.ok(ids.has(s.project), `parcours ${p.id} : projet ${s.project}`); }
void sample555;
console.log('tests apprentissage OK');
