// Export de fabrication : Gerber RS-274X (cuivre, masque, contour, sérigraphie) + perçage Excellon, dans une archive ZIP. Unités : mm.
import type { Circuit } from '../core/circuit';
import { CLEAR, DRILL, FOOT, PLANE_EDGE, THERMAL_GAP, THERMAL_W, TRACK_W, VIA_D, VIA_DRILL, boardOf, copper, pads, planeFaces, polarity, planeGroups, planeNet, schNet, tracks, viasOf, HOLE_D, mountHoles } from '../core/pcb';

const MM = 0.0254; const mm = (v: number) => v * MM;
const gx = (v: number) => String(Math.round(mm(v) * 1e6)).replace(/^-/, '-');
type Pt = [number, number];
class G {
  ap = new Map<string, number>(); defs: string[] = []; body: string[] = [];
  constructor(private H: number, private title: string, private fn: string, private fun: string) {}
  d(diam: number) { const k = diam.toFixed(4); if (!this.ap.has(k)) { const n = 10 + this.ap.size; this.ap.set(k, n); this.defs.push(`%ADD${n}C,${mm(diam).toFixed(6)}*%`); } return this.ap.get(k)!; }
  xy(p: Pt) { return `X${gx(p[0])}Y${gx(this.H - p[1])}`; }
  polar(clear: boolean) { this.body.push(clear ? '%LPC*%' : '%LPD*%'); }
  region(pts: Pt[]) { this.body.push('G36*', `${this.xy(pts[0])}D02*`, ...pts.slice(1).map(q => `${this.xy(q)}D01*`), 'G37*'); }
  flash(p: Pt, diam: number) { this.body.push(`D${this.d(diam)}*`, `${this.xy(p)}D03*`); }
  line(pts: Pt[], w: number) { this.body.push(`D${this.d(w)}*`, `${this.xy(pts[0])}D02*`); for (const q of pts.slice(1)) this.body.push(`${this.xy(q)}D01*`); }
  text() { return ['G04 Electron Mouvement 0.1 *', `%TF.GenerationSoftware,ElectronMouvement,EM,0.1*%`, `%TF.FileFunction,${this.fun}*%`, '%TF.FilePolarity,Positive*%', '%FSLAX46Y46*%', '%MOMM*%', '%LPD*%', ...this.defs, 'G01*', ...this.body, 'M02*', ''].join('\n'); }
}
const circle = (r: number, n = 24): Pt[] => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n)] as Pt);

// Police à traits (majuscules, chiffres, . - + /) : grille 3 × 6, lisible en 50 mils, sans fichier de police à embarquer.
const GL: Record<string, string> = { A: '0 0,0 4,1 6,2 6,3 4,3 0|0 3,3 3', B: '0 0,0 6,2 6,3 5,3 4,2 3,0 3|2 3,3 2,3 1,2 0,0 0', C: '3 5,2 6,1 6,0 5,0 1,1 0,2 0,3 1', D: '0 0,0 6,2 6,3 5,3 1,2 0,0 0', E: '3 6,0 6,0 0,3 0|0 3,2 3', F: '3 6,0 6,0 0|0 3,2 3', G: '3 5,2 6,1 6,0 5,0 1,1 0,2 0,3 1,3 3,2 3', H: '0 0,0 6|3 0,3 6|0 3,3 3', I: '1 6,2 6|1.5 6,1.5 0|1 0,2 0', J: '3 6,3 1,2 0,1 0,0 1', K: '0 0,0 6|3 6,0 3,3 0', L: '0 6,0 0,3 0', M: '0 0,0 6,1.5 3,3 6,3 0', N: '0 0,0 6,3 0,3 6', O: '1 0,0 1,0 5,1 6,2 6,3 5,3 1,2 0,1 0', P: '0 0,0 6,2 6,3 5,3 4,2 3,0 3', Q: '1 0,0 1,0 5,1 6,2 6,3 5,3 1,2 0,1 0|2 1,3 0', R: '0 0,0 6,2 6,3 5,3 4,2 3,0 3|1.5 3,3 0', S: '3 5,2 6,1 6,0 5,0 4,1 3,2 3,3 2,3 1,2 0,1 0,0 1', T: '0 6,3 6|1.5 6,1.5 0', U: '0 6,0 1,1 0,2 0,3 1,3 6', V: '0 6,1.5 0,3 6', W: '0 6,0 0,1.5 3,3 0,3 6', X: '0 0,3 6|0 6,3 0', Y: '0 6,1.5 3,3 6|1.5 3,1.5 0', Z: '0 6,3 6,0 0,3 0',
  '0': '1 0,0 1,0 5,1 6,2 6,3 5,3 1,2 0,1 0|0.5 1,2.5 5', '1': '0.5 5,1.5 6,1.5 0|0.5 0,2.5 0', '2': '0 5,1 6,2 6,3 5,3 4,0 0,3 0', '3': '0 5,1 6,2 6,3 5,3 4,2 3,1 3|2 3,3 2,3 1,2 0,1 0,0 1', '4': '2.5 0,2.5 6,0 2,3 2', '5': '3 6,0 6,0 3,2 3,3 2,3 1,2 0,1 0,0 1', '6': '3 5,2 6,1 6,0 5,0 1,1 0,2 0,3 1,3 2,2 3,0 3', '7': '0 6,3 6,1 0', '8': '1 3,0 4,0 5,1 6,2 6,3 5,3 4,2 3,1 3,0 2,0 1,1 0,2 0,3 1,3 2,2 3', '9': '0 1,1 0,2 0,3 1,3 5,2 6,1 6,0 5,0 4,1 3,3 3',
  '.': '1.2 0,1.8 0', '-': '0 3,3 3', '+': '0 3,3 3|1.5 1,1.5 5', '/': '0 0,3 6' };
