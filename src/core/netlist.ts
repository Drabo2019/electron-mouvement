// Circuit en texte : un format court qu'on peut copier dans un forum, un Discord ou un tutoriel, puis recoller ici.
// Sert aussi de langage commun aux projets guidés et aux imports (Wokwi, programme collé).
//
//   title: LED avec pile            titre (facultatif)
//   V1 battery 9V @0,400            pièce : ÉTIQUETTE TYPE [valeur] [clé=valeur…] [@x,y[,rotation]]
//   R1.2 LED1.A via 400,200         liaison : BROCHE BROCHE [via x,y x,y…]   (une masse s'écrit sans broche : GND1)
//   @code UNO1 … @end               programme C++ de la carte ; @py pour MicroPython
//   # commentaire
import { BOARDS } from './boards';
import { addPart, type Circuit, type Part, type Wire } from './circuit';
import { LIB, canonPin, pinPos, spot } from './library';

const MAX_PARTS = 200;
type Pt = [number, number];
export interface PartSpec { label: string; type: string; props: Record<string, string>; at?: Pt; rot?: number }
export interface LinkSpec { a: string; b: string; via?: Pt[] }
export interface NetSpec { title?: string; parts: PartSpec[]; links: LinkSpec[]; code: Record<string, { lang: 'cpp' | 'py'; text: string }> }

// Mots séparés par des espaces ; un guillemet protège les espaces, y compris au milieu d'un mot (title="Op-Amp (generic)").
const words = (line: string): string[] => [...line.matchAll(/(?:[^\s"]|"[^"]*")+|""/g)].map(m => /^"[^"]*"$/.test(m[0]) ? m[0].slice(1, -1) : m[0].replace(/"/g, ''));
const pt = (s: string): Pt => { const [x, y] = s.split(',').map(Number); if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`Coordonnées invalides : « ${s} ».`); return [x, y]; };

export function parseNetlist(text: string): NetSpec {
  const spec: NetSpec = { parts: [], links: [], code: {} };
  const lines = text.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim(); if (!raw || raw.startsWith('#') || raw.startsWith('//')) continue;
    const fail = (why: string) => new Error(`Ligne ${i + 1} : ${why}`);
    if (/^title\s*:/i.test(raw)) { spec.title = raw.replace(/^title\s*:\s*/i, '').trim(); continue; }
    const code = /^@(code|py)\s+(\S+)\s*$/i.exec(raw);
    if (code) {
      const body: string[] = []; let closed = false;
      for (i++; i < lines.length; i++) { if (/^@end\s*$/i.test(lines[i].trim())) { closed = true; break; } body.push(lines[i]); }
      if (!closed) throw fail(`@${code[1]} sans @end.`);
      spec.code[code[2]] = { lang: code[1].toLowerCase() === 'py' ? 'py' : 'cpp', text: body.join('\n') + '\n' }; continue;
    }
    const w = words(raw);
    if (w[0] === 'via' || w[0] === '@') throw fail('instruction inattendue.');
    const isRef = (s: string) => /^[^\s.@]+(\.[^\s]+)?$/.test(s);
    if (w.length >= 2 && w[0].includes('.') && isRef(w[1]) && (w.length === 2 || w[2] === 'via')) { // liaison entre deux broches
      const via = w[2] === 'via' ? w.slice(3).map(pt) : undefined; spec.links.push({ a: w[0], b: w[1], via }); continue;
    }
    if (w.length === 2 && isRef(w[1]) && !Object.hasOwn(LIB, w[1])) { spec.links.push({ a: w[0], b: w[1] }); continue; } // masse sans broche : « GND1 R1.1 »
    // pièce
    const [label, type, ...rest] = w;
    if (!type) throw fail(`« ${raw} » : il manque le type de la pièce (ex. R1 resistor 470).`);
    if (label.includes('.')) throw fail(`l'étiquette « ${label} » ne peut pas contenir de point.`);
    if (!Object.hasOwn(LIB, type)) throw fail(`type inconnu « ${type} ». Types : ${Object.keys(LIB).join(', ')}.`);
    const part: PartSpec = { label, type, props: {} };
    for (const tok of rest) {
      if (tok.startsWith('@')) { const [x, y, r] = tok.slice(1).split(',').map(Number); if (![x, y].every(Number.isFinite)) throw fail(`position invalide « ${tok} ».`); part.at = [x, y]; if (r !== undefined && Number.isFinite(r)) part.rot = r; }
      else if (tok.includes('=')) { const k = tok.slice(0, tok.indexOf('=')); part.props[k] = tok.slice(k.length + 1); }
      else if (LIB[type].prop && !(LIB[type].prop in part.props)) part.props[LIB[type].prop] = tok;
      else throw fail(`« ${tok} » n'est pas reconnu pour ${label}.`);
    }
    spec.parts.push(part);
  }
  return spec;
}

