// Solveur MNA (analyse nodale modifiée) : point de fonctionnement DC (Newton pour diodes/LED) et transitoire (Euler arrière).
import { diodeModel, type Element, type Netlist, type OpAmp, type Relay, type Thy, type Timer } from './netlist';
import { fetEval } from './discrete';
import { GAIN } from './opamp';
import { logic } from './gates';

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
function solveStep(nl: Netlist, h: number | null, vPrev: number[], vGuess: number[], opMode: Map<OpAmp, number> = new Map(), v2?: number[] /* avant-dernier pas : intégration d'ordre 2 (BDF2) */): Solution {
  const k0 = v2 ? 1.5 : 1, dv = (e: Element) => v2 ? 2 * (vPrev[e.a] - vPrev[e.b]) - 0.5 * (v2[e.a] - v2[e.b]) : vPrev[e.a] - vPrev[e.b]; // dérivée : (k0·x − passé)/h
  const past = (e: Element) => v2 ? 2 * (e.i ?? 0) - 0.5 * (e.i2 ?? 0) : e.i ?? 0;
  const N = nl.nodes - 1; const vs = nl.elements.filter(e => e.kind === 'V' || e.kind === 'L'); const ops = nl.opamps; const M = N + vs.length + ops.length;
  let v = vGuess.slice(); const vd = new Map<Element, number>(nl.elements.filter(e => e.kind === 'D').map(e => [e, Math.min(0.9, (v[e.a] ?? 0) - (v[e.b] ?? 0))])); // départ plafonné : une branche qui s'enclenche n'a pas de tension directe au pas précédent
  const vq = nl.bjts.map(q => [q.pol * ((v[q.b] ?? 0) - (v[q.e] ?? 0)), q.pol * ((v[q.b] ?? 0) - (v[q.c] ?? 0))]); // [Vbe, Vbc] linéarisés, ramenés au cas NPN
  const vf = nl.fets.map(f => [f.pol * ((v[f.g] ?? 0) - (v[f.s] ?? 0)), f.pol * ((v[f.d] ?? 0) - (v[f.s] ?? 0))]); // [Vgs, Vds] ramenés au canal N
  for (let it = 1; it <= 150; it++) {
    const A = Array.from({ length: M }, () => new Array(M).fill(0)); const z = new Array(M).fill(0);
    const g = (a: number, b: number, G: number) => { if (a) A[a - 1][a - 1] += G; if (b) A[b - 1][b - 1] += G; if (a && b) { A[a - 1][b - 1] -= G; A[b - 1][a - 1] -= G; } };
    const inj = (a: number, b: number, I: number) => { if (a) z[a - 1] += I; if (b) z[b - 1] -= I; }; // courant I injecté dans a, extrait de b
    for (let i = 0; i < N; i++) A[i][i] += GMIN;
    let k = 0;
    for (const e of nl.elements) {
      if (e.kind === 'R') g(e.a, e.b, 1 / e.value);
      else if (e.kind === 'I') {
        const c = e.ctrl; if (!c) { inj(e.a, e.b, e.value); continue; }
        const { is, n } = c.model!; const nvt = n * VT; const x = vd.get(c)!; const ex = Math.exp(Math.min(x / nvt, 80));
        const G = e.value * is / nvt * ex; inj(e.a, e.b, e.value * is * (ex - 1) - G * x);
        for (const [t, sg] of [[e.a, 1], [e.b, -1]]) { if (!t) continue; if (c.a) A[t - 1][c.a - 1] -= sg * G; if (c.b) A[t - 1][c.b - 1] += sg * G; }
      }
      else if (e.kind === 'C') { if (h) { g(e.a, e.b, k0 * e.value / h); inj(e.a, e.b, e.value / h * dv(e)); } }
      else if (e.kind === 'D') {
        const { is, n } = e.model!; const nvt = n * VT; const x = vd.get(e)!; const ex = Math.exp(Math.min(x / nvt, 80));
        const id = is * (ex - 1), gd = is / nvt * ex + GMIN; g(e.a, e.b, gd); inj(e.b, e.a, id - gd * x) ; // i = gd*v + Ieq (a→b)
      } else { const r = N + k++; if (e.a) { A[e.a - 1][r] += 1; A[r][e.a - 1] += 1; } if (e.b) { A[e.b - 1][r] -= 1; A[r][e.b - 1] -= 1; }
        if (e.kind === 'L') { A[r][r] -= e.r ?? 0; if (h) { A[r][r] -= k0 * e.value / h; z[r] = -e.value / h * past(e);
          if (e.mutual) { const j = vs.findIndex(o => o.label === e.mutual!.label); A[r][N + j] -= k0 * e.mutual.m / h; z[r] -= e.mutual.m / h * past(vs[j]); } } } // inductance : v = R·i + L·(i − iprev)/h (+ M sur l'enroulement couplé)
        else z[r] = e.wave ? e.wave(NOW) : e.value; }
    }
    // Amplificateurs opérationnels : sortie = source de tension pilotée ; mode 0 linéaire (gain GAIN), 1 saturé haut (V+ − marge), 2 saturé bas (V− + marge), 3 sortie ouverte (comparateur à collecteur ouvert, haut).
    ops.forEach((o, i) => {
      const r = N + vs.length + i, mode = opMode.get(o) ?? 0; const set = (row: number, node: number, val: number) => { if (node) A[row][node - 1] += val; };
      if (o.out) A[o.out - 1][r] += 1;
      // à découpage : courant d'entrée = courant de sortie × (Vs / Ve) / rendement, estimé sur l'itération précédente
      if (o.src) A[o.src - 1][r] -= o.eff ? Math.max(0, Math.min(1, (v[o.out] - v[o.vn]) / Math.max(v[o.vp] - v[o.vn], 1e-3) / o.eff)) : 1;
      if (mode === 3) { A[r][r] = 1; return; }
      set(r, o.out, 1);
      if (mode === 0) { set(r, o.p, -GAIN); set(r, o.n, GAIN); }
      else if (mode === 1) { set(r, o.vp, -1); z[r] = -o.hi; }
      else { set(r, o.vn, -1); z[r] = o.lo; }
    });
    nl.bjts.forEach((q, i) => {
      const s = q.pol, [ve, vc] = vq[i], vbe = s * ve, vbc = s * vc; const If = junction(ve), Ir = junction(vc);
      const gf = (If + IS) / VT + GMIN, gr = (Ir + IS) / VT + GMIN;
      // courant entrant dans la borne t : i0, de pente dbe selon Vbe et dbc selon Vbc
      const stamp = (t: number, i0: number, dbe: number, dbc: number) => {
        if (!t) return;
        for (const [node, G] of [[q.b, dbe + dbc], [q.e, -dbe], [q.c, -dbc]]) if (node) A[t - 1][node - 1] += G;
        z[t - 1] -= i0 - dbe * vbe - dbc * vbc;
      };
      const ic = If - Ir * (1 + 1 / BR), ib = If / BF + Ir / BR;
      stamp(q.c, s * ic, gf, -gr * (1 + 1 / BR)); stamp(q.b, s * ib, gf / BF, gr / BR); stamp(q.e, -s * (ic + ib), -gf * (1 + 1 / BF), gr);
    });
    // MOSFET, JFET, IGBT : courant de drain id(vgs, vds) linéarisé ; il entre par le drain et sort par la source, la grille ne consomme rien.
    nl.fets.forEach((f, i) => {
      const s = f.pol, [ge, de] = vf[i], r = fetEval(ge, de, f.vth, f.k), vgs = s * ge, vds = s * de, id = s * r.i;
      for (const [t, sg] of [[f.d, 1], [f.s, -1]]) { if (!t) continue; for (const [node, G] of [[f.g, r.gm], [f.d, r.gds], [f.s, -(r.gm + r.gds)]]) if (node) A[t - 1][node - 1] += sg * G; z[t - 1] -= sg * (id - r.gm * vgs - r.gds * vds); }
    });
    const x = gauss(A, z); const nv = [0, ...x.slice(0, N)];
    let dmax = 0; for (let i = 0; i < nv.length; i++) dmax = Math.max(dmax, Math.abs(nv[i] - (v[i] ?? 0)));
    v = nv;
    let nonlin = false;
    for (const e of nl.elements) if (e.kind === 'D') { const { is, n } = e.model!; const nvt = n * VT; const raw = v[e.a] - v[e.b]; const old = vd.get(e)!; const lim = limit(raw, old, nvt, is); if (Math.abs(lim - raw) > 1e-9 || Math.abs(lim - old) > 1e-7) nonlin = true; vd.set(e, lim); }
    nl.bjts.forEach((q, i) => [q.pol * (v[q.b] - v[q.e]), q.pol * (v[q.b] - v[q.c])].forEach((raw, k) => { const old = vq[i][k]; const lim = limit(raw, old, VT, IS); if (Math.abs(lim - raw) > 1e-9 || Math.abs(lim - old) > 1e-7) nonlin = true; vq[i][k] = lim; }));
    nl.fets.forEach((f, i) => [f.pol * (v[f.g] - v[f.s]), f.pol * (v[f.d] - v[f.s])].forEach((raw, k) => { const old = vf[i][k], lim = old + Math.max(-1.5, Math.min(1.5, raw - old)); if (Math.abs(lim - raw) > 1e-9 || Math.abs(lim - old) > 1e-7) nonlin = true; vf[i][k] = lim; }));
    const hasD = nl.bjts.length > 0 || nl.fets.length > 0 || nl.elements.some(e => e.kind === 'D') || nl.opamps.some(o => o.eff); // découpage : itérer jusqu'au courant d'entrée stable
    if (!hasD || (!nonlin && dmax < 1e-6)) {
      const iSrc: Record<string, number> = {}, iElem: Record<string, number> = {}; k = 0;
      for (const e of nl.elements) {
        if (e.hidden) { if (e.kind === 'V' || e.kind === 'L') k++; continue; }
        if (e.kind === 'V') iSrc[e.label] = -x[N + k++], iElem[e.label] = iSrc[e.label];
        else if (e.kind === 'L') iElem[e.label] = x[N + k++];
        else if (e.kind === 'R') iElem[e.label] = (v[e.a] - v[e.b]) / e.value;
        else if (e.kind === 'C') iElem[e.label] = h ? e.value / h * (k0 * (v[e.a] - v[e.b]) - dv(e)) : 0;
        else { const { is, n } = e.model!; iElem[e.label] = is * (Math.exp(Math.min((v[e.a] - v[e.b]) / (n * VT), 80)) - 1); }
      }
      const iBase: Record<string, number> = {};
      for (const f of nl.fets) iElem[f.label] = fetEval(f.pol * (v[f.g] - v[f.s]), f.pol * (v[f.d] - v[f.s]), f.vth, f.k).i;
      for (const q of nl.bjts) { const If = junction(q.pol * (v[q.b] - v[q.e])), Ir = junction(q.pol * (v[q.b] - v[q.c])); iElem[q.label] = If - Ir * (1 + 1 / BR); iBase[q.label] = If / BF + Ir / BR; }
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
  if (o.src !== undefined && hi <= lo) return [false, true]; // régulateur sans tension d'entrée : sortie à la masse
  if (cur[0]) return t >= hi ? [true, false] : [false, false];
  if (cur[1]) return t <= lo ? [false, true] : [false, false];
  return t > hi ? [true, false] : t < lo ? [false, true] : [false, false];
};
// Thyristor, triac, diac : deux cases (conduction a→k, conduction k→a). Amorçage par la gâchette (diode gâchette-cathode passante) ou par claquage (diac) ; extinction sous le courant de maintien.
const thyNext = (t: Thy, v: number[], cur: [boolean, boolean]): [boolean, boolean] => {
  const vak = v[t.a] - v[t.k], vg = t.g === null ? 0 : v[t.g] - v[t.k];
  const ip = cur[0] ? (v[t.m1] - v[t.k]) / t.r : 0, ineg = cur[1] ? (v[t.m2] - v[t.a]) / t.r : 0;
  const pos = cur[0] ? ip > t.ih : t.vbo ? vak > t.vbo : vak > 1 && (t.bi ? Math.abs(vg) : vg) > 0.55;
  const neg = t.bi && (cur[1] ? ineg > t.ih : t.vbo ? vak < -t.vbo : vak < -1 && Math.abs(vg) > 0.55);
  return [pos, neg];
};
const states = (nl: Netlist, v: number[], q: boolean[]) => {
  const b = nl.timers.length + nl.relays.length, tb = b + 2 * nl.opamps.length;
  return [...nl.timers.map((t, i) => latch(t, v, q[i])), ...nl.relays.map((k, i) => pulled(k, v, q[nl.timers.length + i])), ...nl.opamps.flatMap((o, i) => opNext(o, v, [q[b + 2 * i], q[b + 2 * i + 1]])), ...nl.thys.flatMap((t, i) => thyNext(t, v, [q[tb + 2 * i], q[tb + 2 * i + 1]])), ...nl.gates.map(g => { const vcc = v[g.vcc] - v[g.gnd]; return vcc > 2 && logic(g.op, g.in.map(i => v[i] - v[g.gnd] > vcc / 2)); })];
};
const rest = (nl: Netlist) => [...nl.timers, ...nl.relays].map(() => false).concat(nl.opamps.flatMap(() => [false, false]), nl.thys.flatMap(() => [false, false]), nl.gates.map(() => false));
const opModes = (nl: Netlist, q: boolean[]) => { const b = nl.timers.length + nl.relays.length; return new Map(nl.opamps.map((o, i) => [o, q[b + 2 * i] ? (o.oc ? 3 : 1) : q[b + 2 * i + 1] ? 2 : 0] as [OpAmp, number])); };
// Ajoute ce qui dépend de l'état : sorties des NE555, contacts des relais et boutons enfoncés (identifiants de pièces).
const DIODE = diodeModel('diode', '');
// Branche passante d'un thyristor : diode puis résistance ; gâchette = diode vers la cathode (dans les deux sens pour un triac).
const thyElements = (t: Thy, pos: boolean, neg: boolean): Element[] => {
  const E = (kind: 'R' | 'D', a: number, b: number, value: number): Element => ({ kind, label: t.label, partId: 0, a, b, value, model: kind === 'D' ? DIODE : undefined, hidden: true });
  return [...(t.g === null ? [] : [E('D', t.g, t.k, 0), ...(t.bi ? [E('D', t.k, t.g, 0)] : [])]), ...(pos ? [E('D', t.a, t.m1, 0), E('R', t.m1, t.k, t.r)] : []), ...(neg ? [E('D', t.k, t.m2, 0), E('R', t.m2, t.a, t.r)] : [])];
};
function withState(nl: Netlist, q: boolean[], pressed: ReadonlySet<number>): Netlist {
  const tb = nl.timers.length + nl.relays.length + 2 * nl.opamps.length;
  const R = (label: string, a: number, b: number, value: number): Element => ({ kind: 'R', label, partId: 0, a, b, value, hidden: true });
  const g0 = tb + 2 * nl.thys.length; // sortie d'une porte : 50 Ω vers VCC (haut) ou vers la masse (bas)
  return { ...nl, elements: [...nl.elements, ...nl.gates.map((g, i) => R('g', g.out, q[g0 + i] ? g.vcc : g.gnd, 50)), ...nl.switches.filter(s => pressed.has(s.partId) !== !!s.nc).map(s => R('s', s.a, s.b, 0.05)), ...nl.timers.flatMap((t, i) => q[i] ? [R('h', t.vcc, t.out, 100)] : [R('l', t.out, t.gnd, 10), R('d', t.dis, t.gnd, 10)]), ...nl.relays.map((k, i) => R('k', k.com, q[nl.timers.length + i] ? k.no : k.nc, 0.1)), ...nl.thys.flatMap((t, i) => thyElements(t, q[tb + 2 * i], q[tb + 2 * i + 1]))] };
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
export function stepper(nl: Netlist, h: number, start?: Solution, order2 = false) { // start : part du point de repos au lieu de condensateurs déchargés
  let prev: number[] = start?.v ?? new Array(nl.nodes).fill(0), q = start ? states(nl, start.v, rest(nl)) : rest(nl), tt = 0; for (const e of nl.elements) if (e.kind === 'L') e.i = start?.iElem[e.label] ?? 0;
  let older: number[] | undefined; // pas encore d'historique au premier pas : Euler arrière
  return (pressed = NONE) => { tt += h; NOW = tt; const s = solveStep(withState(nl, q, pressed), h, prev, prev, opModes(nl, q), older); if (order2) older = prev; prev = s.v; q = states(nl, s.v, q); for (const e of nl.elements) if (e.kind === 'L') { e.i2 = e.i; e.i = s.iElem[e.label]; } return { sol: s, q }; };
}

export function solveTransient(nl: Netlist, tstop: number, steps = 400): { t: number[]; v: number[][] } {
  if (!(tstop > 0)) throw new Error('Durée invalide');
  const h = tstop / steps; const next = stepper(nl, h); const t = [0], v: number[][] = [new Array(nl.nodes).fill(0)];
  for (let s = 1; s <= steps; s++) { t.push(s * h); v.push(next().sol.v); }
  return { t, v };
}
