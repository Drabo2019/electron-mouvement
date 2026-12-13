// Synchronisation des trois vues : le schéma, la plaque d'essai et le circuit imprimé décrivent le même circuit.
// Ce que l'utilisateur construit dans une vue apparaît dans les deux autres (pièces, liaisons, pistes) ; seuls les fils « gen » sont recalculés,
// ce qui a été tracé à la main n'est jamais touché. Aucune dépendance : pur, rapide (appelé à chaque modification).
import { autoPlace as bbPlace, autoWire as bbWire, linkFromBoard, onBreadboard } from './breadboard';
import type { Circuit, Part, View } from './circuit';
import { LIB } from './library';
import { FOOT, fitBoard, footOf, hasFoot, schNet, viasOf, type Via } from './pcb';

type Pt = [number, number];
// Empreinte des réseaux du circuit : change dès qu'une liaison est ajoutée, retirée ou qu'une pièce apparaît ou disparaît.
export function netSig(c: Circuit): string {
  const net = schNet(c); const groups = new Map<string, string[]>();
  for (const p of c.parts) { const pins = new Set([...Object.keys(LIB[p.type]?.pins ?? {}), ...Object.keys(footOf(p)?.pads ?? {}).map(k => k.replace(/b$/, ''))]);
    for (const pin of pins) { const k = `${p.id}.${pin}`, r = net(k); groups.set(r, [...(groups.get(r) ?? []), k]); } }
  return [...groups.values()].filter(g => g.length > 1).map(g => g.sort().join(',')).sort().join(';');
}

// ─── Placement automatique sur la carte ─────────────────────────────────────────
const MARGIN = 100, ROW_GAP = 100;
const box = (p: Part): { w: number; h: number } => { const f = FOOT[p.type]; const xs = Object.values(f.pads).map(o => Math.abs(o[0])), ys = Object.values(f.pads).map(o => Math.abs(o[1]));
  const bw = f.body.kind === 'rect' ? f.body.w / 2 : f.body.r, bh = f.body.kind === 'rect' ? f.body.h / 2 : f.body.r; const pr = (f.d ?? 60) / 2;
  return { w: 2 * Math.max(bw, ...xs.map(x => x + pr)), h: 2 * Math.max(bh, ...ys.map(y => y + pr)) }; };
// Ordre par voisinage dans le schéma : les pièces reliées entre elles se retrouvent côte à côte.
function order(c: Circuit, list: Part[]): Part[] {
  const net = schNet(c); const nets = (p: Part) => new Set(Object.keys(FOOT[p.type]?.pads ?? {}).map(k => net(`${p.id}.${k.replace(/b$/, '')}`)));
  const rest = [...list], out: Part[] = []; if (!rest.length) return out; out.push(rest.shift()!);
  while (rest.length) { const seen = new Set(out.slice(-3).flatMap(p => [...nets(p)])); let best = 0, bs = -1;
    rest.forEach((p, i) => { const s = [...nets(p)].filter(n => seen.has(n)).length; if (s > bs) { bs = s; best = i; } }); out.push(rest.splice(best, 1)[0]); }
  return out;
}
// Place les pièces sans position (ou posées par la synchro) en rangées. Les pièces déplacées à la main restent où elles sont.
export function placeParts(c: Circuit): Circuit {
  const todo = c.parts.filter(p => hasFoot(p) && (!p.views.pcb || p.views.pcb.auto)); if (!todo.some(p => !p.views.pcb)) return c;
  const manualTracks = c.wires.some(w => w.view === 'pcb' && !w.gen);
  const fixed = c.parts.filter(p => hasFoot(p) && p.views.pcb && !p.views.pcb.auto);
  const redo = manualTracks ? todo.filter(p => !p.views.pcb) : todo; // des pistes tracées à la main : on ne déplace que les nouvelles pièces
  const keep = c.parts.filter(p => hasFoot(p) && p.views.pcb && !redo.includes(p));
  const rects = keep.map(p => { const b = box(p), [x, y] = p.views.pcb!.at; const r = (p.views.pcb!.rot ?? 0) % 180 ? { w: b.h, h: b.w } : b; return { x0: x - r.w / 2, x1: x + r.w / 2, y0: y - r.h / 2, y1: y + r.h / 2 }; });
  const list = order(c, redo); const area = list.reduce((s, p) => { const b = box(p); return s + (b.w + MARGIN) * (b.h + ROW_GAP); }, 0);
  const width = Math.max(1400, Math.ceil(Math.sqrt(area * 1.7) / 100) * 100); const pos = new Map<number, Pt>();
  const free = (x0: number, y0: number, w: number, h: number) => !rects.some(r => x0 < r.x1 + MARGIN && x0 + w > r.x0 - MARGIN && y0 < r.y1 + ROW_GAP && y0 + h > r.y0 - ROW_GAP);
  for (const p of list) { const b = box(p); let done = false;
    for (let y = 350; !done; y += 50) for (let x = 350; x + b.w <= width + 350; x += 50) if (free(x, y, b.w, b.h)) { const cx = Math.round((x + b.w / 2) / 50) * 50, cy = Math.round((y + b.h / 2) / 50) * 50; pos.set(p.id, [cx, cy]); rects.push({ x0: cx - b.w / 2, x1: cx + b.w / 2, y0: cy - b.h / 2, y1: cy + b.h / 2 }); done = true; break; } }
  const parts = c.parts.map(p => pos.has(p.id) ? { ...p, views: { ...p.views, pcb: { at: pos.get(p.id)!, rot: 0, auto: true } } } : p);
  let out: Circuit = { ...c, parts };
  if (!(c.board as { custom?: boolean } | undefined)?.custom) out = fitBoard(out);
  return out;
}
// Retire les pistes et vias posés par le routeur (les tracés à la main restent).
export const stripGen = (c: Circuit): Circuit => {
  const wires = c.wires.filter(w => !(w.view === 'pcb' && w.gen === 'pcb')); const vias = viasOf(c).filter(v => !(v as Via & { gen?: string }).gen);
  return wires.length === c.wires.length && vias.length === viasOf(c).length ? c : { ...c, wires, vias };
};

const wantsSync = (c: Circuit) => netSig(c) !== c.netSig || c.parts.some(p => (onBreadboard(p) && !p.views.breadboard) || (hasFoot(p) && !p.views.pcb));
// Point d'entrée : à appeler après chaque modification faite dans la vue « from ».
export function sync(c0: Circuit, from: View): Circuit {
  if (from === 'pcb') return c0;
  let c = from === 'breadboard' ? linkFromBoard(c0) : c0; if (!wantsSync(c)) return c;
  const sig = netSig(c); const changed = sig !== c.netSig;
  if (from === 'schematic') {
    if (changed) c = { ...c, wires: c.wires.filter(w => !(w.view === 'breadboard' && w.gen === 'sch')) };
    const placed = bbPlace(c).circuit; c = bbWire(placed).circuit;
  }
  if (changed) c = stripGen(c);
  c = placeParts(c);
  return { ...c, netSig: sig };
}
