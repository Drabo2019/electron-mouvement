// Ce que de vrais appareils affichent : multimètre 6000 points, mesures automatiques de l'oscilloscope, limite de courant de l'alimentation.

const PREFIX: [number, string][] = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm']];
// Multimètre 6000 points à gamme automatique : la gamme (6, 60, 600) fixe le nombre de décimales, zéros compris.
export function counts(x: number, unit: string): { v: string; u: string } {
  const a = Math.abs(x);
  // 5999,5 points arrondis passent à la gamme supérieure
  const [k, p] = PREFIX.find(([k]) => a >= k * 0.59995) ?? PREFIX[PREFIX.length - 1];
  const m = x / k, n = Math.abs(m);
  return { v: m.toFixed(n < 5.9995 ? 3 : n < 59.995 ? 2 : 1), u: p + unit };
}

// Crête à crête, moyenne et fréquence (fronts montants à travers la moyenne, avec hystérésis contre le bruit de calcul).
export function scopeStats(t: number[], v: number[]): { vpp: number; mean: number; f: number | null } {
  const lo = Math.min(...v), hi = Math.max(...v), mean = v.reduce((a, b) => a + b, 0) / v.length, vpp = hi - lo;
  const edges: number[] = []; let armed = false;
  if (vpp > 1e-3) for (let i = 1; i < v.length; i++) {
    if (v[i] < mean - vpp * 0.1) armed = true;
    else if (armed && v[i] >= mean) { armed = false; edges.push(t[i - 1] + (t[i] - t[i - 1]) * (mean - v[i - 1]) / (v[i] - v[i - 1])); }
  }
  return { vpp, mean, f: edges.length > 1 ? (edges.length - 1) / (edges[edges.length - 1] - edges[0]) : null };
}

// Alimentation de laboratoire : au-delà de la limite, elle passe en courant constant et baisse sa tension.
export function limitedVolts(set: number, limit: number, amps: (volts: number) => number): { volts: number; cc: boolean } {
  if (!(set > 0) || amps(set) <= limit) return { volts: set, cc: false };
  let lo = 0, hi = set;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (amps(mid) > limit) hi = mid; else lo = mid; }
  return { volts: lo, cc: true };
}

// Valeur suivante ou précédente d'un commutateur cranté (bloqué aux butées).
export function detent<T extends number>(list: readonly T[], value: number, step: number): T {
  let i = 0; for (let k = 1; k < list.length; k++) if (Math.abs(list[k] - value) < Math.abs(list[i] - value)) i = k;
  return list[Math.max(0, Math.min(list.length - 1, i + step))];
}

// Fonctions HOLD, REL et MIN/MAX du multimètre : mémoire indépendante de l'affichage.
export interface DmmMem { hold?: { v: string; u: string; s: string }; rel?: number; mm?: 'max' | 'min'; lo?: number; hi?: number }
export const track = (m: DmmMem, x: number | null): DmmMem => !m.mm || x === null || !isFinite(x) || (m.lo !== undefined && x >= m.lo && x <= m.hi!) ? m : { ...m, lo: Math.min(x, m.lo ?? x), hi: Math.max(x, m.hi ?? x) };
// MIN/MAX : un appui montre le maximum, puis le minimum, puis quitte.
export const cycleMinMax = (m: DmmMem): DmmMem => m.mm === 'max' ? { ...m, mm: 'min' } : m.mm === 'min' ? { ...m, mm: undefined, lo: undefined, hi: undefined } : { ...m, mm: 'max' };
export function dmmShow(m: DmmMem, x: number): { x: number; tag: string } {
  const raw = m.mm === 'max' ? m.hi ?? x : m.mm === 'min' ? m.lo ?? x : x;
  return { x: raw - (m.rel ?? 0), tag: [m.rel !== undefined ? 'REL' : '', m.mm ? m.mm.toUpperCase() : ''].filter(Boolean).join(' ') };
}
