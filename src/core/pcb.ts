// Circuit imprimé : empreintes à trous traversants, réseaux, chevelu, placement, routage auto (A*), DRC. Unités : mils, y vers le bas.
import type { Circuit, Part, Wire } from './circuit';
import { LIB, canonPin } from './library';

export const PAD_D = 60, DRILL = 32, CLEAR = 8, TRACK_W = 16, GRID = 25, VIA_D = 32, VIA_DRILL = 16, VIA_COST = 10;
export interface Via { id: number; x: number; y: number }
export const viasOf = (c: Circuit): Via[] => (c.vias as Via[] | undefined) ?? [];
export interface Board { w: number; h: number; plane?: 'F' | 'B' }
export const PLANE_EDGE = 20; // marge du plan de masse au bord de la carte (0,5 mm)
type Pt = [number, number];
export interface FP { pads: Record<string, Pt>; body: { kind: 'rect'; w: number; h: number } | { kind: 'circle'; r: number } }
export const FOOT: Record<string, FP> = {
  resistor: { pads: { '1': [-200, 0], '2': [200, 0] }, body: { kind: 'rect', w: 300, h: 80 } },
  capacitor: { pads: { '1': [-100, 0], '2': [100, 0] }, body: { kind: 'circle', r: 150 } },
  led: { pads: { A: [-50, 0], K: [50, 0] }, body: { kind: 'circle', r: 120 } },
  diode: { pads: { A: [-200, 0], K: [200, 0] }, body: { kind: 'rect', w: 300, h: 90 } },
  battery: { pads: { '+': [-100, 0], '-': [100, 0] }, body: { kind: 'rect', w: 340, h: 160 } },
};
export const hasFoot = (p: Part) => !!FOOT[p.type];
export const boardOf = (c: Circuit): Board => (c.board as Board | undefined) ?? { w: 2400, h: 1400 };
const rot = ([x, y]: Pt, r: number): Pt => { r = ((r % 360) + 360) % 360; for (let i = 0; i < r / 90; i++) [x, y] = [-y, x]; return [x, y]; };
export interface Pad { key: string; part: Part; pin: string; x: number; y: number }
export function pads(c: Circuit): Pad[] {
  const out: Pad[] = [];
  for (const p of c.parts) { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) continue; for (const [pin, o] of Object.entries(f.pads)) { const [dx, dy] = rot(v.flip ? [-o[0], o[1]] : o, v.rot ?? 0); out.push({ key: `${p.id}.${pin}`, part: p, pin, x: v.at[0] + dx, y: v.at[1] + dy }); } }
  return out;
}
export const tracks = (c: Circuit) => c.wires.filter(w => w.view === 'pcb' && w.points.length >= 2);
class U { p = new Map<string, string>(); f(a: string): string { if (!this.p.has(a)) this.p.set(a, a); let r = a; while (this.p.get(r) !== r) r = this.p.get(r)!; this.p.set(a, r); return r; } u(a: string, b: string) { this.p.set(this.f(a), this.f(b)); } }
// Réseau du schéma pour chaque broche (masses réunies).
export function schNet(c: Circuit): (key: string) => string {
  const u = new U(); const type = (id: number) => c.parts.find(p => p.id === id)?.type ?? '';
  const k = (id: number, pin: string) => `${id}.${canonPin(type(id), pin)}`;
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) u.u(k(w.from.part, w.from.pin), k(w.to.part, w.to.pin));
  const g = c.parts.filter(p => p.type === 'ground').map(p => `${p.id}.G`); for (let i = 1; i < g.length; i++) u.u(g[0], g[i]);
  return key => u.f(key);
}
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function segDist(p: Pt, a: Pt, b: Pt): number { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return dist(p, [a[0] + t * dx, a[1] + t * dy]); }
function segSeg(a: Pt, b: Pt, c: Pt, d: Pt): number {
  const ccw = (p: Pt, q: Pt, r: Pt) => (r[1] - p[1]) * (q[0] - p[0]) > (q[1] - p[1]) * (r[0] - p[0]);
  if (ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d)) return 0;
  return Math.min(segDist(a, c, d), segDist(b, c, d), segDist(c, a, b), segDist(d, a, b));
}
const layerOf = (w: Wire) => w.layer ?? 'F';

