// Portes logiques du catalogue (74HC00/02/04/08/32/86, CD4001/4011/4069/4070/4071/4081) : niveau haut au-dessus de la moitié de
// l'alimentation, sortie reliée à VCC ou à la masse. Non modélisés : temps de propagation, seuils à hystérésis (74HC14, CD4093, CD40106).
import type { Part } from '../core/circuit';
export type Logic = 'and' | 'or' | 'nand' | 'nor' | 'xor' | 'not';
export interface GateDef { vcc: string; gnd: string; units: { op: Logic; in: string[]; out: string }[] }
const OPS: Record<string, Logic> = { '74hc00': 'nand', '74hc02': 'nor', '74hc04': 'not', '74hc08': 'and', '74hc32': 'or', '74hc86': 'xor', cd4001: 'nor', cd4011: 'nand', cd4069: 'not', cd4070: 'xor', cd4071: 'or', cd4081: 'and' };
export function gateOf(p: Part): GateDef | null {
  const pn = (p.props.pn ?? '').toLowerCase(), op = OPS[pn]; if (!op || !p.type.startsWith('ic_')) return null;
  const names = (p.props.pins ?? '').split('|'); const at = (n: string) => String(names.indexOf(n) + 1);
  const cd = pn.startsWith('cd'); // CD4000 : entrées et sorties désignées par des lettres
  const table: [string[], string][] = !cd ? Array.from({ length: op === 'not' ? 6 : 4 }, (_, i) => [op === 'not' ? [`${i + 1}A`] : [`${i + 1}A`, `${i + 1}B`], `${i + 1}Y`])
    : op === 'not' ? ['AG', 'BH', 'CI', 'DJ', 'EK', 'FL'].map(s => [[s[0]], s[1]]) : ['ABJ', 'CDK', 'EFL', 'GHM'].map(s => [[s[0], s[1]], s[2]]);
  return { vcc: at(cd ? 'VDD' : 'VCC'), gnd: at(cd ? 'VSS' : 'GND'), units: table.map(([i, o]) => ({ op, in: i.map(at), out: at(o) })) };
}
export function logic(op: Logic, x: boolean[]): boolean {
  const all = x.every(Boolean), any = x.some(Boolean);
  return op === 'and' ? all : op === 'nand' ? !all : op === 'or' ? any : op === 'nor' ? !any : op === 'not' ? !x[0] : x.filter(Boolean).length % 2 === 1;
}
