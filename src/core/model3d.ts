// Données 3D des composants à trous traversants (mm). Pur : sert à la vue 3D du circuit imprimé et à l'enveloppe du boîtier.
import type { Circuit, Part } from './circuit';
import { LIB, parseValue } from './library';
import { FOOT, boardOf, footOf, mountHoles, pads } from './pcb';

export const MM = 0.0254;           // 1 mil en mm
export const BOARD_T = 1.6;         // épaisseur du circuit imprimé
export const LEAD_OUT = 2;          // longueur de patte dépassant sous la carte
// Hauteur du composant au-dessus de la face de pose (mm), pattes comprises quand elles dominent (barrettes).
export function partHeight(p: Part): number {
  switch (p.type) {
    case 'resistor': return 3.2;
    case 'capacitor': return parseValue(p.props.capacitance || LIB.capacitor.def) >= 0.99e-6 ? 11 : 5.6;
    case 'led': return 8.8; case 'diode': return 3.4; case 'battery': return 10; case 'motor': return 10;
    case 'button': return 5.3; case 'connector4': return 11.5; case 'servo': return 11.5;
    case 'potentiometer': return 10; case 'buzzer': return 9.8; case 'relay': return 15.6; case 'dip8': return 4.6; case 'npn': return 5.6;
    default: return FOOT[p.type]?.h ?? (LIB[p.type]?.sym === 'ind' ? 10.5 : 5);
  }
}
export const COLORS_LED: Record<string, string> = { red: '#ff2a2a', green: '#28d64a', yellow: '#ffd400', orange: '#ff8c1a', blue: '#2a6bff', white: '#fff5e0' };
export interface Placed { part: Part; x: number; y: number; rot: number; flip: boolean; h: number; w: number; d: number }
// Empreinte au sol de chaque pièce placée (mm, repère carte : x à droite, y vers le bas, origine au coin).
export function placed(c: Circuit): Placed[] {
  const out: Placed[] = [];
  for (const p of c.parts) { const v = p.views.pcb, f = footOf(p); if (!v || !f) continue; const r = (((v.rot ?? 0) % 360) + 360) % 360;
    const bw = f.body.kind === 'rect' ? f.body.w : f.body.r * 2, bh = f.body.kind === 'rect' ? f.body.h : f.body.r * 2; const xs = Object.values(f.pads).map(o => Math.abs(o[0])), ys = Object.values(f.pads).map(o => Math.abs(o[1]));
    const w = Math.max(bw, 2 * Math.max(...xs)) * MM, d = Math.max(bh, 2 * Math.max(...ys)) * MM;
    out.push({ part: p, x: v.at[0] * MM, y: v.at[1] * MM, rot: r, flip: !!v.flip, h: partHeight(p), w: r % 180 ? d : w, d: r % 180 ? w : d }); }
  return out;
}
export interface Envelope { w: number; h: number; top: number; bottom: number; count: number; holes: { x: number; y: number; d: number }[] }
// Dimensions de la carte et hauteurs hors tout : au-dessus (composants dessus) et au-dessous (pattes, composants retournés).
export function envelope(c: Circuit): Envelope {
  const B = boardOf(c); const P = placed(c);
  return { w: B.w * MM, h: B.h * MM, top: Math.max(0, ...P.filter(q => !q.flip).map(q => q.h)), bottom: Math.max(P.length ? LEAD_OUT : 0, ...P.filter(q => q.flip).map(q => q.h)), count: P.length,
    holes: mountHoles(B).map(h => ({ x: h.x * MM, y: h.y * MM, d: h.d * MM })) };
}
export { FOOT, pads };
