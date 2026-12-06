import type { Circuit } from '../core/circuit';
import { buildNetlist } from './netlist';
import { solveDC, type Solution } from './solver';
export interface SimResult { pinV: Record<string, number>; sol: Solution; warnings: string[] }
const LED_MAX = 0.03;
export function simulate(c: Circuit): SimResult {
  const nl = buildNetlist(c); const sol = solveDC(nl); const warnings = [...nl.warnings];
  for (const p of c.parts) if (p.type === 'led' && (sol.iElem[p.label] ?? 0) > LED_MAX) warnings.push(`${p.label} : ${(sol.iElem[p.label] * 1000).toFixed(0)} mA, la LED serait détruite (max ~30 mA). Ajoutez une résistance.`);
  const pinV: Record<string, number> = {}; nl.pinNode.forEach((n, k) => { pinV[k] = sol.v[n] ?? 0; });
  return { pinV, sol, warnings };
}
