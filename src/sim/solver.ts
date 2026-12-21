// Solveur MNA (analyse nodale modifiée) : point de fonctionnement DC (Newton pour diodes/LED) et transitoire (Euler arrière).
import type { Element, Netlist, OpAmp, Relay, Timer } from './netlist';
import { GAIN } from './opamp';

const VT = 0.02585, GMIN = 1e-12;
let NOW = 0; // instant du pas en cours, pour les sources à forme d'onde
// NPN : modèle d'Ebers-Moll (forme « transport »), mêmes paramètres pour tous les modèles proposés.
const IS = 1e-14, BF = 200, BR = 2;
const junction = (x: number) => IS * (Math.exp(Math.min(x / VT, 40)) - 1); // plafond (vers 1 V) : garde la matrice résoluble si la base est reliée à la pile
export interface Solution { v: number[]; iSrc: Record<string, number>; iElem: Record<string, number>; iBase: Record<string, number>; iterations: number }

function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-18) throw new Error('Circuit singulier (nœud flottant ou source en boucle).');
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (!f) continue; for (let k = i; k < n; k++) A[r][k] -= f * A[i][k]; b[r] -= f * b[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = s / A[i][i]; }
  return x;
}
const limit = (vn: number, vo: number, nvt: number, is: number) => {
  const vc = nvt * Math.log(nvt / (Math.SQRT2 * is));
  if (vn > vc && Math.abs(vn - vo) > 2 * nvt) vn = vo > 0 ? (vn > vo ? vo + nvt * Math.log(1 + (vn - vo) / nvt) : vo - nvt * Math.log(1 + (vo - vn) / nvt)) : nvt * Math.log(vn / nvt);
  return vn;
};

