// Exemple prêt à ouvrir : clignotant à NE555 (période 0,72 s), avec découplage au plus près du circuit.
// Chargé à la demande : les fils de la plaque et les pistes sont calculés à l'ouverture.
import { autoWire } from './breadboard';
import type { Circuit, Part, Wire } from './circuit';
import { LIB, pinPos } from './library';
import { autoRoute } from './pcb';

type At = [number, number, number?];
const view = ([x, y, rot = 0]: At) => ({ at: [x, y] as [number, number], rot });
// [type, nom, valeur, schéma, plaque d'essai, circuit imprimé]
const PARTS: [string, string, string, At, At, At?][] = [
  ['battery', 'V1', '9V', [-200, 500], [300, 400], [300, 800, 90]],
  ['dip8', 'U1', 'NE555', [900, 500], [1200, 800], [1100, 800]],
  ['resistor', 'Ra', '10k', [1500, 200, 90], [1000, 600], [1100, 200]],
  ['resistor', 'Rb', '47k', [1500, 700, 90], [1100, 300], [1700, 600, 90]],
  ['capacitor', 'C1', '10u', [1300, 1100, 90], [2200, 1100], [1700, 1100]],
  ['capacitor', 'C2', '100n', [200, 500, 90], [900, 400, 180], [850, 450, 180]],
  ['capacitor', 'C3', '10n', [1100, 1100, 90], [1600, 400], [1350, 450]],
  ['resistor', 'R1', '470', [600, 1100, 90], [1500, 1100], [1100, 1250]],
  ['led', 'LED1', 'Red', [600, 1500, 90], [1900, 1300], [1600, 1400]],
  ['ground', 'GND1', '', [900, 1800], [2800, 100]],
];
// C2 découple l'alimentation (broche 8), C3 la broche de contrôle (5).
// Liaisons du schéma, avec les coudes du tracé : rail + en haut (y = 0), masse en bas (y = 1800).
const LINKS: [string, string, ...[number, number][]][] = [
  ['V1.+', 'Ra.1', [-200, 0]], ['C2.1', 'Ra.1', [200, 0]], ['U1.8', 'Ra.1', [1200, 400], [1200, 0]], ['U1.4', 'Ra.1', [500, 700], [500, 0]],
  ['U1.7', 'Rb.1'], ['Ra.2', 'Rb.1'], ['U1.6', 'C1.1', [1300, 600]], ['Rb.2', 'C1.1'], ['U1.2', 'U1.6', [600, 500], [600, 200], [1300, 200], [1300, 600]],
  ['U1.5', 'C3.1'], ['U1.3', 'R1.1', [600, 600]], ['R1.2', 'LED1.A'],
  ['V1.-', 'GND1.G', [-200, 1800]], ['C2.2', 'GND1.G', [200, 1800]], ['U1.1', 'GND1.G', [400, 400], [400, 1800]], ['LED1.K', 'GND1.G', [600, 1800]], ['C3.2', 'GND1.G', [1100, 1800]], ['C1.2', 'GND1.G', [1300, 1800]],
];

export function sample555(): Circuit {
  const parts: Part[] = PARTS.map(([type, label, value, sch, bb, pcb], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: view(sch), breadboard: view(bb), ...(pcb ? { pcb: view(pcb) } : {}) } }));
  const wires: Wire[] = LINKS.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    return { id: 100 + i, view: 'schematic', points: [pinPos(parts[from.part - 1], from.pin)!, ...bends, pinPos(parts[to.part - 1], to.pin)!], from, to };
  });
  const c: Circuit = { format: 'electronmouvement', version: 1, title: 'Clignotant NE555', notes: 'Pile 9 V, NE555 en astable : la LED clignote toutes les 0,72 s. C2 (100 nF) se place contre les broches d\'alimentation.', nextId: 200, board: { w: 2100, h: 1600, plane: 'B' }, parts, wires };
  return autoRoute(autoWire(c).circuit).circuit;
}
