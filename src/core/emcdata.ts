// Analyse du régime périodique : le circuit tourne assez longtemps pour qu'on y lise fréquence et courants.
import type { Circuit } from './circuit';
import { analyze, type Sig, type Src } from './emc';
import { capture, type Cap } from '../sim/capture';
import type { Netlist } from '../sim/netlist';

export interface EmcData { cap: Cap | null; T: number; sigs: Record<string, Sig>; f0: number; srcs: Src[]; bat?: string }
export function emcData(circuit: Circuit, nl: Netlist, genF?: number): EmcData {
  const bat = circuit.parts.find(p => p.type === 'battery')?.label;
  try {
    for (const T of [...(genF ? [5 / genF] : []), 2e-6, 2e-5, 2e-4, 2e-3, 2e-2, 2e-1, 2, 20]) {
      const cap = capture(nl, T, 600, 300); const sigs: Record<string, Sig> = {}; for (const [l, i] of Object.entries(cap.i)) sigs[l] = analyze(cap.t, i, 1e-7);
      if (!Object.values(sigs).some(s => s.f0 * T >= 3 && s.f0 * T <= 120)) continue;
      const srcs: Src[] = []; let f0 = 0, best = 0;
      for (const p of circuit.parts) { const s = sigs[p.label], at = p.views.breadboard?.at; if (!s || !at || !s.f0) continue; srcs.push({ x: at[0], y: at[1], sig: s }); if (s.pp > best) { best = s.pp; f0 = s.f0; } }
      return { cap, T, sigs, f0, srcs, bat };
    }
  } catch { /* circuit non simulable : aucune donnée */ }
  return { cap: null, T: 0, sigs: {}, f0: 0, srcs: [], bat };
}
