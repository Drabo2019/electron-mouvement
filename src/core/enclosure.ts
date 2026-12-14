// Boîtier sur mesure pour le circuit imprimé : paramètres, cotes, ouvertures automatiques, description géométrique neutre (primitives), puis exports
// (OpenSCAD, plans SVG et DXF, fiche de fabrication). Pur, sans three.js. Unités : mm. Repère CAO : x à droite, y vers le haut de la vue de dessus
// (le haut de la carte à l'écran), z vers le haut ; origine au centre du boîtier, z = 0 sous le fond.
import type { Circuit } from './circuit';
import { BOARD_T, envelope, placed, type Envelope } from './model3d';
import { et, matName } from './encText';
import type { Lang } from '../i18n';

export type Face = 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
export const FACES: Face[] = ['top', 'bottom', 'front', 'back', 'left', 'right'];
// Ouverture : a, b = centre sur la face (top/bottom : x, y ; front/back : x, z ; left/right : y, z) ; w, h = taille dans ces deux axes.
export interface Cutout { id: number; face: Face; shape: 'rect' | 'round'; a: number; b: number; w: number; h: number; label: string; on: boolean }
export interface EncParams {
  wall: number; floor: number; lid: number; gapX: number; gapY: number; radius: number; headroom: number;
  standoff: number;            // hauteur des plots sous la carte ; 0 = automatique
  screw: 'M2.5' | 'M3'; vent: 'none' | 'lid' | 'sides'; material: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'resin';
  cutouts: Cutout[]; nextId: number; made: boolean; // made : ouvertures déjà générées automatiquement une première fois
  look?: Look;                 // aspect et position des pièces (sans effet sur la géométrie ni sur les exports STL)
}
// Apparence : couleur (hex, RVB libre), finition, visibilité et décalage (mm) de chaque pièce ; dessins (PNG) posés sur les faces du boîtier.
export type Finish = 'matte' | 'gloss' | 'metal' | 'glass';
export interface PartLook { color?: string; finish?: Finish; hidden?: boolean; off?: [number, number, number] }
export interface Look { tray?: PartLook; lid?: PartLook; board?: PartLook; hiddenParts?: number[]; art?: Partial<Record<Face, string>> }
export const SCREWS = { 'M2.5': { pilot: 2.1, clear: 2.9, head: 5, len: 0 }, M3: { pilot: 2.5, clear: 3.4, head: 6, len: 0 } } as const;
export const DENSITY: Record<EncParams['material'], number> = { PLA: 1.24, PETG: 1.27, ABS: 1.04, ASA: 1.07, resin: 1.15 };
export const defaults = (): EncParams => ({ wall: 2.4, floor: 2, lid: 2.4, gapX: 1, gapY: 1, radius: 3, headroom: 2, standoff: 0, screw: 'M3', vent: 'none', material: 'PLA', cutouts: [], nextId: 1, made: false });
export const encOf = (c: Circuit): EncParams => ({ ...defaults(), ...((c.enclosure as Partial<EncParams> | undefined) ?? {}) });

export interface Dims {
  env: Envelope; pcbW: number; pcbH: number; innerW: number; innerH: number; outerW: number; outerH: number;
  standoff: number; zPcbBottom: number; zPcbTop: number; trayH: number; totalH: number; lip: number; holes: { x: number; y: number }[]; hasHoles: boolean;
}
export function dimsOf(c: Circuit, p: EncParams): Dims {
  const env = envelope(c); const standoff = p.standoff > 0 ? p.standoff : Math.max(4, Math.ceil((env.bottom + 1.5) * 2) / 2);
  const innerW = env.w + 2 * p.gapX, innerH = env.h + 2 * p.gapY; const zPcbBottom = p.floor + standoff, zPcbTop = zPcbBottom + BOARD_T;
  const trayH = zPcbTop + env.top + p.headroom;
  return { env, pcbW: env.w, pcbH: env.h, innerW, innerH, outerW: innerW + 2 * p.wall, outerH: innerH + 2 * p.wall, standoff, zPcbBottom, zPcbTop, trayH, totalH: trayH + p.lid, lip: 2,
    holes: env.holes.map(h => ({ x: h.x - env.w / 2, y: env.h / 2 - h.y })), hasHoles: env.holes.length > 0 };
}

