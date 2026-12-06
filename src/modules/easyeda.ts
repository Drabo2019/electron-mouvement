// Module optionnel : import de schémas EasyEDA (Standard, JSON). Format observé sur un vrai projet exporté ;
// unités : 1 unité = 10 mils. Les broches ont des coordonnées absolues dans le fichier.
import type { Circuit, Part } from '../core/circuit';
import { LIB, parseValue } from '../core/library';
import { DSU, bestRotation, chainWires, isGround, railVoltage, snap, type ImportResult } from '../import/common';

export const meta = { id: 'easyeda', name: 'Import EasyEDA (JSON)', version: '1.0.0', license: 'MIT' };
const U = 10; // mils par unité
const key = (x: number, y: number) => `p:${Math.round(x * 100)},${Math.round(y * 100)}`;
interface Pin { num: string; name: string; x: number; y: number }
interface Comp { x: number; y: number; attrs: Record<string, string>; value: string; ref: string; pins: Pin[] }

function parseLib(s: string): Comp {
  const blocks = s.split('#@$'); const h = blocks[0].split('~');
  const a = (h[3] ?? '').split('`'); const attrs: Record<string, string> = {}; for (let i = 0; i + 1 < a.length; i += 2) attrs[a[i]] = a[i + 1];
  const comp: Comp = { x: +h[1], y: +h[2], attrs, value: '', ref: '', pins: [] };
  for (const b of blocks.slice(1)) {
    const f = b.split('~');
    if (f[0] === 'T') { const t = f[f.indexOf('comment') + 1] ?? ''; if (f[1] === 'N') comp.value = t; else if (f[1] === 'P') comp.ref = t; }
    else if (f[0] === 'P') { const g = b.split('^^'); const name = (g[3] ?? '').split('~')[4] ?? ''; const x = +f[4], y = +f[5]; if (Number.isFinite(x) && Number.isFinite(y)) comp.pins.push({ num: f[3], name, x, y }); }
  }
  return comp;
}
const shapesOf = (j: any): string[][] => {
  if (Array.isArray(j?.schematics)) return j.schematics.map((s: any) => s?.dataStr?.shape).filter(Array.isArray);
  if (Array.isArray(j?.shape)) return [j.shape]; if (Array.isArray(j?.dataStr?.shape)) return [j.dataStr.shape];
  if (Array.isArray(j)) return j.flatMap(shapesOf); return [];
};
function classify(c: Comp): 'resistor' | 'capacitor' | 'led' | 'diode' | 'battery' | null {
  const sp = (c.attrs.spicePre ?? '').toUpperCase(), ref = c.ref.toUpperCase(), pkg = (c.attrs.package ?? '') + ' ' + c.value;
  if (sp === 'R' || (!sp && /^R\d/.test(ref))) return 'resistor';
  if (sp === 'C' || (!sp && /^C\d/.test(ref))) return 'capacitor';
  if (sp === 'D' || /^(LED|D)\d/.test(ref)) { if (/led/i.test(pkg) || /^LED/.test(ref)) return 'led'; if (/oled|display|conn/i.test(pkg)) return null; return 'diode'; }
  if (sp === 'V' || /^(BT|BAT|V)\d/.test(ref)) return 'battery';
  return null;
}

