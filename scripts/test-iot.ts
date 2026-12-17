// Studio IoT : liaisons, contrôles de conception, bibliothèques, budgets, trace d'une mesure, génération et analyse.
import assert from 'node:assert/strict';
import { addNode, archOf, empty, fromCircuit, link, node, paths, protos, removeNode, setLink, setProps, withArch, type Arch } from '../src/iot/arch';
import { check } from '../src/iot/check';
import { budget, cost, linkStat, total, trace } from '../src/iot/lens';
import { arduinoCli, platformio, resolve } from '../src/iot/libs';
import { contract, firmware, mermaid } from '../src/iot/gen';
import { anomalies, series, summarize, threshold, trend, upstream } from '../src/iot/analytics';
import { parseDez, serialize } from '../src/core/circuit';
import { sampleEsp32 } from '../src/core/sampleEsp32';

const add = (a: Arch, kind: Parameters<typeof addNode>[1], type: string, props: Record<string, string> = {}) => { const r = addNode(a, kind as never, type, props); return [r, r.nodes[r.nodes.length - 1].id] as const; };
const must = (a: Arch, p: string, q: string, proto?: Parameters<typeof link>[3]) => { const r = link(a, p, q, proto); assert.equal(r.error, undefined, `${p}→${q}`); return r.arch; };
const codes = (a: Arch) => check(a).map(f => f.code);

// ── liaisons : le sens suit la mesure, la broche est choisie et réservée
let a = empty(); let esp: string, bme: string, soil: string, hc: string, srv: string, brk: string, rule: string;
[a, esp] = add(a, 'mcu', 'esp32'); [a, bme] = add(a, 'sensor', 'bme280'); [a, soil] = add(a, 'sensor', 'soil'); [a, hc] = add(a, 'sensor', 'hcsr04'); [a, srv] = add(a, 'actuator', 'servo');
[a, brk] = add(a, 'cloud', 'broker'); [a, rule] = add(a, 'analytics', 'rule');
assert.equal(a.nodes[0].name, 'ESP1'); assert.deepEqual(a.nodes.slice(1, 3).map(n => n.name), ['BME280', 'SOIL']);
a = must(a, esp, bme); // ordre inversé accepté : le capteur envoie, la carte reçoit
assert.deepEqual([a.links[0].from, a.links[0].to, a.links[0].proto], [bme, esp, 'i2c']);
assert.equal(a.links[0].pin, undefined); // le bus I²C a ses broches fixes
a = must(a, soil, esp); assert.equal(a.links[1].proto, 'adc'); assert.equal(a.links[1].pin, 'D33'); // ADC1 : l'ADC2 est coupé quand le Wi-Fi marche
a = must(a, esp, srv); assert.equal(a.links[2].proto, 'pwm'); assert.notEqual(a.links[2].pin, 'D33');
assert.equal(link(a, bme, srv).error, 'flow'); // un capteur ne commande pas un servo
assert.equal(link(a, soil, esp, 'adc').error, 'dup');
assert.deepEqual(protos(a, esp, brk).slice(0, 2), ['mqtt', 'wifi']);
a = must(a, esp, brk); assert.equal(a.links[3].proto, 'mqtt'); assert.equal(a.links[3].pin, undefined);
a = must(a, brk, rule);
assert.deepEqual(check(a).filter(f => f.level === 'error'), []); // montage de départ sain

