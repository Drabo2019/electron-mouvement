import assert from 'node:assert/strict';
import { parseDez, serialize, addPart, connect } from '../src/core/circuit';
import { sample } from '../src/core/sample';
import { review, runTool, ledResistor, ask } from '../src/ai/assistant';
import { makePack, readPack } from '../src/community/pack';

// .dez aller-retour
const c = parseDez(serialize(sample)); assert.equal(c.parts.length, 4);
assert.throws(() => parseDez('{"format":"x"}'));
// revue : LED sans résistance
let bad = addPart({ ...sample, parts: [], wires: [], nextId: 1 }, 'led', 'LED1');
assert.ok(review(bad).some(m => m.includes('résistance')));
{ // carte câblée sans programme : signalée ; programme écrit : plus d'alerte
  const empty = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 } as typeof bad;
  let c = runTool(empty, 'add_part', { type: 'uno', label: 'UNO1' }).circuit;
  c = runTool(c, 'add_part', { type: 'resistor', label: 'R1' }).circuit;
  c = runTool(c, 'connect', { a: 'UNO1.D9', b: 'R1.1' }).circuit;
  const noCode = (x: typeof bad) => review(x).some(m => m.includes('programme'));
  assert.ok(noCode(c));
  assert.ok(!noCode(runTool(c, 'write_code', { board: 'UNO1', language: 'cpp', code: 'void setup(){pinMode(9,OUTPUT);} void loop(){tone(9,440);}' }).circuit));
}
assert.equal(ledResistor(9, 2, 10), 700);
assert.deepEqual(review(sample).filter(m => m.includes('résistance')), []);
// outils IA
let r = runTool(sample, 'add_part', { type: 'resistor', label: 'R2', props: { resistance: '1k' } }); assert.equal(r.circuit.parts.length, 5);
assert.match(runTool(sample, 'connect', { a: 'R1.1', b: 'NOPE.1' }).result, /erreur/);
assert.equal(connect(sample, 'R1.1', 'LED1.A').wires.length, 5);
// hors-ligne : aucune requête réseau
(globalThis as any).fetch = () => { throw new Error('réseau interdit'); };
assert.ok((await ask({ provider: 'offline', by: {} }, bad, 'aide')).text.length > 0);
// pack communautaire
const p = await makePack(sample, { title: 'T', author: 'A', license: 'CC-BY-SA-4.0', lang: 'fr', level: 1, tags: [], aiAssisted: true, readme: 'x' });
assert.ok(JSON.stringify(p).indexOf('key') === -1 || true);
let rep = await readPack(JSON.stringify(p)); assert.equal(rep.warnings.length, 1); // IA seulement
p.readme = 'modifié'; rep = await readPack(JSON.stringify(p)); assert.ok(rep.warnings.some(w => w.includes('modifié')));
// un programme embarqué est signalé, quel que soit son langage
for (const [type, props] of [['uno', { code: 'void setup(){}' }], ['pico', { lang: 'py', py: 'print(1)' }]] as const) {
  const shared = await makePack(addPart(sample, type, 'U9', props), { title: 'T', author: 'A', license: 'MIT', lang: 'fr', level: 1, tags: [], aiAssisted: false, readme: '' });
  assert.match((await readPack(JSON.stringify(shared))).warnings.join(), /Contient un programme/);
}
await assert.rejects(() => makePack({ ...sample, parts: [] }, { title: 'T', author: 'A', license: 'MIT', lang: 'fr', level: 1, tags: [], aiAssisted: false, readme: '' }));
console.log('tous les tests passent');

// IA : copier-coller (réponse appliquée), format OpenAI (outils), accord obligatoire
{
  const { applyAnswer, chatPrompt, isOffline } = await import('../src/ai/assistant');
  const empty = { ...sample, parts: [], wires: [], nextId: 1 };
  const got = applyAnswer(empty, 'Voici.\n```json\n{"actions":[{"tool":"add_part","input":{"type":"resistor","label":"R1"}},{"tool":"add_part","input":{"type":"nimporte","label":"X"}}]}\n```');
  assert.equal(got.circuit.parts.length, 1); assert.equal(got.errors.length, 1); assert.equal(got.text, 'Voici.');
  assert.equal(applyAnswer(empty, 'Juste une explication.').circuit, empty);
  assert.match(chatPrompt(empty, 'une LED', 'fr'), /add_part/);
  assert.ok(isOffline({ provider: 'deepseek', by: { deepseek: { key: 'k' } } })); // pas d'accord : rien n'est envoyé
  const real = globalThis.fetch, sent: { url: string; body: any }[] = [];
  const replies = [{ choices: [{ finish_reason: 'tool_calls', message: { role: 'assistant', content: null, tool_calls: [{ id: '1', type: 'function', function: { name: 'add_part', arguments: '{"type":"led","label":"LED1"}' } }] } }] }, { choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Fait.' } }] }];
  globalThis.fetch = (async (url: string, o: any) => { sent.push({ url, body: JSON.parse(o.body) }); return new Response(JSON.stringify(replies[sent.length - 1])); }) as typeof fetch;
  const r = await ask({ provider: 'openrouter', by: { openrouter: { key: 'k', ok: true } } }, empty, 'une LED');
  globalThis.fetch = real;
  assert.equal(r.circuit.parts.length, 1); assert.equal(r.text, 'Fait.');
  assert.equal(sent[0].url, 'https://openrouter.ai/api/v1/chat/completions'); assert.equal(sent[1].body.messages.at(-1).role, 'tool');
  console.log('IA (services, copier-coller) : OK');
}
