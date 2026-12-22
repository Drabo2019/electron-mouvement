// Régulateurs linéaires fixes du catalogue : sortie à « volts » tant que l'entrée dépasse volts + drop, sinon entrée − drop (jamais sous la masse).
// LM2596 (découpage, abaisseur) : modèle moyen. Il règle sa sortie pour que FB soit à 1,23 V, et ne prend à l'entrée que la puissance
// de sortie divisée par le rendement. Le hachage à 150 kHz et l'ondulation ne sont pas calculés (bobine = fil, diode bloquée).
// Non modélisés : limitation de courant, protection thermique, LM317 et régulateurs négatifs.
import type { Part } from '../core/circuit';
export interface RegDef { in: string; gnd: string; out: string; volts: number; drop: number; fb?: string; eff?: number /* rendement d'un convertisseur à découpage */ }
const FIXED: Record<string, [number, number]> = { 'l7805': [5, 2], 'ams1117-3.3': [3.3, 1.1], 'lm2940': [5, 0.5] };
export function regOf(p: Part): RegDef | null {
  if (!p.type.startsWith('ic_')) return null;
  const names = (p.props.pins ?? '').split('|'); const at = (n: string) => String(names.indexOf(n) + 1);
  if (/^lm2596$/i.test(p.props.pn ?? '')) return { in: at('VIN'), gnd: at('GND'), out: at('OUT'), fb: at('FB'), volts: 1.23, drop: 1.2, eff: 0.8 };
  const r = FIXED[(p.props.pn ?? '').toLowerCase()]; if (!r) return null;
  return { in: at('IN'), gnd: at('GND'), out: at('OUT'), volts: r[0], drop: r[1] };
}