// ── contrôles de conception
{ const [b, h] = add(a, 'sensor', 'hcsr04'); let c = must(b, h, esp); // capteur 5 V sur une carte 3,3 V
  assert.ok(codes(c).includes('level-hi')); assert.ok(codes(c).includes('supply'));
  c = setProps(c, h, { shifter: '1' }); assert.ok(!codes(c).includes('level-hi')); }
{ const [b, bb] = add(a, 'sensor', 'bme280'); const c = must(b, bb, esp); // deux BME280 à la même adresse
  const f = check(c).find(x => x.code === 'i2c-addr')!; assert.ok(f); assert.equal(f.args[2], '0x76'); assert.equal(f.args[3], '0x77');
  assert.ok(!codes(setProps(c, bb, { addr: '0x77' })).includes('i2c-addr')); }
{ const c = setLink(a, a.links[1].id, { pin: 'D2' }); assert.ok(codes(c).includes('strap')); assert.ok(codes(c).includes('adc2')); // D2 : broche de démarrage et ADC2
  const d = setLink(a, a.links[2].id, { pin: 'D33' }); assert.ok(codes(d).includes('pin-dup')); }
{ let u = empty(), m: string, s: string, g: string; [u, m] = add(u, 'mcu', 'uno'); [u, s] = add(u, 'sensor', 'bme280'); [u, g] = add(u, 'cloud', 'broker');
  u = must(u, s, m); u = must(u, m, g); const cs = codes(u);
  assert.ok(cs.includes('level-lo')); assert.ok(cs.includes('radio')); assert.ok(cs.includes('lib-arch')); } // 5 V sur du 3,3 V ; pas de Wi-Fi ; PubSubClient absent de l'AVR
{ let l = empty(), m: string, g: string, c: string, s: string; [l, m] = add(l, 'mcu', 'esp32'); [l, g] = add(l, 'gateway', 'gw-lora'); [l, s] = add(l, 'sensor', 'gps'); [l, c] = add(l, 'cloud', 'broker');
  l = must(l, s, m);
  assert.deepEqual(protos(l, m, g), ['lora']);
  l = must(l, m, g); assert.ok(codes(l).includes('radio')); // ESP32 sans module LoRa
  let mod: string; [l, mod] = add(l, 'circuit', 'sx1276'); l = must(l, mod, m); assert.ok(!codes(l).includes('radio')); // le module donne la radio
  assert.ok(codes(l).includes('size') === false); // 8 octets : tient dans une trame
  l = must(l, g, c); assert.equal(l.links.at(-1)!.proto, 'mqtt'); }
assert.ok(codes(removeNode(a, bme)).every(x => x !== 'i2c-addr'));
assert.ok(check(empty()).length === 0);
assert.ok(check({ ...a, nodes: [...a.nodes, { id: 'z', kind: 'sensor', type: 'pir', name: 'PIR', props: {} }] }).some(f => f.code === 'orphan' && f.node === 'z'));

// ── énergie : plus on émet, moins la batterie dure
const m = node(a, esp)!;
const d60 = budget(a, m, 60), d600 = budget(a, m, 600);
assert.equal(d60.battery, false); assert.equal(d60.days, Infinity); // alimentation USB par défaut
let bat = setProps(a, esp, { power: 'battery' });
const b60 = budget(bat, node(bat, esp)!, 60), b600 = budget(bat, node(bat, esp)!, 600), b6 = budget(bat, node(bat, esp)!, 6);
assert.ok(b60.days > 25 && b60.days < 120, 'jours à 60/h : ' + b60.days);
assert.ok(b600.days < b60.days / 4 && b6.days > b60.days);
bat = setProps(bat, esp, { rate: '600' }); assert.ok(codes(bat).includes('battery'));
let solar = bat; let sol: string; [solar, sol] = add(solar, 'circuit', 'solar'); solar = must(solar, sol, esp, 'power');
assert.ok(budget(solar, node(solar, esp)!).days > budget(bat, node(bat, esp)!).days);
assert.ok(budget(a, m).txMj > 250); // le Wi-Fi coûte l'essentiel de l'énergie

// ── flux de données et coût
const up = a.links.find(l => l.proto === 'mqtt' && l.from === esp)!;
const st = linkStat(a, up);
assert.equal(st.perHour, 60); assert.equal(st.bytes, 6 + 2 + 70); // BME280 + sol + en-têtes MQTT
assert.equal(st.bytesDay, 60 * 24 * st.bytes);
assert.equal(cost(a).bom, 8 + 4 + 3 + 2 + 3); assert.ok(cost(a).monthly >= 0);

// ── trace d'une mesure
const ps = paths(a, bme); assert.equal(ps.length, 2); // vers la règle, et vers le servo
const pr = ps.find(p => p.at(-1)!.to === rule)!; assert.equal(pr.length, 3); // capteur → carte → courtier → règle
const tr = trace(a, bme, pr);
assert.equal(tr.length, 1 + 3 * 2); assert.equal(tr[0].kind, 'sample');
const t = total(tr); assert.ok(t.ms > 450 && t.ms < 1500, 'ms ' + t.ms); assert.ok(t.mj > 250);
assert.ok(tr.reduce((x, y) => y.mj > x.mj ? y : x).name.startsWith('mqtt')); // le maillon coûteux est l'émission

