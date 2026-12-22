// Missions guidées : un montage à réaliser pas à pas. Chaque étape se vérifie sur le circuit lui-même
// (réseaux, simulation, plaque, carte), quelle que soit la façon dont l'apprenant s'y est pris. Textes en français.
import { compare, onBreadboard } from './breadboard';
import { addPart, connect, type Circuit, type Part, type View, type Wire } from './circuit';
import { LIB, parseValue, pinPos, potPos } from './library';
import { sampleOpamp } from './sampleOpamp';
import { session, type McuFrame } from './mcu';
import { drc, hasFoot, ratsnest, schNet } from './pcb';
import { sample } from './sample';
import { LIVE_STEP, live, simulate } from '../sim';
import { buildNetlist } from '../sim/netlist';
import { stepper } from '../sim/solver';
import { TITLES } from '../ui/missionContext';
import { buzzing, optoOf } from '../sim/discrete';
import { isSpdt } from './catalog';

export interface MStep { text: string; help?: string; done: (c: Circuit) => boolean }
export interface Mission {
  id: string; title: string; goal: string; view: View; start: () => Circuit; steps: MStep[];
  quiz: { q: string; options: string[]; answer: number; why: string };
}

const of = (c: Circuit, type: string) => c.parts.filter(p => p.type === type);
const has = (type: string) => (c: Circuit) => of(c, type).length > 0;
// vrai si une broche du premier groupe est sur le même réseau qu'une broche du second
const linked = (c: Circuit, a: [Part[], string[]], b: [Part[], string[]]) => {
  const net = schNet(c); const nets = (g: [Part[], string[]]) => g[0].flatMap(p => g[1].map(pin => net(`${p.id}.${pin}`)));
  const other = new Set(nets(b)); return nets(a).some(n => other.has(n));
};
// courant dans la première LED, en mA, avec ou sans les boutons enfoncés
export function ledMa(c: Circuit, pressed: boolean): number {
  const led = of(c, 'led')[0]; if (!led) return 0;
  try { return (simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).sol.iElem[led.label] ?? 0) * 1000; } catch { return 0; }
}
const lit = (ma: number) => ma >= 3 && ma <= 25;
const empty = (title: string): Circuit => ({ format: 'electronmouvement', version: 1, title, parts: [], wires: [], nextId: 1 });
const from = (title: string, notes: string) => (): Circuit => ({ ...structuredClone(sample), title, notes });
const placed = (view: 'breadboard' | 'pcb', fits: (p: Part) => boolean) => (c: Circuit) => c.parts.some(fits) && c.parts.every(p => !fits(p) || !!p.views[view]);
const wire = 'Pour relier deux broches, touchez la première puis la seconde.';
// vrai si une pièce de ce type (2 broches) est branchée entre les deux groupes de broches
const between = (c: Circuit, type: string, a: [Part[], string[]], b: [Part[], string[]]) => {
  const [x, y] = Object.keys(LIB[type].pins);
  return of(c, type).some(p => (linked(c, [[p], [x]], a) && linked(c, [[p], [y]], b)) || (linked(c, [[p], [y]], a) && linked(c, [[p], [x]], b)));
};
// courant de base du premier transistor, en mA
function baseMa(c: Circuit, pressed: boolean): number {
  const q = of(c, 'npn')[0]; if (!q) return 0;
  try { return (simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).sol.iBase[q.label] ?? 0) * 1000; } catch { return 0; }
}
// vrai si la première LED clignote à un rythme visible (2 à 15 allumages en 3 s). Mémorisé : le calcul fait 3000 pas.
const blinked = new WeakMap<Circuit, boolean>();
export function blinks(c: Circuit): boolean {
  let known = blinked.get(c); if (known !== undefined) return known;
  const led = of(c, 'led')[0]; let n = 0;
  try {
    const next = led && live(c);
    if (next) for (let t = 0, on = false; t < 3 / LIVE_STEP; t++) { const now = (next(1).sol.iElem[led.label] ?? 0) > 0.003; if (now !== on) n++; on = now; }
  } catch { n = 0; }
  known = n >= 4 && n <= 30; blinked.set(c, known); return known;
}
// Montage de départ : [type, nom, valeur, x, y, rotation] et liaisons [« pièce.broche », « pièce.broche », ...coudes].
function build(title: string, notes: string, list: [string, string, string, number, number, number?][], links: [string, string, ...[number, number][]][]): Circuit {
  const parts: Part[] = list.map(([type, label, value, x, y, rot = 0], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [x, y], rot } } }));
  const wires = links.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    return { id: 100 + i, view: 'schematic' as const, points: [pinPos(parts[from.part - 1], from.pin)!, ...bends, pinPos(parts[to.part - 1], to.pin)!], from, to };
  });
  return { format: 'electronmouvement', version: 1, title, notes, parts, wires, nextId: 200 };
}
// raccourcis vers les broches utilisées dans les vérifications
const plus = (c: Circuit): [Part[], string[]] => [of(c, 'battery'), ['+']];
const gnd = (c: Circuit): [Part[], string[]] => [of(c, 'ground'), ['G']];
const pin = (c: Circuit, type: string, ...pins: string[]): [Part[], string[]] => [of(c, type), pins];
const lab = (c: Circuit, label: string, ...pins: string[]): [Part[], string[]] => [c.parts.filter(p => p.label === label), pins];

// ---------- Missions AOP : montages de sampleOpamp.ts dont on retire une partie du câblage. ----------
// Retire des pièces (et leurs fils) puis des fils précis « pièce.broche » ; remplace titre et notes.
function strip(c: Circuit, title: string, notes: string, gone: string[], cut: [string, string][]): Circuit {
  const id = (l: string) => c.parts.find(p => p.label === l)!.id;
  const out = new Set(gone.map(id));
  const end = (s: string) => { const [l, pn] = s.split('.'); return { part: id(l), pin: pn }; };
  const same = (a: { part: number; pin: string } | undefined, b: { part: number; pin: string }) => a?.part === b.part && a.pin === b.pin;
  const cutW = (w: Wire) => cut.some(([x, y]) => { const [a, b] = [end(x), end(y)]; return (same(w.from, a) && same(w.to, b)) || (same(w.from, b) && same(w.to, a)); });
  return { ...c, title, notes, parts: c.parts.filter(p => !out.has(p.id)), wires: c.wires.filter(w => !(w.from && out.has(w.from.part)) && !(w.to && out.has(w.to.part)) && !cutW(w)) };
}
const ohm = (p: Part) => parseValue(p.props[LIB[p.type].prop]);
const added = (c: Circuit, ohms: number) => of(c, 'resistor').filter(p => p.label !== 'RL' && near(ohm(p), ohms)); // résistances ajoutées (la charge RL du montage de départ ne compte pas)
const near = (v: number, x: number) => Math.abs(v - x) <= x * 0.05;
// vrai si une résistance de cette valeur est branchée entre les deux groupes de broches
const resBetween = (c: Circuit, ohms: number, a: [Part[], string[]], b: [Part[], string[]]) =>
  added(c, ohms).some(p => (linked(c, [[p], ['1']], a) && linked(c, [[p], ['2']], b)) || (linked(c, [[p], ['2']], a) && linked(c, [[p], ['1']], b)));
// tension de sortie (broche 3) du premier amplificateur opérationnel
const vout = (c: Circuit): number => { const u = of(c, 'ic_opamp')[0]; try { return u ? simulate(c).pinV[`${u.id}.3`] ?? NaN : NaN; } catch { return NaN; } };

// broche (par son nom : G, D, S) du MOSFET à canal N ajouté depuis le catalogue ; ses broches sont numérotées dans l'ordre de ses noms
const mos = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'nmos'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };

// broche (par son nom : A, K, G) du thyristor ajouté depuis le catalogue
const scr = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'scr'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (par son nom : MT1, MT2, G) du triac ajouté depuis le catalogue
const tri = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'triac'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (MT1, MT2) du diac ajouté depuis le catalogue
const dia = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'diac'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (G, C, E) de l'IGBT ajouté depuis le catalogue
const igbt = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'igbt'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (D, S, G) du JFET à canal N ajouté depuis le catalogue
const jfet = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'njf'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (G, D, S) du MOSFET à canal P ajouté depuis le catalogue
const pmos = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'pmos'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (B, C, E) du transistor PNP ajouté depuis le catalogue
const pnp = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'pnp'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// vrai si une inductance du catalogue a une broche sur chacun des deux groupes de broches
const coil = (c: Circuit, a: [Part[], string[]], b: [Part[], string[]]) => c.parts.some(p => p.props.sym === 'ind' && ((linked(c, [[p], ['1']], a) && linked(c, [[p], ['2']], b)) || (linked(c, [[p], ['2']], a) && linked(c, [[p], ['1']], b))));
// broche (A, K) de la diode Zener ajoutée depuis le catalogue
const zener = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'zen'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (A, K) de la diode Schottky ajoutée depuis le catalogue
const schottky = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'sch'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// broche (A, K) de la diode TVS unidirectionnelle ajoutée depuis le catalogue
const tvs = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'tvs'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// vrai si une pièce du catalogue de ce symbole a une broche sur chacun des deux groupes de broches (dans un sens ou dans l'autre)
const inline = (c: Circuit, sym: string, a: [Part[], string[]], b: [Part[], string[]]) => c.parts.some(p => p.props.sym === sym && ((linked(c, [[p], ['1']], a) && linked(c, [[p], ['2']], b)) || (linked(c, [[p], ['2']], a) && linked(c, [[p], ['1']], b))));
// broche (A, K) de la diode ordinaire ajoutée depuis le catalogue
const diode = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.sym === 'dio'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
// condensateur du catalogue, avec son + (ou n'importe quelle broche s'il n'a pas de polarité) du côté a et l'autre broche du côté b
const capBetween = (c: Circuit, a: [Part[], string[]], b: [Part[], string[]]) => c.parts.some(p => (p.props.sym === 'capp' || p.props.sym === 'cap') && (() => {
  const plus = p.props.sym === 'capp' ? String(p.props.pins.split('|').indexOf('+') + 1) : '1', other = plus === '1' ? '2' : '1';
  return (linked(c, [[p], [plus]], a) && linked(c, [[p], [other]], b)) || (p.props.sym === 'cap' && linked(c, [[p], [other]], a) && linked(c, [[p], [plus]], b));
})());
// courant de la LED (mA) 0,2 s puis 3 s après avoir relâché le bouton, bouton tenu 3 s avant (le condensateur a le temps de se charger). Mémorisé : le calcul fait 6200 pas.
const afterRelease = (() => { const known = new WeakMap<Circuit, [number, number]>(); return (c: Circuit): [number, number] => {
  let v = known.get(c); if (v) return v; v = [0, 0];
  try {
    const led = of(c, 'led')[0], nl = buildNetlist(c), next = stepper(nl, 0.001), down = new Set(of(c, 'button').map(p => p.id));
    if (led) { for (let i = 0; i < 3000; i++) next(down); for (let t = 1; t <= 3000; t++) { const r = next(); if (t === 200) v[0] = (r.sol.iElem[led.label] ?? 0) * 1000; if (t === 3000) v[1] = (r.sol.iElem[led.label] ?? 0) * 1000; } }
  } catch { v = [0, 0]; }
  known.set(c, v); return v; }; })();
// supercondensateur supportant la pile de 5 V (la cellule 2,7 V ne convient pas), + côté R1, l'autre broche à la masse
const supercap = (c: Circuit) => c.parts.filter(p => /^CAP-SUPER(-5V5)?$/.test(p.props.pn ?? ''));
const supercapOn = (c: Circuit) => capBetween({ ...c, parts: c.parts.filter(p => p.props.sym !== 'capp' || supercap(c).includes(p)) }, lab(c, 'R1', '1'), gnd(c)) && supercap(c).length > 0;
// courant de la LED (mA) 20 s après avoir relâché le bouton, tenu 2 min avant. Pas de 50 ms : les constantes de temps sont en dizaines de secondes. Mémorisé.
const backup = (() => { const known = new WeakMap<Circuit, number>(); return (c: Circuit): number => {
  let v = known.get(c); if (v !== undefined) return v; v = 0;
  try {
    const led = of(c, 'led')[0], next = stepper(buildNetlist(c), 0.05), down = new Set(of(c, 'button').map(p => p.id));
    if (led) { for (let i = 0; i < 2400; i++) next(down); for (let i = 0; i < 400; i++) v = (next().sol.iElem[led.label] ?? 0) * 1000; }
  } catch { v = 0; }
  known.set(c, v); return v; }; })();
// ondulation (V crête à crête) aux bornes de R1, sur la dernière période du parasite, après 40 µs. 0 parasite rapide : Infinity. Mémorisé : 16 000 pas.
const ripple = (() => { const known = new WeakMap<Circuit, number>(); return (c: Circuit): number => {
  let v = known.get(c); if (v !== undefined) return v; v = Infinity;
  try {
    const nl = buildNetlist(c), f = Math.max(0, ...nl.elements.map(e => e.wave ? e.f ?? 0 : 0)), r = c.parts.find(p => p.label === 'R1'), node = r && nl.pinNode.get(`${r.id}.1`);
    if (f >= 1e6 && f <= 2e7 && node) {
      const next = stepper(nl, 1 / (40 * f)), n = Math.round(4e-5 * 40 * f); let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) { const u = next().sol.v[node]; if (i >= n - 40) { lo = Math.min(lo, u); hi = Math.max(hi, u); } }
      v = hi - lo;
    }
  } catch { v = Infinity; }
  known.set(c, v); return v; }; })();
const beadIn = (c: Circuit) => inline(c, 'bead', lab(c, 'VCC2', '+'), lab(c, 'R1', '1')) && !linked(c, lab(c, 'VCC2', '+'), lab(c, 'R1', '1'));
// broche (par son nom : IN, GND, OUT) du régulateur L7805
const reg = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.pn === 'L7805'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
const regVout = (c: Circuit) => { const [[u], [o]] = reg(c, 'OUT'); try { return u ? simulate(c).pinV[`${u.id}.${o}`] ?? NaN : NaN; } catch { return NaN; } };
const regulating = (c: Circuit) => linked(c, plus(c), reg(c, 'IN')) && linked(c, reg(c, 'OUT'), lab(c, 'R1', '1')) && linked(c, reg(c, 'GND'), gnd(c)) && !linked(c, plus(c), lab(c, 'R1', '1')) && Math.abs(regVout(c) - 5) < 0.1;
// broche (par son nom : VIN, OUT, GND, FB) du LM2596
const buck = (c: Circuit, name: string): [Part[], string[]] => { const p = c.parts.filter(q => q.props.pn === 'LM2596'); return [p, p.map(q => String(q.props.pins.split('|').indexOf(name) + 1))]; };
const buckFed = (c: Circuit) => linked(c, plus(c), buck(c, 'VIN')) && linked(c, buck(c, 'GND'), gnd(c)) && !linked(c, plus(c), lab(c, 'R1', '1'));
// bobine entre OUT et la charge, diode Schottky de la masse (A) vers OUT (K)
const buckStage = (c: Circuit) => buckFed(c) && inline(c, 'ind', buck(c, 'OUT'), lab(c, 'R1', '1')) && !linked(c, buck(c, 'OUT'), lab(c, 'R1', '1'))
  && c.parts.some(p => p.props.sym === 'sch' && linked(c, [[p], ['1']], gnd(c)) && linked(c, [[p], ['2']], buck(c, 'OUT')));
const loadVolts = (c: Circuit) => { const r = c.parts.find(p => p.label === 'R1'); try { return r ? simulate(c).pinV[`${r.id}.1`] ?? NaN : NaN; } catch { return NaN; } };
const buckSet = (c: Circuit) => buckStage(c) && !linked(c, buck(c, 'FB'), lab(c, 'R1', '1')) && Math.abs(loadVolts(c) - 5) < 0.2;
// broches (par leur nom : 1A, 1Y, VCC…) du 74HC00
const nandIc = (c: Circuit, ...names: string[]): [Part[], string[]] => { const p = c.parts.filter(q => q.props.pn === '74HC00'); return [p, p.flatMap(q => names.map(n => String(q.props.pins.split('|').indexOf(n) + 1)))]; };
const chipPowered = (c: Circuit) => linked(c, plus(c), nandIc(c, 'VCC')) && linked(c, gnd(c), nandIc(c, 'GND')) && between(c, 'capacitor', nandIc(c, 'VCC'), gnd(c));
// deux interrupteurs inverseurs, communs sur 1A et 1B ; la broche « name » doit valoir f(1A, 1B) dans les quatre positions
const truth = (c: Circuit, name: string, f: (a: boolean, b: boolean) => boolean) => {
  const sw = c.parts.filter(isSpdt), u = c.parts.find(p => p.props.pn === '74HC00');
  if (sw.length !== 2 || !u || !['1A', '1B'].every(n => linked(c, [sw, ['2']], nandIc(c, n))) || linked(c, nandIc(c, '1A'), nandIc(c, '1B'))) return false;
  const pin = (n: string) => `${u.id}.${u.props.pins.split('|').indexOf(n) + 1}`, seen = new Set<string>();
  try {
    for (const k of [0, 1, 2, 3]) {
      const pinV = simulate({ ...c, parts: c.parts.map(p => isSpdt(p) ? { ...p, props: { ...p.props, pos: (p.id === sw[0].id ? k & 1 : k & 2) ? '2' : '1' } } : p) }).pinV;
      const a = pinV[pin('1A')] > 2.5, b = pinV[pin('1B')] > 2.5;
      if (pinV[pin(name)] > 2.5 !== f(a, b)) return false;
      seen.add(`${a}${b}`);
    }
  } catch { return false; }
  return seen.size === 4;
};
const nandWired = (c: Circuit) => chipPowered(c) && truth(c, '1Y', (a, b) => !(a && b)) && (linked(c, nandIc(c, '1Y'), lab(c, 'R1', '1')) || linked(c, nandIc(c, '2Y'), lab(c, 'R1', '1')));
// valeur (ohms) de la photorésistance du catalogue
const ldrOhms = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'ldr')?.props.value);
// idem pour la thermistance CTN
const ntcOhms = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'ntc')?.props.value);
// idem pour la thermistance CTP
const ptcOhms = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'ptc')?.props.value);
// calibre (ampères) du fusible du catalogue
const fuseAmps = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'fuse')?.props.value);
const volts = (c: Circuit) => parseValue(of(c, 'battery')[0]?.props.voltage);
// varistance du catalogue (sans polarité) montée entre les réseaux a et b
const movAcross = (c: Circuit, a: [Part[], string[]], b: [Part[], string[]]) => c.parts.filter(p => p.props.sym === 'mov').some(p =>
  (['1', '2'] as const).some(n => linked(c, [[p], [n]], a) && linked(c, [[p], [n === '1' ? '2' : '1']], b)));
