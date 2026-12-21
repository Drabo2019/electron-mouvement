import { BOARDS, SUPPLY, isGnd, type Io } from '../core/boards';
import type { Circuit } from '../core/circuit';
import { LIB, canonPin, coilOf, npnOf, parseValue, potPos } from '../core/library';
import { opampOf } from './opamp';

export interface Element { kind: 'R' | 'C' | 'D' | 'V'; label: string; partId: number; a: number; b: number; value: number; model?: { is: number; n: number }; hidden?: boolean; wave?: (t: number) => number /* source dépendant du temps (générateur) */ } // hidden : élément interne d'un circuit intégré
// NE555 : nœuds de ses broches ; tn est le point interne à 1/3 de l'alimentation ; reset null si la broche 4 est en l'air.
export interface Timer { label: string; gnd: number; trig: number; out: number; reset: number | null; ctrl: number; thr: number; dis: number; vcc: number; tn: number }
export interface Switch { partId: number; a: number; b: number } // bouton poussoir, ouvert au repos
export interface Bjt { label: string; partId: number; c: number; b: number; e: number; icMax: number }
export interface Relay { label: string; partId: number; a1: number; a2: number; com: number; no: number; nc: number; volts: number }
// Amplificateur opérationnel (ou comparateur) : une entrée par amplificateur d'un boîtier ; hi et lo = marges de sortie par rapport à V+ et V−.
export interface OpAmp { label: string; partId: number; p: number; n: number; out: number; vp: number; vn: number; hi: number; lo: number; oc: boolean }
export interface Netlist { nodes: number; opamps: OpAmp[]; elements: Element[]; relays: Relay[]; bjts: Bjt[]; switches: Switch[]; timers: Timer[]; pinNode: Map<string, number>; warnings: string[] }

const VF: Record<string, number> = { red: 2, green: 2.1, yellow: 2.1, orange: 2, blue: 3, white: 3 };
export function diodeModel(type: string, prop: string) {
  if (type === 'led') { const vf = VF[prop.toLowerCase()] ?? 2; const n = 1.8, vt = 0.02585; return { is: 0.01 * Math.exp(-vf / (n * vt)), n }; }
  return { is: 2.5e-9, n: 1.75 };
}

