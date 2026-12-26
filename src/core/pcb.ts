// Circuit imprimé : empreintes à trous traversants, réseaux, chevelu, placement, routage auto (A*), DRC. Unités : mils, y vers le bas.
import type { Circuit, Part, Wire } from './circuit';
import { LIB, canonPin, npnOf, parseValue } from './library';
import { SENSORS } from './sensors';

export const PAD_D = 60, DRILL = 32, CLEAR = 8, TRACK_W = 16, GRID = 25, VIA_D = 32, VIA_DRILL = 16, VIA_COST = 10;
export interface Via { id: number; x: number; y: number; gnd?: boolean; stitch?: boolean; gen?: 'pcb' /* posé par le routeur */ } // gnd : via de masse, relié au plan ; stitch : posé par la couture auto
export const viasOf = (c: Circuit): Via[] => (c.vias as Via[] | undefined) ?? [];
export interface Board { w: number; h: number; plane?: 'F' | 'B' | 'FB'; custom?: boolean /* dimensions fixées par l'utilisateur */; holes?: boolean /* 4 trous de fixation M3 aux coins */ }
// Trous de fixation M3 : perçage 3,2 mm, centre à 3,2 mm des bords. Réservent le cuivre autour (pastilles, pistes, vias).
export const HOLE_D = 126, HOLE_OFF = 125;
export const mountHoles = (B: Board): { x: number; y: number; d: number }[] => B.holes ? [[HOLE_OFF, HOLE_OFF], [B.w - HOLE_OFF, HOLE_OFF], [HOLE_OFF, B.h - HOLE_OFF], [B.w - HOLE_OFF, B.h - HOLE_OFF]].map(([x, y]) => ({ x, y, d: HOLE_D })) : [];
export const planeFaces = (B: Board) => [...(B.plane ?? '')] as ('F' | 'B')[];
export const PLANE_EDGE = 20; // marge du plan de masse au bord de la carte (0,5 mm)
// Frein thermique : une pastille de masse n'est reliée au plan que par 4 rayons (soudure à la main possible). Les vias restent pleins.
export const THERMAL_GAP = 10, THERMAL_W = 20; // fente 0,25 mm, rayon 0,5 mm
const THERMAL_COST = 6; // surcoût du routeur par pas près d'une pastille de masse
type Pt = [number, number];
export interface FP { pads: Record<string, Pt>; d?: number; /* diamètre des pastilles, PAD_D par défaut */ drill?: number; mark?: Pt[]; /* repère de la broche 1 */ h?: number; /* hauteur en mm */ pol?: 'plus' | 'band'; /* broche 1 = + ou anode */ body: { kind: 'rect'; w: number; h: number } | { kind: 'circle'; r: number } }
export const FOOT: Record<string, FP> = {
  resistor: { pads: { '1': [-200, 0], '2': [200, 0] }, body: { kind: 'rect', w: 300, h: 80 } },
  capacitor: { pads: { '1': [-100, 0], '2': [100, 0] }, body: { kind: 'circle', r: 150 } },
  led: { pads: { A: [-50, 0], K: [50, 0] }, body: { kind: 'circle', r: 120 } },
  diode: { pads: { A: [-200, 0], K: [200, 0] }, body: { kind: 'rect', w: 300, h: 90 } },
  battery: { pads: { '+': [-100, 0], '-': [100, 0] }, body: { kind: 'rect', w: 340, h: 160 } },
  // poussoir 6 × 6 mm : 4 broches à 6,5 × 4,5 mm, reliées deux à deux dans le boîtier (« 1b » est la jumelle de « 1 ») ; chaque paire est aussi routée
  button: { pads: { '1': [-128, -89], '2': [-128, 89], '1b': [128, -89], '2b': [128, 89] }, drill: 43, body: { kind: 'rect', w: 180, h: 240 } },
  // barrette 2,54 mm : perçage 1 mm (une broche carrée de 0,64 mm ne passe pas dans 0,8 mm)
  connector4: { pads: { '1': [-150, 0], '2': [-50, 0], '3': [50, 0], '4': [150, 0] }, drill: 40, body: { kind: 'rect', w: 400, h: 100 }, mark: [[-100, -50], [-100, 50]] },
  // moteur : deux bornes au pas de 5,08 mm pour ses fils (le moteur reste hors carte)
  motor: { pads: { '1': [-100, 0], '2': [100, 0] }, drill: 40, body: { kind: 'rect', w: 340, h: 160 } },
  // potentiomètre ajustable en ligne (type 3296) : 3 broches au pas de 2,54 mm, curseur au milieu
  potentiometer: { pads: { '1': [-100, 0], '2': [0, 0], '3': [100, 0] }, body: { kind: 'rect', w: 380, h: 200 } },
  // buzzer piézo de 12 mm, broches à 7,62 mm
  buzzer: { pads: { '+': [-150, 0], '-': [150, 0] }, drill: 40, body: { kind: 'rect', w: 480, h: 480 } },
  // barrette 3 broches pour la prise du servomoteur : masse, +5 V, signal
  servo: { pads: { GND: [-100, 0], VCC: [0, 0], SIG: [100, 0] }, drill: 40, body: { kind: 'rect', w: 300, h: 100 }, mark: [[-50, -50], [-50, 50]] },
  // relais SRD à 1 inverseur (cotes de l'empreinte KiCad) : pastilles 1 à 5 = COM, bobine, NO, NC, bobine
  relay: { pads: { COM: [-335, 0], A1: [-258, 238], NO: [222, 238], NC: [224, -236], A2: [-258, -234] }, d: 100, drill: 51, body: { kind: 'rect', w: 800, h: 606 } },
  // DIP-8 : pas 2,54 mm, rangées à 7,62 mm ; broche 1 en bas à gauche, encoche à gauche
  dip8: { pads: { '1': [-150, 150], '2': [-50, 150], '3': [50, 150], '4': [150, 150], '5': [150, -150], '6': [50, -150], '7': [-50, -150], '8': [-150, -150] }, body: { kind: 'rect', w: 400, h: 220 }, mark: [[-200, -35], [-170, -25], [-160, 0], [-170, 25], [-200, 35]] },
};
// modules : barrette femelle au pas de 2,54 mm, le module s'y enfiche
for (const [type, s] of Object.entries(SENSORS)) { const n = s.pins.length; FOOT[type] = { pads: Object.fromEntries(s.pins.map((pin, i) => [pin, [i * 100 - (n - 1) * 50, 0] as Pt])), drill: 40, body: { kind: 'rect', w: n * 100, h: 100 }, mark: [[-n * 50, -50], [-n * 50, 50]] }; }
// TO-92 aux pattes écartées à 2,54 mm, face plate vers le bas (repère). L'ordre des pastilles 1 à 3 dépend du modèle.
const to92 = (order: string): FP => ({ pads: Object.fromEntries([...order].map((pin, i) => [pin, [(i - 1) * 100, 0] as Pt])), body: { kind: 'rect', w: 300, h: 180 }, mark: [[-150, 60], [150, 60]] });
FOOT.npn = to92('CBE');
// bobine radiale du catalogue (tambour d'environ 8 mm, pattes à 5,08 mm) : enregistrée pour chaque référence par catalog.register
export const INDUCTOR: FP = { pads: { '1': [-100, 0], '2': [100, 0] }, drill: 40, body: { kind: 'circle', r: 160 } };
export const footOf = (p: Part): FP | undefined => p.type === 'npn' ? to92(npnOf(p).order) : FOOT[p.type];
export const hasFoot = (p: Part) => !!FOOT[p.type];
export const boardOf = (c: Circuit): Board => (c.board as Board | undefined) ?? { w: 2400, h: 1400 };
const rot = ([x, y]: Pt, r: number): Pt => { r = ((r % 360) + 360) % 360; for (let i = 0; i < r / 90; i++) [x, y] = [-y, x]; return [x, y]; };
export interface Pad { key: string; part: Part; pin: string; x: number; y: number; d: number; drill: number }
export function pads(c: Circuit): Pad[] {
  const out: Pad[] = [];
  for (const p of c.parts) { const v = p.views.pcb, f = footOf(p); if (!v || !f) continue; for (const [pin, o] of Object.entries(f.pads)) { const [dx, dy] = rot(v.flip ? [-o[0], o[1]] : o, v.rot ?? 0); out.push({ key: `${p.id}.${pin}`, part: p, pin: pin.replace(/b$/, ''), x: v.at[0] + dx, y: v.at[1] + dy, d: f.d ?? PAD_D, drill: f.drill ?? DRILL }); } }
  return out;
}
// Marques de polarité en sérigraphie (traits en repère de l'empreinte, avant retournement et rotation) :
// bande côté cathode de la diode ; « + » côté anode de la LED, côté + de la pile et des condensateurs d'au moins 1 µF.
// Un condensateur n'a pas de sens dans le schéma : le + n'est marqué que si exactement une de ses broches est à la masse.
export function polarity(c: Circuit, p: Part): Pt[][] {
  const plus = (x: number, y: number): Pt[][] => [[[x - 15, y], [x + 15, y]], [[x, y - 15], [x, y + 15]]];
  const f = FOOT[p.type]; // pièces du catalogue : « + » à la broche 1, ou bande côté cathode (broche 2)
  if (f?.pol === 'plus') return plus(f.pads['1'][0], -(f.body.kind === 'rect' ? f.body.h / 2 : f.body.r) + 30);
  if (f?.pol === 'band' && f.body.kind === 'rect') { const x = f.body.w / 2 - 40, y = f.body.h / 2; return [[[x, -y], [x, y]], [[x + 15, -y], [x + 15, y]]]; }
  if (f?.pol === 'band') return plus(f.pads['1'][0], -(f.body as { r: number }).r + 30);
  if (p.type === 'diode') return [[[105, -45], [105, 45]], [[120, -45], [120, 45]]];
  if (p.type === 'led') return plus(-50, -70);
  if (p.type === 'battery') return plus(-100, -58);
  if (p.type === 'buzzer') return plus(-150, -80);
  if (p.type !== 'capacitor' || parseValue(p.props.capacitance || LIB.capacitor.def) < 0.99e-6) return [];
  const gn = planeNet(c); if (!gn) return [];
  const net = schNet(c), [a, b] = ['1', '2'].map(pin => net(`${p.id}.${pin}`) === gn);
  return a === b ? [] : plus(a ? 100 : -100, -60);
}
export const tracks = (c: Circuit) => c.wires.filter(w => w.view === 'pcb' && w.points.length >= 2);
class U { p = new Map<string, string>(); f(a: string): string { if (!this.p.has(a)) this.p.set(a, a); let r = a; while (this.p.get(r) !== r) r = this.p.get(r)!; this.p.set(a, r); return r; } u(a: string, b: string) { this.p.set(this.f(a), this.f(b)); } }
// Réseau du schéma pour chaque broche (masses réunies).
export function schNet(c: Circuit): (key: string) => string {
  const u = new U(); const type = (id: number) => c.parts.find(p => p.id === id)?.type ?? '';
  const k = (id: number, pin: string) => `${id}.${canonPin(type(id), pin)}`;
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) u.u(k(w.from.part, w.from.pin), k(w.to.part, w.to.pin));
  for (const p of c.parts) if (p.type === 'button') for (const pin of ['1', '2']) u.u(`${p.id}.${pin}`, `${p.id}.${pin}b`);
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
  for (const w of T) for (const q of w.points) { u.u(`t${w.id}`, `t${w.id}`); for (const pd of P) if (dist(q, [pd.x, pd.y]) <= pd.d / 2) u.u(`t${w.id}`, pd.key); for (const v of V) if (dist(q, [v.x, v.y]) <= VIA_D / 2) u.u(`t${w.id}`, `v${v.id}`); }
  for (const v of V) { u.f(`v${v.id}`); for (const pd of P) if (dist([v.x, v.y], [pd.x, pd.y]) <= pd.d / 2) u.u(`v${v.id}`, pd.key); }
  const gn = planeNet(c); if (withPlane && gn && boardOf(c).plane) { const net = schNet(c); for (const pd of P) if (net(pd.key) === gn) u.u('plane', pd.key); for (const v of V) if (v.gnd) u.u('plane', `v${v.id}`); } // le plan relie toutes les broches et tous les vias de masse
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
// Broches de masse reliées au plan : le plus grand ensemble de régions (remplissage 4-voisins sur grille de 10 mils, une grille par face),
// réunies par les pastilles traversantes, les vias et les pistes de masse. Les autres broches sont des îlots ; les régions sans aucun cuivre de masse sont « mortes » (flottantes).
export interface Run { face: 'F' | 'B'; x0: number; x1: number; y: number }
export function planeGroups(c: Circuit): { main: Pad[]; isl: Pad[]; islVias: Via[]; dead: Run[]; starved: { pad: Pad; face: 'F' | 'B' }[] } {
  const B = boardOf(c); const gn = planeNet(c); const none = { main: [], isl: [], islVias: [], dead: [], starved: [] }; if (!B.plane || !gn) return none;
  const { P, T, comp } = copper(c); const net = schNet(c); const gp = P.filter(p => net(p.key) === gn); if (!gp.length) return none;
  const pl = comp('plane'); const V = viasOf(c); const fp = P.filter(p => net(p.key) !== gn), gv = V.filter(v => comp(`v${v.id}`) === pl), fv = V.filter(v => comp(`v${v.id}`) !== pl), gt = T.filter(w => comp(`t${w.id}`) === pl);
  const u = new U(); const np = copper(c, false).comp; const nodes = [...gp.map(q => q.key), ...gv.map(v => `v${v.id}`), ...gt.map(w => `t${w.id}`)];
  const first = new Map<string, string>(); for (const k of nodes) { const r = np(k), o = first.get(r); if (o) u.u(k, o); else first.set(r, k); }
  const S = 10, nx = Math.floor(B.w / S) + 1, ny = Math.floor(B.h / S) + 1; const grids: { face: 'F' | 'B'; lab: Int32Array }[] = [];
  for (const face of planeFaces(B)) {
    const lab = new Int32Array(nx * ny).fill(-1); const free = new Uint8Array(nx * ny); const ft = T.filter(w => layerOf(w) === face && comp(`t${w.id}`) !== pl);
    // marge au bord, puis obstacles des autres réseaux, puis cuivre de masse : on ne teste que les cellules autour de chaque objet
    for (let j = Math.ceil(PLANE_EDGE / S); j * S <= B.h - PLANE_EDGE; j++) for (let i = Math.ceil(PLANE_EDGE / S); i * S <= B.w - PLANE_EDGE; i++) free[j * nx + i] = 1;
    const stamp = (a: Pt, b: Pt, r: number, v: 0 | 1) => { for (let j = Math.max(0, Math.ceil((Math.min(a[1], b[1]) - r) / S)); j < ny && j * S <= Math.max(a[1], b[1]) + r; j++) for (let i = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - r) / S)); i < nx && i * S <= Math.max(a[0], b[0]) + r; i++) { const d = segDist([i * S, j * S], a, b); if (v ? d <= r : d < r) free[j * nx + i] = v; } };
    for (const q of fp) stamp([q.x, q.y], [q.x, q.y], q.d / 2 + CLEAR, 0); for (const q of fv) stamp([q.x, q.y], [q.x, q.y], VIA_D / 2 + CLEAR, 0);
    for (const w of ft) for (let k = 1; k < w.points.length; k++) stamp(w.points[k - 1], w.points[k], (w.width ?? TRACK_W) / 2 + CLEAR, 0);
    // fente annulaire des freins thermiques, sauf sur les rayons
    for (const q of gp) { const R = q.d / 2, O = R + THERMAL_GAP; for (let j = Math.max(0, Math.ceil((q.y - O) / S)); j < ny && j * S <= q.y + O; j++) for (let i = Math.max(0, Math.ceil((q.x - O) / S)); i < nx && i * S <= q.x + O; i++) { const dx = Math.abs(i * S - q.x), dy = Math.abs(j * S - q.y), d = Math.hypot(dx, dy); if (d > R && d <= O && Math.min(dx, dy) > THERMAL_W / 2) free[j * nx + i] = 0; } }
    for (const q of gp) stamp([q.x, q.y], [q.x, q.y], q.d / 2, 1); for (const q of gv) stamp([q.x, q.y], [q.x, q.y], VIA_D / 2, 1);
    let nl = 0; for (let s0 = 0; s0 < nx * ny; s0++) { if (!free[s0] || lab[s0] >= 0) continue; const st = [s0]; lab[s0] = nl;
      while (st.length) { const k = st.pop()!; const x = k % nx, y = Math.floor(k / nx); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const n = Y * nx + X; if (free[n] && lab[n] < 0) { lab[n] = nl; st.push(n); } } } nl++; }
    const join = (k: string, x: number, y: number) => { const l = lab[Math.round(y / S) * nx + Math.round(x / S)]; if (l >= 0) u.u(k, `r${face}${l}`); };
    for (const q of gp) join(q.key, q.x, q.y); for (const v of gv) join(`v${v.id}`, v.x, v.y);
    for (const w of gt) if (layerOf(w) === face) for (let k = 1; k < w.points.length; k++) { const a = w.points[k - 1], b = w.points[k], n = Math.ceil(dist(a, b) / 5) || 1; for (let i = 0; i <= n; i++) join(`t${w.id}`, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); }
    grids.push({ face, lab });
  }
  const cnt = new Map<string, number>(); for (const q of gp) cnt.set(u.f(q.key), (cnt.get(u.f(q.key)) ?? 0) + 1);
  const best = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const live = new Set(nodes.map(k => u.f(k))); const dead: Run[] = [];
  for (const { face, lab } of grids) for (let j = 0; j < ny; j++) { let i0 = -1; for (let i = 0; i <= nx; i++) { const l = i < nx ? lab[j * nx + i] : -1; const d = l >= 0 && !live.has(u.f(`r${face}${l}`)); if (d && i0 < 0) i0 = i; if (!d && i0 >= 0) { dead.push({ face, x0: i0 * S, x1: (i - 1) * S, y: j * S }); i0 = -1; } } }
  // Frein thermique appauvri (règle KiCad) : moins de 2 rayons rejoignent le plan sur une face.
  const starved: { pad: Pad; face: 'F' | 'B' }[] = [];
  for (const { face, lab } of grids) for (const q of gp) { if (u.f(q.key) !== best) continue;
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => [1, 2].every(k => { const r = q.d / 2 + k * S, x = Math.round((q.x + dx * r) / S), y = Math.round((q.y + dy * r) / S); const l = x >= 0 && y >= 0 && x < nx && y < ny ? lab[y * nx + x] : -1; return l >= 0 && u.f(`r${face}${l}`) === best; })).length;
    if (n < 2) starved.push({ pad: q, face }); }
  return { starved, main: gp.filter(q => u.f(q.key) === best), isl: gp.filter(q => u.f(q.key) !== best), islVias: gv.filter(v => v.gnd && u.f(`v${v.id}`) !== best), dead };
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
  for (const p of c.parts) if (!hasFoot(p) && p.type !== 'ground') out.push(`${p.label} : sans empreinte, absente de la carte.`); // jamais en silence : les fichiers de fabrication seraient incomplets
  const memo = new Map<string, { r: string; ns: Set<string> }>(); const nOf = (k: string) => { let v = memo.get(k); if (!v) { const r = comp(k); v = { r, ns: new Set(P.filter(p => comp(p.key) === r).map(p => net(p.key))) }; memo.set(k, v); } return v; };
  for (const p of P) if (p.x - p.d / 2 < 0 || p.y - p.d / 2 < 0 || p.x + p.d / 2 > B.w || p.y + p.d / 2 > B.h) out.push(`${p.part.label}.${p.pin} : hors de la carte.`);
  for (const w of T) for (const q of w.points) if (q[0] < 0 || q[1] < 0 || q[0] > B.w || q[1] > B.h) { out.push(`Piste ${w.id} : hors de la carte.`); break; }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (P[i].part !== P[j].part && net(P[i].key) !== net(P[j].key) && dist([P[i].x, P[i].y], [P[j].x, P[j].y]) < (P[i].d + P[j].d) / 2 + CLEAR) out.push(`${P[i].part.label}.${P[i].pin} trop près de ${P[j].part.label}.${P[j].pin}.`);
  for (const w of T) { const { ns } = nOf(`t${w.id}`); if (ns.size > 1) out.push(`Court-circuit : la piste ${w.id} relie des réseaux différents.`); }
  for (let i = 0; i < T.length; i++) {
    const wi = T[i].width ?? TRACK_W, ci = nOf(`t${T[i].id}`);
    for (const p of P) { if (comp(p.key) === ci.r || (ci.ns.size === 1 && ci.ns.has(net(p.key)))) continue; let d = Infinity; for (let k = 1; k < T[i].points.length; k++) d = Math.min(d, segDist([p.x, p.y], T[i].points[k - 1], T[i].points[k])); if (d < p.d / 2 + wi / 2 + CLEAR) out.push(`Piste ${T[i].id} trop près de ${p.part.label}.${p.pin}.`); }
    for (let j = i + 1; j < T.length; j++) { if (layerOf(T[i]) !== layerOf(T[j])) continue; const cj = nOf(`t${T[j].id}`); if (ci.r === cj.r) continue; if (ci.ns.size === 1 && cj.ns.size === 1 && [...ci.ns][0] === [...cj.ns][0]) continue;
      let d = Infinity; for (let a = 1; a < T[i].points.length; a++) for (let b = 1; b < T[j].points.length; b++) d = Math.min(d, segSeg(T[i].points[a - 1], T[i].points[a], T[j].points[b - 1], T[j].points[b]));
      if (d < wi / 2 + (T[j].width ?? TRACK_W) / 2 + CLEAR) out.push(`Pistes ${T[i].id} et ${T[j].id} trop proches.`); }
  }
  for (const h of mountHoles(B)) { for (const p of P) if (dist([h.x, h.y], [p.x, p.y]) < h.d / 2 + p.d / 2 + CLEAR) out.push(`${p.part.label}.${p.pin} trop près d'un trou de fixation.`);
    for (const w of T) { let d = Infinity; for (let k = 1; k < w.points.length; k++) d = Math.min(d, segDist([h.x, h.y], w.points[k - 1], w.points[k])); if (d < h.d / 2 + (w.width ?? TRACK_W) / 2 + CLEAR) out.push(`Piste ${w.id} trop près d'un trou de fixation.`); } }
  const V = viasOf(c);
  for (const v of V) {
    if (v.x - VIA_D / 2 < 0 || v.y - VIA_D / 2 < 0 || v.x + VIA_D / 2 > B.w || v.y + VIA_D / 2 > B.h) out.push(`Via ${v.id} : hors de la carte.`);
    const cv = nOf(`v${v.id}`); const same = (o: { r: string; ns: Set<string> }) => o.r === cv.r || (cv.ns.size === 1 && o.ns.size === 1 && [...cv.ns][0] === [...o.ns][0]);
    if (cv.ns.size > 1) out.push(`Court-circuit : le via ${v.id} relie des réseaux différents.`);
    for (const p of P) if (!same(nOf(p.key)) && dist([v.x, v.y], [p.x, p.y]) < VIA_D / 2 + p.d / 2 + CLEAR) out.push(`Via ${v.id} trop près de ${p.part.label}.${p.pin}.`);
    for (const w of T) { if (same(nOf(`t${w.id}`))) continue; let d = Infinity; for (let k = 1; k < w.points.length; k++) d = Math.min(d, segDist([v.x, v.y], w.points[k - 1], w.points[k])); if (d < VIA_D / 2 + (w.width ?? TRACK_W) / 2 + CLEAR) out.push(`Via ${v.id} trop près de la piste ${w.id}.`); }
    for (const o of V) if (o.id > v.id && !same(nOf(`v${o.id}`)) && dist([v.x, v.y], [o.x, o.y]) < VIA_D + CLEAR) out.push(`Vias ${v.id} et ${o.id} trop proches.`);
  }
  const pg = planeGroups(c); for (const p of pg.isl) out.push(`Masse : ${p.part.label}.${p.pin} isolée du plan de masse.`);
  for (const v of pg.islVias) out.push(`Masse : via ${v.id} isolé du plan de masse.`);
  for (const s of pg.starved) out.push(`Masse : ${s.pad.part.label}.${s.pad.pin}, frein thermique à moins de 2 rayons sur ${s.face}.Cu (écartez le cuivre voisin).`);
  const n = ratsnest(c).length; if (n) out.push(`${n} liaison(s) non routée(s).`);
  return [...new Set(out)];
}