// transformateur du catalogue : broches 1-2 primaire, 3-4 secondaire, dans un sens ou dans l'autre
const winding = (c: Circuit, [x, y]: [string, string], a: [Part[], string[]], b: [Part[], string[]]) => c.parts.filter(p => p.props.sym === 'xfmr').some(p =>
  [[x, y], [y, x]].some(([m, n]) => linked(c, [[p], [m]], a) && linked(c, [[p], [n]], b)));
const wound = (c: Circuit) => winding(c, ['1', '2'], plus(c), gnd(c)) && winding(c, ['3', '4'], lab(c, 'R1', '1'), gnd(c)) && !linked(c, plus(c), lab(c, 'R1', '1'));
const alternating = (c: Circuit) => /~|ac/i.test(of(c, 'battery')[0]?.props.voltage ?? '');
const stepDown = (c: Circuit) => /^\s*2\s*:\s*1\s*$/.test(c.parts.find(p => p.props.sym === 'xfmr')?.props.value ?? '');
// quartz du catalogue alimenté à sa fréquence de résonance (à 1 % près)
const sourceHz = (c: Circuit) => alternating(c) ? parseValue((of(c, 'battery')[0]?.props.voltage ?? '').split(/~|ac/i)[1], 50) : 0;
const tuned = (c: Circuit) => c.parts.some(p => p.props.sym === 'xtal' && near(sourceHz(c), parseValue(p.props.value)) && Math.abs(sourceHz(c) / parseValue(p.props.value) - 1) < 0.01);
const crystalIn = (c: Circuit) => inline(c, 'xtal', plus(c), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1'));
// interrupteur à inverseur : COM (broche 2) à la pile +, un contact (broche 1 ou 3) à R1
const toggleIn = (c: Circuit) => { const s = c.parts.filter(isSpdt); return linked(c, [s, ['2']], plus(c)) && linked(c, [s, ['1', '3']], lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')); };
// courant (mA) de chaque LED, l'interrupteur sur la position donnée
const ledsAt = (c: Circuit, pos: '1' | '2') => {
  try { const x = { ...c, parts: c.parts.map(p => isSpdt(p) ? { ...p, props: { ...p.props, pos } } : p) }; const r = simulate(x); return of(c, 'led').map(l => (r.sol.iElem[l.label] ?? 0) * 1000); } catch { return []; }
};
const nowLeds = (c: Circuit) => ledsAt(c, c.parts.find(isSpdt)?.props.pos === '2' ? '2' : '1');
// va-et-vient : une seule LED allumée par position, et pas la même
const twoWay = (c: Circuit) => { const [a, b] = [ledsAt(c, '1'), ledsAt(c, '2')]; return [a, b].every(x => x.filter(lit).length === 1 && x.filter(i => i > 0.1).length === 1) && a.findIndex(lit) !== b.findIndex(lit); };
// photodiode montée en inverse : cathode à la pile +, anode sur la base du transistor
const photoIn = (c: Circuit) => { const p = c.parts.filter(q => q.props.sym === 'pd'); const at = (n: string) => p.map(q => String(q.props.pins.split('|').indexOf(n) + 1)); return linked(c, [p, at('K')], plus(c)) && linked(c, [p, at('A')], pin(c, 'npn', 'B')); };
const light = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'pd')?.props.value, 0);
const photoStart = () => build('Mission : la photodiode', 'Le transistor Q1 peut allumer la LED, mais rien ne commande encore sa base. Une photodiode va le faire.', [
  ['battery', 'VCC1', '9V', 0, 900], ['resistor', 'R1', '1k', 900, 500], ['led', 'LED1', 'Red', 1500, 500], ['npn', 'Q1', 'BC547', 2000, 900], ['resistor', 'R2', '100k', 1500, 1300, 90], ['ground', 'GND1', '', 1000, 1600],
], [
  ['VCC1.+', 'R1.1', [0, 500]], ['R1.2', 'LED1.A'], ['LED1.K', 'Q1.C', [2100, 500]], ['Q1.E', 'GND1.G', [2100, 1600]], ['VCC1.-', 'GND1.G', [0, 1600]], ['R2.1', 'Q1.B', [1500, 900]], ['R2.2', 'GND1.G', [1500, 1600]],
]);
// broche (A, K, C, E) de l'optocoupleur ajouté depuis le catalogue
const opto = (c: Circuit, name: 'a' | 'k' | 'c' | 'e'): [Part[], string[]] => { const p = c.parts.filter(q => optoOf(q)); return [p, p.map(q => optoOf(q)![name])]; };
// entrée : le bouton et R2 sur l'anode, la cathode au − de VCC2, et aucune liaison avec la masse de la sortie
const optoInput = (c: Circuit) => linked(c, opto(c, 'a'), lab(c, 'R2', '2')) && linked(c, opto(c, 'k'), lab(c, 'VCC2', '-')) && !linked(c, lab(c, 'VCC2', '-'), gnd(c));
const optoStart = () => build('Mission : l\'optocoupleur', 'À droite, une LED sur sa pile de 9 V. À gauche, une pile de 5 V, un bouton et R2, sans masse commune. Un optocoupleur va les relier par la lumière.', [
  ['battery', 'VCC2', '5V', 0, 900], ['button', 'SW1', '', 500, 500], ['resistor', 'R2', '470', 1000, 500],
  ['battery', 'VCC1', '9V', 2200, 900], ['resistor', 'R1', '1k', 2700, 500], ['led', 'LED1', 'Red', 3300, 500], ['ground', 'GND1', '', 3700, 1400],
], [
  ['VCC2.+', 'SW1.1', [0, 500]], ['SW1.2', 'R2.1'],
  ['VCC1.+', 'R1.1', [2200, 500]], ['R1.2', 'LED1.A'], ['LED1.K', 'GND1.G', [3700, 500]], ['VCC1.-', 'GND1.G', [2200, 1400]],
]);
// montage de départ du quartz : la LED, plus une diode tête-bêche qui laisse repasser l'alternance inverse
const quartzStart = (): Circuit => {
  let c = from('Mission : le quartz', 'La LED est allumée sous 9 V. La diode D1, montée à l\'envers sur elle, servira au courant alternatif.')();
  c = addPart(c, 'diode', 'D1');
  const [x, y] = c.parts.find(p => p.label === 'LED1')!.views.schematic!.at; // retournée, juste au-dessus de la LED
  c.parts.find(p => p.label === 'D1')!.views.schematic = { at: [x, y - 300], rot: 180 };
  return connect(connect(c, 'D1.A', 'LED1.K'), 'D1.K', 'LED1.A');
};
const movVolts = (c: Circuit) => parseValue(c.parts.find(p => p.props.sym === 'mov')?.props.value);
// potentiomètre monté en résistance variable (broche 1 et curseur 2) entre R1 et l'anode de la LED, à la place du fil
const potSeries = (c: Circuit) => !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) && of(c, 'potentiometer').some(p =>
  (['1', '2'] as const).some(n => linked(c, [[p], [n]], lab(c, 'R1', '2')) && linked(c, [[p], [n === '1' ? '2' : '1']], pin(c, 'led', 'A'))));
const potAt = (c: Circuit) => { const p = of(c, 'potentiometer')[0]; return p ? potPos(p) : NaN; };

// ---------- Missions de programmation : on fait tourner le programme et on regarde ce qu'il fait. ----------
// Images toutes les 50 ms ; null si le programme ne se compile pas ou s'arrête sur une erreur.
function observe(c: Circuit, ms: number, pressed = false): McuFrame[] | null {
  try {
    const run = session(c); const down = new Set(pressed ? of(c, 'button').map(p => p.id) : []);
    const frames = Array.from({ length: ms / 50 }, () => run.advance(50, c, down));
    return frames[frames.length - 1].e ? null : frames;
  } catch { return null; }
}
// Mémorisé par montage : la carte de mission est redessinée à chaque image de la simulation.
const once = (test: (c: Circuit) => boolean) => { const known = new WeakMap<Circuit, boolean>(); return (c: Circuit) => { let v = known.get(c); if (v === undefined) known.set(c, v = test(c)); return v; }; };
const turned = (c: Circuit, pos: number): Circuit => ({ ...c, parts: c.parts.map(p => p.type === 'potentiometer' ? { ...p, props: { ...p.props, pos: String(pos) } } : p) });
const ledOf = (c: Circuit, f: McuFrame) => (f.r.sol.iElem[of(c, 'led')[0]?.label] ?? 0) * 1000;
const uno = (c: Circuit, ...pins: string[]): [Part[], string[]] => [of(c, 'uno'), pins];
const digital = (c: Circuit) => uno(c, ...Array.from({ length: 12 }, (_, i) => `D${i + 2}`));
const analog = (c: Circuit) => uno(c, 'A0', 'A1', 'A2', 'A3', 'A4', 'A5');
const zero = (c: Circuit): [Part[], string[]] => [[...of(c, 'uno'), ...of(c, 'ground')], ['GND', 'GND2', 'G']];
const potWired = (c: Circuit) => of(c, 'potentiometer').some(p => {
  const end = (pin: string): [Part[], string[]] => [[p], [pin]];
  return linked(c, end('2'), analog(c)) && ((linked(c, end('1'), zero(c)) && linked(c, end('3'), uno(c, '5V'))) || (linked(c, end('3'), zero(c)) && linked(c, end('1'), uno(c, '5V'))));
});
const blinking = once(c => {
  const f = observe(c, 3000); if (!f) return false; let n = 0, on = false;
  for (const x of f) { const now = ledOf(c, x) > 0.5; if (now !== on) n++; on = now; if (ledOf(c, x) > 25) return false; }
  return n >= 3 && n <= 30;
});
// courant (mA) de la LED de rang n, boutons NO enfoncés ou non
const ledN = (c: Circuit, n: number, pressed: boolean) => {
  const led = of(c, 'led')[n]; if (!led) return NaN;
  try { return (simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).sol.iElem[led.label] ?? 0) * 1000; } catch { return NaN; }
};
const relay9 = (c: Circuit) => of(c, 'relay').some(p => p.props.coil === '9V');
const coilOn = (c: Circuit, pressed: boolean) => {
  try { const v = simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).pinV; return of(c, 'relay').some(k => Math.abs((v[`${k.id}.A1`] ?? 0) - (v[`${k.id}.A2`] ?? 0)) > 6); } catch { return false; }
};
// auto-maintien : courant de la LED au repos, marche enfoncée, marche relâchée, puis après un appui sur l'arrêt (NF)
const latching = (() => { const known = new WeakMap<Circuit, number[]>(); return (c: Circuit): number[] => {
  let v = known.get(c); if (v) return v;
  v = [NaN, NaN, NaN, NaN];
  try {
    const run = live(c), led = of(c, 'led')[0];
    const start = of(c, 'button').filter(p => p.props.contact !== 'NC').map(p => p.id), stop = of(c, 'button').filter(p => p.props.contact === 'NC').map(p => p.id);
    if (run && led) v = [[], start, [], stop, []].map(ids => (run(40, new Set(ids)).sol.iElem[led.label] ?? 0) * 1000).filter((_, i) => i !== 3);
  } catch { /* montage impossible à simuler */ }
  known.set(c, v); return v; }; })();
const activeBuz = (c: Circuit) => c.parts.filter(p => p.props.pn === 'BUZZER-ACTIVE');
const beeps = (c: Circuit, pressed: boolean) => {
  try { return buzzing(c.parts, simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).pinV).length > 0; } catch { return false; }
};
// ding-dong : silence au repos, puis bouton enfoncé une note aiguë suivie d'une plus grave
const dingDong = once(c => {
  const idle = observe(c, 1500), held = observe(c, 2000, true); if (!idle || !held || idle.some(f => Object.keys(f.buzz).length)) return false;
  const notes = held.map(f => Object.values(f.buzz)[0]).filter(Boolean);
  return notes.some((hz, i) => i > 0 && hz < notes[i - 1]);
});
const rings = once(c => { const idle = observe(c, 300), held = observe(c, 300, true); const sound = (f: McuFrame) => Object.keys(f.buzz).length > 0; return !!idle && !!held && !idle.some(sound) && sound(held[held.length - 1]); });
const dims = once(c => {
  const [a, b, d] = [0, 50, 100].map(pos => { const x = turned(c, pos); const f = observe(x, 300); return f ? ledOf(x, f[f.length - 1]) : NaN; });
  return Math.abs(d - a) > 3 && b > Math.min(a, d) + 0.5 && b < Math.max(a, d) - 0.5 && Math.max(a, d) <= 25;
});
const follows = once(c => {
  const id = of(c, 'servo')[0]?.id;
  const [a, b, d] = [0, 50, 100].map(pos => { const f = observe(turned(c, pos), 300); return f ? f[f.length - 1].servos[id] : NaN; });
  return Math.abs(d - a) >= 90 && b > Math.min(a, d) + 10 && b < Math.max(a, d) - 10;
});
// comparateur AOP : la LED s'allume avec le curseur du potentiomètre à 30 % et s'éteint à 70 %
const switches = once(c => { const [a, b] = [30, 70].map(pos => ledMa(turned(c, pos), false)); return lit(a) && b < 0.1; });
const coded = (c: Circuit, code: string): Circuit => ({ ...c, parts: c.parts.map(p => p.type === 'uno' ? { ...p, props: { ...p.props, code } } : p) });
const skeleton = (hint: string, top = '') => `${top}// ${hint}

void setup() {

}

void loop() {

}
`;
const addParts = 'Le bouton « ＋ pièces », en haut, ouvre le tiroir ; « </> Code » revient au programme.';

// CAN/CNA : le programme écrit sur D9 D8 le nombre 0 à 3 lu sur A0 ; une échelle R-2R (20 k, 20 k, 10 k, 20 k) en refait une tension.
const CAN_POS = [0, 37, 63, 100]; // positions du potentiomètre au milieu de chaque quart, dans un sens comme dans l'autre
const codes = (c: Circuit, volts: (f: McuFrame) => number) => CAN_POS.map(pos => { const f = observe(turned(c, pos), 300); return f ? volts(f[f.length - 1]) : NaN; });
const counts = (v: number[], step: number) => [v, [...v].reverse()].some(x => x.every((y, n) => Math.abs(y - n * step) < 0.25));
const a0Wired = (c: Circuit) => potWired(c) && linked(c, pin(c, 'potentiometer', '2'), uno(c, 'A0'));
const converts = once(c => {
  const u = of(c, 'uno')[0]; if (!u || !a0Wired(c)) return false;
  const bit = (f: McuFrame, name: string) => (f.r.pinV[`${u.id}.${name}`] ?? 0) > 2.5 ? 1 : 0;
  return counts(codes(c, f => bit(f, 'D8') + 2 * bit(f, 'D9')), 1);
});
type End = [Part[], string[]];
// les résistances de cette valeur, dans les deux sens : [pièce, une broche, l'autre]
const rEnds = (c: Circuit, ohms: number) => of(c, 'resistor').filter(p => parseValue(p.props.resistance, 1000) === ohms).flatMap(p => [[p, '1', '2'], [p, '2', '1']] as const);
// première moitié de l'échelle : 20 k de D8 au point A, 20 k de A à la masse
const halves = (c: Circuit) => rEnds(c, 20000).flatMap(([a, x, y]) => linked(c, [[a], [x]], uno(c, 'D8')) && rEnds(c, 20000).some(([b, u, v]) => b !== a && linked(c, [[b], [u]], [[a], [y]]) && linked(c, [[b], [v]], zero(c))) ? [[[a], [y]] as End] : []);
const laddered = once(c => halves(c).some(node => rEnds(c, 10000).some(([r, m, n]) => linked(c, [[r], [m]], node) && rEnds(c, 20000).some(([s, d, e]) => linked(c, [[s], [d]], uno(c, 'D9')) && linked(c, [[s], [e]], [[r], [n]])) && converts(c) && counts(codes(c, f => f.r.pinV[`${r.id}.${n}`] ?? NaN), 1.25))));