// Ouvertures déduites des composants : trou rond sur le couvercle pour LED, bouton, buzzer, potentiomètre ; fenêtre dans la paroi la plus proche pour les connecteurs
// et bornes proches d'un bord (sinon fenêtre dans le couvercle).
export function autoCutouts(c: Circuit, p: EncParams, d: Dims): Cutout[] {
  const out: Omit<Cutout, 'id'>[] = []; const W = d.pcbW, H = d.pcbH;
  for (const q of placed(c)) { if (q.flip) continue; const t = q.part.type; const X = q.x - W / 2, Y = H / 2 - q.y;
    const round = (dia: number, dx = 0, dy = 0) => out.push({ face: 'top', shape: 'round', a: X + dx, b: Y + dy, w: dia, h: dia, label: q.part.label, on: true });
    if (t === 'led') round(5.4); else if (t === 'button') round(4.8); else if (t === 'buzzer') round(3.4);
    else if (t === 'potentiometer') { let [ox, oy] = [3.1, 0]; for (let i = 0; i < q.rot / 90; i++) [ox, oy] = [-oy, ox]; round(3.6, ox, -oy); }
    else if (['connector4', 'servo', 'battery', 'motor'].includes(t)) {
      const dist: [Face, number][] = [['left', q.x - q.w / 2], ['right', W - q.x - q.w / 2], ['back', q.y - q.d / 2], ['front', H - q.y - q.d / 2]]; dist.sort((m, n) => m[1] - n[1]);
      const [face, near] = dist[0];
      if (near < 14) { const alongX = face === 'front' || face === 'back'; const w = (alongX ? q.w : q.d) + 2, h = q.h + 1.5; out.push({ face, shape: 'rect', a: alongX ? X : Y, b: d.zPcbTop + h / 2 - 1, w, h, label: q.part.label, on: true }); }
      else out.push({ face: 'top', shape: 'rect', a: X, b: Y, w: q.w + 2, h: q.d + 2, label: q.part.label, on: true });
    }
  }
  return out.map((o, i) => ({ ...o, id: p.nextId + i }));
}

// ─── Primitives : suite ordonnée d'unions et de soustractions ───
export type Prim =
  | { op: 'add' | 'sub'; kind: 'box'; min: [number, number, number]; max: [number, number, number]; name: string }
  | { op: 'add' | 'sub'; kind: 'rbox'; min: [number, number, number]; max: [number, number, number]; r: number; name: string }
  | { op: 'add' | 'sub'; kind: 'cyl'; c: [number, number, number]; axis: 'x' | 'y' | 'z'; len: number; r: number; name: string };
export interface Model { dims: Dims; params: EncParams; tray: Prim[]; lid: Prim[] }

