import { BOARDS, SUPPLY, isGnd, type Io } from '../core/boards';
import { SENSORS, outputs, vccPin } from '../core/sensors';
import type { Circuit } from '../core/circuit';
import { LIB, canonPin, coilOf, npnOf, parseValue, potPos } from '../core/library';
import { opampOf } from './opamp';
import { regOf } from './regulator';
import { gateOf, type Logic } from './gates';
import { discOf, optoOf, slotsOf } from './discrete';
import { isSpdt } from '../core/catalog';

export interface Element { kind: 'R' | 'C' | 'L' | 'D' | 'V' | 'I' /* source de courant, injecte dans a */; label: string; partId: number; a: number; b: number; value: number; model?: { is: number; n: number }; hidden?: boolean; ctrl?: Element /* source de courant commandée : value × courant de cette diode */; r?: number /* résistance du fil d'un enroulement */; mutual?: { label: string; m: number } /* enroulement couplé (transformateur) */; i?: number /* courant d'une inductance au pas précédent */; i2?: number /* et au pas d'avant */; wave?: (t: number) => number /* source dépendant du temps (générateur) */; f?: number /* fréquence d'une source alternative */; pulse?: [number, number, number] /* impulsion : amplitude du modèle, montée, descente (s) */ } // hidden : élément interne d'un circuit intégré
// NE555 : nœuds de ses broches ; tn est le point interne à 1/3 de l'alimentation ; reset null si la broche 4 est en l'air.
export interface Timer { label: string; gnd: number; trig: number; out: number; reset: number | null; ctrl: number; thr: number; dis: number; vcc: number; tn: number }
export interface Switch { partId: number; a: number; b: number; nc?: boolean } // bouton poussoir, ouvert au repos (nc : fermé au repos)
export interface Bjt { label: string; partId: number; c: number; b: number; e: number; icMax: number; pol: 1 | -1 }
// MOSFET, JFET et IGBT (canal N ou P) : g commande, d et s sont les bornes du canal ; vth seuil, k transconductance (A/V²).
export interface Fet { label: string; partId: number; g: number; d: number; s: number; pol: 1 | -1; vth: number; k: number }
// Thyristor, triac, diac : deux branches de conduction (a→k, et k→a si bidirectionnel) enclenchées par la gâchette ou le claquage vbo ; r résistance passante, ih courant de maintien.
export interface Thy { label: string; partId: number; a: number; k: number; g: number | null; m1: number; m2: number; bi: boolean; vbo: number; r: number; ih: number }
export interface Relay { label: string; partId: number; a1: number; a2: number; com: number; no: number; nc: number; volts: number }
// Amplificateur opérationnel (ou comparateur) : une entrée par amplificateur d'un boîtier ; hi et lo = marges de sortie par rapport à V+ et V−.
export interface OpAmp { label: string; partId: number; p: number; n: number; out: number; vp: number; vn: number; hi: number; lo: number; oc: boolean; src?: number /* régulateur : le courant de sortie vient de ce nœud */; eff?: number /* à découpage : rendement */ }
export interface Gate { op: Logic; in: number[]; out: number; vcc: number; gnd: number; partId: number }
export interface Netlist { gates: Gate[]; nodes: number; opamps: OpAmp[]; elements: Element[]; relays: Relay[]; bjts: Bjt[]; fets: Fet[]; thys: Thy[]; switches: Switch[]; timers: Timer[]; pinNode: Map<string, number>; warnings: string[] }

export const AC_HZ = 50;
// LED infrarouge d'un optocoupleur (environ 1,2 V à 10 mA) et taux de transfert courant de sortie / courant d'entrée (100 %, milieu de gamme d'un PC817).
const OPTO_LED = { is: 0.01 * Math.exp(-1.2 / (1.8 * 0.02585)), n: 1.8 }, OPTO_CTR = 1;
const VF: Record<string, number> = { red: 2, green: 2.1, yellow: 2.1, orange: 2, blue: 3, white: 3 };
export function diodeModel(type: string, prop: string) {
  if (type === 'led') { const vf = VF[prop.toLowerCase()] ?? 2; const n = 1.8, vt = 0.02585; return { is: 0.01 * Math.exp(-vf / (n * vt)), n }; }
  return { is: 2.5e-9, n: 1.75 };
}

