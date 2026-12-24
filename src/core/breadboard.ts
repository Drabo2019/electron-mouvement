// Plaque d'essai : géométrie, connectivité, comparaison avec le schéma, placement et câblage automatiques. Unités : mils (pas de 100).
import type { Circuit, Part, Wire } from './circuit';
import { isGnd } from './boards';
import { LIB, canonPin, npnOf, pinPos } from './library';
import { SENSORS } from './sensors';

// Tailles de plaque (colonnes) et support : « bb » = plaque sans soudure à bandes de 5 trous, « cu » = plaque cuivrée sans soudure (plots isolés + plan de masse).
export const SIZES = { mini: 17, half: 30, full: 63, xl: 126 } as const; export type Size = keyof typeof SIZES; export type Sub = 'bb' | 'cu';
export let COLS = 30; export let SUB: Sub = 'bb';
// À appeler avant toute lecture de la plaque d'un circuit : fixe la taille et le support courants d'après circuit.bench.
export function syncBoard(c: object) { const b = ((c as { bench?: unknown }).bench ?? {}) as { size?: Size; sub?: Sub }; COLS = SIZES[b.size ?? 'half'] ?? 30; SUB = b.sub === 'cu' ? 'cu' : 'bb'; }
export const ROWS: [string, number][] = [['T+', 0], ['T-', 100], ['a', 300], ['b', 400], ['c', 500], ['d', 600], ['e', 700], ['f', 900], ['g', 1000], ['h', 1100], ['i', 1200], ['j', 1300], ['B+', 1500], ['B-', 1600]];
const rowY = (k: string) => ROWS.find(r => r[0] === k)![1];
const isRail = (k: string) => k[0] === 'T' || k[0] === 'B';
// Broche d'une carte posée à côté de la plaque : « m:x:y:pièce.broche ».
export const holeXY = (h: string): [number, number] => { const [c, r, y] = h.split(':'); return c === 'm' ? [+r, +y] : [+c * 100, rowY(r)]; };
export function holeAt(x: number, y: number): string | null {
  const c = Math.round(x / 100); if (c < 0 || c >= COLS || Math.abs(x - c * 100) > 50) return null;
  const r = ROWS.find(([, ry]) => Math.abs(y - ry) <= 50); return r ? `${c}:${r[0]}` : null;
}
export const strip = (h: string) => { const [c, r, , k] = h.split(':'); return c === 'm' ? 'mod:' + k : isRail(r) ? (SUB === 'cu' && r[1] === '-' ? 'rail:GND' : 'rail:' + r) : SUB === 'cu' ? 'pad:' + h : `${c}:${'abcde'.includes(r) ? 't' : 'b'}`; };
const stripHoles = (s: string): string[] => s.startsWith('pad:') ? [s.slice(4)] : s === 'rail:GND' ? Array.from({ length: COLS }, (_, c) => [`${c}:T-`, `${c}:B-`]).flat() : s.startsWith('rail:') ? Array.from({ length: COLS }, (_, c) => `${c}:${s.slice(5)}`) : (() => { const [c, h] = s.split(':'); return ('t' === h ? 'abcde' : 'fghij').split('').map(r => `${c}:${r}`); })();