export function cutPrims(k: Cutout, d: Dims, p: EncParams): Prim[] {
  const ox = d.outerW / 2, oy = d.outerH / 2, ix = d.innerW / 2, iy = d.innerH / 2; const name = `cut:${k.label}`;
  const box = (min: [number, number, number], max: [number, number, number]): Prim => ({ op: 'sub', kind: 'box', min, max, name });
  const cyl = (c: [number, number, number], axis: 'x' | 'y' | 'z', len: number): Prim => ({ op: 'sub', kind: 'cyl', c, axis, len, r: k.w / 2, name });
  const rd = k.shape === 'round';
  switch (k.face) {
    case 'top': { const z0 = d.trayH - 0.5, z1 = d.totalH + 0.5; return [rd ? cyl([k.a, k.b, (z0 + z1) / 2], 'z', z1 - z0) : box([k.a - k.w / 2, k.b - k.h / 2, z0], [k.a + k.w / 2, k.b + k.h / 2, z1])]; }
    case 'bottom': return [rd ? cyl([k.a, k.b, p.floor / 2], 'z', p.floor + 2) : box([k.a - k.w / 2, k.b - k.h / 2, -1], [k.a + k.w / 2, k.b + k.h / 2, p.floor + 1])];
    case 'front': case 'back': { const s = k.face === 'front' ? -1 : 1; const y0 = s * (oy + 1), y1 = s * (iy - 0.5); return [rd ? cyl([k.a, (y0 + y1) / 2, k.b], 'y', Math.abs(y1 - y0)) : box([k.a - k.w / 2, Math.min(y0, y1), k.b - k.h / 2], [k.a + k.w / 2, Math.max(y0, y1), k.b + k.h / 2])]; }
    case 'left': case 'right': { const s = k.face === 'left' ? -1 : 1; const x0 = s * (ox + 1), x1 = s * (ix - 0.5); return [rd ? cyl([(x0 + x1) / 2, k.a, k.b], 'x', Math.abs(x1 - x0)) : box([Math.min(x0, x1), k.a - k.w / 2, k.b - k.h / 2], [Math.max(x0, x1), k.a + k.w / 2, k.b + k.h / 2])]; }
  }
}
const overlaps = (k: Cutout, face: Face, a: number, b: number, w: number, h: number) => k.on && k.face === face && Math.abs(k.a - a) < (k.w + w) / 2 + 1.5 && Math.abs(k.b - b) < (k.h + h) / 2 + 1.5;
function ventPrims(d: Dims, p: EncParams): { tray: Prim[]; lid: Prim[] } {
  const tray: Prim[] = [], lid: Prim[] = []; if (p.vent === 'none') return { tray, lid };
  const cuts = p.cutouts;
  if (p.vent === 'lid') { const n = Math.max(0, Math.min(10, Math.floor((d.innerW - 20) / 4))); for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 4, y = (row ? -1 : 1) * Math.min(d.innerH / 4, 9);
    if (cuts.some(k => overlaps(k, 'top', x, y, 1.8, 12)) || d.holes.some(h => Math.abs(h.x - x) < 5 && Math.abs(h.y - y) < 9)) continue;
    lid.push({ op: 'sub', kind: 'box', min: [x - 0.9, y - 6, d.trayH - 0.5], max: [x + 0.9, y + 6, d.totalH + 0.5], name: 'vent' }); } }
  else { const z = d.zPcbBottom + (d.trayH - d.zPcbBottom) / 2; const n = Math.max(0, Math.min(6, Math.floor((d.innerH - 12) / 4)));
    for (const [face, s] of [['left', -1], ['right', 1]] as const) for (let i = 0; i < n; i++) { const y = (i - (n - 1) / 2) * 4; if (cuts.some(k => overlaps(k, face, y, z, 1.8, 10))) continue;
      tray.push({ op: 'sub', kind: 'box', min: [Math.min(s * (d.outerW / 2 + 1), s * (d.innerW / 2 - 0.5)), y - 0.9, z - 5], max: [Math.max(s * (d.outerW / 2 + 1), s * (d.innerW / 2 - 0.5)), y + 0.9, z + 5], name: 'vent' }); } }
  return { tray, lid };
}
export function modelOf(c: Circuit, p: EncParams): Model {
  const d = dimsOf(c, p); const S = SCREWS[p.screw]; const ox = d.outerW / 2, oy = d.outerH / 2, ix = d.innerW / 2, iy = d.innerH / 2; const tray: Prim[] = [], lid: Prim[] = [];
  const r = Math.min(p.radius, Math.min(d.outerW, d.outerH) / 2 - 1);
  // base : coque, cavité, plots de la carte à pilotes taraudables, ouvertures
  tray.push({ op: 'add', kind: 'rbox', min: [-ox, -oy, 0], max: [ox, oy, d.trayH], r, name: 'coque' });
  tray.push({ op: 'sub', kind: 'rbox', min: [-ix, -iy, p.floor], max: [ix, iy, d.trayH + 1], r: Math.max(0.5, r - p.wall), name: 'cavité' });
  for (const h of d.holes) tray.push({ op: 'add', kind: 'cyl', c: [h.x, h.y, (p.floor - 0.4 + d.zPcbBottom) / 2], axis: 'z', len: d.zPcbBottom - p.floor + 0.4, r: 3, name: 'plot' });
  for (const h of d.holes) { const top = d.zPcbBottom + 0.2, depth = Math.min(9, top - 0.8); tray.push({ op: 'sub', kind: 'cyl', c: [h.x, h.y, top - depth / 2], axis: 'z', len: depth, r: S.pilot / 2, name: 'pilote' }); }
  // couvercle : plaque, jonc d'emboîtement, colonnettes qui plaquent la carte, trous de vis fraisés
  lid.push({ op: 'add', kind: 'rbox', min: [-ox, -oy, d.trayH], max: [ox, oy, d.totalH], r, name: 'plaque' });
  const t = 0.25, lw = ix - t, lh = iy - t; lid.push({ op: 'add', kind: 'rbox', min: [-lw, -lh, d.trayH - d.lip], max: [lw, lh, d.trayH + 0.2], r: Math.max(0.5, r - p.wall - t), name: 'jonc' });
  lid.push({ op: 'sub', kind: 'rbox', min: [-lw + 1.2, -lh + 1.2, d.trayH - d.lip - 1], max: [lw - 1.2, lh - 1.2, d.trayH], r: Math.max(0.5, r - p.wall - t - 1.2), name: 'jonc-vide' });
  for (const h of d.holes) lid.push({ op: 'add', kind: 'cyl', c: [h.x, h.y, (d.zPcbTop + d.trayH + 0.2) / 2], axis: 'z', len: d.trayH + 0.2 - d.zPcbTop, r: 2.9, name: 'colonnette' });
  for (const h of d.holes) { lid.push({ op: 'sub', kind: 'cyl', c: [h.x, h.y, (d.zPcbTop - 0.2 + d.totalH + 0.2) / 2], axis: 'z', len: d.totalH - d.zPcbTop + 0.4, r: S.clear / 2, name: 'vis' });
    lid.push({ op: 'sub', kind: 'cyl', c: [h.x, h.y, d.totalH - 0.9], axis: 'z', len: 2.0, r: S.head / 2 + 0.2, name: 'lamage' }); }
  for (const k of p.cutouts) if (k.on) { const pr = cutPrims(k, d, p); (k.face === 'top' ? lid : tray).push(...pr); }
  const v = ventPrims(d, p); tray.push(...v.tray); lid.push(...v.lid);
  return { dims: d, params: p, tray, lid };
}

