// Points de mesure guidés : où mesurer, dans l'ordre où le courant et le signal parcourent le montage (alimentation → entrée → sortie → masse).
import type { Circuit, Part } from './circuit';
import { SUPPLY } from './boards';
import { COLS, ROWS, holeXY, partPins, strip, syncBoard } from './breadboard';
import { LIB } from './library';
import { buildNetlist } from '../sim/netlist';
import { discOf, optoOf, slotsOf } from '../sim/discrete';
import { opampOf } from '../sim/opamp';
import { regOf } from '../sim/regulator';
import { gateOf } from '../sim/gates';

export type PointKind = 'supply' | 'input' | 'stage' | 'output' | 'ground';
export interface GuidePoint {
  n: number; kind: PointKind; step: number /* numéro d'étape parmi les points « stage » */;
  pin: string /* « pièce.broche » qui sert à lire la tension et à situer le point */; pins: string[] /* toutes les broches de ce nœud */; names: string[] /* « R1.2 » */;
  from?: number /* n du point qui alimente celui-ci */;
}

type Edge = [number, number];
const MAX_STAGES = 4, MAX_OUT = 3, MAX_IN = 2;

// Sens de propagation à travers une pièce : [de, vers] par nom de broche. Les composants passifs conduisent dans les deux sens.
function links(p: Part): [string, string][] {
  const pins = Object.keys(LIB[p.type].pins);
  const both = (a: string, b: string): [string, string][] => [[a, b], [b, a]];
  if (p.type === 'npn') return [['B', 'C'], ['B', 'E'], ...both('C', 'E')];
  if (p.type === 'relay') return [...both('A1', 'A2'), ['A1', 'NO'], ['A1', 'NC'], ...both('COM', 'NO'), ...both('COM', 'NC')];
  if (p.type === 'dip8') return p.props.model === 'NE555' ? [['2', '3'], ['6', '3'], ...both('6', '7'), ...both('2', '6')] : [];
  if (LIB[p.type].kind === 'M' || LIB[p.type].kind === 'N' || LIB[p.type].kind === 'V' || LIB[p.type].kind === 'G') return [];
  if (LIB[p.type].kind === 'P') {
    const reg = regOf(p); if (reg) return [[reg.in, reg.out]];
    const gate = gateOf(p); if (gate) return gate.units.flatMap(u => u.in.map((i): [string, string] => [i, u.out]));
    const op = opampOf(p); if (op) return op.units.flatMap((u): [string, string][] => [[u.p, u.o], [u.n, u.o]]);
    const opto = optoOf(p); if (opto) return [[opto.a, opto.c], [opto.a, opto.e], ...both(opto.a, opto.k)];
    const d = discOf(p);
    if (d && (d.t === 'Q' || d.t === 'F' || (d.t === 'THY' && d.gate))) { const [g, a, b] = slotsOf(p); return [[g, a], [g, b], ...both(a, b)]; }
  }
  return pins.flatMap(a => pins.filter(b => b !== a).map((b): [string, string] => [a, b]));
}
const LOAD = new Set(['led', 'buzzer', 'motor', 'relay', 'servo']);