export function buildNetlist(c: Circuit, io?: Io): Netlist {
  const parent = new Map<string, string>();
  const find = (k: string): string => { if (!parent.has(k)) parent.set(k, k); let r = k; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(k, r); return r; };
  const union = (a: string, b: string) => { parent.set(find(a), find(b)); };
  const key = (partId: number, pin: string) => { const p = c.parts.find(x => x.id === partId); return `${partId}.${p ? canonPin(p.type, pin) : pin}`; };
  const warnings: string[] = [];
  for (const p of c.parts) { const d = LIB[p.type]; if (d) for (const pin of Object.keys(d.pins)) find(`${p.id}.${pin}`); }
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) union(key(w.from.part, w.from.pin), key(w.to.part, w.to.pin));
  // les masses des cartes sont la masse du montage
  const grounds = c.parts.flatMap(p => p.type === 'ground' ? [`${p.id}.G`] : LIB[p.type]?.kind === 'M' ? Object.keys(LIB[p.type].pins).filter(isGnd).map(pin => `${p.id}.${pin}`) : []);
  for (let i = 1; i < grounds.length; i++) union(grounds[0], grounds[i]);
  const groot = grounds.length ? find(grounds[0]) : null;
  if (!groot) warnings.push('Aucune masse : ajoutez une pièce Masse.');
  const ids = new Map<string, number>(); let n = 0; if (groot) ids.set(groot, 0);
  const node = (k: string) => { const r = find(k); if (!ids.has(r)) ids.set(r, ++n + (groot ? 0 : 0)); return ids.get(r)!; };
  if (!groot) { n = 0; }
  const pinNode = new Map<string, number>(); const elements: Element[] = []; const switches: Switch[] = []; const bjts: Bjt[] = []; const relays: Relay[] = []; const opamps: OpAmp[] = [];
  const ne555: { id: number; label: string; used: (pin: string) => boolean }[] = [];
  for (const p of c.parts) {
    const d = LIB[p.type]; if (!d) continue;
    for (const pin of Object.keys(d.pins)) pinNode.set(`${p.id}.${pin}`, node(`${p.id}.${pin}`));
    if (d.kind === 'G') continue;
    if (d.kind === 'P') {
      const op = opampOf(p);
      if (op) {
        const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const nm = (pin: string) => p.props.pins.split('|')[+pin - 1];
        const used = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
        for (const pin of [op.vp, op.vn]) if (!used(pin)) warnings.push(`${p.label}.${nm(pin)} (alimentation) n'est pas reliée.`);
        op.units.forEach(u => {
          for (const pin of [u.p, u.n]) if (!used(pin)) warnings.push(`${p.label}.${nm(pin)} (entrée) n'est pas reliée : elle flotte.`);
          opamps.push({ label: op.units.length > 1 ? `${p.label}.${u.tag || op.units.indexOf(u) + 1}` : p.label, partId: p.id, p: at(u.p), n: at(u.n), out: at(u.o), vp: at(op.vp), vn: at(op.vn), hi: op.hi, lo: op.lo, oc: op.oc });
        });
        continue;
      }
      warnings.push(`${p.label} (${p.props.pn ?? p.type}) : pièce du catalogue, non simulée.`); continue; }
    if (d.kind === 'M') continue; // traitées après : elles ajoutent des nœuds internes
    const used = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
    if (d.kind === 'X') { if (p.type === 'dip8') { if (p.props.model === 'NE555') ne555.push({ id: p.id, label: p.label, used }); else warnings.push(`${p.label} : circuit intégré non simulé.`); } continue; }
    if (d.kind === 'Q') {
      const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!;
      for (const pin of Object.keys(d.pins)) if (!used(pin)) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
      bjts.push({ label: p.label, partId: p.id, c: at('C'), b: at('B'), e: at('E'), icMax: npnOf(p).icMax }); continue;
    }
    if (d.kind === 'K') {
      const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const { volts, ohms } = coilOf(p);
      for (const pin of ['A1', 'A2']) if (!used(pin)) warnings.push(`${p.label}.${pin} (bobine) n'est pas reliée.`);
      elements.push({ kind: 'R', label: p.label, partId: p.id, a: at('A1'), b: at('A2'), value: ohms });
      relays.push({ label: p.label, partId: p.id, a1: at('A1'), a2: at('A2'), com: at('COM'), no: at('NO'), nc: at('NC'), volts }); continue;
    }
    if (d.kind === 'T') {
      const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!;
      for (const pin of p.type === 'servo' ? Object.keys(d.pins) : ['2']) if (!used(pin)) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
      if (p.type === 'servo') { elements.push({ kind: 'R', label: p.label, partId: p.id, a: at('VCC'), b: at('GND'), value: 1000 }); continue; } // consommation au repos ; SIG ne consomme rien
      const total = parseValue(p.props.resistance, 10000), k = potPos(p) / 100;
      if (!(total > 0)) { warnings.push(`${p.label} : valeur invalide.`); continue; }
      elements.push({ kind: 'R', label: `${p.label}.a`, partId: p.id, a: at('1'), b: at('2'), value: Math.max(1, total * k) }, { kind: 'R', label: `${p.label}.b`, partId: p.id, a: at('2'), b: at('3'), value: Math.max(1, total * (1 - k)) });
      continue;
    }
    const [pa, pb] = Object.keys(d.pins); const a = pinNode.get(`${p.id}.${pa}`)!, b = pinNode.get(`${p.id}.${pb}`)!;
    if (a === b) warnings.push(`${p.label} est en court-circuit (ses deux broches sont au même nœud).`);
    for (const pin of Object.keys(d.pins)) if (!used(pin)) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
    if (d.kind === 'S') switches.push({ partId: p.id, a, b });
    else if (d.kind === 'D') elements.push({ kind: 'D', label: p.label, partId: p.id, a, b, value: 0, model: diodeModel(p.type, p.props[d.prop] ?? d.def) });
    else {
      const v = p.type === 'buzzer' ? 10000 : parseValue(p.props[d.prop], parseValue(d.def));
      if (!(v > 0)) { warnings.push(`${p.label} : valeur invalide.`); continue; }
      elements.push({ kind: d.kind as 'R' | 'C' | 'V', label: p.label, partId: p.id, a, b, value: v });
    }
  }
  // Cartes : alimentations et sorties = source en série avec une résistance ; entrée avec tirage = 45 kΩ vers l'alimentation.
  const drive = (label: string, partId: number, at: number, volts: number, ohms: number) => {
    if (volts === 0) { elements.push({ kind: 'R', label, partId, a: at, b: 0, value: ohms }); return; }
    const mid = ++n;
    elements.push({ kind: 'V', label: `${label}.v`, partId, a: mid, b: 0, value: volts, hidden: true }, { kind: 'R', label, partId, a: mid, b: at, value: ohms });
  };
  for (const p of c.parts) {
    const b = BOARDS[p.type]; if (!b) continue;
    for (const pin of Object.keys(LIB[p.type].pins)) {
      const at = pinNode.get(`${p.id}.${pin}`)!; if (!at) continue; // à la masse
      if (pin in SUPPLY) drive(`${p.label}.${pin}`, p.id, at, SUPPLY[pin], 0.5);
      const s = io?.get(p.id)?.get(pin);
      if (s?.mode === 1) drive(`${p.label}.${pin}`, p.id, at, s.value ? b.volts : 0, 30);
      else if (s?.mode === 2) drive(`${p.label}.${pin}`, p.id, at, b.volts, 45000);
    }
  }
  const timers: Timer[] = ne555.map(t => {
    const at = (pin: number) => pinNode.get(`${t.id}.${pin}`)!;
    const T: Timer = { label: t.label, gnd: at(1), trig: at(2), out: at(3), reset: t.used('4') ? at(4) : null, ctrl: at(5), thr: at(6), dis: at(7), vcc: at(8), tn: ++n };
    [[T.vcc, T.ctrl], [T.ctrl, T.tn], [T.tn, T.gnd]].forEach(([a, b], i) => elements.push({ kind: 'R', label: `${t.label}.r${i}`, partId: t.id, a, b, value: 5000, hidden: true }));
    warnings.push(`${t.label} : NE555 simulé par un modèle simplifié.`);
    for (const [pin, name] of [['1', 'GND'], ['2', 'TRIG'], ['6', 'THR'], ['8', 'VCC']]) if (!t.used(pin)) warnings.push(`${t.label}.${pin} (${name}) n'est pas reliée.`);
    if (T.reset === null) warnings.push(`${t.label}.4 (RST) en l'air : à relier à VCC sur le montage réel.`);
    return T;
  });
  return { nodes: n + 1, opamps, elements, relays, bjts, switches, timers, pinNode, warnings };
}

