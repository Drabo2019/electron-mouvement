// Studio IoT : de l'architecture au simulateur. On pose la carte et ses composants simulables dans le schéma, câblés, avec une version
// « simulateur » du firmware : les bus (I²C, SPI…) et le réseau n'existent pas dans le simulateur, leurs valeurs sont synthétiques
// et le message part sur le moniteur série au lieu du Wi-Fi, du LoRa ou du MQTT.
import { isGnd } from '../core/boards';
import type { Circuit, Part, Wire } from '../core/circuit';
import { LIB, pinPos } from '../core/library';
import { board, linksOf, node, type ALink, type ANode, type Arch } from './arch';
import { PROTO } from './catalog';
import { fill, ident, SNIP } from './gen';

// Composants du catalogue que le simulateur sait faire vivre, et la pièce du schéma qui les représente.
const REAL: Record<string, { lib: string; props?: Record<string, string> }> = {
  led: { lib: 'led' }, buzzer: { lib: 'buzzer' }, servo: { lib: 'servo' }, button: { lib: 'button' },
  pot: { lib: 'potentiometer', props: { pos: '50' } }, soil: { lib: 'potentiometer', props: { pos: '40', resistance: '10k' } }, mq135: { lib: 'potentiometer', props: { pos: '30', resistance: '10k' } },
};
const STAND_IN = new Set(['soil', 'mq135']); // une vraie sonde n'existe pas : un potentiomètre en tient lieu
const WAVE: Record<string, [number, number]> = { temp: [21, 4], hum: [55, 10], pres: [1013, 5], lux: [400, 380], dist: [120, 30], air: [450, 80], volts: [4.8, 0.2], ma: [40, 15], lat: [48.85, 0.01], lon: [2.35, 0.01] };
const BOOL = new Set(['motion', 'button']);

export interface SimNotes { standIn: string[]; synthetic: string[]; skipped: string[]; network?: string }
export type SimResult = { circuit: Circuit; notes: SimNotes; code: string } | { error: 'nosim' };

const pinToken = (p: string) => /^D\d+$/.test(p) ? p.slice(1) : /^GP\d+$/.test(p) ? p.slice(2) : p;

export function simCode(a: Arch, m: ANode, wired: Map<string, ALink>, notes: SimNotes): string {
  const b = board(m); const defs: string[] = [], decl: string[] = [], setup: string[] = [], reads: [string, string][] = [], act: string[] = [];
  for (const o of a.nodes) {
    const l = wired.get(o.id); const v = ident(o.name);
    if (l?.pin) defs.push(`#define PIN_${v.toUpperCase()} ${pinToken(l.pin)} // ${o.name}`);
    if (l && o.type === 'led') { setup.push(`pinMode(PIN_${v.toUpperCase()}, OUTPUT);`); act.push(`digitalWrite(PIN_${v.toUpperCase()}, tick % 2);`); }
    else if (l && o.type === 'buzzer') act.push(`tone(PIN_${v.toUpperCase()}, 880, 100);`);
    else if (l && o.type === 'servo') { decl.push(`Servo ${v};`); setup.push(`${v}.attach(PIN_${v.toUpperCase()});`); act.push(`${v}.write(tick % 2 ? 150 : 30);`); }
    else if (l && o.type === 'button') setup.push(`pinMode(PIN_${v.toUpperCase()}, INPUT_PULLUP);`);
  }
  // mesures : celles du vrai matériel simulé, sinon une onde triangulaire (les bus et les capteurs absents du simulateur)
  for (const l of linksOf(a, m.id)) {
    const o = node(a, l.from === m.id ? l.to : l.from)!; if (o.kind !== 'sensor' || l.to !== m.id) continue;
    const v = ident(o.name), s = SNIP[o.type];
    for (const [k, e] of s?.read ?? [['v', '']]) {
      const key = `${v}_${k}`;
      if (wired.has(o.id) && REAL[o.type] && s?.read) reads.push([key, `(${fill(e, v, '')})`]);
      else if (BOOL.has(k)) reads.push([key, '(tick % 5 == 0)']);
      else { const [bs, am] = WAVE[k] ?? [50, 10]; reads.push([key, `wave(${bs}, ${am}, ${20000 + reads.length * 3000})`]); }
    }
    if (!wired.has(o.id) || !REAL[o.type]) notes.synthetic.push(o.name);
  }
  const period = Math.round(3600000 / Math.max(1, +m.props.rate || 60));
  const out = [`// Version « simulateur » du firmware de ${m.name}, générée par le Studio IoT.`,
    '// Le réseau et les capteurs à bus (I²C, SPI, 1-Wire…) ne sont pas simulés : leurs valeurs sont synthétiques et le message part sur le moniteur série.',
    wired.size && [...wired.values()].some(l => node(a, l.to)?.type === 'servo') ? '#include <Servo.h>' : '', '', ...defs, `#define ADC_MAX ${(1 << b.adc.bits) - 1}.0`,
    `const unsigned long SIM_PERIOD_MS = ${Math.min(2000, period)}; // accéléré : le vrai firmware émet toutes les ${period} ms`, 'int tick = 0;', ...decl, '',
    '// onde triangulaire entre base - amp et base + amp, de période p (ms)', 'float wave(float base, float amp, long p) {', '  float t = (millis() % p) / (float)p;', '  if (t < 0.5) return base - amp + 4 * amp * t;', '  return base + 3 * amp - 4 * amp * t;', '}', '',
    'void setup() {', '  Serial.begin(115200);', ...setup.map(x => '  ' + x), '}', '', 'void loop() {', '  tick++;',
    ...reads.map(([k, e], i) => `  Serial.print("${i ? ',' : '{'}\\"${k}\\":"); Serial.print(${e}, 1);`), reads.length ? '  Serial.println("}");' : '  Serial.println("{}");',
    ...(act.length ? ['  // commandes de démonstration : en vrai, ce sont les règles du nuage qui les envoient', ...act.map(x => '  ' + x)] : []), '  delay(SIM_PERIOD_MS);', '}', ''];
  return out.filter((x, i, arr) => !(x === '' && arr[i - 1] === '')).join('\n');
}

