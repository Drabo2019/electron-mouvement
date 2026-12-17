// Studio IoT → simulateur : le circuit produit est câblé, le programme de simulation tourne sans erreur et émet le message sur le moniteur série.
import assert from 'node:assert/strict';
import { addNode, empty, link, node, setProps, type Arch } from '../src/iot/arch';
import { example } from '../src/iot/example';
import { toSimulator } from '../src/iot/sim';
import { session } from '../src/core/mcu';
import { sampleEsp32 } from '../src/core/sampleEsp32';
import { simulate } from '../src/sim';
import { BOARDS } from '../src/core/boards';

const NONE = new Set<number>();
const base = sampleEsp32();
const run = (c: ReturnType<typeof sampleEsp32>, ms: number) => { const s = session(c); return s.advance(ms, c, NONE); };

// exemple LoRa : capteurs à bus synthétiques, sol = potentiomètre, réseau remplacé par le moniteur série
const ex = example(); const r = toSimulator(ex, ex.nodes[0], base);
assert.ok(!('error' in r)); if ('error' in r) throw 0;
assert.equal(r.circuit.parts[0].type, 'esp32'); assert.deepEqual(r.notes.standIn, ['SOIL']); assert.deepEqual(r.notes.synthetic.sort(), ['BH1750', 'BME280']); assert.equal(r.notes.network, 'lora');
const f = run(r.circuit, 5000);
assert.equal(f.e, undefined, f.e);
const lines = f.serial.trim().split('\n'); assert.ok(lines.length >= 2, f.serial);
const j = JSON.parse(lines[0]); assert.ok(typeof j.bme280_temp === 'number' && j.bme280_temp > 16 && j.bme280_temp < 26);
assert.ok(Math.abs(j.soil_soil - 40) < 3, 'sol : potentiomètre à 40 % → ' + j.soil_soil);
assert.ok('bh1750_lux' in j);
assert.deepEqual(simulate(r.circuit, NONE).warnings.filter(w => /pas reliée|inconnu/.test(w)), []);

// LED, servo, buzzer, bouton et potentiomètre réels, sur chaque carte simulable
for (const type of ['esp32', 'uno', 'pico', 'stm32']) {
  let a: Arch = empty(); const id: Record<string, string> = {};
  const put = (k: string, kind: Parameters<typeof addNode>[1], t: string) => { a = addNode(a, kind, t); id[k] = a.nodes[a.nodes.length - 1].id; };
  put('m', 'mcu', type); put('led', 'actuator', 'led'); put('srv', 'actuator', 'servo'); put('bz', 'actuator', 'buzzer'); put('pot', 'sensor', 'pot'); put('btn', 'sensor', 'button'); put('relay', 'actuator', 'relay');
  for (const k of ['led', 'srv', 'bz', 'relay']) a = (() => { const q = link(a, id.m, id[k]); assert.equal(q.error, undefined, `${type} ${k}`); return q.arch; })();
  for (const k of ['pot', 'btn']) { const q = link(a, id[k], id.m); assert.equal(q.error, undefined, `${type} ${k}`); a = q.arch; }
  const res = toSimulator(a, a.nodes[0], base); assert.ok(!('error' in res)); if ('error' in res) throw 0;
  const g = run(res.circuit, 4500);
  assert.equal(g.e, undefined, `${type} : ${g.e}\n${res.code}`);
  assert.ok(Object.keys(g.servos).length === 1 && [30, 150].includes(Object.values(g.servos)[0]), `${type} servo ${JSON.stringify(g.servos)}`);
  assert.ok(Object.keys(g.buzz).length <= 1);
  assert.deepEqual(res.notes.skipped, ['RELAY']);
  assert.match(g.serial, /"pot_pot":50\.0/, type);
  assert.ok(res.circuit.wires.every(w => w.from && w.to && w.points.length >= 2));
  // la LED clignote : allumée à un instant, éteinte à un autre
  const seen = new Set<number>(); const s = session(res.circuit); for (let t = 0; t < 8; t++) { const fr = s.advance(1000, res.circuit, NONE); seen.add(fr.r.sol.iElem['LED']  > 0.0005 ? 1 : 0); }
  assert.equal(seen.size, 2, `${type} : la LED ne clignote pas`);
  assert.ok(BOARDS[type]);
}
// PIC : pas de simulation
const pic = addNode(empty(), 'mcu', 'pic'); assert.deepEqual(toSimulator(pic, pic.nodes[0], base), { error: 'nosim' });
void node; void setProps;
import { text } from '../src/iot/text';
for (const l of ['fr', 'en', 'de', 'pt', 'ar', 'sw', 'es'] as const) { const t = text(l); assert.ok(t.sim && t.simNoSim); const n = t.simNotes(r.notes); assert.ok(n.includes('SOIL') && n.includes('BME280') && n.includes('LORA') && !/\{[np]\}/.test(n), l); }
console.log('IoT → simulateur : OK');