// h = null : DC (condensateurs ouverts). vPrev : tension des nœuds au pas précédent.
function solveStep(nl: Netlist, h: number | null, vPrev: number[], vGuess: number[], opMode: Map<OpAmp, number> = new Map()): Solution {
  const N = nl.nodes - 1; const vs = nl.elements.filter(e => e.kind === 'V'); const ops = nl.opamps; const M = N + vs.length + ops.length;
  let v = vGuess.slice(); const vd = new Map<Element, number>(nl.elements.filter(e => e.kind === 'D').map(e => [e, (v[e.a] ?? 0) - (v[e.b] ?? 0)]));
  const vq = nl.bjts.map(q => [(v[q.b] ?? 0) - (v[q.e] ?? 0), (v[q.b] ?? 0) - (v[q.c] ?? 0)]); // [Vbe, Vbc] linéarisés
  for (let it = 1; it <= 150; it++) {
    const A = Array.from({ length: M }, () => new Array(M).fill(0)); const z = new Array(M).fill(0);
    const g = (a: number, b: number, G: number) => { if (a) A[a - 1][a - 1] += G; if (b) A[b - 1][b - 1] += G; if (a && b) { A[a - 1][b - 1] -= G; A[b - 1][a - 1] -= G; } };
    const inj = (a: number, b: number, I: number) => { if (a) z[a - 1] += I; if (b) z[b - 1] -= I; }; // courant I injecté dans a, extrait de b
    for (let i = 0; i < N; i++) A[i][i] += GMIN;
    let k = 0;
    for (const e of nl.elements) {
      if (e.kind === 'R') g(e.a, e.b, 1 / e.value);
      else if (e.kind === 'C') { if (h) { const G = e.value / h; g(e.a, e.b, G); inj(e.a, e.b, G * (vPrev[e.a] - vPrev[e.b])); } }
      else if (e.kind === 'D') {
        const { is, n } = e.model!; const nvt = n * VT; const x = vd.get(e)!; const ex = Math.exp(Math.min(x / nvt, 80));
        const id = is * (ex - 1), gd = is / nvt * ex + GMIN; g(e.a, e.b, gd); inj(e.b, e.a, id - gd * x) ; // i = gd*v + Ieq (a→b)
      } else { const r = N + k++; if (e.a) { A[e.a - 1][r] += 1; A[r][e.a - 1] += 1; } if (e.b) { A[e.b - 1][r] -= 1; A[r][e.b - 1] -= 1; } z[r] = e.wave ? e.wave(NOW) : e.value; }
    }
    // Amplificateurs opérationnels : sortie = source de tension pilotée ; mode 0 linéaire (gain GAIN), 1 saturé haut (V+ − marge), 2 saturé bas (V− + marge), 3 sortie ouverte (comparateur à collecteur ouvert, haut).
    ops.forEach((o, i) => {
      const r = N + vs.length + i, mode = opMode.get(o) ?? 0; const set = (row: number, node: number, val: number) => { if (node) A[row][node - 1] += val; };
      if (o.out) A[o.out - 1][r] += 1;
      if (mode === 3) { A[r][r] = 1; return; }
      set(r, o.out, 1);
      if (mode === 0) { set(r, o.p, -GAIN); set(r, o.n, GAIN); }
      else if (mode === 1) { set(r, o.vp, -1); z[r] = -o.hi; }
      else { set(r, o.vn, -1); z[r] = o.lo; }
    });
    nl.bjts.forEach((q, i) => {
      const [vbe, vbc] = vq[i]; const If = junction(vbe), Ir = junction(vbc);
      const gf = (If + IS) / VT + GMIN, gr = (Ir + IS) / VT + GMIN;
      // courant entrant dans la borne t : i0, de pente dbe selon Vbe et dbc selon Vbc
      const stamp = (t: number, i0: number, dbe: number, dbc: number) => {
        if (!t) return;
        for (const [node, G] of [[q.b, dbe + dbc], [q.e, -dbe], [q.c, -dbc]]) if (node) A[t - 1][node - 1] += G;
        z[t - 1] -= i0 - dbe * vbe - dbc * vbc;
      };
      const ic = If - Ir * (1 + 1 / BR), ib = If / BF + Ir / BR;
      stamp(q.c, ic, gf, -gr * (1 + 1 / BR)); stamp(q.b, ib, gf / BF, gr / BR); stamp(q.e, -ic - ib, -gf * (1 + 1 / BF), gr);
    });
    const x = gauss(A, z); const nv = [0, ...x.slice(0, N)];
    let dmax = 0; for (let i = 0; i < nv.length; i++) dmax = Math.max(dmax, Math.abs(nv[i] - (v[i] ?? 0)));
    v = nv;
    let nonlin = false;
    for (const e of nl.elements) if (e.kind === 'D') { const { is, n } = e.model!; const nvt = n * VT; const raw = v[e.a] - v[e.b]; const old = vd.get(e)!; const lim = limit(raw, old, nvt, is); if (Math.abs(lim - raw) > 1e-9 || Math.abs(lim - old) > 1e-7) nonlin = true; vd.set(e, lim); }
    nl.bjts.forEach((q, i) => [v[q.b] - v[q.e], v[q.b] - v[q.c]].forEach((raw, k) => { const old = vq[i][k]; const lim = limit(raw, old, VT, IS); if (Math.abs(lim - raw) > 1e-9 || Math.abs(lim - old) > 1e-7) nonlin = true; vq[i][k] = lim; }));
    const hasD = nl.bjts.length > 0 || nl.elements.some(e => e.kind === 'D');
    if (!hasD || (!nonlin && dmax < 1e-6)) {
      const iSrc: Record<string, number> = {}, iElem: Record<string, number> = {}; k = 0;
      for (const e of nl.elements) {
        if (e.hidden) { if (e.kind === 'V') k++; continue; }
        if (e.kind === 'V') iSrc[e.label] = -x[N + k++], iElem[e.label] = iSrc[e.label];
        else if (e.kind === 'R') iElem[e.label] = (v[e.a] - v[e.b]) / e.value;
        else if (e.kind === 'C') iElem[e.label] = h ? e.value / h * ((v[e.a] - v[e.b]) - (vPrev[e.a] - vPrev[e.b])) : 0;
        else { const { is, n } = e.model!; iElem[e.label] = is * (Math.exp(Math.min((v[e.a] - v[e.b]) / (n * VT), 80)) - 1); }
      }
      const iBase: Record<string, number> = {};
      for (const q of nl.bjts) { const If = junction(v[q.b] - v[q.e]), Ir = junction(v[q.b] - v[q.c]); iElem[q.label] = If - Ir * (1 + 1 / BR); iBase[q.label] = If / BF + Ir / BR; }
      return { v, iSrc, iElem, iBase, iterations: it };
    }
  }
  throw new Error('Pas de convergence (circuit non linéaire instable).');
}

