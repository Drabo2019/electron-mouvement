// Export vers KiCad 8 (.kicad_sch). Format écrit d'après sa spécification publique ; symboles dessinés ici (aucun code ni symbole KiCad).
import type { Circuit } from '../core/circuit';
import { LIB, pinPos } from '../core/library';

const MM = 0.0254; // 1 mil
const n = (v: number) => String(+(v * MM).toFixed(4));
const q = (s: string) => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
let seq = 0;
const uuid = () => { const h = (seq++).toString(16).padStart(12, '0'); return `00000000-0000-4000-8000-${h}`; };

// Symboles : pins (nom, numéro, position mils y-bas, angle KiCad vers le corps), corps en mm.
const SYM: Record<string, { id: string; ref: string; body: string; pins: Record<string, [string, string, number]>; power?: boolean }> = {
  resistor: { id: 'EM:R', ref: 'R', body: '(rectangle (start -2.54 -1.016) (end 2.54 1.016) (stroke (width 0.254) (type default)) (fill (type none)))', pins: { '1': ['1', '1', 0], '2': ['2', '2', 180] } },
  capacitor: { id: 'EM:C', ref: 'C', body: '(polyline (pts (xy -0.508 -2.032) (xy -0.508 2.032)) (stroke (width 0.254) (type default)) (fill (type none))) (polyline (pts (xy 0.508 -2.032) (xy 0.508 2.032)) (stroke (width 0.254) (type default)) (fill (type none)))', pins: { '1': ['1', '1', 0], '2': ['2', '2', 180] } },
  led: { id: 'EM:LED', ref: 'D', body: '(polyline (pts (xy -1.27 -1.27) (xy -1.27 1.27) (xy 1.27 0) (xy -1.27 -1.27)) (stroke (width 0.254) (type default)) (fill (type none))) (polyline (pts (xy 1.27 -1.27) (xy 1.27 1.27)) (stroke (width 0.254) (type default)) (fill (type none)))', pins: { A: ['A', '2', 0], K: ['K', '1', 180] } },
  diode: { id: 'EM:D', ref: 'D', body: '(polyline (pts (xy -1.27 -1.27) (xy -1.27 1.27) (xy 1.27 0) (xy -1.27 -1.27)) (stroke (width 0.254) (type default)) (fill (type none))) (polyline (pts (xy 1.27 -1.27) (xy 1.27 1.27)) (stroke (width 0.254) (type default)) (fill (type none)))', pins: { A: ['A', '2', 0], K: ['K', '1', 180] } },
  battery: { id: 'EM:Battery', ref: 'BT', body: '(polyline (pts (xy -2.032 -0.762) (xy 2.032 -0.762)) (stroke (width 0.508) (type default)) (fill (type none))) (polyline (pts (xy -1.016 0.762) (xy 1.016 0.762)) (stroke (width 0.508) (type default)) (fill (type none)))', pins: { '+': ['+', '1', 270], '-': ['-', '2', 90] } },
  ground: { id: 'EM:GND', ref: '#PWR', body: '(polyline (pts (xy 0 0) (xy 0 -1.27) (xy 1.27 -1.27) (xy 0 -2.54) (xy -1.27 -1.27) (xy 0 -1.27)) (stroke (width 0.152) (type default)) (fill (type none)))', pins: { G: ['GND', '1', 270] }, power: true },
};
const prop = (name: string, val: string, x: number, y: number, hide = false) => `(property ${q(name)} ${q(val)} (at ${x} ${y} 0) (effects (font (size 1.27 1.27))${hide ? ' (hide yes)' : ''}))`;

function libSymbol(type: string): string {
  const s = SYM[type], d = LIB[type]; const short = s.id.split(':')[1];
  const pins = Object.entries(s.pins).map(([k, [name, num, ang]]) => {
    const [x, y] = d.pins[k]; // mils, y vers le bas → y vers le haut dans la bibliothèque
    const len = s.power ? 0 : 2.54;
    return `(pin ${'passive'} line (at ${n(x)} ${n(-y)} ${ang}) (length ${len}) ${s.power ? '(hide yes) ' : ''}(name ${q(name)} (effects (font (size 1.27 1.27)))) (number ${q(num)} (effects (font (size 1.27 1.27)))))`;
  }).join('\n   ');
  return `  (symbol ${q(s.id)} ${s.power ? '(power) ' : ''}(pin_names (offset 0)) (exclude_from_sim no) (in_bom ${s.power ? 'no' : 'yes'}) (on_board ${s.power ? 'no' : 'yes'})
   ${prop('Reference', s.ref, 0, -3.81, s.power)} ${prop('Value', short, 0, 3.81)} ${prop('Footprint', '', 0, 0, true)} ${prop('Datasheet', '', 0, 0, true)}
   (symbol ${q(short + '_0_1')} ${s.body})
   (symbol ${q(short + '_1_1')}
   ${pins})
  )`;
}