export function autoPlace(c: Circuit): Circuit {
  const todo = c.parts.filter(p => hasFoot(p) && !p.views.pcb); if (!todo.length) return c;
  let x = 400, y = 300, tall = 0;
  const pos = new Map<number, Pt>(); const boardW = 1500;
  for (const p of todo) { const f = FOOT[p.type]; const w = Math.max(...Object.values(f.pads).map(o => Math.abs(o[0]))) * 2 + 300; if (x > 400 && x + w / 2 > boardW - 200) { x = 400; y += 400 + 2 * tall; tall = 0; } const e = f.body.kind === 'rect' ? Math.max(0, Math.ceil((f.body.h / 2 - 150) / 100) * 100) : 0; tall = Math.max(tall, e); x += w / 2; pos.set(p.id, [Math.round(x / 100) * 100, y + e]); x += w / 2 + 100; }
  return { ...c, parts: c.parts.map(p => pos.has(p.id) ? { ...p, views: { ...p.views, pcb: { at: pos.get(p.id)!, rot: 0 } } } : p) };
}
export function fitBoard(c: Circuit): Circuit {
  const P = pads(c); if (!P.length) return c; const m = 250; const xs = P.map(p => p.x), ys = P.map(p => p.y);
  const snap = (v: number) => Math.ceil(v / 100) * 100; return { ...c, board: { ...boardOf(c), w: Math.max(1000, snap(Math.max(...xs) + m)), h: Math.max(800, snap(Math.max(...ys) + m)) } };
}

