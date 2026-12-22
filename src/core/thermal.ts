// Caméra thermique : puissance dissipée par chaque composant (d'après la simulation), échauffement selon la fiche technique (Rθja, Tj max, courbe de déclassement),
// carte de température de la plaque, émissivité et résolution de la caméra. Modèles d'enseignement : ordres de grandeur, pas une mesure.
import type { Circuit, Part } from './circuit';
import { isModule, onBreadboard, partPins, type Sub } from './breadboard';
import { BOARDS } from './boards';
import { ICS, parseValue } from './library';
import { SUBS } from './emc';
import type { Netlist } from '../sim/netlist';
import type { Solution } from '../sim/solver';
import { rng } from './dsp';

const T = (fr: string, en: string) => ({ fr, en });
export interface ThSpec {
  name: { fr: string; en: string }; pkg: string; pRated: number; tMax: number; rth: number; cth: number; eps: number; size: [number, number];
  ds: string; why: { fr: string; en: string }; iMax?: number; life?: { h: number; at: number }; // life : durée de vie (h) à la température at ; ×2 tous les −10 °C
}
// Résistances à couche (série CFR / MFR) : puissance nominale à 70 °C, déclassement linéaire jusqu'à 155 °C.
export const RES_RATINGS: Record<string, number> = { '1/8 W': 0.125, '1/4 W': 0.25, '1/2 W': 0.5, '1 W': 1 };
const resSpec = (w: number): ThSpec => ({ name: T('Résistance à couche', 'Film resistor'), pkg: 'axial', pRated: w, tMax: 155, rth: 85 / w, cth: 0.4 * w + 0.03, eps: 0.92, size: [w >= 1 ? 340 : w >= 0.5 ? 280 : 200, w >= 1 ? 110 : 90], ds: `Yageo CFR / Vishay MRS : ${w} W @ 70 °C, 0 W @ 155 °C`, why: T('La puissance nominale vaut à 70 °C seulement : au-delà, le fabricant la fait décroître jusqu\'à zéro à 155 °C.', 'The rated power holds only up to 70 °C: beyond, the manufacturer derates it to zero at 155 °C.') });
const DIODES: Record<string, ThSpec> = {
  '1N4148': { name: T('Diode de signal 1N4148', '1N4148 signal diode'), pkg: 'DO-35', pRated: 0.5, tMax: 175, rth: 350, cth: 0.05, eps: 0.9, size: [170, 70], ds: 'Vishay 1N4148 : Ptot 500 mW, RthJA 350 K/W, Tj 175 °C', why: T('Un petit boîtier en verre évacue mal la chaleur : 350 °C par watt.', 'A small glass package sheds heat poorly: 350 °C per watt.') },
  '1N4007': { name: T('Diode de redressement 1N4007', '1N4007 rectifier diode'), pkg: 'DO-41', pRated: 1.5, tMax: 175, rth: 100, cth: 0.2, eps: 0.9, size: [220, 110], ds: 'Vishay 1N4007 : 1 A, RthJA 100 K/W, Tj 175 °C', why: T('À 1 A, VF ≈ 1 V : 1 W à évacuer, soit +100 °C dans l\'air calme.', 'At 1 A, VF ≈ 1 V: 1 W to shed, i.e. +100 °C in still air.') },
  '1N5819': { name: T('Diode Schottky 1N5819', '1N5819 Schottky diode'), pkg: 'DO-41', pRated: 1.25, tMax: 125, rth: 80, cth: 0.2, eps: 0.9, size: [220, 110], ds: 'ST 1N5819 : 1 A, Tj 125 °C', why: T('Moins de chute de tension, mais un Tj max plus bas : la fuite inverse croît vite avec la température.', 'Lower voltage drop, but a lower Tj max: reverse leakage grows quickly with temperature.') },
};
const NPNS: Record<string, ThSpec> = {
  BC547: { name: T('Transistor BC547', 'BC547 transistor'), pkg: 'TO-92', pRated: 0.5, tMax: 150, rth: 250, cth: 0.1, eps: 0.92, size: [150, 150], iMax: 0.1, ds: 'onsemi / NXP BC547 : Ptot 500 mW @ 25 °C, RthJA 250 K/W, Tj 150 °C, IC 100 mA', why: T('Le TO-92 n\'a pas de radiateur : au-delà de 0,5 W (à 25 °C) la jonction dépasse 150 °C.', 'The TO-92 has no heatsink: above 0.5 W (at 25 °C) the junction exceeds 150 °C.') },
  '2N3904': { name: T('Transistor 2N3904', '2N3904 transistor'), pkg: 'TO-92', pRated: 0.625, tMax: 150, rth: 200, cth: 0.1, eps: 0.92, size: [150, 150], iMax: 0.2, ds: 'onsemi 2N3904 : PD 625 mW, RθJA 200 °C/W, Tj 150 °C, IC 200 mA', why: T('625 mW à 25 °C seulement ; le déclassement est de 5 mW/°C.', '625 mW at 25 °C only; derating is 5 mW/°C.') },
  PN2222A: { name: T('Transistor PN2222A', 'PN2222A transistor'), pkg: 'TO-92', pRated: 0.625, tMax: 150, rth: 200, cth: 0.1, eps: 0.92, size: [150, 150], iMax: 0.6, ds: 'onsemi PN2222A : PD 625 mW, RθJA 200 °C/W, Tj 150 °C, IC 600 mA', why: T('Il supporte 600 mA, mais pas 600 mA × 1 V = 0,6 W en continu sans chauffer à ~120 °C.', 'It handles 600 mA, but not 600 mA × 1 V = 0.6 W continuously without reaching ~120 °C.') },
};
const IC_SPEC: Record<string, ThSpec & { icc: (v: number) => number }> = {
  NE555: { name: T('NE555 (DIP-8)', 'NE555 (DIP-8)'), pkg: 'PDIP-8', pRated: 1, tMax: 150, rth: 85, cth: 1, eps: 0.95, size: [250, 300], icc: v => Math.max(0, 3 + (v - 5) * 0.7) * 1e-3, ds: 'TI NE555 : RθJA 85 °C/W (PDIP), Tj 150 °C, ICC 3 mA @ 5 V / 10 mA @ 15 V', why: T('Un circuit intégré chauffe par son courant de repos : VCC × ICC, avant même de piloter une charge.', 'An IC heats through its quiescent current: VCC × ICC, even before driving a load.') },
  LM358: { name: T('LM358 (DIP-8)', 'LM358 (DIP-8)'), pkg: 'PDIP-8', pRated: 0.83, tMax: 150, rth: 85, cth: 1, eps: 0.95, size: [250, 300], icc: () => 0.7e-3, ds: 'TI LM358 : RθJA 85 °C/W, Tj 150 °C, ICC 0.7 mA', why: T('Consommation faible : il ne chauffe qu\'en débitant sur une charge lourde.', 'Low quiescent power: it only heats when sourcing a heavy load.') },
  LM741: { name: T('LM741 (DIP-8)', 'LM741 (DIP-8)'), pkg: 'PDIP-8', pRated: 0.5, tMax: 150, rth: 100, cth: 1, eps: 0.95, size: [250, 300], icc: () => 1.7e-3, ds: 'ST LM741 : Ptot 500 mW, Tj 150 °C, ICC 1.7 mA', why: T('Alimenté en ±15 V, 1,7 mA donnent déjà 50 mW au repos.', 'On ±15 V, 1.7 mA already gives 50 mW at rest.') },
  ATtiny85: { name: T('ATtiny85 (DIP-8)', 'ATtiny85 (DIP-8)'), pkg: 'PDIP-8', pRated: 1, tMax: 125, rth: 60, cth: 1, eps: 0.95, size: [250, 300], icc: () => 5e-3, ds: 'Microchip ATtiny85 : Tj 125 °C, ~5 mA @ 5 V / 8 MHz', why: T('La consommation d\'un microcontrôleur croît avec la fréquence d\'horloge : P ≈ C·V²·f.', 'A microcontroller\'s consumption grows with clock frequency: P ≈ C·V²·f.') },
};
const BOARD_SPEC: Record<string, ThSpec & { p0: number }> = {
  uno: { name: T('Carte Uno', 'Uno board'), pkg: 'module', pRated: 0.7, tMax: 125, rth: 40, cth: 8, eps: 0.9, size: [600, 400], p0: 0.25, ds: 'Arduino Uno : ~50 mA @ 5 V; NCP1117 regulator : (VIN − 5 V) × I', why: T('Alimentée en 12 V, le régulateur linéaire dissipe (12 − 5) × I : à 300 mA, 2 W de chaleur perdue.', 'Powered from 12 V, the linear regulator dissipates (12 − 5) × I: at 300 mA, 2 W of waste heat.') },
  esp32: { name: T('Carte ESP32', 'ESP32 board'), pkg: 'module', pRated: 0.8, tMax: 125, rth: 35, cth: 6, eps: 0.9, size: [500, 300], p0: 0.33, ds: 'ESP32-WROOM : 80 mA active, 240 mA peaks while transmitting Wi-Fi', why: T('Le Wi-Fi tire des pointes de 240 mA : les condensateurs de découplage sont indispensables.', 'Wi-Fi draws 240 mA peaks: decoupling capacitors are essential.') },
  pico: { name: T('Carte Pico', 'Pico board'), pkg: 'module', pRated: 0.6, tMax: 125, rth: 40, cth: 5, eps: 0.9, size: [500, 300], p0: 0.15, ds: 'RP2040 : ~25 mA @ 3.3 V, Tj 125 °C', why: T('Le RP2040 consomme peu au ralenti mais chauffe à 133 MHz sous charge.', 'The RP2040 draws little idle but warms at 133 MHz under load.') },
  stm32: { name: T('Carte STM32', 'STM32 board'), pkg: 'LQFP-48', pRated: 0.6, tMax: 125, rth: 45, cth: 3, eps: 0.9, size: [500, 250], p0: 0.15, ds: 'STM32F103 : RθJA 45 °C/W, Tj 125 °C', why: T('Le boîtier LQFP-48 évacue la chaleur par ses broches et le cuivre de la carte.', 'The LQFP-48 sheds heat through its pins and the board copper.') },
  pic: { name: T('Carte PIC', 'PIC board'), pkg: 'PDIP', pRated: 0.8, tMax: 125, rth: 60, cth: 2, eps: 0.95, size: [400, 250], p0: 0.05, ds: 'PIC16 : ~5 mA @ 5 V', why: T('Les PIC sont économes : l\'échauffement vient surtout des sorties qui pilotent des charges.', 'PICs are frugal: heating mostly comes from outputs driving loads.') },
};
const FIXED: Record<string, ThSpec> = {
  potentiometer: { name: T('Potentiomètre', 'Potentiometer'), pkg: 'trimmer', pRated: 0.25, tMax: 105, rth: 140, cth: 0.5, eps: 0.9, size: [220, 200], ds: 'Bourns 3386 : 0.25 W @ 70 °C, 0 W @ 105 °C', why: T('La piste résistive se détruit si le courant se concentre sur une moitié : la puissance tient pour la piste entière.', 'The resistive track burns if current concentrates in one half: the power rating is for the whole track.') },
  capacitor: { name: T('Condensateur', 'Capacitor'), pkg: 'radial', pRated: 0.02, tMax: 105, rth: 400, cth: 0.5, eps: 0.9, size: [150, 150], ds: '105 °C electrolytic: 2000 h lifetime @ 105 °C, ×2 every −10 °C', why: T('Un condensateur électrolytique vit deux fois plus longtemps chaque fois qu\'il est 10 °C plus froid : loi d\'Arrhenius.', 'An electrolytic capacitor lives twice as long for every 10 °C cooler: the Arrhenius law.'), life: { h: 2000, at: 105 } },
  led: { name: T('LED 5 mm', '5 mm LED'), pkg: 'T-1¾', pRated: 0.1, tMax: 100, rth: 300, cth: 0.1, eps: 0.9, size: [140, 140], iMax: 0.03, ds: 'Kingbright L-53 / Vishay TLHR : PD 100 mW, RθJA 300 °C/W, Tj 100 °C, IF 30 mA', why: T('Le rendement lumineux baisse et la durée de vie chute quand la jonction chauffe ; au-delà de 100 °C elle est détruite.', 'Light output falls and lifetime drops as the junction heats; beyond 100 °C it is destroyed.') },
  relay: { name: T('Relais SRD', 'SRD relay'), pkg: 'boîtier', pRated: 0.36, tMax: 120, rth: 97, cth: 5, eps: 0.85, size: [380, 300], ds: 'Songle SRD : coil 0.36 W, temperature rise ≤ 35 K at rated voltage', why: T('La bobine reste sous tension en continu : 0,36 W en permanence, soit +35 °C. Un relais sur-alimenté brûle son vernis.', 'The coil stays energised continuously: 0.36 W permanently, i.e. +35 °C. An over-driven relay burns its varnish.') },
  motor: { name: T('Moteur CC', 'DC motor'), pkg: 'cylindre', pRated: 0.5, tMax: 100, rth: 100, cth: 20, eps: 0.7, size: [400, 220], ds: 'Toy motor: class B winding 130 °C, ~100 °C in practice', why: T('Au blocage, tout le courant devient chaleur dans le bobinage : un moteur bloqué grille en quelques minutes.', 'When stalled, all the current becomes heat in the winding: a stalled motor burns out in minutes.') },
  buzzer: { name: T('Buzzer', 'Buzzer'), pkg: 'boîtier', pRated: 0.1, tMax: 85, rth: 200, cth: 1, eps: 0.9, size: [250, 250], ds: 'Passive buzzer: −20 … +70 °C operating', why: T('Un piézo ne chauffe presque pas : il convertit en son, pas en chaleur.', 'A piezo barely heats: it converts to sound, not heat.') },
  servo: { name: T('Servomoteur', 'Servo'), pkg: 'boîtier', pRated: 1, tMax: 80, rth: 40, cth: 15, eps: 0.9, size: [400, 200], ds: 'SG90 : 5 V, 10 mA idle, 650 mA stalled', why: T('Au blocage, le servo tire 650 mA × 5 V = 3 W : l\'engrenage plastique et l\'électronique cuisent.', 'When stalled the servo draws 650 mA × 5 V = 3 W: plastic gears and electronics cook.') },
  battery: { name: T('Pile 9 V', '9 V battery'), pkg: 'PP3', pRated: 0.3, tMax: 54, rth: 40, cth: 40, eps: 0.85, size: [300, 300], ds: 'Alkaline PP3: internal resistance ~1.2 Ω, 54 °C maximum while discharging', why: T('La résistance interne transforme un court-circuit en chaleur : I²·Ri. Une pile qui chauffe est une pile en danger.', 'Internal resistance turns a short circuit into heat: I²·Ri. A battery that gets hot is a battery in danger.') },
};
export const RI_BATTERY = 1.2;
export function specOf(p: Part): ThSpec | null {
  if (p.type === 'resistor') return resSpec(RES_RATINGS[p.props.rating] ?? 0.25);
  if (p.type === 'diode') return DIODES[p.props.model] ?? DIODES['1N4148'];
  if (p.type === 'npn') return NPNS[p.props.model] ?? NPNS.BC547;
  if (p.type === 'dip8') return IC_SPEC[p.props.model] ?? null;
  if (BOARDS[p.type]) return BOARD_SPEC[p.type] ?? null;
  return FIXED[p.type] ?? null;
}
// Puissance maximale admissible à la température ambiante ta : le plus petit de la puissance nominale et de (Tmax − ta)/Rθ.
export const pMaxAt = (s: ThSpec, ta: number) => Math.max(0, Math.min(s.pRated, (s.tMax - ta) / s.rth));
export const deratingCurve = (s: ThSpec, from = 0, to = s.tMax + 10, n = 60): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n; return [t, pMaxAt(s, t)]; });