export const onBreadboard = (p: Part) => !!LIB[p.type];
// Les cartes ne s'enfichent pas : elles sont posées à gauche de la plaque et reliées par des fils à leurs broches.
export const isModule = (p: Part) => LIB[p.type]?.kind === 'M';
const MOD_STEP = 1000, MOD_X = -800, MOD_Y = 500;
export const GAP_Y = 800; // milieu de la rainure : un circuit DIP s'y pose à cheval (rangées e et f)
const pinCount = (p: Part) => Object.keys(LIB[p.type]?.pins ?? {}).length;
// pièce du catalogue à 4 broches ou plus : posée comme un boîtier DIP ; à 3 broches : en ligne, comme un transistor
const catDip = (p: Part) => LIB[p.type]?.kind === 'P' && pinCount(p) >= 4;
export const isMulti = (p: Part) => ['X', 'S', 'Q', 'K', 'T', 'N'].includes(LIB[p.type]?.kind) || (LIB[p.type]?.kind === 'P' && pinCount(p) >= 3);
export const straddles = (p: Part) => p.type === 'dip8' || p.type === 'button' || catDip(p);
// milieu horizontal d'un boîtier, par rapport à « at » : centre du demi-tour
export const midX = (p: Part) => LIB[p.type]?.kind === 'N' ? (pinCount(p) % 2 ? 0 : 50) : catDip(p) ? (Math.ceil(pinCount(p) / 2) - 3) * 50 : LIB[p.type]?.kind === 'X' ? 50 : 0;
// Pièces à plusieurs broches : 4 colonnes à partir de « at » (-100 à +200). DIP : 1 à 4 en bas, 5 à 8 en haut ; rot 180 : demi-tour.
function multiPins(p: Part): [string, number, number][] {
  // poussoir à cheval sur la rainure : les deux broches d'une même colonne sont reliées dans le boîtier
  if (p.type === 'button') return [['1', 0, -100], ['1', 0, 100], ['2', 200, -100], ['2', 200, 100]];
  // relais : ses pattes ne sont pas au pas de la plaque, on le raccorde par 5 fils sur des colonnes voisines
  if (p.type === 'relay') return Object.keys(LIB.relay.pins).map((pin, i) => [pin, (i - 2) * 100, 0]);
  const flip = ((((p.views.breadboard?.rot ?? 0) % 360) + 360) % 360) >= 180;
  // module : sa barrette s'enfiche en ligne, un trou par broche
  if (LIB[p.type].kind === 'N') { const names = Object.keys(LIB[p.type].pins), n = names.length; return names.map((pin, i) => [pin, ((flip ? n - 1 - i : i) - Math.floor((n - 1) / 2)) * 100, 0]); }
  if (LIB[p.type].kind === 'P') {
    const names = Object.keys(LIB[p.type].pins), n = names.length, h = Math.ceil(n / 2);
    if (n === 3) return names.map((pin, i) => [pin, (flip ? 1 - i : i - 1) * 100, 0]);
    return names.map((pin, i) => { const x = (i < h ? i : n - 1 - i) * 100 - 100, y = i < h ? 100 : -100; return flip ? [pin, (h - 3) * 100 - x, -y] : [pin, x, y]; });
  }
  // transistor : 3 colonnes voisines, dans l'ordre des pattes du modèle
  if (p.type === 'npn') return [...npnOf(p).order].map((pin, i) => [pin, (flip ? 1 - i : i - 1) * 100, 0]);
  return Object.keys(LIB[p.type].pins).map((pin, i) => { let x = (i < 4 ? i : 7 - i) * 100 - 100, y = p.type === 'dip8' ? (i < 4 ? 100 : -100) : 0; if (flip) [x, y] = [100 - x, 0 - y]; return [pin, x, y]; });
}
// Jambes d'une pièce sur la plaque : 1re broche à gauche, 2e à droite (rot 90 : verticales).
export function partPins(p: Part): { pin: string; x: number; y: number; hole: string | null }[] {
  const v = p.views.breadboard, d = LIB[p.type]; if (!v || !onBreadboard(p)) return [];
  if (isModule(p)) return Object.entries(d.pins).map(([pin, [x, y]]) => { const X = v.at[0] + x, Y = v.at[1] + y; return { pin, x: X, y: Y, hole: `m:${X}:${Y}:${p.id}.${pin}` }; });
  if (isMulti(p)) return multiPins(p).map(([pin, x, y]) => { const X = v.at[0] + x, Y = v.at[1] + y; return { pin, x: X, y: Y, hole: holeAt(X, Y) }; });
  const names = Object.keys(d.pins); const r = (((v.rot ?? 0) % 360) + 360) % 360;
  return names.map((pin, i) => { let [x, y] = names.length === 1 ? [0, 0] : i === 0 ? [-200, 0] : [200, 0]; for (let k = 0; k < r / 90; k++) [x, y] = [-y, x]; const X = v.at[0] + x, Y = v.at[1] + y; return { pin, x: X, y: Y, hole: holeAt(X, Y) }; });
}
// trou ou broche de carte sous un point
const holeUnder = (c: Circuit, [x, y]: [number, number]) => holeAt(x, y) ?? c.parts.filter(isModule).flatMap(partPins).find(q => Math.abs(q.x - x) <= 40 && Math.abs(q.y - y) <= 40)?.hole ?? null;
const jumperEnds = (c: Circuit, w: Wire) => [holeUnder(c, w.points[0]), holeUnder(c, w.points[w.points.length - 1])] as const;
const bbWires = (c: Circuit) => c.wires.filter(w => w.view === 'breadboard' && w.points.length >= 2);