// ─── Exports texte ───
const f = (n: number) => +n.toFixed(3);
function scadPrim(q: Prim): string {
  if (q.kind === 'box') return `translate([${q.min.map(f)}]) cube([${q.max.map((v, i) => f(v - q.min[i]))}]);`;
  if (q.kind === 'rbox') { const w = q.max[0] - q.min[0], dd = q.max[1] - q.min[1], r = Math.min(q.r, w / 2 - 0.01, dd / 2 - 0.01); return `translate([${f(q.min[0] + r)}, ${f(q.min[1] + r)}, ${f(q.min[2])}]) linear_extrude(${f(q.max[2] - q.min[2])}) offset(r=${f(r)}) square([${f(w - 2 * r)}, ${f(dd - 2 * r)}]);`; }
  const rot = q.axis === 'x' ? 'rotate([0,90,0]) ' : q.axis === 'y' ? 'rotate([90,0,0]) ' : '';
  return `translate([${q.c.map(f)}]) ${rot}cylinder(h=${f(q.len)}, r=${f(q.r)}, center=true);`;
}
function scadBody(prims: Prim[]): string {
  let acc = ''; let i = 0;
  while (i < prims.length) { const op = prims[i].op; const run: string[] = []; while (i < prims.length && prims[i].op === op) run.push('    ' + scadPrim(prims[i++]));
    acc = !acc ? `union() {\n${run.join('\n')}\n  }` : `${op === 'add' ? 'union' : 'difference'}() {\n    ${acc.replace(/\n/g, '\n  ')}\n${run.join('\n')}\n  }`; }
  return acc;
}
export function scad(c: Circuit, p: EncParams, lang: Lang = 'fr'): string {
  const m = modelOf(c, p), d = m.dims;
  return `// ${et(lang, 'scad1', c.title || 'circuit')}
// ${et(lang, 'scad2', f(d.pcbW), f(d.pcbH), f(d.outerW), f(d.outerH), f(d.totalH))}
$fn = 64;
module base() {
  ${scadBody(m.tray)}
}
module couvercle() {
  ${scadBody(m.lid)}
}
// ${et(lang, 'scad3')}
base();
translate([${f(d.outerW + 10)}, 0, ${f(d.totalH)}]) rotate([180, 0, 0]) couvercle();
`;
}

