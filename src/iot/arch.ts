// Studio IoT : le modèle d'architecture (carte, capteurs, actionneurs, circuits, passerelles, nuage, analyse) et ses liaisons.
// Il est gardé dans le circuit (champ « arch » du .dez) : un seul fichier porte le schéma électrique ET le système.
import { BOARDS, isGnd, SUPPLY } from '../core/boards';
import type { Circuit } from '../core/circuit';
import { LANE, MCU, PARTS, PROTO, UPLINK, WIRED, type Kind, type Proto, type Radio } from './catalog';

export interface ANode { id: string; kind: Kind; type: string; name: string; props: Record<string, string> }
export interface ALink { id: string; from: string; to: string; proto: Proto; pin?: string; tls?: boolean }
export interface Arch { nodes: ANode[]; links: ALink[]; n: number; site: string }

export const empty = (): Arch => ({ nodes: [], links: [], n: 1, site: 'site' });
export const archOf = (c: Circuit): Arch => {
  const a = c.arch as Partial<Arch> | undefined;
  return a && Array.isArray(a.nodes) && Array.isArray(a.links) ? { ...empty(), ...a } as Arch : empty();
};
export const withArch = (c: Circuit, a: Arch): Circuit => ({ ...c, arch: a });
export const node = (a: Arch, id: string) => a.nodes.find(n => n.id === id);
export const linksOf = (a: Arch, id: string) => a.links.filter(l => l.from === id || l.to === id);
export const other = (l: ALink, id: string) => l.from === id ? l.to : l.from;
export const mcus = (a: Arch) => a.nodes.filter(n => n.kind === 'mcu');
export const def = (n: ANode) => PARTS[n.type];
export const info = (n: ANode) => MCU[n.type];
export const board = (n: ANode) => BOARDS[n.type];

// Cartes : ESP1, ESP2… ; autres composants : leur modèle (BME280, puis BME280_2).
const uniq = (a: Arch, base: string, numbered: boolean) => { const names = new Set(a.nodes.map(n => n.name)); if (!numbered) { if (!names.has(base)) return base; let k = 2; while (names.has(`${base}_${k}`)) k++; return `${base}_${k}`; } let k = 1; while (names.has(base + k)) k++; return base + k; };
export function addNode(a: Arch, kind: Kind, type: string, props: Record<string, string> = {}): Arch {
  const name = kind === 'mcu' ? uniq(a, BOARDS[type]?.prefix ?? 'MCU', true) : uniq(a, type.toUpperCase(), false);
  return { ...a, n: a.n + 1, nodes: [...a.nodes, { id: 'n' + a.n, kind, type, name, props }] };
}
export const removeNode = (a: Arch, id: string): Arch => ({ ...a, nodes: a.nodes.filter(n => n.id !== id), links: a.links.filter(l => l.from !== id && l.to !== id) });
export const setProps = (a: Arch, id: string, props: Record<string, string>): Arch => ({ ...a, nodes: a.nodes.map(n => n.id === id ? { ...n, props: { ...n.props, ...props } } : n) });
export const rename = (a: Arch, id: string, name: string): Arch => ({ ...a, nodes: a.nodes.map(n => n.id === id ? { ...n, name: name.trim() || n.name } : n) });
export const removeLink = (a: Arch, id: string): Arch => ({ ...a, links: a.links.filter(l => l.id !== id) });

// Sens de circulation autorisé entre deux familles : la mesure monte du terrain vers l'analyse, la commande redescend.
const FLOW: Partial<Record<Kind, Kind[]>> = {
  sensor: ['mcu'], circuit: ['mcu'], mcu: ['actuator', 'gateway', 'cloud', 'analytics', 'mcu'],
  gateway: ['cloud', 'analytics'], cloud: ['cloud', 'analytics', 'mcu'], analytics: ['analytics', 'mcu'],
};
export const flows = (x: ANode, y: ANode) => !!FLOW[x.kind]?.includes(y.kind);
export function direct(a: Arch, p: string, q: string): [ANode, ANode] | null {
  const x = node(a, p), y = node(a, q); if (!x || !y || x.id === y.id) return null;
  return flows(x, y) ? [x, y] : flows(y, x) ? [y, x] : null;
}