// NE555 simplifié : bascule commandée par TRIG (< 1/3), THR (> 2/3) et RESET ; sortie et décharge remplacées par des résistances.
const latch = (t: Timer, v: number[], q: boolean) => t.reset !== null && v[t.reset] - v[t.gnd] < 0.7 ? false : v[t.trig] < v[t.tn] ? true : v[t.thr] > v[t.ctrl] ? false : q;
const NONE: ReadonlySet<number> = new Set();
// Relais : colle à 75 % de la tension nominale de la bobine, retombe sous 10 % (limites de la fiche technique).
const pulled = (k: Relay, v: number[], on: boolean) => Math.abs(v[k.a1] - v[k.a2]) >= (on ? 0.1 : 0.75) * k.volts;
// États : une case par NE555 puis une par relais.
// Amplificateurs : deux cases chacun (saturé haut ou ouvert, saturé bas) ; ni l'une ni l'autre = zone linéaire.
const opNext = (o: OpAmp, v: number[], cur: [boolean, boolean]): [boolean, boolean] => {
  const vd = v[o.p] - v[o.n]; if (o.oc) return vd < 0 ? [false, true] : [true, false];
  const t = GAIN * vd, hi = v[o.vp] - o.hi, lo = v[o.vn] + o.lo;
  if (cur[0]) return t >= hi ? [true, false] : [false, false];
  if (cur[1]) return t <= lo ? [false, true] : [false, false];
  return t > hi ? [true, false] : t < lo ? [false, true] : [false, false];
};
const states = (nl: Netlist, v: number[], q: boolean[]) => {
  const b = nl.timers.length + nl.relays.length;
  return [...nl.timers.map((t, i) => latch(t, v, q[i])), ...nl.relays.map((k, i) => pulled(k, v, q[nl.timers.length + i])), ...nl.opamps.flatMap((o, i) => opNext(o, v, [q[b + 2 * i], q[b + 2 * i + 1]]))];
};
const rest = (nl: Netlist) => [...nl.timers, ...nl.relays].map(() => false).concat(nl.opamps.flatMap(() => [false, false]));
const opModes = (nl: Netlist, q: boolean[]) => { const b = nl.timers.length + nl.relays.length; return new Map(nl.opamps.map((o, i) => [o, q[b + 2 * i] ? (o.oc ? 3 : 1) : q[b + 2 * i + 1] ? 2 : 0] as [OpAmp, number])); };
// Ajoute ce qui dépend de l'état : sorties des NE555, contacts des relais et boutons enfoncés (identifiants de pièces).
function withState(nl: Netlist, q: boolean[], pressed: ReadonlySet<number>): Netlist {
  const R = (label: string, a: number, b: number, value: number): Element => ({ kind: 'R', label, partId: 0, a, b, value, hidden: true });
  return { ...nl, elements: [...nl.elements, ...nl.switches.filter(s => pressed.has(s.partId)).map(s => R('s', s.a, s.b, 0.05)), ...nl.timers.flatMap((t, i) => q[i] ? [R('h', t.vcc, t.out, 100)] : [R('l', t.out, t.gnd, 10), R('d', t.dis, t.gnd, 10)]), ...nl.relays.map((k, i) => R('k', k.com, q[nl.timers.length + i] ? k.no : k.nc, 0.1))] };
}
// Continu : les bascules sont itérées jusqu'à stabilité ; un oscillateur n'en a pas.
export function solveDC(nl: Netlist, pressed = NONE): Solution & { unstable?: boolean } {
  const zero = new Array(nl.nodes).fill(0); let q = rest(nl); NOW = 0;
  for (let i = 0; ; i++) {
    const s = solveStep(withState(nl, q, pressed), null, zero, zero, opModes(nl, q)); const next = states(nl, s.v, q);
    if (next.every((x, k) => x === q[k])) return s; if (i === 12) return { ...s, unstable: true }; q = next;
  }
}
// Transitoire pas à pas (condensateurs déchargés au départ).
export function stepper(nl: Netlist, h: number) {
  let prev: number[] = new Array(nl.nodes).fill(0), q = rest(nl), tt = 0;
  return (pressed = NONE) => { tt += h; NOW = tt; const s = solveStep(withState(nl, q, pressed), h, prev, prev, opModes(nl, q)); prev = s.v; q = states(nl, s.v, q); return { sol: s, q }; };
}

export function solveTransient(nl: Netlist, tstop: number, steps = 400): { t: number[]; v: number[][] } {
  if (!(tstop > 0)) throw new Error('Durée invalide');
  const h = tstop / steps; const next = stepper(nl, h); const t = [0], v: number[][] = [new Array(nl.nodes).fill(0)];
  for (let s = 1; s <= steps; s++) { t.push(s * h); v.push(next().sol.v); }
  return { t, v };
}
