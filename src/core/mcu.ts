// Exécution des programmes des cartes dans le simulateur : le programme pilote les broches, le circuit renvoie les niveaux lus.
import { simulate, type SimResult } from '../sim';
import { BOARDS, type PinState } from './boards';
import type { Circuit, Part } from './circuit';
import { LIB } from './library';
import { compile, runner } from './sketch';

export const boardParts = (c: Circuit) => c.parts.filter(p => BOARDS[p.type]);
export const codeOf = (p: Part) => p.props.code ?? BOARDS[p.type].code;
export const compileFor = (p: Part) => { const b = BOARDS[p.type]; return compile(codeOf(p), { intBits: b.intBits, constants: b.constants }); };
export interface McuFrame { r: SimResult; serial: string; leds: ReadonlySet<number>; ms: number; e?: string }

// Lève une SketchError si un programme ne se compile pas.
export function session(start: Circuit) {
  let circuit = start, pressed: ReadonlySet<number> = new Set(), serial = '', error = '', time = 0;
  let solved: SimResult | null = null;
  const io = new Map<number, Map<string, PinState>>(); const missing = new Set<string>();
  const solve = () => solved ??= simulate(circuit, pressed, io);
  const runs = boardParts(start).map(p => {
    const b = BOARDS[p.type]; const pins = new Map<string, PinState>(); io.set(p.id, pins);
    const pinOf = (n: number) => {
      const name = b.label(n);
      if (!(name in LIB[p.type].pins) && n !== b.led) missing.add(`${p.label} : la broche ${n} n'est pas dessinée sur le schéma.`);
      let s = pins.get(name); if (!s) pins.set(name, s = { mode: 0, value: 0 });
      return { name, s };
    };
    const set = (n: number, change: Partial<PinState>) => {
      const { s } = pinOf(n); if (Object.entries(change).every(([k, v]) => s[k as keyof PinState] === v)) return;
      Object.assign(s, change); solved = null;
    };
    return runner(compileFor(p), {
      pinMode: (n, mode) => set(n, { mode }),
      write: (n, value) => set(n, { value }),
      read: n => { const { name, s } = pinOf(n); if (s.mode === 1) return s.value; return (solve().pinV[`${p.id}.${name}`] ?? 0) > b.volts / 2 ? 1 : 0; },
      print: text => { serial = (serial + text).slice(-4000); },
    });
  });
  return {
    advance(ms: number, c: Circuit, down: ReadonlySet<number>): McuFrame {
      if (c !== circuit || down !== pressed) { circuit = c; pressed = down; solved = null; }
      if (!error) try { for (const r of runs) r.advance(ms); time += ms; } catch (e) { error = (e as Error).message; }
      const r = solve();
      const leds = new Set(boardParts(circuit).filter(p => { const s = io.get(p.id)?.get(BOARDS[p.type].label(BOARDS[p.type].led)); return s?.mode === 1 && s.value === 1; }).map(p => p.id));
      return { r: missing.size ? { ...r, warnings: [...r.warnings, ...missing] } : r, serial, leds, ms: time, ...(error ? { e: error } : {}) };
    },
  };
}
