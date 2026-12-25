// Fonctionnement attendu : ce que l'utilisateur dit attendre (« SW1 maintenu : LED1 allumée ») est comparé à la simulation.
import type { Circuit, Part } from './circuit';
import { BOARDS } from './boards';
import { coilOf } from './library';
import { buildNetlist, type Netlist } from '../sim/netlist';
import { solveDC, stepper, type Solution } from '../sim/solver';

export type State = 'on' | 'off' | 'blink';
export interface Expect { part: number; when: number /* 0 : au repos, sinon le bouton maintenu */; is: State }
export interface Verdict { e: Expect; label: string; button: string; got?: State /* absent : impossible à conclure */; gone?: boolean }

export const TARGETS = ['led', 'motor', 'buzzer', 'relay'];
export const expectations = (c: Circuit) => (Array.isArray(c.expect) ? c.expect : []) as Expect[];

function isOn(p: Part, nl: Netlist, s: Solution) {
  if (p.type === 'led') return (s.iElem[p.label] ?? 0) > 5e-4;
  const [a, b] = p.type === 'relay' ? ['A1', 'A2'] : p.type === 'buzzer' ? ['+', '-'] : ['1', '2'];
  const u = Math.abs((s.v[nl.pinNode.get(`${p.id}.${a}`) ?? 0] ?? 0) - (s.v[nl.pinNode.get(`${p.id}.${b}`) ?? 0] ?? 0));
  return u >= (p.type === 'relay' ? 0.75 * coilOf(p).volts : 1);
}

// Une suite d'instants → allumé, éteint ou clignotant. Au-delà de 20 éclairs par seconde, l'œil voit une lumière fixe.
function read(on: boolean[], seconds: number): State {
  let changes = 0, rises = 0;
  for (let i = 1; i < on.length; i++) if (on[i] !== on[i - 1]) { changes++; if (on[i]) rises++; }
  if (changes < 2) return on[on.length - 1] ? 'on' : 'off';
  return rises / seconds > 20 ? 'on' : 'blink';
}

function sample(nl: Netlist, pressed: Set<number>, h: number, warm: number, keep: number) {
  const next = stepper(nl, h), out: Solution[] = [];
  for (let t = Math.round(warm / h); t > 0; t--) next(pressed);
  for (let t = Math.round(keep / h); t > 0; t--) out.push(next(pressed).sol);
  return out;
}

function observe(nl: Netlist, pressed: Set<number>, parts: Part[]): State[] {
  const waves = nl.elements.filter(e => e.wave);
  if (waves.some(e => (e.f ?? 0) > 100)) throw new Error('trop rapide pour ce calcul');
  const active = nl.bjts.length + nl.fets.length + nl.opamps.length + nl.thys.length + nl.gates.length > 0;
  const moving = nl.timers.length > 0 || waves.length > 0 || (active && nl.elements.some(e => e.kind === 'L' || (e.kind === 'C' && e.value >= 1e-6 /* un découplage de 100 nF ne temporise rien */)));
  if (!moving) {
    const s = solveDC(nl, pressed);
    if (!s.unstable) return parts.map(p => isOn(p, nl, s) ? 'on' : 'off');
  }
  const run = (h: number, warm: number, keep: number) => { const sols = sample(nl, pressed, h, warm, keep); return parts.map(p => read(sols.map(s => isOn(p, nl, s)), keep)); };
  const fast = run(0.002, 1, 2);
  // rien ne bouge en 3 s : on regarde plus longtemps (temporisation lente, clignotement de plusieurs secondes)
  return waves.length || fast.includes('blink') ? fast : run(0.01, 10, 30);
}

export function behaviour(c: Circuit, reliable: boolean): Verdict[] {
  const list = expectations(c); if (!list.length) return [];
  const nl = buildNetlist(c), part = new Map(c.parts.map(p => [p.id, p]));
  // carte programmée (code non exécuté) ou pièce non simulée : un écart ne prouverait rien
  const known = reliable && !c.parts.some(p => BOARDS[p.type]) && !nl.warnings.some(w => /non simulée?\b/.test(w));
  const seen = new Map<number, Map<number, State> | null>();
  const at = (when: number) => {
    if (!seen.has(when)) {
      const ps = list.filter(e => e.when === when).map(e => part.get(e.part)).filter((p): p is Part => !!p);
      try { const got = observe(nl, new Set(when ? [when] : []), ps); seen.set(when, new Map(ps.map((p, i) => [p.id, got[i]]))); } catch { seen.set(when, null); }
    }
    return seen.get(when);
  };
  return list.map(e => {
    const p = part.get(e.part), b = e.when ? part.get(e.when) : undefined;
    const v: Verdict = { e, label: p?.label ?? '', button: b?.label ?? '' };
    if (!p || (e.when && !b)) return { ...v, gone: true };
    return known ? { ...v, got: at(e.when)?.get(p.id) } : v;
  });
}