// Radios disponibles sur une carte : celles de la puce, plus celles que lui donnent les modules reliés (LoRa, Ethernet, cellulaire).
export function radios(a: Arch, mcuId: string): Radio[] {
  const m = node(a, mcuId); if (!m || !info(m)) return [];
  const r = new Set<Radio>(info(m).radios);
  for (const l of linksOf(a, mcuId)) { const o = node(a, other(l, mcuId)); (o && o.kind === 'circuit' ? def(o).provides ?? [] : []).forEach(x => r.add(x)); }
  return [...r];
}
// Protocoles possibles pour relier deux composants, du plus naturel au moins naturel.
export function protos(a: Arch, p: string, q: string): Proto[] {
  const d = direct(a, p, q); if (!d) return [];
  const [x, y] = d;
  if (x.kind === 'mcu' && y.kind === 'mcu') return ['uart', 'i2c', 'spi', 'ble', 'wifi'];
  if (y.kind === 'mcu') { // vers la carte : le capteur parle ses bus, l'analyse ou le nuage envoient des commandes
    if (x.kind === 'sensor' || x.kind === 'circuit') return def(x).buses.filter(b => WIRED.includes(b));
    return ['mqtt', 'http'];
  }
  if (x.kind === 'mcu') {
    if (y.kind === 'actuator') return def(y).buses.filter(b => WIRED.includes(b));
    const up = UPLINK.filter(u => def(y).buses.includes(u));
    const rad = new Set(radios(a, x.id));
    return [...up.filter(u => !PROTO[u].radio || rad.has(PROTO[u].radio!)), ...up.filter(u => PROTO[u].radio && !rad.has(PROTO[u].radio!))];
  }
  return UPLINK.filter(u => def(y).buses.includes(u) && (def(x).buses.includes(u) || x.kind === 'gateway' || x.kind === 'cloud')); // la passerelle ou le nuage relaie ce que le suivant comprend
}

// Broches de la carte utilisables comme entrées-sorties (hors alimentations, hors broches réservées aux bus).
export const gpioPins = (m: ANode): string[] => { const b = board(m); return b ? [...b.left, ...b.right].filter(p => !isGnd(p) && !(p in SUPPLY) && p !== 'MCLR') : []; };
const busPins = (m: ANode) => { const i = info(m); return i ? [...i.i2c, ...i.spi.split('/'), ...i.uart.split('/')] : []; };
export const pinsFor = (m: ANode, proto: Proto): string[] => {
  const b = board(m), i = info(m); if (!b) return [];
  const all = gpioPins(m).filter(p => !busPins(m).includes(p));
  const adc = b.adc.pins.map(b.label);
  if (proto === 'adc') return all.filter(p => adc.includes(p));
  if (proto === 'pwm') return b.pwm ? all.filter(p => b.pwm!.map(b.label).includes(p)) : all;
  return [...all.filter(p => !i.strap?.includes(p)), ...all.filter(p => i.strap?.includes(p))]; // les broches de démarrage en dernier
};
const PINNED: Proto[] = ['gpio', 'adc', 'pwm', 'onewire'];
export const usesPin = (p: Proto) => PINNED.includes(p);
export const mcuEnd = (a: Arch, l: ALink) => [node(a, l.from), node(a, l.to)].find(n => n?.kind === 'mcu');
export function freePin(a: Arch, mcuId: string, proto: Proto): string | undefined {
  const m = node(a, mcuId); if (!m) return;
  const taken = new Set(a.links.filter(l => (l.from === mcuId || l.to === mcuId) && l.pin).map(l => l.pin));
  const adc2 = info(m)?.adc2 ?? [], wifi = info(m)?.radios.includes('wifi');
  return pinsFor(m, proto).filter(p => !taken.has(p)).sort((x, y) => +(wifi && adc2.includes(x) && proto === 'adc') - +(wifi && adc2.includes(y) && proto === 'adc'))[0]; // ADC2 est coupé quand le Wi-Fi est actif : on l'évite
}
// Relie deux composants. Choisit le sens, le protocole le plus naturel et une broche libre. Renvoie une erreur lisible si c'est impossible.
export function link(a: Arch, p: string, q: string, proto?: Proto): { arch: Arch; error?: string } {
  const d = direct(a, p, q); if (!d) return { arch: a, error: 'flow' };
  const ok = protos(a, p, q); const use = proto ?? ok[0]; if (!use) return { arch: a, error: 'proto' };
  if (a.links.some(l => l.from === d[0].id && l.to === d[1].id && l.proto === use)) return { arch: a, error: 'dup' };
  const m = d[0].kind === 'mcu' ? d[0] : d[1].kind === 'mcu' ? d[1] : undefined; const peer = m && (m === d[0] ? d[1] : d[0]);
  const wants = !!m && !!peer && usesPin(use) && (peer.kind === 'sensor' || peer.kind === 'actuator');
  const pin = wants ? freePin(a, m!.id, use) : undefined;
  if (wants && !pin) return { arch: a, error: 'pins' };
  return { arch: { ...a, n: a.n + 1, links: [...a.links, { id: 'l' + a.n, from: d[0].id, to: d[1].id, proto: use, ...(pin ? { pin } : {}) }] } };
}
export const setLink = (a: Arch, id: string, change: Partial<Pick<ALink, 'proto' | 'pin' | 'tls'>>): Arch => ({ ...a, links: a.links.map(l => l.id === id ? { ...l, ...change } : l) });