// Connectivité cuivre : composante de chaque broche et de chaque piste.
export function copper(c: Circuit, withPlane = true) {
  const u = new U(); const P = pads(c); const T = tracks(c); const V = viasOf(c);
  T.forEach(w => { for (let i = 0; i < w.points.length; i++) { u.f(`t${w.id}`); if (i) { /* même piste */ } } });
  for (const w of T) for (const q of w.points) { u.u(`t${w.id}`, `t${w.id}`); for (const pd of P) if (dist(q, [pd.x, pd.y]) <= PAD_D / 2) u.u(`t${w.id}`, pd.key); for (const v of V) if (dist(q, [v.x, v.y]) <= VIA_D / 2) u.u(`t${w.id}`, `v${v.id}`); }
  for (const v of V) { u.f(`v${v.id}`); for (const pd of P) if (dist([v.x, v.y], [pd.x, pd.y]) <= PAD_D / 2) u.u(`v${v.id}`, pd.key); }
  const gn = planeNet(c); if (withPlane && gn && boardOf(c).plane) { const net = schNet(c); for (const pd of P) if (net(pd.key) === gn) u.u('plane', pd.key); } // le plan relie toutes les broches de masse
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    if (layerOf(T[i]) !== layerOf(T[j])) continue; let hit = false;
    for (const q of T[i].points) for (let k = 1; k < T[j].points.length; k++) if (segDist(q, T[j].points[k - 1], T[j].points[k]) < 1.5) hit = true;
    for (const q of T[j].points) for (let k = 1; k < T[i].points.length; k++) if (segDist(q, T[i].points[k - 1], T[i].points[k]) < 1.5) hit = true;
    if (hit) u.u(`t${T[i].id}`, `t${T[j].id}`);
  }
  return { P, T, comp: (k: string) => u.f(k) };
}
// Réseau de masse (broche G des symboles « masse ») : celui du plan de masse.
export function planeNet(c: Circuit): string | null { const g = c.parts.find(p => p.type === 'ground'); return g ? schNet(c)(`${g.id}.G`) : null; }
// Broches de masse reliées au plan : la plus grande région de plan (remplissage 4-voisins sur grille de 10 mils), plus ce que le cuivre de masse y rattache (pistes, vias).
// Les autres sont des îlots : le plan ne les atteint pas.
export function planeGroups(c: Circuit): { main: Pad[]; isl: Pad[] } {
  const B = boardOf(c); const gn = planeNet(c); if (!B.plane || !gn) return { main: [], isl: [] };
  const { P, T, comp } = copper(c); const net = schNet(c); const gp = P.filter(p => net(p.key) === gn); if (gp.length < 2) return { main: gp, isl: [] };
  const pl = comp('plane'); const fp = P.filter(p => net(p.key) !== gn), fv = viasOf(c).filter(v => comp(`v${v.id}`) !== pl), ft = T.filter(w => layerOf(w) === B.plane && comp(`t${w.id}`) !== pl);
  const S = 10, nx = Math.floor(B.w / S) + 1, ny = Math.floor(B.h / S) + 1; const lab = new Int32Array(nx * ny).fill(-1); const free = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p: Pt = [i * S, j * S]; let ok = i * S >= PLANE_EDGE && j * S >= PLANE_EDGE && i * S <= B.w - PLANE_EDGE && j * S <= B.h - PLANE_EDGE;
    if (gp.some(q => dist(p, [q.x, q.y]) <= PAD_D / 2)) ok = true;
    else if (ok) ok = !fp.some(q => dist(p, [q.x, q.y]) < PAD_D / 2 + CLEAR) && !fv.some(q => dist(p, [q.x, q.y]) < VIA_D / 2 + CLEAR) && !ft.some(w => { for (let k = 1; k < w.points.length; k++) if (segDist(p, w.points[k - 1], w.points[k]) < (w.width ?? TRACK_W) / 2 + CLEAR) return true; return false; });
    free[j * nx + i] = ok ? 1 : 0; }
  let nl = 0; for (let s0 = 0; s0 < nx * ny; s0++) { if (!free[s0] || lab[s0] >= 0) continue; const st = [s0]; lab[s0] = nl;
    while (st.length) { const k = st.pop()!; const x = k % nx, y = Math.floor(k / nx); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const n = Y * nx + X; if (free[n] && lab[n] < 0) { lab[n] = nl; st.push(n); } } } nl++; }
  const u = new U(); const np = copper(c, false).comp; for (const q of gp) { u.f(`r${lab[Math.round(q.y / S) * nx + Math.round(q.x / S)]}`); }
  for (const q of gp) { u.u(`p${q.key}`, `r${lab[Math.round(q.y / S) * nx + Math.round(q.x / S)]}`); for (const o of gp) if (np(o.key) === np(q.key)) u.u(`p${o.key}`, `p${q.key}`); }
  const cnt = new Map<string, number>(); for (const q of gp) cnt.set(u.f(`p${q.key}`), (cnt.get(u.f(`p${q.key}`)) ?? 0) + 1);
  const best = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return { main: gp.filter(q => u.f(`p${q.key}`) === best), isl: gp.filter(q => u.f(`p${q.key}`) !== best) };
}
export const planeIslands = (c: Circuit): Pad[] => planeGroups(c).isl;
// Liaisons de masse à ajouter : chaque îlot vers la broche la plus proche du plan.
export function planeEdges(c: Circuit): { a: Pad; b: Pad }[] {
  const { main, isl } = planeGroups(c); if (!main.length) return [];
  return isl.map(a => ({ a, b: main.reduce((m, q) => dist([a.x, a.y], [q.x, q.y]) < dist([a.x, a.y], [m.x, m.y]) ? q : m) }));
}
// Liaisons restant à router (arbre couvrant minimal entre composantes de chaque réseau).
export function ratsnest(c: Circuit): { a: Pad; b: Pad }[] {
  const { P, comp } = copper(c); const net = schNet(c); const byNet = new Map<string, Pad[]>();
  for (const p of P) { const n = net(p.key); byNet.set(n, [...(byNet.get(n) ?? []), p]); }
  const out: { a: Pad; b: Pad }[] = [];
  for (const l of byNet.values()) {
    const comps = new Map<string, Pad[]>(); for (const p of l) comps.set(comp(p.key), [...(comps.get(comp(p.key)) ?? []), p]);
    const cs = [...comps.values()]; if (cs.length < 2) continue; const inT = [cs[0]]; const rest = cs.slice(1);
    while (rest.length) { let best: { a: Pad; b: Pad; d: number; i: number } | null = null;
      for (const A of inT) for (const B of rest) for (const a of A) for (const b of B) { const d = dist([a.x, a.y], [b.x, b.y]); if (!best || d < best.d) best = { a, b, d, i: rest.indexOf(B) }; }
      out.push({ a: best!.a, b: best!.b }); inT.push(rest.splice(best!.i, 1)[0]); }
  }
  return out;
}
export function drc(c: Circuit): string[] {
  const out: string[] = []; const B = boardOf(c); const { P, T, comp } = copper(c); const net = schNet(c);
  for (const p of c.parts) if (hasFoot(p) && !p.views.pcb) out.push(`${p.label} : non placée sur la carte.`);
  const nOf = (k: string) => { const r = comp(k); const ns = new Set(P.filter(p => comp(p.key) === r).map(p => net(p.key))); return { r, ns }; };
  const R = PAD_D / 2;
  for (const p of P) if (p.x - R < 0 || p.y - R < 0 || p.x + R > B.w || p.y + R > B.h) out.push(`${p.part.label}.${p.pin} : hors de la carte.`);
  for (const w of T) for (const q of w.points) if (q[0] < 0 || q[1] < 0 || q[0] > B.w || q[1] > B.h) { out.push(`Piste ${w.id} : hors de la carte.`); break; }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (P[i].part !== P[j].part && net(P[i].key) !== net(P[j].key) && dist([P[i].x, P[i].y], [P[j].x, P[j].y]) < PAD_D + CLEAR) out.push(`${P[i].part.label}.${P[i].pin} trop près de ${P[j].part.label}.${P[j].pin}.`);
  for (const w of T) { const { ns } = nOf(`t${w.id}`); if (ns.size > 1) out.push(`Court-circuit : la piste ${w.id} relie des réseaux différents.`); }
  for (let i = 0; i < T.length; i++) {
    const wi = T[i].width ?? TRACK_W, ci = nOf(`t${T[i].id}`);
    for (const p of P) { if (comp(p.key) === ci.r || (ci.ns.size === 1 && ci.ns.has(net(p.key)))) continue; let d = Infinity; for (let k = 1; k < T[i].points.length; k++) d = Math.min(d, segDist([p.x, p.y], T[i].points[k - 1], T[i].points[k])); if (d < R + wi / 2 + CLEAR) out.push(`Piste ${T[i].id} trop près de ${p.part.label}.${p.pin}.`); }
    for (let j = i + 1; j < T.length; j++) { if (layerOf(T[i]) !== layerOf(T[j])) continue; const cj = nOf(`t${T[j].id}`); if (ci.r === cj.r) continue; if (ci.ns.size === 1 && cj.ns.size === 1 && [...ci.ns][0] === [...cj.ns][0]) continue;
      let d = Infinity; for (let a = 1; a < T[i].points.length; a++) for (let b = 1; b < T[j].points.length; b++) d = Math.min(d, segSeg(T[i].points[a - 1], T[i].points[a], T[j].points[b - 1], T[j].points[b]));
      if (d < wi / 2 + (T[j].width ?? TRACK_W) / 2 + CLEAR) out.push(`Pistes ${T[i].id} et ${T[j].id} trop proches.`); }
  }
  const V = viasOf(c);
  for (const v of V) {
    if (v.x - VIA_D / 2 < 0 || v.y - VIA_D / 2 < 0 || v.x + VIA_D / 2 > B.w || v.y + VIA_D / 2 > B.h) out.push(`Via ${v.id} : hors de la carte.`);
    const cv = nOf(`v${v.id}`); const same = (o: { r: string; ns: Set<string> }) => o.r === cv.r || (cv.ns.size === 1 && o.ns.size === 1 && [...cv.ns][0] === [...o.ns][0]);
    if (cv.ns.size > 1) out.push(`Court-circuit : le via ${v.id} relie des réseaux différents.`);
    for (const p of P) if (!same(nOf(p.key)) && dist([v.x, v.y], [p.x, p.y]) < VIA_D / 2 + PAD_D / 2 + CLEAR) out.push(`Via ${v.id} trop près de ${p.part.label}.${p.pin}.`);
    for (const w of T) { if (same(nOf(`t${w.id}`))) continue; let d = Infinity; for (let k = 1; k < w.points.length; k++) d = Math.min(d, segDist([v.x, v.y], w.points[k - 1], w.points[k])); if (d < VIA_D / 2 + (w.width ?? TRACK_W) / 2 + CLEAR) out.push(`Via ${v.id} trop près de la piste ${w.id}.`); }
    for (const o of V) if (o.id > v.id && !same(nOf(`v${o.id}`)) && dist([v.x, v.y], [o.x, o.y]) < VIA_D + CLEAR) out.push(`Vias ${v.id} et ${o.id} trop proches.`);
  }
  for (const p of planeIslands(c)) out.push(`Masse : ${p.part.label}.${p.pin} isolée du plan de masse.`);
  const n = ratsnest(c).length; if (n) out.push(`${n} liaison(s) non routée(s).`);
  return [...new Set(out)];
}

