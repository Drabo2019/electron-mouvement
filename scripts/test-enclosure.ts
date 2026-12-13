import assert from 'node:assert/strict';
import { autoCutouts, dimsOf, encOf, modelOf, planSvg, dxf, scad, datasheet, defaults } from '../src/core/enclosure';
import { envelope } from '../src/core/model3d';
import { et, matName } from '../src/core/encText';
import type { Lang } from '../src/i18n';
import { sync } from '../src/core/sync';
import { sample555 } from '../src/core/sample555';
import { sampleRelay } from '../src/core/sampleRelay';
import { solid, toMesh } from '../src/ui/enclosure/geo';
import { bounds, merge, obj, place, stl, threeMf, volume, triCount } from '../src/export/mesh';

for (const [name, mk] of [['555', sample555], ['relais', sampleRelay]] as const) {
  let c = sync(mk(), 'schematic'); c = { ...c, board: { ...(c.board as object), holes: true } as never };
  const env = envelope(c); assert.ok(env.w > 20 && env.h > 15 && env.top > 3, 'enveloppe ' + name);
  const p0 = encOf(c); const d = dimsOf(c, p0); assert.equal(d.holes.length, 4);
  const cuts = autoCutouts(c, p0, d); console.log(name, 'ouvertures :', cuts.map(k => `${k.label}/${k.face}`).join(' '));
  const p = { ...p0, cutouts: cuts, vent: 'lid' as const }; const m = modelOf(c, p);
  const t0 = Date.now(); const tray = toMesh('base', solid(m.tray)), lid = toMesh('couvercle', solid(m.lid)); console.log('CSG', Date.now() - t0, 'ms', triCount(tray), triCount(lid));
  const vt = volume(tray) / 1000, vl = volume(lid) / 1000; assert.ok(vt > 5 && vl > 3, `volumes ${vt} ${vl}`);
  const bt = bounds(tray); assert.ok(Math.abs(bt.max[0] - bt.min[0] - d.outerW) < 0.1 && Math.abs(bt.max[2] - d.trayH) < 0.1, 'cotes de la base');
  const bl = bounds(lid); assert.ok(Math.abs(bl.max[2] - d.totalH) < 0.1 && bl.min[2] < d.trayH, 'couvercle avec jonc');
  // surface fermée : chaque arête partagée exactement deux fois
  const edges = new Map<string, number>(); const key = (a: number, b: number, t: Float32Array, o: number) => `${[...t.slice(o + a * 3, o + a * 3 + 3)].map(x => x.toFixed(3))}|${[...t.slice(o + b * 3, o + b * 3 + 3)].map(x => x.toFixed(3))}`;
  for (let i = 0; i < tray.tri.length; i += 9) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const k1 = key(a, b, tray.tri, i), k2 = key(b, a, tray.tri, i); edges.set(k1, (edges.get(k1) ?? 0) + 1); void k2; }
  let open = 0; for (const [k, n] of edges) { const [p1, p2] = k.split('|'); if ((edges.get(p2 + '|' + p1) ?? 0) !== n) open++; } console.log('arêtes non appariées (base) :', open, '/', edges.size);
  assert.ok(stl(tray).length === 84 + 50 * triCount(tray)); assert.match(obj([tray, lid]), /^# Electron/); assert.equal(String.fromCharCode(...threeMf([tray, lid]).slice(0, 2)), 'PK');
  const plate = merge('plateau', [tray, place(lid, d.outerW + 10, 0, d.totalH, true)]); assert.ok(bounds(plate).min[2] > -0.01, 'plateau : tout au-dessus de z = 0'); void plate;
  assert.match(scad(c, p), /module base/); assert.match(planSvg(c, p), /<svg/); assert.match(dxf(c, p), /SECTION/); assert.match(datasheet(c, p, { tray: vt, lid: vl }), /Fiche de fabrication/);
}
// fichiers exportés : une version par langue, sans marqueur oublié, réellement traduite
{
  let c = sync(sample555(), 'schematic'); c = { ...c, board: { ...(c.board as object), holes: true } as never };
  const p = { ...encOf(c), material: 'resin' as const }; const fr = datasheet(c, p, { tray: 3, lid: 4 }, 'fr');
  for (const l of ['fr', 'en', 'de', 'pt', 'ar', 'sw', 'es'] as Lang[]) {
    const out = { fiche: datasheet(c, p, { tray: 3, lid: 4 }, l), scad: scad(c, p, l), svg: planSvg(c, p, l) };
    for (const [k, v] of Object.entries(out)) { assert.ok(!/\{\d\}/.test(v), l + ' ' + k + ' : marqueur {n} oublié'); assert.ok(!/undefined|NaN/.test(v), l + ' ' + k + ' : undefined/NaN'); }
    assert.match(out.scad, /module base/); assert.match(out.svg, /<svg/); assert.ok(out.fiche.includes(matName(l, 'resin')), l + ' : matière traduite');
    if (l !== 'fr') { assert.notEqual(out.fiche, fr, l + ' : fiche différente du français'); assert.ok(!out.fiche.includes('Fiche de fabrication'), l + ' : titre non traduit'); assert.ok(!out.svg.includes('Face avant'), l + ' : plans non traduits'); }
    const n = (t: string) => (t.match(/^\|/gm) || []).length; assert.equal(n(out.fiche), n(fr), l + ' : mêmes tableaux que le français');
  }
  assert.match(datasheet(c, p, undefined, 'ar'), /[\u0600-\u06FF]/); assert.equal(et('ar', 'cle_inconnue'), 'cle_inconnue'); assert.equal(et('sw', 'face_top'), 'Juu (kifuniko)');
  assert.equal(matName('en', 'PLA'), 'PLA'); assert.equal(matName('ar', 'resin'), 'راتنج');
}
assert.equal(defaults().wall, 2.4);
console.log('tests boîtier OK');
