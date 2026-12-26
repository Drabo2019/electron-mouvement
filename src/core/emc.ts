// Analyse CEM et parasites de la plaque : signaux périodiques, spectre à enveloppe trapézoïdale, limites normatives, comparaison des supports.
// Modèles d'enseignement (ordres de grandeur) : ils ne remplacent ni une mesure ni un essai de conformité.
import type { Circuit } from './circuit';
import { bbNets, holeXY, partPins, syncBoard, type Sub } from './breadboard';
import { LIB, parseValue } from './library';

export const dBuV = (v: number) => 20 * Math.log10(Math.max(v, 1e-12) / 1e-6);
// Valeur avec préfixe SI (k, M, G…) pour les fréquences, ohms, henrys…
export const si = (x: number, u = '') => { if (!isFinite(x)) return '∞ ' + u; const a = Math.abs(x); if (a === 0) return '0 ' + u; const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']] as const; const [m, s] = P.find(([k]) => a >= k * 0.9995) ?? P[P.length - 1]; return `${+(x / m).toPrecision(3)} ${s}${u}`; };

// ─── Limites normatives (CISPR 32 / EN 55032 ; FCC 15 pour le conduit) : points [MHz, dB], interpolation linéaire en log(f) ───
type Pts = [number, number][];
export interface Limit { id: string; name: string; en: string; unit: string; qp: Pts; av?: Pts }
export const LIMITS: Limit[] = [
  { id: 'cB', name: 'CISPR 32 / EN 55032 classe B — conduit (secteur)', en: 'CISPR 32 / EN 55032 class B — conducted (mains)', unit: 'dBµV', qp: [[0.15, 66], [0.5, 56], [0.5, 56], [5, 56], [5, 60], [30, 60]], av: [[0.15, 56], [0.5, 46], [5, 46], [5, 50], [30, 50]] },
  { id: 'cA', name: 'CISPR 32 / EN 55032 classe A — conduit (secteur)', en: 'CISPR 32 / EN 55032 class A — conducted (mains)', unit: 'dBµV', qp: [[0.15, 79], [0.5, 79], [0.5, 73], [30, 73]], av: [[0.15, 66], [0.5, 66], [0.5, 60], [30, 60]] },
  { id: 'rB', name: 'CISPR 32 classe B — rayonné à 10 m', en: 'CISPR 32 class B — radiated at 10 m', unit: 'dBµV/m', qp: [[30, 30], [230, 30], [230, 37], [1000, 37]] },
  { id: 'rA', name: 'CISPR 32 classe A — rayonné à 10 m', en: 'CISPR 32 class A — radiated at 10 m', unit: 'dBµV/m', qp: [[30, 40], [230, 40], [230, 47], [1000, 47]] },
];
export function limitAt(p: Pts | undefined, fMHz: number): number | null {
  if (!p || fMHz < p[0][0] || fMHz > p[p.length - 1][0]) return null;
  for (let i = 0; i < p.length - 1; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; if (fMHz >= x0 && fMHz <= x1 && x1 > x0) return y0 + (y1 - y0) * Math.log(fMHz / x0) / Math.log(x1 / x0); }
  return null;
}

// ─── Signal périodique ───
export interface Sig { f0: number; pp: number; mean: number; duty: number; sine: boolean; rms: number }
export function analyze(t: number[], x: number[], eps = 1e-4): Sig {
  let lo = Infinity, hi = -Infinity, sum = 0, sq = 0; for (const v of x) { lo = Math.min(lo, v); hi = Math.max(hi, v); sum += v; sq += v * v; }
  const n = x.length, pp = hi - lo, mean = sum / n, rms = Math.sqrt(sq / n);
  if (!(pp > eps)) return { f0: 0, pp: Math.max(pp, 0), mean, duty: 0.5, sine: false, rms };
  const mid = (hi + lo) / 2, rises: number[] = []; let above = 0, edge = 0;
  for (let i = 0; i < n; i++) {
    if (x[i] > mid) above++; if (Math.abs(x[i] - hi) < 0.1 * pp || Math.abs(x[i] - lo) < 0.1 * pp) edge++;
    if (i && x[i - 1] < mid && x[i] >= mid) rises.push(t[i - 1] + (mid - x[i - 1]) / (x[i] - x[i - 1]) * (t[i] - t[i - 1]));
  }
  const f0 = rises.length >= 2 ? (rises.length - 1) / (rises[rises.length - 1] - rises[0]) : 0;
  return { f0, pp, mean, duty: above / n, sine: edge / n < 0.5, rms };
}
export interface Meas { vpp: number; vmax: number; vmin: number; mean: number; rms: number; f: number; duty: number; rise: number | null }
export function measure(t: number[], x: number[]): Meas {
  const s = analyze(t, x); const vmax = Math.max(...x), vmin = Math.min(...x); let rise: number | null = null;
  if (s.pp > 1e-4) { const a = vmin + 0.1 * s.pp, b = vmin + 0.9 * s.pp; let ta: number | null = null; for (let i = 1; i < x.length; i++) if (x[i - 1] < x[i]) { const cross = (l: number) => x[i - 1] <= l && x[i] >= l ? t[i - 1] + (l - x[i - 1]) / (x[i] - x[i - 1]) * (t[i] - t[i - 1]) : null; const ca = cross(a), cb = cross(b); if (ca !== null) ta = ca; if (cb !== null && ta !== null) { rise = cb - ta; break; } } }
  return { vpp: s.pp, vmax, vmin, mean: s.mean, rms: s.rms, f: s.f0, duty: s.duty, rise };
}
// Transformée de Fourier (taille puissance de 2), fenêtre de Hann, amplitude efficace par raie : [{f, v}] jusqu'à Nyquist.
export function spectrum(t: number[], x: number[]): { f: number; v: number }[] {
  const n0 = x.length, dt = (t[n0 - 1] - t[0]) / (n0 - 1); let n = 1; while (n < n0) n <<= 1; n <<= 1; // remplissage de zéros : courbe plus lisse
  const mean = x.reduce((a, b) => a + b, 0) / n0; const re = new Float64Array(n), im = new Float64Array(n); let w = 0;
  for (let i = 0; i < n0; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n0 - 1)); re[i] = (x[i] - mean) * h; w += h; }
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), u = i + k, v = u + len / 2; const xr = re[v] * c - im[v] * s, xi = re[v] * s + im[v] * c; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; } }
  const out: { f: number; v: number }[] = []; for (let k = 1; k < n / 2; k++) out.push({ f: k / (n * dt), v: Math.hypot(re[k], im[k]) * 2 / w / Math.SQRT2 });
  return out;
}

