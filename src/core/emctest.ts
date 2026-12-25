// « Tester la CEM » : émission (conduite, rayonnée) et immunité (RF conduite CI et rayonnée RI, ESD, salves, choc de foudre) sur la simulation du schéma.
// Estimations pédagogiques : pas d'inductance de câblage ni de courant de mode commun. Ne prouve jamais la conformité.
// Le résultat ne contient que des codes et des valeurs : les textes (7 langues) sont dans ui/emcTestText.ts.
import type { Circuit, Part } from './circuit';
import { BOARDS } from './boards';
import { LIB, fmt } from './library';
import { SENSORS, vccPin } from './sensors';
import { SUBS, LIMITS, decoupling, leak, limitAt, lines, dBuV, si } from './emc';
import { emcData } from './emcdata';
import { bbNets, holeAt, pinAtHole, syncBoard, type Sub } from './breadboard';
import { buildNetlist, pulse, type Element, type Netlist } from '../sim/netlist';
import { solveDC, stepper, type Solution } from '../sim/solver';

export const EMC_CATS = ['emission', 'ci', 'ri', 'esd', 'burst', 'surge'] as const;
export type EmcCat = typeof EMC_CATS[number];
export type EmcCode = 'ok_emission' | 'ok_ci' | 'ok_ri' | 'ciDisturb' | 'riPickup' | 'ok_esd' | 'ok_burst' | 'ok_surge' | 'noSwitching' | 'codeNotRun' | 'conducted' | 'radiated'
  | 'noGround' | 'noSim' | 'noPoint' | 'noSensitive' | 'overVolt' | 'reverseVolt' | 'ledPulse' | 'tvsOverload';
export interface EmcCheck { cat: EmcCat; status: 'fail' | 'warn' | 'skip' | 'ok'; code: EmcCode; args: string[]; partId?: number }

// Générateurs normalisés : tension de crête, résistance et condensateur de couplage, constantes de la double exponentielle,
// inductance du réseau de découplage qui isole l'alimentation, durée et pas du calcul.
export const PULSES = {
  esd: { v: 4000, r: 330, c: 0, tr: 0.3e-9, tf: 50e-9, dec: 100e-6, tstop: 500e-9, steps: 2500, ledA: 2 },      // IEC 61000-4-2, contact, niveau 2 (150 pF · 330 Ω)
  burst: { v: 1000, r: 50, c: 33e-9, tr: 2.1e-9, tf: 68e-9, dec: 100e-6, tstop: 1e-6, steps: 2000, ledA: 2 },  // IEC 61000-4-4, niveau 2, une impulsion 5/50 ns de la salve
  surge: { v: 500, r: 2, c: 18e-6, tr: 0.405e-6, tf: 68.2e-6, dec: 1.5e-3, tstop: 200e-6, steps: 2000, ledA: 0.2 }, // IEC 61000-4-5, niveau 1, 1,2/50 µs entre fils
};
const TVS_RD = 0.33, TVS_IMAX = 100; // résistance dynamique et courant de crête d'une petite TVS 400 W (ordre SMAJ)
const volts = (x: number) => `${+x.toFixed(Math.abs(x) < 100 ? 1 : 0)} V`;

export function emcTest(c: Circuit, cats: readonly EmcCat[] = EMC_CATS, sub: Sub = 'bb', tr = 20e-9): EmcCheck[] {
  const out: EmcCheck[] = [];
  if (!c.parts.length) return out;
  const nl = buildNetlist(c), noGround = nl.warnings.some(w => w.startsWith('Aucune masse'));
  for (const cat of cats) {
    const found = noGround ? [{ cat, status: 'skip' as const, code: 'noGround' as const, args: [] }] : cat === 'emission' ? emission(c, nl, sub, tr) : cat === 'ci' ? conductedRf(c) : cat === 'ri' ? radiatedRf(c, nl, sub) : immunity(c, cat);
    out.push(...found);
    if (!found.some(x => x.status !== 'ok' || x.code === 'noSwitching')) out.push({ cat, status: 'ok', code: `ok_${cat}`, args: [] });
  }
  return out;
}

