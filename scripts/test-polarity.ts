// Marques de polarité en sérigraphie : bon côté, dans les Gerber et le .kicad_pcb, sans toucher les pastilles.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { pads, polarity } from '../src/core/pcb';
import { sample555 } from '../src/core/sample555';
import { sampleRelay } from '../src/core/sampleRelay';
import { gerberFiles } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';

const part = (c: any, label: string) => c.parts.find((p: any) => p.label === label);
const midX = (m: [number, number][][]) => { const p = m.flat(); return p.reduce((s, q) => s + q[0], 0) / p.length; };
const a = sample555(), r = sampleRelay();
assert.ok(midX(polarity(a, part(a, 'LED1'))) < 0, 'LED : + côté anode');
assert.ok(midX(polarity(a, part(a, 'V1'))) < 0, 'pile : +');
assert.ok(midX(polarity(a, part(a, 'C1'))) < 0, '10 µF : + côté broche 1, la 2 étant à la masse');
for (const label of ['C2', 'C3', 'R1', 'U1']) assert.deepEqual(polarity(a, part(a, label)), [], label);
assert.ok(midX(polarity(r, part(r, 'D1'))) > 0, 'diode : bande côté cathode');
// condensateur branché dans l'autre sens : le + change de côté
const id = part(a, 'C1').id; const swap = (e: any) => e?.part === id ? { ...e, pin: e.pin === '1' ? '2' : '1' } : e;
const inv = { ...a, wires: a.wires.map(w => ({ ...w, from: swap(w.from), to: swap(w.to) })) };
assert.ok(midX(polarity(inv, part(inv, 'C1'))) > 0);

// Toutes orientations et faces : les marques restent à distance des ouvertures de masque
for (const rot of [0, 90, 180, 270]) for (const flip of [false, true]) for (const base of [a, r]) {
  const c = { ...base, parts: base.parts.map(p => p.views.pcb ? { ...p, views: { ...p.views, pcb: { ...p.views.pcb, rot, flip } } } : p) };
  for (const p of c.parts) for (const line of p.views.pcb ? polarity(c, p) : []) for (let i = 0; i <= 10; i++) {
    const x = line[0][0] + (line[1][0] - line[0][0]) * i / 10, y = line[0][1] + (line[1][1] - line[0][1]) * i / 10;
    let [dx, dy] = [flip ? -x : x, y]; for (let k = 0; k < rot / 90; k++) [dx, dy] = [-dy, dx];
    // rayon de la pastille + marge du masque (4) + demi-trait (4) + 4 mils de garde
    for (const q of pads(c).filter(q => q.part === p)) assert.ok(Math.hypot(p.views.pcb!.at[0] + dx - q.x, p.views.pcb!.at[1] + dy - q.y) > q.d / 2 + 12, `${p.label} ${rot} ${flip}`);
  }
}
const strokes = (c: any) => gerberFiles(c).find(f => f.name.includes('F_Silkscreen'))!.text.split('D01').length;
// D1 remplacée par une résistance (même nom, même corps rectangulaire) : il ne manque que les deux traits de la bande
const noD = { ...r, parts: r.parts.map(p => p.label === 'D1' ? { ...p, type: 'resistor' } : p) };
assert.equal(strokes(r) - strokes(noD), 2, 'bande présente dans le Gerber');
assert.match(exportKicadPcb(r), /\(fp_line [^\n]*"F\.SilkS"/);
if (process.argv[2]) for (const [i, c] of [a, r].entries()) writeFileSync(`${process.argv[2]}/p${i}.kicad_pcb`, exportKicadPcb(c));
console.log('tests marques de polarité OK');