// ─── Spectre d'un train d'impulsions trapézoïdales : crête de la n-ième raie (V ou A) ───
const sinc = (x: number) => Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x;
export function harmonic(s: Sig, n: number, tr: number): number {
  if (!s.f0) return 0; if (s.sine) return n === 1 ? s.pp / 2 : 0;
  const T = 1 / s.f0, d = Math.min(0.99, Math.max(0.01, s.duty)), e = Math.min(tr, T * d, T * (1 - d));
  return 2 * s.pp * d * Math.abs(sinc(n * Math.PI * d)) * Math.abs(sinc(n * Math.PI * e / T));
}
export interface Line { f: number; v: number } // v : valeur efficace
// Raies d'un signal périodique, déjà multipliées par la fonction de transfert « gain ». Si les raies sont bien plus serrées que la RBW (clignotant lent),
// on n'en garde qu'une sur « stride » en regroupant leur puissance : l'analyseur ne peut de toute façon pas les séparer.
export function lines(s: Sig, tr: number, fmax: number, gain: (f: number) => number, fmin = 0, rbw = 9000): Line[] {
  const out: Line[] = []; if (!s.f0) return out; const stride = Math.max(1, Math.floor(rbw / (8 * s.f0)));
  for (let n = stride; n * s.f0 <= fmax && out.length < 80000; n += stride) { const f = n * s.f0; if (f < fmin * 0.5) continue; const v = harmonic(s, n, tr) / Math.SQRT2 * gain(f) * Math.sqrt(stride); if (v > 0) out.push({ f, v }); }
  return out;
}
export interface Pt { f: number; pk: number; qp: number; av: number }
// Courbe d'analyseur : balayage logarithmique, filtre RBW (somme des puissances des raies qu'il contient), détecteurs crête, quasi-crête, moyenne.
// Raies plus espacées que la RBW : signal continu, les trois détecteurs donnent la même valeur. Sinon : impulsions, QP et AV sont plus bas
// que la crête (ordres de grandeur d'après les constantes de temps du récepteur CISPR 16, pas la réponse exacte).
// noise : décalage du plancher de bruit en dB (atténuateur, préamplificateur, facteur d'antenne)
export function trace(L: Line[], f0: number, fmin: number, fmax: number, rbw: number, M = 700, noise: (f: number) => number = () => 0): Pt[] {
  const base = -10 + 10 * Math.log10(rbw / 9000); const out: Pt[] = []; const lo = (f: number) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m].f < f) a = m + 1; else b = m; } return a; };
  const win = (fc: number) => { let p = 0; for (let k = lo(fc - rbw / 2); k < L.length && L[k].f <= fc + rbw / 2; k++) p += L[k].v * L[k].v; return p; };
  const pulsed = f0 > 0 && f0 < rbw, qpW = !pulsed ? 0 : f0 >= 1000 ? 3 : f0 >= 100 ? 8 : 15, avW = !pulsed ? 0 : 6 + 10 * Math.log10(Math.max(1, rbw / Math.max(f0, 1)) ) * 0.3;
  const g = (i: number) => fmin * Math.pow(fmax / fmin, i / M);
  for (let i = 0; i < M; i++) {
    const fa = g(i), fb = g(i + 1), k0 = lo(fa), k1 = lo(fb), step = Math.max(1, Math.ceil((k1 - k0) / 24)); let pw = win(Math.sqrt(fa * fb));
    for (let k = k0; k < k1; k += step) pw = Math.max(pw, win(L[k].f));
    const floor = base + noise(Math.sqrt(fa * fb)), dither = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 1.5; const pk = Math.max(pw > 0 ? 10 * Math.log10(pw / 1e-12) : -99, floor + dither);
    out.push({ f: Math.sqrt(fa * fb), pk, qp: pw > 0 ? Math.max(pk - qpW, floor + dither) : pk, av: pw > 0 ? Math.max(pk - qpW - avW, floor + dither) : pk });
  }
  return out;
}