function emission(c: Circuit, nl: Netlist, sub: Sub, tr: number): EmcCheck[] {
  const cat = 'emission' as const, out: EmcCheck[] = [];
  const board = c.parts.find(p => BOARDS[p.type]); if (board) out.push({ cat, status: 'skip', code: 'codeNotRun', args: [board.label], partId: board.id });
  const data = emcData(c, nl), s = data.bat ? data.sigs[data.bat] : undefined;
  if (!s?.f0) return out.length ? out : [{ cat, status: 'ok', code: 'noSwitching', args: [] }];
  const bat = c.parts.find(p => p.label === data.bat)!, d = decoupling(structuredClone(c));
  const worst = (L: { f: number; v: number }[], limit: string, fmax: number) => L.reduce<{ margin: number; f: number; level: number; lim: number } | null>((w, l) => {
    const lim = l.f <= fmax ? limitAt(LIMITS.find(x => x.id === limit)!.qp, l.f / 1e6) : null; if (lim === null) return w;
    const level = dBuV(l.v); return !w || lim - level < w.margin ? { margin: lim - level, f: l.f, level, lim } : w;
  }, null);
  // conduit : courant de la pile à travers le réseau fictif ; rayonné : boucle alimentation-découplage, formule d'Ott à 10 m
  const area = (d.caps.length ? Math.min(...d.caps.map(k => k.mm)) : 100) * 10e-6 * SUBS[sub].loop;
  const results = [
    ['conducted', worst(lines(s, tr, 30e6, f => 50 * leak(d.caps, sub, f), 150e3, 9000), 'cB', 30e6)],
    ['radiated', worst(lines(s, tr, 1e9, f => 263e-16 * f * f * area / 10, 30e6, 120000), 'rB', 1e9)],
  ] as const;
  for (const [code, w] of results) if (w && w.margin < 6) out.push({ cat, status: w.margin < 0 ? 'fail' : 'warn', code, args: [si(w.f, 'Hz'), w.level.toFixed(0), w.lim.toFixed(0)], partId: bat.id });
  return out;
}

// Une mesure à surveiller sur une pièce : tension (ou courant) entre deux nœuds, limite à ne pas dépasser.
interface Watch { part: Part; code: EmcCode; a: number; b: number; max: number; ohms?: number /* mesure un courant à travers cette résistance */; warn?: boolean }

function watches(c: Circuit, nl: Netlist, cat: keyof typeof PULSES): Watch[] {
  const list: Watch[] = [];
  const node = (p: Part, pin: string) => nl.pinNode.get(`${p.id}.${pin}`);
  const part = (id: number) => c.parts.find(p => p.id === id)!;
  const range = (p: Part, a: number, b: number, max: number, rev: number) => list.push({ part: p, code: 'overVolt', a, b, max }, { part: p, code: 'reverseVolt', a: b, b: a, max: rev });
  for (const p of c.parts) {
    const s = SENSORS[p.type]; if (s) range(p, node(p, vccPin(p.type))!, node(p, 'GND')!, s.vmax + 0.5, 0.5);
    const b = BOARDS[p.type];
    if (b) for (const pin of Object.keys(LIB[p.type].pins)) { const n = node(p, pin); if (n && /^(D|GP|A)\d/.test(pin) && c.wires.some(w => [w.from, w.to].some(e => e?.part === p.id && e.pin === pin))) range(p, n, 0, b.volts + 0.5, 0.5); }
    if (p.type === 'led') list.push({ part: p, code: 'reverseVolt', a: node(p, 'K')!, b: node(p, 'A')!, max: 5 });
  }
  for (const e of nl.elements) if (e.kind === 'D' && !e.hidden && part(e.partId).type === 'led') list.push({ part: part(e.partId), code: 'ledPulse', a: e.a, b: e.b, max: PULSES[cat].ledA });
  for (const t of nl.timers) range(c.parts.find(p => p.label === t.label)!, t.vcc, t.gnd, 18, 0.5);
  for (const o of nl.opamps) range(part(o.partId), o.vp, o.vn, 36, 0.5);
  for (const g of nl.gates) { const p = part(g.partId); range(p, g.vcc, g.gnd, /^(CD4|HEF4)/i.test(p.props.pn ?? '') ? 18 : 7, 0.5); }
  for (const q of nl.bjts) { const p = part(q.partId), [hi, lo] = q.pol > 0 ? [q.c, q.e] : [q.e, q.c]; list.push({ part: p, code: 'overVolt', a: hi, b: lo, max: 40 }, { part: p, code: 'reverseVolt', a: q.pol > 0 ? q.e : q.b, b: q.pol > 0 ? q.b : q.e, max: 6 }); }
  for (const f of nl.fets) list.push({ part: part(f.partId), code: 'overVolt', a: f.g, b: f.s, max: 20 }, { part: part(f.partId), code: 'overVolt', a: f.s, b: f.g, max: 20 }, { part: part(f.partId), code: 'overVolt', a: f.pol > 0 ? f.d : f.s, b: f.pol > 0 ? f.s : f.d, max: 60 });
  return list;
}

