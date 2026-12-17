// Studio IoT : analyse et interprétation. Flux de mesures simulé (déterministe), puis les règles que l'on poserait dans le nuage ou sur la carte.
import { node, type Arch, type ANode } from './arch';

export type Signal = 'temp' | 'light' | 'soil' | 'air' | 'dist';
export const SIGNALS: Record<Signal, { unit: string; base: number; amp: number; noise: number; hi: number; lo: number; limit: number }> = {
  temp: { unit: '°C', base: 21, amp: 4, noise: 0.25, hi: 26, lo: 24, limit: 28 },
  light: { unit: 'lux', base: 400, amp: 380, noise: 15, hi: 700, lo: 600, limit: 900 },
  soil: { unit: '%', base: 55, amp: 0, noise: 1, hi: 80, lo: 30, limit: 20 },
  air: { unit: 'ppm', base: 450, amp: 80, noise: 12, hi: 700, lo: 600, limit: 1000 },
  dist: { unit: 'cm', base: 120, amp: 30, noise: 2, hi: 150, lo: 130, limit: 20 },
};
export const signalOf = (type: string): Signal => ({ bh1750: 'light', soil: 'soil', mq135: 'air', hcsr04: 'dist' } as Record<string, Signal>)[type] ?? 'temp';
// Le capteur qui alimente un nœud d'analyse, en remontant les liaisons.
export function upstream(a: Arch, id: string): ANode | undefined {
  const seen = new Set<string>(); const q = [id];
  while (q.length) { const cur = q.shift()!; if (seen.has(cur)) continue; seen.add(cur); for (const l of a.links) if (l.to === cur && l.proto !== 'power') { const n = node(a, l.from); if (n?.kind === 'sensor') return n; q.push(l.from); } }
}

const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 24 h à une mesure toutes les 5 min. spike : une valeur aberrante injectée (capteur décroché, parasite…) ; le sol sèche puis est arrosé.
export function series(kind: Signal, n = 288, seed = 7, spike?: { at: number; amp: number }): number[] {
  const r = rng(seed), s = SIGNALS[kind];
  return Array.from({ length: n }, (_, i) => {
    const day = Math.sin((i / n) * 2 * Math.PI - Math.PI / 2 - 0.6);
    let v = kind === 'soil' ? s.base - 30 * ((i % 144) / 144) : s.base + s.amp * (kind === 'light' ? Math.max(0, day) : day);
    v += (r() - 0.5) * 2 * s.noise;
    if (spike && i === spike.at) v += spike.amp;
    return Math.round(v * 100) / 100;
  });
}
// Seuil avec hystérésis : on passe en alerte au-dessus de « hi », on n'en sort qu'en dessous de « lo » (évite le papillonnement).
export function threshold(xs: number[], hi: number, lo: number): { i: number; on: boolean }[] {
  const out: { i: number; on: boolean }[] = []; let on = false;
  xs.forEach((x, i) => { if (!on && x > hi) { on = true; out.push({ i, on }); } else if (on && x < lo) { on = false; out.push({ i, on }); } });
  return out;
}
// Anomalie : écart à la moyenne glissante, en écarts-types (score z).
export function anomalies(xs: number[], win = 30, z = 3.5): number[] {
  const out: number[] = [];
  for (let i = win; i < xs.length; i++) {
    const w = xs.slice(i - win, i), m = w.reduce((s, x) => s + x, 0) / win, sd = Math.sqrt(w.reduce((s, x) => s + (x - m) ** 2, 0) / win) || 1e-9;
    if (Math.abs(xs[i] - m) / sd > z) out.push(i);
  }
  return out;
}
// Tendance : pente d'une droite ajustée sur les dernières mesures, et temps estimé avant de croiser une limite.
export function trend(xs: number[], win = 48, limit?: number): { slope: number; eta?: number } {
  const w = xs.slice(-win), n = w.length, mx = (n - 1) / 2, my = w.reduce((s, x) => s + x, 0) / n;
  let num = 0, den = 0; w.forEach((y, i) => { num += (i - mx) * (y - my); den += (i - mx) ** 2; });
  const slope = den ? num / den : 0, last = my + slope * (n - 1 - mx);
  const eta = limit !== undefined && slope !== 0 && (limit - last) / slope > 0 ? Math.round((limit - last) / slope) : undefined;
  return { slope, eta };
}
export interface Summary { min: number; max: number; mean: number; at: number; events: number; slope: number; eta?: number }
export function summarize(xs: number[], events: number, limit?: number): Summary {
  const mean = xs.reduce((s, x) => s + x, 0) / xs.length, max = Math.max(...xs);
  const t = trend(xs, 48, limit);
  return { min: Math.min(...xs), max, mean, at: xs.indexOf(max), events, slope: t.slope, eta: t.eta };
}
