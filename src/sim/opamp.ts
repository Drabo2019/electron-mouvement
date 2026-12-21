// Amplificateurs opérationnels et comparateurs du catalogue : reconnus par les noms de leurs broches (1IN+, 1IN−, 1OUT, V+, V−…).
// Modèle : gain 100 000, sortie limitée à l'alimentation moins une marge (« hi » au-dessus de V−, « lo » en dessous de V+), comparateur à sortie ouverte pour les LM393 et semblables.
import type { Part } from '../core/circuit';
export interface OpUnit { p: string; n: string; o: string; tag: string }
export interface OpDef { units: OpUnit[]; vp: string; vn: string; hi: number; lo: number; oc: boolean; ideal: boolean }
export const GAIN = 1e5;
const norm = (s: string) => s.toUpperCase().replace(/[−–]/g, '-').replace(/\s+/g, '');
const SINGLE = /^(lm358|lm2904|lm324|lm2902|lm158|lm258|lm2901)/i, RR = /^(mcp600|opa34|opa2340|lmv3|ad8605)/i, COMP = /^(lm393|lm339|lm311|lm2903|lm193|lm2901)/i;
export function opampOf(p: Part): OpDef | null {
  const raw = p.props.pins; if (!raw || !p.type.startsWith('ic_')) return null;
  if (!/op[- ]?amp|compar|ampli(ficateur)? op|aop/i.test(`${p.props.title ?? ''} ${p.props.pn ?? ''}`)) return null;
  const names = raw.split('|').map(norm); const at = (re: RegExp) => { const i = names.findIndex(n => re.test(n)); return i < 0 ? '' : String(i + 1); };
  const units: OpUnit[] = [];
  names.forEach((nm, i) => { const m = /^(\d?)IN\+$/.exec(nm); if (!m) return; const n = at(new RegExp(`^${m[1]}IN-$`)), o = at(new RegExp(`^${m[1]}OUT$`)); if (n && o) units.push({ p: String(i + 1), n, o, tag: m[1] }); });
  const vp = at(/^(V\+|VCC|VDD|VS\+|V\+\/VCC)$/), vn = at(/^(V-|GND|VSS|VEE|VS-)$/);
  if (!units.length || !vp || !vn) return null;
  const pn = p.props.pn ?? '', oc = COMP.test(pn) || /compar/i.test(p.props.title ?? '');
  const ideal = /ideal|idéal/i.test(pn) || /ideal|idéal/i.test(p.props.title ?? '');
  const [hi, lo] = ideal ? [0.01, 0.01] : RR.test(pn) ? [0.05, 0.05] : SINGLE.test(pn) ? [1.5, 0.05] : oc ? [0, 0.1] : [1.5, 1.5];
  return { units, vp, vn, hi, lo, oc, ideal };
}
