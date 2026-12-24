// La prochaine chose à faire dans la vue ouverte, avec l'action qui la réalise.
import { SENSORS } from './sensors';
import { compare, onBreadboard } from './breadboard';
import type { Circuit, View } from './circuit';
import { LIB } from './library';
import { drc, hasFoot, ratsnest, schNet } from './pcb';

export type Act = 'battery' | 'ground' | 'sim' | 'place' | 'wire' | 'route' | 'drc' | 'gerber';
export type StepKey = 'step_add' | 'step_power' | 'step_ground' | 'step_pins' | 'step_sim' | 'step_place' | 'step_wire' | 'step_ok_bb' | 'step_route' | 'step_drc' | 'step_gerber';
export interface Step { k: StepKey; detail?: string; act?: Act }

// Broches seules sur leur réseau. Circuits, connecteurs et relais : leurs broches libres sont normales, sauf si aucune n'est reliée.
export function loosePins(c: Circuit): string[] {
  const net = schNet(c); const size = new Map<string, number>(); const parts = c.parts.filter(p => LIB[p.type]);
  const keys = (id: number, type: string) => Object.keys(LIB[type].pins).map(pin => `${id}.${pin}`);
  for (const p of parts) for (const k of keys(p.id, p.type)) size.set(net(k), (size.get(net(k)) ?? 0) + 1);
  return parts.flatMap(p => {
    const all = keys(p.id, p.type); const free = all.filter(k => size.get(net(k)) === 1);
    if (LIB[p.type].kind === 'X' || LIB[p.type].kind === 'K' || LIB[p.type].kind === 'M') return free.length === all.length ? [p.label] : [];
    return free.filter(k => !SENSORS[p.type]?.optional?.includes(k.slice(k.indexOf('.') + 1))).map(k => p.type === 'ground' ? p.label : `${p.label}.${k.slice(k.indexOf('.') + 1)}`);
  });
}

export function nextStep(c: Circuit, view: View): Step {
  if (!c.parts.length) return { k: 'step_add' };
  if (view === 'schematic') {
    const board = c.parts.some(p => LIB[p.type]?.kind === 'M'); // une carte alimente le montage et fournit la masse
    if (!board && !c.parts.some(p => p.type === 'battery')) return { k: 'step_power', act: 'battery' };
    if (!board && !c.parts.some(p => p.type === 'ground')) return { k: 'step_ground', act: 'ground' };
    const free = loosePins(c);
    return free.length ? { k: 'step_pins', detail: free.slice(0, 6).join(', ') + (free.length > 6 ? '…' : '') } : { k: 'step_sim', act: 'sim' };
  }
  if (view === 'breadboard') {
    if (c.parts.some(p => onBreadboard(p) && !p.views.breadboard)) return { k: 'step_place', act: 'place' };
    const diff = compare(c);
    if (diff.length) return { k: 'step_wire', detail: diff[0], act: 'wire' };
    const free = loosePins(c); // la plaque peut suivre fidèlement un schéma incomplet
    return free.length ? { k: 'step_pins', detail: free.slice(0, 6).join(', ') + (free.length > 6 ? '…' : '') } : { k: 'step_ok_bb', act: 'sim' };
  }
  if (c.parts.some(p => hasFoot(p) && !p.views.pcb)) return { k: 'step_place', act: 'place' };
  const rats = ratsnest(c).length; if (rats) return { k: 'step_route', detail: String(rats), act: 'route' };
  const err = drc(c); return err.length ? { k: 'step_drc', detail: err[0], act: 'drc' } : { k: 'step_gerber', act: 'gerber' };
}
