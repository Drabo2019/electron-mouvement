// Bibliothèque minimale de pièces (unités : mils, grille 100). Les pièces .dez inconnues restent affichées comme boîtes.
import type { Part } from './circuit';
export type Kind = 'R' | 'C' | 'D' | 'V' | 'G' | 'X'; // X : pièce à plusieurs broches, non simulée
export interface PartDef { type: string; kind: Kind; prefix: string; pins: Record<string, [number, number]>; prop: string; def: string; name: string }
export const LIB: Record<string, PartDef> = {
  resistor: { type: 'resistor', kind: 'R', prefix: 'R', pins: { '1': [-200, 0], '2': [200, 0] }, prop: 'resistance', def: '1k', name: 'Résistance' },
  capacitor: { type: 'capacitor', kind: 'C', prefix: 'C', pins: { '1': [-200, 0], '2': [200, 0] }, prop: 'capacitance', def: '100n', name: 'Condensateur' },
  led: { type: 'led', kind: 'D', prefix: 'LED', pins: { A: [-200, 0], K: [200, 0] }, prop: 'color', def: 'Red', name: 'LED' },
  diode: { type: 'diode', kind: 'D', prefix: 'D', pins: { A: [-200, 0], K: [200, 0] }, prop: 'model', def: '1N4148', name: 'Diode' },
  battery: { type: 'battery', kind: 'V', prefix: 'VCC', pins: { '+': [0, -200], '-': [0, 200] }, prop: 'voltage', def: '9V', name: 'Pile / source' },
  connector4: { type: 'connector4', kind: 'X', prefix: 'J', pins: { '1': [-200, -100], '2': [-200, 0], '3': [-200, 100], '4': [-200, 200] }, prop: 'model', def: 'Conn_4', name: 'Connecteur 4 broches' },
  dip8: { type: 'dip8', kind: 'X', prefix: 'U', pins: { '1': [-200, -100], '2': [-200, 0], '3': [-200, 100], '4': [-200, 200], '5': [200, 200], '6': [200, 100], '7': [200, 0], '8': [200, -100] }, prop: 'model', def: 'DIP-8', name: 'Circuit DIP-8' },
  ground: { type: 'ground', kind: 'G', prefix: 'GND', pins: { G: [0, 0] }, prop: '', def: '', name: 'Masse' },
};
// Tolère les noms de broches d'autres sources (pin1, anode, plus...).
export function canonPin(type: string, pin: string): string {
  const p = pin.toLowerCase(); const d = LIB[type]; if (!d) return pin;
  if (pin in d.pins) return pin;
  if (d.kind === 'X') return /\d+/.exec(pin)?.[0] ?? pin;
  if (d.kind === 'R' || d.kind === 'C') return /1|a$/.test(p) ? '1' : '2';
  if (d.kind === 'D') return /^a|anode|\+/.test(p) ? 'A' : 'K';
  if (d.kind === 'V') return /\+|plus|pos|vcc|vin/.test(p) ? '+' : '-';
  return 'G';
}
export function pinPos(part: Part, pin: string, view: 'schematic' = 'schematic'): [number, number] | null {
  const v = part.views[view]; const d = LIB[part.type]; if (!v || !d) return null;
  const o = d.pins[canonPin(part.type, pin)]; if (!o) return null;
  const r = (((v.rot ?? 0) % 360) + 360) % 360; let [x, y] = o;
  for (let i = 0; i < r / 90; i++) [x, y] = [-y, x]; // rotation horaire (y vers le bas)
  return [v.at[0] + x, v.at[1] + y];
}
// Valeurs SI : 4k7 non géré ; "470Ω", "1k", "2.2meg", "100nF", "9V".
export function parseValue(s: string | undefined, fallback = NaN): number {
  const rkm = /^\s*(\d+)([pnuµmkKMG])(\d+)\s*[A-Za-zΩ]*\s*$/.exec(s ?? ''); if (rkm) return parseValue(rkm[1] + '.' + rkm[3] + rkm[2], fallback); // notation 4k7
  const m = /^\s*([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*(meg|[pnuµmkKMG])?/i.exec(s ?? ''); if (!m) return fallback;
  const sf: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, m: 1e-3, k: 1e3, g: 1e9 };
  const x = (m[2] ?? '').toLowerCase(); const mult = x === 'meg' || m[2] === 'M' ? 1e6 : sf[x] ?? 1;
  return parseFloat(m[1]) * mult;
}
export const fmt = (x: number, u = '') => { const a = Math.abs(x); const [v, s] = a >= 1 ? [x, ''] : a >= 1e-3 ? [x * 1e3, 'm'] : a >= 1e-6 ? [x * 1e6, 'µ'] : a === 0 ? [0, ''] : [x * 1e9, 'n']; return `${+v.toPrecision(3)} ${s}${u}`; };