// Texte centré en (cx, cy), hauteur h (mils) ; mirror = vu de dessous (face B), le texte est alors lisible une fois la carte retournée.
function strokeText(g: G, s: string, cx: number, cy: number, h: number, mirror: boolean) {
  const u = h / 6, str = s.toUpperCase(), W = str.length * 5 * u - u;
  [...str].forEach((ch, i) => { for (const st of (GL[ch] ?? '').split('|').filter(Boolean)) {
    const pts = st.split(',').map(q => { const [a, b] = q.split(' ').map(Number); const lx = i * 5 * u + a * u - W / 2; return [cx + (mirror ? -lx : lx), cy + (3 - b) * u] as Pt; });
    g.line(pts, 7); } });
}

// Emplacement des noms de pièces : au-dessus du corps, sinon dessous, à droite, à gauche ; on garde le premier qui ne touche ni pastille, ni autre texte (même face), ni corps voisin, et reste dans la carte.
export interface Label { id: number; x: number; y: number; w: number; hits: number }
export function labelPlacements(c: Circuit, naive = false): Label[] {
  const B = boardOf(c), P = pads(c), H = 50, u = H / 6; const out: Label[] = []; const placed: { x0: number; y0: number; x1: number; y1: number; flip: boolean }[] = [];
  const dims = (p: Circuit['parts'][number]) => { const v = p.views.pcb!, f = FOOT[p.type]; const r = (((v.rot ?? 0) % 360) + 360) % 360; return f.body.kind === 'rect' ? (r % 180 ? [f.body.h / 2, f.body.w / 2] : [f.body.w / 2, f.body.h / 2]) : [f.body.r, f.body.r]; };
  const parts = c.parts.filter(p => p.views.pcb && FOOT[p.type]); const bodies = parts.map(p => { const [hw, hh] = dims(p), [x, y] = p.views.pcb!.at; return { id: p.id, x0: x - hw, y0: y - hh, x1: x + hw, y1: y + hh }; });
  const hit = (a: { x0: number; y0: number; x1: number; y1: number }, b: { x0: number; y0: number; x1: number; y1: number }) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  for (const p of parts) { const v = p.views.pcb!, [x, y] = v.at, [hw, hh] = dims(p); const w = p.label.length * 5 * u - u;
    const cands: [number, number][] = [[x, y - hh - 45], [x, y + hh + 45], [x + hw + w / 2 + 25, y], [x - hw - w / 2 - 25, y]];
    const score = ([cx, cy]: [number, number]) => { const r = { x0: cx - w / 2, y0: cy - H / 2, x1: cx + w / 2, y1: cy + H / 2 }; let s = 0, h = 0;
      if (r.x0 < 0 || r.y0 < 0 || r.x1 > B.w || r.y1 > B.h) s += 1000;
      for (const q of P) { const nx = Math.max(r.x0, Math.min(q.x, r.x1)), ny = Math.max(r.y0, Math.min(q.y, r.y1)); if (Math.hypot(nx - q.x, ny - q.y) < q.d / 2 + 6) { s += 10; h++; } }
      for (const o of placed) if (!!o.flip === !!v.flip && hit(r, o)) { s += 10; h++; }
      for (const b of bodies) if (b.id !== p.id && hit(r, b)) s += 3;
      return { s, h, r }; };
    let best = { i: 0, ...score(cands[0]) }; if (!naive) for (let i = 1; i < cands.length && best.s > 0; i++) { const q = score(cands[i]); if (q.s < best.s) best = { i, ...q }; }
    placed.push({ ...best.r, flip: !!v.flip }); out.push({ id: p.id, x: cands[best.i][0], y: cands[best.i][1], w, hits: best.h }); }
  return out;
}