// La crête de la double exponentielle est ramenée à la valeur demandée.
export function pulse(v: number, tr: number, tf: number): Partial<Element> {
  if (!(tr > 0 && tf > tr)) return {};
  const tp = tr * tf / (tf - tr) * Math.log(tf / tr), A = v / (Math.exp(-tp / tf) - Math.exp(-tp / tr));
  return { pulse: [A, tr, tf], wave: (t: number) => A * (Math.exp(-t / tf) - Math.exp(-t / tr)) };
}

export function buildNetlist(c: Circuit, io?: Io, supply?: Record<number, number>): Netlist {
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
  const pinNode = new Map<string, number>(); const elements: Element[] = []; const switches: Switch[] = []; const bjts: Bjt[] = []; const fets: Fet[] = []; const thys: Thy[] = []; const relays: Relay[] = []; const opamps: OpAmp[] = []; const gates: Gate[] = [];
  const ne555: { id: number; label: string; used: (pin: string) => boolean }[] = [];
  for (const p of c.parts) {
    const d = LIB[p.type]; if (!d) continue;
    for (const pin of Object.keys(d.pins)) pinNode.set(`${p.id}.${pin}`, node(`${p.id}.${pin}`));
    if (d.kind === 'G') continue;
    if (d.kind === 'P') {
      const reg = regOf(p);
      if (reg) { // un amplificateur suiveur d'une référence interne, dont le courant de sortie est pris sur l'entrée
        const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const ref = ++n, inp = at(reg.in), gnd = at(reg.gnd), out = at(reg.out), sense = reg.fb ? at(reg.fb) : out;
        for (const [pin, name] of [[reg.in, 'IN'], [reg.gnd, 'GND'], [reg.out, 'OUT'], ...(reg.fb ? [[reg.fb, 'FB']] : [])]) if (!c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)))) warnings.push(`${p.label}.${name} n'est pas reliée.`);
        elements.push({ kind: 'V', label: `${p.label}.ref`, partId: p.id, a: ref, b: gnd, value: reg.volts, hidden: true }, { kind: 'R', label: `${p.label}.q`, partId: p.id, a: inp, b: gnd, value: 2000, hidden: true }); // consommation propre : quelques mA
        opamps.push({ label: p.label, partId: p.id, p: ref, n: sense, out, vp: inp, vn: gnd, hi: reg.drop, lo: 0, oc: false, src: inp, eff: reg.eff }); continue;
      }
      const chip = gateOf(p);
      if (chip) {
        const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const name = (pin: string) => p.props.pins.split('|')[+pin - 1];
        const wired = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
        for (const pin of [chip.vcc, chip.gnd]) if (!wired(pin)) warnings.push(`${p.label}.${name(pin)} n'est pas reliée.`);
        for (const u of chip.units) {
          if (!wired(u.out)) continue; // porte inutilisée
          for (const pin of u.in) if (!wired(pin)) warnings.push(`${p.label}.${name(pin)} n'est pas reliée.`);
          gates.push({ op: u.op, in: u.in.map(at), out: at(u.out), vcc: at(chip.vcc), gnd: at(chip.gnd), partId: p.id });
        }
        continue;
      }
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
      if (isSpdt(p)) { // seul le contact choisi est fermé : COM (broche 2) vers la broche 1 ou 3
        elements.push({ kind: 'R', label: p.label, partId: p.id, a: pinNode.get(`${p.id}.2`)!, b: pinNode.get(`${p.id}.${p.props.pos === '2' ? 3 : 1}`)!, value: 0.05 });
        continue;
      }
      const opto = optoOf(p);
      if (opto) { // LED d'entrée et phototransistor, sans liaison électrique : la lumière injecte dans la base un courant proportionnel à celui de la LED
        const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const base = ++n;
        const led: Element = { kind: 'D', label: p.label, partId: p.id, a: at(opto.a), b: at(opto.k), value: 0, model: OPTO_LED };
        elements.push(led, { kind: 'I', label: `${p.label}.light`, partId: p.id, a: base, b: at(opto.e), value: OPTO_CTR / 200 /* gain du transistor dans solver.ts */, ctrl: led, hidden: true });
        // résistance d'isolement vers la masse : sans elle, un côté sans masse n'a pas de potentiel défini et le calcul ne converge pas
        for (const pin of [opto.k, opto.e]) elements.push({ kind: 'R', label: `${p.label}.iso${pin}`, partId: p.id, a: at(pin), b: 0, value: 1e7, hidden: true });
        bjts.push({ label: `${p.label}.C`, partId: p.id, c: at(opto.c), b: base, e: at(opto.e), icMax: 0.05, pol: 1 });
        continue;
      }
      const ds = discOf(p);
      if (ds) {
        const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!; const nm = (pin: string) => p.props.pins.split('|')[+pin - 1];
        const used = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
        for (const pin of Object.keys(d.pins)) if (!used(pin)) warnings.push(`${p.label}.${nm(pin)} n'est pas reliée.`);
        const hid = (kind: Element['kind'], label: string, a: number, b: number, value: number, model?: Element['model']): Element => ({ kind, label, partId: p.id, a, b, value, model, hidden: true });
        if (ds.t === 'R' || ds.t === 'C' || ds.t === 'L') {
          const a = at('1'), b = at('2'); if (a === b) warnings.push(`${p.label} est en court-circuit (ses deux broches sont au même nœud).`);
          elements.push({ kind: ds.t, label: p.label, partId: p.id, a, b, value: ds.value });
        } else if (ds.t === 'B') { // résistance du fil (0,5 Ω) en série avec L en parallèle sur R : un fil en continu, ≈ z à 100 MHz
          const a = at('1'), b = at('2'), mid = ++n, x = Math.SQRT2 * ds.z; if (a === b) warnings.push(`${p.label} est en court-circuit (ses deux broches sont au même nœud).`);
          elements.push({ kind: 'L', label: `${p.label}.l`, partId: p.id, a, b: mid, value: x / (2 * Math.PI * 1e8), r: 0.01 }, hid('R', `${p.label}.p`, a, mid, x), { kind: 'R', label: p.label, partId: p.id, a: mid, b, value: 0.5 });
        } else if (ds.t === 'X') { // primaire 1-2, secondaire 3-4 : deux inductances couplées à 99,9 %
          const L1 = 10, L2 = L1 * ds.ratio ** 2, m = 0.999 * Math.sqrt(L1 * L2), s = `${p.label}.s`;
          elements.push({ kind: 'L', label: p.label, partId: p.id, a: at('1'), b: at('2'), value: L1, r: 10, mutual: { label: s, m } }, { kind: 'L', label: s, partId: p.id, a: at('3'), b: at('4'), value: L2, r: 10, mutual: { label: p.label, m } });
        } else if (ds.t === 'Y') { // branche série R-L-C, résonante à f0 ; surtension volontairement faible (un vrai quartz mettrait des secondes à démarrer)
          const X = 10000, w = 2 * Math.PI * ds.f0, mid = ++n;
          elements.push({ kind: 'C', label: p.label, partId: p.id, a: at('1'), b: mid, value: 1 / (w * X) }, { kind: 'L', label: `${p.label}.m`, partId: p.id, a: mid, b: at('2'), value: X / w, r: 50 });
        } else if (ds.t === 'D') {
          const a = at('1'), b = at('2'), model = { is: ds.is, n: ds.n }; if (a === b) warnings.push(`${p.label} est en court-circuit (ses deux broches sont au même nœud).`);
          if (!ds.bi) elements.push({ kind: 'D', label: p.label, partId: p.id, a, b, value: 0, model });
          if (ds.photo) elements.push(hid('I', `${p.label}.ph`, a, b, ds.photo)); // la lumière fait sortir un courant par l'anode
          if (ds.vz) { // claquage inverse : diode en série avec une source qui fixe la tension de claquage
            const branch = (from: number, to: number, label: string) => { const m = ++n; elements.push({ kind: 'D', label, partId: p.id, a: from, b: m, value: 0, model, hidden: label !== `${p.label}.z` }, hid('V', `${label}.v`, m, to, Math.max(ds.vz! - 0.7, 0.1))); };
            branch(b, a, ds.bi ? p.label : `${p.label}.z`); if (ds.bi) branch(a, b, `${p.label}.z2`);
          }
        } else if (ds.t === 'Q') {
          const [gb, gc, ge] = slotsOf(p); bjts.push({ label: p.label, partId: p.id, c: at(gc), b: at(gb), e: at(ge), icMax: Infinity, pol: ds.pol });
        } else if (ds.t === 'F') {
          const [gg, gd, gs] = slotsOf(p); let dn = at(gd);
          if (ds.igbt) { const m = ++n; elements.push({ kind: 'D', label: `${p.label}.vce`, partId: p.id, a: dn, b: m, value: 0, model: diodeModel('diode', ''), hidden: true }); dn = m; }
          const logic = /^(IRL|AO34|FDN|SI23|BSS|DMN|DMP)/i.test(p.props.pn ?? '');
          fets.push({ label: p.label, partId: p.id, g: at(gg), d: dn, s: at(gs), pol: ds.pol, vth: logic ? 1.5 : ds.vth, k: ds.k });
        } else if (ds.t === 'THY') {
          const [gg, ga, gk] = p.props.sym === 'diac' ? ['', '1', '2'] : slotsOf(p); const a = at(ga), k = at(gk);
          const gate = ds.gate ? at(gg) : null;
          thys.push({ label: p.label, partId: p.id, a, k, g: gate, m1: ++n, m2: ds.bi ? ++n : 0, bi: ds.bi, vbo: ds.vbo, r: ds.gate ? 0.3 : 30, ih: ds.gate ? 0.01 : 0.0005 });
        }
        continue;
      }
      warnings.push(`${p.label} (${p.props.pn ?? p.type}) : pièce du catalogue, non simulée.`); continue; }
    if (d.kind === 'M') continue; // traitées après : elles ajoutent des nœuds internes
    // module : sa consommation entre VCC et GND, et ses sorties (une fois sa tension d'alimentation connue)
    if (d.kind === 'N') {
      const s = SENSORS[p.type], at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!, vcc = vccPin(p.type);
      for (const pin of s.pins) if (!s.optional?.includes(pin) && !c.wires.some(w => w.view === 'schematic' && [w.from, w.to].some(e => e && e.part === p.id && e.pin === pin))) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
      elements.push({ kind: 'R', label: p.label, partId: p.id, a: at(vcc), b: at('GND'), value: (s.vmin + s.vmax > 8 ? 5 : 3.3) / (s.mA / 1000) });
      for (const [pin, v] of Object.entries(outputs(p.type, p.props, supply?.[p.id] ?? 0))) {
        const label = `${p.label}.${pin}`;
        if (v <= 0) elements.push({ kind: 'R', label, partId: p.id, a: at(pin), b: at('GND'), value: 100 });
        else { const mid = ++n; elements.push({ kind: 'V', label: `${label}.v`, partId: p.id, a: mid, b: at('GND'), value: v, hidden: true }, { kind: 'R', label, partId: p.id, a: mid, b: at(pin), value: 100 }); }
      }
      continue;
    }
    const used = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
    if (d.kind === 'X') { if (p.type === 'dip8') { if (p.props.model === 'NE555') ne555.push({ id: p.id, label: p.label, used }); else warnings.push(`${p.label} : circuit intégré non simulé.`); } continue; }
    if (d.kind === 'Q') {
      const at = (pin: string) => pinNode.get(`${p.id}.${pin}`)!;
      for (const pin of Object.keys(d.pins)) if (!used(pin)) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
      bjts.push({ label: p.label, partId: p.id, c: at('C'), b: at('B'), e: at('E'), icMax: npnOf(p).icMax, pol: 1 }); continue;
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
    if (d.kind === 'S') switches.push({ partId: p.id, a, b, nc: p.props.contact === 'NC' });
    else if (d.kind === 'D') elements.push({ kind: 'D', label: p.label, partId: p.id, a, b, value: 0, model: diodeModel(p.type, p.props[d.prop] ?? d.def) });
    else {
      const v = p.type === 'buzzer' ? 10000 : parseValue(p.props[d.prop], parseValue(d.def));
      if (!(v > 0)) { warnings.push(`${p.label} : valeur invalide.`); continue; }
      // « 9V~ » : source alternative 50 Hz, « 9V~32.768k » à cette fréquence ; la valeur est la tension de crête
      const ac = d.kind === 'V' && /~|ac/i.test(p.props[d.prop] ?? ''), f = parseValue((p.props[d.prop] ?? '').split(/~|ac/i)[1], AC_HZ) || AC_HZ;
      // « 100V^1u/50u » : impulsion (surtension) en double exponentielle, constantes de montée et de descente
      const [, tr, tf] = d.kind === 'V' ? /\^([^/]+)\/(.+)$/.exec(p.props[d.prop] ?? '') ?? [] : [];
      elements.push({ kind: d.kind as 'R' | 'C' | 'V', label: p.label, partId: p.id, a, b, value: v, ...(ac ? { f, wave: (t: number) => v * Math.sin(2 * Math.PI * f * t) } : {}), ...(tr ? pulse(v, parseValue(tr), parseValue(tf)) : {}) });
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
  return { nodes: n + 1, gates, opamps, elements, relays, bjts, fets, thys, switches, timers, pinNode, warnings };
}

// Export texte SPICE (ngspice/LTspice/KiCad le lisent).
export function toSpice(c: Circuit, nl = buildNetlist(c)): string {
  const L = [`* ${c.title} — exporté par Électron Mouvement`];
  const models = new Set<string>();
  if (nl.switches.length) L.push('* Boutons poussoirs ouverts : non exportés.');
  for (const t of nl.timers) L.push(`* ${t.label} (NE555) non exporté : ajoutez son modèle SPICE.`);
  for (const e of nl.elements.filter(e => !e.hidden)) {
    if (e.kind === 'D') { const m = `M${e.label.replace(/\W/g, '')}`; models.add(`.model ${m} D(IS=${e.model!.is.toExponential(3)} N=${e.model!.n})`); L.push(`D${e.label} ${e.a} ${e.b} ${m}`); }
    else if (e.kind === 'V') L.push(`V${e.label} ${e.a} ${e.b} ${e.pulse ? `EXP(0 ${e.pulse[0].toPrecision(4)} 0 ${e.pulse[1]} 0 ${e.pulse[2]})` : e.wave ? `SIN(0 ${e.value} ${e.f})` : `DC ${e.value}`}`);
    else L.push(`${e.kind}${e.label} ${e.a} ${e.b} ${e.value}`);
    if (e.mutual && e.label < e.mutual.label) L.push(`K${e.label} L${e.label} L${e.mutual.label} 0.999`);
  }
  for (const k of nl.relays) L.push(`* ${k.label} (relais) : seule la bobine est exportée, pas les contacts.`);
  for (const q of nl.bjts) { const m = q.pol > 0 ? 'QNPN' : 'QPNP'; models.add(`.model ${m} ${q.pol > 0 ? 'NPN' : 'PNP'}(IS=1e-14 BF=200 BR=2)`); L.push(`Q${q.label} ${q.c} ${q.b} ${q.e} ${m}`); }
  for (const f of [...nl.fets, ...nl.thys]) L.push(`* ${f.label} (MOSFET, JFET, IGBT ou thyristor) non exporté : ajoutez son modèle SPICE.`);
  return [...L, ...models, '.op', '.end', ''].join('\n');
}