// c : circuit dont les fils de schéma décrivent les liaisons (pour la plaque : deriveFromBoard). gen : broche où le générateur injecte.
export function guidePoints(c: Circuit, gen?: string | null): GuidePoint[] {
  let pinNode: Map<string, number>; try { pinNode = buildNetlist(c).pinNode; } catch { return []; }
  const parts = c.parts.filter(p => LIB[p.type]);
  const node = (p: Part, pin: string) => pinNode.get(`${p.id}.${pin}`);
  const members = new Map<number, { key: string; part: Part; pin: string }[]>();
  const wired = new Set(c.wires.flatMap(w => w.view === 'schematic' ? [w.from, w.to].flatMap(e => e ? [`${e.part}.${e.pin}`] : []) : []));
  for (const p of parts) for (const pin of Object.keys(LIB[p.type].pins)) { const n = node(p, pin); if (n !== undefined) members.set(n, [...(members.get(n) ?? []), { key: `${p.id}.${pin}`, part: p, pin }]); }
  const live = (n: number | undefined): n is number => n !== undefined && (members.get(n)?.some(m => wired.has(m.key)) ?? false);
  const hasGround = parts.some(p => p.type === 'ground' || LIB[p.type].kind === 'M');

  // alimentations : borne + des piles, broches 3V3 / 5V des cartes
  const supplies: number[] = [];
  for (const p of parts) for (const pin of Object.keys(LIB[p.type].pins)) {
    const n = node(p, pin); if (((p.type === 'battery' && pin === '+') || (LIB[p.type].kind === 'M' && pin in SUPPLY)) && live(n) && n !== 0 && !supplies.includes(n)) supplies.push(n);
  }
  const ground = hasGround ? 0 : parts.flatMap(p => p.type === 'battery' ? [node(p, '-')] : []).find(live);
  const rail = (n: number) => n === ground || supplies.includes(n);
  const signal = (n: number | undefined): n is number => live(n) && !rail(n);

  const edges: Edge[] = [];
  for (const p of parts) for (const [a, b] of links(p)) { const x = node(p, a), y = node(p, b); if (x !== undefined && y !== undefined && x !== y) edges.push([x, y]); }

  // entrées : générateur ; sinon boutons, curseurs, capteurs ; sinon le nœud de temporisation d'un NE555, puis les sorties des cartes
  const pick = (list: (number | undefined)[]) => [...new Set(list.filter(signal))];
  const gn = gen ? pinNode.get(gen) : undefined;
  let inputs = pick([gn]);
  if (!inputs.length) inputs = pick(parts.flatMap(p => p.type === 'button' ? [node(p, '1'), node(p, '2')] : p.type === 'potentiometer' ? [node(p, '2')]
    : LIB[p.type].kind === 'N' ? Object.keys(LIB[p.type].pins).filter(k => !/^(VCC|GND|VIN)/i.test(k)).map(k => node(p, k)) : p.type === 'connector4' ? Object.keys(LIB[p.type].pins).map(k => node(p, k)) : []));
  if (!inputs.length) inputs = pick(parts.flatMap(p => p.type === 'dip8' && p.props.model === 'NE555' ? [node(p, '2'), node(p, '6')] : []));
  if (!inputs.length) inputs = pick(parts.flatMap(p => LIB[p.type].kind === 'M' ? Object.keys(LIB[p.type].pins).map(k => node(p, k)) : []));
  inputs = inputs.slice(0, MAX_IN);

  // parcours en largeur ; sans entrée identifiée, on part de l'alimentation (montage en continu : le trajet du courant)
  const dist = new Map<number, number>(), parent = new Map<number, number>(); const queue: number[] = [];
  const reach = (n: number, d: number, from?: number) => { if (dist.has(n)) return; dist.set(n, d); if (from !== undefined) parent.set(n, from); queue.push(n); };
  const walk = () => { while (queue.length) { const x = queue.shift()!; for (const [a, b] of edges) if (a === x && signal(b)) reach(b, dist.get(x)! + 1, x); } };
  inputs.forEach(n => reach(n, 0)); walk();
  for (const s of supplies) for (const [a, b] of edges) if (a === s && signal(b)) reach(b, 1, s); // branches alimentées mais pas commandées par une entrée
  walk();
  for (const n of members.keys()) if (signal(n)) reach(n, 99);

  const loads = new Set(parts.flatMap(p => LOAD.has(p.type) ? Object.keys(LIB[p.type].pins).filter(k => p.type !== 'servo' || k === 'SIG').filter(k => p.type !== 'relay' || k !== 'NC').map(k => node(p, k)) : []).filter(signal));
  const order = [...dist.keys()].sort((a, b) => dist.get(a)! - dist.get(b)!);
  let outputs = order.filter(n => loads.has(n) && !inputs.includes(n));
  if (!outputs.length) outputs = order.filter(n => !inputs.includes(n)).slice(-1);
  outputs = outputs.slice(-MAX_OUT);
  const stages = order.filter(n => dist.get(n)! < 99 && !inputs.includes(n) && !outputs.includes(n)).slice(0, MAX_STAGES); // 99 : nœud hors du trajet (découplage)

  const chosen: [number, PointKind][] = [...supplies.slice(0, 2).map((n): [number, PointKind] => [n, 'supply']), ...inputs.map((n): [number, PointKind] => [n, 'input']),
    ...stages.map((n): [number, PointKind] => [n, 'stage']), ...outputs.map((n): [number, PointKind] => [n, 'output']), ...(live(ground) ? [[ground, 'ground'] as [number, PointKind]] : [])];
  const num = new Map(chosen.map(([n], i) => [n, i + 1])); let step = 0;
  return chosen.map(([n, kind], i) => {
    const m = members.get(n)!.filter(q => q.part.type !== 'ground');
    const first = m.find(q => wired.has(q.key)) ?? m[0] ?? members.get(n)![0];
    let from = kind === 'supply' || kind === 'input' ? undefined : parent.get(n); while (from !== undefined && !num.has(from)) from = parent.get(from);
    if (kind === 'ground') from = outputs[outputs.length - 1]; // le courant revient à la masse depuis la sortie
    return { n: i + 1, kind, step: kind === 'stage' ? ++step : 0, pin: first.key, pins: members.get(n)!.map(q => q.key), names: m.map(q => `${q.part.label}.${q.pin}`), from: from === undefined ? undefined : num.get(from) };
  });
}