export class U { p = new Map<string, string>(); f(a: string): string { if (!this.p.has(a)) this.p.set(a, a); let r = a; while (this.p.get(r) !== r) r = this.p.get(r)!; this.p.set(a, r); return r; } u(a: string, b: string) { this.p.set(this.f(a), this.f(b)); } }
const keyOf = (id: number, pin: string) => `${id}.${pin}`;
// les masses d'une carte sont reliées entre elles sur la carte
const gndKeys = (p: Part) => isModule(p) ? Object.keys(LIB[p.type].pins).filter(isGnd) : [];
// Bandes reliées à travers un boîtier (même broche sortie deux fois).
function joinInside(c: Circuit, u: U) { for (const p of c.parts) { const g = partPins(p).filter(q => gndKeys(p).includes(q.pin)); for (const q of g.slice(1)) u.u(strip(g[0].hole!), strip(q.hole!)); const first = new Map<string, string>(); for (const q of partPins(p)) if (q.hole) { const o = first.get(q.pin); if (o) u.u(o, strip(q.hole)); else first.set(q.pin, strip(q.hole)); } } }

// Réseaux de la plaque : bandes reliées par les fils, à travers les boîtiers, et masses réunies, comme dans le simulateur.
export function boardUnion(c: Circuit): U {
  const u = new U();
  for (const w of bbWires(c)) { const [a, b] = jumperEnds(c, w); if (a && b) u.u(strip(a), strip(b)); }
  joinInside(c, u);
  const gs: string[] = [];
  for (const p of c.parts) for (const q of partPins(p)) if (q.hole) { if (p.type === 'ground') gs.push(strip(q.hole)); }
  for (let i = 1; i < gs.length; i++) u.u(gs[0], gs[i]);
  return u;
}
// Réseaux de la plaque : broche → réseau (absent si hors plaque).
export function bbNets(c: Circuit): Map<string, string> { syncBoard(c);
  const u = boardUnion(c); const out = new Map<string, string>();
  for (const p of c.parts) for (const q of partPins(p)) if (q.hole) out.set(keyOf(p.id, q.pin), u.f(strip(q.hole)));
  return out;
}
// Broche (« id.broche ») portée par le même réseau qu'un trou : sert aux instruments de mesure (sonde posée dans un trou quelconque).
export function pinAtHole(c: Circuit, hole: string): string | null { syncBoard(c);
  const u = boardUnion(c), n = u.f(strip(hole));
  for (const p of c.parts) for (const q of partPins(p)) if (q.hole && u.f(strip(q.hole)) === n) return keyOf(p.id, q.pin);
  return null;
}
// Tension d'un trou d'après les tensions de broches d'une simulation.
export const holeVoltage = (c: Circuit, hole: string, pinV: Record<string, number>): number | undefined => { const k = pinAtHole(c, hole); return k ? pinV[k] : undefined; };
// Circuit dont les fils du schéma sont remplacés par la connectivité de la plaque (pour simuler ce qui est réellement câblé).
export function deriveFromBoard(c: Circuit): Circuit { syncBoard(c);
  const nets = new Map<string, { part: number; pin: string }[]>();
  for (const [k, n] of bbNets(c)) { const [id, pin] = [parseInt(k), k.slice(k.indexOf('.') + 1)]; nets.set(n, [...(nets.get(n) ?? []), { part: id, pin }]); }
  let id = c.nextId; const wires: Wire[] = c.wires.filter(w => w.view !== 'schematic');
  for (const l of nets.values()) for (let i = 1; i < l.length; i++) wires.push({ id: id++, view: 'schematic', points: [[0, 0], [0, 0]], from: l[i - 1], to: l[i] });
  return { ...c, wires, nextId: id };
}
function schNets(c: Circuit): U {
  const u = new U(); const type = (id: number) => c.parts.find(p => p.id === id)?.type ?? '';
  const k = (id: number, pin: string) => keyOf(id, canonPin(type(id), pin));
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) u.u(k(w.from.part, w.from.pin), k(w.to.part, w.to.pin));
  for (const p of c.parts) { const g = gndKeys(p); for (const pin of g.slice(1)) u.u(keyOf(p.id, g[0]), keyOf(p.id, pin)); }
  const g = c.parts.filter(p => p.type === 'ground').map(p => keyOf(p.id, 'G')); for (let i = 1; i < g.length; i++) u.u(g[0], g[i]);
  return u;
}
export function compare(c: Circuit): string[] { syncBoard(c);
  const out: string[] = []; const bb = bbNets(c); const sch = schNets(c); const lab = (k: string) => { const p = c.parts.find(x => x.id === parseInt(k)); return `${p?.label ?? '?'}.${k.slice(k.indexOf('.') + 1)}`; };
  const placed: string[] = [];
  for (const p of c.parts) { if (!onBreadboard(p)) continue; if (!p.views.breadboard) { out.push(`${p.label} : non placée sur la plaque.`); continue; }
    for (const q of partPins(p)) if (!q.hole) out.push(`${p.label}.${q.pin} : hors de la plaque.`); else if (!placed.includes(keyOf(p.id, q.pin))) placed.push(keyOf(p.id, q.pin)); }
  const byS = new Map<string, string[]>(), byB = new Map<string, string[]>();
  for (const k of placed) { const s = sch.f(k), b = bb.get(k)!; byS.set(s, [...(byS.get(s) ?? []), k]); byB.set(b, [...(byB.get(b) ?? []), k]); }
  for (const l of byS.values()) for (const k of l.slice(1)) if (bb.get(k) !== bb.get(l[0])) out.push(`${lab(l[0])} ↔ ${lab(k)} : à relier sur la plaque.`);
  for (const l of byB.values()) for (const k of l.slice(1)) if (sch.f(k) !== sch.f(l[0])) out.push(`${lab(l[0])} ↔ ${lab(k)} : reliées sur la plaque mais pas sur le schéma.`);
  return out;
}
const occupied = (c: Circuit) => { const s = new Set<string>(); for (const p of c.parts) for (const q of partPins(p)) if (q.hole) s.add(q.hole); for (const w of bbWires(c)) for (const h of jumperEnds(c, w)) if (h) s.add(h); return s; };