// Points où l'extérieur touche le montage : entrée d'alimentation, boutons, connecteurs (ESD seulement pour ces deux derniers).
function points(c: Circuit, nl: Netlist, cat: keyof typeof PULSES | 'ci') {
  const list: { node: number; name: string }[] = [];
  for (const p of c.parts) {
    const pins = p.type === 'battery' ? ['+'] : (cat === 'esd' && p.type === 'button') || ((cat === 'esd' || cat === 'ci') && p.type === 'connector4') ? Object.keys(LIB[p.type].pins) : [];
    for (const pin of pins) { const n = nl.pinNode.get(`${p.id}.${pin}`); if (n && c.wires.some(w => [w.from, w.to].some(e => e?.part === p.id && e.pin === pin)) && !list.some(x => x.node === n)) list.push({ node: n, name: `${p.label}.${pin}` }); }
  }
  return list.slice(0, 6);
}

// Ajoute au montage le générateur d'impulsion sur un point, le découplage de l'alimentation et la résistance dynamique des TVS.
function bench(c: Circuit, at: number, g: typeof PULSES[keyof typeof PULSES], sign: number) {
  const nl = buildNetlist(c); let n = nl.nodes;
  const add = (e: Omit<Element, 'partId' | 'hidden'> & Partial<Element>) => nl.elements.push({ partId: 0, hidden: true, ...e });
  for (const e of [...nl.elements]) {
    const p = c.parts.find(x => x.id === e.partId);
    if (p?.type === 'battery' && e.kind === 'V') { const src = n++; add({ kind: 'L', label: '~dec', a: src, b: e.a, value: g.dec, r: 0.1, hidden: false }); e.a = src; }
  }
  const tvs: { part: Part; a: number; b: number }[] = [];
  for (const e of [...nl.elements]) { const p = c.parts.find(x => x.id === e.partId); if (p?.props.sym === 'tvs' && e.kind === 'D') { const mid = n++; add({ kind: 'R', label: '~rd', a: e.a, b: mid, value: TVS_RD }); tvs.push({ part: p, a: e.a, b: mid }); e.a = mid; } }
  const out = n++, mid = g.c ? n++ : at;
  add({ kind: 'V', label: '~src', a: out, b: 0, value: 0, ...pulse(sign * g.v, g.tr, g.tf) });
  add({ kind: 'R', label: '~r', a: out, b: mid, value: g.r });
  if (g.c) add({ kind: 'C', label: '~c', a: mid, b: at, value: g.c });
  nl.nodes = n;
  return { nl, tvs };
}

function immunity(c: Circuit, cat: keyof typeof PULSES): EmcCheck[] {
  const skip = (code: EmcCode): EmcCheck[] => [{ cat, status: 'skip', code, args: [] }];
  const base = buildNetlist(c), pts = points(c, base, cat), g = PULSES[cat];
  if (!pts.length) return skip('noPoint');
  if (!watches(c, base, cat).length && !c.parts.some(p => p.props.sym === 'tvs')) return skip('noSensitive');
  // pire valeur par pièce et par défaut, tous points et polarités confondus
  const worst = new Map<string, { w: Watch; x: number; at: string }>();
  const note = (w: Watch, x: number, at: string) => { const k = `${w.code}.${w.part.id}`; if (x > w.max && x / w.max > (worst.has(k) ? worst.get(k)!.x / worst.get(k)!.w.max : 0)) worst.set(k, { w, x, at }); };
  try {
    for (const pt of pts) for (const sign of [1, -1]) {
      const { nl, tvs } = bench(c, pt.node, g, sign);
      const list = [...watches(c, nl, cat), ...tvs.map(t => ({ part: t.part, code: 'tvsOverload' as const, a: t.a, b: t.b, max: TVS_IMAX, ohms: TVS_RD, warn: true }))];
      // limites déjà dépassées au repos : c'est le travail de « Tester mon circuit », pas d'un essai CEM
      const dc: Solution = solveDC(nl), h = g.tstop / g.steps, next = stepper(nl, h, dc);
      for (let s = 0; s < g.steps; s++) {
        const { sol } = next();
        for (const w of list) {
          const u = sol.v[w.a] - sol.v[w.b];
          note(w, w.code === 'ledPulse' ? sol.iElem[w.part.label] ?? 0 : w.ohms ? Math.abs(u) / w.ohms : u, pt.name);
        }
      }
    }
  } catch { return skip('noSim'); }
  return [...worst.values()].map(({ w, x, at }) => ({ cat, status: w.warn ? 'warn' as const : 'fail' as const, code: w.code, partId: w.part.id,
    args: [w.part.label, w.code === 'ledPulse' || w.code === 'tvsOverload' ? fmt(x, 'A') : volts(x), w.code === 'ledPulse' || w.code === 'tvsOverload' ? fmt(w.max, 'A') : volts(w.max), at] }));
}

