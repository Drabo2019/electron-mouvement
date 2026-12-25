// Sondes de champ proche (boucles H, pointe E) : tension lue sur l'analyseur 50 Ω, balayage de la carte et points sensibles à l'injection.
// Modèles d'enseignement (ordres de grandeur) : ils servent à comparer des points et des corrections, pas à mesurer une conformité.
import type { Circuit } from './circuit';
import { holeXY, partPins, syncBoard, type Sub } from './breadboard';
import { SUBS, analyze, harmonic, type Line, type Src } from './emc';
import type { Netlist } from '../sim/netlist';
import { column, type Cap } from '../sim/capture';

export type ProbeId = 'h50' | 'h20' | 'h10' | 'h5' | 'hv' | 'e';
export interface Probe { id: ProbeId; kind: 'H' | 'E'; r: number; area: number; fr: string; en: string; useFr: string; useEn: string } // r : rayon (mm) qui fixe la résolution ; area : surface de la boucle (mm²)
const ring = (id: ProbeId, d: number, fr: string, en: string, useFr: string, useEn: string): Probe => ({ id, kind: 'H', r: d / 2, area: Math.PI * d * d / 4, fr, en, useFr, useEn });
export const PROBES: Probe[] = [
  ring('h50', 50, 'Boucle H 50 mm', 'H loop 50 mm', 'Très sensible, peu précise : trouver la zone qui rayonne.', 'Very sensitive, coarse: find the radiating area.'),
  ring('h20', 20, 'Boucle H 20 mm', 'H loop 20 mm', 'Cerner un bloc : alimentation, horloge, pilote.', 'Narrow down a block: supply, clock, driver.'),
  ring('h10', 10, 'Boucle H 10 mm', 'H loop 10 mm', 'Désigner un composant ou un faisceau de fils.', 'Point out one component or wire bundle.'),
  ring('h5', 5, 'Boucle H 5 mm', 'H loop 5 mm', 'Très précise, peu sensible : une patte, un condensateur.', 'Very precise, low sensitivity: one pin, one capacitor.'),
  { id: 'hv', kind: 'H', r: 1.5, area: 30, fr: 'Boucle H verticale', en: 'Vertical H loop', useFr: 'Boucle sur la tranche : isoler le courant d\'une seule piste.', useEn: 'Loop on its edge: isolate the current of a single trace.' },
  { id: 'e', kind: 'E', r: 1, area: 0, fr: 'Pointe E', en: 'E tip', useFr: 'Champ électrique : nœuds à fronts rapides, pastilles, radiateurs.', useEn: 'Electric field: fast-edge nodes, pads, heatsinks.' },
];
export const probeOf = (id?: string) => PROBES.find(p => p.id === id) ?? PROBES[2];

const mm = (mils: number) => mils * 0.0254;
// Sources de champ électrique : chaque broche posée dont la tension varie.
export function eSources(c: Circuit, nl: Netlist, cap: Cap): Src[] {
  syncBoard(c); const out: Src[] = [], sigs = new Map<number, Src['sig']>();
  for (const p of c.parts) for (const q of partPins(p)) {
    const n = q.hole ? nl.pinNode.get(`${p.id}.${q.pin}`) : undefined; if (!n) continue; // 0 : masse
    let s = sigs.get(n); if (!s) sigs.set(n, s = analyze(cap.t, column(cap, n), 0.05));
    if (s.f0) { const [x, y] = holeXY(q.hole!); out.push({ x, y, sig: s }); }
  }
  return out;
}

// Tension crête à l'entrée de l'analyseur pour l'harmonique n, sonde en (x, y) à la hauteur h (mm). srcs : courants pour une boucle H, tensions pour la pointe E.
export function probeVolt(pr: Probe, srcs: Src[], x: number, y: number, h: number, n: number, tr: number, sub: Sub): number {
  let v = 0;
  for (const s of srcs) {
    if (!s.sig.f0) continue; const a = harmonic(s.sig, n, tr); if (!a) continue;
    const w = 2 * Math.PI * n * s.sig.f0, lat = mm(Math.hypot(s.x - x, s.y - y));
    if (pr.kind === 'H') {
      const d = Math.sqrt(lat * lat + h * h + pr.r * pr.r) * 1e-3; const H = a / (2 * Math.PI * d) * SUBS[sub].loop;
      const L = 4e-7 * Math.PI * pr.r * 1e-3 * Math.max(1, Math.log(16 * pr.r) - 2); // self de la boucle (fil de 0,5 mm)
      v += 4e-7 * Math.PI * w * pr.area * 1e-6 * H / Math.hypot(1, w * L / 50);
    } else {
      const C = 0.5e-12 / Math.pow(1 + Math.hypot(lat, h) / 3, 2);
      v += 50 * w * C * a / Math.hypot(1, w * 50 * C);
    }
  }
  return v;
}

// Harmonique la plus proche de la fréquence visée qui porte de l'énergie (rapport cyclique 50 % : les paires sont nulles).
export function harmonicNear(f0: number, f: number, srcs: Src[], tr: number): number {
  const n0 = Math.max(1, Math.round(f / f0)); let best = n0, top = 0;
  for (let n = n0; n < n0 + 4; n++) { const a = srcs.reduce((s, q) => s + harmonic(q.sig, n, tr), 0); if (a > top * 1.05) { top = a; best = n; } }
  return best;
}