// Tout ce qui est vivant à l'extrémité d'une mesure : les chemins du composant jusqu'aux feuilles (nuage, analyse, actionneur).
export function paths(a: Arch, from: string): ALink[][] {
  const out: ALink[][] = [];
  const walk = (id: string, seen: Set<string>, acc: ALink[]) => {
    const next = a.links.filter(l => l.from === id && !seen.has(l.to) && l.proto !== 'power' && !(node(a, l.from)?.kind === 'circuit'));
    if (!next.length) { if (acc.length) out.push(acc); return; }
    for (const l of next) walk(l.to, new Set([...seen, l.to]), [...acc, l]);
  };
  walk(from, new Set([from]), []);
  return out;
}

// Reprend le schéma électrique : cartes, composants reconnus et fils qui les relient (en traversant les résistances).
const FROM_PART: Record<string, [string, Proto]> = { led: ['led', 'gpio'], servo: ['servo', 'pwm'], buzzer: ['buzzer', 'pwm'], relay: ['relay', 'gpio'], potentiometer: ['pot', 'adc'], button: ['button', 'gpio'], motor: ['motor', 'pwm'] };
export function fromCircuit(c: Circuit, keep: Arch = empty()): Arch {
  let a = keep;
  const ids = new Map<number, string>(); // pièce du circuit → nœud
  for (const p of c.parts.filter(x => BOARDS[x.type])) { const had = a.nodes.find(n => n.kind === 'mcu' && n.props.part === String(p.id)); if (had) { ids.set(p.id, had.id); continue; } a = addNode(a, 'mcu', p.type, { part: String(p.id) }); ids.set(p.id, a.nodes[a.nodes.length - 1].id); a = rename(a, a.nodes[a.nodes.length - 1].id, p.label); }
  const adj = new Map<string, string[]>(); const add = (x: string, y: string) => { adj.set(x, [...(adj.get(x) ?? []), y]); adj.set(y, [...(adj.get(y) ?? []), x]); };
  for (const w of c.wires) if (w.from && w.to) add(`${w.from.part}.${w.from.pin}`, `${w.to.part}.${w.to.pin}`);
  for (const p of c.parts) if (p.type === 'resistor') add(`${p.id}.1`, `${p.id}.2`); // une résistance en série ne coupe pas le lien
  const byId = new Map(c.parts.map(p => [p.id, p]));
  for (const p of c.parts.filter(x => BOARDS[x.type])) {
    const b = BOARDS[p.type];
    for (const pin of [...b.left, ...b.right].filter(x => !isGnd(x) && !(x in SUPPLY))) {
      const seen = new Set([`${p.id}.${pin}`]); const q = [`${p.id}.${pin}`];
      while (q.length) {
        const cur = q.shift()!;
        for (const nx of adj.get(cur) ?? []) {
          if (seen.has(nx)) continue; seen.add(nx);
          const [pid] = nx.split('.'); const part = byId.get(+pid);
          if (!part || part.id === p.id) continue;
          const m = FROM_PART[part.type];
          if (m) {
            let target = a.nodes.find(n => n.props.part === String(part.id));
            if (!target) { const [type] = m; a = addNode(a, PARTS[type].kind, type, { part: String(part.id) }); target = a.nodes[a.nodes.length - 1]; a = rename(a, target.id, part.label); }
            const mine = ids.get(p.id)!; const [x, y] = m[0] === 'pot' || m[0] === 'button' ? [target.id, mine] : [mine, target.id];
            if (!a.links.some(l => l.from === x && l.to === y && l.pin === pin)) a = { ...a, n: a.n + 1, links: [...a.links, { id: 'l' + a.n, from: x, to: y, proto: m[1], pin }] };
          } else if (part.type === 'resistor' || part.type === 'capacitor') q.push(nx);
        }
      }
    }
  }
  return a;
}

// Colonnes du schéma : chaque famille a sa colonne, les nœuds s'empilent dans l'ordre d'ajout.
export const NW = 168, NH = 52, GX = 64, GY = 18, PAD = 20;
export function layout(a: Arch): { pos: Record<string, [number, number]>; w: number; h: number; lanes: number[] } {
  const col: Record<number, number> = {}, pos: Record<string, [number, number]> = {}; const used = new Set<number>();
  for (const n of a.nodes) { const k = LANE[n.kind]; const row = col[k] = (col[k] ?? -1) + 1; used.add(k); pos[n.id] = [k, row]; }
  const lanes = [...used].sort((x, y) => x - y); const idx = new Map(lanes.map((k, i) => [k, i]));
  const rows = Math.max(1, ...Object.values(col).map(v => v + 1));
  for (const id of Object.keys(pos)) pos[id] = [PAD + idx.get(pos[id][0])! * (NW + GX), PAD + 28 + pos[id][1] * (NH + GY)];
  return { pos, w: PAD * 2 + lanes.length * NW + Math.max(0, lanes.length - 1) * GX, h: PAD * 2 + 28 + rows * (NH + GY), lanes };
}
