// « Tester mon circuit » : règles fixes appliquées à la simulation du schéma. Cinq familles : quatre dans l'ordre d'une mise sous tension, puis le fonctionnement attendu.
// Le résultat ne contient que des codes et des valeurs : les textes (7 langues) sont dans ui/selfTestText.ts.
import { behaviour, type State } from './behaviour';
import type { Circuit, Part } from './circuit';
import { BOARDS, SUPPLY } from './boards';
import { LIB, fmt } from './library';
import { SENSORS, vccPin } from './sensors';
import { RES_RATINGS, advisedRating, pMaxAt, powers, solutions, specOf, type ThSpec } from './thermal';
import { buildNetlist, type Netlist } from '../sim/netlist';
import { solveDC, type Solution } from '../sim/solver';

export const CATS = ['wiring', 'short', 'power', 'limits', 'behaviour'] as const;
export type Cat = typeof CATS[number];
export type Code = 'ok_wiring' | 'ok_short' | 'ok_power' | 'ok_limits'
  | 'noGround' | 'unwired' | 'isolated' | 'resetFloating' | 'pinShort' | 'sourceShort'
  | 'noSource' | 'ledReversed' | 'neverPowered' | 'noSupply' | 'supplyRange' | 'relayUnder' | 'relayOver' | 'boardVolts'
  | 'ledCurrent' | 'powerOver' | 'powerHigh' | 'partOver' | 'partHigh' | 'baseCurrent' | 'collectorCurrent' | 'pinCurrent' | 'batteryCurrent' | 'tvsContinuous'
  | 'notSimulated' | 'codeNotRun' | 'unstable' | 'blocked'
  | 'expectMet' | 'expectFail' | 'expectGone' | 'expectUnknown';
export type Status = 'fail' | 'warn' | 'skip' | 'ok';
export interface Check { cat: Cat; status: Status; code: Code; args: string[]; partId?: number; pressed?: boolean; exp?: { is: State; when: number; got?: State } }

const LED_WARN = 0.025, LED_MAX = 0.03, BASE_MAX = 0.02, SHORT_A = 1, BATTERY_A = 0.5, RATED = 0.25;
const volts = (x: number) => `${+x.toFixed(1)} V`;

