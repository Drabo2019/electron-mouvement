// Contrôles CEM : découplage, protection au connecteur, plan et vias de masse.
import assert from 'node:assert/strict';
import { cemCheck } from '../src/core/cem';
import { board } from './test-multi';

const has = (c: any, re: RegExp) => cemCheck(c).some(m => re.test(m));
const move = (c: any, label: string, at: [number, number]) => ({ ...c, parts: c.parts.map((p: any) => p.label === label ? { ...p, views: { ...p.views, pcb: { at, rot: 0 } } } : p) });
const drop = (c: any, label: string) => { const id = c.parts.find((p: any) => p.label === label).id; return { ...c, parts: c.parts.filter((p: any) => p.id !== id) }; };

assert.ok(has(board(''), /Pas de plan/)); assert.ok(!has(board('B'), /Pas de plan/));
// U1.8 est en (950, 650) ; C1 a sa broche 1 à 100 mils à gauche de son centre.
const near = move(board('B'), 'C1', [1050, 450]);
assert.ok(!has(near, /U1.*découplage/), 'découplage proche accepté');
assert.ok(has(move(near, 'C1', [2200, 1500]), /U1.*découplage/), 'découplage éloigné signalé');
assert.ok(has({ ...near, parts: near.parts.map((p: any) => p.label === 'C1' ? { ...p, props: { capacitance: '100u' } } : p) }, /U1.*découplage/), '100 µF ne découple pas');
assert.ok(has(near, /J1\.2 : ni protection/), 'signal du connecteur sans protection');
assert.ok(has(move(near, 'C1', [2200, 1500]), /J1\.1 : protection C1 à/), 'protection éloignée');
assert.ok(has(board('FB'), /couture/));
const via = { ...board('FB'), vias: [{ id: 900, x: 300, y: 1500 }, { id: 901, x: 2400, y: 200, gnd: true }] };
assert.ok(has(via, /Via 900/)); assert.ok(!has({ ...via, vias: [via.vias[0], { id: 901, x: 400, y: 1500, gnd: true }] }, /Via 900/));
assert.ok(has(drop(board('B'), 'GND1'), /Aucune masse/));
// avec une pile, la broche d'alimentation est identifiée
const pile = near.parts.concat({ id: 8, type: 'battery', label: 'V1', props: {}, views: { pcb: { at: [400, 1500], rot: 0 } } });
const powered = { ...near, parts: pile, wires: [...near.wires, { id: 500, view: 'schematic', points: [], from: { part: 8, pin: '+' }, to: { part: 1, pin: '8' } }] };
assert.ok(has(drop(powered, 'C1'), /U1\.8 \(alimentation\)/));
// modèle connu : la broche d'alimentation est identifiée sans pile
const model = (c: any, m: string) => ({ ...c, parts: c.parts.map((p: any) => p.label === 'U1' ? { ...p, props: { model: m } } : p) });
assert.ok(!has(model(near, 'NE555'), /U1.*(découplage|masse|non reliée)/), '555 découplé en 8, masse en 1');
assert.ok(has(model(drop(near, 'C1'), 'NE555'), /U1\.8 \(alimentation\)/));
assert.ok(has(model(near, 'LM741'), /U1\.7 \(alimentation\)/), '741 : alimentation en 7');
assert.ok(has(model(near, 'ATtiny85'), /U1\.4 \(GND\)/), 'ATtiny85 : masse en 4');
console.log('tests CEM OK');