// ─── Immunité RF : la perturbation ne détruit rien, elle dérange. On surveille les alimentations des circuits et leurs entrées. ───
// Niveau 2, porteuse modulée à 80 % (crête = 3 × √2 × 1,8). Seuils : au-delà de warn la marge est faible, au-delà de fail le fonctionnement est troublé.
export const RF = { v: 3 * Math.SQRT2 * 1.8, warn: 0.3, fail: 1, ci: [150e3, 1e6, 10e6, 80e6], ri: [80e6, 230e6, 1e9], rs: 150 };

interface Sense { part: Part; pin: string; node: number }
function sensitive(c: Circuit, nl: Netlist): Sense[] {
  const list: Sense[] = [];
  const add = (part: Part, node: number) => {
    if (!node || list.some(x => x.node === node)) return;
    const key = [...nl.pinNode].find(([k, n]) => n === node && parseInt(k) === part.id)?.[0];
    if (key) list.push({ part, pin: key.slice(key.indexOf('.') + 1), node });
  };
  const part = (id: number) => c.parts.find(p => p.id === id)!;
  for (const t of nl.timers) for (const n of [t.vcc, t.trig, t.thr, t.ctrl, t.reset ?? 0]) add(c.parts.find(p => p.label === t.label)!, n);
  for (const g of nl.gates) for (const n of [g.vcc, ...g.in]) add(part(g.partId), n);
  for (const o of nl.opamps) for (const n of [o.vp, o.p, o.n]) add(part(o.partId), n);
  for (const q of nl.bjts) add(part(q.partId), q.b);
  for (const f of nl.fets) add(part(f.partId), f.g);
  for (const p of c.parts) if (SENSORS[p.type] || BOARDS[p.type]) for (const pin of Object.keys(LIB[p.type].pins)) {
    if (pin === 'GND' || (BOARDS[p.type] && !/^(D\d|GP\d|A\d|5V|3V3|VIN|VCC|VBUS|VSYS)/.test(pin))) continue;
    if (c.wires.some(w => [w.from, w.to].some(e => e?.part === p.id && e.pin === pin))) add(p, nl.pinNode.get(`${p.id}.${pin}`) ?? 0);
  }
  return list;
}

const rfCheck = (cat: 'ci' | 'ri', code: 'ciDisturb' | 'riPickup', s: Sense, v: number, extra: string[]): EmcCheck =>
  ({ cat, status: v > RF.fail ? 'fail' : 'warn', code, partId: s.part.id, args: [`${s.part.label}.${s.pin}`, fmt(v, 'V'), fmt(v > RF.fail ? RF.fail : RF.warn, 'V'), ...extra] });