export function selfTest(c: Circuit, cats: readonly Cat[] = CATS): Check[] {
  const found: Check[] = [];
  if (!c.parts.length) return found;
  const byLabel = new Map(c.parts.map(p => [p.label, p]));
  const add = (cat: Cat, status: Status, code: Code, args: string[] = [], part?: Part, pressed?: boolean) => {
    // un même défaut vu au repos et bouton appuyé n'est signalé qu'une fois
    if (!found.some(x => x.code === code && x.partId === part?.id && (part || x.args[0] === args[0]) && (code !== 'unwired' || x.args[0] === args[0]))) found.push({ cat, status, code, args, partId: part?.id, ...(pressed ? { pressed } : {}) });
  };
  const nl = buildNetlist(c);
  const node = (p: Part, pin: string) => nl.pinNode.get(`${p.id}.${pin}`);

  // ── 1. Connexions (on reprend les règles de la mise en liste des nœuds, sim/netlist.ts) ──
  let noGround = false, shorted = false;
  for (const w of nl.warnings) {
    let m: RegExpExecArray | null;
    if (w.startsWith('Aucune masse')) { noGround = true; add('wiring', 'fail', 'noGround'); }
    else if ((m = /^(.+)\.(\S+?)(?: \([^)]*\))? n'est pas reliée/.exec(w))) add('wiring', 'fail', 'unwired', [`${m[1]}.${m[2]}`], byLabel.get(m[1]));
    else if ((m = /^(.+)\.4 \(RST\) en l'air/.exec(w))) add('wiring', 'warn', 'resetFloating', [m[1]], byLabel.get(m[1]));
    else if ((m = /^(.+) est en court-circuit/.exec(w))) { const p = byLabel.get(m[1]); if (p?.type === 'battery') { shorted = true; add('short', 'fail', 'sourceShort', [m[1]], p); } else add('short', 'warn', 'pinShort', [m[1]], p); }
    else if ((m = /^(.+?) (?:\(.*\) : pièce du catalogue, non simulée|: circuit intégré non simulé)/.exec(w))) add('limits', 'skip', 'notSimulated', [m[1]], byLabel.get(m[1]));
  }
  const wired = new Set(c.wires.filter(w => w.view === 'schematic').flatMap(w => [w.from?.part, w.to?.part]));
  for (const p of c.parts) if (p.views.schematic && !wired.has(p.id) && !found.some(x => x.partId === p.id && x.code === 'unwired')) add('wiring', 'fail', 'isolated', [p.label], p);

  const boards = c.parts.filter(p => BOARDS[p.type]);
  if (!boards.length && !c.parts.some(p => LIB[p.type]?.kind === 'V')) add('power', 'warn', 'noSource');
  if (boards.length) add('power', 'skip', 'codeNotRun', [boards.map(p => p.label).join(', ')], boards[0]);

  // ── 2 à 4. Calcul au repos, puis boutons appuyés ──
  if (noGround || shorted) add('power', 'skip', 'blocked');
  else {
    const dynamic = nl.timers.length > 0 || nl.elements.some(e => e.wave);
    const states: { sols: Solution[]; pressed: boolean }[] = [];
    try {
      states.push({ sols: solutions(nl), pressed: false });
      if (nl.switches.length && !dynamic) states.push({ sols: [solveDC(nl, new Set(nl.switches.map(s => s.partId)))], pressed: true });
    } catch { add('power', 'skip', 'unstable'); }
    if (states.some(s => (s.sols[0] as Solution & { unstable?: boolean }).unstable)) add('power', 'skip', 'unstable');
    for (const s of states) checkState(c, nl, s.sols, s.pressed, add, node);
    if (states.length && !boards.length && !dynamic) neverPowered(c, nl, states.flatMap(s => s.sols), found, add, node);
  }

  // ── 5. Fonctionnement attendu : une ligne par attente (pas de dédoublonnage, une pièce peut en avoir plusieurs) ──
  if (cats.includes('behaviour')) for (const v of behaviour(c, !noGround && !shorted)) {
    const code = v.gone ? 'expectGone' : v.got === undefined ? 'expectUnknown' : v.got === v.e.is ? 'expectMet' : 'expectFail';
    const status: Status = code === 'expectMet' ? 'ok' : code === 'expectFail' ? 'fail' : 'skip';
    found.push({ cat: 'behaviour', status, code, args: [v.label, v.button], partId: v.gone ? undefined : v.e.part, exp: { is: v.e.is, when: v.e.when, got: v.got } });
  }

  const out = found.filter(x => cats.includes(x.cat));
  for (const cat of cats) {
    const blocked = (noGround || shorted) && (cat === 'power' || cat === 'limits');
    if (blocked) { if (cat === 'limits' || !cats.includes('limits')) { if (!out.some(x => x.code === 'blocked')) out.push({ cat, status: 'skip', code: 'blocked', args: [] }); } continue; }
    if (cat !== 'behaviour' && !out.some(x => x.cat === cat && (x.status === 'fail' || x.status === 'warn'))) out.push({ cat, status: 'ok', code: `ok_${cat}` as Code, args: [] });
  }
  const rank: Record<Status, number> = { fail: 0, warn: 1, skip: 2, ok: 3 };
  return out.sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat) || rank[a.status] - rank[b.status]);
}

type Add = (cat: Cat, status: Status, code: Code, args?: string[], part?: Part, pressed?: boolean) => void;
type Node = (p: Part, pin: string) => number | undefined;

function checkState(c: Circuit, nl: Netlist, sols: Solution[], pressed: boolean, add: Add, node: Node) {
  // crête du courant sur la durée calculée (les oscillateurs ne sont pas moyennés)
  const peak = (label: string, of: 'iElem' | 'iBase' = 'iElem') => Math.max(0, ...sols.map(s => Math.abs(s[of][label] ?? 0)));
  const across = (a: number | undefined, b: number | undefined) => Math.max(...sols.map(s => (s.v[a ?? 0] ?? 0) - (s.v[b ?? 0] ?? 0)));
  const pw = powers(c, nl, sols);

  for (const p of c.parts) {
    if (p.type === 'battery') {
      const i = peak(p.label);
      if (i > SHORT_A) add('short', 'fail', 'sourceShort', [p.label, fmt(i, 'A')], p, pressed);
      else if (i > BATTERY_A) add('limits', 'warn', 'batteryCurrent', [p.label, fmt(i, 'A')], p, pressed);
    }
    if (p.type === 'led') {
      const i = peak(p.label);
      if (i > LED_WARN) add('limits', i > LED_MAX ? 'fail' : 'warn', 'ledCurrent', [p.label, fmt(i, 'A')], p, pressed);
    }
    const s = SENSORS[p.type];
    if (s) supply(p, across(node(p, vccPin(p.type)), node(p, 'GND')), s.vmin, s.vmax, add, pressed);
    if (p.type === 'servo') supply(p, across(node(p, 'VCC'), node(p, 'GND')), 4, 6.5, add, pressed);

    // puissance : la fiche thermique si elle existe, sinon une résistance du catalogue est comptée en 1/4 W
    const spec: ThSpec | null = specOf(p) ?? (p.props.sym === 'res' ? specOf({ ...p, type: 'resistor' }) : null);
    const w = pw.get(p.id)?.p ?? 0;
    if (spec && !['battery', 'led', 'relay', 'motor', 'servo' /* leur puissance nominale dépend du modèle : jugés par leur tension */].includes(p.type) && !BOARDS[p.type] && p.type !== 'dip8') {
      const max = pMaxAt(spec, 25), rating = p.type === 'resistor' ? RES_RATINGS[p.props.rating] ?? RATED : max;
      const res = p.type === 'resistor' || p.props.sym === 'res', args = [p.label, fmt(w, 'W'), fmt(rating, 'W'), advisedRating(w).replace(' (ou plus)', '+')];
      if (w > max) add('limits', 'fail', res ? 'powerOver' : 'partOver', args, p, pressed);
      else if (w > 0.7 * max) add('limits', 'warn', res ? 'powerHigh' : 'partHigh', args, p, pressed);
    }
    if (p.props.sym === 'tvs') { const i = Math.max(peak(`${p.label}.z`), peak(`${p.label}.z2`), p.props.pins?.startsWith('1') ? peak(p.label) : 0); if (i > 1e-3 && !nl.elements.some(e => e.wave)) add('limits', 'warn', 'tvsContinuous', [p.label, fmt(i, 'A')], p, pressed); }
  }
  for (const t of nl.timers) supply(c.parts.find(p => p.label === t.label)!, across(t.vcc, t.gnd), 4.5, 16, add, pressed);
  for (const o of nl.opamps) { if (o.src !== undefined) continue; const p = c.parts.find(x => x.id === o.partId)!; if (across(o.vp, o.vn) < 1) add('power', 'fail', 'noSupply', [p.label], p, pressed); }
  for (const k of nl.relays) {
    const p = c.parts.find(x => x.id === k.partId)!, u = Math.max(Math.abs(across(k.a1, k.a2)), Math.abs(across(k.a2, k.a1)));
    if (u > 0.5 && u < 0.75 * k.volts) add('power', 'warn', 'relayUnder', [p.label, volts(u), volts(k.volts)], p, pressed);
    if (u > 1.3 * k.volts) add('power', 'fail', 'relayOver', [p.label, volts(u), volts(k.volts)], p, pressed);
  }
  for (const q of nl.bjts) {
    const p = c.parts.find(x => x.id === q.partId)!, ib = peak(q.label, 'iBase'), ic = peak(q.label);
    if (ib > BASE_MAX) add('limits', 'fail', 'baseCurrent', [p.label, fmt(ib, 'A')], p, pressed);
    if (ic > q.icMax) add('limits', 'fail', 'collectorCurrent', [p.label, fmt(ic, 'A'), fmt(q.icMax, 'A')], p, pressed);
  }
  for (const p of c.parts) {
    const b = BOARDS[p.type]; if (!b) continue;
    for (const pin of Object.keys(LIB[p.type].pins)) {
      const label = `${p.label}.${pin}`, i = peak(label), n = node(p, pin);
      if (pin in SUPPLY && i > SHORT_A) add('short', 'fail', 'sourceShort', [label, fmt(i, 'A')], p, pressed);
      if (!/^(D|GP|A)\d/.test(pin)) continue;
      if (i > b.iMax) add('limits', 'fail', 'pinCurrent', [label, fmt(i, 'A'), fmt(b.iMax, 'A')], p, pressed);
      const u = across(n, 0); if (u > b.volts + 0.3) add('power', 'fail', 'boardVolts', [label, volts(u), volts(b.volts)], p, pressed);
    }
  }
}

function supply(p: Part, u: number, min: number, max: number, add: Add, pressed: boolean) {
  const range = [`${min} V`, `${max} V`];
  if (u < 0.5) add('power', 'fail', 'noSupply', [p.label], p, pressed);
  else if (u < min - 0.3 || u > max + 0.3) add('power', 'fail', 'supplyRange', [p.label, volts(u), ...range], p, pressed);
}

// LED, moteur ou buzzer qui ne reçoit de courant dans aucun état : à l'envers (LED) ou jamais alimenté.
function neverPowered(c: Circuit, nl: Netlist, sols: Solution[], found: Check[], add: Add, node: Node) {
  for (const p of c.parts) {
    if (!['led', 'motor', 'buzzer'].includes(p.type) || found.some(x => x.partId === p.id && x.cat !== 'limits')) continue;
    if (sols.some(s => Math.abs(s.iElem[p.label] ?? 0) > 2e-5)) continue;
    if (p.type === 'led' && sols.some(s => (s.v[node(p, 'K') ?? 0] ?? 0) - (s.v[node(p, 'A') ?? 0] ?? 0) > 1)) add('power', 'fail', 'ledReversed', [p.label], p);
    else add('power', 'warn', 'neverPowered', [p.label], p);
  }
}