// Niveau efficace lu par l'analyseur dans sa bande RBW : raies plus serrées que la RBW (signal lent), leurs puissances s'ajoutent.
export function probeLevel(pr: Probe, srcs: Src[], x: number, y: number, h: number, f0: number, n: number, tr: number, sub: Sub, rbw: number): number {
  const a = probeVolt(pr, srcs, x, y, h, n, tr, sub); if (f0 >= rbw) return a / Math.SQRT2;
  return Math.hypot(a, probeVolt(pr, srcs, x, y, h, n + 1, tr, sub)) / 2 * Math.sqrt(rbw / f0); // paires et impaires moyennées
}

// Raies vues par l'analyseur avec la sonde posée.
export function probeLines(pr: Probe, srcs: Src[], x: number, y: number, h: number, f0: number, fmax: number, tr: number, sub: Sub, rbw: number): Line[] {
  const L: Line[] = []; if (!f0) return L; const stride = Math.max(1, Math.floor(rbw / (8 * f0))) | 1; // impair : ne pas tomber que sur des harmoniques paires (nulles)
  for (let n = stride; n * f0 <= fmax && L.length < 20000; n += stride) { const v = probeVolt(pr, srcs, x, y, h, n, tr, sub); if (v > 0) L.push({ f: n * f0, v: v * Math.sqrt(stride / 2) }); }
  return L;
}

export interface Cell { x: number; y: number; v: number }
export interface Hot { x: number; y: number; v: number; part: string }
// Points les plus forts de la carte : maxima séparés d'au moins 300 mils, avec la pièce la plus proche.
export function hotSpots(c: Circuit, cells: Cell[], count = 5): Hot[] {
  syncBoard(c); const pins = c.parts.flatMap(p => partPins(p).filter(q => q.hole).map(q => { const [x, y] = holeXY(q.hole!); return { x, y, name: `${p.label}.${q.pin}` }; }));
  const out: Hot[] = [];
  for (const q of [...cells].sort((a, b) => b.v - a.v)) {
    if (!(q.v > 0) || out.length >= count) break; if (out.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 300)) continue;
    const near = pins.reduce((b, p) => Math.hypot(p.x - q.x, p.y - q.y) < Math.hypot(b.x - q.x, b.y - q.y) ? p : b, pins[0]);
    out.push({ ...q, part: near?.name ?? '—' });
  }
  return out;
}

// ─── Sensibilité à une injection (pointe E alimentée par un générateur) ───
type Cx = [number, number];
const mul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
// Impédance (Ω) de chaque nœud vers la masse à la fréquence f : R, C, L du schéma, sources = courts-circuits, semi-conducteurs bloqués, 3 pF parasites par nœud.
export function nodeZ(nl: Netlist, f: number): number[] {
  const n = nl.nodes, w = 2 * Math.PI * f;
  const M: Cx[][] = Array.from({ length: n }, (_, i) => Array.from({ length: 2 * n }, (_, j) => [j - n === i ? 1 : 0, 0] as Cx));
  const add = (a: number, b: number, g: Cx) => { for (const [i, j, s] of [[a, a, 1], [b, b, 1], [a, b, -1], [b, a, -1]]) M[i][j] = [M[i][j][0] + s * g[0], M[i][j][1] + s * g[1]]; };
  for (const e of nl.elements) {
    if (e.kind === 'R') add(e.a, e.b, [1 / Math.max(e.value, 1e-3), 0]); else if (e.kind === 'C') add(e.a, e.b, [0, w * e.value]);
    else if (e.kind === 'L') add(e.a, e.b, div([1, 0], [e.r ?? 0.1, w * e.value])); else if (e.kind === 'V') add(e.a, e.b, [20, 0]);
  }
  for (let i = 1; i < n; i++) add(i, 0, [1e-9, w * 3e-12]);
  // Gauss-Jordan sans le nœud 0 (masse)
  for (let k = 1; k < n; k++) {
    let p = k; for (let i = k + 1; i < n; i++) if (Math.hypot(...M[i][k]) > Math.hypot(...M[p][k])) p = i; [M[k], M[p]] = [M[p], M[k]];
    const piv = M[k][k]; M[k] = M[k].map(v => div(v, piv));
    for (let i = 1; i < n; i++) { if (i === k) continue; const q = M[i][k]; if (!q[0] && !q[1]) continue; M[i] = M[i].map((v, j) => { const m = mul(q, M[k][j]); return [v[0] - m[0], v[1] - m[1]] as Cx; }); }
  }
  return Array.from({ length: n }, (_, i) => i ? Math.hypot(...M[i][n + i]) : 0);
}
// Tension parasite (crête) induite sur chaque broche par la pointe E posée dessus et excitée par vInj volts à la fréquence f.
export function injection(c: Circuit, nl: Netlist, f: number, h: number, vInj = 10): Cell[] {
  syncBoard(c); const Z = nodeZ(nl, f), C = 0.5e-12 / Math.pow(1 + h / 3, 2); const out: Cell[] = [];
  for (const p of c.parts) for (const q of partPins(p)) {
    const n = q.hole ? nl.pinNode.get(`${p.id}.${q.pin}`) : undefined; if (!n || !(n < Z.length)) continue;
    const [x, y] = holeXY(q.hole!), xc = 2 * Math.PI * f * C; out.push({ x, y, v: vInj * xc * Z[n] / Math.hypot(1, xc * Z[n]) });
  }
  return out;
}