// Microcontrôleur (arrosage) : la broche D8 commande la pompe par un transistor, d'après le capteur lu sur A0.
const driven = (c: Circuit) => between(c, 'resistor', uno(c, 'D8'), pin(c, 'npn', 'B')) && !linked(c, uno(c, 'D8'), pin(c, 'npn', 'B')) && linked(c, pin(c, 'npn', 'E'), zero(c));
const pumpWired = (c: Circuit) => driven(c) && between(c, 'motor', uno(c, '5V'), pin(c, 'npn', 'C')) && linked(c, pin(c, 'diode', 'K'), uno(c, '5V')) && linked(c, pin(c, 'diode', 'A'), pin(c, 'npn', 'C'));
const waters = once(c => {
  const u = of(c, 'uno')[0], m = of(c, 'motor')[0]; if (!u || !m || !a0Wired(c) || !pumpWired(c)) return false;
  const seen = new Set<boolean>();
  const right = [20, 80].every(pos => {
    const x = turned(c, pos), f = observe(x, 300); if (!f) return false;
    const v = f[f.length - 1].r.pinV, dry = (v[`${u.id}.A0`] ?? 0) < 2.5; seen.add(dry);
    return Math.abs((v[`${m.id}.1`] ?? 0) - (v[`${m.id}.2`] ?? 0)) > 3 === dry;
  });
  return right && seen.size === 2;
});

