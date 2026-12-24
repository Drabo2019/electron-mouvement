// Ce que la plaque permet de montrer : tension de chaque bande, courant dans chaque fil, ampèremètre inséré entre deux trous.
import type { Circuit, Wire } from './circuit';
import { boardUnion, holeAt, isModule, partPins, pinAtHole, strip, syncBoard } from './breadboard';

// tension de la bande d'un trou (undefined : rien n'y est relié)
export function stripVolts(c: Circuit, pinV: Record<string, number>): (hole: string) => number | undefined {
  syncBoard(c); const u = boardUnion(c); const v = new Map<string, number>();
  for (const p of c.parts) for (const q of partPins(p)) { const x = pinV[`${p.id}.${q.pin}`]; if (q.hole && x !== undefined) v.set(u.f(strip(q.hole)), x); }
  return hole => v.get(u.f(strip(hole)));
}

// Pièces à deux pattes dont on connaît le courant : + quand il traverse de la 1re broche vers la 2e (pile : quand elle débite par son +).
const TWO: Record<string, [string, string, number]> = { resistor: ['1', '2', 1], led: ['A', 'K', 1], diode: ['A', 'K', 1], capacitor: ['1', '2', 1], battery: ['+', '-', -1] };
// Courant de chaque fil (A, positif de points[0] vers le dernier point). Calculable quand les fils d'un réseau forment un arbre
// et que toutes les pièces du réseau sont connues ; sinon le fil est absent (on n'invente rien).
export function wireCurrents(c: Circuit, iElem: Record<string, number>): Map<number, number> {
  syncBoard(c);
  const at = (p: number[]) => holeAt(p[0], p[1]);
  const wires = c.wires.filter(w => w.view === 'breadboard').flatMap((w: Wire) => { const a = at(w.points[0]), b = at(w.points[w.points.length - 1]); return a && b ? [{ id: w.id, a: strip(a), b: strip(b) }] : []; });
  const inj = new Map<string, number>(); const unknown = new Set<string>();
  const add = (s: string, x: number) => inj.set(s, (inj.get(s) ?? 0) + x);
  for (const p of c.parts) {
    if (p.type === 'ground') continue; const t = TWO[p.type];
    for (const q of partPins(p)) if (q.hole) {
      const i = iElem[p.label];
      if (!t || isModule(p) || i === undefined) { unknown.add(strip(q.hole)); continue; }
      add(strip(q.hole), (q.pin === t[0] ? -1 : 1) * t[2] * i);
    }
  }
  const out = new Map<number, number>();
  for (const w of wires) {
    const seen = new Set([w.a]), todo = [w.a];
    while (todo.length) { const s = todo.pop()!; for (const o of wires) if (o.id !== w.id) for (const [x, y] of [[o.a, o.b], [o.b, o.a]]) if (x === s && !seen.has(y)) { seen.add(y); todo.push(y); } }
    if (seen.has(w.b) || [...seen].some(s => unknown.has(s))) continue;
    out.set(w.id, [...seen].reduce((sum, s) => sum + (inj.get(s) ?? 0), 0));
  }
  return out;
}

// Ampèremètre : une résistance de 0,1 Ω entre les réseaux des deux pointes. null tant que les deux pointes ne touchent rien.
export const SHUNT = 'A·DMM';
export function withAmmeter(source: Circuit, board: Circuit, red?: string, black?: string): Circuit | null {
  const a = red ? pinAtHole(board, red) : null, b = black ? pinAtHole(board, black) : null; if (!a || !b) return null;
  const ref = (k: string) => ({ part: parseInt(k), pin: k.slice(k.indexOf('.') + 1) });
  const id = source.nextId + 1000;
  return { ...source, nextId: id + 3, parts: [...source.parts, { id, type: 'resistor', label: SHUNT, props: { resistance: '0.1' }, views: {} }], wires: [...source.wires,
    { id: id + 1, view: 'schematic', points: [[0, 0], [0, 0]], from: ref(a), to: { part: id, pin: '1' } },
    { id: id + 2, view: 'schematic', points: [[0, 0], [0, 0]], from: { part: id, pin: '2' }, to: ref(b) }] };
}
