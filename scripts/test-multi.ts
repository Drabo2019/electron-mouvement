// Pièces à plusieurs broches (connecteur 4 broches, DIP-8) : routage, DRC, perçage, exports KiCad, aller-retour schéma, simulation et plaque d'essai.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, pads } from '../src/core/pcb';
import { compare, autoPlace, autoWire, partPins } from '../src/core/breadboard';
import { exportKicadSch } from '../src/export/kicad';
import { importKicadSch } from '../src/import/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { gerberFiles } from '../src/export/gerber';
import { simulate } from '../src/sim';
import { LIB, pinPos } from '../src/core/library';

// Carte type : U1 (DIP-8) alimenté par J1, découplage C1, deux résistances et une LED ; plan de masse selon « plane ».
export function board(plane: '' | 'F' | 'B' | 'FB', rot = 0, flip = false): any {
  const P = (id: number, type: string, label: string, sx: number, sy: number, px: number, py: number) => ({ id, type, label, props: LIB[type].prop ? { [LIB[type].prop]: LIB[type].def } : {}, views: { schematic: { at: [sx, sy] }, ...(type === 'ground' ? {} : { pcb: { at: [px, py], rot, flip } }) } });
  const parts = [P(1, 'dip8', 'U1', 1000, 0, 1100, 800), P(2, 'connector4', 'J1', 0, 0, 400, 300), P(3, 'capacitor', 'C1', 1700, -400, 1100, 300), P(4, 'resistor', 'R1', 1700, 100, 2000, 400), P(5, 'resistor', 'R2', 1700, 500, 2000, 900), P(6, 'led', 'LED1', 2400, 500, 2000, 1400), P(7, 'ground', 'GND1', 600, 800, 0, 0)];
  const net = (...pins: string[]) => pins.slice(1).map((b, i) => [pins[i], b]);
  const links = [...net('J1.1', 'U1.8', 'C1.1', 'U1.4', 'R1.1'), ...net('J1.4', 'GND1.G', 'U1.1', 'C1.2', 'LED1.K'), ...net('J1.2', 'U1.2'), ...net('J1.3', 'U1.5'), ...net('R1.2', 'U1.7', 'R2.1'), ...net('R2.2', 'U1.6'), ...net('U1.3', 'LED1.A')];
  const ref = (s: string) => { const [l, pin] = s.split('.'); return { part: parts.find(p => p.label === l)!.id, pin }; };
  const wires = links.map(([a, b], i) => ({ id: 100 + i, view: 'schematic', points: [pinPos(parts.find(p => p.id === ref(a).part)! as any, ref(a).pin), pinPos(parts.find(p => p.id === ref(b).part)! as any, ref(b).pin)], from: ref(a), to: ref(b) }));
  return { format: 'electronmouvement', version: 1, title: 'multi', nextId: 1000, board: { w: 2600, h: 1800, plane: plane || undefined }, parts, wires };
}

let n = 0, unrouted = 0;
for (const plane of ['', 'F', 'B', 'FB'] as const) for (const rot of [0, 90, 180, 270]) for (const flip of [false, true]) {
  const r = autoRoute(board(plane, rot, flip)); unrouted += r.failed; // le routeur ne défait pas une piste posée : un échec est possible, toujours signalé par le DRC
  assert.deepEqual(drc(r.circuit), r.failed ? [`${r.failed} liaison(s) non routée(s).`] : [], `DRC (${plane},${rot},${flip})`);
  if (process.argv[2]) { writeFileSync(`${process.argv[2]}/m${n}.kicad_pcb`, exportKicadPcb(r.circuit)); for (const f of gerberFiles(r.circuit)) if (/_Cu/.test(f.name)) writeFileSync(`${process.argv[2]}/m${n}-em.${f.name.split('.').pop()}`, f.text); }
  n++;
}
const c = autoRoute(board('B')).circuit;
const drl = gerberFiles(c).find(f => f.name.endsWith('.drl'))!.text; assert.ok(/T3C1\.016/.test(drl), 'foret 1 mm pour le connecteur'); assert.equal(drl.split('T3\n')[1].split(/\nT|\nM30/)[0].split('\n').length, 4, '4 trous de 1 mm');
assert.equal((drl.match(/^X/gm) ?? []).length, pads(c).length + ((c.vias as unknown[]) ?? []).length, 'un trou par pastille et par via');
assert.equal((exportKicadPcb(c).match(/\(drill 1\.016\)/g) ?? []).length, 4);
const sch = exportKicadSch(board('')).text; const back = importKicadSch(sch, 'rt'); assert.deepEqual(back.warnings, [], 'import sans avertissement');
const groups = (x: any) => { const par = new Map<string, string>(); const f = (a: string): string => { if (!par.has(a)) par.set(a, a); const p = par.get(a)!; return p === a ? a : f(p); }; const lab = (id: number) => { const p = x.parts.find((q: any) => q.id === id); return p.type === 'ground' ? 'GND' : p.label; };
  for (const w of x.wires) if (w.from) par.set(f(lab(w.from.part) + '.' + w.from.pin), f(lab(w.to.part) + '.' + w.to.pin));
  const g = new Map<string, string[]>(); for (const k of [...par.keys()]) g.set(f(k), [...(g.get(f(k)) ?? []), k]); return [...g.values()].map(v => v.filter(k => !k.startsWith('GND')).sort().join('|')).sort().join(' ; '); };
assert.equal(groups(back.circuit), groups(board('')), 'connectivité identique après aller-retour KiCad');
if (process.argv[2]) writeFileSync(`${process.argv[2]}/multi.kicad_sch`, sch);
assert.ok(simulate(board('')).warnings.some(w => w.includes('U1') && w.includes('non simulé')), 'circuit signalé comme non simulé');
{ // plaque d'essai : le DIP-8 est à cheval sur la rainure, placement et câblage automatiques conformes au schéma
  const p = autoPlace(board('')); assert.deepEqual(p.warnings, []); const w = autoWire(p.circuit); assert.deepEqual(w.warnings, []); assert.deepEqual(compare(w.circuit), []);
  const u1 = w.circuit.parts.find(x => x.label === 'U1')!; const holes = (r: number) => partPins({ ...u1, views: { breadboard: { ...u1.views.breadboard!, rot: r } } }).map(q => q.hole!);
  assert.deepEqual(holes(0).map(h => h.split(':')[1]), ['f', 'f', 'f', 'f', 'e', 'e', 'e', 'e']);
  assert.equal(holes(180)[0], holes(0)[4], 'demi-tour : la broche 1 prend la place de la 5'); assert.equal(new Set(holes(180)).size, 8); }
assert.ok(unrouted <= 1, `${unrouted} liaisons non routées (connu : 1)`);
console.log(`${n} cartes à pièces multibroches, ${unrouted} liaison non routée, aucune autre erreur DRC`); console.log('tests multibroches OK');
{ // pièce déplacée après câblage (fils enregistrés périmés) : l'export garde la connectivité
  const { sample } = await import('../src/core/sample'); const moved = { ...sample, parts: sample.parts.map(p => p.label === 'R1' ? { ...p, views: { schematic: { at: [400, -300] as [number, number], rot: 0 } } } : p) };
  assert.equal(groups(importKicadSch(exportKicadSch(moved).text, 'm').circuit), groups(sample)); console.log('export après déplacement OK'); }