// Construit le circuit : pièces sans position placées comme dans l'assistant, fils coudés à angle droit.
export function buildCircuit(spec: NetSpec): { circuit: Circuit; warnings: string[] } {
  const warnings: string[] = [];
  if (spec.parts.length > MAX_PARTS) throw new Error(`Trop de pièces (${spec.parts.length}, maximum ${MAX_PARTS}).`);
  let c: Circuit = { format: 'electronmouvement', version: 1, title: spec.title || 'Circuit importé', parts: [], wires: [], nextId: 1 };
  const seen = new Set<string>();
  for (const s of spec.parts) {
    if (seen.has(s.label)) throw new Error(`Étiquette « ${s.label} » en double.`); seen.add(s.label);
    const d = LIB[s.type]; const props = { ...(d.prop && d.def ? { [d.prop]: d.def } : {}), ...s.props };
    c = addPart(c, s.type, s.label, props, s.at ?? spot(c, s.type));
    if (s.rot) c.parts[c.parts.length - 1].views.schematic!.rot = s.rot;
  }
  const ref = (s: string) => {
    const [label, pin0] = s.split('.'); const p = c.parts.find(x => x.label === label);
    if (!p) throw new Error(`Pièce inconnue « ${label} » dans la liaison « ${s} ».`);
    const pin = pin0 ?? (p.type === 'ground' ? 'G' : '');
    if (!pin) throw new Error(`Broche manquante : écrivez ${label}.<broche> (broches de ${p.type} : ${Object.keys(LIB[p.type].pins).join(', ')}).`);
    const real = canonPin(p.type, pin);
    if (!Object.hasOwn(LIB[p.type].pins, real)) throw new Error(`Broche inconnue « ${s} ». Broches de ${label} : ${Object.keys(LIB[p.type].pins).join(', ')}.`);
    return { part: p, pin: real };
  };
  const wires: Wire[] = []; let id = c.nextId;
  for (const l of spec.links) {
    const A = ref(l.a), B = ref(l.b); const a = pinPos(A.part, A.pin)!, b = pinPos(B.part, B.pin)!;
    const mid: Pt[] = l.via ?? (a[0] === b[0] || a[1] === b[1] ? [] : [[b[0], a[1]]]);
    wires.push({ id: id++, view: 'schematic', points: [a, ...mid, b], from: { part: A.part.id, pin: A.pin }, to: { part: B.part.id, pin: B.pin } });
  }
  c = { ...c, wires, nextId: id };
  for (const [label, src] of Object.entries(spec.code)) {
    const p = c.parts.find(x => x.label === label);
    if (!p || !BOARDS[p.type]) { warnings.push(`Programme ignoré : « ${label} » n'est pas une carte programmable.`); continue; }
    if (src.lang === 'py' && !BOARDS[p.type].py) { warnings.push(`${label} (${BOARDS[p.type].name}) n'accepte pas MicroPython : programme ignoré.`); continue; }
    p.props = { ...p.props, lang: src.lang, [src.lang === 'py' ? 'py' : 'code']: src.text };
  }
  return { circuit: c, warnings };
}

export const fromNetlist = (text: string) => buildCircuit(parseNetlist(text));

