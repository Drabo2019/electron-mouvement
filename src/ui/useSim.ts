import { useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { LIVE_STEP, live, simulate, type SimResult } from '../sim';

const FRAME = 50; // ms entre deux images, en temps réel
// Boutons poussoirs enfoncés : maintenus tant que le doigt ou la souris reste appuyé.
export function usePress(): [ReadonlySet<number>, (id: number) => void] {
  const [pressed, set] = useState<ReadonlySet<number>>(new Set());
  const press = (id: number) => {
    set(new Set([id]));
    const up = () => { set(new Set()); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  return [pressed, press];
}
// Résultat de simulation : point de repos, ou animation si le circuit contient un NE555.
export function useSim(on: boolean, circuit: Circuit, pressed: ReadonlySet<number>): { r?: SimResult; e?: string } | null {
  const held = useRef(pressed); held.current = pressed;
  const run = useMemo(() => { if (!on) return null; try { const next = live(circuit); return next ? { next, first: next(1) } : {}; } catch (e) { return { e: (e as Error).message }; } }, [on, circuit]);
  const rest = useMemo(() => { if (!run || 'next' in run || 'e' in run) return null; try { return { r: simulate(circuit, pressed) }; } catch (e) { return { e: (e as Error).message }; } }, [run, pressed]);
  const [frame, setFrame] = useState<{ of: unknown; r?: SimResult; e?: string } | null>(null);
  useEffect(() => {
    if (!run || !('next' in run)) return;
    const id = setInterval(() => { try { setFrame({ of: run, r: run.next!(Math.round(FRAME / 1000 / LIVE_STEP), held.current) }); } catch (e) { setFrame({ of: run, e: (e as Error).message }); clearInterval(id); } }, FRAME);
    return () => clearInterval(id);
  }, [run]);
  if (!run) return null;
  if ('next' in run) return frame?.of === run ? frame : { r: run.first };
  return 'e' in run ? run : rest;
}
