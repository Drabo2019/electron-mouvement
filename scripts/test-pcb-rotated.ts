// Cartes avec pièces pivotées (0/90/180/270) et retournées (face dessous) : routage 2 couches + vias, sans erreur de DRC. FULL=1 : 24 cartes.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { autoRoute, drc, pads, ratsnest, viasOf } from '../src/core/pcb';
import { gerberFiles } from '../src/export/gerber';
import { exportKicadPcb } from '../src/export/kicadpcb';
import { makeFlip, makeRot } from './pcb-gen';
const full = !!process.env.FULL; const cfgs: [number, number][] = full ? [[15, 5], [20, 5], [25, 5], [30, 6]] : [[15, 5], [20, 5]];
let tot = 0, links = 0, failed = 0, bad = 0, maxVias = 0; const lines: string[] = []; let keep: any = null;
for (const mk of [makeRot, makeFlip]) for (const [N, cols] of cfgs) for (let s = 1; s <= (full ? 6 : 3); s++) {
  const c = mk(N, cols, s); const rots = new Set(c.parts.map((p: any) => p.views.pcb.rot)); assert.equal(rots.size > 1, true, 'rotations variées'); if (mk === makeFlip) assert.ok(c.parts.some((p: any) => p.views.pcb.flip) && c.parts.some((p: any) => !p.views.pcb.flip), 'pièces des deux faces');
  const r = autoRoute(c); const d = drc(r.circuit).filter(m => !/non routée/.test(m)); tot++; links += r.routed + r.failed; failed += r.failed; maxVias = Math.max(maxVias, r.vias);
  if (d.length) { bad++; lines.push(`DRC N=${N} s=${s}: ${d.slice(0, 2)}`); } if (r.failed) lines.push(`échec N=${N} s=${s}: ${r.failed}/${r.routed + r.failed}`); if (r.vias >= 3 && mk === makeFlip && !keep) keep = { c, r };
  assert.equal(ratsnest(r.circuit).length, r.failed);
}
console.log(`${tot} cartes pivotées ou retournées, ${links} liaisons, ${failed} non routées, ${bad} avec erreur DRC, max ${maxVias} vias`); lines.forEach(l => console.log('  ' + l));
assert.equal(bad, 0, 'aucune erreur de DRC'); assert.ok(failed <= Math.ceil(links * 0.03), 'au plus 3 % non routées'); assert.ok(maxVias >= 1, 'des vias sont utilisés');
{ const c = makeRot(8, 4, 1); const P = pads(c); const p = c.parts.find((x: any) => x.views.pcb.rot === 90 && x.type === 'resistor') ?? c.parts.find((x: any) => x.views.pcb.rot === 90); if (p) { const q = P.filter(x => x.part.id === p.id); assert.equal(q[0].x, q[1].x, 'à 90° les pastilles sont alignées verticalement'); assert.equal(Math.abs(q[0].y - q[1].y) > 0, true); } }
{ const c = makeFlip(8, 4, 1); const q = c.parts.find((x: any) => x.views.pcb.flip && x.type === 'battery'); if (q) { const u = { ...c, parts: c.parts.map((x: any) => x.id === q.id ? { ...x, views: { ...x.views, pcb: { ...x.views.pcb, rot: 0, flip: false } } } : x) }; const a = pads(c).filter(z => z.part.id === q.id).map(z => z.x - q.views.pcb.at[0]), b = pads(u).filter(z => z.part.id === q.id).map(z => z.x - q.views.pcb.at[0]); const f = { ...c, parts: c.parts.map((x: any) => x.id === q.id ? { ...x, views: { ...x.views, pcb: { ...x.views.pcb, rot: 0, flip: true } } } : x) }; const m = pads(f).filter(z => z.part.id === q.id).map(z => z.x - q.views.pcb.at[0]); void a; assert.deepEqual(m, b.map(v => -v), 'retourner = miroir en X'); } }
{ // sérigraphie : texte présent, et sur la face B il est en miroir exact de celui de la face F
  const mk1 = (flip: boolean) => ({ format: 'electronmouvement', version: 1, title: 'sk', nextId: 9, board: { w: 800, h: 600 }, parts: [{ id: 1, type: 'resistor', label: 'LED12', props: {}, views: { schematic: { at: [0, 0] }, pcb: { at: [400, 300], rot: 0, flip } } }], wires: [] }) as any;
  const pts = (txt: string) => new Set([...txt.matchAll(/^X(-?\d+)Y(-?\d+)D0[12]\*/gm)].map(m => m[1] + ',' + m[2]));
  const F = gerberFiles(mk1(false)).find(f => /Silkscreen.gto/.test(f.name))!.text, Bt = gerberFiles(mk1(true)).find(f => /Silkscreen.gbo/.test(f.name))!.text;
  const cx = 400 * 0.0254 * 1e6; const pf = pts(F), pb = pts(Bt);
  assert.ok(pf.size > 15, 'texte de sérigraphie présent'); assert.equal(pb.size, pf.size);
  for (const k of pf) { const [x, y] = k.split(',').map(Number); assert.ok(pb.has(Math.round(2 * cx - x) + ',' + y), 'miroir face B'); } }
if (process.argv[2]) { const dir = process.argv[2]; const c = keep.r.circuit; writeFileSync(dir + '/r.kicad_pcb', exportKicadPcb(c)); for (const f of gerberFiles(c)) writeFileSync(dir + '/mine/' + f.name, f.text); console.log('exporté :', viasOf(c).length, 'vias,', c.parts.length, 'pièces, rotations', [...new Set(c.parts.map((x: any) => x.views.pcb.rot))].join('/')); }
console.log('tests cartes pivotées OK');