// Export texte SPICE (ngspice/LTspice/KiCad le lisent).
export function toSpice(c: Circuit, nl = buildNetlist(c)): string {
  const L = [`* ${c.title} — exporté par Électron Mouvement`];
  const models = new Set<string>();
  if (nl.switches.length) L.push('* Boutons poussoirs ouverts : non exportés.');
  for (const t of nl.timers) L.push(`* ${t.label} (NE555) non exporté : ajoutez son modèle SPICE.`);
  for (const e of nl.elements.filter(e => !e.hidden)) {
    if (e.kind === 'D') { const m = `M${e.label.replace(/\W/g, '')}`; models.add(`.model ${m} D(IS=${e.model!.is.toExponential(3)} N=${e.model!.n})`); L.push(`D${e.label} ${e.a} ${e.b} ${m}`); }
    else if (e.kind === 'V') L.push(`V${e.label} ${e.a} ${e.b} DC ${e.value}`);
    else L.push(`${e.kind}${e.label} ${e.a} ${e.b} ${e.value}`);
  }
  for (const k of nl.relays) L.push(`* ${k.label} (relais) : seule la bobine est exportée, pas les contacts.`);
  for (const q of nl.bjts) { models.add('.model QNPN NPN(IS=1e-14 BF=200 BR=2)'); L.push(`Q${q.label} ${q.c} ${q.b} ${q.e} QNPN`); }
  return [...L, ...models, '.op', '.end', ''].join('\n');
}
