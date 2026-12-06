// Circuit imprimé : empreintes à trous traversants, réseaux, chevelu, placement, routage auto (A*), DRC. Unités : mils, y vers le bas.
import type { Circuit, Part, Wire } from './circuit';
import { LIB, canonPin } from './library';

export const PAD_D = 60, DRILL = 32, CLEAR = 8, TRACK_W = 16, GRID = 25;
export interface Board { w: number; h: number }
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
  for (const p of c.parts) { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) continue; for (const [pin, o] of Object.entries(f.pads)) { const [dx, dy] = rot(o, v.rot ?? 0); out.push({ key: `${p.id}.${pin}`, part: p, pin, x: v.at[0] + dx, y: v.at[1] + dy }); } }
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
export function copper(c: Circuit) {
  const u = new U(); const P = pads(c); const T = tracks(c);
  T.forEach(w => { for (let i = 0; i < w.points.length; i++) { u.f(`t${w.id}`); if (i) { /* même piste */ } } });
  for (const w of T) for (const q of w.points) { u.u(`t${w.id}`, `t${w.id}`); for (const pd of P) if (dist(q, [pd.x, pd.y]) <= PAD_D / 2) u.u(`t${w.id}`, pd.key); }
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    if (layerOf(T[i]) !== layerOf(T[j])) continue; let hit = false;
    for (const q of T[i].points) for (let k = 1; k < T[j].points.length; k++) if (segDist(q, T[j].points[k - 1], T[j].points[k]) < 1.5) hit = true;
    for (const q of T[j].points) for (let k = 1; k < T[i].points.length; k++) if (segDist(q, T[i].points[k - 1], T[i].points[k]) < 1.5) hit = true;
    if (hit) u.u(`t${T[i].id}`, `t${T[j].id}`);
  }
  return { P, T, comp: (k: string) => u.f(k) };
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
  const snap = (v: number) => Math.ceil(v / 100) * 100; return { ...c, board: { w: Math.max(1000, snap(Math.max(...xs) + m)), h: Math.max(800, snap(Math.max(...ys) + m)) } };
}

// Routage automatique : A* sur grille de 25 mils, couche F puis B (sans vias : un lien reste sur une couche).
export function autoRoute(c0: Circuit): { circuit: Circuit; routed: number; failed: number } {
  let c = c0, routed = 0, failed = 0; const B = boardOf(c); const nx = Math.floor(B.w / GRID), ny = Math.floor(B.h / GRID);
  const tried = new Set<string>();
  for (let guard = 0; guard < 200; guard++) {
    const edges = ratsnest(c).filter(e => !tried.has(e.a.key + e.b.key)).sort((p, q) => dist([p.a.x, p.a.y], [p.b.x, p.b.y]) - dist([q.a.x, q.a.y], [q.b.x, q.b.y])); if (!edges.length) break;
    const e = edges[0]; tried.add(e.a.key + e.b.key); const net = schNet(c); const myNet = net(e.a.key); const P = pads(c);
    const foreignPads = P.filter(p => net(p.key) !== myNet); const T = tracks(c); const { comp } = copper(c);
    const foreignT = (L: 'F' | 'B') => T.filter(w => layerOf(w) === L && !P.some(p => comp(p.key) === comp(`t${w.id}`) && net(p.key) === myNet));
    let path: Pt[] | null = null, layer: 'F' | 'B' = 'F';
    for (const L of ['F', 'B'] as const) {
      const ft = foreignT(L); const blockedCache = new Map<number, boolean>();
      const blocked = (ix: number, iy: number) => { const k = iy * 100000 + ix; let v = blockedCache.get(k); if (v === undefined) { const p: Pt = [ix * GRID, iy * GRID];
        v = ix < 1 || iy < 1 || ix > nx - 1 || iy > ny - 1 || foreignPads.some(q => dist(p, [q.x, q.y]) < PAD_D / 2 + CLEAR + TRACK_W / 2 - 0.01) || ft.some(w => { for (let i = 1; i < w.points.length; i++) if (segDist(p, w.points[i - 1], w.points[i]) < (w.width ?? TRACK_W) / 2 + CLEAR + TRACK_W / 2 - 0.01) return true; return false; }); blockedCache.set(k, v); } return v; };
      const s: Pt = [Math.round(e.a.x / GRID), Math.round(e.a.y / GRID)], g: Pt = [Math.round(e.b.x / GRID), Math.round(e.b.y / GRID)];
      const key = (ix: number, iy: number) => iy * 100000 + ix; const best = new Map<number, number>([[key(...s), 0]]); const prev = new Map<number, number>(); const open: [number, number, number, number][] = [[0, 0, ...s]];
      let found = false;
      while (open.length) { open.sort((a, b) => a[0] - b[0]); const [, gc, x, y] = open.shift()!; if (x === g[0] && y === g[1]) { found = true; break; } if (gc > (best.get(key(x, y)) ?? Infinity)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!(X === g[0] && Y === g[1]) && blocked(X, Y)) continue; const pd = prev.get(key(x, y));
          const ng = gc + 1 + (pd !== undefined && Math.sign(x - (pd % 100000)) !== dx && Math.sign(y - Math.floor(pd / 100000)) !== dy ? 0.3 : 0); if (ng < (best.get(key(X, Y)) ?? Infinity)) { best.set(key(X, Y), ng); prev.set(key(X, Y), key(x, y)); open.push([ng + Math.abs(X - g[0]) + Math.abs(Y - g[1]), ng, X, Y]); } } }
      if (found) { const pts: Pt[] = []; let k = key(...g); for (;;) { pts.push([(k % 100000) * GRID, Math.floor(k / 100000) * GRID]); if (k === key(...s)) break; k = prev.get(k)!; } pts.reverse();
        path = pts.filter((q, i) => i === 0 || i === pts.length - 1 || ((q[0] - pts[i - 1][0]) * (pts[i + 1][1] - q[1]) - (q[1] - pts[i - 1][1]) * (pts[i + 1][0] - q[0])) !== 0); layer = L; break; }
    }
    if (path) { c = { ...c, nextId: c.nextId + 1, wires: [...c.wires, { id: c.nextId, view: 'pcb', points: path, layer, width: TRACK_W }] }; routed++; } else failed++;
  }
  return { circuit: c, routed, failed };
}
