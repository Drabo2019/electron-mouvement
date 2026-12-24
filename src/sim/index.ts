import { BOARDS, type Io } from '../core/boards';
import { SENSORS, vccPin } from '../core/sensors';
import type { Circuit } from '../core/circuit';
import { buildNetlist, type Netlist } from './netlist';
import { solveDC, stepper, type Solution } from './solver';
export interface SimResult { pinV: Record<string, number>; sol: Solution; warnings: string[] }
const LED_MAX = 0.03, BASE_MAX = 0.02;
// PWM : les sorties partent hautes ensemble et retombent chacune après sa part du temps. On résout chaque intervalle,
// puis on fait la moyenne : le courant d'une LED est ainsi juste, ce qu'une tension moyenne ne donnerait pas.
export function simulate(c: Circuit, pressed?: ReadonlySet<number>, io?: Io): SimResult {
  const duties = [...new Set([...io?.values() ?? []].flatMap(m => [...m.values()].filter(s => s.mode === 1 && s.value > 0 && s.value < 1).map(s => s.value)))].sort((a, b) => a - b);
  if (!duties.length) return steady(c, pressed, io);
  const edges = [0, ...duties, 1];
  const phases = edges.slice(1).map((end, i) => ({ w: end - edges[i], r: steady(c, pressed, new Map([...io!].map(([id, m]) => [id, new Map([...m].map(([pin, s]) => [pin, s.mode === 1 ? { ...s, value: s.value > edges[i] ? 1 : 0 } : s]))]))) }));
  const mean = (get: (r: SimResult) => Record<string, number>) => Object.fromEntries(Object.keys(get(phases[0].r)).map(k => [k, phases.reduce((sum, p) => sum + p.w * (get(p.r)[k] ?? 0), 0)]));
  const first = phases[0].r.sol;
  return {
    pinV: mean(r => r.pinV), warnings: [...new Set(phases.flatMap(p => p.r.warnings))],
    sol: { ...first, v: first.v.map((_, k) => phases.reduce((sum, p) => sum + p.w * (p.r.sol.v[k] ?? 0), 0)), iSrc: mean(r => r.sol.iSrc), iElem: mean(r => r.sol.iElem), iBase: mean(r => r.sol.iBase) },
  };
}
// Le calcul en alternatif fait des milliers de pas : on le garde par montage (les montages ne sont jamais modifiés sur place).
const acCache = new WeakMap<Circuit, SimResult>();
function steady(c: Circuit, pressed?: ReadonlySet<number>, io?: Io): SimResult {
  const idle = !pressed?.size && !io, known = idle ? acCache.get(c) : undefined; if (known) return known;
  // modules : une première résolution donne leur tension d'alimentation, la seconde tient compte de leurs sorties
  let supply: Record<number, number> | undefined;
  const modules = c.parts.filter(p => SENSORS[p.type]);
  if (modules.length) {
    const first = buildNetlist(c, io), s = solveDC(first, pressed);
    supply = Object.fromEntries(modules.map(p => [p.id, (s.v[first.pinNode.get(`${p.id}.${vccPin(p.type)}`)!] ?? 0) - (s.v[first.pinNode.get(`${p.id}.GND`)!] ?? 0)]));
  }
  const nl = buildNetlist(c, io, supply); const sol = nl.elements.some(e => e.wave) ? peaks(nl, pressed) : solveDC(nl, pressed);
  const out = result(c, nl, sol, sol.unstable ? [...nl.warnings, 'Le circuit oscille : pas de point de repos.'] : nl.warnings);
  if (idle && nl.elements.some(e => e.wave)) acCache.set(c, out);
  return out;
}
// Source alternative : le continu n'a pas de sens. On laisse passer 20 périodes (le temps qu'un quartz entre en résonance) puis on retient la crête (positive) de chaque grandeur sur une période.
function peaks(nl: Netlist, pressed?: ReadonlySet<number>): Solution & { unstable?: boolean } {
  const N = 200, next = stepper(nl, 1 / nl.elements.find(e => e.wave)!.f! / N);
  for (let k = 0; k < 20 * N; k++) next(pressed);
  const all = Array.from({ length: N }, () => next(pressed).sol);
  const top = (get: (s: Solution) => Record<string, number>) => Object.fromEntries(Object.keys(get(all[0])).map(k => [k, Math.max(...all.map(s => get(s)[k]))]));
  return { ...all[0], v: all[0].v.map((_, i) => Math.max(...all.map(s => s.v[i]))), iSrc: top(s => s.iSrc), iElem: top(s => s.iElem), iBase: top(s => s.iBase) };
}
export const LIVE_STEP = 0.001; // s
// Simulation animée, s'il y a un NE555, ou un bouton avec un relais (l'auto-maintien a besoin de mémoire) ou un condensateur d'au moins 100 µF : chaque appel avance de « steps » pas.
export function live(c: Circuit): ((steps: number, pressed?: ReadonlySet<number>) => SimResult) | null {
  const nl = buildNetlist(c); if (!nl.timers.length && !(nl.switches.length && (nl.relays.length || nl.elements.some(e => e.kind === 'C' && e.value >= 1e-4)))) return null; // gros condensateur : charge et décharge visibles
  const next = stepper(nl, LIVE_STEP); let q = nl.timers.map(() => false);
  return (steps, pressed) => {
    let sol!: Solution, toggles = 0;
    for (let i = 0; i < steps; i++) { const r = next(pressed); sol = r.sol; if (r.q.some((x, k) => x !== q[k])) toggles++; q = r.q; }
    return result(c, nl, sol, toggles > 5 ? [...nl.warnings, 'Oscillation trop rapide pour l\'animation : utilisez le tracé en fonction du temps.'] : nl.warnings);
  };
}
function result(c: Circuit, nl: Netlist, sol: Solution, base: string[]): SimResult {
  const warnings = [...base];
  for (const p of c.parts) if (p.type === 'led' && (sol.iElem[p.label] ?? 0) > LED_MAX) warnings.push(`${p.label} : ${(sol.iElem[p.label] * 1000).toFixed(0)} mA, la LED serait détruite (max ~30 mA). Ajoutez une résistance.`);
  for (const k of nl.relays) {
    const u = Math.abs(sol.v[k.a1] - sol.v[k.a2]);
    if (u > 0.5 && u < 0.75 * k.volts) warnings.push(`${k.label} : ${u.toFixed(1)} V sur la bobine ${k.volts} V, collage non garanti.`);
    if (u > 1.3 * k.volts) warnings.push(`${k.label} : ${u.toFixed(1)} V sur une bobine ${k.volts} V, elle va chauffer.`);
  }
  for (const p of c.parts) if (p.type === 'servo') {
    const u = (sol.v[nl.pinNode.get(`${p.id}.VCC`)!] ?? 0) - (sol.v[nl.pinNode.get(`${p.id}.GND`)!] ?? 0);
    if (u > 0.5 && (u < 4 || u > 6.5)) warnings.push(`${p.label} : ${u.toFixed(1)} V d'alimentation, un servomoteur courant demande environ 5 V.`);
  }
  for (const p of c.parts) {
    const s = SENSORS[p.type]; if (!s) continue;
    const u = (sol.v[nl.pinNode.get(`${p.id}.${vccPin(p.type)}`)!] ?? 0) - (sol.v[nl.pinNode.get(`${p.id}.GND`)!] ?? 0);
    if (u > 0.5 && (u < s.vmin - 0.3 || u > s.vmax + 0.3)) warnings.push(`${p.label} : ${u.toFixed(1)} V d'alimentation, ce module attend entre ${s.vmin} et ${s.vmax} V.`);
  }
  for (const q of nl.bjts) {
    if (sol.iBase[q.label] > BASE_MAX) warnings.push(`${q.label} : ${(sol.iBase[q.label] * 1000).toFixed(0)} mA dans la base, le transistor serait détruit. Ajoutez une résistance de base.`);
    if (sol.iElem[q.label] > q.icMax) warnings.push(`${q.label} : ${(sol.iElem[q.label] * 1000).toFixed(0)} mA au collecteur, au-delà des ${q.icMax * 1000} mA admis.`);
  }
  for (const p of c.parts) {
    const b = BOARDS[p.type]; if (!b) continue;
    for (const [key, node] of nl.pinNode) {
      if (!key.startsWith(`${p.id}.`)) continue;
      const pin = key.slice(key.indexOf('.') + 1); const label = `${p.label}.${pin}`; const i = Math.abs(sol.iElem[label] ?? 0);
      if (/^(D|GP|A)\d/.test(pin)) {
        if (i > b.iMax) warnings.push(`${label} : ${(i * 1000).toFixed(0)} mA, au-delà des ${b.iMax * 1000} mA conseillés. Ajoutez une résistance.`);
        if ((sol.v[node] ?? 0) > b.volts + 0.3) warnings.push(`${label} : ${sol.v[node].toFixed(1)} V sur une broche ${b.volts} V, la carte serait abîmée.`);
      }
    }
  }
  const pinV: Record<string, number> = {}; nl.pinNode.forEach((n, k) => { pinV[k] = sol.v[n] ?? 0; });
  return { pinV, sol, warnings };
}