// ─── Parasites des supports d'essai ───
export interface SubSpec { id: Sub; lPerMm: number; lead: number; rc: number; cs: number; loop: number } // nH/mm, mm par patte, Ω par contact, pF entre bandes voisines, facteur de boucle
export const SUBS: Record<Sub, SubSpec> = {
  bb: { id: 'bb', lPerMm: 0.9, lead: 10, rc: 0.08, cs: 2.5, loop: 1 },    // plaque à bandes : pattes longues, contacts à ressort, bandes voisines ≈ 2 pF
  cu: { id: 'cu', lPerMm: 0.35, lead: 3, rc: 0.01, cs: 0.25, loop: 0.25 }, // plaque cuivrée : pattes courtes sur plots collés, plan de masse (courant image) sous les pièces
};
type Cx = [number, number]; const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]]; const cinv = (a: Cx): Cx => { const d = a[0] * a[0] + a[1] * a[1] || 1e-30; return [a[0] / d, -a[1] / d]; }; const cabs = (a: Cx) => Math.hypot(a[0], a[1]);
export interface Dec { C: number; esr: number; esl: number; label: string; mm: number }
const capSpec = (C: number) => C >= 1e-6 ? { esr: 0.3, esl: 8e-9 } : { esr: 0.03, esl: 1.5e-9 }; // électrolytique / céramique
export const SUPPLY_L = 0.5e-6; // câble de 0,8 m entre le réseau fictif (LISN) et la plaque
export const srf = (L: number, C: number) => 1 / (2 * Math.PI * Math.sqrt(L * C));
// Condensateurs de découplage trouvés sur la plaque (entre + et masse de la pile) et longueur de la boucle qui les relie au circuit commandé.
export function decoupling(c: Circuit): { caps: Dec[]; ic: string | null } {
  syncBoard(c); const bat = c.parts.find(p => p.type === 'battery'); const mm = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.0254;
  if (!bat) return { caps: [], ic: null };
  const nets = bbNets(c), vN = nets.get(`${bat.id}.+`), gN = nets.get(`${bat.id}.-`);
  const pos = (p: { id: number }, net: string | undefined) => { const q = partPins(c.parts.find(x => x.id === p.id)!).find(q => q.hole && nets.get(`${p.id}.${q.pin}`) === net); return q ? holeXY(q.hole!) : null; };
  const load = c.parts.find(p => p.type !== 'battery' && p.type !== 'capacitor' && p.type !== 'ground' && p.views.breadboard && pos(p, vN) && LIB[p.type]?.kind !== 'M');
  const caps: Dec[] = [];
  for (const p of c.parts.filter(p => p.type === 'capacitor')) {
    const a = pos(p, vN), b = pos(p, gN); if (!a || !b || !vN || !gN) continue;
    const la = load && pos(load, vN), lb = load && pos(load, gN); caps.push({ C: parseValue(p.props.capacitance, 100e-9), ...capSpec(parseValue(p.props.capacitance, 100e-9)), label: p.label, mm: la && lb ? mm(a, la) + mm(b, lb) : 20 });
  }
  return { caps, ic: load?.label ?? null };
}
// Impédance (Ω) vue du circuit commandé : condensateurs de découplage en parallèle, chacun avec sa boucle de câblage sur le support choisi.
export function zPdn(caps: Dec[], sub: Sub, f: number): number {
  const s = SUBS[sub]; const w = 2 * Math.PI * f; let y: Cx = [0, 0];
  for (const k of caps) { const L = k.esl + s.lPerMm * 1e-9 * (2 * s.lead + k.mm); y = cadd(y, cinv([k.esr + 2 * s.rc, w * L - 1 / (w * k.C)])); }
  y = cadd(y, [0, w * 5e-12]); // broche du circuit : quelques pF, seule chose qui reste sans découplage
  return cabs(cinv(y));
}
// Surface (m²) de la boucle alimentation-découplage : distance au condensateur × 10 mm.
export const loopArea = (caps: Dec[], sub: Sub) => (caps.length ? Math.min(...caps.map(k => k.mm)) : 100) * 10e-6 * SUBS[sub].loop;
// Fraction du courant de commutation qui sort vers le réseau (LISN 50 Ω) à travers le câble d'alimentation.
export function leak(caps: Dec[], sub: Sub, f: number): number {
  const w = 2 * Math.PI * f, zc = zPdn(caps, sub, f); const zs: Cx = [SUBS[sub].rc * 2 + 0.05, w * SUPPLY_L]; const zl: Cx = cadd(zs, [50, 0]);
  return zc / Math.max(1e-12, cabs(cadd([zc, 0], zl)));
}
export interface SubReport { sub: Sub; contacts: number; rSeries: number; wires: number; wireMm: number; wireL: number; cStrips: number; loopL: number; fsr: number | null; z100: number; zCurve: { f: number; z: number }[] }
export function report(c: Circuit, sub: Sub): SubReport {
  syncBoard(c); const s = SUBS[sub], d = decoupling(c);
  const wires = c.wires.filter(w => w.view === 'breadboard' && w.points.length >= 2); let contacts = wires.length * 2, mmTot = 0, used = new Set<number>();
  for (const p of c.parts) for (const q of partPins(p)) if (q.hole && !q.hole.startsWith('m:')) { contacts++; used.add(parseInt(q.hole)); }
  for (const w of wires) { const a = w.points[0], b = w.points[w.points.length - 1]; mmTot += Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.0254 + 2 * s.lead; }
  const cols = [...used].sort((a, b) => a - b); let adj = 0; for (let i = 1; i < cols.length; i++) if (cols[i] - cols[i - 1] === 1) adj++;
  const loopL = d.caps.length ? Math.min(...d.caps.map(k => k.esl + s.lPerMm * 1e-9 * (2 * s.lead + k.mm))) : s.lPerMm * 1e-9 * (2 * s.lead + 20);
  const best = d.caps.slice().sort((a, b) => b.C - a.C)[0];
  const zCurve = Array.from({ length: 81 }, (_, i) => { const f = 1e5 * Math.pow(1e9 / 1e5, i / 80); return { f, z: zPdn(d.caps, sub, f) }; });
  return { sub, contacts, rSeries: s.rc * 2 * Math.max(1, wires.length / 2 + 1), wires: wires.length, wireMm: wires.length ? mmTot / wires.length : 0, wireL: wires.length ? s.lPerMm * mmTot / wires.length : 0, cStrips: adj * s.cs,
    loopL: loopL * 1e9, fsr: best ? srf(loopL, best.C) : null, z100: zPdn(d.caps, sub, 100e6), zCurve };
}

// ─── Champ proche : carte de H autour des pièces parcourues par un courant variable ───
// H ≈ I / (2π d) pour un conducteur ; le plan de masse du support cuivré divise le champ (courant image) ; d est borné à 2 mm.
export interface Src { x: number; y: number; sig: Sig }
export function hField(srcs: Src[], x: number, y: number, n: number, tr: number, sub: Sub): number {
  let h = 0; for (const s of srcs) { const d = Math.max(2e-3, Math.hypot(s.x - x, s.y - y) * 0.0254e-3); h += harmonic(s.sig, n, tr) / (2 * Math.PI * d) * SUBS[sub].loop; }
  return h; // A/m (crête)
}
export const dBuAm = (h: number) => 20 * Math.log10(Math.max(h, 1e-12) / 1e-6);