export function importEasyEda(text: string, title = 'Import EasyEDA'): ImportResult {
  if (text.length > 5_000_000) throw new Error('Fichier trop volumineux (> 5 Mo)');
  let j: unknown; try { j = JSON.parse(text); } catch { throw new Error('Fichier EasyEDA JSON invalide'); }
  const sheets = shapesOf(j); if (!sheets.length) throw new Error("Aucun schéma trouvé : exportez le schéma EasyEDA Standard en JSON.");
  const warnings: string[] = []; if (sheets.length > 1) warnings.push(`${sheets.length} feuilles : seule la première est importée.`);
  const shape = sheets[0]; const dsu = new DSU(); const segs: [number, number, number, number][] = [];
  const onSeg = (x: number, y: number) => segs.find(([a, b, c, d]) => { const L = Math.hypot(c - a, d - b) || 1; const t = ((x - a) * (c - a) + (y - b) * (d - b)) / (L * L); return Math.abs((c - a) * (y - b) - (d - b) * (x - a)) / L < 0.01 && t > 0 && t < 1; });
  const touch = (x: number, y: number) => { const s = onSeg(x, y); if (s) dsu.union(key(x, y), key(s[0], s[1])); };
  const counts: Record<string, number> = {};
  for (const s of shape) { const tag = s.split('~', 1)[0]; counts[tag] = (counts[tag] ?? 0) + 1;
    if (tag === 'W') { const pts = (s.split('~')[1] ?? '').trim().split(/\s+/).map(Number); for (let i = 0; i + 3 < pts.length; i += 2) { segs.push([pts[i], pts[i + 1], pts[i + 2], pts[i + 3]]); dsu.union(key(pts[i], pts[i + 1]), key(pts[i + 2], pts[i + 3])); } } }
  for (const s of shape) { const f = s.split('~'); if (f[0] === 'J') touch(+f[1], +f[2]); }
  if (counts.N) warnings.push(`${counts.N} étiquette(s) de réseau (N) non lues : des connexions peuvent manquer.`);

  const parts: Part[] = []; const pinRefs: { k: string; part: number; pin: string }[] = []; const nextId = { v: 1 }; let skipped = 0;
  const gndKeys: string[] = []; const rails = new Map<string, string[]>(); const used = new Set<string>();
  for (const s of shape) {
    if (s.startsWith('F~')) { // symbole d'alimentation / masse
      const g = s.split('^^'); const h = g[0].split('~'); const x = +h[2], y = +h[3]; const name = (g[2] ?? '').split('~')[0] || (h[1] ?? '').replace(/^part_netLabel_/, '');
      touch(x, y); const k = key(x, y); dsu.union(k, 'n:' + name.toUpperCase());
      if (isGround(name)) gndKeys.push(k); else (rails.get(name) ?? rails.set(name, []).get(name)!).push(k); continue;
    }
    if (!s.startsWith('LIB~')) continue;
    const c = parseLib(s); if (!c.pins.length) continue; const cls = classify(c);
    const name = c.ref || c.value || 'composant';
    if (!cls) { skipped++; warnings.push(`${name} (${c.attrs.package ?? 'inconnu'}) non simulable : ignoré.`); continue; }
    if (c.pins.length !== 2) { skipped++; warnings.push(`${name} : ${c.pins.length} broches, 2 attendues : ignoré.`); continue; }
    const sorted = [...c.pins].sort((a, b) => a.num.localeCompare(b.num, undefined, { numeric: true })); const find = (re: RegExp) => c.pins.find(p => re.test(p.name));
    const map: Record<string, Pin> = {};
    if (cls === 'led' || cls === 'diode') { map.A = find(/^(A|\+|anode)$/i) ?? sorted[1]; map.K = find(/^(K|C|-|cathode)$/i) ?? sorted[0]; if (map.A === map.K) { map.A = sorted[1]; map.K = sorted[0]; } if (!find(/^(A|\+|anode)$/i)) warnings.push(`${name} : polarité supposée (broche 2 = anode), à vérifier.`); }
    else if (cls === 'battery') { map['+'] = find(/^\+/) ?? sorted[0]; map['-'] = find(/^-/) ?? sorted[1]; if (map['+'] === map['-']) { map['+'] = sorted[0]; map['-'] = sorted[1]; } }
    else { map['1'] = sorted[0]; map['2'] = sorted[1]; }
    const d = LIB[cls]; const props: Record<string, string> = {};
    if (cls === 'led') props.color = ['Green', 'Yellow', 'Orange', 'Blue', 'White'].find(x => (c.attrs.package + c.value).toLowerCase().includes(x.toLowerCase())) ?? 'Red';
    else if (cls === 'diode') props.model = c.value || d.def;
    else if (Number.isNaN(parseValue(c.value))) { warnings.push(`${name} : valeur « ${c.value} » illisible, ${d.def} utilisée.`); props[d.prop] = d.def; } else props[d.prop] = c.value;
    // centre = milieu des deux broches ; rotation ajustée sur les positions des broches
    const [p1, p2] = Object.values(map); const cx = (p1.x + p2.x) / 2 * U, cy = (p1.y + p2.y) / 2 * U;
    let label = c.ref || d.prefix + (parts.length + 1); if (used.has(label)) label = d.prefix + (parts.length + 1); used.add(label);
    const rot = bestRotation(cls, Object.fromEntries(Object.entries(map).map(([n, p]) => [n, [p.x * U - cx, p.y * U - cy] as [number, number]])));
    const part: Part = { id: nextId.v++, type: cls, label, props, views: { schematic: { at: [snap(cx), snap(cy)], rot } } }; parts.push(part);
    for (const [n, p] of Object.entries(map)) { touch(p.x, p.y); pinRefs.push({ k: key(p.x, p.y), part: part.id, pin: n }); }
  }
  const add = (type: string, label: string, props: Record<string, string>, x: number, y: number) => { const p: Part = { id: nextId.v++, type, label, props, views: { schematic: { at: [snap(x), snap(y)], rot: 0 } } }; parts.push(p); return p; };
  const xy = (k: string): [number, number] => { const [a, b] = k.slice(2).split(',').map(Number); return [a / 100 * U, b / 100 * U]; };
  let gnd: Part | undefined; const roots = new Map<string, string>(); gndKeys.forEach(k => roots.has(dsu.find(k)) || roots.set(dsu.find(k), k));
  for (const k of roots.values()) { const g = add('ground', 'GND' + (gnd ? parts.length : ''), {}, ...xy(k)); gnd ??= g; pinRefs.push({ k, part: g.id, pin: 'G' }); }
  let orphanGnd = false;
  for (const [name, ks] of rails) {
    let v = railVoltage(name); if (v === null) { if (/^(VCC|VDD|VBUS)$/i.test(name)) { v = /VDD/i.test(name) ? 3.3 : 5; warnings.push(`Rail ${name} sans valeur : ${v} V supposés.`); } else { warnings.push(`Rail ${name} : tension inconnue, aucune source ajoutée.`); continue; } }
    if (!gnd) gnd = add('ground', 'GND', {}, 0, 1200);
    const [x, y] = xy(ks[0]); const b = add('battery', 'V' + name.replace(/\W/g, ''), { voltage: v + 'V' }, x - 600, y + 200);
    pinRefs.push({ k: ks[0], part: b.id, pin: '+' }); pinRefs.push({ k: gndKeys[0] ?? 'g:none', part: b.id, pin: '-' });
    if (!gndKeys.length && !orphanGnd) { orphanGnd = true; pinRefs.push({ k: 'g:none', part: gnd.id, pin: 'G' }); }
  }
  const nets = new Map<string, { part: number; pin: string }[]>();
  for (const r of pinRefs) { const k = dsu.find(r.k); (nets.get(k) ?? nets.set(k, []).get(k)!).push({ part: r.part, pin: r.pin }); }
  const wires = chainWires(nets.values(), parts, nextId);
  const circuit: Circuit = { format: 'electronmouvement', version: 1, title, notes: 'Importé depuis EasyEDA', parts, wires, nextId: nextId.v };
  return { circuit, warnings, stats: { imported: parts.length, skipped, nets: nets.size } };
}