// ─── Puissance dissipée par pièce ───
export interface Pw { p: number; i: number; v: number; pc: number }
// Moyenne sur une ou plusieurs solutions (régime établi, ou transitoire d'un oscillateur) : puissance moyenne, courant efficace, tension moyenne.
export function powers(c: Circuit, nl: Netlist, sols: Solution[], sub: Sub = 'bb'): Map<number, Pw> {
  const acc = new Map<number, { p: number; i2: number; v: number }>(); const get = (id: number) => { let a = acc.get(id); if (!a) acc.set(id, a = { p: 0, i2: 0, v: 0 }); return a; };
  const part = new Map(c.parts.map(p => [p.id, p])); const rc = SUBS[sub].rc;
  for (const sol of sols) {
    for (const e of nl.elements) {
      if (e.hidden || !part.has(e.partId)) continue; const a = get(e.partId), va = sol.v[e.a] ?? 0, vb = sol.v[e.b] ?? 0, i = sol.iElem[e.label] ?? 0;
      if (e.kind === 'R') a.p += (va - vb) ** 2 / e.value;
      else if (e.kind === 'D') a.p += (va - vb) * i;
      else if (e.kind === 'V') a.p += i * i * RI_BATTERY;
      a.i2 += (e.kind === 'R' ? (va - vb) / e.value : i) ** 2; a.v += Math.abs(va - vb);
    }
    for (const q of nl.bjts) { if (!part.has(q.partId)) continue; const a = get(q.partId), ic = sol.iElem[q.label] ?? 0, ib = sol.iBase[q.label] ?? 0; a.p += q.pol * (((sol.v[q.c] ?? 0) - (sol.v[q.e] ?? 0)) * ic + ((sol.v[q.b] ?? 0) - (sol.v[q.e] ?? 0)) * ib); a.i2 += ic * ic; a.v += Math.abs((sol.v[q.c] ?? 0) - (sol.v[q.e] ?? 0)); }
    for (const p of c.parts) { // circuits intégrés non modélisés en détail : VCC × ICC typique ; cartes : consommation propre
      const ic = p.type === 'dip8' ? IC_SPEC[p.props.model] : undefined, ids = p.type === 'dip8' ? ICS[p.props.model] : undefined, bs = BOARD_SPEC[p.type];
      if (ic && ids) { const vcc = Math.max(0, (sol.v[nl.pinNode.get(`${p.id}.${ids.vcc}`) ?? 0] ?? 0) - (ids.gnd ? sol.v[nl.pinNode.get(`${p.id}.${ids.gnd}`) ?? 0] ?? 0 : 0)); const a = get(p.id); a.p += vcc * ic.icc(vcc); a.i2 += ic.icc(vcc) ** 2; a.v += vcc; }
      else if (bs) { const a = get(p.id); a.p += bs.p0; a.i2 += 0.05 ** 2; a.v += BOARDS[p.type].volts; }
    }
  }
  const n = Math.max(1, sols.length), out = new Map<number, Pw>();
  for (const [id, a] of acc) { const i = Math.sqrt(a.i2 / n); out.set(id, { p: Math.max(0, a.p / n), i, v: a.v / n, pc: onBreadboard(part.get(id)!) ? 2 * i * i * rc : 0 }); }
  return out;
}

