// Exécution des programmes des cartes dans le simulateur : le programme pilote les broches, le circuit renvoie les niveaux lus.
import { simulate, type SimResult } from '../sim';
import { buildNetlist } from '../sim/netlist';
import { BOARDS, type PinState } from './boards';
import type { Engine } from './chip';
import type { Circuit, Part } from './circuit';
import { LIB } from './library';
import { compilePython } from './python';
import { compile, runner } from './sketch';
import type { Device, Query, Screen } from './sensorlibs';
import { SENSORS, reading, vccPin } from './sensors';
import { MCU } from '../iot/catalog';

export const boardParts = (c: Circuit) => c.parts.filter(p => BOARDS[p.type]);
export const isPython = (p: Part) => p.props.lang === 'py' && !!BOARDS[p.type].py;
// Chaque langage garde son programme : changer de langage ne perd rien.
export const codeOf = (p: Part) => isPython(p) ? p.props.py ?? BOARDS[p.type].py! : p.props.code ?? BOARDS[p.type].code;
export const compileFor = (p: Part) => {
  const b = BOARDS[p.type];
  if (b.noSim) return function* (): Generator<number, void, void> {}; // rien à compiler ni à exécuter
  return isPython(p) ? compilePython(codeOf(p), { type: p.type, led: b.led, adcBits: b.adc.bits }) : compile(codeOf(p), { intBits: b.intBits, constants: b.constants, pinName: p.type === 'stm32' ? b.label : undefined });
};
// servos : angle de chaque servomoteur ; buzz : fréquence de chaque buzzer qui sonne (identifiants de pièces).
export interface McuFrame { r: SimResult; screens: Record<number, Screen>; serial: string; leds: ReadonlySet<number>; servos: Record<number, number>; buzz: Record<number, number>; ms: number; e?: string }

