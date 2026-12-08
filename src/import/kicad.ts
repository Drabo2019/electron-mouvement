// Import d'un schéma KiCad 6/7/8 (.kicad_sch) vers le modèle du noyau. Les formats sont lus d'après leur spécification publique ; aucun code KiCad (GPL) n'est utilisé.
import type { Circuit, Part, Wire } from '../core/circuit';
import { DSU, bestRotation, railVoltage, snap, type ImportResult } from './common';
import { LIB, NPNS, parseValue, pinPos } from '../core/library';
import { all, find, num, parseSexpr, str, type Node } from './sexpr';

export type { ImportResult };
interface LibPin { unit: number; style: number; x: number; y: number; name: string; number: string }
interface LibSym { pins: LibPin[]; power: boolean }
type Cls = 'resistor' | 'capacitor' | 'led' | 'diode' | 'battery' | 'connector4' | 'dip8' | 'button' | 'npn' | 'motor' | 'relay' | 'GND' | 'PWR' | null;

const MIL = 1 / 0.0254;
const key = (x: number, y: number) => `p:${Math.round(x * 1000)},${Math.round(y * 1000)}`;

function classify(libId: string, power: boolean, value: string): Cls {
  const n = libId.split(':').pop() ?? '';
  if (power || libId.startsWith('power:')) return /^(GND|GNDD|GNDA|GNDPWR|GNDS|Earth|VSS|PE)/i.test(value || n) ? 'GND' : 'PWR';
  if (/^R(_Small|_US)?$/.test(n)) return 'resistor';
  if (/^(C|CP|C_Small|C_Polarized|C_Polarized_US|C_Polarized_Small|CP_Small)$/.test(n)) return 'capacitor';
  if (/^LED(_Small|_ALT)?$/.test(n)) return 'led';
  if (/^D(_Small|_Schottky|_Schottky_Small|_Zener|_Zener_Small|_ALT)?$/.test(n)) return 'diode';
  if (/^(Battery|Battery_Cell|Cell|VDC|V_DC)$/.test(n)) return 'battery';
  if (/^Conn_01x04/.test(n)) return 'connector4';
  if (n === 'DIP8') return 'dip8';
  if (/^Motor(_DC)?$/.test(n)) return 'motor';
  if (/^(Relay_SRD|SANYOU_SRD_Form_C)$/.test(n)) return 'relay';
  if (/^SW_Push/.test(n)) return 'button';
  if (/^(Q_NPN(_[BCE]{3})?|BC54[6-9][ABC]?|2N3904|PN2222A?)$/.test(n)) return 'npn';
  return null;
}