export const MISSIONS: Mission[] = [
  {
    id: 'led', title: TITLES.led, goal: 'Construisez de zéro le premier circuit de tout électronicien.', view: 'schematic',
    start: () => empty('Mission : allumer une LED'),
    steps: [
      { text: 'Ajoutez une pile (tiroir : « Pile / source »).', done: has('battery') },
      { text: 'Ajoutez une résistance. Elle limitera le courant.', done: has('resistor') },
      { text: 'Ajoutez une LED.', done: has('led') },
      { text: 'Ajoutez la masse : le 0 V de référence.', done: has('ground') },
      { text: 'Reliez le − de la pile à la masse.', help: wire, done: c => linked(c, [of(c, 'battery'), ['-']], [of(c, 'ground'), ['G']]) },
      { text: 'Reliez le + de la pile à la résistance.', help: wire, done: c => linked(c, [of(c, 'battery'), ['+']], [of(c, 'resistor'), ['1', '2']]) },
      { text: 'Reliez l\'autre patte de la résistance à l\'anode (A) de la LED.', help: wire, done: c => linked(c, [of(c, 'resistor'), ['1', '2']], [of(c, 'led'), ['A']]) },
      { text: 'Reliez la cathode (K) de la LED à la masse.', help: wire, done: c => linked(c, [of(c, 'led'), ['K']], [of(c, 'ground'), ['G']]) },
      { text: 'La LED doit recevoir entre 3 et 25 mA.', help: 'Vérifiez que le courant traverse bien la résistance, et que sa valeur est entre 300 Ω et 2 kΩ.', done: c => lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Vous remplacez la résistance de 1 kΩ par 10 kΩ. La LED…', options: ['brille moins fort', 'brille plus fort', 'ne change pas'], answer: 0, why: 'Le courant vaut environ (9 V − 2 V) / R : dix fois plus de résistance, dix fois moins de courant.' },
  },
  {
    id: 'button', title: TITLES.button, goal: 'Faites que la LED ne s\'allume que lorsqu\'on appuie sur un bouton.', view: 'schematic',
    start: from('Mission : commander la LED', 'La LED est allumée en permanence. Ajoutez un bouton pour la commander.'),
    steps: [
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Faites passer le courant par le bouton : supprimez le fil entre la pile et la résistance, puis reliez pile + → bouton → résistance.', help: 'Touchez le fil puis « Supprimer ». La LED doit être éteinte au repos et allumée bouton enfoncé.', done: c => lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Au repos, le contact de ce bouton poussoir est…', options: ['ouvert : le courant ne passe pas', 'fermé : le courant passe'], answer: 0, why: 'C\'est un contact « normalement ouvert » : il ne se ferme que tant qu\'on appuie.' },
  },
  {
    id: 'breadboard', title: TITLES.breadboard, goal: 'Montez le circuit de la LED comme sur une vraie plaque, sans soudure.', view: 'breadboard',
    start: from('Mission : la plaque d\'essai', 'Pile 9 V, résistance, LED : à monter sur la plaque.'),
    steps: [
      { text: 'Posez les pièces sur la plaque (« Placer auto », puis déplacez-les si vous voulez).', done: placed('breadboard', onBreadboard) },
      { text: 'Câblez jusqu\'à ce que la plaque corresponde au schéma.', help: 'Touchez un trou puis un autre pour poser un fil, ou utilisez « Câbler auto ». « Vérifier / schéma » dit ce qui diffère.', done: c => compare(c).length === 0 },
    ],
    quiz: { q: 'Les trous a à e d\'une même colonne sont…', options: ['reliés entre eux', 'indépendants', 'reliés aussi aux trous f à j'], answer: 0, why: 'Chaque demi-colonne est une bande de métal. La rainure du milieu sépare a–e de f–j.' },
  },
  {
    id: 'pcb', title: TITLES.pcb, goal: 'Transformez le circuit en circuit imprimé prêt à fabriquer.', view: 'pcb',
    start: from('Mission : la carte imprimée', 'Pile 9 V, résistance, LED : à transformer en carte.'),
    steps: [
      { text: 'Placez les composants sur la carte (« Placer auto »).', done: placed('pcb', p => !!LIB[p.type] && hasFoot(p)) },
      { text: 'Choisissez un plan de masse sur la face B.Cu (colonne de gauche).', help: 'Le plan de masse donne au courant un retour court et réduit les parasites (CEM).', done: c => !!(c.board as { plane?: string } | undefined)?.plane },
      { text: 'Tracez les pistes (« Router auto »).', done: c => ratsnest(c).length === 0 },
      { text: 'La carte doit passer la vérification (DRC).', help: '« Vérifier (DRC) » montre les erreurs.', done: c => drc(c).length === 0 },
    ],
    quiz: { q: 'À quoi sert surtout un plan de masse ?', options: ['à offrir un retour court au courant et réduire les parasites', 'à augmenter la tension de la pile', 'à rendre la carte plus jolie'], answer: 0, why: 'Un retour court sous chaque piste réduit la boucle de courant, donc ce que la carte rayonne et capte.' },
  },
  {
    id: 'npn', title: TITLES.npn, goal: 'Un petit courant en commande un plus grand : le bouton pilote la LED à travers un transistor.', view: 'schematic',
    start: from('Mission : le transistor', 'La LED est allumée en permanence. Un transistor NPN va la commander.'),
    steps: [
      { text: 'Ajoutez un transistor NPN.', done: has('npn') },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K au collecteur (C) et l\'émetteur (E) à la masse.', help: 'Touchez le fil puis « Supprimer ».', done: c => linked(c, pin(c, 'led', 'K'), pin(c, 'npn', 'C')) && linked(c, pin(c, 'npn', 'E'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Ajoutez une deuxième résistance : elle protégera la base.', done: c => of(c, 'resistor').length >= 2 },
      { text: 'Reliez pile + → bouton → résistance → base (B).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Jamais de bouton directement sur la base : le transistor grillerait.', done: c => lit(ledMa(c, true)) && ledMa(c, false) < 0.1 && baseMa(c, false) < 0.001 && baseMa(c, true) <= 20 },
      { text: 'Ajoutez une résistance de 100 kΩ entre la base et la masse.', help: 'Sans elle, la base reste « en l\'air » bouton relâché et capte les parasites (CEM).', done: c => between(c, 'resistor', pin(c, 'npn', 'B'), gnd(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Dans ce montage, le courant qui passe par le bouton est…', options: ['bien plus petit que celui de la LED', 'le même que celui de la LED', 'plus grand que celui de la LED'], answer: 0, why: 'Le bouton ne fournit que le courant de base ; le transistor laisse passer celui, plus grand, de la LED.' },
  },
  {
    id: 'relay', title: TITLES.relay, goal: 'Commandez un relais, et protégez le transistor contre sa bobine.', view: 'schematic',
    start: () => build('Mission : le relais', 'Le bouton commande déjà le transistor. Ajoutez le relais. Contacts en très basse tension uniquement.', [
      ['battery', 'VCC1', '9V', 0, 900], ['button', 'SW1', '', 900, 900], ['resistor', 'R1', '2k2', 1300, 900], ['resistor', 'R2', '100k', 1800, 1300, 90], ['npn', 'Q1', 'BC547', 2100, 900], ['ground', 'GND1', '', 1200, 1800],
    ], [
      ['SW1.1', 'VCC1.+', [700, 0], [0, 0]], ['SW1.2', 'R1.1'], ['R1.2', 'Q1.B'], ['R2.1', 'Q1.B', [1800, 900]],
      ['R2.2', 'GND1.G', [1800, 1800]], ['Q1.E', 'GND1.G', [2200, 1800]], ['VCC1.-', 'GND1.G', [0, 1800]],
    ]),
    steps: [
      { text: 'Ajoutez un relais et réglez sa bobine sur 9 V.', done: c => of(c, 'relay').some(p => p.props.coil === '9V') },
      { text: 'Branchez la bobine : A1 au + de la pile, A2 au collecteur (C).', help: wire, done: c => linked(c, pin(c, 'relay', 'A1', 'A2'), plus(c)) && linked(c, pin(c, 'relay', 'A1', 'A2'), pin(c, 'npn', 'C')) },
      { text: 'Ajoutez une diode en travers de la bobine : cathode (K) au +, anode (A) au collecteur.', help: 'C\'est la diode de roue libre. Sans elle, la coupure de la bobine produit une pointe de tension qui abîme le transistor et rayonne des parasites.', done: c => linked(c, pin(c, 'diode', 'K'), plus(c)) && linked(c, pin(c, 'diode', 'A'), pin(c, 'npn', 'C')) },
      { text: 'Sur le contact : pile + → COM, puis NO → résistance → LED → masse.', help: 'Ajoutez une résistance (1 kΩ) et une LED. Elle doit s\'allumer seulement bouton enfoncé.', done: c => linked(c, pin(c, 'relay', 'COM'), plus(c)) && linked(c, pin(c, 'relay', 'NO'), [[...of(c, 'resistor'), ...of(c, 'led')], ['1', '2', 'A']]) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'La diode en travers de la bobine sert à…', options: ['absorber la pointe de tension à la coupure', 'allumer le relais plus vite', 'empêcher la pile de se décharger'], answer: 0, why: 'Une bobine s\'oppose à l\'arrêt brutal du courant : la diode lui offre un chemin pour s\'éteindre sans surtension.' },
  },
  {
    id: 'ne555', title: TITLES.ne555, goal: 'Faites clignoter une LED toute seule avec le circuit NE555.', view: 'schematic',
    start: () => build('Mission : le clignotant', 'Alimentation (avec son condensateur de découplage C1) et LED déjà branchées. Il manque ce qui donne le rythme.', [
      ['battery', 'VCC1', '9V', -200, 500], ['dip8', 'U1', 'NE555', 900, 500], ['capacitor', 'C1', '100n', 200, 500, 90], ['resistor', 'R1', '470', 600, 1100, 90], ['led', 'LED1', 'Red', 600, 1500, 90], ['ground', 'GND1', '', 900, 1800],
    ], [
      ['VCC1.+', 'U1.8', [-200, 0], [1200, 0], [1200, 400]], ['C1.1', 'U1.8', [200, 0], [1200, 0], [1200, 400]], ['U1.4', 'U1.8', [500, 700], [500, 0], [1200, 0], [1200, 400]],
      ['U1.3', 'R1.1', [600, 600]], ['R1.2', 'LED1.A'],
      ['VCC1.-', 'GND1.G', [-200, 1800]], ['C1.2', 'GND1.G', [200, 1800]], ['U1.1', 'GND1.G', [400, 400], [400, 1800]], ['LED1.K', 'GND1.G', [600, 1800]],
    ]),
    steps: [
      { text: 'Reliez la broche 2 (TRIG) à la broche 6 (THR).', help: wire, done: c => linked(c, pin(c, 'dip8', '2'), pin(c, 'dip8', '6')) },
      { text: 'Ajoutez une résistance de 10 kΩ entre le + de la pile et la broche 7 (DIS).', done: c => between(c, 'resistor', plus(c), pin(c, 'dip8', '7')) },
      { text: 'Ajoutez une résistance de 47 kΩ entre la broche 7 et la broche 6.', done: c => between(c, 'resistor', pin(c, 'dip8', '7'), pin(c, 'dip8', '6')) },
      { text: 'Ajoutez un condensateur de 10 µF entre la broche 6 et la masse.', help: 'Réglez bien la valeur : 10u.', done: c => between(c, 'capacitor', pin(c, 'dip8', '6'), gnd(c)) },
      { text: 'La LED doit clignoter.', help: 'Si elle reste fixe, vérifiez les valeurs : 10 kΩ, 47 kΩ et 10 µF.', done: blinks },
    ],
    quiz: { q: 'Pour que la LED clignote plus lentement, on peut…', options: ['augmenter le condensateur de 10 µF', 'diminuer le condensateur de 10 µF', 'changer la couleur de la LED'], answer: 0, why: 'Un condensateur plus grand met plus de temps à se charger et à se décharger.' },
  },
  {
    id: 'blink', title: TITLES.blink, goal: 'Faites clignoter une LED avec un programme sur une carte Arduino Uno.', view: 'schematic',
    start: () => coded(build('Mission : premier programme', 'Une carte Arduino Uno, à câbler et à programmer.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Faites clignoter la LED branchée sur la broche 8.')),
    steps: [
      { text: 'Ajoutez une résistance et une LED.', help: addParts, done: c => has('resistor')(c) && has('led')(c) },
      { text: 'Reliez D8 → résistance → LED (A), puis la cathode (K) à une broche GND de la carte.', help: wire, done: c => linked(c, pin(c, 'resistor', '1', '2'), uno(c, 'D8')) && linked(c, pin(c, 'resistor', '1', '2'), pin(c, 'led', 'A')) && linked(c, pin(c, 'led', 'K'), zero(c)) },
      { text: 'Écrivez le programme qui fait clignoter la LED, puis lancez la simulation.', help: 'Dans setup() : pinMode(8, OUTPUT); Dans loop() : digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);', done: blinking },
    ],
    quiz: { q: 'delay(500) fait attendre…', options: ['une demi-seconde', 'cinq secondes', '500 secondes'], answer: 0, why: 'delay() compte en millisecondes : 500 ms, c\'est une demi-seconde.' },
  },
  {
    id: 'doorbell', title: TITLES.doorbell, goal: 'La carte lit un bouton et fait sonner un buzzer.', view: 'schematic',
    start: () => coded(build('Mission : la sonnette', 'Bouton sur D2, buzzer sur D8.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Le buzzer (D8) sonne tant que le bouton (D2) est enfoncé.')),
    steps: [
      { text: 'Ajoutez un bouton poussoir et un buzzer.', help: addParts, done: c => has('button')(c) && has('buzzer')(c) },
      { text: 'Branchez le bouton entre D2 et GND.', help: wire, done: c => between(c, 'button', digital(c), zero(c)) },
      { text: 'Branchez le buzzer : + sur D8, − sur GND.', help: wire, done: c => linked(c, pin(c, 'buzzer', '+'), digital(c)) && linked(c, pin(c, 'buzzer', '-'), zero(c)) },
      { text: 'Programmez : le buzzer sonne seulement quand on appuie.', help: 'pinMode(2, INPUT_PULLUP); le bouton enfoncé se lit LOW. Utilisez tone(8, 440); et noTone(8);', done: rings },
    ],
    quiz: { q: 'Avec INPUT_PULLUP, bouton relâché, digitalRead donne…', options: ['HIGH', 'LOW', 'une valeur au hasard'], answer: 0, why: 'La résistance de tirage interne maintient l\'entrée à l\'état haut : elle ne reste jamais « en l\'air » à capter les parasites (CEM).' },
  },
  {
    id: 'dimmer', title: TITLES.dimmer, goal: 'Un potentiomètre règle la luminosité d\'une LED.', view: 'schematic',
    start: () => coded(build('Mission : le variateur', 'La LED est déjà branchée sur D9, une sortie PWM.', [['uno', 'UNO1', '', 0, 500], ['resistor', 'R1', '470', 900, 300], ['led', 'LED1', 'Green', 1400, 300]],
      [['UNO1.D9', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'UNO1.GND', [1600, 1250], [-450, 1250], [-450, 200]]]), skeleton('La LED (D9) suit le potentiomètre (A0).')),
    steps: [
      { text: 'Ajoutez un potentiomètre.', help: addParts, done: has('potentiometer') },
      { text: 'Branchez ses extrémités (1 et 3) sur 5V et GND, et son curseur (2) sur A0.', help: wire, done: potWired },
      { text: 'Programmez : la luminosité suit le potentiomètre.', help: 'analogRead(A0) donne 0 à 1023 ; analogWrite(9, valeur) attend 0 à 255 : divisez par 4.', done: dims },
    ],
    quiz: { q: 'analogWrite(9, 64) envoie sur la broche…', options: ['du 5 V un quart du temps, très vite', 'une tension continue de 1,25 V', '64 V'], answer: 0, why: 'C\'est la PWM : la broche ne connaît que 0 V et 5 V, et l\'œil voit la moyenne. Ces fronts rapides rayonnent : gardez les fils courts (CEM).' },
  },
  {
    id: 'servo', title: TITLES.servo, goal: 'Le potentiomètre choisit l\'angle d\'un servomoteur.', view: 'schematic',
    start: () => coded(build('Mission : le servomoteur', 'Le potentiomètre est déjà branché sur A0.', [['uno', 'UNO1', '', 0, 500], ['potentiometer', 'P1', '10k', -1100, 600]],
      [['P1.1', 'UNO1.GND', [-1300, 200]], ['P1.2', 'UNO1.A0'], ['P1.3', 'UNO1.5V', [-500, 600], [-500, 0]]]), skeleton('Le servomoteur (D6) suit le potentiomètre (A0).', '#include <Servo.h>\nServo bras;\n\n')),
    steps: [
      { text: 'Ajoutez un servomoteur.', help: addParts, done: has('servo') },
      { text: 'Branchez VCC sur 5V, GND sur GND et SIG sur D6.', help: wire, done: c => linked(c, pin(c, 'servo', 'VCC'), uno(c, '5V')) && linked(c, pin(c, 'servo', 'GND'), zero(c)) && linked(c, pin(c, 'servo', 'SIG'), digital(c)) },
      { text: 'Ajoutez un condensateur de 100 µF entre VCC et GND, près du servo.', help: 'Au démarrage, le moteur tire un courant brusque qui peut faire redémarrer la carte et brouiller les mesures (CEM). Valeur : 100u.', done: c => of(c, 'capacitor').some(p => parseValue(p.props.capacitance) >= 4.7e-5 && between({ ...c, parts: c.parts.filter(x => x.type !== 'capacitor' || x === p) }, 'capacitor', pin(c, 'servo', 'VCC'), zero(c))) },
      { text: 'Programmez : l\'angle suit le potentiomètre.', help: 'Dans setup() : bras.attach(6); Dans loop() : bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);', done: follows },
    ],
    quiz: { q: 'Un gros servomoteur doit être alimenté…', options: ['par une alimentation à part, masses reliées', 'par une broche de sortie de la carte', 'sans masse commune'], answer: 0, why: 'La carte ne peut pas fournir son courant. La masse commune donne au signal sa référence.' },
  },
  {
    id: 'aopinv', title: TITLES.aopinv, goal: 'Réglez le gain d\'un amplificateur opérationnel avec deux résistances, et obtenez −4,7 V en sortie.', view: 'schematic',
    start: () => strip(sampleOpamp('aop-inv'), 'Mission : l\'AOP inverseur', 'Alimentation ±12 V (deux piles) et source de 1 V déjà en place. Il manque les deux résistances qui fixent le gain, et la masse de l\'entrée +.', ['R1', 'R2', 'GND4'], []),
    steps: [
      { text: 'Ajoutez une résistance de 10 kΩ (valeur : 10k). Ce sera R1.', help: 'Le tiroir « ＋ pièces » contient les résistances ; touchez-la ensuite pour régler sa valeur.', done: c => added(c, 1e4).length > 0 },
      { text: 'Placez-la entre le + de la source V3 (1 V) et l\'entrée − de l\'AOP (broche 2).', help: wire, done: c => resBetween(c, 1e4, lab(c, 'V3', '+'), pin(c, 'ic_opamp', '2')) },
      { text: 'Ajoutez une résistance de 47 kΩ entre la sortie (broche 3) et l\'entrée − (broche 2) : c\'est la contre-réaction.', help: 'Elle ramène une partie de la sortie sur l\'entrée −. Sans elle, le gain serait énorme et la sortie saturerait.', done: c => resBetween(c, 47e3, pin(c, 'ic_opamp', '3'), pin(c, 'ic_opamp', '2')) },
      { text: 'Reliez l\'entrée + (broche 1) à la masse.', help: wire, done: c => linked(c, pin(c, 'ic_opamp', '1'), gnd(c)) },
      { text: 'Lancez la simulation : la sortie (broche 3) doit valoir environ −4,7 V.', help: 'Gain = −R2 / R1 = −47 k / 10 k. Lisez la tension affichée à la broche 3 de l\'AOP.', done: c => Math.abs(vout(c) + 4.7) < 0.3 },
    ],
    quiz: { q: 'Vous remplacez R2 par 94 kΩ (R1 reste à 10 kΩ). La sortie vaut environ…', options: ['−9,4 V', '−2,35 V', '−4,7 V'], answer: 0, why: 'Gain = −R2 / R1 = −94 k / 10 k = −9,4 V, tant que la sortie reste sous la limite de saturation (environ −10,5 V ici).' },
  },
  {
    id: 'aopcmp', title: TITLES.aopcmp, goal: 'Utilisez un amplificateur opérationnel sans contre-réaction pour allumer une LED au-dessus d\'un seuil de 6 V.', view: 'schematic',
    start: () => strip(sampleOpamp('aop-cmp'), 'Mission : l\'AOP comparateur', 'Alimentation 12 V, potentiomètre, référence de 6 V, résistance et LED sont posés. Il faut câbler les deux entrées et la sortie.', [], [['P1.2', 'U1.1'], ['V3.+', 'U1.2'], ['U1.3', 'R1.1']]),
    steps: [
      { text: 'Reliez le + de la référence de 6 V (V3) à l\'entrée − de l\'AOP (broche 2).', help: wire, done: c => linked(c, lab(c, 'V3', '+'), pin(c, 'ic_opamp', '2')) },
      { text: 'Reliez le curseur du potentiomètre (broche 2 de P1) à l\'entrée + de l\'AOP (broche 1).', help: wire, done: c => linked(c, lab(c, 'P1', '2'), pin(c, 'ic_opamp', '1')) },
      { text: 'Reliez la sortie de l\'AOP (broche 3) à la résistance R1, devant la LED.', help: wire, done: c => linked(c, pin(c, 'ic_opamp', '3'), lab(c, 'R1', '1', '2')) },
      { text: 'La LED doit être allumée avec le curseur à 30 % et éteinte à 70 %.', help: 'Touchez le potentiomètre pour régler sa position. Le seuil est la référence de 6 V : à 30 % le curseur est à 8,4 V, à 70 % il est à 3,6 V.', done: switches },
    ],
    quiz: { q: 'Le curseur est à 4 V alors que la référence est à 6 V. La sortie de l\'AOP est…', options: ['basse : la LED reste éteinte', 'haute : la LED s\'allume', 'à 4 V'], answer: 0, why: 'Sans contre-réaction, la sortie sature : l\'entrée + (4 V) est sous l\'entrée − (6 V), donc elle va en bas de sa plage. Elle ne prend jamais de valeur intermédiaire.' },
  },
  {
    id: 'mosfet', title: TITLES.mosfet, goal: 'Commandez la LED avec un MOSFET : c\'est la tension sur la grille, et non un courant, qui ouvre le passage.', view: 'schematic',
    start: from('Mission : le MOSFET', 'La LED est allumée en permanence. Un MOSFET à canal N (par exemple l\'IRLZ44N du catalogue) va la commander.'),
    steps: [
      { text: 'Ajoutez un MOSFET à canal N depuis le catalogue (cherchez « IRLZ44N »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont G (grille), D (drain) et S (source).', done: c => mos(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K au drain (D) et la source (S) à la masse.', help: 'Touchez le fil puis « Supprimer ».', done: c => linked(c, pin(c, 'led', 'K'), mos(c, 'D')) && linked(c, mos(c, 'S'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Reliez pile + → bouton → grille (G).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Pas de résistance de protection nécessaire ici : la grille ne consomme aucun courant.', done: c => linked(c, mos(c, 'G'), pin(c, 'button', '1', '2')) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
      { text: 'Ajoutez une résistance de 100 kΩ entre la grille et la masse.', help: 'Sans elle, la grille reste « en l\'air » bouton relâché : elle capte les parasites et peut garder sa charge, donc la LED peut s\'allumer toute seule.', done: c => resBetween(c, 1e5, mos(c, 'G'), gnd(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Bouton enfoncé depuis longtemps, le courant qui entre par la grille est…', options: ['pratiquement nul', 'le même que celui de la LED', 'plus grand que celui de la LED'], answer: 0, why: 'La grille est isolée du canal : elle ne prend du courant que le temps de se charger, comme un condensateur. Ensuite seule sa tension compte, et elle doit dépasser le seuil (environ 1,5 V pour un MOSFET « logic level »).' },
  },
  {
    id: 'thyristor', title: TITLES.thyristor, goal: 'Commandez la LED avec un thyristor : une brève impulsion sur la gâchette l\'amorce, puis il reste passant tout seul.', view: 'schematic',
    start: from('Mission : le thyristor', 'La LED est allumée en permanence. Un thyristor (par exemple le BT169 du catalogue) va la commander.'),
    steps: [
      { text: 'Ajoutez un thyristor depuis le catalogue (cherchez « BT169 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont A (anode), K (cathode) et G (gâchette).', done: c => scr(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K de la LED à l\'anode (A) du thyristor et sa cathode (K) à la masse.', help: 'Touchez le fil puis « Supprimer ». Le thyristor se place en série avec la LED, comme un interrupteur.', done: c => linked(c, pin(c, 'led', 'K'), scr(c, 'A')) && linked(c, scr(c, 'K'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir et une résistance de 1 kΩ.', done: c => has('button')(c) && of(c, 'resistor').some(p => p.label !== 'R1') },
      { text: 'Reliez pile + → bouton → résistance → gâchette (G).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Contrairement au MOSFET, la gâchette d\'un thyristor consomme un courant : la résistance le limite.', done: c => linked(c, scr(c, 'G'), [of(c, 'resistor').filter(p => p.label !== 'R1'), ['1', '2']]) && linked(c, pin(c, 'button', '1', '2'), plus(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Une fois le thyristor amorcé, vous relâchez le bouton. La LED…', options: ['reste allumée', 's\'éteint aussitôt', 'clignote'], answer: 0, why: 'Le thyristor se verrouille : tant que le courant anode-cathode reste au-dessus du courant de maintien, il conduit sans plus avoir besoin de la gâchette. Pour l\'éteindre, il faut couper l\'alimentation (ou faire tomber le courant sous ce seuil).' },
  },
  {
    id: 'triac', title: TITLES.triac, goal: 'Commandez la LED avec un triac : une impulsion sur la gâchette l\'amorce, et il laisse passer le courant dans les deux sens.', view: 'schematic',
    start: from('Mission : le triac', 'La LED est allumée en permanence. Un triac (par exemple le BT136 du catalogue) va la commander.'),
    steps: [
      { text: 'Ajoutez un triac depuis le catalogue (cherchez « BT136 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont MT1, MT2 (les deux bornes de puissance) et G (gâchette).', done: c => tri(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K de la LED à MT2 et MT1 à la masse.', help: 'Touchez le fil puis « Supprimer ». Le triac se place en série avec la LED, comme un interrupteur.', done: c => linked(c, pin(c, 'led', 'K'), tri(c, 'MT2')) && linked(c, tri(c, 'MT1'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir et une résistance de 1 kΩ.', done: c => has('button')(c) && of(c, 'resistor').some(p => p.label !== 'R1') },
      { text: 'Reliez pile + → bouton → résistance → gâchette (G).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Comme le thyristor, la gâchette consomme un courant : la résistance le limite.', done: c => linked(c, tri(c, 'G'), [of(c, 'resistor').filter(p => p.label !== 'R1'), ['1', '2']]) && linked(c, pin(c, 'button', '1', '2'), plus(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Pourquoi un triac convient-il mieux qu\'un thyristor pour commander une lampe sur le secteur ?', options: ['il conduit dans les deux sens, donc pendant les deux alternances', 'il consomme moins de courant de gâchette', 'il reste passant sans courant'], answer: 0, why: 'Un thyristor ne laisse passer le courant que de l\'anode vers la cathode : une seule alternance du courant alternatif. Le triac équivaut à deux thyristors montés en sens inverse, avec une seule gâchette.' },
  },
  {
    id: 'diac', title: TITLES.diac, goal: 'Placez un diac en série avec la LED : il bloque tant que la tension reste sous son seuil (environ 32 V), puis conduit d\'un coup.', view: 'schematic',
    start: from('Mission : le diac', 'La LED est allumée en permanence sous 9 V. Un diac (par exemple celui du catalogue) va la bloquer tant que la tension est trop faible.'),
    steps: [
      { text: 'Ajoutez un diac depuis le catalogue (cherchez « DIAC »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses deux broches MT1 et MT2 sont interchangeables : il n\'a pas de gâchette.', done: c => dia(c, 'MT1')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K de la LED à MT1 et MT2 à la masse.', help: 'Touchez le fil puis « Supprimer ». Sous 9 V, la LED doit s\'éteindre : le diac ne conduit pas.', done: c => linked(c, pin(c, 'led', 'K'), dia(c, 'MT1')) && linked(c, dia(c, 'MT2'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) && (ledMa(c, false) < 0.1 || of(c, 'battery').some(p => parseValue(p.props.voltage) >= 40)) },
      { text: 'Réglez la pile à 48 V et la résistance à 2,2 kΩ.', help: 'Au-delà de 32 V environ, le diac « claque » et conduit. La résistance limite alors le courant de la LED (entre 3 et 25 mA).', done: c => of(c, 'battery').some(p => parseValue(p.props.voltage) >= 40) && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Avec la pile à 20 V, que fait le diac ?', options: ['il bloque : aucun courant ne passe', 'il conduit comme une diode', 'il conduit comme un fil'], answer: 0, why: 'Un diac ne conduit qu\'au-delà de sa tension de claquage (environ 32 V), dans un sens comme dans l\'autre. En dessous, c\'est un interrupteur ouvert. Dans un gradateur, il sert à n\'envoyer l\'impulsion sur la gâchette du triac qu\'à partir d\'un certain niveau de tension.' },
  },
  {
    id: 'igbt', title: TITLES.igbt, goal: 'Commandez la LED avec un IGBT : comme un MOSFET, c\'est la tension sur la grille qui ouvre le passage, mais il tient de bien plus fortes puissances.', view: 'schematic',
    start: from('Mission : l\'IGBT', 'La LED est allumée en permanence. Un IGBT (cherchez « IGBT » dans le catalogue) va la commander.'),
    steps: [
      { text: 'Ajoutez un IGBT depuis le catalogue (cherchez « IGBT »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont G (grille), C (collecteur) et E (émetteur).', done: c => igbt(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K au collecteur (C) et l\'émetteur (E) à la masse.', help: 'Touchez le fil puis « Supprimer ».', done: c => linked(c, pin(c, 'led', 'K'), igbt(c, 'C')) && linked(c, igbt(c, 'E'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Reliez pile + → bouton → grille (G).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Comme pour le MOSFET, la grille ne consomme aucun courant, donc pas de résistance de protection. Son seuil est plus haut (environ 5 V) : la pile de 9 V suffit.', done: c => linked(c, igbt(c, 'G'), pin(c, 'button', '1', '2')) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
      { text: 'Ajoutez une résistance de 100 kΩ entre la grille et la masse.', help: 'Sans elle, la grille reste « en l\'air » bouton relâché : elle capte les parasites et peut garder sa charge.', done: c => resBetween(c, 1e5, igbt(c, 'G'), gnd(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Comment un IGBT est-il commandé ?', options: ['par la tension sur sa grille, comme un MOSFET', 'par un courant de base, comme un transistor bipolaire', 'par une impulsion qui le verrouille, comme un thyristor'], answer: 0, why: 'L\'IGBT associe une entrée de MOSFET (grille isolée, pas de courant en régime établi) à une sortie de transistor bipolaire, qui supporte de fortes tensions et de forts courants : variateurs de moteurs, chauffage par induction. Son seuil de grille est plus haut qu\'un MOSFET « logic level » : on le pilote en général sous 10 à 15 V.' },
  },
  {
    id: 'jfet', title: TITLES.jfet, goal: 'Découvrez le JFET : contrairement au MOSFET, il conduit quand sa grille est à 0 V, et c\'est une tension négative entre grille et source qui le bloque.', view: 'schematic',
    start: from('Mission : le JFET', 'La LED est allumée en permanence. Un JFET à canal N (par exemple le J201 du catalogue) va la commander.'),
    steps: [
      { text: 'Ajoutez un JFET à canal N depuis le catalogue (cherchez « J201 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont D (drain), S (source) et G (grille).', done: c => jfet(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K au drain (D) et la grille (G) à la masse.', help: 'Touchez le fil puis « Supprimer ».', done: c => linked(c, pin(c, 'led', 'K'), jfet(c, 'D')) && linked(c, jfet(c, 'G'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Reliez la source (S) à la masse : la LED s\'allume, bien que la grille soit à 0 V.', help: 'Un JFET est « normalement passant » : à tension grille-source nulle, le courant circule.', done: c => (linked(c, jfet(c, 'S'), gnd(c)) && lit(ledMa(c, false))) || resBetween(c, 22e3, jfet(c, 'S'), gnd(c)) },
      { text: 'Remplacez ce fil par une résistance de 22 kΩ entre la source et la masse : la LED s\'éteint.', help: 'Touchez le fil puis « Supprimer ». Le courant du JFET traverse la résistance et monte la source au-dessus de la grille : la tension grille-source devient négative et pince le canal.', done: c => resBetween(c, 22e3, jfet(c, 'S'), gnd(c)) && linked(c, jfet(c, 'G'), gnd(c)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Grille et source reliées toutes deux à la masse, le JFET…', options: ['conduit', 'est bloqué', 'conduit seulement si la grille est positive'], answer: 0, why: 'Un JFET est normalement passant : à tension grille-source nulle, il laisse passer son courant maximal. Il se bloque quand cette tension devient négative (environ −2 V ici, la « tension de pincement »). La résistance de source en fabrique une toute seule : c\'est l\'autopolarisation.' },
  },
  {
    id: 'pmos', title: TITLES.pmos, goal: 'Commandez la LED côté positif avec un MOSFET à canal P : il conduit quand sa grille est tirée vers la masse, sous la tension de sa source.', view: 'schematic',
    start: from('Mission : le MOSFET canal P', 'La LED est allumée en permanence. Un MOSFET à canal P (par exemple l\'IRF9540N du catalogue) va couper son alimentation, côté positif de la pile.'),
    steps: [
      { text: 'Ajoutez un MOSFET à canal P depuis le catalogue (cherchez « IRF9540N »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont G (grille), D (drain) et S (source). L\'AO3401 (version CMS) convient aussi.', done: c => pmos(c, 'G')[0].length > 0 },
      { text: 'Supprimez le fil entre la pile (+) et la résistance R1, puis reliez pile + à la source (S) et le drain (D) à R1.', help: 'Touchez le fil puis « Supprimer ». Un canal P se place du côté du positif : sa source va à l\'alimentation, contrairement au canal N dont la source va à la masse.', done: c => linked(c, plus(c), pmos(c, 'S')) && linked(c, pmos(c, 'D'), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) },
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Reliez la grille (G) au bouton, et l\'autre côté du bouton à la masse.', help: 'Bouton enfoncé, la grille tombe à 0 V alors que la source est à 9 V : la tension grille-source vaut −9 V, le MOSFET conduit et la LED s\'allume.', done: c => linked(c, pmos(c, 'G'), pin(c, 'button', '1', '2')) && linked(c, pin(c, 'button', '1', '2'), gnd(c)) && lit(ledMa(c, true)) },
      { text: 'Ajoutez une résistance de 100 kΩ entre la grille et la pile +.', help: 'Bouton relâché, elle tire la grille au niveau de la source : tension grille-source nulle, le MOSFET est bloqué et la LED éteinte. Sans elle, la grille reste « en l\'air ».', done: c => resBetween(c, 1e5, pmos(c, 'G'), plus(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Pour bloquer un MOSFET à canal P, il faut que la tension de grille soit…', options: ['proche de celle de la source', 'à 0 V, la masse', 'plus basse que celle de la source'], answer: 0, why: 'Un canal P conduit quand sa grille est plus basse que sa source d\'au moins son seuil (tension grille-source négative). Pour le bloquer, on ramène la grille au niveau de la source, ici avec la résistance vers le +. C\'est l\'inverse du canal N, qui conduit quand la grille est plus haute que la source.' },
  },
  {
    id: 'pnp', title: TITLES.pnp, goal: 'Commandez la LED côté positif avec un transistor PNP : il conduit quand sa base est tirée sous la tension de son émetteur, donc quand un courant en sort.', view: 'schematic',
    start: from('Mission : le transistor PNP', 'La LED est allumée en permanence. Un transistor PNP (par exemple le 2N3906 du catalogue) va couper son alimentation, côté positif de la pile.'),
    steps: [
      { text: 'Ajoutez un transistor PNP depuis le catalogue (cherchez « 2N3906 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont B (base), C (collecteur) et E (émetteur). Le BC557, le TIP32C et le TIP127 conviennent aussi.', done: c => pnp(c, 'B')[0].length > 0 },
      { text: 'Supprimez le fil entre la pile (+) et la résistance R1, puis reliez pile + à l\'émetteur (E) et le collecteur (C) à R1.', help: 'Touchez le fil puis « Supprimer ». Un PNP se place du côté du positif : son émetteur va à l\'alimentation, contrairement au NPN dont l\'émetteur va à la masse.', done: c => linked(c, plus(c), pnp(c, 'E')) && linked(c, pnp(c, 'C'), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) },
      { text: 'Ajoutez un bouton poussoir et une résistance de 10 kΩ pour protéger la base.', done: c => has('button')(c) && of(c, 'resistor').some(p => p.label !== 'R1') },
      { text: 'Reliez la base (B) à la résistance, la résistance au bouton, et le bouton à la masse.', help: 'Bouton enfoncé, un courant sort de la base vers la masse : le transistor conduit et la LED s\'allume. Jamais de bouton directement sur la base.', done: c => linked(c, pnp(c, 'B'), [of(c, 'resistor').filter(p => p.label !== 'R1'), ['1', '2']]) && linked(c, pin(c, 'button', '1', '2'), gnd(c)) && lit(ledMa(c, true)) },
      { text: 'Ajoutez une résistance de 100 kΩ entre la base et la pile +.', help: 'Bouton relâché, elle ramène la base au niveau de l\'émetteur : plus de courant de base, le transistor est bloqué et la LED éteinte. Sans elle, la base reste « en l\'air ».', done: c => resBetween(c, 1e5, pnp(c, 'B'), plus(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Pour qu\'un transistor PNP conduise, sa base doit être…', options: ['environ 0,7 V sous l\'émetteur, avec un courant qui sort de la base', 'environ 0,7 V au-dessus de l\'émetteur, avec un courant qui entre dans la base', 'laissée en l\'air'], answer: 0, why: 'Le PNP est le miroir du NPN : un NPN conduit quand un courant entre dans sa base, un PNP quand un courant en sort, la base étant environ 0,7 V sous l\'émetteur. Pour le bloquer, on ramène la base au niveau de l\'émetteur, ici avec la résistance vers le +.' },
  },
  {
    id: 'inductor', title: TITLES.inductor, goal: 'Découvrez l\'inductance : en courant continu établi, ce n\'est qu\'un fil. En série avec la LED elle ne change rien, en parallèle elle la court-circuite.', view: 'schematic',
    start: from('Mission : l\'inductance', 'La LED est allumée, alimentée par la pile à travers R1. Une inductance du catalogue va y être ajoutée.'),
    steps: [
      { text: 'Ajoutez une inductance depuis le catalogue (cherchez « INDUCTOR »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; elle a deux broches, sans polarité.', done: c => c.parts.some(p => p.props.sym === 'ind') },
      { text: 'Placez-la en série entre R1 et la LED : supprimez le fil entre R1 et l\'anode (A) de la LED, puis passez par l\'inductance. La LED reste allumée.', help: 'Touchez le fil puis « Supprimer ». En courant continu, une fois le régime établi, l\'inductance laisse passer le courant comme un simple fil.', done: c => (coil(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) && !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) && lit(ledMa(c, false))) || (coil(c, pin(c, 'led', 'A'), pin(c, 'led', 'K')) && ledMa(c, false) < 0.1) },
      { text: 'Placez maintenant l\'inductance en parallèle de la LED, entre son anode (A) et sa cathode (K) : la LED s\'éteint.', help: 'Rétablissez le fil entre R1 et la LED, puis reliez l\'inductance aux deux broches de la LED. Le courant préfère le fil (l\'inductance) à la LED : elle est court-circuitée.', done: c => coil(c, pin(c, 'led', 'A'), pin(c, 'led', 'K')) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Une fois le courant établi, une inductance en courant continu se comporte comme…', options: ['un fil (un court-circuit)', 'un interrupteur ouvert', 'une résistance'], answer: 0, why: 'Une inductance s\'oppose aux variations du courant, pas à sa valeur : une fois le courant stable, plus rien ne varie et elle se réduit à son fil. C\'est quand le courant change, à l\'ouverture d\'un bouton ou en courant alternatif, qu\'elle réagit, par exemple avec une surtension aux bornes d\'un relais qu\'on coupe.' },
  },
  {
    id: 'zener', title: TITLES.zener, goal: 'Faites de la diode Zener un seuil : montée en inverse, elle ne laisse passer le courant qu\'au-delà de sa tension (5,1 V), et la LED ne s\'allume qu\'à ce prix.', view: 'schematic',
    start: from('Mission : la Zener', 'La LED est allumée sous 9 V. Une diode Zener 5,1 V du catalogue va lui imposer un seuil.'),
    steps: [
      { text: 'Ajoutez une diode Zener depuis le catalogue (cherchez « ZENER »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont A (anode) et K (cathode), sa valeur est 5V1 : la tension où elle conduit en inverse.', done: c => zener(c, 'K')[0].length > 0 },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K de la LED à la cathode (K) de la Zener et l\'anode (A) de la Zener à la masse.', help: 'Touchez le fil puis « Supprimer ». La Zener est montée à l\'envers : sa cathode côté LED. Sous 9 V la LED reste allumée : il reste 9 − 5,1 V pour la LED et R1.', done: c => linked(c, pin(c, 'led', 'K'), zener(c, 'K')) && linked(c, zener(c, 'A'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) && (lit(ledMa(c, false)) || volts(c) < 8) },
      { text: 'Réglez la pile à 6 V : la LED s\'éteint.', help: 'Il faut 5,1 V pour la Zener et environ 2 V pour la LED : à 6 V, la Zener ne conduit pas et le courant s\'arrête.', done: c => volts(c) <= 7 && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Avec cette Zener de 5,1 V montée en inverse en série avec la LED, la LED peut s\'allumer à partir de…', options: ['environ 7 V (5,1 V de la Zener + environ 2 V de la LED)', 'environ 2 V, comme sans la Zener', 'exactement 5,1 V'], answer: 0, why: 'En inverse, la Zener bloque jusqu\'à sa tension Zener (5,1 V), puis la tient à peu près constante : c\'est un seuil, et la base d\'une référence de tension. Elle s\'ajoute au seuil de la LED. Montée dans l\'autre sens, elle se comporterait comme une diode ordinaire (environ 0,7 V).' },
  },
  {
    id: 'schottky', title: TITLES.schottky, goal: 'Découvrez la diode Schottky : elle ne « mange » que 0,2 à 0,4 V, contre 0,7 V pour une diode ordinaire, ce qui compte quand la pile est faible.', view: 'schematic',
    start: from('Mission : la Schottky', 'La LED est allumée sous 9 V. Une diode Schottky du catalogue va être placée sur le fil positif, comme protection contre une inversion de la pile.'),
    steps: [
      { text: 'Ajoutez une diode Schottky depuis le catalogue (cherchez « 1N5819 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont A (anode) et K (cathode). La BAT54 (petit signal, CMS), la SS34 (3 A, CMS), la 1N5822 (3 A) et la SB560 (5 A) conviennent aussi.', done: c => schottky(c, 'K')[0].length > 0 },
      { text: 'Supprimez le fil entre la pile (+) et R1, puis reliez pile + à l\'anode (A) de la Schottky et sa cathode (K) à R1. La LED reste allumée.', help: 'Touchez le fil puis « Supprimer ». La diode laisse passer le courant dans le sens pile → LED et le bloquerait si la pile était branchée à l\'envers.', done: c => linked(c, plus(c), schottky(c, 'A')) && linked(c, schottky(c, 'K'), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) && (lit(ledMa(c, false)) || volts(c) <= 3.5) },
      { text: 'Réglez la pile à 3 V et R1 à 100 Ω : la LED doit recevoir au moins 6 mA.', help: 'Avec une diode ordinaire (0,7 V) à la place, la LED n\'aurait qu\'environ 4 mA : la Schottky garde 0,4 V de plus pour la LED et R1.', done: c => volts(c) <= 3.5 && ledMa(c, false) >= 6 && ledMa(c, false) <= 25 },
    ],
    quiz: { q: 'Pourquoi choisir une Schottky plutôt qu\'une diode ordinaire pour protéger un montage sur pile ?', options: ['elle fait chuter moins la tension (environ 0,3 V au lieu de 0,7 V)', 'elle laisse passer le courant dans les deux sens', 'elle ne chauffe jamais'], answer: 0, why: 'Une diode Schottky (jonction métal-semiconducteur) a un seuil bas, environ 0,2 à 0,4 V, et commute très vite. Sur une pile de 3 V, perdre 0,3 V plutôt que 0,7 V laisse nettement plus de tension au montage. Son défaut : un courant de fuite en inverse plus élevé.' },
  },
  {
    id: 'tvs', title: TITLES.tvs, goal: 'Protégez le montage d\'une surtension avec une diode TVS : montée en inverse, elle écrête la tension à environ 12 V et absorbe le surplus.', view: 'schematic',
    start: from('Mission : la TVS', 'La LED est allumée sous 9 V. Une surtension à 24 V la ferait griller : une diode TVS du catalogue va l\'en protéger.'),
    steps: [
      { text: 'Ajoutez une diode TVS unidirectionnelle depuis le catalogue (cherchez « TVS-UNI »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont A (anode) et K (cathode), sa valeur est SMAJ12A : elle conduit à partir de 12 V.', done: c => tvs(c, 'K')[0].length > 0 },
      { text: 'Placez une résistance de 100 Ω entre la pile (+) et R1 : supprimez le fil entre pile + et R1, puis passez par la résistance.', help: 'Touchez le fil puis « Supprimer ». Cette résistance, appelée résistance série, limitera le courant que la TVS devra absorber.', done: c => resBetween(c, 100, plus(c), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) && (lit(ledMa(c, false)) || volts(c) >= 20) },
      { text: 'Reliez la cathode (K) de la TVS au point entre cette résistance et R1, et son anode (A) à la masse.', help: 'La TVS est montée en inverse, en parallèle du reste du montage. Sous 9 V elle ne fait rien, la LED reste allumée.', done: c => linked(c, tvs(c, 'K'), lab(c, 'R1', '1')) && linked(c, tvs(c, 'A'), gnd(c)) && (lit(ledMa(c, false)) || volts(c) >= 20) },
      { text: 'Réglez la pile à 24 V (la surtension) : la LED doit rester dans sa plage de courant, sans griller.', help: 'Sans TVS, la LED recevrait environ 38 mA et grillerait. Avec elle, la tension du point protégé reste à environ 12 V.', done: c => volts(c) >= 20 && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Pendant la surtension de 24 V, la tension aux bornes de la TVS de 12 V est d\'environ…', options: ['12 V : la TVS l\'écrête, le surplus tombe dans la résistance série', '24 V : la TVS ne change rien', '0 V : la TVS court-circuite tout'], answer: 0, why: 'Une TVS reste invisible sous sa tension de seuil, puis conduit très fort et tient la tension près de ce seuil (l\'écrêtage). Le surplus se perd dans la résistance placée en série. Elle est faite pour absorber des impulsions brèves (foudre, décharge électrostatique, coupure d\'une bobine), pas une surtension permanente.' },
  },
  {
    id: 'diode', title: TITLES.diode, goal: 'Découvrez la diode : un clapet pour le courant, qui ne passe que dans un sens. Montée à l\'envers, elle coupe la LED.', view: 'schematic',
    start: from('Mission : la diode', 'La LED est allumée sous 9 V. Une diode ordinaire du catalogue va être placée en série avec elle.'),
    steps: [
      { text: 'Ajoutez une diode depuis le catalogue (cherchez « 1N4148 » ou « 1N4007 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont A (anode) et K (cathode). Le courant passe de A vers K, dans le sens de la flèche du symbole.', done: c => diode(c, 'K')[0].length > 0 },
      { text: 'Placez-la en série entre R1 et la LED, la cathode (K) côté R1 : supprimez le fil entre R1 et l\'anode (A) de la LED, puis passez par la diode. La LED s\'éteint.', help: 'Touchez le fil puis « Supprimer ». Montée ainsi, la diode est « à l\'envers » : le courant voudrait aller de la LED vers R1, elle le bloque.', done: c => inline(c, 'dio', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) },
      { text: 'Retournez la diode, l\'anode (A) côté R1 : la LED se rallume.', help: 'Échangez les deux fils de la diode. Le courant va de la pile vers la LED, dans le sens passant de la diode.', done: c => inline(c, 'dio', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && linked(c, diode(c, 'A'), lab(c, 'R1', '2')) && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Une diode au silicium passante fait chuter la tension d\'environ…', options: ['0,7 V', '0,1 V', '5 V'], answer: 0, why: 'Une diode au silicium conduit à partir d\'environ 0,6 à 0,7 V dans le sens passant et bloque dans l\'autre. Cette chute s\'ajoute à celle de la LED. La Schottky, elle, ne perd que 0,2 à 0,4 V.' },
  },
  {
    id: 'capacitor', title: TITLES.capacitor, goal: 'Découvrez le condensateur : un petit réservoir de charge. Placé près de la LED, il la fait s\'éteindre doucement après le relâchement du bouton.', view: 'schematic',
    start: from('Mission : le condensateur', 'La LED est allumée en permanence. Un bouton va la commander, puis un condensateur va retarder son extinction.'),
    steps: [
      { text: 'Ajoutez un condensateur électrolytique depuis le catalogue (cherchez « CAP-ELEC »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont + et −. Un condensateur électrolytique est polarisé : le + va toujours du côté de la tension la plus haute.', done: c => c.parts.some(p => p.props.sym === 'capp' || p.props.sym === 'cap') },
      { text: 'Ajoutez un bouton poussoir, supprimez le fil entre la pile et R1, puis reliez pile + → bouton → R1.', help: 'Touchez le fil puis « Supprimer ». La LED doit être éteinte au repos et allumée bouton enfoncé. En courant continu, le condensateur ne laisse rien passer : il n\'a pas d\'effet pour l\'instant.', done: c => linked(c, plus(c), pin(c, 'button', '1', '2')) && linked(c, pin(c, 'button', '1', '2'), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
      { text: 'Branchez le condensateur entre le point bouton–R1 et la masse, le + côté bouton.', help: 'Le condensateur se charge quand le bouton est enfoncé, puis se décharge dans R1 et la LED quand on le relâche. Mal polarisé, un électrolytique peut éclater : le + doit être du côté positif.', done: c => capBetween(c, lab(c, 'R1', '1'), gnd(c)) },
      { text: 'Réglez-le à 1000 µF : la LED reste allumée quelques instants après le relâchement du bouton.', help: 'Avec 100 µF, la LED s\'éteint en moins d\'un dixième de seconde ; avec 1000 µF, la décharge dure plusieurs secondes. Il faut qu\'elle brille encore 0,2 s après le relâchement et soit éteinte au bout de 3 s.', done: c => capBetween(c, lab(c, 'R1', '1'), gnd(c)) && afterRelease(c)[0] >= 3 && afterRelease(c)[1] < 0.1 },
    ],
    quiz: { q: 'Pourquoi la LED reste-t-elle allumée un moment après le relâchement du bouton ?', options: ['le condensateur chargé se décharge dans R1 et la LED', 'le bouton est resté collé', 'la pile se décharge lentement'], answer: 0, why: 'Le condensateur stocke de la charge électrique, comme un petit réservoir. Bouton enfoncé il se remplit ; bouton relâché il se vide dans R1 et la LED, avec une constante de temps de l\'ordre de R × C (ici 470 Ω × 1000 µF, environ 0,5 s). Plus la capacité est grande, plus l\'extinction est lente.' },
  },
  {
    id: 'supercap', title: TITLES.supercap, goal: 'Découvrez le supercondensateur : une réserve des milliers de fois plus grande qu\'un condensateur ordinaire. Il garde la LED allumée après la coupure de l\'alimentation.', view: 'schematic',
    start: () => build('Mission : le supercondensateur', 'La LED (sous 5 V) représente une horloge à garder en vie. Un bouton va simuler la coupure de courant, puis un supercondensateur prendra le relais.',
      [['battery', 'VCC1', '5V', 0, 400], ['resistor', 'R1', '330', 400, 200], ['led', 'LED1', 'Red', 1000, 200], ['ground', 'GND1', '', 1200, 700]],
      [['VCC1.+', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'GND1.G'], ['VCC1.-', 'GND1.G']]),
    steps: [
      { text: 'Ajoutez un supercondensateur 5,5 V depuis le catalogue (cherchez « CAP-SUPER-5V5 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont + et −. Sa capacité, 0,47 F, vaut 470 000 µF. La cellule « CAP-SUPER-2V7 » ne convient pas : elle ne supporte pas 5 V.', done: c => supercap(c).length > 0 },
      { text: 'Ajoutez un bouton poussoir, supprimez le fil entre la pile et R1, puis reliez pile + → bouton → R1.', help: 'Touchez le fil puis « Supprimer ». Bouton enfoncé, le courant est là ; relâché, c\'est la coupure : pour l\'instant la LED s\'éteint.', done: c => linked(c, plus(c), pin(c, 'button', '1', '2')) && !linked(c, plus(c), lab(c, 'R1', '1')) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
      { text: 'Branchez le supercondensateur entre l\'entrée de R1 et la masse, le + côté R1. La LED reste allumée après le relâchement.', help: 'Activez la simulation, appuyez puis relâchez : le supercondensateur alimente seul la LED. Elle faiblit très lentement, sur plusieurs minutes. Mal polarisé, il serait détruit.', done: c => supercapOn(c) && backup(c) >= 3 },
      { text: 'Protégez la charge : placez une résistance de 47 Ω entre le bouton et R1, le + du supercondensateur restant côté R1.', help: 'Vide, un supercondensateur se comporte presque comme un court-circuit. La résistance limite le courant de charge à environ 100 mA. En contrepartie la charge prend du temps : la LED ne s\'allume qu\'après une dizaine de secondes.', done: c => supercapOn(c) && resBetween(c, 47, pin(c, 'button', '1', '2'), lab(c, 'R1', '1')) && !linked(c, pin(c, 'button', '1', '2'), lab(c, 'R1', '1')) && backup(c) >= 3 },
    ],
    quiz: { q: 'Pourquoi limite-t-on le courant de charge d\'un supercondensateur vide ?', options: ['vide, il se comporte presque comme un court-circuit', 'il se polarise à l\'envers', 'il ne se charge que par impulsions'], answer: 0, why: 'La tension d\'un condensateur vide est nulle : seule la résistance du circuit limite alors le courant, et avec 0,47 F l\'appel dure longtemps. Le supercondensateur sert surtout de secours (horloge, mémoire) ; chaque cellule ne supporte qu\'environ 2,7 V, et on en met deux en série pour 5,5 V.' },
  },
  {
    id: 'ferrite', title: TITLES.ferrite, goal: 'Découvrez la perle de ferrite : presque un fil en continu, un frein pour les parasites rapides. Avec un condensateur, elle nettoie une alimentation.', view: 'schematic',
    start: () => build('Mission : la perle de ferrite', 'R1 représente un circuit sensible alimenté en 5 V (VCC1). VCC2 ajoute un parasite de 1 V à 10 MHz, comme en produit une alimentation à découpage.',
      [['battery', 'VCC1', '5V', 200, 900], ['battery', 'VCC2', '1V~10M', 200, 300], ['resistor', 'R1', '47', 1100, 600, 90], ['ground', 'GND1', '', 1100, 1300]],
      [['VCC1.+', 'VCC2.-'], ['VCC2.+', 'R1.1', [1100, 100]], ['R1.2', 'GND1.G'], ['VCC1.-', 'GND1.G', [200, 1200], [1100, 1200]]]),
    steps: [
      { text: 'Ajoutez une perle de ferrite depuis le catalogue (cherchez « FERRITE-BEAD »).', help: 'Avant de la placer, lancez la simulation et tracez la tension de R1.1 sur 0,002 ms : le parasite fait osciller les 5 V de 4 à 6 V. La perle « 600R@100MHz » oppose 600 Ω à 100 MHz et moins de 1 Ω en continu.', done: c => c.parts.some(p => p.props.sym === 'bead') },
      { text: 'Placez-la en série entre VCC2 et R1 : supprimez le fil entre VCC2 (+) et R1, puis passez par la perle.', help: 'Retracez R1.1 : l\'ondulation est à peu près divisée par deux. La perle seule freine le parasite, sans le supprimer. Le courant continu passe presque sans perte.', done: c => beadIn(c) && ripple(c) < 1.2 },
      { text: 'Ajoutez un condensateur de 100 nF entre la sortie de la perle (côté R1) et la masse.', help: 'Le condensateur offre au parasite un chemin très court vers la masse, la perle l\'empêche d\'arriver. Tracez sur 0,04 ms : la tension monte, oscille au démarrage puis reste lisse. Sur une vraie carte, ce condensateur se soude au plus près du circuit protégé.', done: c => beadIn(c) && between(c, 'capacitor', lab(c, 'R1', '1'), gnd(c)) && ripple(c) < 0.05 },
    ],
    quiz: { q: 'Une ferrite enlève-t-elle un ronflement de 50 Hz sur une alimentation ?', options: ['non : à 50 Hz elle se comporte presque comme un fil', 'oui : elle bloque tout courant alternatif', 'oui, à condition de la monter en parallèle'], answer: 0, why: 'L\'impédance d\'une ferrite ne devient grande qu\'à partir de quelques mégahertz, où elle transforme le parasite en chaleur. Contre les basses fréquences il faut de gros condensateurs ou un régulateur. Deux pièges en CEM : un courant continu trop fort sature la perle et lui fait perdre son effet, et sans condensateur derrière elle le filtre reste faible.' },
  },
  {
    id: 'regul', title: TITLES.regul, goal: 'Découvrez le régulateur linéaire : il fournit une tension fixe de 5 V, même quand la tension d\'entrée change.', view: 'schematic',
    start: from('Mission : le régulateur', 'La LED représente un circuit qui doit recevoir 5 V. La pile fournit 9 V : un régulateur L7805 va s\'intercaler.'),
    steps: [
      { text: 'Ajoutez un régulateur 5 V depuis le catalogue (cherchez « L7805 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; ses broches sont IN (entrée), GND (masse) et OUT (sortie).', done: c => c.parts.some(p => p.props.pn === 'L7805') },
      { text: 'Intercalez-le : supprimez le fil entre pile + et R1, reliez pile + → IN, OUT → R1 et GND → la masse. La sortie donne 5 V.', help: 'Touchez le fil puis « Supprimer ». Lancez la simulation : la tension est de 9 V en entrée et de 5 V en sortie.', done: regulating },
      { text: 'Ajoutez 330 nF entre IN et la masse, et 100 nF entre OUT et la masse.', help: 'La fiche technique les demande : ils évitent que le régulateur oscille et absorbent les appels de courant. En CEM, soudez-les au plus près de ses broches, avec un retour de masse court.', done: c => between(c, 'capacitor', reg(c, 'IN'), gnd(c)) && between(c, 'capacitor', reg(c, 'OUT'), gnd(c)) },
      { text: 'Passez la pile à 12 V : la sortie reste à 5 V et la LED ne change pas.', help: 'Double-touchez la pile. Les 7 V en trop sont transformés en chaleur par le régulateur. À l\'inverse, sous 7 V environ il ne peut plus tenir ses 5 V : il lui faut 2 V de marge.', done: c => regulating(c) && parseValue(of(c, 'battery')[0]?.props.voltage) >= 11 },
    ],
    quiz: { q: 'Un 7805 alimenté en 12 V fournit 0,5 A. Quelle puissance dissipe-t-il en chaleur ?', options: ['3,5 W : il lui faut un radiateur', '0 W : il ne fait que réguler', '0,5 W : il reste froid'], answer: 0, why: 'Un régulateur linéaire brûle la différence : (12 V − 5 V) × 0,5 A = 3,5 W. Sans radiateur, un boîtier TO-220 dépasse alors 200 °C en théorie et se met en protection. Quand l\'écart ou le courant est grand, on préfère un régulateur à découpage, bien plus efficace mais plus bruyant.' },
  },
  {
    id: 'decoup', title: TITLES.decoup, goal: 'Découvrez le régulateur à découpage : il abaisse 12 V à 5 V en hachant le courant, et gaspille très peu en chaleur.', view: 'schematic',
    start: () => build('Mission : le régulateur à découpage', 'R1 représente un appareil qui doit recevoir 5 V et consomme 0,5 A. La pile fournit 12 V : un LM2596 va l\'abaisser.',
      [['battery', 'VCC1', '12V', 0, 700], ['resistor', 'R1', '10', 2200, 700, 90], ['ground', 'GND1', '', 2200, 1400]],
      [['VCC1.+', 'R1.1', [0, 100], [2200, 100]], ['R1.2', 'GND1.G'], ['VCC1.-', 'GND1.G', [0, 1300], [2200, 1300]]]),
    steps: [
      { text: 'Ajoutez un LM2596 depuis le catalogue (cherchez « LM2596 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. VIN est l\'entrée, OUT la sortie hachée, FB la mesure de la tension de sortie, /ON_OFF la mise en veille.', done: c => c.parts.some(p => p.props.pn === 'LM2596') },
      { text: 'Alimentez-le : supprimez le fil entre pile + et R1, puis reliez pile + → VIN et GND → la masse.', help: 'Reliez aussi /ON_OFF à la masse : le circuit est alors toujours en marche.', done: buckFed },
      { text: 'Ajoutez une inductance (« INDUCTOR ») entre OUT et R1, et une diode Schottky (« 1N5822 ») : anode (A) à la masse, cathode (K) sur OUT.', help: 'La fiche technique conseille 33 µH. La bobine emmagasine l\'énergie quand l\'interrupteur interne est fermé, puis la restitue à travers la diode quand il s\'ouvre.', done: buckStage },
      { text: 'Réglez la sortie à 5 V : 3 kΩ entre la sortie (côté R1) et FB, 1 kΩ entre FB et la masse.', help: 'Le circuit ajuste sa sortie pour avoir 1,23 V sur FB : Vs = 1,23 × (1 + 3000 / 1000) ≈ 4,9 V. Sans ces résistances, ne branchez jamais un appareil fragile : la sortie n\'est pas réglée.', done: buckSet },
      { text: 'Ajoutez les condensateurs : 100 µF entre VIN et la masse, 220 µF entre la sortie (côté R1) et la masse.', help: 'En CEM, la boucle condensateur d\'entrée, circuit, diode doit être la plus courte possible : le courant y est coupé 150 000 fois par seconde. Éloignez le fil de FB de la bobine.', done: c => buckSet(c) && between(c, 'capacitor', buck(c, 'VIN'), gnd(c)) && between(c, 'capacitor', lab(c, 'R1', '1'), gnd(c)) },
    ],
    quiz: { q: 'Pourquoi un régulateur à découpage chauffe-t-il beaucoup moins qu\'un 7805 pour passer de 12 V à 5 V ?', options: ['il coupe et rétablit le courant au lieu de brûler la différence', 'il a un plus gros boîtier', 'il diminue le courant demandé par l\'appareil'], answer: 0, why: 'Son interrupteur est soit ouvert, soit fermé : il dissipe peu, et la bobine lisse le résultat. Ici l\'appareil prend 0,5 A sous 5 V, mais la pile ne fournit qu\'environ 0,26 A sous 12 V, contre plus de 0,5 A avec un 7805. Le prix à payer : plus de composants et des parasites, à filtrer (ferrite, condensateurs, boucles courtes).' },
  },
  {
    id: 'gates', title: TITLES.gates, goal: 'Découvrez les portes logiques : la sortie dépend d\'une règle simple appliquée aux entrées. Avec des NON-ET, on fabrique aussi un ET.', view: 'schematic',
    start: () => build('Mission : les portes logiques', 'La LED et sa résistance attendent une commande. Deux interrupteurs vont donner les entrées (0 ou 1) d\'un circuit 74HC00, qui contient quatre portes NON-ET.',
      [['battery', 'VCC1', '5V', 0, 700], ['resistor', 'R1', '330', 1900, 400], ['led', 'LED1', 'Red', 2400, 400], ['ground', 'GND1', '', 2600, 1300]],
      [['R1.2', 'LED1.A'], ['LED1.K', 'GND1.G'], ['VCC1.-', 'GND1.G', [0, 1300]]]),
    steps: [
      { text: 'Ajoutez un circuit 74HC00 depuis le catalogue (cherchez « 74HC00 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. Chaque porte a deux entrées (1A, 1B) et une sortie (1Y).', done: c => c.parts.some(p => p.props.pn === '74HC00') },
      { text: 'Alimentez-le : VCC à la pile +, GND à la masse, et 100 nF entre VCC et la masse.', help: 'En CEM, chaque circuit logique a son condensateur de découplage de 100 nF, soudé au plus près de VCC et GND : il fournit les pointes de courant à chaque changement d\'état.', done: chipPowered },
      { text: 'Ajoutez deux interrupteurs (« SW-TOGGLE ») : COM sur 1A et 1B, un contact à la pile +, l\'autre à la masse. Reliez 1Y à R1.', help: 'Lancez la simulation et touchez les interrupteurs : la LED ne s\'éteint que si les deux entrées sont à 1. C\'est le NON-ET (NAND).', done: nandWired },
      { text: 'Fabriquez un ET : reliez 1Y à 2A et 2B, puis R1 à 2Y au lieu de 1Y.', help: 'Une porte NON-ET dont les deux entrées sont reliées inverse le signal. NON-ET puis inversion donne ET : la LED ne s\'allume que si les deux interrupteurs sont à 1.', done: c => nandWired(c) && linked(c, nandIc(c, '1Y'), nandIc(c, '2A')) && linked(c, nandIc(c, '1Y'), nandIc(c, '2B')) && linked(c, nandIc(c, '2Y'), lab(c, 'R1', '1')) && !linked(c, nandIc(c, '1Y'), lab(c, 'R1', '1')) && truth(c, '2Y', (a, b) => a && b) },
    ],
    quiz: { q: 'Que faire des entrées des portes inutilisées d\'un circuit CMOS ?', options: ['les relier à la masse ou à VCC', 'les laisser en l\'air', 'les relier à une sortie inutilisée d\'une autre pile'], answer: 0, why: 'Une entrée CMOS en l\'air capte les parasites et bascule au hasard : le circuit consomme davantage et perturbe ses voisins. On la fixe à la masse ou à VCC. Le simulateur, lui, la lit comme un 0 : ne vous y fiez pas sur une vraie carte.' },
  },
  {
    id: 'mcu', title: TITLES.mcu, goal: 'Un microcontrôleur lit un capteur, décide, et commande : fabriquez un arrosage automatique.', view: 'schematic',
    start: () => coded(build('Mission : le microcontrôleur', 'Arrosage automatique : un potentiomètre joue le capteur d\'humidité du sol, un moteur joue la pompe.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Terre sèche (A0 bas) : la pompe (D8) tourne.')),
    steps: [
      { text: 'Ajoutez le capteur (un potentiomètre) : extrémités (1 et 3) sur 5V et GND, curseur (2) sur A0.', help: 'Le curseur donne une tension qui représente l\'humidité : proche de 0 V, la terre est sèche.', done: a0Wired },
      { text: 'Ajoutez un transistor NPN : D8 → résistance 1 kΩ → base (B), émetteur (E) à GND.', help: 'Une broche ne fournit qu\'environ 20 mA : assez pour une LED, jamais pour un moteur. Le transistor fait le travail.', done: driven },
      { text: 'Ajoutez la pompe (un moteur) entre 5V et le collecteur (C), avec une diode en travers : cathode (K) sur 5V, anode (A) sur C.', help: 'La diode de roue libre absorbe la pointe de tension à la coupure du moteur (CEM). Une vraie pompe aurait sa propre alimentation, masses reliées.', done: pumpWired },
      { text: 'Ajoutez 100 nF entre 5V et GND.', help: 'Le découplage, près du microcontrôleur, évite que les parasites du moteur ne le fassent redémarrer.', done: c => pumpWired(c) && between(c, 'capacitor', uno(c, '5V'), zero(c)) },
      { text: 'Programmez la décision : la pompe tourne quand la terre est sèche, et s\'arrête sinon.', help: 'pinMode(8, OUTPUT); puis if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Lancez la simulation et tournez le potentiomètre.', done: waters },
    ],
    quiz: { q: 'Que peut alimenter directement une broche de microcontrôleur ?', options: ['une LED avec sa résistance', 'un moteur', 'la bobine d\'un gros relais'], answer: 0, why: 'Une broche fournit une vingtaine de milliampères au plus. Pour un moteur ou un relais, on passe par un transistor ou un MOSFET, avec une diode de roue libre.' },
  },
  {
    id: 'can', title: TITLES.can, goal: 'Découvrez la conversion : la carte transforme la tension d\'un potentiomètre en nombre (CAN), puis des résistances refont une tension à partir de ce nombre (CNA).', view: 'schematic',
    start: () => coded(build('Mission : le CAN et le CNA', 'Une carte Uno seule. Son convertisseur analogique-numérique (CAN) lit A0 ; avec quatre résistances, vous fabriquerez un convertisseur numérique-analogique (CNA) de 2 bits.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('D9 et D8 écrivent en binaire le nombre (0 à 3) lu sur A0.')),
    steps: [
      { text: 'Ajoutez un potentiomètre : extrémités (1 et 3) sur 5V et GND, curseur (2) sur A0.', help: 'Le curseur donne une tension qui varie en continu de 0 à 5 V : c\'est le signal analogique à convertir.', done: a0Wired },
      { text: 'Ajoutez 100 nF entre A0 et GND.', help: 'En CEM, ce condensateur placé près de l\'entrée filtre les parasites avant la conversion. Avec un signal qui varie, il sert de filtre anti-repliement.', done: c => a0Wired(c) && between(c, 'capacitor', uno(c, 'A0'), zero(c)) },
      { text: 'Programmez le CAN : découpez la mesure en 4 niveaux et écrivez ce nombre en binaire sur D9 (bit de poids fort) et D8.', help: 'pinMode(8, OUTPUT); pinMode(9, OUTPUT); puis int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);', done: converts },
      { text: 'Commencez le CNA : 20 kΩ de D8 à un point A, et 20 kΩ de A à GND.', help: 'Double-touchez une résistance pour écrire sa valeur : 20k.', done: c => converts(c) && halves(c).length > 0 },
      { text: 'Terminez-le : 10 kΩ entre A et un point S, et 20 kΩ de D9 à S. S est la sortie analogique.', help: 'C\'est un réseau R-2R : D9 pèse deux fois plus que D8. En tournant le potentiomètre, S monte par marches de 1,25 V (mesurez-la au multimètre).', done: laddered },
    ],
    quiz: { q: 'Avec un CAN de 10 bits et une référence de 5 V, le plus petit écart mesurable vaut environ…', options: ['5 mV', '0,5 V', '50 µV'], answer: 0, why: '10 bits donnent 1024 niveaux : 5 V / 1024 ≈ 4,9 mV (le quantum). La mesure n\'est jamais plus juste que la référence, et le signal doit être échantillonné à plus de deux fois sa fréquence la plus haute (Shannon).' },
  },
  {
    id: 'ldr', title: TITLES.ldr, goal: 'Découvrez la photorésistance (LDR) : sa résistance baisse quand la lumière augmente. Elle commande ici la LED, qui s\'allume en pleine lumière.', view: 'schematic',
    start: from('Mission : la photorésistance', 'La LED est allumée en permanence. Une photorésistance du catalogue va en faire un voyant qui dépend de la lumière.'),
    steps: [
      { text: 'Ajoutez une photorésistance depuis le catalogue (cherchez « LDR »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; elle a deux broches, sans polarité. Sa valeur (10k par défaut) représente la lumière ambiante.', done: c => c.parts.some(p => p.props.sym === 'ldr') },
      { text: 'Placez-la en série entre R1 et la LED : supprimez le fil entre R1 et l\'anode (A) de la LED, puis passez par la photorésistance. Avec 10 kΩ (lumière faible), la LED reste éteinte.', help: 'Touchez le fil puis « Supprimer ». La résistance de 10 kΩ ne laisse passer qu\'environ 0,7 mA : trop peu pour allumer la LED.', done: c => inline(c, 'ldr', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) },
      { text: 'Simulez la pleine lumière : réglez la photorésistance à 1 kΩ. La LED s\'allume.', help: 'Double-touchez la photorésistance pour changer sa valeur. Sous pleine lumière, une LDR tombe à quelques centaines d\'ohms ou quelques kilo-ohms.', done: c => inline(c, 'ldr', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && (lit(ledMa(c, false)) || ldrOhms(c) >= 5e5) },
      { text: 'Simulez la nuit : réglez-la à 1 MΩ. La LED s\'éteint.', help: 'Dans le noir, une LDR monte à plusieurs centaines de kilo-ohms, voire plusieurs mégohms.', done: c => inline(c, 'ldr', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && ldrOhms(c) >= 5e5 && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Quand la lumière sur une photorésistance augmente, sa résistance…', options: ['diminue', 'augmente', 'ne change pas'], answer: 0, why: 'Dans une LDR, la lumière libère des charges dans le matériau : il conduit mieux, donc sa résistance baisse (de plusieurs mégohms dans le noir à quelques centaines d\'ohms en pleine lumière). Avec un transistor, ce montage sert de détecteur de nuit ou d\'éclairage automatique.' },
  },
  {
    id: 'ntc', title: TITLES.ntc, goal: 'Découvrez la thermistance CTN (NTC) : sa résistance baisse quand la température monte. Elle commande ici la LED, qui s\'allume à la chaleur.', view: 'schematic',
    start: from('Mission : la thermistance CTN', 'La LED est allumée en permanence. Une thermistance CTN du catalogue va en faire un voyant de chaleur.'),
    steps: [
      { text: 'Ajoutez une thermistance CTN depuis le catalogue (cherchez « NTC »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; elle a deux broches, sans polarité. Sa valeur (10k par défaut) est sa résistance à 25 °C.', done: c => c.parts.some(p => p.props.sym === 'ntc') },
      { text: 'Placez-la en série entre R1 et la LED : supprimez le fil entre R1 et l\'anode (A) de la LED, puis passez par la thermistance. Avec 10 kΩ (température ambiante), la LED reste éteinte.', help: 'Touchez le fil puis « Supprimer ». La résistance de 10 kΩ ne laisse passer qu\'environ 0,7 mA : trop peu pour allumer la LED.', done: c => inline(c, 'ntc', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) },
      { text: 'Simulez la chaleur : réglez la CTN à 1 kΩ (environ 90 °C). La LED s\'allume.', help: 'Double-touchez la thermistance pour changer sa valeur. Une CTN de 10 kΩ tombe à environ 1 kΩ vers 90 °C.', done: c => inline(c, 'ntc', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && (lit(ledMa(c, false)) || ntcOhms(c) >= 1e5) },
      { text: 'Simulez un grand froid : réglez-la à 100 kΩ (environ -20 °C). La LED s\'éteint.', help: 'Plus une CTN est froide, plus sa résistance est grande : dans un congélateur, environ dix fois sa valeur à 25 °C.', done: c => inline(c, 'ntc', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && ntcOhms(c) >= 1e5 && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Quand une thermistance CTN chauffe, sa résistance…', options: ['diminue', 'augmente', 'ne change pas'], answer: 0, why: 'CTN signifie coefficient de température négatif : la chaleur libère des charges dans le matériau, qui conduit mieux, donc sa résistance baisse. On s\'en sert pour mesurer une température (thermostats, surveillance de batteries) et pour limiter le courant d\'appel. Une CTP fait l\'inverse.' },
  },
  {
    id: 'ptc', title: TITLES.ptc, goal: 'Découvrez la thermistance CTP (PTC) : sa résistance augmente quand la température monte. Elle protège ici la LED, qui s\'éteint en cas de surchauffe.', view: 'schematic',
    start: from('Mission : la thermistance CTP', 'La LED est allumée en permanence. Une thermistance CTP du catalogue va l\'éteindre en cas de surchauffe.'),
    steps: [
      { text: 'Ajoutez une thermistance CTP depuis le catalogue (cherchez « PTC »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; prenez « Thermistor PTC » (deux broches, sans polarité). Sa valeur (100 Ω par défaut) est sa résistance à température ambiante. « PTC-RESETTABLE » est un fusible réarmable, pas cette pièce.', done: c => c.parts.some(p => p.props.sym === 'ptc') },
      { text: 'Placez-la en série entre R1 et la LED : supprimez le fil entre R1 et l\'anode (A) de la LED, puis passez par la thermistance. À 100 Ω (température ambiante), la LED reste allumée.', help: 'Touchez le fil puis « Supprimer ». 100 Ω ne changent presque pas le courant : environ 12 mA au lieu de 15 mA.', done: c => inline(c, 'ptc', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && !linked(c, lab(c, 'R1', '2'), pin(c, 'led', 'A')) },
      { text: 'Simulez une surchauffe : réglez la CTP à 10 kΩ. La LED s\'éteint.', help: 'Double-touchez la thermistance pour changer sa valeur. Au-dessus de sa température de basculement (souvent vers 100 °C), la résistance d\'une CTP s\'envole.', done: c => inline(c, 'ptc', lab(c, 'R1', '2'), pin(c, 'led', 'A')) && ptcOhms(c) >= 1e4 && ledMa(c, false) < 1 },
    ],
    quiz: { q: 'Quand une thermistance CTP chauffe, sa résistance…', options: ['augmente', 'diminue', 'ne change pas'], answer: 0, why: 'CTP signifie coefficient de température positif : la résistance monte avec la chaleur, brusquement au-delà d\'une certaine température. C\'est une protection qui se régule seule (moteurs, batteries, chargeurs) ou un élément chauffant qui se limite lui-même. Une CTN fait l\'inverse.' },
  },
  {
    id: 'mov', title: TITLES.mov, goal: 'Découvrez la varistance (MOV) : invisible sous tension normale, elle conduit quand la tension monte trop et écrête la surtension.', view: 'schematic',
    start: from('Mission : la varistance', 'La LED est allumée sous 9 V. Une surtension à 24 V la ferait griller : une varistance du catalogue va l\'en protéger.'),
    steps: [
      { text: 'Ajoutez une varistance depuis le catalogue (cherchez « MOV »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; elle a deux broches, sans polarité. Sa valeur est la tension à partir de laquelle elle écrête : 275 V par défaut, pour le secteur.', done: c => c.parts.some(p => p.props.sym === 'mov') },
      { text: 'Placez une résistance de 100 Ω entre la pile (+) et R1 : supprimez le fil entre pile + et R1, puis passez par la résistance.', help: 'Touchez le fil puis « Supprimer ». Cette résistance série limitera le courant que la varistance devra absorber.', done: c => resBetween(c, 100, plus(c), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) && (lit(ledMa(c, false)) || volts(c) >= 20) },
      { text: 'Reliez la varistance entre le point résistance–R1 et la masse.', help: 'Elle est en parallèle du reste du montage, dans n\'importe quel sens. Sous 9 V elle ne fait rien, la LED reste allumée.', done: c => movAcross(c, lab(c, 'R1', '1'), gnd(c)) && (lit(ledMa(c, false)) || volts(c) >= 20) },
      { text: 'Réglez la varistance à 12 V : celle de 275 V est faite pour le secteur et ne réagirait jamais ici.', help: 'Double-touchez la varistance pour changer sa valeur. On la choisit un peu au-dessus de la tension normale (9 V), mais assez bas pour protéger.', done: c => movAcross(c, lab(c, 'R1', '1'), gnd(c)) && movVolts(c) >= 10 && movVolts(c) <= 13 },
      { text: 'Réglez la pile à 24 V (la surtension) : la LED doit rester dans sa plage de courant.', help: 'Sans varistance, la LED recevrait environ 38 mA et grillerait. Avec elle, le point protégé reste à environ 12 V.', done: c => volts(c) >= 20 && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Une varistance a absorbé plusieurs fortes surtensions. Que lui arrive-t-il ?', options: ['elle s\'use et doit finir par être remplacée', 'elle devient de plus en plus efficace', 'rien, elle est éternelle'], answer: 0, why: 'Une varistance (à oxyde métallique) est faite de grains d\'oxyde de zinc : chaque pointe absorbée l\'abîme un peu. On la place après un fusible, qui saute si elle finit en court-circuit. On la trouve à l\'entrée secteur des alimentations et dans les multiprises parafoudre.' },
  },
  {
    id: 'pot', title: TITLES.pot, goal: 'Découvrez le potentiomètre : une résistance que l\'on règle en tournant un bouton. Il dose ici la luminosité de la LED.', view: 'schematic',
    start: from('Mission : le potentiomètre', 'La LED est allumée avec une luminosité fixe. Un potentiomètre va permettre de la régler à la main, sans programme.'),
    steps: [
      { text: 'Ajoutez un potentiomètre.', help: 'Le bouton « ＋ pièces » en haut ouvre le tiroir. Il a trois broches : les deux extrémités (1 et 3) et le curseur (2), qui se déplace sur la piste.', done: has('potentiometer') },
      { text: 'Placez-le en série entre R1 et la LED, avec la broche 1 et le curseur (2) : supprimez le fil entre R1 et l\'anode (A) de la LED.', help: 'Touchez le fil puis « Supprimer ». Pour relier deux broches, touchez la première puis la seconde. La broche 3 reste libre.', done: potSeries },
      { text: 'Tournez le bouton jusqu\'à 0 % : la LED brille à pleine puissance.', help: 'Touchez le potentiomètre : sa réglette apparaît (elle est aussi affichée pendant la simulation). À 0 %, il n\'y a presque aucune résistance entre la broche 1 et le curseur.', done: c => potSeries(c) && (potAt(c) >= 90 || (potAt(c) <= 10 && lit(ledMa(c, false)))) },
      { text: 'Tournez-le jusqu\'à 100 % : la LED est à peine allumée.', help: 'À 100 %, toute la piste de 10 kΩ est dans le circuit : il passe moins de 1 mA.', done: c => potSeries(c) && potAt(c) >= 90 && ledMa(c, false) < 1 },
    ],
    quiz: { q: 'Pourquoi garder R1 en série avec le potentiomètre ?', options: ['à 0 % le potentiomètre vaut presque 0 Ω : R1 protège alors la LED', 'pour que la LED brille davantage', 'sans elle le potentiomètre ne tournerait pas'], answer: 0, why: 'Branché sur deux broches (une extrémité et le curseur), un potentiomètre est une résistance variable, appelée rhéostat. Branché sur les trois, c\'est un diviseur de tension : c\'est ainsi qu\'un Arduino lit sa position.' },
  },
  {
    id: 'buzzer', title: TITLES.buzzer, goal: 'Découvrez le buzzer actif : il a son propre oscillateur, une simple tension continue suffit à le faire sonner.', view: 'schematic',
    start: from('Mission : le buzzer actif', 'La LED est allumée. Un buzzer actif et un bouton vont faire une alarme, sans programme.'),
    steps: [
      { text: 'Ajoutez un buzzer actif depuis le catalogue (cherchez « BUZZER-ACTIVE »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. Prenez le buzzer actif, pas le piézo passif de la palette : celui-ci reste muet sur une tension continue.', done: c => activeBuz(c).length > 0 },
      { text: 'Reliez son + au + de la pile et son − à la masse, puis lancez la simulation : il sonne.', help: 'Pour relier deux broches, touchez la première puis la seconde. Un buzzer est polarisé : inversé, il reste muet.', done: c => beeps(c, true) },
      { text: 'Ajoutez un bouton et placez-le entre le + de la pile et le + du buzzer : il ne sonne que pendant l\'appui.', help: 'Supprimez le fil entre le + de la pile et le + du buzzer (touchez-le puis « Supprimer »), puis passez par le bouton.', done: c => has('button')(c) && beeps(c, true) && !beeps(c, false) },
    ],
    quiz: { q: 'Quelle est la différence entre un buzzer actif et un buzzer passif ?', options: ['l\'actif a son propre oscillateur : une tension continue suffit', 'l\'actif n\'a pas de polarité', 'le passif est plus fort'], answer: 0, why: 'Un buzzer actif sonne sur une note fixe dès qu\'il est alimenté. Un passif n\'est qu\'une membrane : un programme doit lui envoyer un signal, et peut alors choisir la note.' },
  },
  {
    id: 'melody', title: TITLES.melody, goal: 'Avec un buzzer passif, c\'est le programme qui choisit la note. Fabriquez une sonnette ding-dong.', view: 'schematic',
    start: () => coded(build('Mission : le ding-dong', 'Une carte Arduino Uno. Câblez un bouton et un buzzer passif, puis faites-lui jouer deux notes.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Ding-dong : bouton sur D2, buzzer sur D8.')),
    steps: [
      { text: 'Ajoutez un bouton et un buzzer. Branchez le bouton entre D2 et GND, le + du buzzer sur D8 et le − sur GND.', help: 'Le bouton « ＋ pièces », en haut, ouvre le tiroir ; « </> Code » revient au programme. Prenez ici le buzzer passif de la palette.', done: c => has('button')(c) && has('buzzer')(c) && between(c, 'button', digital(c), zero(c)) && linked(c, pin(c, 'buzzer', '+'), digital(c)) && linked(c, pin(c, 'buzzer', '-'), zero(c)) },
      { text: 'Programmez : quand on appuie, le buzzer joue une note ; relâché, il se tait.', help: 'pinMode(2, INPUT_PULLUP); le bouton enfoncé se lit LOW. tone(8, 660); et noTone(8);', done: rings },
      { text: 'Faites-en un ding-dong : une note aiguë puis une plus grave, tant que le bouton est enfoncé.', help: 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);', done: dingDong },
    ],
    quiz: { q: 'Dans tone(8, 660), que règle le 660 ?', options: ['la fréquence en hertz, donc la hauteur de la note', 'le volume', 'la durée en millisecondes'], answer: 0, why: 'La fréquence est le nombre de vibrations par seconde : plus elle est grande, plus la note est aiguë. Un troisième nombre peut donner la durée en millisecondes.' },
  },
  {
    id: 'relaydir', title: TITLES.relaydir, goal: 'Découvrez le relais : une bobine qui déplace un contact. Le courant dans la bobine commute un circuit séparé.', view: 'schematic',
    start: from('Mission : découvrir le relais', 'La LED est allumée. Un relais et un bouton vont la commander, sans transistor. Très basse tension uniquement sur les contacts.'),
    steps: [
      { text: 'Ajoutez un relais et réglez sa bobine sur 9 V.', help: 'Le bouton « ＋ pièces » en haut ouvre le tiroir. Touchez le relais pour changer la tension de sa bobine.', done: relay9 },
      { text: 'Ajoutez un bouton et alimentez la bobine à travers lui : pile + → bouton → A1, et A2 → masse.', help: 'Pour relier deux broches, touchez la première puis la seconde. Simulez et maintenez le bouton : le contact bascule.', done: c => relay9(c) && coilOn(c, true) && !coilOn(c, false) },
      { text: 'Faites commander la LED par le contact : supprimez le fil entre pile + et R1, puis pile + → COM et NO → R1. La LED ne s\'allume que pendant l\'appui.', help: 'Touchez le fil puis « Supprimer ». NO signifie « normalement ouvert » : il se ferme quand la bobine est alimentée.', done: c => linked(c, pin(c, 'relay', 'COM'), plus(c)) && linked(c, pin(c, 'relay', 'NO'), lab(c, 'R1', '1', '2')) && lit(ledN(c, 0, true)) && ledN(c, 0, false) < 0.1 },
      { text: 'Ajoutez sur NC une seconde LED avec sa résistance : elle est allumée au repos et s\'éteint à l\'appui.', help: 'NC → résistance (470 Ω) → LED → masse. NC signifie « normalement fermé » : il s\'ouvre quand la bobine est alimentée.', done: c => lit(ledN(c, 0, true)) && ledN(c, 0, false) < 0.1 && lit(ledN(c, 1, false)) && ledN(c, 1, true) < 0.1 },
    ],
    quiz: { q: 'À quoi sert un relais ?', options: ['à faire commander un circuit par un autre, séparé électriquement', 'à stocker de l\'énergie', 'à limiter le courant'], answer: 0, why: 'La bobine et le contact ne sont pas reliés électriquement : un petit signal peut commuter un autre circuit, avec une autre tension. Quand un transistor ou une puce commande la bobine, on ajoute une diode de roue libre.' },
  },
  {
    id: 'latch', title: TITLES.latch, goal: 'L\'auto-maintien : le relais s\'alimente par son propre contact. C\'est la commande marche / arrêt classique des machines.', view: 'schematic',
    start: from('Mission : l\'auto-maintien', 'La LED est allumée. Fabriquez une commande marche / arrêt : un appui démarre, un autre arrête.'),
    steps: [
      { text: 'Ajoutez un relais et réglez sa bobine sur 9 V.', help: 'Le bouton « ＋ pièces » en haut ouvre le tiroir. Touchez le relais pour changer la tension de sa bobine.', done: relay9 },
      { text: 'Placez la LED en parallèle de la bobine : A2 → masse, supprimez le fil entre pile + et R1, puis A1 → R1.', help: 'La LED montrera quand la bobine est alimentée.', done: c => relay9(c) && linked(c, pin(c, 'relay', 'A2'), gnd(c)) && linked(c, pin(c, 'relay', 'A1'), lab(c, 'R1', '1', '2')) && !linked(c, plus(c), lab(c, 'R1', '1')) },
      { text: 'Ajoutez un bouton « marche » entre pile + et A1 : la LED s\'allume pendant l\'appui.', help: 'Simulez et maintenez le bouton.', done: c => { const [idle, on] = latching(c); return idle < 0.1 && lit(on); } },
      { text: 'Auto-maintien : pile + → COM et NO → A1. Après un appui, la LED reste allumée.', help: 'Le contact alimente désormais la bobine qui le tient. Relâchez le bouton : le courant passe par COM et NO.', done: c => { const [idle, on, held] = latching(c); return idle < 0.1 && lit(on) && lit(held); } },
      { text: 'Ajoutez un bouton « arrêt », réglé sur NC, entre pile + et le reste (bouton marche et COM). L\'appui relâche le relais.', help: 'Touchez le second bouton et choisissez NC (normalement fermé). Supprimez les fils qui partent de pile +, puis pile + → arrêt → marche et COM.', done: c => { const [idle, on, held, off] = latching(c); return of(c, 'button').some(p => p.props.contact === 'NC') && idle < 0.1 && lit(on) && lit(held) && off < 0.1; } },
    ],
    quiz: { q: 'Pourquoi le bouton d\'arrêt est-il normalement fermé (NC) ?', options: ['si son fil casse, la machine s\'arrête : c\'est plus sûr', 'il coûte moins cher', 'le relais ne fonctionne qu\'avec un bouton NC'], answer: 0, why: 'Avec un arrêt NC, un fil coupé ou une borne desserrée arrête la machine au lieu d\'empêcher de l\'arrêter. L\'auto-maintien évite aussi qu\'une machine redémarre seule après une coupure de courant.' },
  },
  {
    id: 'xfmr', title: TITLES.xfmr, goal: 'Découvrez le transformateur : deux bobines sans contact électrique. Il ne transmet que le courant alternatif, et son rapport de spires fixe la tension de sortie.', view: 'schematic',
    start: from('Mission : le transformateur', 'La LED est allumée sous 9 V. Un transformateur du catalogue va la séparer de la source.'),
    steps: [
      { text: 'Ajoutez un transformateur depuis le catalogue (cherchez « TRANSFORMER », le modèle à 2 enroulements).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. P1 et P2 sont le primaire (entrée), S1 et S2 le secondaire (sortie). Sa valeur 1:1 est le rapport des spires.', done: c => c.parts.some(p => p.props.sym === 'xfmr') },
      { text: 'Supprimez le fil entre la pile + et R1. Reliez P1 à la pile +, P2 à la masse, S1 à R1 et S2 à la masse : la LED s\'éteint.', help: 'Touchez le fil puis « Supprimer ». En courant continu, le courant du primaire ne varie pas : le secondaire ne reçoit rien.', done: c => wound(c) && (alternating(c) || ledMa(c, false) < 0.1) },
      { text: 'Rendez la source alternative : réglez la pile sur « 9V~ ». La LED s\'allume.', help: 'Double-touchez la pile et écrivez 9V~ (50 Hz, 9 V de crête). Le courant qui varie crée un champ magnétique variable, qui induit une tension au secondaire.', done: c => wound(c) && alternating(c) && lit(ledMa(c, false)) },
      { text: 'Réglez le rapport du transformateur sur « 2:1 » : la tension est divisée par deux et la LED brille moins.', help: 'Double-touchez le transformateur. Deux fois moins de spires au secondaire donnent deux fois moins de tension, mais deux fois plus de courant disponible. C\'est un abaisseur, comme dans un chargeur.', done: c => wound(c) && alternating(c) && stepDown(c) && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Que se passe-t-il si on branche le primaire d\'un transformateur sur une tension continue ?', options: ['rien au secondaire, et le primaire chauffe', 'le secondaire donne la même tension continue', 'la tension est multipliée par le rapport'], answer: 0, why: 'Seule une variation du champ magnétique induit une tension. En continu, le primaire n\'est qu\'un fil de faible résistance : le courant devient fort et peut le griller. En alternatif, le transformateur change la tension et isole la sortie du secteur, comme dans les chargeurs.' },
  },
  {
    id: 'quartz', title: TITLES.quartz, goal: 'Découvrez le quartz : une lame qui vibre à une fréquence très précise. Il bloque le continu et ne laisse bien passer que sa propre fréquence.', view: 'schematic',
    start: quartzStart,
    steps: [
      { text: 'Ajoutez un quartz de montre depuis le catalogue (cherchez « XTAL », le 32,768 kHz).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; il a deux broches, sans polarité. Sa valeur est sa fréquence de résonance.', done: c => c.parts.some(p => p.props.sym === 'xtal') },
      { text: 'Placez-le entre la pile + et R1 : supprimez le fil entre pile + et R1, puis passez par le quartz. La LED s\'éteint.', help: 'Touchez le fil puis « Supprimer ». En continu le quartz se comporte comme un tout petit condensateur : rien ne passe.', done: c => crystalIn(c) && (alternating(c) || ledMa(c, false) < 0.1) },
      { text: 'Réglez la pile sur « 9V~1k » (alternatif, 1 kHz) : la LED reste éteinte.', help: 'Double-touchez la pile. Loin de sa fréquence, le quartz oppose une très grande impédance.', done: c => crystalIn(c) && alternating(c) && (tuned(c) || ledMa(c, false) < 0.1) },
      { text: 'Réglez maintenant « 9V~32.768k », la fréquence du quartz : la LED s\'allume.', help: 'À la résonance, l\'impédance du quartz devient faible et le courant passe. La simulation lui donne une résonance bien plus large qu\'en vrai, où l\'écart toléré est d\'environ 0,002 %.', done: c => crystalIn(c) && tuned(c) && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Pourquoi met-on un quartz à côté d\'un microcontrôleur ?', options: ['pour lui donner un rythme d\'horloge très précis', 'pour stocker de l\'énergie', 'pour protéger contre les surtensions'], answer: 0, why: 'Placé dans un oscillateur avec deux petits condensateurs (12 à 33 pF), le quartz fixe la fréquence à quelques dizaines de millionièmes près. 32 768 = 2¹⁵ : en divisant quinze fois par deux, une montre obtient exactement une impulsion par seconde.' },
  },
  {
    id: 'toggle', title: TITLES.toggle, goal: 'Découvrez l\'interrupteur : contrairement au bouton, il garde sa position. Celui-ci est un inverseur : son commun (COM) va soit au contact 1, soit au contact 2.', view: 'schematic',
    start: from('Mission : l\'interrupteur', 'La LED est allumée en permanence. Un interrupteur va la commander, puis choisir entre deux LED.'),
    steps: [
      { text: 'Ajoutez un interrupteur à levier depuis le catalogue (cherchez « SW-TOGGLE »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. Il a trois broches : COM, 1 et 2. L\'interrupteur à glissière « SW-SLIDE » convient aussi.', done: c => c.parts.some(isSpdt) },
      { text: 'Supprimez le fil entre pile + et R1, puis reliez pile + → COM et contact 1 → R1. La LED reste allumée.', help: 'Touchez le fil puis « Supprimer ». Dans la position de départ, COM est relié au contact 1.', done: c => toggleIn(c) && [...ledsAt(c, '1'), ...ledsAt(c, '2')].some(lit) },
      { text: 'Lancez la simulation et touchez l\'interrupteur : la LED s\'éteint et reste éteinte.', help: 'Bouton « ▶ Simuler », puis touchez l\'interrupteur. Sans simulation, touchez-le et choisissez « COM → 2 ».', done: c => twoWay(c) || (toggleIn(c) && nowLeds(c).every(i => i < 0.1)) },
      { text: 'Ajoutez une résistance de 1 kΩ et une seconde LED sur le contact 2 : chaque position allume sa LED.', help: 'Reliez contact 2 → résistance → anode (A) de la LED, et sa cathode (K) à la masse.', done: twoWay },
    ],
    quiz: { q: 'Quelle est la différence entre un interrupteur et un bouton poussoir ?', options: ['l\'interrupteur garde sa position quand on le lâche', 'le bouton laisse passer plus de courant', 'aucune : ce sont les mêmes pièces'], answer: 0, why: 'Le bouton poussoir revient au repos dès qu\'on le lâche ; l\'interrupteur reste où on l\'a mis. Un inverseur (SPDT) envoie en plus le courant d\'un côté ou de l\'autre : avec deux d\'entre eux, on fait le va-et-vient d\'un couloir.' },
  },
  {
    id: 'photo', title: TITLES.photo, goal: 'Découvrez la photodiode : montée à l\'envers, elle laisse passer un tout petit courant proportionnel à la lumière qu\'elle reçoit.', view: 'schematic',
    start: photoStart,
    steps: [
      { text: 'Ajoutez une photodiode depuis le catalogue (cherchez « PHOTODIODE »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. Elle a une anode (A) et une cathode (K).', done: c => c.parts.some(p => p.props.sym === 'pd') },
      { text: 'Montez-la à l\'envers : cathode (K) à la pile +, anode (A) à la base (B) du transistor. Dans le noir, la LED reste éteinte.', help: 'Touchez une broche puis l\'autre. La résistance R2 de 100 kΩ évacue le courant d\'obscurité : sans elle, la base flotterait et capterait les parasites (CEM).', done: c => photoIn(c) && (light(c) > 0 || ledMa(c, false) < 0.1) },
      { text: 'Éclairez-la : mettez sa valeur à « 50µA ». La LED s\'allume.', help: 'Double-touchez la photodiode. La valeur est ici le courant produit par la lumière : environ 50 µA pour une BPW34 près d\'une fenêtre. Remettez « BPW34 » pour revenir dans le noir.', done: c => photoIn(c) && light(c) > 0 && lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Pourquoi a-t-on besoin du transistor ?', options: ['le courant de la photodiode est bien trop faible pour la LED', 'la photodiode produit une tension trop élevée', 'pour que la photodiode voie mieux la lumière'], answer: 0, why: 'La photodiode ne fournit que quelques dizaines de microampères ; le transistor les multiplie par environ 200, soit près de 10 mA. Elle réagit en revanche bien plus vite qu\'une photorésistance : c\'est elle qu\'on trouve dans les récepteurs de télécommande et les fibres optiques.' },
  },
  {
    id: 'opto', title: TITLES.opto, goal: 'Découvrez l\'optocoupleur : une LED et un phototransistor dans le même boîtier. L\'ordre passe par la lumière, sans aucun fil entre les deux côtés.', view: 'schematic',
    start: optoStart,
    steps: [
      { text: 'Ajoutez un optocoupleur depuis le catalogue (cherchez « PC817 »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue. A et K sont la LED d\'entrée ; C et E le phototransistor de sortie.', done: c => c.parts.some(p => optoOf(p)) },
      { text: 'Côté entrée : reliez R2 à l\'anode (A), et la cathode (K) au − de la pile VCC2.', help: 'Touchez une broche puis l\'autre. N\'ajoutez pas de masse de ce côté : les deux circuits doivent rester séparés.', done: optoInput },
      { text: 'Côté sortie : supprimez le fil entre la LED et la masse, puis reliez la cathode (K) de la LED au collecteur (C), et l\'émetteur (E) à la masse. La LED ne s\'allume que bouton enfoncé.', help: 'Touchez le fil puis « Supprimer ». Le phototransistor se place en série avec la LED, comme un interrupteur commandé par la lumière.', done: c => optoInput(c) && linked(c, lab(c, 'LED1', 'K'), opto(c, 'c')) && linked(c, opto(c, 'e'), gnd(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Quel est le principal intérêt d\'un optocoupleur ?', options: ['isoler électriquement la commande du circuit commandé', 'amplifier fortement le courant', 'fournir de l\'énergie à la sortie'], answer: 0, why: 'Seule la lumière traverse : une surtension ou un parasite côté sortie n\'atteint pas la commande. C\'est la protection habituelle des entrées d\'automates et la contre-réaction des alimentations secteur. La sortie garde sa propre alimentation.' },
  },
  {
    id: 'fuse', title: TITLES.fuse, goal: 'Découvrez le fusible : un maillon faible volontaire qui protège le montage. Tout est dans le choix du calibre : juste au-dessus du courant normal.', view: 'schematic',
    start: from('Mission : le fusible', 'La LED est allumée sous 9 V, avec environ 15 mA. Un fusible du catalogue va protéger le montage.'),
    steps: [
      { text: 'Ajoutez un fusible depuis le catalogue (cherchez « FUSE »).', help: 'Le tiroir « ＋ pièces » ouvre le catalogue ; il a deux broches, sans polarité. Sa valeur est son calibre : le courant au-delà duquel il fond. « PTC-RESETTABLE » (fusible réarmable) convient aussi.', done: c => c.parts.some(p => p.props.sym === 'fuse') },
      { text: 'Placez-le en série sur le fil positif : supprimez le fil entre la pile (+) et R1, puis reliez pile + → fusible → R1. La LED reste allumée.', help: 'Touchez le fil puis « Supprimer ». Le fusible se met toujours en série, du côté de la source : il protège tout ce qui est après lui. Il est conçu pour avoir une résistance presque nulle.', done: c => inline(c, 'fuse', plus(c), lab(c, 'R1', '1')) && !linked(c, plus(c), lab(c, 'R1', '1')) && lit(ledMa(c, false)) },
      { text: 'Choisissez le calibre : entre 30 mA et 200 mA, soit environ 2 à 10 fois le courant normal de la LED.', help: 'Le fusible de 1 A proposé par défaut protégerait les fils, mais laisserait passer 60 fois le courant normal : la LED grillerait bien avant. Trop petit, il fondrait à chaque allumage.', done: c => inline(c, 'fuse', plus(c), lab(c, 'R1', '1')) && fuseAmps(c) >= 0.03 && fuseAmps(c) <= 0.2 },
    ],
    quiz: { q: 'Un fusible de 1 A est placé dans un montage qui consomme normalement 15 mA. Protège-t-il bien la LED ?', options: ['mal : un défaut de 500 mA ne le ferait pas fondre', 'bien : plus il est gros, mieux c\'est', 'oui, mais seulement s\'il est réarmable'], answer: 0, why: 'Un fusible protège contre un courant trop fort, pas contre « un courant ». Il doit fondre avant que le montage ne souffre : son calibre se choisit juste au-dessus du courant normal, avec une marge pour les pointes de démarrage. Un fusible trop gros ne protège plus que les fils d\'alimentation.' },
  },
];

// Numéro de la première étape non réussie (steps.length : toutes réussies). Les étapes se valident dans l'ordre.
export function progress(m: Mission, c: Circuit): number {
  const i = m.steps.findIndex(s => !s.done(c)); return i < 0 ? m.steps.length : i;
}