// ─── Environnement et état thermique ───
export interface Env { ta: number; air: 'still' | 'fan' | 'box'; sub: Sub; t: number /* s depuis la mise sous tension ; Infinity = régime établi */ }
export const AIR = { still: { k: 1, fr: 'Air calme', en: 'Still air', dta: 0 }, fan: { k: 0.6, fr: 'Ventilateur (2 m/s)', en: 'Fan (2 m/s)', dta: 0 }, box: { k: 1.4, fr: 'Boîtier fermé', en: 'Closed case', dta: 8 } } as const;
export const SUB_K: Record<Sub, { k: number; halo: number; lambda: number; eps: number }> = { bb: { k: 1, halo: 0.25, lambda: 500, eps: 0.92 }, cu: { k: 0.8, halo: 0.5, lambda: 1400, eps: 0.15 } };
export type Status = 'cold' | 'ok' | 'warn' | 'fail';
export interface Hot {
  part: Part; spec: ThSpec; pw: Pw; at: [number, number] | null; dT: number; dTss: number; tBody: number; tau: number; pMax: number; ratio: number; margin: number; status: Status; lifeH?: number; why: string[];
}
export const ambient = (e: Env) => e.ta + AIR[e.air].dta;
// ΔT d'une pièce en régime établi et à l'instant t : montée exponentielle de constante τ = Rθ·Cth.
export function rise(s: ThSpec, p: number, e: Env) { const rth = s.rth * SUB_K[e.sub].k * AIR[e.air].k, tau = rth * s.cth, ss = p * rth; return { rth, tau, ss, dT: Number.isFinite(e.t) ? ss * (1 - Math.exp(-e.t / tau)) : ss }; }
export function report(c: Circuit, pw: Map<number, Pw>, e: Env): Hot[] {
  const ta = ambient(e), list: Hot[] = [];
  for (const p of c.parts) {
    const s = specOf(p); const w = pw.get(p.id); if (!s || !w) continue; const r = rise(s, w.p, e), v = p.views.breadboard;
    list.push({ part: p, spec: s, pw: w, at: v ? v.at : null, dT: r.dT, dTss: r.ss, tBody: ta + r.dT, tau: r.tau, pMax: pMaxAt({ ...s, rth: s.rth * SUB_K[e.sub].k * AIR[e.air].k }, ta), ratio: 0, margin: 0, status: 'ok', why: [] });
  }
  // couplage entre pièces voisines : la chaleur de l'une réchauffe l'autre (noyau exponentiel selon le support)
  const K = SUB_K[e.sub]; for (const h of list) { if (!h.at) continue; let extra = 0; for (const o of list) if (o !== h && o.at) { const d = Math.hypot(h.at[0] - o.at[0], h.at[1] - o.at[1]); extra += o.dT * K.halo * Math.exp(-d / K.lambda) / (1 + K.halo); } h.tBody += extra; h.dT += extra; }
  for (const h of list) {
    const margin = h.spec.tMax - h.tBody; h.margin = margin; h.ratio = h.pMax > 0 ? h.pw.p / h.pMax : (h.pw.p > 0 ? Infinity : 0);
    h.status = h.pw.p < 1e-4 && h.dT < 1 ? 'cold' : h.tBody >= h.spec.tMax || h.ratio > 1 ? 'fail' : h.tBody >= h.spec.tMax - 25 || h.ratio > 0.7 ? 'warn' : 'ok';
    if (h.spec.iMax && h.pw.i > h.spec.iMax) h.why.push(`I = ${(h.pw.i * 1000).toFixed(0)} mA > ${h.spec.iMax * 1000} mA`);
    if (h.spec.life) h.lifeH = h.spec.life.h * Math.pow(2, (h.spec.life.at - h.tBody) / 10);
    if (h.part.type === 'battery' && h.pw.i > 0.5) h.why.push('I > 0,5 A');
    if (h.pw.i > 1 && onBreadboard(h.part)) h.why.push('contact > 1 A');
  }
  return list.sort((a, b) => b.tBody - a.tBody);
}
// Ordre de grandeur en watts (affichage).
export const fmtW = (w: number) => w >= 1 ? `${w.toFixed(2)} W` : w >= 1e-3 ? `${(w * 1000).toFixed(w >= 0.1 ? 0 : 1)} mW` : `${(w * 1e6).toFixed(0)} µW`;