// Couture automatique des deux plans de masse : un via de masse tous les « pitch » mils (200 = 5 mm, sous λ/20 jusqu'à 1 GHz sur FR4), à l'écart de tout cuivre.
// Les vias d'une couture précédente sont remplacés ; ceux qui ne rejoindraient pas le plan sont retirés. Sans plan sur les deux faces : rien à coudre.
export const STITCH_PITCH = 200;
export const unstitch = (c: Circuit): Circuit => viasOf(c).some(v => v.stitch) ? { ...c, vias: viasOf(c).filter(v => !v.stitch) } : c;
export function stitchVias(c0: Circuit, pitch = STITCH_PITCH): { circuit: Circuit; added: number } {
  const c = unstitch(c0); const B = boardOf(c); if (B.plane !== 'FB' || !planeGroups(c).main.length) return { circuit: c, added: 0 };
  const P = pads(c), T = tracks(c), V = viasOf(c); const m = PLANE_EDGE + VIA_D / 2 + 5;
  const free = (p: Pt) => P.every(q => dist(p, [q.x, q.y]) >= (q.d + VIA_D) / 2 + CLEAR) && V.every(q => dist(p, [q.x, q.y]) >= VIA_D + CLEAR)
    && T.every(w => w.points.every((b, i) => !i || segDist(p, w.points[i - 1], b) >= (w.width ?? TRACK_W) / 2 + VIA_D / 2 + CLEAR));
  const axis = (len: number) => { const n = Math.floor((len - 2 * m) / pitch), o = (len - n * pitch) / 2; return Array.from({ length: n + 1 }, (_, i) => Math.round((o + i * pitch) / 5) * 5); };
  let id = c.nextId; const add: Via[] = [];
  for (const y of axis(B.h)) for (const x of axis(B.w)) if (free([x, y])) add.push({ id: id++, x, y, gnd: true, stitch: true });
  const isl = new Set(planeGroups({ ...c, vias: [...V, ...add] }).islVias.map(v => v.id)); const kept = add.filter(v => !isl.has(v.id));
  return { circuit: { ...c, nextId: id, vias: [...V, ...kept] }, added: kept.length };
}