export function importKicadSch(text: string, title = 'Import KiCad'): ImportResult {
  if (text.length > 2_000_000) throw new Error('Fichier trop volumineux (> 2 Mo)');
  if (!/^\s*\(\s*kicad_sch/.test(text)) throw new Error('Fichier .kicad_sch (KiCad 6 ou plus) requis. Les anciens .sch de KiCad 5 ne sont pas lus.');
  const root = parseSexpr(text); const warnings: string[] = [];
  // --- bibliothèque embarquée : géométrie des broches ---
  const libs = new Map<string, LibSym>();
  for (const sym of all(find(root, 'lib_symbols'), 'symbol')) {
    const pins: LibPin[] = [];
    for (const sub of all(sym, 'symbol')) {
      const m = /_(\d+)_(\d+)$/.exec(str(sub[1])); const unit = m ? +m[1] : 0, style = m ? +m[2] : 0;
      for (const p of all(sub, 'pin')) { const at = find(p, 'at'); if (at) pins.push({ unit, style, x: num(at[1]), y: num(at[2]), name: str(find(p, 'name')?.[1]), number: str(find(p, 'number')?.[1]) }); }
    }
    libs.set(str(sym[1]), { pins, power: !!find(sym, 'power') });
  }
  // --- connectivité : fils, jonctions, étiquettes ---
  const dsu = new DSU(); const wires: [number, number, number, number][] = [];
  for (const w of all(root, 'wire')) { const xy = all(find(w, 'pts'), 'xy'); if (xy.length >= 2) { const s: [number, number, number, number] = [num(xy[0][1]), num(xy[0][2]), num(xy[1][1]), num(xy[1][2])]; wires.push(s); dsu.union(key(s[0], s[1]), key(s[2], s[3])); } }
  const onWire = (x: number, y: number) => wires.find(([a, b, c, d]) => { const cross = (c - a) * (y - b) - (d - b) * (x - a); const L = Math.hypot(c - a, d - b) || 1; const t = ((x - a) * (c - a) + (y - b) * (d - b)) / (L * L); return Math.abs(cross) / L < 0.01 && t > 0 && t < 1; });
  const touch = (x: number, y: number) => { const w = onWire(x, y); if (w) dsu.union(key(x, y), key(w[0], w[1])); };
  for (const j of all(root, 'junction')) { const at = find(j, 'at'); if (at) touch(num(at[1]), num(at[2])); }
  for (const tag of ['label', 'global_label', 'hierarchical_label']) for (const l of all(root, tag)) { const at = find(l, 'at'); if (at) { touch(num(at[1]), num(at[2])); dsu.union(key(num(at[1]), num(at[2])), 'n:' + str(l[1])); } }
  if (all(root, 'sheet').length) warnings.push('Feuilles hiérarchiques ignorées (seule la feuille racine est importée).');

  // --- symboles ---
  const parts: Part[] = []; const pinRefs: { k: string; part: number; pin: string }[] = []; let nextId = 1, skipped = 0;
  const gndKeys: string[] = []; const rails = new Map<string, string[]>(); // nom → clés de broches
  const used = new Set<string>();
  for (const s of all(root, 'symbol')) {
    const libId = str(find(s, 'lib_id')?.[1]); if (!libId) continue;
    const at = find(s, 'at'); const x = num(at?.[1]), y = num(at?.[2]), rot = num(at?.[3]);
    const mirror = str(find(s, 'mirror')?.[1]); const unit = num(find(s, 'unit')?.[1], 1);
    const props: Record<string, string> = {}; for (const p of all(s, 'property')) props[str(p[1])] = str(p[2]);
    const lib = libs.get(libId); const ref = props.Reference ?? '?', value = props.Value ?? '';
    const cls = classify(libId, lib?.power ?? false, value);
    const pinsAbs = (lib?.pins ?? []).filter(p => (p.unit === 0 || p.unit === unit) && (p.style === 0 || p.style === 1)).map(p => {
      const a = rot * Math.PI / 180, c = Math.round(Math.cos(a) * 1e6) / 1e6, sn = Math.round(Math.sin(a) * 1e6) / 1e6;
      let rx = p.x * c - p.y * sn, ry = p.x * sn + p.y * c; if (mirror === 'x') ry = -ry; if (mirror === 'y') rx = -rx;
      return { ...p, ax: x + rx, ay: y - ry };
    });
    if (cls === 'PWR' && /^PWR_FLAG$/i.test(value || ref)) continue; // simple drapeau ERC, pas une source
    if (cls === 'GND' || cls === 'PWR') { const p0 = pinsAbs[0]; if (!p0) continue; touch(p0.ax, p0.ay); const k = key(p0.ax, p0.ay); const name = value || ref; dsu.union(k, 'n:' + name); (cls === 'GND' ? gndKeys : (rails.get(name) ?? rails.set(name, []).get(name)!)).push(k); continue; }
    if (ref.startsWith('#')) continue;
    if (!cls) { skipped++; warnings.push(`${ref} (${libId}) non simulable : ignoré.`); continue; }
    const want = Object.keys(LIB[cls].pins).length;
    if (pinsAbs.length !== want) { skipped++; warnings.push(`${ref} : ${pinsAbs.length} broches, ${want} attendues : ignoré.`); continue; }
    // correspondance des broches
    const byName = (re: RegExp) => pinsAbs.find(p => re.test(p.name));
    const sorted = [...pinsAbs].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
    const map: Record<string, typeof pinsAbs[number]> = {};
    if (cls === 'led' || cls === 'diode') { map.A = byName(/^A$/i) ?? sorted[1]; map.K = byName(/^K$/i) ?? sorted[0]; if (map.A === map.K) { map.A = sorted[1]; map.K = sorted[0]; } }
    else if (cls === 'battery') { map['+'] = byName(/^\+$/) ?? sorted[0]; map['-'] = byName(/^-$/) ?? sorted[1]; if (map['+'] === map['-']) { map['+'] = sorted[0]; map['-'] = sorted[1]; } }
    else if (cls === 'npn') {
      const order = /Q_NPN_([BCE]{3})$/.exec(libId)?.[1]; // anciens symboles : broches sans nom, l'ordre est dans le nom du symbole
      for (const [i, pin] of ['B', 'C', 'E'].entries()) map[pin] = byName(new RegExp(`^${pin}$`, 'i')) ?? sorted[order ? order.indexOf(pin) : i];
    }
    else if (cls === 'relay') ['COM', 'A1', 'NO', 'NC', 'A2'].forEach((pin, i) => { map[pin] = sorted[i]; });
    else sorted.forEach((kp, i) => { map[String(i + 1)] = kp; });
    if (/Zener/.test(libId)) warnings.push(`${ref} : diode Zener approximée par une diode normale.`);
    // propriétés
    const d = LIB[cls]; const p: Record<string, string> = {};
    if (cls === 'led') p.color = ['Green', 'Yellow', 'Orange', 'Blue', 'White'].find(c => value.toLowerCase().includes(c.toLowerCase())) ?? 'Red';
    else if (cls === 'npn') {
      const order = ['B', 'C', 'E'].sort((a, b) => map[a].number.localeCompare(map[b].number)).join('');
      p.model = NPNS[value]?.order === order ? value : order === 'EBC' ? '2N3904' : 'BC547';
      if (NPNS[value]?.order !== order) warnings.push(`${ref} : transistor « ${value} » traité comme ${p.model} ; vérifiez le brochage avant de câbler.`);
    }
    else if (!d.prop) { /* bouton : aucune valeur */ }
    else if (d.prop === 'model') p.model = value || d.def;
    else { if (Number.isNaN(parseValue(value))) { warnings.push(`${ref} : valeur « ${value} » illisible, ${d.def} utilisée.`); p[d.prop] = d.def; } else p[d.prop] = value; }
    // position / rotation : on choisit la rotation dont les broches collent à celles de KiCad
    const cx = x * MIL, cy = y * MIL; let label = ref; if (!label || label === '?' || used.has(label)) label = d.prefix + (parts.length + 1); used.add(label);
    const best = bestRotation(cls, Object.fromEntries(Object.entries(map).map(([n, kp]) => [n, [kp.ax * MIL - cx, kp.ay * MIL - cy] as [number, number]])));
    const part: Part = { id: nextId++, type: cls, label, props: p, views: { schematic: { at: [snap(cx), snap(cy)], rot: best } } };
    parts.push(part);
    for (const [n, kp] of Object.entries(map)) { touch(kp.ax, kp.ay); pinRefs.push({ k: key(kp.ax, kp.ay), part: part.id, pin: n }); }
  }
  // --- masses et rails d'alimentation ---
  const addPart = (type: string, label: string, props: Record<string, string>, at: [number, number]) => { const p: Part = { id: nextId++, type, label, props, views: { schematic: { at: [snap(at[0]), snap(at[1])], rot: 0 } } }; parts.push(p); return p; };
  const coord = (k: string): [number, number] => { const [a, b] = k.slice(2).split(',').map(Number); return [a / 1000 * MIL, b / 1000 * MIL]; };
  let gndPart: Part | undefined; const groundRoots = new Set(gndKeys.map(k => dsu.find(k)));
  for (const r of groundRoots) { const g = addPart('ground', 'GND' + (groundRoots.size > 1 && gndPart ? parts.length : ''), {}, coord(gndKeys.find(k => dsu.find(k) === r)!)); gndPart ??= g; pinRefs.push({ k: gndKeys.find(k => dsu.find(k) === r)!, part: g.id, pin: 'G' }); }
  let noGndLinked = false;
  for (const [name, ks] of rails) {
    let v = railVoltage(name); if (v === null) { if (/^(VCC|VDD|VBUS)$/i.test(name)) { v = name.toUpperCase() === 'VDD' ? 3.3 : 5; warnings.push(`Rail ${name} sans valeur : ${v} V supposés.`); } else { warnings.push(`Rail ${name} : tension inconnue, aucune source ajoutée.`); continue; } }
    if (!gndPart) { gndPart = addPart('ground', 'GND', {}, [0, 1200]); }
    const [x, y] = coord(ks[0]); const b = addPart('battery', 'V' + name.replace(/\W/g, ''), { voltage: v + 'V' }, [x - 600, y + 200]);
    pinRefs.push({ k: ks[0], part: b.id, pin: '+' });
    pinRefs.push({ k: gndKeys[0] ?? 'g:none', part: b.id, pin: '-' });
    if (!gndKeys.length && !noGndLinked) { noGndLinked = true; pinRefs.push({ k: 'g:none', part: gndPart.id, pin: 'G' }); }
  }
  // --- nets → fils (chaînes de broche à broche) ---
  const nets = new Map<string, { part: number; pin: string }[]>();
  for (const r of pinRefs) { const root_ = dsu.find(r.k); (nets.get(root_) ?? nets.set(root_, []).get(root_)!).push({ part: r.part, pin: r.pin }); }
  const wiresOut: Wire[] = [];
  for (const list of nets.values()) for (let i = 1; i < list.length; i++) {
    const A = parts.find(p => p.id === list[i - 1].part)!, B = parts.find(p => p.id === list[i].part)!;
    wiresOut.push({ id: nextId++, view: 'schematic', points: [pinPos(A, list[i - 1].pin) ?? [0, 0], pinPos(B, list[i].pin) ?? [0, 0]], from: list[i - 1], to: list[i] });
  }
  const circuit: Circuit = { format: 'electronmouvement', version: 1, title, notes: 'Importé depuis KiCad', parts, wires: wiresOut, nextId };
  return { circuit, warnings, stats: { imported: parts.length, skipped, nets: nets.size } };
}
