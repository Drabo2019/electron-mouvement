// Export au format de projet Wokwi (sketch.ino ou main.py, + diagram.json). Les pièces sans équivalent sont signalées.
import { BOARDS, SUPPLY, isGnd } from './boards';
import type { Circuit, Part } from './circuit';
import { LIB, canonPin, parseValue, potPos } from './library';
import { boardParts, codeOf, isPython } from './mcu';

const TYPES: Record<string, string> = { led: 'wokwi-led', resistor: 'wokwi-resistor', button: 'wokwi-pushbutton', potentiometer: 'wokwi-potentiometer', buzzer: 'wokwi-buzzer', servo: 'wokwi-servo' };
// noms des broches chez Wokwi, quand ils diffèrent des nôtres
const PINS: Record<string, Record<string, string>> = { led: { A: 'A', K: 'C' }, button: { '1': '1.l', '2': '2.l' }, potentiometer: { '1': 'GND', '2': 'SIG', '3': 'VCC' }, buzzer: { '+': '2', '-': '1' }, servo: { GND: 'GND', VCC: 'V+', SIG: 'PWM' } };
const boardPin = (type: string, pin: string) => {
  if (isGnd(pin)) return pin === 'GND' ? 'GND.1' : 'GND.2';
  if (type === 'uno') return pin === '3V3' ? '3.3V' : /^D\d/.test(pin) ? pin.slice(1) : pin;
  if (type === 'stm32') return pin === '3V3' ? '3V3.1' : pin.replace(/^P(?=[ABC]\d)/, '');
  return pin;
};
const partPin = (p: Part, pin: string) => BOARDS[p.type] ? boardPin(p.type, pin) : PINS[p.type]?.[pin] ?? pin;
const idOf = (p: Part) => p.label.toLowerCase().replace(/\W/g, '') + '_' + p.id;

export function exportWokwi(c: Circuit): { files: { name: string; text: string }[]; warnings: string[] } {
  const warnings: string[] = []; const board = boardParts(c).find(p => BOARDS[p.type].wokwi);
  if (!board) throw new Error('Aucune carte programmable dans le montage.');
  if (boardParts(c).length > 1) warnings.push('Une seule carte est exportée.');
  const kept = c.parts.filter(p => p === board || TYPES[p.type]);
  const skipped = c.parts.filter(p => !kept.includes(p) && p.type !== 'ground' && !BOARDS[p.type]);
  if (skipped.length) warnings.push(`Sans équivalent, non exportées : ${skipped.map(p => p.label).join(', ')}.`);
  const parts = kept.map(p => {
    const [x, y] = p.views.schematic?.at ?? [0, 0];
    const attrs = p.type === 'led' ? { color: String(p.props.color ?? 'Red').toLowerCase() } : p.type === 'resistor' ? { value: String(parseValue(p.props.resistance, 1000)) } : p.type === 'potentiometer' ? { value: String(Math.round(potPos(p) * 10.23)) }
      : p === board && isPython(p) ? { env: 'micropython-20231227-v1.22.0' } : {};
    return { type: BOARDS[p.type]?.wokwi ?? TYPES[p.type], id: idOf(p), top: Math.round(y / 4), left: Math.round(x / 4), attrs };
  });
  // réseaux : fils du schéma, plus toutes les masses réunies
  const parent = new Map<string, string>(); const find = (k: string): string => { const up = parent.get(k); return up === undefined || up === k ? k : find(up); };
  const union = (a: string, b: string) => { for (const k of [a, b]) if (!parent.has(k)) parent.set(k, k); parent.set(find(a), find(b)); };
  const type = (id: number) => c.parts.find(p => p.id === id)?.type ?? '';
  const key = (id: number, pin: string) => `${id}:${canonPin(type(id), pin)}`;
  for (const w of c.wires) if (w.view === 'schematic' && w.from && w.to) union(key(w.from.part, w.from.pin), key(w.to.part, w.to.pin));
  const GROUND = 'ground';
  for (const p of c.parts) { if (p.type === 'ground') union(`${p.id}:G`, GROUND); if (BOARDS[p.type]) for (const pin of Object.keys(LIB[p.type].pins).filter(isGnd)) if (parent.has(`${p.id}:${pin}`)) union(`${p.id}:${pin}`, GROUND); }
  const nets = new Map<string, string[]>();
  for (const k of parent.keys()) if (k !== GROUND) nets.set(find(k), [...(nets.get(find(k)) ?? []), k]);
  const connections: [string, string, string, string[]][] = [];
  for (const [root, keys] of nets) {
    const ground = root === find(GROUND);
    const ends = keys.map(k => { const [id, pin] = k.split(':'); return { p: c.parts.find(x => x.id === +id)!, pin }; }).filter(e => kept.includes(e.p));
    if (ground && !ends.some(e => e.p === board)) ends.unshift({ p: board, pin: 'GND' });
    const color = ground ? 'black' : ends.some(e => e.p === board && e.pin in SUPPLY) ? 'red' : 'green';
    for (let i = 1; i < ends.length; i++) connections.push([`${idOf(ends[i - 1].p)}:${partPin(ends[i - 1].p, ends[i - 1].pin)}`, `${idOf(ends[i].p)}:${partPin(ends[i].p, ends[i].pin)}`, color, []]);
  }
  // moniteur série (implicite sur l'Uno)
  if (board.type !== 'uno') { const [tx, rx] = board.type === 'esp32' ? ['TX0', 'RX0'] : board.type === 'stm32' ? ['A9', 'A10'] : ['GP0', 'GP1']; connections.push([`${idOf(board)}:${tx}`, '$serialMonitor:RX', '', []], [`${idOf(board)}:${rx}`, '$serialMonitor:TX', '', []]); }
  const diagram = JSON.stringify({ version: 1, author: c.author ?? 'Électron Mouvement', editor: 'wokwi', parts, connections }, null, 2);
  if (isPython(board)) return { files: [{ name: 'main.py', text: codeOf(board) }, { name: 'diagram.json', text: diagram }], warnings };
  const lib = /#\s*include\s*[<"]((ESP32)?Servo)\.h/.exec(codeOf(board))?.[1]; // Wokwi installe les bibliothèques listées
  return { files: [{ name: 'sketch.ino', text: codeOf(board) }, { name: 'diagram.json', text: diagram }, ...(lib ? [{ name: 'libraries.txt', text: lib + '\n' }] : [])], warnings };
}
