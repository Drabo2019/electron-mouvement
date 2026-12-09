// Exécution des programmes des cartes dans le simulateur : le programme pilote les broches, le circuit renvoie les niveaux lus.
import { simulate, type SimResult } from '../sim';
import { buildNetlist } from '../sim/netlist';
import { BOARDS, type PinState } from './boards';
import type { Circuit, Part } from './circuit';
import { LIB } from './library';
import { compilePython } from './python';
import { compile, runner } from './sketch';

export const boardParts = (c: Circuit) => c.parts.filter(p => BOARDS[p.type]);
export const isPython = (p: Part) => p.props.lang === 'py' && !!BOARDS[p.type].py;
// Chaque langage garde son programme : changer de langage ne perd rien.
export const codeOf = (p: Part) => isPython(p) ? p.props.py ?? BOARDS[p.type].py! : p.props.code ?? BOARDS[p.type].code;
export const compileFor = (p: Part) => {
  const b = BOARDS[p.type];
  return isPython(p) ? compilePython(codeOf(p), { type: p.type, led: b.led, adcBits: b.adc.bits }) : compile(codeOf(p), { intBits: b.intBits, constants: b.constants });
};
// servos : angle de chaque servomoteur ; buzz : fréquence de chaque buzzer qui sonne (identifiants de pièces).
export interface McuFrame { r: SimResult; serial: string; leds: ReadonlySet<number>; servos: Record<number, number>; buzz: Record<number, number>; ms: number; e?: string }

// Lève une SketchError si un programme ne se compile pas.
export function session(start: Circuit) {
  let circuit = start, pressed: ReadonlySet<number> = new Set(), serial = '', error = '', time = 0;
  let solved: SimResult | null = null;
  const io = new Map<number, Map<string, PinState>>(); const missing = new Set<string>();
  const solve = () => solved ??= simulate(circuit, pressed, io);
  const angles: Record<number, number> = {}; // un servo garde sa dernière position
  const runs = boardParts(start).map(p => {
    const b = BOARDS[p.type]; const pins = new Map<string, PinState>(); io.set(p.id, pins);
    const tones = new Map<number, number>(); // broche → instant d'arrêt d'un tone() à durée limitée
    const pinOf = (n: number) => {
      const name = b.label(n);
      if (!(name in LIB[p.type].pins) && n !== b.led) missing.add(`${p.label} : la broche ${n} n'est pas dessinée sur le schéma.`);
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
    const r: ReturnType<typeof runner> = runner(compileFor(p), {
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
        if (b.pwm && !b.pwm.includes(n)) { missing.add(`${p.label} : la broche ${n} n'a pas de PWM, elle reste tout ou rien (PWM : ${b.pwm.join(', ')}).`); duty = v < 128 ? 0 : 1; }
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
    });
    return { advance: (ms: number) => { r.advance(ms); for (const [n, until] of tones) if (r.now() >= until) out(n, 0); } };
  });
  let wiring: { of: Circuit; node: Map<string, number> } | null = null;
  // Ce que font les servomoteurs et les buzzers, d'après la broche de carte reliée au même point qu'eux.
  const actuators = (r: SimResult) => {
    const servos: Record<number, number> = {}, buzz: Record<number, number> = {};
    if (!circuit.parts.some(p => p.type === 'servo' || p.type === 'buzzer')) return { servos, buzz };
    if (wiring?.of !== circuit) wiring = { of: circuit, node: buildNetlist(circuit).pinNode };
    const node = wiring.node;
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
      if (!error) try { for (const r of runs) r.advance(ms); time += ms; } catch (e) { error = (e as Error).message; }
      const r = solve();
      const leds = new Set(boardParts(circuit).filter(p => { const s = io.get(p.id)?.get(BOARDS[p.type].label(BOARDS[p.type].led)); return s?.mode === 1 && s.value > 0; }).map(p => p.id));
      return { r: missing.size ? { ...r, warnings: [...r.warnings, ...missing] } : r, serial, leds, ...actuators(r), ms: time, ...(error ? { e: error } : {}) };
    },
  };
}
