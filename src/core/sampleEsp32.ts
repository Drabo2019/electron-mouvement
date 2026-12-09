// Exemple prêt à ouvrir : deux LED en alternance sur un ESP32, chacune avec sa résistance.
import type { Circuit, Part, Wire } from './circuit';
import { LIB, pinPos } from './library';

const CODE = `#define LED 2
#define LED2 4

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(LED2, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  digitalWrite(LED2, LOW);
  delay(500);
  digitalWrite(LED, LOW);
  digitalWrite(LED2, HIGH);
  delay(500);
}
`;

export function sampleEsp32(): Circuit {
  const list: [string, string, Record<string, string>, number, number][] = [
    ['esp32', 'ESP1', { code: CODE }, 0, 500], ['resistor', 'R1', { resistance: '1k' }, 700, 900], ['led', 'LED1', { color: 'Red' }, 1200, 900],
    ['resistor', 'R2', { resistance: '470' }, 700, 600], ['led', 'LED2', { color: 'Red' }, 1200, 600],
  ];
  const parts: Part[] = list.map(([type, label, props, x, y], i) => ({ id: i + 1, type, label, props, views: { schematic: { at: [x, y], rot: 0 } } }));
  const links: [string, string, ...[number, number][]][] = [
    ['ESP1.D2', 'R1.1'], ['R1.2', 'LED1.A'], ['ESP1.D4', 'R2.1', [400, 800], [400, 600]], ['R2.2', 'LED2.A'],
    ['LED1.K', 'ESP1.GND2', [1500, 900], [1500, 100]], ['LED2.K', 'ESP1.GND2', [1500, 600], [1500, 100]],
  ];
  const wires: Wire[] = links.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    const end = (e: typeof from) => pinPos(parts[e.part - 1], e.pin)!;
    return { id: 100 + i, view: 'schematic', points: [end(from), ...bends, end(to)], from, to };
  });
  for (const p of parts) if (!LIB[p.type]) throw new Error(p.type);
  return { format: 'electronmouvement', version: 1, title: 'ESP32 : deux LED', notes: 'Lancez la simulation : les LED s\'allument à tour de rôle. Changez delay(500) pour changer le rythme.', nextId: 200, parts, wires };
}
