// Noyau : modèle de circuit compatible .dez v1-3 (unités : mils). Aucune dépendance.
import { restore } from './catalog';
export type View = 'breadboard' | 'schematic' | 'pcb';
export interface Part {
  id: number; type: string; label: string;
  props: Record<string, string>;
  views: Partial<Record<View, { at: [number, number]; rot?: number; flip?: boolean; hidden?: boolean; auto?: boolean /* posé par la synchro : peut être replacé */ }>>;
}
export interface Wire {
  id: number; view: View; points: [number, number][]; layer?: 'F' | 'B'; width?: number;
  from?: { part: number; pin: string }; to?: { part: number; pin: string }; color?: string;
  lift?: number; // hauteur d'arche d'un fil de plaque en 3D (1 = normale) ; sa forme en plan : les points intermédiaires de « points »
  gen?: 'sch' | 'bb' | 'pcb'; // fil produit par la synchronisation (cavalier de plaque, fil de schéma issu de la plaque, piste routée) : recalculé quand le circuit change
}
export interface Circuit {
  format: 'designElectronics' | 'electronmouvement';
  version: number; title: string; author?: string; notes?: string;
  parts: Part[]; wires: Wire[]; nextId: number;
  [extra: string]: unknown; // champs inconnus conservés (compat. ascendante)
}

export function parseDez(text: string): Circuit {
  const d = JSON.parse(text);
  if (!d || (d.format !== 'designElectronics' && d.format !== 'electronmouvement')) throw new Error('format');
  if (!Array.isArray(d.parts)) throw new Error('parts');
  d.wires = Array.isArray(d.wires) ? d.wires : [];
  d.title ??= 'Sans titre';
  restore(d as Circuit); // pièces du catalogue : leur brochage est dans le fichier
  d.nextId ??= Math.max(0, ...[...d.parts, ...d.wires].map((x: { id: number }) => x.id)) + 1;
  return d as Circuit;
}
export const serialize = (c: Circuit) => JSON.stringify(c, null, 1);

// Opérations élémentaires partagées par l'UI, l'IA et (plus tard) MCP.
export function addPart(c: Circuit, type: string, label: string, props: Record<string, string> = {}, at: [number, number] = [0, 0]): Circuit {
  const id = c.nextId;
  return { ...c, nextId: id + 1, parts: [...c.parts, { id, type, label, props, views: { schematic: { at } } }] };
}
export function connect(c: Circuit, a: string, b: string): Circuit {
  const find = (ref: string) => {
    const [lab, pin] = ref.split('.');
    const p = c.parts.find(x => x.label === lab);
    if (!p || !pin) throw new Error('pin inconnue: ' + ref);
    return { part: p.id, pin, at: p.views.schematic?.at ?? [0, 0] as [number, number] };
  };
  const A = find(a), B = find(b), id = c.nextId;
  return { ...c, nextId: id + 1, wires: [...c.wires, { id, view: 'schematic', points: [A.at, B.at], from: { part: A.part, pin: A.pin }, to: { part: B.part, pin: B.pin } }] };
}
export function bounds(c: Circuit, view: View) {
  const pts: [number, number][] = [];
  c.parts.forEach(p => { const v = p.views[view]; if (v && !v.hidden) pts.push(v.at); });
  c.wires.filter(w => w.view === view).forEach(w => pts.push(...w.points));
  if (!pts.length) return { x: 0, y: 0, w: 1000, h: 600 };
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const pad = 400, x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) - x + pad, h: Math.max(...ys) - y + pad };
}