// Inverse : le montage actuel en texte (schéma seulement ; les autres vues se recalculent à l'ouverture).
export function toNetlist(c: Circuit): string {
  const out = ['# Électron Mouvement — circuit en texte (collez-le dans Projets ▸ Importer)', `title: ${c.title}`];
  const num = (n: number) => Math.round(n);
  for (const p of c.parts) {
    const d = LIB[p.type]; if (!d) continue; const v = p.views.schematic; const q = (s: string) => /[\s"]/.test(s) || s === '' ? `"${s.replace(/"/g, '')}"` : s;
    const extra = Object.entries(p.props).filter(([k, val]) => k !== d.prop && !['code', 'py', 'fw', 'fwName', 'fwId', 'lang'].includes(k) && val !== '').map(([k, val]) => `${k}=${q(val)}`);
    const main = d.prop && p.props[d.prop] ? [q(p.props[d.prop])] : [];
    out.push([p.label, p.type, ...main, ...extra, v ? `@${num(v.at[0])},${num(v.at[1])}${v.rot ? ',' + v.rot : ''}` : ''].filter(Boolean).join(' '));
  }
  const name = (e: { part: number; pin: string }) => { const p = c.parts.find(x => x.id === e.part)!; return p.type === 'ground' ? p.label : `${p.label}.${e.pin}`; };
  for (const w of c.wires) {
    if (w.view !== 'schematic' || !w.from || !w.to || !c.parts.some(p => p.id === w.from!.part) || !c.parts.some(p => p.id === w.to!.part)) continue;
    const a = w.points[0], b = w.points[w.points.length - 1], bends = w.points.slice(1, -1);
    const dflt = a[0] === b[0] || a[1] === b[1] ? [] : [[b[0], a[1]]];
    const same = bends.length === dflt.length && bends.every((q, i) => q[0] === dflt[i][0] && q[1] === dflt[i][1]);
    out.push(`${name(w.from)} ${name(w.to)}${same || !bends.length ? '' : ' via ' + bends.map(q => `${num(q[0])},${num(q[1])}`).join(' ')}`);
  }
  for (const p of c.parts) {
    if (!BOARDS[p.type]) continue;
    if (p.props.code) out.push(`@code ${p.label}`, p.props.code.replace(/\n$/, ''), '@end');
    if (p.props.py) out.push(`@py ${p.label}`, p.props.py.replace(/\n$/, ''), '@end');
  }
  return out.join('\n') + '\n';
}

// ---------- Wokwi : diagram.json (Fichier ▸ copier depuis l'onglet diagram.json) ----------
const WOKWI_TYPES: Record<string, string> = { 'wokwi-led': 'led', 'wokwi-resistor': 'resistor', 'wokwi-pushbutton': 'button', 'wokwi-potentiometer': 'potentiometer', 'wokwi-slide-potentiometer': 'potentiometer', 'wokwi-buzzer': 'buzzer', 'wokwi-servo': 'servo', 'wokwi-arduino-uno': 'uno', 'wokwi-arduino-nano': 'uno', 'wokwi-esp32-devkit-v1': 'esp32', 'wokwi-pi-pico': 'pico', 'board-stm32-bluepill': 'stm32' };
const WOKWI_PINS: Record<string, Record<string, string>> = { led: { A: 'A', C: 'K' }, button: { '1.l': '1', '1.r': '1', '2.l': '2', '2.r': '2' }, potentiometer: { GND: '1', SIG: '2', VCC: '3' }, buzzer: { '2': '+', '1': '-' }, servo: { GND: 'GND', 'V+': 'VCC', PWM: 'SIG' } };
const wokwiPin = (type: string, pin: string): string => {
  if (LIB[type].kind === 'M') {
    const g = /^GND(?:\.(\d))?$/.exec(pin); if (g) return g[1] && g[1] !== '1' ? 'GND2' : 'GND';
    if (pin === '3.3V') return '3V3';
    if (type === 'uno' && /^\d+$/.test(pin)) return 'D' + pin;
    if (type === 'pico' && /^\d+$/.test(pin)) return 'GP' + pin;
    return pin;
  }
  return WOKWI_PINS[type]?.[pin] ?? pin;
};

export function fromWokwi(text: string): { circuit: Circuit; warnings: string[] } {
  const d = JSON.parse(text) as { parts?: { type: string; id: string; attrs?: Record<string, string> }[]; connections?: [string, string, ...unknown[]][] };
  if (!Array.isArray(d.parts) || !Array.isArray(d.connections)) throw new Error('Ce JSON n\'est pas un diagram.json de Wokwi (parts / connections attendus).');
  const warnings: string[] = []; const idToLabel = new Map<string, string>(); const used = new Map<string, number>(); const specs: PartSpec[] = [];
  for (const p of d.parts) {
    const type = WOKWI_TYPES[p.type];
    if (!type) { warnings.push(`« ${p.type} » (${p.id}) n'existe pas encore ici : pièce ignorée.`); continue; }
    const n = (used.get(type) ?? 0) + 1; used.set(type, n); const label = LIB[type].prefix + n; idToLabel.set(p.id, label);
    const a = p.attrs ?? {}; const props: Record<string, string> = {};
    if (type === 'led' && a.color) props.color = a.color[0].toUpperCase() + a.color.slice(1).toLowerCase();
    if (type === 'resistor' && a.value) props.resistance = a.value;
    if (p.type === 'wokwi-arduino-nano') warnings.push(`${p.id} : le Nano est importé comme un Uno (même processeur).`);
    specs.push({ label, type, props });
  }
  const links: LinkSpec[] = []; let skipped = 0;
  for (const [x, y] of d.connections) {
    const [ia, pa] = String(x).split(':'), [ib, pb] = String(y).split(':');
    const la = idToLabel.get(ia), lb = idToLabel.get(ib);
    if (!la || !lb) { if (!/^\$/.test(ia) && !/^\$/.test(ib)) skipped++; continue; }
    const ta = specs.find(s => s.label === la)!.type, tb = specs.find(s => s.label === lb)!.type;
    links.push({ a: `${la}.${wokwiPin(ta, pa)}`, b: `${lb}.${wokwiPin(tb, pb)}` });
  }
  if (skipped) warnings.push(`${skipped} liaison(s) vers une pièce non reprise : ignorée(s).`);
  // liaisons invalides (broche absente de notre bibliothèque) : signalées, pas fatales
  const ok = links.filter(l => { try { buildCircuit({ parts: specs, links: [l], code: {} }); return true; } catch (e) { warnings.push((e as Error).message); return false; } });
  const r = buildCircuit({ title: 'Projet Wokwi', parts: specs, links: ok, code: {} });
  warnings.push('Le programme (sketch.ino ou main.py) se colle séparément : copiez-le puis collez-le ici, il ira sur la carte.');
  return { circuit: r.circuit, warnings: [...warnings, ...r.warnings] };
}

// ---------- Programme collé : ajouté à la carte du montage (une carte Uno est créée au besoin) ----------
export const looksLikeSketch = (t: string) => /\bvoid\s+setup\s*\(/.test(t) && /\bvoid\s+loop\s*\(/.test(t);
export const looksLikePython = (t: string) => /^\s*(from\s+machine\s+import|import\s+machine|from\s+time\s+import|import\s+time)/m.test(t) && !/\bvoid\s+setup/.test(t);
export function placeCode(c: Circuit, text: string, lang: 'cpp' | 'py'): { circuit: Circuit; note: string } {
  let cur = c; let board: Part | undefined = cur.parts.find(p => BOARDS[p.type] && (lang === 'cpp' || BOARDS[p.type].py));
  if (!board) { const type = lang === 'py' ? 'pico' : 'uno'; cur = addPart(cur, type, BOARDS[type].prefix + '1', {}, spot(cur, type)); board = cur.parts[cur.parts.length - 1]; }
  const b = board;
  const next: Part = { ...b, props: { ...b.props, lang, [lang === 'py' ? 'py' : 'code']: text.replace(/\r/g, ''), ...(lang === 'cpp' ? { fw: '', fwName: '', fwId: '' } : {}) } };
  return { circuit: { ...cur, parts: cur.parts.map(p => p.id === b.id ? next : p) }, note: `${next.label} (${BOARDS[next.type].name})` };
}
