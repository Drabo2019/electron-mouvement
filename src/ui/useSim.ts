import { useEffect, useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { LIVE_STEP, live, simulate, type SimResult } from '../sim';

const FRAME = 50; // ms entre deux images, en temps réel
// Résultat de simulation : point de repos, ou animation si le circuit contient un NE555.
export function useSim(on: boolean, circuit: Circuit): { r?: SimResult; e?: string } | null {
  const run = useMemo(() => { if (!on) return null; try { const next = live(circuit); return next ? { next, first: next(1) } : { r: simulate(circuit) }; } catch (e) { return { e: (e as Error).message }; } }, [on, circuit]);
  const [frame, setFrame] = useState<{ of: unknown; r?: SimResult; e?: string } | null>(null);
  useEffect(() => {
    if (!run || !('next' in run)) return;
    const id = setInterval(() => { try { setFrame({ of: run, r: run.next!(Math.round(FRAME / 1000 / LIVE_STEP)) }); } catch (e) { setFrame({ of: run, e: (e as Error).message }); clearInterval(id); } }, FRAME);
    return () => clearInterval(id);
  }, [run]);
  if (!run) return null;
  if (!('next' in run)) return run;
  return frame?.of === run ? frame : { r: run.first };
}
