// Oscilloscope numérique : acquisition déclenchée (mode, pente, niveau), mémoire relue à toute base de temps (STOP), réglage automatique, voies de calcul.
import { capture, column } from '../sim/capture';
import type { Netlist } from '../sim/netlist';
import { analyze } from './emc';

export const TDIVS = [1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
export const VDIVS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
export type ScopeStatus = 'trig' | 'auto' | 'wait' | 'free';
// tdiv : s/div ; src : voie de déclenchement ('off' : balayage libre) ; level : volts tels qu'affichés ; hpos : position horizontale du point de déclenchement (div depuis le centre)
export interface ScopeSet { tdiv: number; src: 'ch1' | 'ch2' | 'off'; mode: 'auto' | 'norm'; slope: 'rise' | 'fall'; level?: number; hpos: number; ac?: boolean[] }
export interface Acq { t: number[]; v: (number[] | null)[]; tt: number; level?: number; ch: number; status: ScopeStatus }

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

// Instant du premier front demandé entre tmin et tmax, avec hystérésis (2 % de l'amplitude) contre les faux déclenchements.
export function findTrigger(t: number[], v: number[], level: number, slope: 'rise' | 'fall', tmin: number, tmax: number): number | null {
  const s = slope === 'rise' ? 1 : -1, hys = 0.02 * (Math.max(...v) - Math.min(...v)); let armed = false;
  if (!(hys > 2e-8)) return null;
  for (let i = 0; i < v.length; i++) {
    const d = s * (v[i] - level);
    if (d < -hys) armed = true;
    else if (armed && d >= 0) {
      const p = s * (v[i - 1] - level), tt = t[i - 1] + (t[i] - t[i - 1]) * (p === d ? 0 : -p / (d - p)); armed = false;
      if (tt >= tmin - 1e-12 && tt <= tmax) return tt;
    }
  }
  return null;
}

// Trois écrans sont mémorisés : le point de déclenchement peut ainsi se placer n'importe où, et l'on peut reculer après STOP.
export function acquire(nl: Netlist, nodes: (number | undefined)[], s: ScopeSet, warm: boolean): Acq {
  const W = 10 * s.tdiv, cap = capture(nl, 3 * W, 1500, warm ? 500 : 0);
  const v = nodes.map(n => n === undefined ? null : column(cap, n));
  const want = s.src === 'ch2' ? 1 : 0, ch = v[want] ? want : 1 - want, ref = v[ch];
  const before = (5 + s.hpos) * s.tdiv, after = W - before, base = { t: cap.t, v, ch };
  if (s.src === 'off' || !ref) return { ...base, tt: cap.t[0] + before, status: 'free' };
  const off = s.ac?.[ch] ? mean(ref) : 0;
  const level = s.level ?? (Math.max(...ref) + Math.min(...ref)) / 2 - off;
  const tt = findTrigger(cap.t, ref, level + off, s.slope, cap.t[0] + before, cap.t[cap.t.length - 1] - after);
  return tt === null ? { ...base, tt: cap.t[0] + before, level, status: s.mode === 'norm' ? 'wait' : 'auto' } : { ...base, tt, level, status: 'trig' };
}

// Fenêtre affichée (n points) tirée de la mémoire : les instants non acquis sont laissés vides.
export function view(a: Acq, tdiv: number, hpos: number, n = 500): { t: number[]; raw: (number[] | null)[] } {
  const start = a.tt - (5 + hpos) * tdiv, h = a.t[1] - a.t[0], last = a.t.length - 1;
  const t: number[] = [], raw: (number[] | null)[] = a.v.map(c => c ? [] : null);
  for (let i = 0; i < n; i++) {
    const tau = i / (n - 1) * 10 * tdiv, x = (start + tau - a.t[0]) / h;
    if (x < -1e-6 || x > last + 1e-6) continue;
    const k = Math.max(0, Math.min(last - 1, Math.floor(x))), f = x - k;
    t.push(tau); a.v.forEach((c, j) => { if (c) raw[j]!.push(c[k] + (c[k + 1] - c[k]) * f); });
  }
  return { t, raw };
}

// Cherche la période du signal entre les nœuds a et b (fenêtres croissantes), puis réacquiert dix périodes pour la mesurer.
export function periodic(nl: Netlist, a: number, b: number, warm: boolean, hint?: number): { t: number[]; d: number[]; f: number; duty: number } {
  const take = (T: number) => { const c = capture(nl, T, 1000, warm ? 500 : 0); const d = c.v.map(r => r[a] - r[b]); return { t: c.t, d, sig: analyze(c.t, d, 1e-3) }; };
  let last = take(hint ? 10 / hint : 1e-4);
  for (const T of [1e-3, 1e-2, 0.1, 1, 5]) { if (last.sig.f0 && last.sig.f0 * (last.t[999] - last.t[0]) >= 2.5) break; last = take(T); }
  if (last.sig.f0) { const fine = take(10 / last.sig.f0); if (fine.sig.f0) last = fine; }
  return { t: last.t, d: last.d, f: last.sig.f0, duty: last.sig.duty };
}

const nice = (need: number) => VDIVS.find(v => v >= need * 0.999) ?? VDIVS[VDIVS.length - 1];
export interface Auto { tdiv: number; v: (number | undefined)[]; p: number[]; src: 'ch1' | 'ch2' }
// AUTOSET : deux à trois périodes à l'écran, chaque voie dans sa moitié. low[i] : la voie a son zéro en bas de l'écran (signal positif).
export function autoset(nl: Netlist, nodes: (number | undefined)[], warm: boolean, hint?: number): Auto {
  const found = nodes.map(n => n === undefined ? null : periodic(nl, n, 0, warm, hint));
  const src = found[0]?.f || !found[1] ? 0 : 1, f = found[src]?.f ?? 0;
  const tdiv = f ? TDIVS.find(x => x * 10 >= 2 / f * 0.98) ?? 1 : 1e-3;
  const both = !!found[0] && !!found[1];
  const v: (number | undefined)[] = [], p: number[] = [];
  found.forEach((q, i) => {
    if (!q) { v.push(undefined); p.push(0); return; }
    const lo = Math.min(...q.d), hi = Math.max(...q.d), half = (hi - lo) / 2 || Math.abs(hi) || 1;
    const vdiv = nice(half / (both ? 1.7 : 3)), target = both ? (i ? -2 : 2) : 0, zero = lo >= -1e-9 && hi > 1e-9 ? -3 : 0;
    v.push(vdiv); p.push(Math.round((target - (hi + lo) / 2 / vdiv - zero) * 10) / 10);
  });
  return { tdiv, v, p, src: src ? 'ch2' : 'ch1' };
}

export type MathOp = 'add' | 'sub' | 'mul';
export const mathTrace = (a: number[] | null, b: number[] | null, op?: MathOp): number[] | null => !op || !a || !b ? null : a.map((x, i) => op === 'add' ? x + b[i] : op === 'sub' ? x - b[i] : x * b[i]);