export function autoPlace(c: Circuit): { circuit: Circuit; warnings: string[] } { syncBoard(c);
  const warnings: string[] = []; let parts = c.parts.slice();
  const slots: [number, string][] = []; for (const r of ['a', 'f', 'c', 'h']) for (let col = 3; col < COLS - 2; col += 6) slots.push([col, r]);
  const at = (p: Part, x: number, y: number): Part => ({ ...p, views: { ...p.views, breadboard: { at: [x, y] as [number, number], rot: 0 } } });
  const strips = () => new Set(parts.flatMap(p => p.type === 'ground' ? [] : partPins(p).flatMap(q => q.hole ? [strip(q.hole)] : [])));
  const place = (p: Part): Part => {
    if (!onBreadboard(p) || p.views.breadboard) return p;
    if (isModule(p)) { const taken = new Set(parts.filter(isModule).map(q => q.views.breadboard?.at[0])); let x = MOD_X; while (taken.has(x)) x -= MOD_STEP; return at(p, x, MOD_Y); }
    const set = occupied({ ...c, parts }), taken = strips();
    const clear = (q: Part) => partPins(q).every(x => x.hole && !set.has(x.hole) && !taken.has(strip(x.hole)));
    if (LIB[p.type].kind === 'N') {
      const span = (q: Part) => { const x = partPins(q).map(k => k.x), m = (Math.min(...x) + Math.max(...x)) / 2, w = SENSORS[q.type].w / 2; return [m - w, m + w, q.views.breadboard!.rot ? 1 : 0]; };
      const others = parts.filter(q => q.id !== p.id && LIB[q.type]?.kind === 'N' && q.views.breadboard).map(span);
      const spots = (['a', 'j'] as const).flatMap(r => Array.from({ length: COLS }, (_, col) => { const q = at(p, col * 100, rowY(r)); if (r === 'j') q.views.breadboard!.rot = 180; return q; })).filter(clear); // en bas, la carte dépasse vers le bas
      const apart = (q: Part) => { const [a, b, side] = span(q); return others.every(([c, d, s]) => s !== side || b <= c || a >= d); };
      const inside = (q: Part) => span(q)[0] >= -150; // la carte programmable est à gauche de la plaque : on ne la recouvre pas
      const q = spots.find(q => inside(q) && apart(q)) ?? spots.find(apart) ?? spots.find(inside) ?? spots[0];
      if (!q) { warnings.push(`${p.label} : plus de place sur la plaque.`); return p; }
      return q;
    }
    if (isMulti(p)) {
      for (const r of straddles(p) ? [GAP_Y] : [rowY('a'), rowY('j')]) for (let col = 1; col <= COLS - 2; col++) { const q = at(p, col * 100, r); if (clear(q)) return q; }
      warnings.push(`${p.label} : plus de place sur la plaque.`); return p;
    }
    if (p.type === 'ground') { for (let col = COLS - 2; col >= 0; col--) if (!set.has(`${col}:T-`)) return { ...p, views: { ...p.views, breadboard: { at: [col * 100, 100] as [number, number], rot: 0 } } }; return p; }
    // d'abord un emplacement dont les bandes sont libres ; sinon des trous libres, sans toucher aux bandes d'un circuit ou d'un connecteur
    const multi = new Set(parts.flatMap(q => isMulti(q) ? partPins(q).flatMap(x => x.hole ? [strip(x.hole)] : []) : []));
    const free = slots.map(([col, r]) => at(p, col * 100, rowY(r)));
    // emplacements espacés d'abord ; sinon n'importe quelle colonne dont les bandes sont libres (plaques étroites) ; en dernier recours des trous libres
    const dense = ['a', 'f'].flatMap(r => Array.from({ length: Math.max(0, COLS - 3) }, (_, i) => at(p, (i + 1) * 100, rowY(r))));
    const q = free.find(clear) ?? dense.find(clear) ?? free.find(q => partPins(q).every(x => x.hole && !set.has(x.hole) && !multi.has(strip(x.hole))) && !set.has(holeAt(...q.views.breadboard!.at)!));
    if (!q) { warnings.push(`${p.label} : plus de place sur la plaque.`); return p; }
    return q;
  };
  // circuits puis connecteurs d'abord : ce sont eux qui ont le moins d'emplacements possibles
  const rank = (p: Part) => p.type === 'dip8' || catDip(p) ? 0 : isMulti(p) ? 1 : 2;
  for (const i of parts.map((_, i) => i).sort((a, b) => rank(parts[a]) - rank(parts[b]))) parts[i] = place(parts[i]);
  return { circuit: { ...c, parts }, warnings };
}
export function autoWire(c: Circuit): { circuit: Circuit; warnings: string[] } { syncBoard(c);
  const warnings: string[] = []; const sch = schNets(c); const groups = new Map<string, { k: string; hole: string }[]>();
  for (const p of c.parts) for (const q of partPins(p)) if (q.hole) { const k = keyOf(p.id, q.pin), s = sch.f(k); groups.set(s, [...(groups.get(s) ?? []), { k, hole: q.hole }]); }
  const u = new U(); joinInside(c, u); const used = occupied(c); for (const w of bbWires(c)) { const [a, b] = jumperEnds(c, w); if (a && b) u.u(strip(a), strip(b)); }
  const wires = [...c.wires]; let id = c.nextId;
  const modHole = new Map(c.parts.filter(isModule).flatMap(partPins).map(q => [strip(q.hole!), q.hole!]));
  const free = (s: string, x: number) => modHole.get(s) ?? stripHoles(s).filter(h => !used.has(h) || s.startsWith('pad:')).sort((a, b) => Math.abs(holeXY(a)[0] - x) - Math.abs(holeXY(b)[0] - x))[0];
  for (const l of groups.values()) for (let i = 1; i < l.length; i++) {
    const A = strip(l[i - 1].hole), B = strip(l[i].hole); if (u.f(A) === u.f(B)) continue;
    const ha = free(A, holeXY(l[i].hole)[0]); used.add(ha ?? ''); const hb = free(B, holeXY(l[i - 1].hole)[0]);
    if (!ha || !hb) { warnings.push('Plus de trou libre pour relier ' + l[i - 1].k + ' et ' + l[i].k); continue; }
    used.add(hb); u.u(A, B); wires.push({ id: id++, view: 'breadboard', points: [holeXY(ha), holeXY(hb)], gen: 'sch' });
  }
  return { circuit: { ...c, wires, nextId: id }, warnings };
}

