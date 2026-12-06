// Exemple inspiré de designElectronics/examples/LED_with_battery.dez (MIT, © 2026 Nesara Hippla).
import type { Circuit } from './circuit';
const at = (x: number, y: number, rot = 0) => ({ schematic: { at: [x, y] as [number, number], rot } });
export const sample: Circuit = {
  format: 'electronmouvement', version: 1, title: 'LED avec pile', notes: 'Pile 9 V, résistance 470 Ω, LED, masse.', nextId: 20,
  parts: [
    { id: 4, type: 'battery', label: 'VCC1', props: { voltage: '9V' }, views: at(0, 400) },
    { id: 2, type: 'resistor', label: 'R1', props: { resistance: '470' }, views: at(400, 200) },
    { id: 3, type: 'led', label: 'LED1', props: { color: 'Red' }, views: at(1000, 200) },
    { id: 5, type: 'ground', label: 'GND1', props: {}, views: at(1200, 700) },
  ],
  wires: [
    { id: 10, view: 'schematic', points: [[0, 200], [200, 200]], from: { part: 4, pin: '+' }, to: { part: 2, pin: '1' } },
    { id: 11, view: 'schematic', points: [[600, 200], [800, 200]], from: { part: 2, pin: '2' }, to: { part: 3, pin: 'A' } },
    { id: 12, view: 'schematic', points: [[1200, 200], [1200, 700]], from: { part: 3, pin: 'K' }, to: { part: 5, pin: 'G' } },
    { id: 13, view: 'schematic', points: [[0, 600], [1200, 600], [1200, 700]], from: { part: 4, pin: '-' }, to: { part: 5, pin: 'G' } },
  ],
};