// IEC 61000-4-6 : source RF de 150 Ω couplée sur les câbles (alimentation, connecteurs). L'amplitude est l'écart avec le même montage au repos.
function conductedRf(c: Circuit): EmcCheck[] {
  const skip = (code: EmcCode): EmcCheck[] => [{ cat: 'ci', status: 'skip', code, args: [] }];
  const base = buildNetlist(c), pts = points(c, base, 'ci'), list = sensitive(c, base);
  if (!pts.length) return skip('noPoint');
  if (!list.length) return skip('noSensitive');
  const worst = new Map<Sense, { v: number; f: number; at: string }>();
  const PER = 40, N = 30, LAST = 5; // pas par période, périodes calculées, périodes mesurées (le début est le régime d'établissement)
  try {
    for (const pt of pts) for (const f of RF.ci) {
      const run = (amp: number) => {
        const { nl } = bench(c, pt.node, { v: 0, r: RF.rs, c: 100e-9, tr: 0, tf: 0, dec: 100e-6, tstop: 0, steps: 0, ledA: 0 }, 1);
        const src = nl.elements.find(e => e.label === '~src')!; src.wave = t => amp * Math.sin(2 * Math.PI * f * t);
        const next = stepper(nl, 1 / f / PER, solveDC(nl)), out: number[][] = [];
        for (let k = 0; k < N * PER; k++) { const { sol } = next(); if (k >= (N - LAST) * PER) out.push(list.map(s => sol.v[s.node])); }
        return out;
      };
      const on = run(RF.v), off = run(0);
      list.forEach((s, i) => {
        let lo = Infinity, hi = -Infinity; on.forEach((row, k) => { const d = row[i] - off[k][i]; lo = Math.min(lo, d); hi = Math.max(hi, d); });
        const v = (hi - lo) / 2; if (v > RF.warn && v > (worst.get(s)?.v ?? 0)) worst.set(s, { v, f, at: pt.name });
      });
    }
  } catch { return skip('noSim'); }
  return [...worst].map(([s, w]) => rfCheck('ci', 'ciDisturb', s, w.v, [si(w.f, 'Hz'), w.at]));
}

// Longueur (mm) des fils de la plaque sur le réseau d'une broche, pattes comprises : c'est l'antenne. Pièce non posée : 100 mm.
function antennaMm(c: Circuit, s: Sense, sub: Sub): number {
  const nets = bbNets(c), net = nets.get(`${s.part.id}.${s.pin}`); if (!net) return 100;
  let mm = 2 * SUBS[sub].lead;
  for (const w of c.wires) {
    if (w.view !== 'breadboard' || w.points.length < 2) continue;
    const touches = [w.points[0], w.points[w.points.length - 1]].some(([x, y]) => { const h = holeAt(x, y), k = h && pinAtHole(c, h); return !!k && nets.get(k) === net; });
    if (touches) for (let i = 1; i < w.points.length; i++) mm += Math.hypot(w.points[i][0] - w.points[i - 1][0], w.points[i][1] - w.points[i - 1][1]) * 0.0254;
  }
  return mm;
}

// IEC 61000-4-3 : champ de 3 V/m. Chaque fil capte E × longueur (au plus λ/2π) ; un condensateur vers la masse, avec ses pattes, en absorbe une partie.
function radiatedRf(c: Circuit, nl: Netlist, sub: Sub): EmcCheck[] {
  const list = sensitive(c, nl);
  if (!list.length) return [{ cat: 'ri', status: 'skip', code: 'noSensitive', args: [] }];
  const board = structuredClone(c); syncBoard(board);
  const out: EmcCheck[] = [];
  for (const s of list) {
    const mm = antennaMm(board, s, sub);
    const caps = nl.elements.filter(e => e.kind === 'C' && ((e.a === s.node && !e.b) || (e.b === s.node && !e.a)));
    let v = 0, at = 0;
    for (const f of RF.ri) {
      const w = 2 * Math.PI * f; let gr = 1 / RF.rs, bi = 0; // admittance : antenne (150 Ω) et condensateurs en parallèle
      for (const k of caps) { const big = k.value >= 1e-6, r = (big ? 0.3 : 0.03) + 2 * SUBS[sub].rc, x = w * ((big ? 8e-9 : 1.5e-9) + SUBS[sub].lPerMm * 1e-9 * 2 * SUBS[sub].lead) - 1 / (w * k.value), d = r * r + x * x; gr += r / d; bi -= x / d; }
      const u = RF.v * Math.min(mm / 1000, 3e8 / f / (2 * Math.PI)) / RF.rs / Math.hypot(gr, bi);
      if (u > v) { v = u; at = f; }
    }
    if (v > RF.warn) out.push(rfCheck('ri', 'riPickup', s, v, [si(at, 'Hz'), mm.toFixed(0)]));
  }
  return out;
}