// Étiquettes sans chevauchement : par ordre de priorité, chacune prend la première place libre ([x, y] : centre) ; -1 si aucune (elle est masquée).
export interface Box { x: number; y: number; w: number; h: number }
export function placeLabels(items: { w: number; h: number; at: [number, number][]; force?: boolean }[], busy: Box[] = []): number[] {
  const taken = [...busy];
  const hit = (a: Box) => taken.some(b => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h);
  return items.map(({ w, h, at, force }) => {
    let i = at.findIndex(([x, y]) => !hit({ x, y, w, h })); if (i < 0 && force) i = 0;
    if (i >= 0) taken.push({ x: at[i][0], y: at[i][1], w, h });
    return i;
  });
}

// Trou libre de la plaque relié au point (pour y poser une sonde sans cacher un composant) ; à défaut, le trou de la broche.
export function pointHole(c: Circuit, pins: string[]): string | null {
  syncBoard(c);
  const placed = c.parts.flatMap(p => partPins(p).map(q => ({ key: `${p.id}.${q.pin}`, hole: q.hole, type: p.type })));
  const mine = placed.filter(q => q.hole && pins.includes(q.key)); const at = (mine.find(q => q.type !== 'ground') ?? mine[0])?.hole; if (!at) return null;
  if (at.startsWith('m:')) return at; // broche d'une carte posée à côté
  const used = new Set(placed.map(q => q.hole));
  for (const w of c.wires) if (w.view === 'breadboard') for (const [x, y] of [w.points[0], w.points[w.points.length - 1]]) for (const [r, ry] of ROWS) if (Math.abs(y - ry) <= 50) used.add(`${Math.round(x / 100)}:${r}`);
  const strips = new Set(mine.map(q => strip(q.hole!))); const [ax, ay] = holeXY(at);
  const free = ROWS.flatMap(([r]) => Array.from({ length: COLS }, (_, col) => `${col}:${r}`)).filter(h => strips.has(strip(h)) && !used.has(h));
  const far = (h: string) => { const [x, y] = holeXY(h); return Math.hypot(x - ax, y - ay); };
  return free.sort((a, b) => far(a) - far(b))[0] ?? at;
}