export function gerberFiles(c: Circuit): { name: string; text: string }[] {
  const V = viasOf(c); const B = boardOf(c), H = B.h, base = (c.title || 'circuit').replace(/[^\w-]+/g, '_'); const P = pads(c); const T = tracks(c); const MASK_EXP = 8;
  const mk = (suffix: string, fun: string) => ({ g: new G(H, c.title, base + suffix, fun), name: `${base}-${suffix}` });
  const F = mk('F_Cu.gtl', 'Copper,L1,Top'), Bk = mk('B_Cu.gbl', 'Copper,L2,Bot'), MF = mk('F_Mask.gts', 'Soldermask,Top'), MB = mk('B_Mask.gbs', 'Soldermask,Bot'), E = mk('Edge_Cuts.gm1', 'Profile,NP'), S = mk('F_Silkscreen.gto', 'Legend,Top'), SB = mk('B_Silkscreen.gbo', 'Legend,Bot');
  if (B.plane && planeNet(c)) { // plan de masse : aplat, freins thermiques, dégagement autour du cuivre d'un autre réseau, puis cuivre redessiné par-dessus
    const net = schNet(c), gp = P.filter(p => net(p.key) === planeNet(c)), O = (p: { d: number }) => p.d / 2 + THERMAL_GAP, lim = (v: number, max: number) => Math.max(PLANE_EDGE + THERMAL_W / 2, Math.min(max - PLANE_EDGE - THERMAL_W / 2, v));
    const { comp } = copper(c), pl = comp('plane'), e = PLANE_EDGE, { dead } = planeGroups(c);
    for (const face of planeFaces(B)) { const PL = face === 'B' ? Bk : F;
    PL.g.region([[e, e], [B.w - e, e], [B.w - e, B.h - e], [e, B.h - e], [e, e]]); PL.g.polar(true);
    for (const p of gp) PL.g.flash([p.x, p.y], 2 * O(p)); // fente autour des pastilles de masse…
    PL.g.polar(false);
    for (const p of gp) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) PL.g.line([[p.x, p.y], [lim(p.x + dx * O(p), B.w), lim(p.y + dy * O(p), B.h)]], THERMAL_W); // …puis les 4 rayons, rognés par les dégagements qui suivent
    PL.g.polar(true);
    for (const p of P) if (comp(p.key) !== pl) PL.g.flash([p.x, p.y], p.d + 2 * CLEAR);
    for (const v of V) if (comp(`v${v.id}`) !== pl) PL.g.flash([v.x, v.y], VIA_D + 2 * CLEAR);
    for (const w of T) if ((w.layer ?? 'F') === face && comp(`t${w.id}`) !== pl) PL.g.line(w.points, (w.width ?? TRACK_W) + 2 * CLEAR);
    for (const d of dead) if (d.face === face) PL.g.line([[d.x0, d.y], [d.x1, d.y]], 20); // cuivre flottant retiré
    PL.g.polar(false); } }
  for (const p of P) { F.g.flash([p.x, p.y], p.d); Bk.g.flash([p.x, p.y], p.d); MF.g.flash([p.x, p.y], p.d + MASK_EXP); MB.g.flash([p.x, p.y], p.d + MASK_EXP); }
  for (const v of viasOf(c)) { F.g.flash([v.x, v.y], VIA_D); Bk.g.flash([v.x, v.y], VIA_D); }
  for (const w of T) (w.layer === 'B' ? Bk : F).g.line(w.points, w.width ?? TRACK_W);
  E.g.line([[0, 0], [B.w, 0], [B.w, B.h], [0, B.h], [0, 0]], 4);
  const LB = new Map(labelPlacements(c).map(l => [l.id, l]));
  for (const p of c.parts) { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) continue; const [x, y] = v.at; const r = (((v.rot ?? 0) % 360) + 360) % 360;
    const rotp = ([a, b]: Pt): Pt => { for (let i = 0; i < r / 90; i++) [a, b] = [-b, a]; return [x + a, y + b]; };
    const SG = v.flip ? SB : S;
    if (f.body.kind === 'rect') { const w = f.body.w / 2, h = f.body.h / 2; SG.g.line([[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]].map(q => rotp(q as Pt)), 8); } else SG.g.line(circle(f.body.r).map(q => rotp(q)), 8);
    if (f.mark) SG.g.line(f.mark.map(([a, b]) => rotp([v.flip ? -a : a, b])), 8);
    for (const m of polarity(c, p)) SG.g.line(m.map(([a, b]) => rotp([v.flip ? -a : a, b])), 8);
    const lb = LB.get(p.id)!; strokeText(SG.g, p.label, lb.x, lb.y, 50, !!v.flip); }
  const files = [F, Bk, MF, MB, E, S, ...(c.parts.some(p => p.views.pcb?.flip && FOOT[p.type]) ? [SB] : [])].map(x => ({ name: x.name, text: x.g.text() }));
  // perçage Excellon (mm) : T1 pastilles courantes, T2 vias, puis les autres diamètres de pastille
  const tools: [number, number, { x: number; y: number }[]][] = [[1, DRILL, P.filter(p => p.drill === DRILL)], ...(V.length ? [[2, VIA_DRILL, V] as [number, number, typeof V]] : []), ...[...new Set(P.map(p => p.drill))].filter(d => d !== DRILL).map((d, i) => [3 + i, d, P.filter(p => p.drill === d)] as [number, number, typeof P]), ...(mountHoles(B).length ? [[20, HOLE_D, mountHoles(B)] as [number, number, { x: number; y: number }[]]] : [])]; // T20 : trous de fixation
  const dr = ['M48', '; Electron Mouvement', 'FMAT,2', 'METRIC,TZ', ...tools.map(([n, d]) => `T${n}C${mm(d).toFixed(3)}`), '%', 'G90', 'G05', ...tools.flatMap(([n, d, pts]) => [`T${n}`, ...pts.map(p => `X${mm(p.x).toFixed(4)}Y${mm(H - p.y).toFixed(4)}`)]), 'M30', ''];
  files.push({ name: `${base}.drl`, text: dr.join('\n') });
  return files;
}

// ZIP sans compression (méthode 0), suffisant pour des fichiers texte légers.
const crcT = (() => { const t: number[] = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files: { name: string; text?: string; data?: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder(); const chunks: Uint8Array[] = []; const cen: Uint8Array[] = []; let off = 0;
  const u16 = (v: number) => [v & 255, v >> 8 & 255], u32 = (v: number) => [v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24 & 255];
  for (const f of files) { const n = enc.encode(f.name), d = f.data ?? enc.encode(f.text ?? ''), crc = crc32(d);
    const lh = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...n]);
    cen.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off), ...n]));
    chunks.push(lh, d); off += lh.length + d.length; }
  const csz = cen.reduce((s, x) => s + x.length, 0);
  chunks.push(...cen, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(csz), ...u32(off), 0, 0]));
  const out = new Uint8Array(chunks.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of chunks) { out.set(x, o); o += x.length; } return out;
}