export function exportKicadSch(c: Circuit): { text: string; warnings: string[] } {
  seq = 1; const warnings: string[] = [];
  const parts = c.parts.filter(p => p.views.schematic && SYM[p.type]);
  const skipped = c.parts.length - parts.length;
  if (skipped) warnings.push(`${skipped} pièce(s) hors bibliothèque non exportée(s).`);
  const used = [...new Set(parts.map(p => p.type))];
  const rootId = uuid(); let pwr = 0; const inst: string[] = [];
  for (const p of parts) {
    const s = SYM[p.type], d = LIB[p.type], v = p.views.schematic!; const [x, y] = v.at;
    const ang = (360 - (((v.rot ?? 0) % 360) + 360) % 360) % 360;
    const ref = s.power ? `#PWR0${String(++pwr).padStart(2, '0')}` : p.label;
    const val = s.power ? 'GND' : (d.prop && p.props[d.prop]) || d.def || s.id.split(':')[1];
    const pinLines = Object.values(s.pins).map(([, num]) => `(pin ${q(num)} (uuid ${q(uuid())}))`).join(' ');
    inst.push(`  (symbol (lib_id ${q(s.id)}) (at ${n(x)} ${n(y)} ${ang}) (unit 1) (exclude_from_sim no) (in_bom ${s.power ? 'no' : 'yes'}) (on_board ${s.power ? 'no' : 'yes'}) (dnp no) (uuid ${q(uuid())})
   ${prop('Reference', ref, +(x * MM + 2.54).toFixed(3) * 1, +(y * MM - 3.81).toFixed(3) * 1, s.power)} ${prop('Value', val, +(x * MM + 2.54).toFixed(3) * 1, +(y * MM + 3.81).toFixed(3) * 1)} ${prop('Footprint', '', 0, 0, true)} ${prop('Datasheet', '', 0, 0, true)}
   ${pinLines}
   (instances (project ${q(c.title || 'circuit')} (path ${q('/' + rootId)} (reference ${q(ref)}) (unit 1)))))`);
  }
  // fils (segments) + jonctions
  const segs: [number, number, number, number][] = [];
  for (const w of c.wires) if (w.view === 'schematic') for (let i = 1; i < w.points.length; i++) { const [a, b] = w.points[i - 1], [e, f] = w.points[i]; if (a !== e || b !== f) segs.push([a, b, e, f]); }
  const wires = segs.map(([a, b, e, f]) => `  (wire (pts (xy ${n(a)} ${n(b)}) (xy ${n(e)} ${n(f)})) (stroke (width 0) (type default)) (uuid ${q(uuid())}))`);
  const cnt = new Map<string, number>(); const bump = (x: number, y: number) => cnt.set(x + ',' + y, (cnt.get(x + ',' + y) ?? 0) + 1);
  for (const [a, b, e, f] of segs) { bump(a, b); bump(e, f); }
  for (const p of parts) for (const k of Object.keys(LIB[p.type].pins)) { const pp = pinPos(p, k); if (pp) bump(pp[0], pp[1]); }
  const mid = (x: number, y: number) => segs.some(([a, b, e, f]) => (a === e && x === a && y > Math.min(b, f) && y < Math.max(b, f)) || (b === f && y === b && x > Math.min(a, e) && x < Math.max(a, e)));
  const junctions = [...cnt].filter(([k, v]) => { const [x, y] = k.split(',').map(Number); return v >= 3 || (v >= 2 && mid(x, y)); })
    .map(([k]) => { const [x, y] = k.split(',').map(Number); return `  (junction (at ${n(x)} ${n(y)}) (diameter 0) (color 0 0 0 0) (uuid ${q(uuid())}))`; });
  const text = `(kicad_sch (version 20231120) (generator "electron_mouvement") (generator_version "0.1") (uuid ${q(rootId)}) (paper "A4")
 (title_block (title ${q(c.title || 'Circuit')}) (comment 1 "Exporté par Électron Mouvement"))
 (lib_symbols
${used.map(libSymbol).join('\n')}
 )
${junctions.join('\n')}
${wires.join('\n')}
${inst.join('\n')}
 (sheet_instances (path "/" (page "1")))
)
`;
  return { text, warnings };
}