// Routage automatique : A* sur grille de 25 mils, 2 couches, changement de couche par via (coût VIA_COST).
export function autoRoute(c0: Circuit): { circuit: Circuit; routed: number; failed: number; vias: number } {
  const stitched = viasOf(c0).some(v => v.stitch); // la couture ne doit pas gêner les pistes : retirée, puis reposée à la fin
  let c = unstitch(c0), routed = 0, failed = 0, nvias = 0; const B = boardOf(c); const nx = Math.floor(B.w / GRID), ny = Math.floor(B.h / GRID); const tried = new Set<string>();
  const LY = ['F', 'B'] as const; const K = (l: number, x: number, y: number) => (l * 1000 + y) * 1000 + x;
  for (let guard = 0; guard < 200; guard++) {
    const fresh = (l: { a: Pad; b: Pad }[]) => l.filter(e => !tried.has(e.a.key + e.b.key)); let edges = fresh(ratsnest(c)); if (!edges.length) edges = fresh(planeEdges(c)); edges = edges.sort((p, q) => dist([p.a.x, p.a.y], [p.b.x, p.b.y]) - dist([q.a.x, q.a.y], [q.b.x, q.b.y])); if (!edges.length) break;
    const e = edges[0]; tried.add(e.a.key + e.b.key); const net = schNet(c); const myNet = net(e.a.key); const P = pads(c); const { comp } = copper(c);
    const mine = (k: string) => P.some(p => comp(p.key) === comp(k) && net(p.key) === myNet);
    const holes = mountHoles(B); const fPads = [...P.filter(p => net(p.key) !== myNet), ...holes.map((h, i) => ({ key: 'hole' + i, x: h.x, y: h.y, d: h.d + 2 * CLEAR }) as Pad)], fT = tracks(c).filter(w => !mine(`t${w.id}`)), fV = viasOf(c).filter(v => !mine(`v${v.id}`));
    // éviter de couper les rayons des freins thermiques : coût en plus près des pastilles de masse, sur les faces du plan
    const gnd = planeNet(c); const th = B.plane && gnd && gnd !== myNet ? P.filter(p => net(p.key) === gnd) : [];
    const nearTh = (l: number, x: number, y: number) => B.plane!.includes(LY[l]) && th.some(q => dist([x * GRID, y * GRID], [q.x, q.y]) < q.d / 2 + THERMAL_GAP + CLEAR + THERMAL_W) ? THERMAL_COST : 0;
    const memo = new Map<number, boolean>(); const bound = (x: number, y: number) => x < 1 || y < 1 || x > nx - 1 || y > ny - 1;
    const trackBlocked = (l: number, x: number, y: number) => { const k = K(l, x, y); let v = memo.get(k); if (v === undefined) { const p: Pt = [x * GRID, y * GRID];
      v = bound(x, y) || fPads.some(q => dist(p, [q.x, q.y]) < q.d / 2 + CLEAR + TRACK_W / 2 + 2) || fV.some(q => dist(p, [q.x, q.y]) < VIA_D / 2 + CLEAR + TRACK_W / 2 + 2)
        || fT.some(w => { if (layerOf(w) !== LY[l]) return false; for (let i = 1; i < w.points.length; i++) if (segDist(p, w.points[i - 1], w.points[i]) < (w.width ?? TRACK_W) / 2 + CLEAR + TRACK_W / 2 + 2) return true; return false; }); memo.set(k, v); } return v; };
    const viaMemo = new Map<number, boolean>();
    const viaBlocked = (x: number, y: number) => { const k = y * 1000 + x; let v = viaMemo.get(k); if (v === undefined) { const p: Pt = [x * GRID, y * GRID];
      v = bound(x, y) || P.some(q => dist(p, [q.x, q.y]) < q.d / 2 + VIA_D / 2 + (net(q.key) === myNet ? 4 : CLEAR)) || fV.some(q => dist(p, [q.x, q.y]) < VIA_D + CLEAR + 2)
        || fT.some(w => { for (let i = 1; i < w.points.length; i++) if (segDist(p, w.points[i - 1], w.points[i]) < (w.width ?? TRACK_W) / 2 + CLEAR + VIA_D / 2 + 2) return true; return false; }); viaMemo.set(k, v); } return v; };
    const s: Pt = [Math.round(e.a.x / GRID), Math.round(e.a.y / GRID)], g: Pt = [Math.round(e.b.x / GRID), Math.round(e.b.y / GRID)];
    const best = new Map<number, number>(); const prev = new Map<number, number>(); const open: [number, number, number][] = [];
    for (const l of [0, 1]) { best.set(K(l, ...s), 0); open.push([0, 0, K(l, ...s)]); }
    let goal = -1;
    while (open.length) { open.sort((p, q) => p[0] - q[0]); const [, gc, k] = open.shift()!; if (gc > (best.get(k) ?? Infinity)) continue; const x = k % 1000, y = Math.floor(k / 1000) % 1000, l = Math.floor(k / 1e6);
      if (x === g[0] && y === g[1]) { goal = k; break; }
      const push = (nk: number, cost: number, X: number, Y: number) => { const ng = gc + cost; if (ng < (best.get(nk) ?? Infinity)) { best.set(nk, ng); prev.set(nk, k); open.push([ng + Math.abs(X - g[0]) + Math.abs(Y - g[1]), ng, nk]); } };
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!(X === g[0] && Y === g[1]) && trackBlocked(l, X, Y)) continue; push(K(l, X, Y), 1 + l * 0.05 + (B.plane?.endsWith(LY[l]) ? 0.3 : 0) + (B.plane ? nearTh(l, X, Y) : 0), X, Y); }
      if (!(x === s[0] && y === s[1]) && !(x === g[0] && y === g[1]) && !viaBlocked(x, y) && !trackBlocked(1 - l, x, y)) push(K(1 - l, x, y), VIA_COST + (B.plane ? nearTh(0, x, y) + nearTh(1, x, y) : 0), x, y);
    }
    if (goal < 0) { failed++; continue; }
    const seq: number[] = []; for (let k = goal; ; k = prev.get(k)!) { seq.push(k); if (!prev.has(k)) break; } seq.reverse();
    const runs: { l: number; pts: Pt[] }[] = []; const newVias: Pt[] = []; let cur: { l: number; pts: Pt[] } | null = null;
    for (const k of seq) { const x = k % 1000, y = Math.floor(k / 1000) % 1000, l = Math.floor(k / 1e6); const p: Pt = [x * GRID, y * GRID];
      if (!cur) cur = { l, pts: [p] }; else if (cur.l !== l) { newVias.push(p); runs.push(cur); cur = { l, pts: [p] }; } else cur.pts.push(p); }
    if (cur) runs.push(cur);
    const simp = (pts: Pt[]) => pts.filter((q, i) => i === 0 || i === pts.length - 1 || ((q[0] - pts[i - 1][0]) * (pts[i + 1][1] - q[1]) - (q[1] - pts[i - 1][1]) * (pts[i + 1][0] - q[0])) !== 0);
    let id = c.nextId; const wires = [...c.wires]; for (const r of runs) if (r.pts.length >= 2) wires.push({ id: id++, view: 'pcb', points: simp(r.pts), layer: LY[r.l], width: TRACK_W, gen: 'pcb' });
    const vias = [...viasOf(c), ...newVias.map(p => ({ id: id++, x: p[0], y: p[1], gen: 'pcb' as const }))]; nvias += newVias.length;
    c = { ...c, nextId: id, wires, vias }; routed++;
  }
  return { circuit: stitched ? stitchVias(c).circuit : c, routed, failed, vias: nvias };
}

// Clé de géométrie du circuit imprimé : change quand une pièce bouge, tourne, se retourne, ou quand la carte change. Sert à refaire le routage automatique.
export const pcbKey = (c: Circuit): string => { const B = boardOf(c); return pads(c).map(q => `${q.key}@${q.x},${q.y}`).join(';') + '|' + B.w + 'x' + B.h + (B.holes ? 'h' : '') + (B.plane ?? '') + '|' + [...new Set(c.wires.filter(w => w.view === 'schematic' && w.from && w.to).map(w => `${w.from!.part}.${w.from!.pin}-${w.to!.part}.${w.to!.pin}`))].sort().join(','); };