// Changer de support : les fils d'un support ne valent pas sur l'autre (sur cuivre, les trous d'une colonne ne sont plus reliés).
// Si la plaque correspondait au schéma, elle est recâblée ; sinon (montage en cours) ses fils sont seulement retirés.
export function setSupport(c: Circuit, sub: Sub): Circuit {
  const done = compare(c).length === 0; // lit aussi la taille et le support actuels
  const wires = c.wires.filter(w => w.view !== 'breadboard').map(w => w.gen === 'bb' ? { ...w, gen: undefined } : w); // les liaisons faites sur la plaque restent au schéma
  const bare: Circuit = { ...c, wires, bench: { ...(c.bench as object | undefined), sub } };
  if (!done) return bare;
  const same = autoWire(bare).circuit; if (!compare(same).length) return same;
  // les positions ne conviennent pas à ce support (deux pattes sur une même bande) : on replace
  return autoWire(autoPlace({ ...bare, parts: bare.parts.map(p => ({ ...p, views: { ...p.views, breadboard: undefined } })) }).circuit).circuit;
}

// Plaque → schéma : toute liaison réalisée sur la plaque (fils, rails, bandes) mais absente du schéma devient un fil de schéma (gen « bb »).
// Les fils « bb » précédents sont recalculés ; les fils tracés à la main dans le schéma ne sont jamais touchés.
export function linkFromBoard(c: Circuit): Circuit { syncBoard(c);
  const keep = c.wires.filter(w => !(w.view === 'schematic' && w.gen === 'bb')); const sch = schNets({ ...c, wires: keep });
  const groups = new Map<string, string[]>(); for (const [k, n] of bbNets(c)) groups.set(n, [...(groups.get(n) ?? []), k]);
  let id = c.nextId; const add: Wire[] = []; const ref = (k: string) => ({ part: parseInt(k), pin: k.slice(k.indexOf('.') + 1) });
  const at = (k: string): [number, number] => { const r = ref(k), p = c.parts.find(x => x.id === r.part); return (p?.views.schematic && pinPos(p, r.pin)) || [0, 0]; };
  for (const l of groups.values()) for (let i = 1; i < l.length; i++) {
    if (sch.f(l[0]) === sch.f(l[i])) continue; sch.u(l[0], l[i]);
    add.push({ id: id++, view: 'schematic', points: [at(l[0]), at(l[i])], from: ref(l[0]), to: ref(l[i]), gen: 'bb' });
  }
  return add.length || keep.length !== c.wires.length ? { ...c, wires: [...keep, ...add], nextId: id } : c;
}