// ─── Carte de température ───
export interface Area { x0: number; y0: number; x1: number; y1: number }
export interface Cam { w: number; h: number; eps: number; trefl: number; netd: number; seed?: number }
export const CAMERAS: { id: string; fr: string; en: string; w: number; h: number; netd: number; acc: string }[] = [
  { id: 'mlx', fr: 'Capteur MLX90640 · 32×24', en: 'MLX90640 sensor · 32×24', w: 32, h: 24, netd: 0.1, acc: '±1,5 °C' },
  { id: 'lep', fr: 'Lepton 3.5 · 160×120', en: 'Lepton 3.5 · 160×120', w: 160, h: 120, netd: 0.05, acc: '±5 °C / ±5 %' },
  { id: 'pro', fr: 'Caméra pro · 320×240', en: 'Pro camera · 320×240', w: 320, h: 240, netd: 0.03, acc: '±2 °C / ±2 %' },
];
const K = 273.15;
// Rayonnement mesuré par le capteur : ε·T⁴ + (1 − ε)·Trefl⁴ ; la caméra suppose l'émissivité réglée et en déduit la température affichée.
export const apparent = (tTrue: number, epsTrue: number, epsSet: number, trefl: number) => { const L = epsTrue * (tTrue + K) ** 4 + (1 - epsTrue) * (trefl + K) ** 4; return Math.pow(Math.max(0, (L - (1 - epsSet) * (trefl + K) ** 4) / epsSet), 0.25) - K; };
export interface Src { x: number; y: number; hx: number; hy: number; dT: number; eps: number; id: number }
export function sources(c: Circuit, list: Hot[]): Src[] {
  return list.filter(h => h.at && h.part.views.breadboard && !isModule(h.part)).map(h => {
    const pins = partPins(h.part), xs = pins.map(q => q.x), ys = pins.map(q => q.y); let hx = h.spec.size[0] / 2, hy = h.spec.size[1] / 2, x = h.at![0], y = h.at![1];
    if (xs.length) { x = (Math.min(...xs) + Math.max(...xs)) / 2; y = (Math.min(...ys) + Math.max(...ys)) / 2; hx = Math.max(hx * 0.7, (Math.max(...xs) - Math.min(...xs)) / 2 + 30); hy = Math.max(hy * 0.7, (Math.max(...ys) - Math.min(...ys)) / 2 + 30); }
    return { x, y, hx, hy, dT: h.dT, eps: h.spec.eps, id: h.part.id };
  });
}
export interface Field { w: number; h: number; t: Float32Array; tTrue: Float32Array; min: number; max: number; at: { min: [number, number]; max: [number, number] } }
// Image thermique de la plaque : chaque case moyenne 3×3 points (la tache élémentaire de la caméra), puis bruit NETD.
export function heatField(srcs: Src[], area: Area, env: Env, cam: Cam): Field {
  const ta = ambient(env), K2 = SUB_K[env.sub], W = cam.w, H = cam.h, t = new Float32Array(W * H), tt = new Float32Array(W * H), r = rng(cam.seed ?? 11);
  const dx = (area.x1 - area.x0) / W, dy = (area.y1 - area.y0) / H;
  const at = (x: number, y: number): [number, number] => { let T = ta, eps = K2.eps; // température vraie et émissivité vraie au point
    for (const s of srcs) { const ddx = x - s.x, ddy = y - s.y, core = Math.exp(-0.5 * ((ddx / (s.hx * 0.8)) ** 2 + (ddy / (s.hy * 0.8)) ** 2)), halo = Math.exp(-Math.hypot(ddx, ddy) / K2.lambda); T += s.dT * (core + K2.halo * halo) / (1 + K2.halo); if (Math.abs(ddx) < s.hx && Math.abs(ddy) < s.hy) eps = s.eps; }
    return [T, eps]; };
  let min = Infinity, max = -Infinity; const am: [number, number] = [0, 0], aM: [number, number] = [0, 0];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let L = 0, mean = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const [T, e] = at(area.x0 + (i + (a + 0.5) / 3) * dx, area.y0 + (j + (b + 0.5) / 3) * dy); L += e * (T + K) ** 4 + (1 - e) * (cam.trefl + K) ** 4; mean += T; }
    L /= 9; const shown = Math.pow(Math.max(0, (L - (1 - cam.eps) * (cam.trefl + K) ** 4) / cam.eps), 0.25) - K + cam.netd * Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
    const k = j * W + i; t[k] = shown; tt[k] = mean / 9; if (shown < min) { min = shown; am[0] = i; am[1] = j; } if (shown > max) { max = shown; aM[0] = i; aM[1] = j; }
  }
  return { w: W, h: H, t, tTrue: tt, min, max, at: { min: am, max: aM } };
}
// ─── Palettes ───
export type PalId = 'iron' | 'rainbow' | 'white' | 'black' | 'lava';
const STOPS: Record<PalId, [number, number, number][]> = {
  iron: [[0, 0, 0], [30, 0, 80], [110, 0, 140], [190, 30, 90], [235, 90, 20], [255, 170, 20], [255, 235, 120], [255, 255, 240]],
  rainbow: [[20, 0, 90], [0, 60, 220], [0, 200, 220], [20, 210, 60], [230, 230, 20], [250, 130, 10], [230, 20, 20], [255, 255, 255]],
  white: [[0, 0, 0], [255, 255, 255]], black: [[255, 255, 255], [0, 0, 0]],
  lava: [[10, 0, 30], [60, 0, 90], [150, 10, 60], [230, 60, 20], [255, 150, 0], [255, 230, 60], [255, 255, 255]],
};
export const PALETTES: { id: PalId; fr: string; en: string }[] = [{ id: 'iron', fr: 'Fer', en: 'Ironbow' }, { id: 'rainbow', fr: 'Arc-en-ciel', en: 'Rainbow' }, { id: 'white', fr: 'Blanc chaud', en: 'White-hot' }, { id: 'black', fr: 'Noir chaud', en: 'Black-hot' }, { id: 'lava', fr: 'Lave', en: 'Lava' }];
export function color(p: PalId, u: number): [number, number, number] {
  const s = STOPS[p], x = Math.max(0, Math.min(1, u)) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(x)), f = x - i;
  return [0, 1, 2].map(k => Math.round(s[i][k] + (s[i + 1][k] - s[i][k]) * f)) as [number, number, number];
}
export function renderIR(f: Field, lo: number, hi: number, pal: PalId, alarm?: number): Uint8ClampedArray {
  const o = new Uint8ClampedArray(f.w * f.h * 4), span = Math.max(1e-6, hi - lo); const lut = Array.from({ length: 256 }, (_, i) => color(pal, i / 255));
  for (let k = 0; k < f.t.length; k++) { let c = lut[Math.max(0, Math.min(255, Math.round((f.t[k] - lo) / span * 255)))]; if (alarm !== undefined && f.t[k] >= alarm && ((k % f.w + Math.floor(k / f.w)) & 1)) c = [255, 0, 200]; o.set([c[0], c[1], c[2], 255], k * 4); }
  return o;
}
export const sampleAt = (f: Field, area: Area, x: number, y: number): number => { const i = Math.max(0, Math.min(f.w - 1, Math.floor((x - area.x0) / (area.x1 - area.x0) * f.w))), j = Math.max(0, Math.min(f.h - 1, Math.floor((y - area.y0) / (area.y1 - area.y0) * f.h))); return f.t[j * f.w + i]; };
// Valeur de résistance lue : utile pour proposer la puissance nominale suffisante (règle : prendre le double de la puissance dissipée).
export const advisedRating = (p: number): string => (Object.entries(RES_RATINGS).find(([, w]) => w >= 2 * p) ?? ['1 W (ou plus)'])[0];
export const resistorValue = (p: Part) => parseValue(p.props.resistance, 0);
// Cadrage de la caméra : boîte englobant les pièces, marge, rapport de la matrice ; zoom > 1 = caméra plus proche (meilleure résolution spatiale).
export function frame(srcs: Src[], cam: { w: number; h: number }, zoom = 1, board?: Area, center?: [number, number]): Area {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const s of srcs) { x0 = Math.min(x0, s.x - s.hx); x1 = Math.max(x1, s.x + s.hx); y0 = Math.min(y0, s.y - s.hy); y1 = Math.max(y1, s.y + s.hy); }
  if (!isFinite(x0)) { x0 = board?.x0 ?? 0; x1 = board?.x1 ?? 1000; y0 = board?.y0 ?? 0; y1 = board?.y1 ?? 800; }
  const asp = cam.w / cam.h; let w = Math.max(1400, x1 - x0 + 700), h = Math.max(1050, y1 - y0 + 700); if (w / h < asp) w = h * asp; else h = w / asp; w /= Math.max(1, zoom); h /= Math.max(1, zoom);
  const cx = center ? center[0] : (x0 + x1) / 2, cy = center ? center[1] : (y0 + y1) / 2; return { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
}
// Solutions successives pour la puissance moyenne : un point de repos, ou un transitoire de durée T si le montage oscille (NE555, générateur).
import { solveDC, stepper } from '../sim/solver';
export function solutions(nl: Netlist, T?: number): Solution[] {
  const dyn = nl.timers.length > 0 || nl.elements.some(e => e.wave); if (!dyn) return [solveDC(nl)];
  const N = 600, next = stepper(nl, (T ?? 2) / N), out: Solution[] = []; for (let k = 0; k < 300; k++) next(); for (let k = 0; k < N; k++) out.push(next().sol); return out;
}