export function autoPlace(c: Circuit): Circuit {
  const todo = c.parts.filter(p => hasFoot(p) && !p.views.pcb); if (!todo.length) return c;
  let x = 400, y = 300;
  const pos = new Map<number, Pt>(); const boardW = 1500;
  for (const p of todo) { const f = FOOT[p.type]; const w = Math.max(...Object.values(f.pads).map(o => Math.abs(o[0]))) * 2 + 300; if (x + w / 2 > boardW - 200) { x = 400; y += 400; } x += w / 2; pos.set(p.id, [Math.round(x / 100) * 100, y]); x += w / 2 + 100; }
  return { ...c, parts: c.parts.map(p => pos.has(p.id) ? { ...p, views: { ...p.views, pcb: { at: pos.get(p.id)!, rot: 0 } } } : p) };
}
export function fitBoard(c: Circuit): Circuit {
  const P = pads(c); if (!P.length) return c; const m = 250; const xs = P.map(p => p.x), ys = P.map(p => p.y);
  const snap = (v: number) => Math.ceil(v / 100) * 100; return { ...c, board: { ...boardOf(c), w: Math.max(1000, snap(Math.max(...xs) + m)), h: Math.max(800, snap(Math.max(...ys) + m)) } };
}

// Routage automatique : A* sur grille de 25 mils, 2 couches, changement de couche par via (coût VIA_COST).
export function autoRoute(c0: Circuit): { circuit: Circuit; routed: number; failed: number; vias: number } {
  let c = c0, routed = 0, failed = 0, nvias = 0; const B = boardOf(c); const nx = Math.floor(B.w / GRID), ny = Math.floor(B.h / GRID); const tried = new Set<string>();
  const LY = ['F', 'B'] as const; const K = (l: number, x: number, y: number) => (l * 1000 + y) * 1000 + x;
  for (let guard = 0; guard < 200; guard++) {
    const fresh = (l: { a: Pad; b: Pad }[]) => l.filter(e => !tried.has(e.a.key + e.b.key)); let edges = fresh(ratsnest(c)); if (!edges.length) edges = fresh(planeEdges(c)); edges = edges.sort((p, q) => dist([p.a.x, p.a.y], [p.b.x, p.b.y]) - dist([q.a.x, q.a.y], [q.b.x, q.b.y])); if (!edges.length) break;
    const e = edges[0]; tried.add(e.a.key + e.b.key); const net = schNet(c); const myNet = net(e.a.key); const P = pads(c); const { comp } = copper(c);
    const mine = (k: string) => P.some(p => comp(p.key) === comp(k) && net(p.key) === myNet);
    const fPads = P.filter(p => net(p.key) !== myNet), fT = tracks(c).filter(w => !mine(`t${w.id}`)), fV = viasOf(c).filter(v => !mine(`v${v.id}`));
    const memo = new Map<number, boolean>(); const bound = (x: number, y: number) => x < 1 || y < 1 || x > nx - 1 || y > ny - 1;
    const trackBlocked = (l: number, x: number, y: number) => { const k = K(l, x, y); let v = memo.get(k); if (v === undefined) { const p: Pt = [x * GRID, y * GRID];
      v = bound(x, y) || fPads.some(q => dist(p, [q.x, q.y]) < PAD_D / 2 + CLEAR + TRACK_W / 2 + 2) || fV.some(q => dist(p, [q.x, q.y]) < VIA_D / 2 + CLEAR + TRACK_W / 2 + 2)
        || fT.some(w => { if (layerOf(w) !== LY[l]) return false; for (let i = 1; i < w.points.length; i++) if (segDist(p, w.points[i - 1], w.points[i]) < (w.width ?? TRACK_W) / 2 + CLEAR + TRACK_W / 2 + 2) return true; return false; }); memo.set(k, v); } return v; };
    const viaMemo = new Map<number, boolean>();
    const viaBlocked = (x: number, y: number) => { const k = y * 1000 + x; let v = viaMemo.get(k); if (v === undefined) { const p: Pt = [x * GRID, y * GRID];
      v = bound(x, y) || P.some(q => dist(p, [q.x, q.y]) < PAD_D / 2 + VIA_D / 2 + (net(q.key) === myNet ? 4 : CLEAR)) || fV.some(q => dist(p, [q.x, q.y]) < VIA_D + CLEAR + 2)
        || fT.some(w => { for (let i = 1; i < w.points.length; i++) if (segDist(p, w.points[i - 1], w.points[i]) < (w.width ?? TRACK_W) / 2 + CLEAR + VIA_D / 2 + 2) return true; return false; }); viaMemo.set(k, v); } return v; };
    const s: Pt = [Math.round(e.a.x / GRID), Math.round(e.a.y / GRID)], g: Pt = [Math.round(e.b.x / GRID), Math.round(e.b.y / GRID)];
    const best = new Map<number, number>(); const prev = new Map<number, number>(); const open: [number, number, number][] = [];
    for (const l of [0, 1]) { best.set(K(l, ...s), 0); open.push([0, 0, K(l, ...s)]); }
    let goal = -1;
    while (open.length) { open.sort((p, q) => p[0] - q[0]); const [, gc, k] = open.shift()!; if (gc > (best.get(k) ?? Infinity)) continue; const x = k % 1000, y = Math.floor(k / 1000) % 1000, l = Math.floor(k / 1e6);
      if (x === g[0] && y === g[1]) { goal = k; break; }
      const push = (nk: number, cost: number, X: number, Y: number) => { const ng = gc + cost; if (ng < (best.get(nk) ?? Infinity)) { best.set(nk, ng); prev.set(nk, k); open.push([ng + Math.abs(X - g[0]) + Math.abs(Y - g[1]), ng, nk]); } };
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!(X === g[0] && Y === g[1]) && trackBlocked(l, X, Y)) continue; push(K(l, X, Y), 1 + l * 0.05 + (B.plane === LY[l] ? 0.3 : 0), X, Y); }
      if (!(x === s[0] && y === s[1]) && !(x === g[0] && y === g[1]) && !viaBlocked(x, y) && !trackBlocked(1 - l, x, y)) push(K(1 - l, x, y), VIA_COST, x, y);
    }
    if (goal < 0) { failed++; continue; }
    const seq: number[] = []; for (let k = goal; ; k = prev.get(k)!) { seq.push(k); if (!prev.has(k)) break; } seq.reverse();
    const runs: { l: number; pts: Pt[] }[] = []; const newVias: Pt[] = []; let cur: { l: number; pts: Pt[] } | null = null;
    for (const k of seq) { const x = k % 1000, y = Math.floor(k / 1000) % 1000, l = Math.floor(k / 1e6); const p: Pt = [x * GRID, y * GRID];
      if (!cur) cur = { l, pts: [p] }; else if (cur.l !== l) { newVias.push(p); runs.push(cur); cur = { l, pts: [p] }; } else cur.pts.push(p); }
    if (cur) runs.push(cur);
    const simp = (pts: Pt[]) => pts.filter((q, i) => i === 0 || i === pts.length - 1 || ((q[0] - pts[i - 1][0]) * (pts[i + 1][1] - q[1]) - (q[1] - pts[i - 1][1]) * (pts[i + 1][0] - q[0])) !== 0);
    let id = c.nextId; const wires = [...c.wires]; for (const r of runs) if (r.pts.length >= 2) wires.push({ id: id++, view: 'pcb', points: simp(r.pts), layer: LY[r.l], width: TRACK_W });
    const vias = [...viasOf(c), ...newVias.map(p => ({ id: id++, x: p[0], y: p[1] }))]; nvias += newVias.length;
    c = { ...c, nextId: id, wires, vias }; routed++;
  }
  return { circuit: c, routed, failed, vias: nvias };
}
