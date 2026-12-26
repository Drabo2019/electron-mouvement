// Acquisition temporelle pour les instruments : tensions de nœuds ET courants d'éléments, générateur de fonctions et charge des sondes.
import { solveDC, stepper } from './solver';
import type { Element, Netlist } from './netlist';

export interface Cap { t: number[]; v: number[][]; i: Record<string, number[]> }
export function capture(nl: Netlist, T: number, N: number, warm = 0): Cap {
  if (!(T > 0)) throw new Error('Durée invalide');
  const h = T / N, next = stepper(nl, h); const t: number[] = [], v: number[][] = [], i: Record<string, number[]> = {};
  for (let k = 0; k < warm; k++) next();
  for (let k = 1; k <= N; k++) { const { sol } = next(); t.push(k * h); v.push(sol.v); for (const [l, x] of Object.entries(sol.iElem)) (i[l] ??= []).push(x); }
  return { t, v, i };
}
export const column = (c: Cap, node: number) => c.v.map(r => r[node]);

// amp : crête à vide (V) ; duty : rapport cyclique du carré, ou symétrie du triangle (0,5 par défaut ; 1 = dent de scie montante)
export interface Gen { wave: 'sine' | 'square' | 'tri' | 'noise' | 'dc'; f: number; amp: number; off: number; tr: number; duty?: number }
export function genValue(g: Gen, t: number): number {
  const p = (((t * g.f) % 1) + 1) % 1, d = Math.max(0.01, Math.min(0.99, g.duty ?? 0.5));
  if (g.wave === 'dc') return g.off;
  if (g.wave === 'noise') { const x = Math.sin((Math.floor(t * g.f * 20) % 100003) * 12.9898) * 43758.5453; return g.off + g.amp * (2 * (x - Math.floor(x)) - 1); } // bruit reproductible, bande ≈ 10 × f
  if (g.wave === 'sine') return g.off + g.amp * Math.sin(2 * Math.PI * p);
  if (g.wave === 'tri') return g.off + g.amp * (p < d ? 2 * p / d - 1 : 1 - 2 * (p - d) / (1 - d));
  const e = Math.min(d / 2, (1 - d) / 2, Math.max(g.tr * g.f, 1e-6)); // front en fraction de période, pour garder une courbe continue
  const y = p < e ? p / e : p < d ? 1 : p < d + e ? 1 - (p - d) / e : 0;
  return g.off + g.amp * (2 * y - 1);
}
// Ajoute le générateur (sortie 50 Ω) sur un nœud, et la charge des sondes d'oscilloscope (×1 : 1 MΩ + 110 pF ; ×10 : 10 MΩ + 14 pF).
export function withBench(nl: Netlist, o: { gen?: { node: number; g: Gen }; probes?: { node: number; x10: boolean }[] }): Netlist {
  let n = nl.nodes; const els: Element[] = [...nl.elements]; const hid = (kind: 'R' | 'C', a: number, value: number): Element => ({ kind, label: '~', partId: 0, a, b: 0, value, hidden: true });
  if (o.gen) { const mid = n++; els.push({ kind: 'V', label: 'GEN', partId: 0, a: mid, b: 0, value: 0, wave: t => genValue(o.gen!.g, t) }, { kind: 'R', label: 'GEN.r', partId: 0, a: mid, b: o.gen.node, value: 50, hidden: true }); }
  for (const p of o.probes ?? []) if (p.node) els.push(hid('R', p.node, p.x10 ? 10e6 : 1e6), hid('C', p.node, p.x10 ? 14e-12 : 110e-12));
  return { ...nl, nodes: n, elements: els };
}
// Mesures du multimètre hors tension : toutes les sources sont mises à zéro, comme sur un vrai montage éteint.
const dead = (nl: Netlist): Element[] => nl.elements.map(e => e.kind === 'V' ? { ...e, value: 0, wave: undefined } : e);
export function resistance(nl: Netlist, a: number, b: number): number {
  if (a === b) return 0;
  const test: Element = { kind: 'V', label: 'TEST', partId: 0, a, b, value: 0.2, hidden: false }; // 200 mV : trop peu pour ouvrir une jonction
  const s = solveDC({ ...nl, elements: [...dead(nl), test] }); const i = Math.abs(s.iSrc['TEST'] ?? 0);
  return i < 1e-12 ? Infinity : 0.2 / i;
}
// Test de diode : 3 V à travers 2 kΩ (≈ 1 mA), le multimètre affiche la tension aux bornes (« OL » au-delà de 2,9 V).
export function diodeTest(nl: Netlist, a: number, b: number): number {
  const mid = nl.nodes; const els: Element[] = [...dead(nl), { kind: 'V', label: 'TEST', partId: 0, a: mid, b, value: 3, hidden: false }, { kind: 'R', label: 'TEST.r', partId: 0, a: mid, b: a, value: 2000, hidden: true }];
  const s = solveDC({ ...nl, nodes: nl.nodes + 1, elements: els }); return s.v[a] - s.v[b];
}
// Capacimètre, montage hors tension : échelon de 0,2 V à travers 1 kΩ, on intègre la charge absorbée (le courant de fuite résistif est retiré).
export function capacitance(nl: Netlist, a: number, b: number): number {
  if (a === b) return 0;
  const R = resistance(nl, a, b); if (R < 10) return NaN; // court-circuit : mesure impossible
  const mid = nl.nodes, RT = 1000, V = 0.2;
  const test: Netlist = { ...nl, nodes: nl.nodes + 1, elements: [...dead(nl), { kind: 'V', label: 'TEST', partId: 0, a: mid, b, value: V, hidden: false }, { kind: 'R', label: 'TEST.r', partId: 0, a: mid, b: a, value: RT, hidden: true }] };
  const vf = isFinite(R) ? V * R / (R + RT) : V, iinf = (V - vf) / RT, N = 400;
  for (let T = 1e-5; T <= 1000; T *= 10) {
    const next = stepper(test, T / N); let q = 0, v = 0, before = 0;
    for (let k = 1; k <= N; k++) { const { sol } = next(); v = sol.v[a] - sol.v[b]; q += ((V - v) / RT - iinf) * (T / N); if (k === N - 40) before = v; }
    if (Math.abs(v - vf) < 0.002 * vf && Math.abs(v - before) < 0.001 * vf) return Math.max(0, q / vf * (isFinite(R) ? (R + RT) / R : 1));
  }
  return NaN;
}
