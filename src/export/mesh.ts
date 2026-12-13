// Formats d'échange 3D à partir de triangles (mm, repère CAO z vers le haut) : STL binaire, 3MF, OBJ, volume. Aucune dépendance.
import { zip } from './gerber';
export interface Mesh { name: string; tri: Float32Array } // tri : 9 nombres par triangle (3 sommets xyz)

export const triCount = (m: Mesh) => m.tri.length / 9;
// Volume en mm³ (somme des volumes signés des tétraèdres) : valable pour une surface fermée.
export function volume(m: Mesh): number { let v = 0; const t = m.tri; for (let i = 0; i < t.length; i += 9) v += (t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6])) / 6; return Math.abs(v); }
export function bounds(m: Mesh) { const b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }; for (let i = 0; i < m.tri.length; i++) { const a = i % 3; b.min[a] = Math.min(b.min[a], m.tri[i]); b.max[a] = Math.max(b.max[a], m.tri[i]); } return b; }
export const place = (m: Mesh, dx: number, dy: number, dz: number, flipX = false): Mesh => { const t = new Float32Array(m.tri.length); for (let i = 0; i < t.length; i += 9) for (let k = 0; k < 3; k++) { const o = i + k * 3; t[o] = m.tri[o] + dx; t[o + 1] = m.tri[o + 1] + dy; t[o + 2] = m.tri[o + 2] + dz; } return flipX ? flip(m, dx, dy, dz) : { name: m.name, tri: t }; };
// retournement du couvercle : rotation de 180° autour de l'axe x (z → −z, y → −y), puis translation ; l'ordre des sommets est conservé (rotation propre)
function flip(m: Mesh, dx: number, dy: number, dz: number): Mesh { const t = new Float32Array(m.tri.length); for (let i = 0; i < t.length; i += 3) { t[i] = m.tri[i] + dx; t[i + 1] = -m.tri[i + 1] + dy; t[i + 2] = -m.tri[i + 2] + dz; } return { name: m.name, tri: t }; }
export const merge = (name: string, ms: Mesh[]): Mesh => { const n = ms.reduce((s, m) => s + m.tri.length, 0), t = new Float32Array(n); let o = 0; for (const m of ms) { t.set(m.tri, o); o += m.tri.length; } return { name, tri: t }; };

export function stl(m: Mesh): Uint8Array {
  const n = triCount(m); const buf = new ArrayBuffer(84 + n * 50); const dv = new DataView(buf); const head = new TextEncoder().encode(('Electron Mouvement ' + m.name).slice(0, 79)); new Uint8Array(buf).set(head, 0); dv.setUint32(80, n, true);
  for (let i = 0; i < n; i++) { const t = m.tri, o = i * 9; const ux = t[o + 3] - t[o], uy = t[o + 4] - t[o + 1], uz = t[o + 5] - t[o + 2], vx = t[o + 6] - t[o], vy = t[o + 7] - t[o + 1], vz = t[o + 8] - t[o + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const p = 84 + i * 50;
    dv.setFloat32(p, nx, true); dv.setFloat32(p + 4, ny, true); dv.setFloat32(p + 8, nz, true); for (let k = 0; k < 9; k++) dv.setFloat32(p + 12 + k * 4, t[o + k], true); dv.setUint16(p + 48, 0, true); }
  return new Uint8Array(buf);
}
export function obj(ms: Mesh[]): string {
  const out = ['# Electron Mouvement (mm)']; let base = 1;
  for (const m of ms) { out.push('o ' + m.name); const map = new Map<string, number>(); const idx: number[] = [];
    for (let i = 0; i < m.tri.length; i += 3) { const k = `${m.tri[i].toFixed(4)} ${m.tri[i + 1].toFixed(4)} ${m.tri[i + 2].toFixed(4)}`; let j = map.get(k); if (j === undefined) { j = map.size; map.set(k, j); out.push('v ' + k); } idx.push(j + base); }
    for (let i = 0; i < idx.length; i += 3) out.push(`f ${idx[i]} ${idx[i + 1]} ${idx[i + 2]}`); base += map.size; }
  return out.join('\n') + '\n';
}
export function threeMf(ms: Mesh[]): Uint8Array {
  const objs = ms.map((m, n) => { const map = new Map<string, number>(); const vs: string[] = [], ts: string[] = []; const id: number[] = [];
    for (let i = 0; i < m.tri.length; i += 3) { const k = `${m.tri[i].toFixed(4)}|${m.tri[i + 1].toFixed(4)}|${m.tri[i + 2].toFixed(4)}`; let j = map.get(k); if (j === undefined) { j = map.size; map.set(k, j); const [x, y, z] = k.split('|'); vs.push(`<vertex x="${x}" y="${y}" z="${z}"/>`); } id.push(j); }
    for (let i = 0; i < id.length; i += 3) if (id[i] !== id[i + 1] && id[i + 1] !== id[i + 2] && id[i] !== id[i + 2]) ts.push(`<triangle v1="${id[i]}" v2="${id[i + 1]}" v3="${id[i + 2]}"/>`);
    return `<object id="${n + 1}" name="${m.name}" type="model"><mesh><vertices>${vs.join('')}</vertices><triangles>${ts.join('')}</triangles></mesh></object>`; });
  const model = `<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">Electron Mouvement</metadata><resources>${objs.join('')}</resources><build>${ms.map((_, n) => `<item objectid="${n + 1}"/>`).join('')}</build></model>`;
  return zip([
    { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>' },
    { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>' },
    { name: '3D/3dmodel.model', text: model }]);
}