export function toSimulator(a: Arch, m: ANode, base: Circuit): SimResult {
  const b = board(m); if (!b || b.noSim) return { error: 'nosim' };
  const parts: Part[] = []; const wires: Wire[] = [];
  const mk = (type: string, label: string, props: Record<string, string>, at: [number, number], rot = 0): Part => { const p: Part = { id: parts.length + 1, type, label, props, views: { schematic: { at, rot } } }; parts.push(p); return p; };
  const notes: SimNotes = { standIn: [], synthetic: [], skipped: [], ...(a.links.some(l => l.from === m.id && PROTO[l.proto].radio && !['actuator', 'mcu'].includes(node(a, l.to)?.kind ?? '')) ? { network: a.links.find(l => l.from === m.id && PROTO[l.proto].radio)!.proto } : {}) };
  const mcu = mk(m.type, m.name, {}, [0, 800]);
  const pins = [...b.left, ...b.right]; const sideOf = (pin: string) => b.left.includes(pin) ? -1 : 1;
  const pick = (names: string[], side: number) => names.filter(n => pins.includes(n)).sort((x, y) => +(sideOf(x) !== side) - +(sideOf(y) !== side))[0];
  const gnd = (side: number) => pick(pins.filter(isGnd), side)!, v5 = (side: number) => pick(['5V', 'VIN', 'VBUS'], side), v3 = (side: number) => pick([b.volts >= 4.5 ? '5V' : '3V3', '3V3', '5V'], side)!;
  let wid = 1000; const bus = { n: 0 };
  const wire = (p: Part, pp: string, q: Part, qp: string, busX?: number) => {
    const A = pinPos(p, pp)!, B = pinPos(q, qp)!; const mid = busX ?? (A[0] + B[0]) / 2;
    wires.push({ id: wid++, view: 'schematic', points: busX === undefined && Math.abs(A[1] - B[1]) < 1 ? [A, B] : [A, [mid, A[1]], [mid, B[1]], B], from: { part: p.id, pin: pp }, to: { part: q.id, pin: qp } });
  };
  const rows = { '-1': 0, '1': 0 }; const wired = new Map<string, ALink>();
  for (const l of linksOf(a, m.id)) {
    const o = node(a, l.from === m.id ? l.to : l.from)!; const r = REAL[o.type];
    if (!['gpio', 'adc', 'pwm'].includes(l.proto) || !l.pin || !LIB[r?.lib ?? '']) { if (o.kind === 'actuator') notes.skipped.push(o.name); continue; }
    const side = sideOf(l.pin), key = String(side) as '-1' | '1', y = 200 + rows[key]++ * 450, rot = side < 0 ? 180 : 0, x1 = side * 850, x2 = side * 1450, bx = side * (2000 + 70 * bus.n++);
    wired.set(o.id, l);
    if (STAND_IN.has(o.type)) notes.standIn.push(o.name);
    if (o.type === 'led') { const R = mk('resistor', 'R' + (parts.length), { resistance: '330' }, [x1, y], rot), D = mk('led', o.name, { color: 'Green' }, [x2, y], rot); wire(mcu, l.pin, R, '1'); wire(R, '2', D, 'A'); wire(D, 'K', mcu, gnd(side), bx); }
    else if (o.type === 'buzzer') { const Z = mk('buzzer', o.name, {}, [x1, y], rot); wire(mcu, l.pin, Z, '+'); wire(Z, '-', mcu, gnd(side), bx); }
    else if (o.type === 'servo') { const S = mk('servo', o.name, {}, [x1, y], rot); wire(mcu, l.pin, S, 'SIG'); wire(S, 'VCC', mcu, v5(side) ?? v3(side), bx + side * 35); wire(S, 'GND', mcu, gnd(side), bx); }
    else if (o.type === 'button') { const K = mk('button', o.name, {}, [x1, y], rot); wire(mcu, l.pin, K, '1'); wire(K, '2', mcu, gnd(side), bx); }
    else { const P = mk('potentiometer', o.name, { ...r.props }, [x1, y + 100], rot); wire(P, '1', mcu, v3(side), bx + side * 35); wire(mcu, l.pin, P, '2'); wire(P, '3', mcu, gnd(side), bx); }
  }
  // les actionneurs à bus (écran, moteur, relais) ne sont pas dans le simulateur
  for (const l of linksOf(a, m.id)) { const o = node(a, l.from === m.id ? l.to : l.from)!; if (o.kind === 'actuator' && !wired.has(o.id) && !notes.skipped.includes(o.name)) notes.skipped.push(o.name); }
  const code = simCode(a, m, wired, notes);
  mcu.props.code = code;
  return { circuit: { ...base, parts, wires, nextId: 5000 }, notes, code };
}
