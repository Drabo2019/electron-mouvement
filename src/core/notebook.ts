// Cahier de brouillon d'un projet : traits, formes et notes. Enregistré dans le circuit (champ « notebook »), donc dans le .dez.
export type Tool = 'pen' | 'hl' | 'line' | 'rect' | 'oval' | 'text';
export interface Item { k: Tool; c: string; w: number; p: number[]; t?: string } // pen/hl : x,y,pression… ; formes : x1,y1,x2,y2 ; texte : x,y
export type Paper = 'grid' | 'dots' | 'lines' | 'blank';
export interface Notebook { pages: Item[][]; paper: Paper }
export const EMPTY: Notebook = { pages: [[]], paper: 'grid' };
export const COLORS = ['ink', '#e8531a', '#1565c0', '#12804e', '#c62828', '#ffd54a'];
export const fontSize = (w: number) => 14 + w * 2;

const n = (v: number) => Math.round(v * 10) / 10;

// Contour d'un trait : la largeur suit la pression du stylet (souris et doigt : 0,5 = largeur choisie).
export function penPath(p: number[], w: number, flat = false): string {
  const pts: [number, number, number][] = [];
  for (let i = 0; i < p.length; i += 3) pts.push([p[i], p[i + 1], flat ? w / 2 : w / 2 * (0.4 + 1.2 * p[i + 2] / 100)]);
  const dot = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`;
  if (pts.length === 1) return dot(...pts[0]);
  const L: string[] = [], R: string[] = [];
  pts.forEach(([x, y, r], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d * r, ny = (bx - ax) / d * r;
    L.push(`${n(x + nx)} ${n(y + ny)}`); R.unshift(`${n(x - nx)} ${n(y - ny)}`);
  });
  return `M${L.join('L')}L${R.join('L')}Z` + dot(...pts[0]) + dot(...pts[pts.length - 1]);
}

export function shapePath(k: Tool, [x1, y1, x2, y2]: number[]): string {
  if (k === 'line') return `M${x1} ${y1}L${x2} ${y2}`;
  if (k === 'rect') return `M${x1} ${y1}H${x2}V${y2}H${x1}Z`;
  const rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
}

export function box(i: Item): [number, number, number, number] {
  if (i.k === 'text') { const s = fontSize(i.w), lines = (i.t ?? '').split('\n'); return [i.p[0], i.p[1], i.p[0] + Math.max(...lines.map(l => l.length)) * s * 0.6, i.p[1] + lines.length * s * 1.3]; }
  const step = i.k === 'pen' || i.k === 'hl' ? 3 : 2, xs: number[] = [], ys: number[] = [];
  for (let j = 0; j < i.p.length; j += step) { xs.push(i.p[j]); ys.push(i.p[j + 1]); }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

const toSegment = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
/** La gomme (cercle de rayon r) touche-t-elle cet élément ? */
export function hit(i: Item, x: number, y: number, r: number): boolean {
  const [a, b, c, d] = box(i), pad = r + i.w;
  if (x < a - pad || y < b - pad || x > c + pad || y > d + pad) return false;
  if (i.k === 'text') return true;
  const poly: number[][] = [];
  if (i.k === 'pen' || i.k === 'hl') for (let j = 0; j < i.p.length; j += 3) poly.push([i.p[j], i.p[j + 1]]);
  else if (i.k === 'line') poly.push([i.p[0], i.p[1]], [i.p[2], i.p[3]]);
  else if (i.k === 'rect') poly.push([a, b], [c, b], [c, d], [a, d], [a, b]);
  else for (let j = 0; j <= 32; j++) poly.push([(a + c) / 2 + (c - a) / 2 * Math.cos(j * Math.PI / 16), (b + d) / 2 + (d - b) / 2 * Math.sin(j * Math.PI / 16)]);
  return poly.some((q, j) => toSegment(x, y, q[0], q[1], ...(poly[j + 1] ?? q) as [number, number]) <= pad);
}

// ── Calculs : « (9-2)/20mA = » → la réponse s'écrit après le signe égal. Aucune exécution de code.
const PREFIX: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, 'μ': 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };
const FN: Record<string, (v: number) => number> = { sqrt: Math.sqrt, '√': Math.sqrt, log: Math.log10, ln: Math.log, sin: v => Math.sin(v * Math.PI / 180), cos: v => Math.cos(v * Math.PI / 180), tan: v => Math.tan(v * Math.PI / 180) };

export function calc(src: string): number | null {
  const tok = src.replace(/(\d),(\d)/g, '$1.$2').match(/\d+(\.\d*)?([eE][+-]?\d+)?|\.\d+|\|\||sqrt|log|ln|sin|cos|tan|pi|Hz|[A-Za-zµμΩ]|\S/g) ?? [];
  let i = 0;
  const eat = (...s: string[]) => s.includes(tok[i]) ? tok[i++] : '';
  const atom = (): number => {
    if (eat('-', '−')) return -power(); if (eat('+')) return power();
    const s = tok[i++] ?? '';
    if (s === '(') { const v = sum(); if (!eat(')')) throw 0; return v; }
    if (FN[s]) return FN[s](atom());
    if (s === 'pi' || s === 'π') return Math.PI;
    if (!/^[\d.]/.test(s)) throw 0;
    let v = Number(s);
    if (PREFIX[tok[i]] !== undefined) v *= PREFIX[tok[i++]];
    eat('V', 'A', 'Ω', 'F', 'H', 'W', 's', 'Hz'); // unité écrite : ignorée
    return v;
  };
  const power = (): number => { const v = atom(); return eat('^') ? v ** power() : v; };
  const par = (): number => { let v = power(); while (eat('||')) { const w = power(); v = v * w / (v + w); } return v; }; // résistances en parallèle
  const product = (): number => { let v = par(), op; while ((op = eat('*', '×', '/', '÷'))) v = op === '*' || op === '×' ? v * par() : v / par(); return v; };
  const sum = (): number => { let v = product(), op; while ((op = eat('+', '-', '−'))) v = op === '+' ? v + product() : v - product(); return v; };
  try { const v = sum(); return i === tok.length && Number.isFinite(v) ? v : null; } catch { return null; }
}

/** Écriture d'ingénieur : 4700 → « 4,7 k ». */
export function eng(v: number, comma: boolean): string {
  const a = Math.abs(v), e = a ? Math.max(-12, Math.min(9, Math.floor(Math.log10(a) / 3 + 1e-9) * 3)) : 0;
  const s = String(Number((v / 10 ** e).toPrecision(4)));
  return (comma ? s.replace('.', ',') : s) + (e ? ' ' + ({ [-12]: 'p', [-9]: 'n', [-6]: 'µ', [-3]: 'm', 3: 'k', 6: 'M', 9: 'G' } as Record<number, string>)[e] : '');
}

/** Complète chaque ligne terminée par « = ». */
export const solve = (text: string, comma: boolean) => text.split('\n').map(l => {
  if (!/=\s*$/.test(l)) return l;
  const expr = l.split('=').map(s => s.trim()).filter(Boolean).pop(), v = expr ? calc(expr) : null;
  return v === null ? l : `${l.trimEnd()} ${eng(v, comma)}`;
}).join('\n');
