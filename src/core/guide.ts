// Guide fil par fil sur la plaque : ce qu'il faut obtenir (schéma, ou solution de la mission) et le prochain fil à poser.
import { autoWire, holeAt, partPins, strip } from './breadboard';
import { connect, type Circuit } from './circuit';
import { MISSIONS } from './missions';

// Le schéma à réaliser : celui du circuit, complété par la solution de la mission quand elle se câble de zéro.
export function target(c: Circuit, mission?: string, upTo = Infinity): Circuit {
  const links = MISSIONS.find(m => m.id === mission)?.links; if (!links) return c;
  // les liaisons déduites de la plaque sont écartées : un fil faux doit être signalé, pas adopté
  let out: Circuit = { ...c, wires: c.wires.filter(w => !(w.view === 'schematic' && w.gen === 'bb')) };
  // la résistance n'a pas de sens : si le + de la pile est déjà sur la patte 2, la solution est retournée
  const at = (ref: string) => { const [lab, pin] = ref.split('.'); const p = c.parts.find(x => x.label === lab); return p && partPins(p).find(q => q.pin === pin)?.hole; };
  const plus = at('VCC1.+'), two = at('R1.2'); const flipped = !!plus && !!two && joined(c, plus, two);
  const turn = (ref: string) => flipped && ref.startsWith('R1.') ? 'R1.' + (ref.endsWith('1') ? '2' : '1') : ref;
  for (const [a, b] of links.slice(0, upTo)) if ([a, b].every(r => c.parts.some(p => p.label === r.split('.')[0]))) out = connect(out, turn(a), turn(b));
  return out;
}
// Deux trous reliés par la plaque (bandes et fils posés) ?
function joined(c: Circuit, a: string, b: string): boolean {
  const seen = new Set([strip(a)]); const ends = c.wires.filter(w => w.view === 'breadboard').map(w => [w.points[0], w.points[w.points.length - 1]].map(([x, y]) => holeAt(x, y)));
  for (let grew = true; grew;) { grew = false; for (const [p, q] of ends) if (p && q) for (const [i, o] of [[p, q], [q, p]]) if (seen.has(strip(i)) && !seen.has(strip(o))) { seen.add(strip(o)); grew = true; } }
  return seen.has(strip(b));
}

export interface NextWire { holes: [string, string]; pins: [string, string]; circuit: Circuit }
export function nextWire(c: Circuit, mission?: string): NextWire | null {
  // liaison après liaison, pour suivre l'ordre des étapes de la mission
  let w: Circuit['wires'][number] | undefined;
  for (let k = 1, n = MISSIONS.find(m => m.id === mission)?.links?.length ?? 1; !w && k <= n; k++) { const goal = target(c, mission, k); w = autoWire(goal).circuit.wires[goal.wires.length]; }
  if (!w) return null;
  const holes = [w.points[0], w.points[w.points.length - 1]].map(([x, y]) => holeAt(x, y)!) as [string, string];
  const pins = holes.map(h => c.parts.flatMap(p => partPins(p).filter(q => q.hole && strip(q.hole) === strip(h)).map(q => p.type === 'ground' ? p.label : `${p.label}.${q.pin}`))[0] ?? '') as [string, string];
  return { holes, pins, circuit: { ...c, nextId: c.nextId + 1, wires: [...c.wires, { id: c.nextId, view: 'breadboard', points: w.points }] } };
}
