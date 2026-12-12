import { useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Engine } from '../core/chip';
import { isReal, loadEngine } from '../core/engines';
import { boardParts, codeOf, session, type McuFrame } from '../core/mcu';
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
export type Frame = { r?: SimResult; e?: string } & Partial<Omit<McuFrame, 'r' | 'e'>>;
// Cartes programmables : le programme tourne en temps réel ; il ne redémarre que si un programme ou la liste des cartes change.
function useBoards(on: boolean, circuit: Circuit, pressed: ReadonlySet<number>): Frame | null {
  const now = useRef({ circuit, pressed }); now.current = { circuit, pressed };
  const key = on ? JSON.stringify(boardParts(circuit).map(p => [p.id, p.type, isReal(p) ? [p.props.fwId, p.props.lang === 'py' ? codeOf(p) : ''] : codeOf(p)])) : '[]';
  const [frame, setFrame] = useState<{ of: string; f: Frame } | null>(null);
  useEffect(() => {
    if (key === '[]') return;
    let id: ReturnType<typeof setInterval> | undefined, stopped = false;
    const fail = (e: unknown) => setFrame({ of: key, f: { e: (e as Error).message } });
    const start = (engines?: Map<number, Engine>) => {
      const run = session(now.current.circuit, engines, FRAME * 0.8);
      const tick = (ms: number) => { try { setFrame({ of: key, f: run.advance(ms, now.current.circuit, now.current.pressed) }); } catch (e) { fail(e); } };
      tick(0); id = setInterval(() => tick(FRAME), FRAME);
    };
    const real = boardParts(now.current.circuit).filter(isReal);
    // les émulateurs sont téléchargés à la demande ; l'interpréteur, lui, démarre tout de suite
    if (!real.length) try { start(); } catch (e) { fail(e); }
    else Promise.all(real.map(async p => [p.id, await loadEngine(p)] as const)).then(list => { if (!stopped) start(new Map(list)); }).catch(fail);
    return () => { stopped = true; clearInterval(id); };
  }, [key]);
  return key !== '[]' && frame?.of === key ? frame.f : null;
}
// Son du buzzer, tant que la simulation lui envoie un signal (hz > 0).
export function useBeep(hz: number) {
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!hz) return;
    const a = audio.current ??= new AudioContext(); void a.resume();
    const osc = a.createOscillator(), gain = a.createGain(); osc.type = 'square'; osc.frequency.value = hz; gain.gain.value = 0.03;
    osc.connect(gain).connect(a.destination); osc.start();
    return () => osc.stop();
  }, [hz]);
  useEffect(() => () => { void audio.current?.close(); }, []);
}
// Résultat de simulation : programme des cartes, animation si le circuit contient un NE555, sinon point de repos.
export function useSim(on: boolean, circuit: Circuit, pressed: ReadonlySet<number>): Frame | null {
  const mcu = useBoards(on, circuit, pressed); const boards = boardParts(circuit).length > 0;
  const held = useRef(pressed); held.current = pressed;
  const run = useMemo(() => { if (!on || boards) return null; try { const next = live(circuit); return next ? { next, first: next(1) } : {}; } catch (e) { return { e: (e as Error).message }; } }, [on, circuit]);
  const rest = useMemo(() => { if (!run || 'next' in run || 'e' in run) return null; try { return { r: simulate(circuit, pressed) }; } catch (e) { return { e: (e as Error).message }; } }, [run, pressed]);
  const [frame, setFrame] = useState<{ of: unknown; r?: SimResult; e?: string } | null>(null);
  useEffect(() => {
    if (!run || !('next' in run)) return;
    const id = setInterval(() => { try { setFrame({ of: run, r: run.next!(Math.round(FRAME / 1000 / LIVE_STEP), held.current) }); } catch (e) { setFrame({ of: run, e: (e as Error).message }); clearInterval(id); } }, FRAME);
    return () => clearInterval(id);
  }, [run]);
  if (boards) return mcu;
  if (!run) return null;
  if ('next' in run) return frame?.of === run ? frame : { r: run.first };
  return 'e' in run ? run : rest;
}