// Plans cotés : vue de dessus, de face et de côté avec les ouvertures. SVG à l'échelle 1 mm = 1 unité.
export function planSvg(c: Circuit, p: EncParams, lang: Lang = 'fr'): string {
  const face = { top: et(lang, 'face_top'), front: et(lang, 'face_front'), left: et(lang, 'face_left'), right: et(lang, 'face_right') };
  const m = modelOf(c, p), d = m.dims; const pad = 22, gap = 34; const W = d.outerW, Hh = d.outerH, Z = d.totalH;
  const w = pad * 2 + W + gap + Hh, h = pad * 2 + Hh + gap + Z + 14;
  const ox0 = pad, oy0 = pad + 8; // dessus
  const dim = (x1: number, y1: number, x2: number, y2: number, txt: string, off = 8, vert = false) => `<g class="d"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><text x="${(x1 + x2) / 2 + (vert ? -off : 0)}" y="${(y1 + y2) / 2 + (vert ? 0 : off)}" text-anchor="middle"${vert ? ` transform="rotate(-90 ${(x1 + x2) / 2 - off} ${(y1 + y2) / 2})"` : ''}>${txt}</text></g>`;
  const cuts = p.cutouts.filter(k => k.on); const shape = (k: Cutout, x: number, y: number) => k.shape === 'round' ? `<circle cx="${x}" cy="${y}" r="${k.w / 2}"/>` : `<rect x="${x - k.w / 2}" y="${y - k.h / 2}" width="${k.w}" height="${k.h}"/>`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}mm" height="${h * 3}mm" font-family="sans-serif" font-size="3.4">\n<style>.o{fill:none;stroke:#111;stroke-width:.5}.c{fill:#f2a65a55;stroke:#c2410c;stroke-width:.35}.d line{stroke:#2563eb;stroke-width:.25}.d text{fill:#2563eb}.h{fill:none;stroke:#888;stroke-width:.3;stroke-dasharray:2 1.5}</style>\n`;
  s += `<text x="${pad}" y="${pad - 8}" font-size="4.5" font-weight="700">${et(lang, 'svg_title', (c.title || et(lang, 'svg_def')).replace(/[<&]/g, ''))}</text>\n`;
  // dessus
  const cx = ox0 + W / 2, cy = oy0 + Hh / 2; s += `<g><rect class="o" x="${ox0}" y="${oy0}" width="${W}" height="${Hh}" rx="${p.radius}"/><rect class="h" x="${cx - d.innerW / 2}" y="${cy - d.innerH / 2}" width="${d.innerW}" height="${d.innerH}" rx="${Math.max(0.5, p.radius - p.wall)}"/><rect class="h" x="${cx - d.pcbW / 2}" y="${cy - d.pcbH / 2}" width="${d.pcbW}" height="${d.pcbH}"/>`;
  for (const k of cuts.filter(k => k.face === 'top')) s += `<g class="c">${shape(k, cx + k.a, cy - k.b)}</g>`;
  for (const h of d.holes) s += `<circle class="o" cx="${cx + h.x}" cy="${cy - h.y}" r="1.6"/>`;
  s += `${dim(ox0, oy0 + Hh + 6, ox0 + W, oy0 + Hh + 6, f(W) + '')}${dim(ox0 - 6, oy0, ox0 - 6, oy0 + Hh, f(Hh) + '', 3, true)}</g>\n`;
  // face
  const side = (kx: number, ky: number, ww: number, faceName: Face, cutsHere: Cutout[]) => { let g = `<g><rect class="o" x="${kx}" y="${ky}" width="${ww}" height="${Z}"/><line class="h" x1="${kx}" y1="${ky + Z - d.trayH}" x2="${kx + ww}" y2="${ky + Z - d.trayH}"/>`;
    for (const k of cutsHere) g += `<g class="c">${shape(k, kx + ww / 2 + (faceName === 'front' || faceName === 'back' ? k.a : -k.a), ky + Z - k.b)}</g>`;
    return g + `${dim(kx, ky + Z + 6, kx + ww, ky + Z + 6, f(ww) + '')}${dim(kx - 6, ky, kx - 6, ky + Z, f(Z) + '', 3, true)}</g>\n`; };
  s += side(ox0, oy0 + Hh + gap, W, 'front', cuts.filter(k => k.face === 'front'));
  s += side(ox0 + W + gap, oy0 + Hh + gap, Hh, 'left', cuts.filter(k => k.face === 'left'));
  s += `<text x="${ox0}" y="${oy0 + Hh + gap - 3}">${face.front}</text><text x="${ox0 + W + gap}" y="${oy0 + Hh + gap - 3}">${face.left} / ${face.right}</text><text x="${ox0}" y="${oy0 - 3}">${face.top}</text>\n</svg>\n`;
  return s;
}
// Gabarits des six faces à plat (DXF R12) : contour et ouvertures de chaque panneau, pour découpe laser ou fraisage. Les assemblages sont à ajouter selon la matière.
export function dxf(c: Circuit, p: EncParams): string {
  const m = modelOf(c, p), d = m.dims; const ents: string[] = []; const W = d.outerW, Hh = d.outerH, Z = d.totalH; let ox = 0;
  const L = (layer: string, x1: number, y1: number, x2: number, y2: number) => ents.push(`0\nLINE\n8\n${layer}\n10\n${f(x1)}\n20\n${f(y1)}\n30\n0\n11\n${f(x2)}\n21\n${f(y2)}\n31\n0`);
  const C = (layer: string, x: number, y: number, r: number) => ents.push(`0\nCIRCLE\n8\n${layer}\n10\n${f(x)}\n20\n${f(y)}\n30\n0\n40\n${f(r)}`);
  const R = (layer: string, x0: number, y0: number, x1: number, y1: number) => { L(layer, x0, y0, x1, y0); L(layer, x1, y0, x1, y1); L(layer, x1, y1, x0, y1); L(layer, x0, y1, x0, y0); };
  const mark = (name: Face, x0: number, y0: number, w: number, h: number) => { const flat = name === 'top' || name === 'bottom';
    for (const k of p.cutouts.filter(q => q.on && q.face === name)) { const x = x0 + w / 2 + k.a, y = flat ? y0 + h / 2 + k.b : y0 + k.b; if (k.shape === 'round') C('OUVERTURES', x, y, k.w / 2); else R('OUVERTURES', x - k.w / 2, y - k.h / 2, x + k.w / 2, y + k.h / 2); } };
  const panel = (name: Face, w: number, h: number, holes?: { r: number }) => { R('CONTOUR', ox, 0, ox + w, h); mark(name, ox, 0, w, h); if (holes) for (const hh of d.holes) C('VIS', ox + w / 2 + hh.x, h / 2 + hh.y, holes.r);
    ents.push(`0\nTEXT\n8\nNOTES\n10\n${f(ox)}\n20\n${f(h + 4)}\n30\n0\n40\n4\n1\n${name}`); ox += w + 12; };
  panel('top', W, Hh, { r: SCREWS[p.screw].clear / 2 }); panel('bottom', W, Hh, { r: SCREWS[p.screw].pilot / 2 }); panel('front', W, Z); panel('back', W, Z); panel('left', Hh, Z); panel('right', Hh, Z);
  return `0\nSECTION\n2\nENTITIES\n${ents.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
}
export interface Vol { tray: number; lid: number } // cm³
export function datasheet(c: Circuit, p: EncParams, vol?: Vol, lang: Lang = 'fr'): string {
  const m = modelOf(c, p), d = m.dims; const S = SCREWS[p.screw]; const cuts = p.cutouts.filter(k => k.on); const ρ = DENSITY[p.material]; const T = (k: string, ...a: (string | number)[]) => et(lang, k, ...a);
  const face = (k: Face) => T('face_' + k);
  const screwLen = Math.ceil((d.trayH - d.zPcbTop + BOARD_T + Math.min(9, d.standoff) - 1 + p.lid) / 2) * 2; void S;
  const mass = vol ? (vol.tray + vol.lid) * ρ * 0.45 : 0; const mat = matName(lang, p.material); const nh = d.holes.length || 4;
  const L = [`# ${T('title', c.title || 'circuit')}`, '', T('gen'), '',
    `## ${T('h_dims')}`, `| ${T('c_el')} | ${T('c_val')} |`, '|---|---|', `| ${T('r_pcb')} | ${T('pcb_val', f(d.pcbW), f(d.pcbH), d.hasHoles ? T('holes_yes') : T('holes_no'))} |`,
    `| ${T('r_top')} | ${T('v_top', f(d.env.top))} |`, `| ${T('r_bot')} | ${T('v_top', f(d.env.bottom))} |`, `| ${T('r_cav')} | ${f(d.innerW)} × ${f(d.innerH)} × ${f(d.trayH - p.floor)} mm |`,
    `| **${T('r_out')}** | **${f(d.outerW)} × ${f(d.outerH)} × ${f(d.totalH)} mm** |`, `| ${T('r_wall')} | ${p.wall} / ${p.floor} / ${p.lid} mm |`, `| ${T('r_gap')} | ${T('v_gap', p.gapX, p.gapY)} |`,
    `| ${T('r_stand')} | ${T('v_stand', f(d.standoff), S.pilot)} |`, `| ${T('r_rad')} | ${p.radius} mm |`, '',
    `## ${T('h_mount')}`, `1. ${T('m1', nh)}`, `2. ${T('m2')}`, `3. ${T('m3', nh, p.screw, screwLen, S.head)}`, '',
    `## ${T('h_open')}`, cuts.length ? `| ${T('o_cols').split(' | ').join(' | ')} |\n|---|---|---|---|---|\n` + cuts.map(k => `| ${k.label} | ${face(k.face)} | ${k.shape === 'round' ? T('o_round') : T('o_rect')} | ${k.face === 'top' || k.face === 'bottom' ? `x ${f(k.a)}, y ${f(k.b)}` : k.face === 'front' || k.face === 'back' ? `x ${f(k.a)}, z ${f(k.b)}` : `y ${f(k.a)}, z ${f(k.b)}`} | ${k.shape === 'round' ? 'Ø ' + f(k.w) : f(k.w) + ' × ' + f(k.h)} |`).join('\n') : T('o_none'), '',
    `## ${T('h_print')}`, `- ${T('p_mat', mat)}`, `- ${T('p_base')}`, `- ${T('p_lid')}`, `- ${T('p_comp')}`,
    vol ? `- ${T('p_est', vol.tray.toFixed(1), vol.lid.toFixed(1), mass.toFixed(0), mat)}` : '',
    '', `## ${T('h_files')}`, `- ${T('f_stl')}`, `- ${T('f_3mf')}`, `- ${T('f_scad')}`, `- ${T('f_svg')}`, `- ${T('f_dxf')}`, '',
    `> ${T('warn')}`];
  return L.filter(x => x !== undefined).join('\n') + '\n';
}
