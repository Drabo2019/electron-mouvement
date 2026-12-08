import type { Circuit } from '../core/circuit';
import { LIB, canonPin, parseValue } from '../core/library';

export interface Element { kind: 'R' | 'C' | 'D' | 'V'; label: string; partId: number; a: number; b: number; value: number; model?: { is: number; n: number } }
export interface Netlist { nodes: number; elements: Element[]; pinNode: Map<string, number>; warnings: string[] }

const VF: Record<string, number> = { red: 2, green: 2.1, yellow: 2.1, orange: 2, blue: 3, white: 3 };
export function diodeModel(type: string, prop: string) {
  if (type === 'led') { const vf = VF[prop.toLowerCase()] ?? 2; const n = 1.8, vt = 0.02585; return { is: 0.01 * Math.exp(-vf / (n * vt)), n }; }
  return { is: 2.5e-9, n: 1.75 };
}

export function buildNetlist(c: Circuit): Netlist {
  const parent = new Map<string, string>();
  const find = (k: string): string => { if (!parent.has(k)) parent.set(k, k); let r = k; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(k, r); return r; };
  const union = (a: string, b: string) => { parent.set(find(a), find(b)); };
  const key = (partId: number, pin: string) => { const p = c.parts.find(x => x.id === partId); return `${partId}.${p ? canonPin(p.type, pin) : pin}`; };
  const warnings: string[] = [];
  for (const p of c.parts) { const d = LIB[p.type]; if (d) for (const pin of Object.keys(d.pins)) find(`${p.id}.${pin}`); }
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) union(key(w.from.part, w.from.pin), key(w.to.part, w.to.pin));
  const grounds = c.parts.filter(p => p.type === 'ground').map(p => `${p.id}.G`);
  for (let i = 1; i < grounds.length; i++) union(grounds[0], grounds[i]);
  const groot = grounds.length ? find(grounds[0]) : null;
  if (!groot) warnings.push('Aucune masse : ajoutez une pièce Masse.');
  const ids = new Map<string, number>(); let n = 0; if (groot) ids.set(groot, 0);
  const node = (k: string) => { const r = find(k); if (!ids.has(r)) ids.set(r, ++n + (groot ? 0 : 0)); return ids.get(r)!; };
  if (!groot) { n = 0; }
  const pinNode = new Map<string, number>(); const elements: Element[] = [];
  for (const p of c.parts) {
    const d = LIB[p.type]; if (!d) continue;
    for (const pin of Object.keys(d.pins)) pinNode.set(`${p.id}.${pin}`, node(`${p.id}.${pin}`));
    if (d.kind === 'G') continue;
    if (d.kind === 'X') { if (p.type === 'dip8') warnings.push(`${p.label} : circuit intégré non simulé.`); continue; }
    const [pa, pb] = Object.keys(d.pins); const a = pinNode.get(`${p.id}.${pa}`)!, b = pinNode.get(`${p.id}.${pb}`)!;
    if (a === b) warnings.push(`${p.label} est en court-circuit (ses deux broches sont au même nœud).`);
    const used = (pin: string) => c.wires.some(w => w.view === 'schematic' && ((w.from && key(w.from.part, w.from.pin) === `${p.id}.${pin}`) || (w.to && key(w.to.part, w.to.pin) === `${p.id}.${pin}`)));
    for (const pin of Object.keys(d.pins)) if (!used(pin)) warnings.push(`${p.label}.${pin} n'est pas reliée.`);
    if (d.kind === 'D') elements.push({ kind: 'D', label: p.label, partId: p.id, a, b, value: 0, model: diodeModel(p.type, p.props[d.prop] ?? d.def) });
    else {
      const v = parseValue(p.props[d.prop], parseValue(d.def));
      if (!(v > 0)) { warnings.push(`${p.label} : valeur invalide.`); continue; }
      elements.push({ kind: d.kind as 'R' | 'C' | 'V', label: p.label, partId: p.id, a, b, value: v });
    }
  }
  return { nodes: groot ? n + 1 : n + 1, elements, pinNode, warnings };
}

// Export texte SPICE (ngspice/LTspice/KiCad le lisent).
export function toSpice(c: Circuit, nl = buildNetlist(c)): string {
  const L = [`* ${c.title} — exporté par Électron Mouvement`];
  const models = new Set<string>();
  for (const e of nl.elements) {
    if (e.kind === 'D') { const m = `M${e.label.replace(/\W/g, '')}`; models.add(`.model ${m} D(IS=${e.model!.is.toExponential(3)} N=${e.model!.n})`); L.push(`D${e.label} ${e.a} ${e.b} ${m}`); }
    else if (e.kind === 'V') L.push(`V${e.label} ${e.a} ${e.b} DC ${e.value}`);
    else L.push(`${e.kind}${e.label} ${e.a} ${e.b} ${e.value}`);
  }
  return [...L, ...models, '.op', '.end', ''].join('\n');
}
