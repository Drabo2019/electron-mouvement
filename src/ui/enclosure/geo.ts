// Géométrie réelle du boîtier : unions et soustractions booléennes (three-bvh-csg) à partir des primitives de core/enclosure.ts. Repère CAO (z vers le haut).
import * as THREE from 'three';
import { ADDITION, Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import type { Prim } from '../../core/enclosure';
import type { Mesh } from '../../export/mesh';

function geoOf(q: Prim): THREE.BufferGeometry {
  if (q.kind === 'box') { const s = q.max.map((v, i) => v - q.min[i]); const g = new THREE.BoxGeometry(s[0], s[1], s[2]); g.translate(q.min[0] + s[0] / 2, q.min[1] + s[1] / 2, q.min[2] + s[2] / 2); return g; }
  if (q.kind === 'rbox') { const w = q.max[0] - q.min[0], d = q.max[1] - q.min[1], r = Math.max(0.01, Math.min(q.r, w / 2 - 0.01, d / 2 - 0.01)); const sh = new THREE.Shape();
    sh.moveTo(r, 0); sh.lineTo(w - r, 0); sh.absarc(w - r, r, r, -Math.PI / 2, 0, false); sh.lineTo(w, d - r); sh.absarc(w - r, d - r, r, 0, Math.PI / 2, false); sh.lineTo(r, d); sh.absarc(r, d - r, r, Math.PI / 2, Math.PI, false); sh.lineTo(0, r); sh.absarc(r, r, r, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(sh, { depth: q.max[2] - q.min[2], bevelEnabled: false, curveSegments: 10 }); g.translate(q.min[0], q.min[1], q.min[2]); return g; }
  const g = new THREE.CylinderGeometry(q.r, q.r, q.len, 40, 1); if (q.axis === 'z') g.rotateX(Math.PI / 2); else if (q.axis === 'x') g.rotateZ(Math.PI / 2); g.translate(...q.c); return g;
}
const clean = (g: THREE.BufferGeometry) => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.clearGroups(); return g; };
export function solid(prims: Prim[]): THREE.BufferGeometry {
  const ev = new Evaluator(); ev.attributes = ['position', 'normal']; ev.useGroups = false; let acc: Brush | null = null;
  for (const q of prims) { const b = new Brush(clean(geoOf(q))); b.updateMatrixWorld(); acc = acc ? ev.evaluate(acc, b, q.op === 'add' ? ADDITION : SUBTRACTION) : b; }
  const g = acc!.geometry.clone(); g.computeBoundingBox(); return g;
}
export function toMesh(name: string, g: THREE.BufferGeometry): Mesh {
  const p = g.attributes.position, ix = g.index; const n = ix ? ix.count : p.count; const t = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = ix ? ix.getX(i) : i; t[i * 3] = p.getX(v); t[i * 3 + 1] = p.getY(v); t[i * 3 + 2] = p.getZ(v); }
  return { name, tri: t };
}
// contour d'un volume de coupe, pour l'afficher en fil de fer
export const outline = (q: Prim) => new THREE.EdgesGeometry(geoOf(q), 20);
