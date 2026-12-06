// Fonctions partagées par les importeurs (KiCad, EasyEDA…).
import type { Circuit, Part, Wire } from '../core/circuit';
import { LIB, pinPos } from '../core/library';

export interface ImportResult { circuit: Circuit; warnings: string[]; stats: { imported: number; skipped: number; nets: number } }
export const snap = (n: number) => Math.round(n / 100) * 100;
export class DSU { p = new Map<string, string>(); find(a: string): string { if (!this.p.has(a)) this.p.set(a, a); let r = a; while (this.p.get(r) !== r) r = this.p.get(r)!; this.p.set(a, r); return r; } union(a: string, b: string) { this.p.set(this.find(a), this.find(b)); } }
export const railVoltage = (name: string): number | null => {
  const m = /^[+]?(\d+)(?:V(\d+)|\.(\d+)V?|V)?$/i.exec(name.trim()); if (!m) return null;
  return parseFloat(m[1] + '.' + (m[2] ?? m[3] ?? '0'));
};
export const isGround = (name: string) => /^(GND|GNDD|GNDA|AGND|DGND|PGND|GNDPWR|GNDS|Earth|VSS|PE)$/i.test(name.trim());
// Rotation (0/90/180/270, sens horaire, y vers le bas) dont les broches retombent au plus près des cibles (mils, relatives au centre).
export function bestRotation(type: string, targets: Record<string, [number, number]>): number {
  const d = LIB[type]; let best = 0, bc = Infinity;
  for (const r of [0, 90, 180, 270]) { let c = 0; for (const [n, t] of Object.entries(targets)) { let [x, y] = d.pins[n]; for (let i = 0; i < r / 90; i++) [x, y] = [-y, x]; c += Math.hypot(x - t[0], y - t[1]); } if (c < bc) { bc = c; best = r; } }
  return best;
}
// Fils broche à broche (chaîne) pour chaque réseau.
export function chainWires(nets: Iterable<{ part: number; pin: string }[]>, parts: Part[], nextId: { v: number }): Wire[] {
  const out: Wire[] = [];
  for (const list of nets) for (let i = 1; i < list.length; i++) {
    const A = parts.find(p => p.id === list[i - 1].part)!, B = parts.find(p => p.id === list[i].part)!;
    out.push({ id: nextId.v++, view: 'schematic', points: [pinPos(A, list[i - 1].pin) ?? [0, 0], pinPos(B, list[i].pin) ?? [0, 0]], from: list[i - 1], to: list[i] });
  }
  return out;
}
