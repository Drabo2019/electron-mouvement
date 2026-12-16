// IDE : coloration sans perte, ligne des erreurs, et outils de l'assistant (écrire, expliquer, câbler) sans réseau réel.
import assert from 'node:assert/strict';
import { ask, runTool, summary } from '../src/ai/assistant';
import type { Circuit } from '../src/core/circuit';
import { errorLine, highlight } from '../src/core/highlight';

const text = (src: string, py: boolean) => highlight(src, py).map(l => l.map(s => s[1]).join('')).join('\n');
const classOf = (src: string, py: boolean, word: string) => highlight(src, py).flat().find(s => s[1] === word)?.[0];
for (const [src, py] of [['#include <Servo.h>\nvoid loop() { /* a\n b */ delay(500); } // fin', false], ['s = """a\nb""" # c\nif s: print(f"{s}")\n', true], ['x = "pas refermé', true], ['/* jamais refermé\n\n', false], ['', false]] as const)
  assert.equal(text(src, py), src);
assert.equal(classOf('delay(500);', false, 'delay'), 'fn');
assert.equal(classOf('delay(500);', false, '500'), 'num');
assert.equal(classOf('int a; // int', false, '// int'), 'com');
assert.equal(classOf('print("# pas un commentaire")', true, '"# pas un commentaire"'), 'str');
assert.equal(classOf('# define x', true, '# define x'), 'com');
assert.equal(errorLine('Ligne 12 : « ; » attendu.'), 12);
assert.equal(errorLine(undefined), 0);

// outils : câbler un montage à partir d'une carte seule
let c: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
const call = (name: string, input: Record<string, unknown>) => { const o = runTool(c, name, input); c = o.circuit; return o.result; };
assert.equal(call('add_part', { type: 'esp32', label: 'ESP1' }), 'ok');
assert.equal(call('add_part', { type: 'resistor', label: 'R1' }), 'ok');
assert.equal(c.parts[1].props.resistance, '1k'); // valeur par défaut de la bibliothèque
assert.match(call('add_part', { type: 'laser', label: 'L1' }), /type inconnu/);
assert.match(call('add_part', { type: '__proto__', label: 'L1' }), /type inconnu/);
assert.match(call('add_part', { type: 'led', label: 'R1' }), /déjà prise/);
assert.match(call('connect', { a: 'ESP1.D99', b: 'R1.1' }), /pin inconnue.*D13/);
assert.equal(call('connect', { a: 'ESP1.D2', b: 'R1.1' }), 'ok');

// écrire : un programme faux est refusé avec sa ligne, un programme juste est enregistré
assert.match(call('write_code', { board: 'ESP1', language: 'cpp', code: 'void setup() {\n  pinMode(2, OUTPUT)\n}\nvoid loop() {}' }), /erreur: Ligne 2/);
assert.equal(c.parts[0].props.code, undefined);
assert.match(call('write_code', { board: 'R1', language: 'cpp', code: '' }), /aucune carte/);
assert.equal(call('write_code', { board: 'ESP1', language: 'py', code: 'from machine import Pin\nPin(2, Pin.OUT).on()\n' }), 'ok, programme enregistré');
assert.equal(c.parts[0].props.lang, 'py');
const s = JSON.parse(summary(c));
assert.deepEqual(s.wires, [['ESP1.D2', 'R1.1']]);
assert.equal(s.programs[0].language, 'py');
assert.ok(!('py' in s.parts[0].props));

// boucle : fetch simulé ; en lecture seule aucun outil n'est proposé ni exécuté ; une réponse coupée n'exécute rien
const settings = { provider: 'anthropic' as const, by: { anthropic: { key: 'test', ok: true } } };
let sent: any[] = [];
const replies = (...list: unknown[]) => { sent = []; (globalThis as any).fetch = async (_: string, o: { body: string }) => { sent.push(JSON.parse(o.body)); return { ok: true, json: async () => list.shift() }; }; };
const use = { type: 'tool_use', id: 't1', name: 'add_part', input: { type: 'led', label: 'LED1' } };
replies({ content: [use], stop_reason: 'tool_use' }, { content: [{ type: 'text', text: 'fait' }], stop_reason: 'end_turn' });
let r = await ask(settings, c, 'x');
assert.equal(r.text, 'fait'); assert.equal(r.circuit.parts.length, c.parts.length + 1); assert.equal(sent[1].messages[2].content[0].content, 'ok');
replies({ content: [{ type: 'text', text: 'voici' }, use], stop_reason: 'tool_use' });
r = await ask(settings, c, 'x', 'fr', undefined, true);
assert.equal(sent.length, 1); assert.equal(sent[0].tools, undefined); assert.equal(r.circuit, c);
replies({ content: [use], stop_reason: 'max_tokens' });
r = await ask(settings, c, 'x');
assert.equal(r.circuit, c); assert.match(r.text, /coupée/);
replies({ content: [], stop_reason: 'refusal' });
await assert.rejects(() => ask(settings, c, 'x'), /refusé/);
console.log('IDE : tous les tests passent');
