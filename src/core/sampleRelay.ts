// Exemple prêt à ouvrir : un bouton commande un relais 9 V à travers un transistor, avec diode de roue libre contre la bobine.
// Chargé à la demande : la plaque et les pistes sont calculées à l'ouverture.
import { autoPlace, autoWire } from './breadboard';
import type { Circuit, Part, Wire } from './circuit';
import { LIB, pinPos } from './library';
import { autoRoute } from './pcb';

type At = [number, number, number?];
const view = ([x, y, rot = 0]: At) => ({ at: [x, y] as [number, number], rot });
// [type, nom, valeur, schéma, circuit imprimé]
const PARTS: [string, string, string, At, At?][] = [
  ['battery', 'V1', '9V', [0, 900], [300, 400, 90]],
  ['capacitor', 'C1', '100n', [400, 900, 90], [650, 250]],
  ['button', 'SW1', '', [900, 900], [350, 1500]],
  ['resistor', 'R1', '2k2', [1500, 900], [900, 1450]],
  ['resistor', 'R2', '100k', [1800, 1300, 90], [1400, 1750]],
  ['npn', 'Q1', 'BC547', [2100, 900], [1400, 1450]],
  ['relay', 'K1', '9V', [2000, 300], [1100, 800]],
  ['diode', 'D1', '1N4007', [1500, 300, 270], [650, 800, 90]],
  ['resistor', 'R3', '1k', [2600, 700, 90], [1800, 1100, 90]],
  ['led', 'LED1', 'Green', [2600, 1300, 90], [1800, 600]],
  ['ground', 'GND1', '', [1200, 1800]],
];
// Liaisons du schéma, avec les coudes du tracé : rail + en haut (y = 0), masse en bas (y = 1800).
const LINKS: [string, string, ...[number, number][]][] = [
  ['C1.1', 'V1.+', [400, 0], [0, 0]], ['SW1.1', 'V1.+', [700, 0], [0, 0]], ['K1.A1', 'V1.+', [1800, 0], [0, 0]], ['K1.COM', 'V1.+', [2400, 400], [2400, 0], [0, 0]],
  ['SW1.2', 'R1.1'], ['R1.2', 'Q1.B'], ['R2.1', 'Q1.B', [1800, 900]],
  ['Q1.C', 'K1.A2', [2200, 550], [1800, 550]], ['D1.A', 'K1.A2', [1500, 500], [1800, 500]], ['D1.K', 'K1.A1', [1800, 100]],
  ['K1.NO', 'R3.1', [2600, 300]], ['R3.2', 'LED1.A'],
  ['V1.-', 'GND1.G', [0, 1800]], ['C1.2', 'GND1.G', [400, 1800]], ['R2.2', 'GND1.G', [1800, 1800]], ['Q1.E', 'GND1.G', [2200, 1800]], ['LED1.K', 'GND1.G', [2600, 1800]],
];

export function sampleRelay(): Circuit {
  const parts: Part[] = PARTS.map(([type, label, value, sch, pcb], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: view(sch), ...(pcb ? { pcb: view(pcb) } : {}) } }));
  const wires: Wire[] = LINKS.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    return { id: 100 + i, view: 'schematic', points: [pinPos(parts[from.part - 1], from.pin)!, ...bends, pinPos(parts[to.part - 1], to.pin)!], from, to };
  });
  const c: Circuit = { format: 'electronmouvement', version: 1, title: 'Relais commandé par transistor', notes: 'Pile 9 V : maintenez le bouton, le relais colle et la LED s\'allume. D1 (roue libre) se place contre la bobine, cathode côté +. Contacts en très basse tension uniquement.', nextId: 200, board: { w: 2100, h: 1900, plane: 'B' }, parts, wires };
  return autoRoute(autoWire(autoPlace(c).circuit).circuit).circuit;
}
