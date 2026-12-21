// Montages classiques à amplificateur opérationnel, prêts à ouvrir et à simuler (schéma seulement : la plaque et les pistes se synchronisent depuis le schéma).
// Alimentation symétrique ±12 V (deux piles en série, masse au milieu), sauf le comparateur : 12 V simple.
import { register } from './catalog';
import type { Circuit, Part, Wire } from './circuit';
import { LIB, pinPos } from './library';

export const OPAMP_IDS = ['aop-inv', 'aop-noninv', 'aop-follower', 'aop-sum', 'aop-diff', 'aop-int', 'aop-cmp'] as const;
export type OpampId = typeof OPAMP_IDS[number];
type At = [number, number, number?];
// [type, nom, valeur, position]
type P = [string, string, string, At];
const OP = { pn: 'OPAMP', pins: 'IN+|IN−|OUT|V+|V−', title: 'Op-Amp (generic)', sym: 'opamp' };
const TITLE: Record<OpampId, string> = {
  'aop-inv': 'Amplificateur inverseur (gain −R2/R1)', 'aop-noninv': 'Amplificateur non inverseur (gain 1+R2/R1)', 'aop-follower': 'Suiveur de tension (tampon)',
  'aop-sum': 'Additionneur inverseur', 'aop-diff': 'Soustracteur (amplificateur différentiel)', 'aop-int': 'Intégrateur (rampe, bouton = remise à zéro)', 'aop-cmp': 'Comparateur (seuil réglable, LED)',
};
const NOTES: Record<OpampId, string> = {
  'aop-inv': 'Vout = −(R2/R1)·Vin = −4,7 V pour 1 V. L\'entrée − est une « masse virtuelle » : elle reste à 0 V grâce à la contre-réaction.',
  'aop-noninv': 'Vout = (1 + R2/R1)·Vin = 5,7 V pour 1 V. Le gain ne peut pas descendre sous 1.',
  'aop-follower': 'Vout = Vin. Gain 1, mais impédance d\'entrée très grande et sortie capable de débiter : il isole un capteur de sa charge.',
  'aop-sum': 'Vout = −(V1·R2/R1 + V2·R2/R3). Ici 10 kΩ partout : −(1 + 2) = −3 V.',
  'aop-diff': 'Vout = V2 − V1 quand les quatre résistances sont égales : +3 V − 1 V = +2 V. Les paires de résistances doivent être appariées.',
  'aop-int': 'Vout = −(1/RC)·∫Vin dt : une entrée continue donne une rampe de −1 V par ms ici. La rampe ne se voit que dans « Tracer » (sonde sur U1.3) ; en simulation directe la sortie reste saturée. Le bouton court-circuite C et remet la sortie à 0.',
  'aop-cmp': 'Sans contre-réaction, la sortie sature : haute si le curseur dépasse la référence de 6 V, basse sinon. Tournez le potentiomètre : la LED bascule.',
};
const BASE: P[] = [['battery', 'V1', '12V', [-100, 100]], ['ground', 'GND1', '', [-100, 400]], ['ic_opamp', 'U1', '', [1400, 800]]];
const DUAL: P[] = [['battery', 'V2', '12V', [-100, 1500]], ['ground', 'GND2', '', [-100, 1200]]];
const LOAD: P[] = [['resistor', 'RL', '10k', [2100, 1000, 90]], ['ground', 'GND3', '', [2100, 1300]]];
const BASE_L: L[] = [['V1.-', 'GND1.G'], ['U1.4', 'V1.+', [1400, -100], [-100, -100]]];
const DUAL_L: L[] = [['V2.+', 'GND2.G'], ['U1.5', 'V2.-', [1400, 1700], [-100, 1700]]];
const LOAD_L: L[] = [['U1.3', 'RL.1', [2100, 800]], ['RL.2', 'GND3.G']];
type L = [string, string, ...[number, number][]];
const FEEDBACK_TOP: L[] = [['U1.3', 'R2.2', [1800, 800]], ['R2.1', 'U1.2', [1100, 300], [1100, 900]]]; // R2 verticale au-dessus de la sortie
const SPEC: Record<OpampId, { parts: P[]; links: L[] }> = {
  'aop-inv': {
    parts: [...BASE, ...DUAL, ...LOAD, ['battery', 'V3', '1V', [500, 900, 90]], ['resistor', 'R1', '10k', [1000, 900]], ['resistor', 'R2', '47k', [1800, 500, 90]], ['ground', 'GND4', '', [1000, 700]], ['ground', 'GND5', '', [300, 1000]]],
    links: [...BASE_L, ...DUAL_L, ...LOAD_L, ...FEEDBACK_TOP, ['V3.+', 'R1.1'], ['R1.2', 'U1.2'], ['U1.1', 'GND4.G'], ['V3.-', 'GND5.G']],
  },
  'aop-noninv': {
    parts: [...BASE, ...DUAL, ...LOAD, ['battery', 'V3', '1V', [800, 700, 90]], ['resistor', 'R1', '10k', [1000, 1100, 90]], ['resistor', 'R2', '47k', [1800, 500, 90]], ['ground', 'GND4', '', [1000, 1400]], ['ground', 'GND5', '', [600, 800]]],
    links: [...BASE_L, ...DUAL_L, ...LOAD_L, ...FEEDBACK_TOP, ['V3.+', 'U1.1'], ['R1.1', 'U1.2'], ['R1.2', 'GND4.G'], ['V3.-', 'GND5.G']],
  },
  'aop-follower': {
    parts: [...BASE, ...DUAL, ...LOAD, ['battery', 'V3', '3V', [800, 700, 90]], ['ground', 'GND5', '', [600, 800]]],
    links: [...BASE_L, ...DUAL_L, ...LOAD_L, ['V3.+', 'U1.1'], ['V3.-', 'GND5.G'], ['U1.3', 'U1.2', [1800, 800], [1800, 1100], [1100, 1100], [1100, 900]]],
  },
  'aop-sum': {
    parts: [...BASE, ...DUAL, ...LOAD, ['battery', 'V3', '1V', [400, 500, 90]], ['battery', 'V4', '2V', [400, 900, 90]], ['resistor', 'R1', '10k', [900, 500]], ['resistor', 'R3', '10k', [900, 900]], ['resistor', 'R2', '10k', [1800, 500, 90]],
      ['ground', 'GND4', '', [1000, 700]], ['ground', 'GND5', '', [200, 600]], ['ground', 'GND6', '', [200, 1000]]],
    links: [...BASE_L, ...DUAL_L, ...LOAD_L, ...FEEDBACK_TOP, ['V3.+', 'R1.1'], ['R1.2', 'U1.2', [1100, 500], [1100, 900]], ['V4.+', 'R3.1'], ['R3.2', 'U1.2'], ['U1.1', 'GND4.G'], ['V3.-', 'GND5.G'], ['V4.-', 'GND6.G']],
  },
  'aop-diff': {
    parts: [...BASE, ...DUAL, ...LOAD, ['battery', 'V3', '1V', [400, 900, 90]], ['battery', 'V4', '3V', [400, 500, 90]], ['resistor', 'R1', '10k', [900, 900]], ['resistor', 'R3', '10k', [900, 500]], ['resistor', 'R4', '10k', [1100, 300, 90]],
      ['resistor', 'R2', '10k', [1800, 1100, 90]], ['ground', 'GND4', '', [1000, 100]], ['ground', 'GND5', '', [200, 1000]], ['ground', 'GND6', '', [200, 600]]],
    links: [...BASE_L, ...DUAL_L, ...LOAD_L, ['V3.+', 'R1.1'], ['R1.2', 'U1.2'], ['V4.+', 'R3.1'], ['R3.2', 'U1.1', [1100, 500], [1100, 700]], ['R4.2', 'U1.1', [1100, 700]], ['R4.1', 'GND4.G'],
      ['U1.3', 'R2.1', [1800, 800]], ['R2.2', 'U1.2', [1800, 1300], [1100, 1300], [1100, 900]], ['V3.-', 'GND5.G'], ['V4.-', 'GND6.G']],
  },
  'aop-int': {
    parts: [...BASE, ...DUAL, ['resistor', 'RL', '10k', [2300, 1000, 90]], ['ground', 'GND3', '', [2300, 1300]], ['battery', 'V3', '1V', [500, 900, 90]], ['resistor', 'R1', '10k', [1000, 900]], ['capacitor', 'C1', '100n', [1800, 500, 90]], ['button', 'SW1', '', [2000, 500, 90]],
      ['ground', 'GND4', '', [1000, 700]], ['ground', 'GND5', '', [300, 1000]]],
    links: [...BASE_L, ...DUAL_L, ['U1.3', 'RL.1', [2300, 800]], ['RL.2', 'GND3.G'], ['U1.3', 'C1.2', [1800, 800]], ['C1.1', 'U1.2', [1100, 300], [1100, 900]], ['SW1.1', 'C1.1', [2000, 300]], ['SW1.2', 'C1.2', [2000, 700]],
      ['V3.+', 'R1.1'], ['R1.2', 'U1.2'], ['U1.1', 'GND4.G'], ['V3.-', 'GND5.G']],
  },
  'aop-cmp': {
    parts: [...BASE, ['potentiometer', 'P1', '10k', [500, 700, 90]], ['battery', 'V3', '6V', [900, 900, 90]], ['resistor', 'R1', '1k', [1900, 800]], ['led', 'LED1', 'Green', [2100, 1000, 90]],
      ['ground', 'GND3', '', [2100, 1300]], ['ground', 'GND4', '', [500, 1000]], ['ground', 'GND5', '', [700, 1000]], ['ground', 'GND6', '', [1400, 1100]]],
    links: [['V1.-', 'GND1.G'], ['U1.4', 'V1.+', [1400, -100], [-100, -100]], ['U1.5', 'GND6.G'], ['P1.1', 'V1.+', [500, -100], [-100, -100]], ['P1.3', 'GND4.G'], ['P1.2', 'U1.1'], ['V3.+', 'U1.2'], ['V3.-', 'GND5.G'],
      ['U1.3', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'GND3.G']],
  },
};
export function sampleOpamp(id: OpampId): Circuit {
  const { parts: ps, links } = SPEC[id]; register(OP.pn, OP.pins.split('|'), OP.title, OP.sym);
  const parts: Part[] = ps.map(([type, label, value, [x, y, rot = 0]], i) => ({
    id: i + 1, type, label, views: { schematic: { at: [x, y], rot } },
    props: type === 'ic_opamp' ? { ...OP } : value ? { [LIB[type].prop]: value, ...(type === 'potentiometer' ? { pos: '30' } : {}) } : {},
  }));
  const wires: Wire[] = links.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    return { id: 100 + i, view: 'schematic', points: [pinPos(parts[from.part - 1], from.pin)!, ...bends, pinPos(parts[to.part - 1], to.pin)!], from, to };
  });
  return { format: 'electronmouvement', version: 1, title: TITLE[id], notes: NOTES[id], parts, wires, nextId: parts.length + 1 };
}
