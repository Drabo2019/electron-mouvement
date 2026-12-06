// Générateurs de cartes de test (pseudo-aléatoires, reproductibles) partagés par les tests PCB.
export const KINDS: [string, string, string[], Record<string, string>][] = [['resistor', 'R', ['1', '2'], { resistance: '470' }], ['led', 'LED', ['A', 'K'], { color: 'Red' }], ['capacitor', 'C', ['1', '2'], { capacitance: '100n' }], ['diode', 'D', ['A', 'K'], { model: '1N4148' }], ['battery', 'VCC', ['+', '-'], { voltage: '9V' }]];
let seed = 1; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
export function make(N: number, cols: number, seedv: number): any {
  seed = seedv; const dx = 500, dy = 300; const cnt: Record<string, number> = {};
  const parts = Array.from({ length: N }, (_, i) => { const [type, pre, , props] = KINDS[i % KINDS.length]; cnt[type] = (cnt[type] ?? 0) + 1;
    return { id: i + 1, type, label: pre + cnt[type], props, views: { schematic: { at: [0, 0] as [number, number] }, pcb: { at: [400 + dx * (i % cols), 400 + dy * Math.floor(i / cols)] as [number, number], rot: 0 } } }; });
  const pins: { part: number; pin: string }[] = parts.flatMap((p, i) => KINDS[i % KINDS.length][2].map(pin => ({ part: p.id, pin })));
  for (let i = pins.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pins[i], pins[j]] = [pins[j], pins[i]]; }
  const wires: any[] = []; let id = 1000, k = 0;
  while (k + 2 <= pins.length) { const sz = rnd() < 0.2 && k + 3 <= pins.length ? 3 : 2; const g = pins.slice(k, k + sz); k += sz; for (let i = 1; i < g.length; i++) wires.push({ id: id++, view: 'schematic', points: [[0, 0], [0, 0]], from: g[i - 1], to: g[i] }); }
  return { format: 'electronmouvement', version: 1, title: 'mixte', nextId: 5000, board: { w: 400 + dx * cols, h: 400 + dy * Math.ceil(N / cols) }, parts, wires };
}

export function makeRot(N: number, cols: number, seed: number): any {
  const c = make(N, cols, seed); let s = seed * 7919; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; const rows = Math.ceil(N / cols);
  c.parts.forEach((p: any, i: number) => { p.views.pcb = { at: [400 + 500 * (i % cols), 400 + 500 * Math.floor(i / cols)], rot: [0, 90, 180, 270][Math.floor(rnd() * 4)] }; });
  c.board = { w: 400 + 500 * cols, h: 400 + 500 * rows }; c.title = 'pivote'; return c;
}
// Carte avec symbole de masse relié aux broches « - » des piles et à une broche de plus ; plan de masse sur la face B.
export function makeGnd(N: number, cols: number, seed: number): any {
  const c = makeFlip(N, cols, seed); const gid = N + 1; c.parts.push({ id: gid, type: 'ground', label: 'GND', props: {}, views: { schematic: { at: [0, 0] } } });
  const gp = c.parts.filter((p: any) => p.type === 'battery').map((p: any) => ({ part: p.id, pin: '-' })); const led = c.parts.find((p: any) => p.type === 'led'); if (led) gp.push({ part: led.id, pin: 'K' });
  gp.forEach((to: any, i: number) => c.wires.push({ id: 3000 + i, view: 'schematic', points: [[0, 0], [0, 0]], from: { part: gid, pin: 'G' }, to }));
  c.board.plane = 'B'; c.title = 'masse'; return c;
}
export function makeFlip(N: number, cols: number, seed: number): any {
  const c = makeRot(N, cols, seed); let s = seed * 104729; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  c.parts.forEach((p: any) => { p.views.pcb.flip = rnd() < 0.5; }); c.title = 'retourne'; return c;
}