const SLICE = 5; // ms : pas d'échange entre une puce émulée et le circuit
// Lève une SketchError si un programme ne se compile pas.
// engines : cartes émulées pour de vrai (les autres passent par l'interpréteur).
// budget : temps de calcul (ms) accordé par appel ; au-delà, la puce émulée prend du retard au lieu de figer l'écran.
export function session(start: Circuit, engines: ReadonlyMap<number, Engine> = new Map(), budget = Infinity) {
  let circuit = start, pressed: ReadonlySet<number> = new Set(), serial = '', error = '', time = 0;
  let solved: SimResult | null = null;
  const io = new Map<number, Map<string, PinState>>(); const missing = new Set<string>();
  const solve = () => solved ??= simulate(circuit, pressed, io);
  let wiring: { of: Circuit; node: Map<string, number> } | null = null;
  const netOf = () => { if (wiring?.of !== circuit) wiring = { of: circuit, node: buildNetlist(circuit).pinNode }; return wiring.node; };
  // Module qui répond à un programme : alimenté, masse commune, et ses lignes de données reliées aux broches de cette carte.
  const device = (board: Part, q: Query): Device | undefined => {
    const node = netOf(), on = (key: string, name: string) => node.get(key) !== undefined && node.get(key) === node.get(`${board.id}.${name}`);
    const r = solve();
    for (const d of circuit.parts) {
      const s = SENSORS[d.type]; if (!s || !q.types.includes(d.type)) continue;
      if ((r.pinV[`${d.id}.${vccPin(d.type)}`] ?? 0) - (r.pinV[`${d.id}.GND`] ?? 0) < s.vmin - 0.3 || node.get(`${d.id}.GND`) !== 0) continue;
      if ('pin' in q) { if (!on(`${d.id}.${q.sig}`, BOARDS[board.type].label(q.pin))) continue; }
      else { const i2c = MCU[board.type]?.i2c; if (!i2c || !on(`${d.id}.SDA`, i2c[0]) || !on(`${d.id}.SCL`, i2c[1])) continue; if (q.addr !== undefined && q.addr !== (d.type === 'bh1750' && node.get(`${d.id}.ADDR`) === node.get(`${d.id}.${vccPin(d.type)}`) ? 0x5c : s.addr)) continue; }
      return { id: d.id, type: d.type, props: d.props };
    }
  };
  const screens: Record<number, Screen> = {};
  const angles: Record<number, number> = {}; // un servo garde sa dernière position
  const runs: ((ms: number) => void)[] = []; const chips: ((ms: number) => void)[] = []; let late = false;
  for (const p of boardParts(start)) {
    const b = BOARDS[p.type]; const pins = new Map<string, PinState>(); io.set(p.id, pins);
    if (b.noSim) { missing.add(`${p.label} : le programme du ${b.name} n'est pas simulé ; ses broches restent en haute impédance.`); continue; }
    const tones = new Map<number, number>(); // broche → instant d'arrêt d'un tone() à durée limitée
    const shown = (n: number) => p.type === 'stm32' ? b.label(n) : n; // le programme STM32 nomme ses broches PA0, PB1…
    const pinOf = (n: number) => {
      const name = b.label(n);
      if (!(name in LIB[p.type].pins) && n !== b.led) missing.add(`${p.label} : la broche ${shown(n)} n'est pas dessinée sur le schéma.`);
      let s = pins.get(name); if (!s) pins.set(name, s = { mode: 0, value: 0, hz: 0, deg: -1 });
      return { name, s };
    };
    const set = (n: number, change: Partial<PinState>) => {
      const { s } = pinOf(n); if (Object.entries(change).every(([k, v]) => s[k as keyof PinState] === v)) return;
      Object.assign(s, change); solved = null;
    };
    // sortie pilotée : arrête aussi le tone() en cours sur la broche
    const out = (n: number, value: number, hz = 0, deg = -1) => { tones.delete(n); set(n, { mode: 1, value, hz, deg }); };
    const volts = (name: string) => solve().pinV[`${p.id}.${name}`] ?? 0;
    const engine = engines.get(p.id);
    const hardware: Parameters<typeof runner>[1] = {
      pinMode: (n, mode) => set(n, { mode }),
      write: (n, value) => { tones.delete(n); set(n, { value, hz: 0, deg: -1 }); }, // sur une entrée, ne change pas le mode
      read: n => { const { name, s } = pinOf(n); if (s.mode === 1) return s.value >= 0.5 ? 1 : 0; return volts(name) > b.volts / 2 ? 1 : 0; },
      analogRead: n => {
        const gpio = p.type === 'uno' && n < 6 ? n + 14 : n; // analogRead(0) lit A0
        if (!b.adc.pins.includes(gpio)) return -1;
        const { name, s } = pinOf(gpio); const v = s.mode === 1 ? s.value * b.volts : volts(name);
        return Math.round(Math.max(0, Math.min(1, v / b.volts)) * (2 ** b.adc.bits - 1));
      },
      analogWrite: (n, v) => {
        let duty = v / 255;
        if (b.pwm && !b.pwm.includes(n)) { missing.add(`${p.label} : la broche ${shown(n)} n'a pas de PWM, elle reste tout ou rien (PWM : ${b.pwm.map(shown).join(', ')}).`); duty = v < 128 ? 0 : 1; }
        out(n, duty, duty > 0 && duty < 1 ? 490 : 0);
      },
      tone: (n, hz, ms) => { out(n, 0.5, hz); if (ms > 0) tones.set(n, r.now() + ms); },
      noTone: n => out(n, 0),
      servo: (n, deg) => deg < 0 ? out(n, 0) : out(n, (544 + deg * (2400 - 544) / 180) / 20000, 50, deg), // impulsion de la bibliothèque Servo, toutes les 20 ms
      pwm: (n, duty, hz) => {
        const us = hz >= 40 && hz <= 60 ? duty / hz * 1e6 : 0; // impulsion de servomoteur, vers 50 Hz
        const deg = us >= 400 && us <= 2600 ? Math.round(Math.max(0, Math.min(180, (us - 544) * 180 / (2400 - 544)))) : -1;
        out(n, duty, duty > 0 && duty < 1 ? hz : 0, deg);
      },
      print: text => { serial = (serial + text).slice(-4000); },
      device: q => device(p, q),
      show: (id, s) => { screens[id] = s; },
      // HC-SR04 : durée de l'écho, aller-retour du son (58 µs par cm), si TRIG est bien pilotée par la carte
      pulseIn: n => {
        const d = device(p, { types: ['hcsr04'], pin: n, sig: 'ECHO' }); if (!d) return 0;
        const trig = netOf().get(`${d.id}.TRIG`);
        return [...pins].some(([name, s]) => s.mode === 1 && netOf().get(`${p.id}.${name}`) === trig) ? reading(d.props, d.type, 'dist') * 2 / 0.0343 : 0;
      },
    };
    if (engine) {
      const chip = engine({
        mode: hardware.pinMode, pwm: hardware.pwm!, print: hardware.print,
        volts: n => { const name = b.label(n); return name in LIB[p.type].pins ? volts(name) : undefined; },
      });
      chips.push(ms => chip.advance(ms));
      continue;
    }
    const r: ReturnType<typeof runner> = runner(compileFor(p), hardware);
    runs.push(ms => { r.advance(ms); for (const [n, until] of tones) if (r.now() >= until) out(n, 0); });
  }
  // les puces émulées avancent par petites tranches, pour lire des entrées à jour
  const emulate = (ms: number) => {
    const end = performance.now() + budget; let done = 0;
    while (done < ms) {
      const step = Math.min(SLICE, ms - done); for (const c of chips) c(step); done += step;
      if (performance.now() > end) break;
    }
    late = done < ms; return done;
  };
  // Ce que font les servomoteurs et les buzzers, d'après la broche de carte reliée au même point qu'eux.
  const actuators = (r: SimResult) => {
    const servos: Record<number, number> = {}, buzz: Record<number, number> = {};
    if (!circuit.parts.some(p => p.type === 'servo' || p.type === 'buzzer')) return { servos, buzz };
    const node = netOf();
    const driving = (key: string, want: (s: PinState) => boolean) => {
      const at = node.get(key); if (!at) return undefined;
      for (const [id, pins] of io) for (const [name, s] of pins) if (s.mode === 1 && want(s) && node.get(`${id}.${name}`) === at) return s;
      return undefined;
    };
    const across = (id: number, a: string, b: string) => (r.pinV[`${id}.${a}`] ?? 0) - (r.pinV[`${id}.${b}`] ?? 0);
    for (const p of circuit.parts) {
      if (p.type === 'servo') {
        const s = driving(`${p.id}.SIG`, s => s.deg! >= 0);
        if (s && across(p.id, 'VCC', 'GND') >= 4) angles[p.id] = s.deg!;
        servos[p.id] = angles[p.id] ?? 90;
      } else if (p.type === 'buzzer') {
        const s = driving(`${p.id}.+`, s => s.hz! > 0) ?? driving(`${p.id}.-`, s => s.hz! > 0);
        if (s && Math.abs(across(p.id, '+', '-')) > 0.2) buzz[p.id] = s.hz!;
      }
    }
    return { servos, buzz };
  };
  return {
    advance(ms: number, c: Circuit, down: ReadonlySet<number>): McuFrame {
      if (c !== circuit || down !== pressed) { circuit = c; pressed = down; solved = null; }
      if (!error) try { const done = chips.length ? emulate(ms) : ms; for (const run of runs) run(done); time += done; } catch (e) { error = (e as Error).message; }
      const r = solve();
      const leds = new Set(boardParts(circuit).filter(p => { const s = io.get(p.id)?.get(BOARDS[p.type].label(BOARDS[p.type].led)); return s?.mode === 1 && (BOARDS[p.type].ledLow ? s.value < 1 : s.value > 0); }).map(p => p.id));
      const notes = late ? [...missing, 'Émulation plus lente que le temps réel sur cet appareil.'] : [...missing];
      return { r: notes.length ? { ...r, warnings: [...r.warnings, ...notes] } : r, screens: { ...screens }, serial, leds, ...actuators(r), ms: time, ...(error ? { e: error } : {}) };
    },
  };
}
