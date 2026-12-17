// Studio IoT : les calculs derrière les « lentilles » (données, énergie, latence, coût) et la trace d'une mesure.
// Ordres de grandeur d'atelier (fiches techniques typiques), pas des mesures : l'utilisateur doit valider sur son matériel.
import { board, def, info, linksOf, node, type ALink, type ANode, type Arch } from './arch';
import { HOP_MS, PROTO } from './catalog';

export type Lens = 'data' | 'energy' | 'latency' | 'risk' | 'cost';
export const LENSES: Lens[] = ['data', 'energy', 'latency', 'risk', 'cost'];

export const rateOf = (m: ANode) => Math.max(1, Math.min(3600, +m.props.rate || 60)); // messages par heure
const sensorsOf = (a: Arch, m: ANode) => linksOf(a, m.id).filter(l => l.to === m.id).map(l => node(a, l.from)!).filter(n => n?.kind === 'sensor');
export const payload = (a: Arch, m: ANode) => Math.max(2, sensorsOf(a, m).reduce((s, n) => s + def(n).bytes, 0));
const uplinks = (a: Arch, m: ANode) => a.links.filter(l => l.from === m.id && (PROTO[l.proto].radio !== undefined) && node(a, l.to)?.kind !== 'actuator' && node(a, l.to)?.kind !== 'mcu');

export interface Budget { volts: number; activeMs: number; cycleMj: number; txMj: number; avgMa: number; capacity: number; harvest: number; days: number; battery: boolean; perHour: number; bytes: number; sleepMa: number }
export function budget(a: Arch, m: ANode, perHour = rateOf(m)): Budget {
  const b = board(m), i = info(m), volts = b?.volts ?? 3.3;
  const ss = sensorsOf(a, m), bytes = payload(a, m);
  const activeMs = (i?.wakeMs ?? 10) + Math.max(0, ...ss.map(n => def(n).sample));
  const senseMa = ss.reduce((s, n) => s + def(n).mA, 0);
  const txMj = uplinks(a, m).reduce((s, l) => s + PROTO[l.proto].setupMj + (bytes + PROTO[l.proto].overhead) * PROTO[l.proto].ujPerByte / 1000, 0);
  const cycleMj = volts * ((i?.mA ?? 20) + senseMa) * activeMs / 1000 + txMj;
  const sleepMa = ((i?.uA ?? 100) + ss.reduce((s, n) => s + (def(n).uA ?? 0), 0)) / 1000;
  const duty = Math.min(1, perHour * activeMs / 3.6e6);
  const avgMa = cycleMj * perHour / 3600 / volts + sleepMa * (1 - duty);
  const pw = linksOf(a, m.id).filter(l => l.proto === 'power').map(l => node(a, l.from === m.id ? l.to : l.from)!).find(n => n && def(n)?.capacity !== undefined);
  const battery = pw ? def(pw).capacity !== Infinity : m.props.power === 'battery';
  const capacity = pw ? def(pw).capacity! : +m.props.mah || 2000, harvest = pw ? def(pw).harvest ?? 0 : 0;
  const net = avgMa - harvest;
  const days = !battery || net <= 0 ? Infinity : capacity * 0.8 / net / 24; // 80 % utilisable : la batterie vieillit et se vide mal
  return { volts, activeMs, cycleMj, txMj, avgMa, capacity, harvest, days, battery, perHour, bytes, sleepMa };
}

// Cadence en un point du système : celle de la carte qui l'alimente en amont (la plus rapide si plusieurs).
export function rateAt(a: Arch, id: string, seen = new Set<string>()): number {
  const n = node(a, id); if (!n || seen.has(id)) return 0; seen.add(id);
  if (n.kind === 'mcu') return rateOf(n);
  return Math.max(0, ...a.links.filter(l => l.to === id && l.proto !== 'power').map(l => rateAt(a, l.from, seen)));
}
export interface LinkStat { perHour: number; bytes: number; bytesDay: number; ms: number; mj: number; eur: number }
export function linkStat(a: Arch, l: ALink): LinkStat {
  const f = node(a, l.from)!, t = node(a, l.to)!, p = PROTO[l.proto];
  const perHour = l.proto === 'power' ? 0 : rateAt(a, l.from);
  const body = f.kind === 'sensor' ? def(f).bytes : f.kind === 'mcu' && t.kind === 'actuator' ? def(t).bytes : f.kind === 'mcu' ? payload(a, f) : Math.max(2, ...a.links.filter(x => x.to === f.id).map(x => linkStat(a, x).bytes - PROTO[x.proto].overhead));
  const bytes = body + p.overhead;
  const wait = f.kind === 'sensor' ? def(f).sample : 0;
  return { perHour, bytes, bytesDay: perHour * 24 * bytes, ms: wait + p.ms, mj: f.kind === 'mcu' && p.radio ? p.setupMj + bytes * p.ujPerByte / 1000 : 0, eur: perHour * 24 * 30 * p.perMsgEur };
}
export function cost(a: Arch) {
  const bom = a.nodes.reduce((s, n) => s + (n.kind === 'mcu' ? info(n)?.eur ?? 0 : n.kind === 'cloud' ? 0 : def(n)?.eur ?? 0), 0);
  const msgs = a.nodes.filter(n => n.kind === 'mcu').reduce((s, m) => s + rateOf(m) * 24 * 30, 0);
  const hasCloud = a.nodes.some(n => n.kind === 'cloud');
  const monthly = a.nodes.filter(n => n.kind === 'cloud').reduce((s, n) => s + def(n).eur, 0) + (hasCloud ? msgs / 1e6 : 0) + a.links.reduce((s, l) => s + linkStat(a, l).eur, 0);
  return { bom, monthly, msgs };
}

// La vie d'une mesure : chaque étape avec sa durée (ms), son énergie (mJ) et le nombre d'octets qui circulent.
export interface Hop { id: string; kind: 'sample' | 'wake' | 'link' | 'node'; name: string; ms: number; mj: number; bytes: number }
export function trace(a: Arch, from: string, path: ALink[]): Hop[] {
  const src = node(a, from)!; const hops: Hop[] = [];
  if (src.kind === 'sensor') hops.push({ id: src.id, kind: 'sample', name: src.name, ms: def(src).sample, mj: 3.3 * def(src).mA * def(src).sample / 1000, bytes: def(src).bytes });
  for (const l of path) {
    const s = linkStat(a, l), t = node(a, l.to)!;
    hops.push({ id: l.id, kind: 'link', name: l.proto + (l.pin ? ' ' + l.pin : ''), ms: PROTO[l.proto].ms, mj: s.mj, bytes: s.bytes });
    const ms = t.kind === 'mcu' ? info(t)?.wakeMs ?? 10 : t.kind === 'actuator' ? def(t).sample : t.kind === 'analytics' ? def(t).sample : HOP_MS[t.kind] ?? 0;
    hops.push({ id: t.id, kind: t.kind === 'mcu' ? 'wake' : 'node', name: t.name, ms, mj: 0, bytes: s.bytes });
  }
  return hops;
}
export const total = (h: Hop[]) => ({ ms: h.reduce((s, x) => s + x.ms, 0), mj: h.reduce((s, x) => s + x.mj, 0) });
