// Analyse transitoire : simulation enregistrant toutes les tensions et tous les courants, puis mesures sur une courbe.
import { stepper } from '../sim/solver';
import type { Netlist } from '../sim/netlist';

export interface Run { t: number[]; v: number[][]; i: Record<string, number>[] }
export const STEPS = 20000; // intégration d'ordre 2 (BDF2) : l'amortissement numérique reste négligeable

// press : boutons enfoncés entre « on » et « off » (secondes).
export function transient(nl: Netlist, tstop: number, press?: { ids: number[]; on: number; off: number }, steps = STEPS): Run {
  if (!(tstop > 0)) throw new Error('Durée invalide');
  const h = tstop / steps, next = stepper(nl, h, undefined, true), down = new Set(press?.ids), none = new Set<number>();
  const run: Run = { t: [0], v: [new Array(nl.nodes).fill(0)], i: [{}] };
  for (let s = 1; s <= steps; s++) {
    const t = s * h, { sol } = next(press && t >= press.on && t < press.off ? down : none);
    run.t.push(t); run.v.push(sol.v); run.i.push(sol.iElem);
  }
  return run;
}

export interface Measures { min: number; max: number; final: number | null; overshoot: number | null; rise: number | null; tau: number | null; freq: number | null }

// Réponse à un échelon partant de 0. « final » n'est donné que si la courbe est stabilisée à la fin de la fenêtre.
export function measure(t: number[], y: number[]): Measures {
  let min = Infinity, max = -Infinity; for (const x of y) { if (x < min) min = x; if (x > max) max = x; }
  const out: Measures = { min, max, final: null, overshoot: null, rise: null, tau: null, freq: null };
  const span = max - min, tail = y.slice(Math.floor(y.length * 0.9));
  if (!(span > 1e-9) || Math.max(...tail) - Math.min(...tail) > 0.002 * span) return out; // 0,2 % : à 2 %, une charge à 4 τ passait pour stabilisée
  let f = tail.reduce((a, b) => a + b, 0) / tail.length;
  // exponentielle encore en train de finir : la moyenne de la fin resterait en dessous, on extrapole l'asymptote (Aitken, 3 points équidistants)
  const n = y.length - 1, k = Math.floor(n * 0.1), d1 = y[n - k] - y[n - 2 * k], d2 = y[n] - y[n - k];
  if (d1 * d2 > 0 && Math.abs(d2) < 0.6 * Math.abs(d1)) f = y[n] + d2 * d2 / (d1 - d2);
  out.final = f;
  if (Math.abs(f) < 0.05 * span) return out; // impulsion revenue à zéro : pas d'échelon à mesurer
  const s = Math.sign(f), at = (k: number) => y.findIndex(x => s * x >= k * s * f);
  const peak = s > 0 ? max : min; out.overshoot = Math.max(0, (peak - f) / f * 100);
  const a = at(0.1), b = at(0.9); if (a >= 0 && b > a) out.rise = t[b] - t[a];
  if (out.overshoot < 1) { const c = at(1 - Math.exp(-1)); if (c > 0) out.tau = t[c]; return out; }
  // oscillation amortie : période entre deux passages montants par la valeur finale, tant que l'écart reste visible
  const ups: number[] = []; let armed = false;
  for (let k = 0; k < y.length && ups.length < 4; k++) {
    const d = s * (y[k] - f); if (d < -0.02 * Math.abs(f)) armed = true;
    else if (d > 0 && (armed || !ups.length)) { ups.push(t[k]); armed = false; }
  }
  if (ups.length >= 2) out.freq = (ups.length - 1) / (ups[ups.length - 1] - ups[0]);
  return out;
}
