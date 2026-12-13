// Export .kicad_pcb (KiCad 8) : même carte pour ouvrir, vérifier (DRC) et fabriquer dans KiCad.
import type { Circuit } from '../core/circuit';
import { CLEAR, DRILL, PAD_D, PLANE_EDGE, THERMAL_GAP, THERMAL_W, TRACK_W, VIA_D, VIA_DRILL, boardOf, copper, footOf, hasFoot, planeFaces, planeNet, polarity, schNet, pads, tracks, viasOf, mountHoles } from '../core/pcb';

// Convention KiCad des diodes et LED, la même que dans l'export du schéma : cathode = 1, anode = 2.
const DIODE_PAD: Record<string, string> = { K: '1', A: '2' };
const MM = 0.0254; const n = (v: number) => String(+(v * MM).toFixed(4)); const q = (s: string) => '"' + s.replace(/"/g, '\\"') + '"';
export function exportKicadPcb(c: Circuit): string {
  const B = boardOf(c), net = schNet(c); const P = pads(c); const names = new Map<string, number>(); let u = 1; const uu = () => `00000000-0000-4000-8000-${(u++).toString(16).padStart(12, '0')}`;
  for (const p of P) { const k = net(p.key); if (!names.has(k)) names.set(k, names.size + 1); }
  const nets = [...names.values()].map(i => ` (net ${i} ${q('Net-' + i)})`).join('\n');
  const netOf = (key: string) => names.get(net(key)) ?? 0;
  const fps = c.parts.filter(p => hasFoot(p) && p.views.pcb).map(p => { const v = p.views.pcb!, f = footOf(p)!; const r = (((v.rot ?? 0) % 360) + 360) % 360; // KiCad : angle anti-horaire à l'écran, y vers le bas
    const pd = Object.entries(f.pads).map(([pin, o], i) => `  (pad ${q(DIODE_PAD[pin] ?? String(pin.endsWith('b') ? Object.keys(f.pads).indexOf(pin.slice(0, -1)) + 1 : i + 1))} thru_hole circle (at ${n(v.flip ? -o[0] : o[0])} ${n(o[1])}) (size ${n(f.d ?? PAD_D)} ${n(f.d ?? PAD_D)}) (drill ${n(f.drill ?? DRILL)}) (layers "*.Cu" "*.Mask") (thermal_bridge_angle 90) (net ${netOf(p.id + '.' + pin)} ${q('Net-' + netOf(p.id + '.' + pin))}) (uuid ${q(uu())}))`).join('\n');
    const marks = polarity(c, p).map(([a, b]) => `  (fp_line (start ${n(v.flip ? -a[0] : a[0])} ${n(a[1])}) (end ${n(v.flip ? -b[0] : b[0])} ${n(b[1])}) (stroke (width ${n(8)}) (type default)) (layer "${v.flip ? 'B' : 'F'}.SilkS") (uuid ${q(uu())}))`).join(String.fromCharCode(10));
    return ` (footprint ${q('EM:' + p.type)} (layer "${v.flip ? 'B' : 'F'}.Cu") (uuid ${q(uu())}) (at ${n(v.at[0])} ${n(v.at[1])} ${(360 - r) % 360})
  (property "Reference" ${q(p.label)} (at 0 ${p.type === 'dip8' ? -5.5 : -4} 0) (layer "${v.flip ? 'B' : 'F'}.SilkS") (uuid ${q(uu())}) (effects (font (size 1 1) (thickness 0.15))${v.flip ? ' (justify mirror)' : ''}))
  (property "Value" ${q(Object.values(p.props)[0] ?? p.type)} (at 0 4 0) (layer "${v.flip ? 'B' : 'F'}.Fab") (uuid ${q(uu())}) (effects (font (size 1 1) (thickness 0.15))${v.flip ? ' (justify mirror)' : ''}))
${pd}
${marks}
 )`; }).join('\n');
  const segs = tracks(c).flatMap(w => w.points.slice(1).map((p, i) => { const a = w.points[i]; const near = P.find(x => Math.hypot(x.x - a[0], x.y - a[1]) <= x.d / 2); return ` (segment (start ${n(a[0])} ${n(a[1])}) (end ${n(p[0])} ${n(p[1])}) (width ${n(w.width ?? TRACK_W)}) (layer ${w.layer === 'B' ? '"B.Cu"' : '"F.Cu"'}) (net ${near ? netOf(near.key) : 0}) (uuid ${q(uu())}))`; })).join('\n');
  const cp = copper(c); const vias = viasOf(c).map(v => { const pd = P.find(p => cp.comp(p.key) === cp.comp(`v${v.id}`)); return ` (via (at ${n(v.x)} ${n(v.y)}) (size ${n(VIA_D)}) (drill ${n(VIA_DRILL)}) (layers "F.Cu" "B.Cu") (net ${pd ? netOf(pd.key) : 0}) (uuid ${q(uu())}))`; }).join('\n');
  const gn = planeNet(c), gpad = gn ? P.find(p => net(p.key) === gn) : undefined; const e = PLANE_EDGE;
  const zone = gpad ? planeFaces(B).map(face => ` (zone (net ${netOf(gpad.key)}) (net_name ${q('Net-' + netOf(gpad.key))}) (layer "${face}.Cu") (uuid ${q(uu())}) (hatch edge 0.5) (connect_pads (clearance ${n(CLEAR)})) (min_thickness 0.2) (filled_areas_thickness no) (fill yes (thermal_gap ${n(THERMAL_GAP)}) (thermal_bridge_width ${n(THERMAL_W)})) (polygon (pts (xy ${n(e)} ${n(e)}) (xy ${n(B.w - e)} ${n(e)}) (xy ${n(B.w - e)} ${n(B.h - e)}) (xy ${n(e)} ${n(B.h - e)}))))`).join('\n') : '';
  const edge = `(gr_rect (start 0 0) (end ${n(B.w)} ${n(B.h)}) (stroke (width 0.1) (type default)) (fill none) (layer "Edge.Cuts") (uuid ${q(uu())}))`;
  return `(kicad_pcb (version 20240108) (generator "electron_mouvement") (generator_version "0.1")
 (general (thickness 1.6) (legacy_teardrops no))
 (paper "A4")
 (layers (0 "F.Cu" signal) (31 "B.Cu" signal) (32 "B.Adhes" user "B.Adhesive") (33 "F.Adhes" user "F.Adhesive") (36 "B.SilkS" user "B.Silkscreen") (37 "F.SilkS" user "F.Silkscreen") (38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (46 "B.CrtYd" user "B.Courtyard") (47 "F.CrtYd" user "F.Courtyard") (48 "B.Fab" user) (49 "F.Fab" user))
 (setup (pad_to_mask_clearance 0) (pcbplotparams (layerselection 0x00010fc_ffffffff) (outputdirectory "")))
 (net 0 "")
${nets}
${fps}
${mountHoles(B).map((h, i) => ` (footprint "MountingHole:MountingHole_3.2mm_M3" (layer "F.Cu") (uuid "${uu()}") (at ${n(h.x)} ${n(h.y)})
  (property "Reference" "H${i + 1}" (at 0 -4 0) (layer "F.SilkS") (uuid "${uu()}") (effects (font (size 1 1) (thickness 0.15))))
  (pad "" np_thru_hole circle (at 0 0) (size ${n(h.d)} ${n(h.d)}) (drill ${n(h.d)}) (layers "*.Cu" "*.Mask"))
 )`).join('\n')}
${segs}
${vias}
${zone}
 ${edge}
)
`;
}
