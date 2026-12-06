// Export de fabrication : Gerber RS-274X (cuivre, masque, contour, sérigraphie) + perçage Excellon, dans une archive ZIP. Unités : mm.
import type { Circuit } from '../core/circuit';
import { DRILL, FOOT, PAD_D, TRACK_W, VIA_D, VIA_DRILL, boardOf, pads, tracks, viasOf } from '../core/pcb';

const MM = 0.0254; const mm = (v: number) => v * MM;
const gx = (v: number) => String(Math.round(mm(v) * 1e6)).replace(/^-/, '-');
type Pt = [number, number];
class G {
  ap = new Map<string, number>(); defs: string[] = []; body: string[] = [];
  constructor(private H: number, private title: string, private fn: string, private fun: string) {}
  d(diam: number) { const k = diam.toFixed(4); if (!this.ap.has(k)) { const n = 10 + this.ap.size; this.ap.set(k, n); this.defs.push(`%ADD${n}C,${mm(diam).toFixed(6)}*%`); } return this.ap.get(k)!; }
  xy(p: Pt) { return `X${gx(p[0])}Y${gx(this.H - p[1])}`; }
  flash(p: Pt, diam: number) { this.body.push(`D${this.d(diam)}*`, `${this.xy(p)}D03*`); }
  line(pts: Pt[], w: number) { this.body.push(`D${this.d(w)}*`, `${this.xy(pts[0])}D02*`); for (const q of pts.slice(1)) this.body.push(`${this.xy(q)}D01*`); }
  text() { return ['G04 Electron Mouvement 0.1 *', `%TF.GenerationSoftware,ElectronMouvement,EM,0.1*%`, `%TF.FileFunction,${this.fun}*%`, '%TF.FilePolarity,Positive*%', '%FSLAX46Y46*%', '%MOMM*%', '%LPD*%', ...this.defs, 'G01*', ...this.body, 'M02*', ''].join('\n'); }
}
const circle = (r: number, n = 24): Pt[] => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(2 * Math.PI * i / n), r * Math.sin(2 * Math.PI * i / n)] as Pt);

export function gerberFiles(c: Circuit): { name: string; text: string }[] {
  const V = viasOf(c); const B = boardOf(c), H = B.h, base = (c.title || 'circuit').replace(/[^\w-]+/g, '_'); const P = pads(c); const T = tracks(c); const MASK_EXP = 8;
  const mk = (suffix: string, fun: string) => ({ g: new G(H, c.title, base + suffix, fun), name: `${base}-${suffix}` });
  const F = mk('F_Cu.gtl', 'Copper,L1,Top'), Bk = mk('B_Cu.gbl', 'Copper,L2,Bot'), MF = mk('F_Mask.gts', 'Soldermask,Top'), MB = mk('B_Mask.gbs', 'Soldermask,Bot'), E = mk('Edge_Cuts.gm1', 'Profile,NP'), S = mk('F_Silkscreen.gto', 'Legend,Top'), SB = mk('B_Silkscreen.gbo', 'Legend,Bot');
  for (const p of P) { F.g.flash([p.x, p.y], PAD_D); Bk.g.flash([p.x, p.y], PAD_D); MF.g.flash([p.x, p.y], PAD_D + MASK_EXP); MB.g.flash([p.x, p.y], PAD_D + MASK_EXP); }
  for (const v of viasOf(c)) { F.g.flash([v.x, v.y], VIA_D); Bk.g.flash([v.x, v.y], VIA_D); }
  for (const w of T) (w.layer === 'B' ? Bk : F).g.line(w.points, w.width ?? TRACK_W);
  E.g.line([[0, 0], [B.w, 0], [B.w, B.h], [0, B.h], [0, 0]], 4);
  for (const p of c.parts) { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) continue; const [x, y] = v.at; const r = (((v.rot ?? 0) % 360) + 360) % 360;
    const rotp = ([a, b]: Pt): Pt => { for (let i = 0; i < r / 90; i++) [a, b] = [-b, a]; return [x + a, y + b]; };
    const SG = v.flip ? SB : S;
    if (f.body.kind === 'rect') { const w = f.body.w / 2, h = f.body.h / 2; SG.g.line([[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]].map(q => rotp(q as Pt)), 8); } else SG.g.line(circle(f.body.r).map(q => rotp(q)), 8); }
  const files = [F, Bk, MF, MB, E, S, ...(c.parts.some(p => p.views.pcb?.flip && FOOT[p.type]) ? [SB] : [])].map(x => ({ name: x.name, text: x.g.text() }));
  // perçage Excellon (mm)
  const dr = ['M48', '; Electron Mouvement', 'FMAT,2', 'METRIC,TZ', `T1C${mm(DRILL).toFixed(3)}`, ...(V.length ? [`T2C${mm(VIA_DRILL).toFixed(3)}`] : []), '%', 'G90', 'G05', 'T1', ...P.map(p => `X${mm(p.x).toFixed(4)}Y${mm(H - p.y).toFixed(4)}`), ...(V.length ? ['T2', ...V.map(v => `X${mm(v.x).toFixed(4)}Y${mm(H - v.y).toFixed(4)}`)] : []), 'M30', ''];
  files.push({ name: `${base}.drl`, text: dr.join('\n') });
  return files;
}

// ZIP sans compression (méthode 0), suffisant pour des fichiers texte légers.
const crcT = (() => { const t: number[] = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files: { name: string; text: string }[]): Uint8Array {
  const enc = new TextEncoder(); const chunks: Uint8Array[] = []; const cen: Uint8Array[] = []; let off = 0;
  const u16 = (v: number) => [v & 255, v >> 8 & 255], u32 = (v: number) => [v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24 & 255];
  for (const f of files) { const n = enc.encode(f.name), d = enc.encode(f.text), crc = crc32(d);
    const lh = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...n]);
    cen.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off), ...n]));
    chunks.push(lh, d); off += lh.length + d.length; }
  const csz = cen.reduce((s, x) => s + x.length, 0);
  chunks.push(...cen, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(csz), ...u32(off), 0, 0]));
  const out = new Uint8Array(chunks.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of chunks) { out.set(x, o); o += x.length; } return out;
}
