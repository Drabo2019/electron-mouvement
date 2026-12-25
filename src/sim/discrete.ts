// Composants discrets du catalogue rendus simulables, reconnus par la forme de leur symbole (props.sym) et les noms de leurs broches.
// Modèles simplifiés : passifs (R, C, L), diodes (Schottky, Zener, TVS…), transistors bipolaires PNP, MOSFET et JFET (loi quadratique), IGBT, thyristor, triac, diac.
import type { Part } from '../core/circuit';
import { parseValue } from '../core/library';
import { roleSlots } from '../core/catalog';

export type Disc =
  | { t: 'R' | 'C' | 'L'; value: number }
  | { t: 'B'; z: number } // perle de ferrite : impédance à 100 MHz (ohms)
  | { t: 'D'; is: number; n: number; vz?: number; bi?: boolean; photo?: number /* courant photoélectrique (A) */ }
  | { t: 'X'; ratio: number } // transformateur : spires du secondaire / spires du primaire
  | { t: 'Y'; f0: number } // quartz : fréquence de résonance (Hz)
  | { t: 'Q'; pol: 1 | -1 }
  | { t: 'F'; pol: 1 | -1; vth: number; k: number; igbt?: boolean }
  | { t: 'THY'; bi: boolean; vbo: number; gate: boolean };

// Pièces dont la valeur est une résistance fixe (ohms) quelle que soit la valeur proposée
const FIXED: Record<string, number> = { fuse: 0.1 };
const SCHOTTKY = { is: 1e-6, n: 1.05 }, SILICON = { is: 2.5e-9, n: 1.75 };
const num = (s: string | undefined, d: number) => { const v = parseValue(s, NaN); return v > 0 ? v : d; };

// Tension du Zener ou d'écrasement du TVS lue dans la valeur : « 5V1 », « 12V », « SMAJ12A » (la série SMAJ/SMBJ/SMCJ donne la tension inverse de blocage : le TVS ne conduit qu'au-dessus, à la tension d'avalanche minimale de la fiche technique).
function clampVolts(v: string | undefined, d: number): number {
  const s = (v ?? '').trim(); const k = /^(\d+)V(\d+)$/i.exec(s); if (k) return parseFloat(k[1] + '.' + k[2]);
  const x = /(\d+(?:\.\d+)?)\s*V?/i.exec(s.replace(/^[A-Za-z]+(?=\d)/, '')); if (!x) return d;
  const n = parseFloat(x[1]); return /^SM[ABC]J/i.test(s) ? (n <= 5 ? 6.4 : n * 1.11) : n;
}

// Buzzers actifs qui sonnent : oscillateur intégré, polarisé (broche 1 = +).
export const buzzing = (parts: Part[], pinV: Record<string, number>): Part[] =>
  parts.filter(p => p.props.pn === 'BUZZER-ACTIVE' && (pinV[`${p.id}.1`] ?? 0) - (pinV[`${p.id}.2`] ?? 0) >= 3);