// ── bibliothèques
const rows = resolve(a, m); const id = (k: string) => rows.find(r => r.id === k);
assert.ok(id('adafruit-bme280') && id('pubsub') && id('arduinojson') && id('wifi'));
assert.equal(id('adafruit-busio')?.dep, true); assert.ok(id('adafruit-sensor'));
assert.ok(id('esp32servo') && !id('servo')); // le servo : la bibliothèque dépend de la puce
assert.ok(rows.every(r => r.status === 'ok'));
const cli = arduinoCli(a, m); assert.match(cli, /arduino-cli core install esp32:esp32/); assert.match(cli, /lib install "Adafruit BME280 Library@2.2.4"/); assert.doesNotMatch(cli, /"Wire@/);
assert.match(platformio(a, m), /lib_deps =\n[^]*adafruit\/Adafruit BME280 Library@\^2\.2\.4/);
{ const w = setProps(a, esp, { libAdd: 'servo' }); assert.equal(resolve(w, node(w, esp)!).find(r => r.id === 'servo')!.status, 'incompatible'); assert.ok(codes(w).includes('lib-arch'));
  const s = setProps(a, esp, { libSkip: 'pubsub' }); assert.ok(!resolve(s, node(s, esp)!).find(r => r.id === 'pubsub')); }

// ── code, diagramme, contrat
const fw = firmware(a, m).code;
for (const x of ['#include <Adafruit_BME280.h>', '#include <PubSubClient.h>', '#define PIN_SOIL 33', 'Adafruit_BME280 bme280;', 'doc["bme280_temp"] = bme280.readTemperature();', 'mqtt.publish("site/esp1/telemetry", payload);', 'WiFiClientSecure net;', 'const unsigned long PERIOD_MS = 60000UL;']) assert.ok(fw.includes(x), x);
assert.ok(!firmware(setProps(a, esp, { power: 'usb' }), m).code.includes('esp_deep_sleep'));
assert.ok(firmware(bat, node(bat, esp)!).code.includes('esp_deep_sleep'));
const pic = addNode(empty(), 'mcu', 'pic'); assert.match(firmware(pic, pic.nodes[0]).code, /PIC/);
const mm = mermaid(a); assert.match(mm, /^flowchart LR/); assert.ok(mm.includes(`${bme} -->|i2c| ${esp}`));
const ct = contract(a)[0]; assert.equal(ct.telemetry, 'site/esp1/telemetry'); assert.ok('bme280_temp' in ct.schema.properties && 'soil_soil' in ct.schema.properties);

// ── schéma électrique → architecture
const ie = fromCircuit(sampleEsp32());
assert.equal(ie.nodes.filter(n => n.kind === 'mcu').length, 1);
assert.deepEqual(ie.links.map(l => l.pin).sort(), ['D2', 'D4']);
assert.equal(ie.nodes.filter(n => n.type === 'led').length, 2);
assert.equal(fromCircuit(sampleEsp32(), ie).nodes.length, ie.nodes.length); // idempotent
// persistance dans le .dez
const saved = parseDez(serialize(withArch(sampleEsp32(), a)));
assert.deepEqual(archOf(saved).links, a.links); assert.equal(archOf(sampleEsp32()).nodes.length, 0);

// ── analyse
const xs = series('temp', 288, 7, { at: 150, amp: 12 });
assert.equal(xs.length, 288); assert.deepEqual(series('temp'), series('temp')); // déterministe
assert.ok(anomalies(xs).includes(150) && anomalies(series('temp')).length === 0);
const ev = threshold(series('temp'), 24.5, 23.5); assert.ok(ev.length >= 1 && ev.length <= 4, 'bascules ' + ev.length); // l'hystérésis évite le papillonnement
assert.deepEqual(threshold([1, 5, 4.9, 1.5, 5, 1], 4, 2).map(e => e.on), [true, false, true, false]);
assert.ok(Math.abs(trend([0, 1, 2, 3, 4, 5], 6).slope - 1) < 1e-9 && trend([0, 1, 2, 3], 4, 10).eta === 7);
assert.equal(summarize(xs, 1).events, 1); assert.equal(upstream(a, rule)?.id, bme);
// exemple fourni : sans erreur, autonome grâce au solaire, et le message tient dans une trame LoRa
import { example } from '../src/iot/example';
const ex = example(); assert.deepEqual(check(ex), []); // aucun constat, pas même une remarque
assert.equal(budget(ex, ex.nodes[0]).days, Infinity); assert.equal(budget(ex, ex.nodes[0]).battery, true);
assert.equal(linkStat(ex, ex.links.find(l => l.proto === 'lora')!).bytes, 6 + 2 + 2 + 13);
// textes : sept langues, mêmes clés partout, chaque constat traduit et les messages se remplissent
import { text } from '../src/iot/text';
const shape = (o: unknown): string[] => o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => typeof v === 'function' ? [k] : shape(v).map(x => k + '.' + x).concat(shape(v).length ? [] : [k])) : [];
import { GUIDE } from '../src/iot/guide';
for (const l of ['fr', 'en', 'de', 'pt', 'ar', 'sw', 'es'] as const) { const g = GUIDE[l]; assert.equal(g.steps.length, GUIDE.fr.steps.length, l); assert.deepEqual(g.links.map(k => k.tab), ['view', 'boards', 'projects', 'hw'], l); assert.ok(g.title && g.linksTitle && g.links.every(k => k.name && k.text), l); }
assert.deepEqual(text('fr').byteU, ['o', 'Ko', 'Mo']); assert.deepEqual(text('en').byteU, ['B', 'KB', 'MB']); // octets en français, bytes ailleurs
import { localArgs, nfOf } from '../src/iot/num';
assert.equal(nfOf('de')(3.3, 1), '3,3'); assert.equal(nfOf('en')(8640), '8,640'); assert.equal(nfOf('fr')(198.7, 1), '198,7'); assert.match(nfOf('ar')(3.3, 1), /^3[.,٫]3$/); assert.match(nfOf('sw')(1.5, 1), /1\.5/);
assert.deepEqual(localArgs(['ESP1', '3.3', '5', '12.50'], nfOf('de')), ['ESP1', '3,3', '5', '12,50']);
assert.ok(text('de').interpret('°C', { min: 1.5, max: 9.25, mean: 5, at: 150, events: 1, slope: 0.1, eta: 30 }, v => nfOf('de')(v, 1)).includes('5,0 °C'));
const ref = shape(text('fr')).sort();
// pluriels : « 1 erreur » ≠ « 2 erreurs », jamais vide ; l'arabe distingue 1, 2, 3 et 11
assert.equal(text('fr').kpi.errors(1), 'erreur'); assert.equal(text('fr').kpi.errors(2), 'erreurs'); assert.equal(text('es').kpi.errors(1), 'error'); assert.equal(text('es').kpi.warns(0), 'avisos'); assert.equal(text('de').kpi.warns(1), 'Warnung'); assert.equal(text('pt').kpi.errors(0), 'erros'); assert.equal(text('pt').kpi.errors(1), 'erro'); assert.equal(nfOf('pt')(8640), '8640'); assert.equal(nfOf('pt')(1234.5, 1).replace(/\s/g, ' '), '1234,5'); assert.equal(nfOf('pt')(12345).replace(/\s/g, ' '), '12 345'); // pt-PT : zéro au pluriel, pas de séparateur à 4 chiffres
for (const l of ['fr', 'en', 'de', 'pt', 'ar', 'sw', 'es'] as const) for (const n of [0, 1, 2, 3, 11, 100]) assert.ok(text(l).kpi.errors(n) && text(l).kpi.warns(n), `${l} ${n}`);
assert.equal(new Set([1, 2, 3, 11].map(n => text('ar').kpi.errors(n))).size, 4);
for (const l of ['en', 'de', 'pt', 'ar', 'sw', 'es'] as const) {
  assert.deepEqual(shape(text(l)).sort(), ref, l);
  const t = text(l);
  for (const [code, f] of Object.entries(t.finding)) { const msg = f(['A', 'B', 'C', 'D']); assert.ok(msg.includes('A') && !/undefined/.test(msg), `${l} ${code}`); }
  assert.ok(/\d/.test(t.interpret('°C', { min: 1, max: 9, mean: 5, at: 150, events: 1, slope: 0.1, eta: 30 })));
}
for (const code of check(ex.nodes.length ? { ...ex, nodes: [...ex.nodes, { id: 'z', kind: 'sensor', type: 'pir', name: 'PIR', props: {} }] } : ex).map(f => f.code)) assert.ok(code in text('de').finding, code);
console.log('IoT : OK');
