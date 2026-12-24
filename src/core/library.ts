// Bibliothèque minimale de pièces (unités : mils, grille 100). Les pièces .dez inconnues restent affichées comme boîtes.
import { BOARDS, boardPins } from './boards';
import type { Circuit, Part } from './circuit';
import { SENSORS } from './sensors';
export type Kind = 'P' | 'R' | 'C' | 'D' | 'V' | 'G' | 'S' | 'Q' | 'K' | 'T' | 'X' | 'M' | 'N'; // N : module capteur ou afficheur (barrette en ligne, core/sensors.ts) ; T : potentiomètre et servomoteur (3 broches) ; S : bouton poussoir ; Q : transistor ; K : relais ; X : pièce à plusieurs broches ; M : carte programmable
export interface PartDef { type: string; kind: Kind; prefix: string; pins: Record<string, [number, number]>; prop: string; def: string; name: string; sym?: string /* forme du symbole (pièces du catalogue) */ }
export const LIB: Record<string, PartDef> = {
  resistor: { type: 'resistor', kind: 'R', prefix: 'R', pins: { '1': [-200, 0], '2': [200, 0] }, prop: 'resistance', def: '1k', name: 'Résistance' },
  capacitor: { type: 'capacitor', kind: 'C', prefix: 'C', pins: { '1': [-200, 0], '2': [200, 0] }, prop: 'capacitance', def: '100n', name: 'Condensateur' },
  led: { type: 'led', kind: 'D', prefix: 'LED', pins: { A: [-200, 0], K: [200, 0] }, prop: 'color', def: 'Red', name: 'LED' },
  diode: { type: 'diode', kind: 'D', prefix: 'D', pins: { A: [-200, 0], K: [200, 0] }, prop: 'model', def: '1N4148', name: 'Diode' },
  battery: { type: 'battery', kind: 'V', prefix: 'VCC', pins: { '+': [0, -200], '-': [0, 200] }, prop: 'voltage', def: '9V', name: 'Pile / source' },
  connector4: { type: 'connector4', kind: 'X', prefix: 'J', pins: { '1': [-200, -100], '2': [-200, 0], '3': [-200, 100], '4': [-200, 200] }, prop: 'model', def: 'Conn_4', name: 'Connecteur 4 broches' },
  dip8: { type: 'dip8', kind: 'X', prefix: 'U', pins: { '1': [-200, -100], '2': [-200, 0], '3': [-200, 100], '4': [-200, 200], '5': [200, 200], '6': [200, 100], '7': [200, 0], '8': [200, -100] }, prop: 'model', def: 'DIP-8', name: 'Circuit DIP-8' },
  button: { type: 'button', kind: 'S', prefix: 'SW', pins: { '1': [-200, 0], '2': [200, 0] }, prop: '', def: '', name: 'Bouton poussoir' },
  npn: { type: 'npn', kind: 'Q', prefix: 'Q', pins: { B: [-200, 0], C: [100, -200], E: [100, 200] }, prop: 'model', def: 'BC547', name: 'Transistor NPN' },
  motor: { type: 'motor', kind: 'R', prefix: 'M', pins: { '1': [-200, 0], '2': [200, 0] }, prop: 'resistance', def: '100', name: 'Moteur CC' },
  relay: { type: 'relay', kind: 'K', prefix: 'K', pins: { A1: [-200, -100], A2: [-200, 100], NC: [200, -100], NO: [200, 0], COM: [200, 100] }, prop: 'coil', def: '5V', name: 'Relais' },
  // potentiomètre : 2 est le curseur ; sa position (0 à 100 %) est dans props.pos
  potentiometer: { type: 'potentiometer', kind: 'T', prefix: 'P', pins: { '1': [-200, 0], '2': [0, -200], '3': [200, 0] }, prop: 'resistance', def: '10k', name: 'Potentiomètre' },
  buzzer: { type: 'buzzer', kind: 'R', prefix: 'BZ', pins: { '+': [-200, 0], '-': [200, 0] }, prop: '', def: '', name: 'Buzzer passif (piézo)' },
  servo: { type: 'servo', kind: 'T', prefix: 'SV', pins: { GND: [-200, 100], VCC: [-200, 0], SIG: [-200, -100] }, prop: '', def: '', name: 'Servomoteur' },
  ...Object.fromEntries(Object.entries(SENSORS).map(([type, s]): [string, PartDef] => [type, { type, kind: 'N', prefix: s.prefix, pins: Object.fromEntries(s.pins.map((p, i) => [p, [-200, (i - Math.floor(s.pins.length / 2)) * 100]])), prop: '', def: '', name: s.names[0] }])),
  ground: { type: 'ground', kind: 'G', prefix: 'GND', pins: { G: [0, 0] }, prop: '', def: '', name: 'Masse' },
  ...Object.fromEntries(Object.entries(BOARDS).map(([type, b]): [string, PartDef] => [type, { type, kind: 'M', prefix: b.prefix, pins: boardPins(b), prop: '', def: '', name: b.name }])),
};
// Circuits intégrés DIP-8 courants (brochages des fiches techniques). names : broches 1 à 8 ; vcc : broche d'alimentation ;
// gnd : broche à relier à la masse ; vee : alimentation négative, à la masse en alimentation simple.
export interface IC { names: string[]; vcc: string; gnd?: string; vee?: string }
export const ICS: Record<string, IC> = {
  NE555: { names: ['GND', 'TRIG', 'OUT', 'RST', 'CTRL', 'THR', 'DIS', 'VCC'], vcc: '8', gnd: '1' },
  LM358: { names: ['OUT1', 'IN1−', 'IN1+', 'V−', 'IN2+', 'IN2−', 'OUT2', 'V+'], vcc: '8', vee: '4' },
  LM741: { names: ['OFS1', 'IN−', 'IN+', 'V−', 'OFS2', 'OUT', 'V+', 'NC'], vcc: '7', vee: '4' },
  ATtiny85: { names: ['PB5', 'PB3', 'PB4', 'GND', 'PB0', 'PB1', 'PB2', 'VCC'], vcc: '8', gnd: '4' },
};
export const icOf = (p: Part): IC | undefined => p.type === 'dip8' ? ICS[p.props.model] : undefined;
// Transistors NPN en boîtier TO-92. order : pattes 1 à 3 de gauche à droite, face plate vers soi (fiches techniques) ; icMax en A.
export const NPNS: Record<string, { order: 'CBE' | 'EBC'; icMax: number }> = {
  BC547: { order: 'CBE', icMax: 0.1 },
  '2N3904': { order: 'EBC', icMax: 0.2 },
  PN2222A: { order: 'EBC', icMax: 0.6 },
};
export const npnOf = (p: Part) => NPNS[p.props.model] ?? NPNS.BC547;
// Relais SRD (boîtier courant à 1 contact inverseur) : résistance de la bobine selon sa tension nominale (fiche technique).
export const COILS: Record<string, number> = { '5V': 70, '9V': 225, '12V': 400 };
export const coilOf = (p: Part) => { const v = p.props.coil in COILS ? p.props.coil : '5V'; return { volts: parseFloat(v), ohms: COILS[v] }; };
// Place proposée à une nouvelle pièce du schéma : une carte, haute, va à gauche du montage ; le reste s'aligne en dessous.
export function spot(c: Circuit, type: string): [number, number] {
  if (LIB[type]?.kind === 'M') {
    const left = Math.min(1000, ...c.parts.map(p => (p.views.schematic?.at[0] ?? 1000) - (BOARDS[p.type] ? 400 : 200)));
    return [Math.round((left - 500) / 100) * 100, 500];
  }
  const n = c.parts.length; return [(n % 4) * 500, 1000 + Math.floor(n / 4) * 400];
}
// Tolère les noms de broches d'autres sources (pin1, anode, plus...).
export function canonPin(type: string, pin: string): string {
  const p = pin.toLowerCase(); const d = LIB[type]; if (!d) return pin;
  if (pin in d.pins || d.kind === 'M' || d.kind === 'T' || d.kind === 'N') return pin;
  if (d.kind === 'X') return /\d+/.exec(pin)?.[0] ?? pin;
  if (d.kind === 'R' || d.kind === 'C' || d.kind === 'S') return /1|a$/.test(p) ? '1' : '2';
  if (d.kind === 'D') return /^a|anode|\+/.test(p) ? 'A' : 'K';
  if (d.kind === 'Q') return /^b/.test(p) ? 'B' : /^c/.test(p) ? 'C' : 'E';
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
export const potPos = (p: Part) => { const v = parseFloat(p.props.pos ?? '50'); return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 50; };
// Valeurs SI : 4k7 non géré ; "470Ω", "1k", "2.2meg", "100nF", "9V".
export function parseValue(s: string | undefined, fallback = NaN): number {
  const rkm = /^\s*(\d+)([pnuµmkKMG])(\d+)\s*[A-Za-zΩ]*\s*$/.exec(s ?? ''); if (rkm) return parseValue(rkm[1] + '.' + rkm[3] + rkm[2], fallback); // notation 4k7
  const m = /^\s*([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*(meg|[pnuµmkKMG])?/i.exec(s ?? ''); if (!m) return fallback;
  const sf: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, m: 1e-3, k: 1e3, g: 1e9 };
  const x = (m[2] ?? '').toLowerCase(); const mult = x === 'meg' || m[2] === 'M' ? 1e6 : sf[x] ?? 1;
  return parseFloat(m[1]) * mult;
}
export const fmt = (x: number, u = '') => { const a = Math.abs(x); const [v, s] = a >= 1 ? [x, ''] : a >= 1e-3 ? [x * 1e3, 'm'] : a >= 1e-6 ? [x * 1e6, 'µ'] : a === 0 ? [0, ''] : [x * 1e9, 'n']; return `${+v.toPrecision(3)} ${s}${u}`; };