// Optocoupleurs à sortie transistor : numéros de broche de la LED (a, k) et du phototransistor (c, e).
export function optoOf(p: Part): { a: string; k: string; c: string; e: string } | null {
  if (!/^(pc817|4n25|4n35)$/i.test(p.props.pn ?? '')) return null;
  const names = (p.props.pins ?? '').split('|'); const at = (re: RegExp) => String(names.findIndex(n => re.test(n)) + 1);
  return { a: at(/^(A|ANODE)$/), k: at(/^(K|CATHODE)$/), c: at(/^(C|COLLECTOR)$/), e: at(/^(E|EMITTER)$/) };
}
export function discOf(p: Part): Disc | null {
  if (p.props.pn === 'BUZZER-ACTIVE') return { t: 'R', value: 300 };
  const sym = p.props.sym; if (!sym || !p.type.startsWith('ic_')) return null;
  const names = (p.props.pins ?? '').split('|'); const val = p.props.value;
  switch (sym) {
    case 'res': case 'ldr': case 'ntc': case 'ptc': return { t: 'R', value: num(val, 1000) };
    case 'bead': return { t: 'B', z: num(/^[^@]*/.exec(val ?? '')![0], 600) }; // « 600R@100MHz »
    case 'fuse': return { t: 'R', value: FIXED[sym] };
    case 'cap': case 'capp': return { t: 'C', value: num(val, 1e-7) };
    case 'xfmr': { const m = /^\s*(\d*\.?\d+)\s*:\s*(\d*\.?\d+)/.exec(val ?? ''); return { t: 'X', ratio: m && +m[1] > 0 && +m[2] > 0 ? +m[2] / +m[1] : 1 }; }
    case 'xtal': return { t: 'Y', f0: num(val, 16e6) };
    case 'ind': return { t: 'L', value: num(val, 1e-5) };
    case 'dio': case 'led': return { t: 'D', ...SILICON };
    case 'pd': return { t: 'D', ...SILICON, photo: num(val, 0) }; // valeur « 50µA » : éclairée ; le nom du modèle (« BPW34 ») : dans le noir
    case 'sch': return { t: 'D', ...SCHOTTKY };
    case 'zen': return { t: 'D', ...SILICON, vz: clampVolts(val, 5.1) };
    case 'tvs': return { t: 'D', ...SILICON, vz: clampVolts(val, 12), bi: names[0] === '1' };
    case 'mov': return { t: 'D', ...SILICON, vz: clampVolts(val, 275), bi: true };
    case 'npn': return roleSlots(names) ? { t: 'Q', pol: 1 } : null;
    case 'pnp': return roleSlots(names) ? { t: 'Q', pol: -1 } : null;
    case 'nmos': return roleSlots(names) ? { t: 'F', pol: 1, vth: 2.5, k: 1 } : null;
    case 'pmos': return roleSlots(names) ? { t: 'F', pol: -1, vth: 2.5, k: 1 } : null;
    case 'njf': case 'pjf': return roleSlots(names) ? { t: 'F', pol: sym === 'njf' ? 1 : -1, vth: -2, k: 5e-3 } : null;
    case 'igbt': return roleSlots(names) ? { t: 'F', pol: 1, vth: 5, k: 2, igbt: true } : null;
    case 'scr': return roleSlots(names) ? { t: 'THY', bi: false, vbo: 0, gate: true } : null;
    case 'triac': return roleSlots(names) ? { t: 'THY', bi: true, vbo: 0, gate: true } : null;
    case 'diac': return { t: 'THY', bi: true, vbo: 32, gate: false };
  }
  return null;
}

// Numéro de broche (« 1 », « 2 »…) du rôle 0 (commande), 1 (borne du haut), 2 (borne du bas) d'un composant à trois broches.
export const slotsOf = (p: Part): [string, string, string] => { const at = roleSlots((p.props.pins ?? '').split('|')) ?? [0, 1, 2]; return at.map(i => String(i + 1)) as [string, string, string]; };

// MOSFET / JFET : courant de drain et dérivées pour un canal N (vgs, vds ≥ 0 ramenés par la polarité) ; Id = k/2·(Vov²) en saturation.
export function fetEval(vgs: number, vds: number, vth: number, k: number): { i: number; gm: number; gds: number } {
  const lam = 0.02; if (vds < 0) { const r = fetEval(vgs - vds, -vds, vth, k); return { i: -r.i, gm: -r.gm, gds: r.gm + r.gds }; }
  const vov = vgs - vth; if (vov <= 0) return { i: 0, gm: 0, gds: 0 };
  const m = 1 + lam * vds;
  if (vds < vov) return { i: k * (vov * vds - vds * vds / 2) * m, gm: k * vds * m, gds: k * (vov - vds) * m + k * (vov * vds - vds * vds / 2) * lam };
  return { i: k / 2 * vov * vov * m, gm: k * vov * m, gds: k / 2 * vov * vov * lam };
}
