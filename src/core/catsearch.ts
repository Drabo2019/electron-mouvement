// Recherche dans le catalogue : plusieurs mots, synonymes français/anglais (bobine = inductor), classement, filtres,
// suggestions « vouliez-vous dire », et liens fiables quand la pièce n'existe pas encore chez nous. Aucune dépendance.
export interface SearchItem { id: string; t: string; c: string; n: string[]; d?: string; p?: string[]; a?: string[]; ds?: string; sym?: string; v?: string }
export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Groupes de mots équivalents (sans accent). Un mot de la requête est cherché sous toutes ses formes.
const GROUPS: string[][] = [
  ['bobine', 'inductance', 'self', 'inductor', 'choke', 'inductivity', 'spule', 'drossel', 'bobina', 'inductancia'],
  ['condensateur', 'condo', 'capa', 'capacitor', 'cap', 'kondensator', 'condensador', 'capacitor'],
  ['resistance', 'resistor', 'resist', 'widerstand', 'resistencia', 'resistor'],
  ['electrolytique', 'electrolytic', 'electrolyte', 'chimique', 'elko', 'aluminium'],
  ['supercondensateur', 'supercap', 'supercapacitor', 'ultracapacitor', 'edlc', 'supercondensador', 'supercondensateur'],
  ['ceramique', 'ceramic', 'mlcc', 'keramik'],
  ['transformateur', 'transformer', 'trafo', 'transformador'],
  ['quartz', 'cristal', 'crystal', 'resonateur', 'resonator', 'xtal'],
  ['fusible', 'fuse', 'polyfuse', 'sicherung'],
  ['relais', 'relay', 'rele'],
  ['haut-parleur', 'hautparleur', 'speaker', 'enceinte', 'lautsprecher', 'altavoz'],
  ['microphone', 'micro', 'mic', 'mikrofon'],
  ['moteur', 'motor', 'motore'],
  ['pile', 'batterie', 'battery', 'accu', 'akku', 'bateria', 'lipo', 'li-ion'],
  ['connecteur', 'connector', 'prise', 'jack', 'steckverbinder', 'conector', 'header', 'borne', 'terminal'],
  ['interrupteur', 'commutateur', 'switch', 'bouton', 'button', 'schalter', 'taster', 'interruptor'],
  ['capteur', 'sensor', 'sonde', 'sensorik'],
  ['afficheur', 'ecran', 'display', 'screen', 'lcd', 'oled', 'anzeige', 'pantalla'],
  ['amplificateur', 'ampli', 'amplifier', 'amplificador', 'verstarker', 'amp'],
  ['classe d', 'class d', 'class-d', 'classd', 'klasse d', 'clase d', 'classe-d'],
  ['abaisseur', 'buck', 'step-down', 'stepdown', 'step down', 'descendeur', 'hacheur serie'],
  ['elevateur', 'boost', 'step-up', 'stepup', 'step up', 'hacheur parallele'],
  ['regulateur', 'regulator', 'ldo', 'regler', 'regulador'],
  ['convertisseur', 'converter', 'konverter', 'convertidor'],
  ['alimentation', 'power supply', 'psu', 'netzteil', 'smps', 'dc-dc', 'dcdc'],
  ['chargeur', 'charger', 'ladegerat', 'cargador'],
  ['diode', 'redresseur', 'rectifier', 'gleichrichter'],
  ['schottky', 'sbd'],
  ['zener', 'z-diode', 'tension de reference', 'reference de tension', 'voltage reference'],
  ['transistor', 'bjt', 'mosfet', 'fet', 'igbt', 'darlington', 'jfet'],
  ['thermistance', 'thermistor', 'ntc', 'ptc', 'ctn', 'cpt'],
  ['varistance', 'varistor', 'mov', 'vdr'],
  ['photoresistance', 'ldr', 'photoresistor', 'photocell', 'lumiere', 'light sensor'],
  ['optocoupleur', 'optocoupler', 'opto', 'photocoupleur', 'optokoppler'],
  ['amplificateur operationnel', 'ampli op', 'ampli-op', 'op-amp', 'opamp', 'operational amplifier', 'aop', 'ao', 'opv', 'operationsverstarker', 'amplificador operacional', 'amp op', 'ampop', 'kipaza-op', 'kipaza op', 'مضخم عمليات', 'مضخم العمليات'],
  ['comparateur', 'comparator', 'komparator', 'comparador', 'kilinganishi', 'مقارن'],
  ['can', 'adc', 'analog to digital', 'convertisseur analogique numerique'],
  ['cna', 'dac', 'digital to analog'],
  ['memoire', 'memory', 'eeprom', 'flash', 'speicher'],
  ['horloge', 'rtc', 'clock', 'real time clock', 'uhr'],
  ['led', 'del', 'diode electroluminescente'],
  ['commande moteur', 'motor driver', 'h-bridge', 'pont en h', 'driver moteur', 'pont h', 'hbridge'],
  ['audio', 'son', 'sound', 'ton'],
  ['protection', 'tvs', 'esd', 'surtension', 'parafoudre', 'surge'],
  ['perle de ferrite', 'ferrite', 'bead', 'ferrite bead', 'perle ferrite'],
  ['torique', 'toroid', 'toroidal', 'tore'],
];
const SYN = new Map<string, string[]>(); // mot → toutes ses formes
for (const g of GROUPS) { const gl = g.map(plain); for (const w of gl) SYN.set(w, [...new Set([...(SYN.get(w) ?? []), ...gl])]); }

function terms(q: string): string[][] { // chaque terme de la requête → ses variantes
  const s = plain(q).replace(/[(),;]/g, ' ').replace(/\s+/g, ' ').trim(); if (!s) return [];
  const words = s.split(' '); const out: string[][] = []; // essaie d'abord les expressions de 2-3 mots (« classe d », « ampli op »)
  for (let i = 0; i < words.length;) {
    let hit = false;
    for (const len of [3, 2]) { const ph = words.slice(i, i + len).join(' '); if (len <= words.length - i && SYN.has(ph)) { out.push(SYN.get(ph)!); i += len; hit = true; break; } }
    if (!hit) { const w = words[i]; out.push(SYN.get(w) ?? [w]); i++; }
  }
  return out;
}
export interface Filters { cat?: string; pkg?: string; pins?: '' | 'le3' | '4-8' | '9-16' | '17+' }
// « SOIC-8 » → « SOIC », « TO-220 » reste « TO-220 », « SOT23-5 » → « SOT-23 »
export const pkgFamily = (s: string) => { const m = /^(TO-\d+|SOT-?\d+|[A-Za-z]+)/.exec(s.trim()); return (m ? m[1] : s).toUpperCase().replace(/^SOT(?=\d)/, 'SOT-'); };
const inBucket = (n: number, b: Filters['pins']) => !b || (b === 'le3' ? n <= 3 : b === '4-8' ? n >= 4 && n <= 8 : b === '9-16' ? n >= 9 && n <= 16 : n >= 17);
export function applyFilters<T extends SearchItem>(list: T[], f: Filters): T[] {
  return list.filter(x => (!f.cat || x.c === f.cat) && inBucket(x.n.length, f.pins) && (!f.pkg || (x.p ?? []).some(p => pkgFamily(p) === f.pkg)));
}
export function packages(list: SearchItem[]): string[] { const m = new Map<string, number>(); for (const x of list) for (const p of new Set((x.p ?? []).map(pkgFamily))) m.set(p, (m.get(p) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(e => e[0]); }

// Note d'une pièce pour un terme : 0 = absent ; sinon plus c'est haut, plus le terme est important (numéro > alias > titre > catégorie > description > broches).
function score(x: SearchItem, forms: string[]): number {
  const id = plain(x.id), al = (x.a ?? []).map(plain), ti = plain(x.t), ca = plain(x.c), de = plain(x.d ?? ''), pk = plain((x.p ?? []).join(' ')), pn = plain(x.n.join(' '));
  let best = 0;
  for (const f of forms) {
    let s = 0;
    if (id === f) s = 100; else if (al.includes(f)) s = 90; else if (id.startsWith(f)) s = 70; else if (al.some(a => a.startsWith(f))) s = 60;
    else if (id.includes(f)) s = 45; else if (al.some(a => a.includes(f))) s = 40; else if (new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(ti)) s = 35; else if (ti.includes(f)) s = 28;
    else if (ca.includes(f)) s = 20; else if (de.includes(f)) s = 8; else if (pk.includes(f)) s = 5; else if (f.length >= 2 && pn.includes(f)) s = 3;
    if (s > best) best = s;
  }
  return best;
}
// « 33uH », « 100 nF », « 4k7 », « 12V » : une valeur ne se trouve pas dans les fiches, elle sert à préremplir la pièce choisie.
// Un nombre seul (555, 7805) est un numéro de pièce, pas une valeur : il faut un préfixe ou une unité.
const VALUE = /(?<![a-z0-9])(\d+(?:[.,]\d+)?\s*(?:p|n|u|µ|m|k|meg)\s*(?:f|h|r|v|ω|ohm)?|\d+(?:[.,]\d+)?\s*(?:f|h|r|v|ω|ohm)|\d+[pnuµmk]\d+)(?![a-z0-9])/i;
export function splitValue(q: string): { rest: string; value: string } {
  const m = VALUE.exec(q); if (!m) return { rest: q, value: '' };
  const value = m[1].replace(/\s+/g, '').replace(',', '.').replace(/^(\d+(?:\.\d+)?)u/i, '$1µ').replace(/ohm$/i, 'Ω');
  return { rest: (q.slice(0, m.index) + ' ' + q.slice(m.index + m[0].length)).trim(), value };
}
export const valueHint = (q: string) => splitValue(q).value;
export function query<T extends SearchItem>(list: T[], q: string, f: Filters = {}, limit = 40): T[] {
  const pool = applyFilters(list, f); const sv = splitValue(q); let ts = terms(sv.rest); if (!ts.length) ts = terms(q); // la valeur ne filtre pas (sauf si c'est tout ce qu'on a tapé)
  if (!ts.length) return pool.slice(0, limit);
  const out: [number, T][] = [];
  for (const x of pool) { let tot = 0, ok = true; for (const forms of ts) { const s = score(x, forms); if (!s) { ok = false; break; } tot += s; } if (ok) out.push([tot, x]); }
  return out.sort((a, b) => b[0] - a[0] || a[1].id.localeCompare(b[1].id)).slice(0, limit).map(e => e[1]);
}
export function lev(a: string, b: string): number { // distance d'édition (fautes de frappe)
  if (Math.abs(a.length - b.length) > 3) return 9; const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
// « Vouliez-vous dire » : mots proches des numéros, alias et mots de titre (faute d'une ou deux lettres).
export function didYouMean(list: SearchItem[], q: string, max = 5): string[] {
  const s = plain(q).replace(/[^a-z0-9 .+-]/g, ' ').trim(); if (s.length < 3) return [];
  const words = new Set<string>(); for (const x of list) { words.add(plain(x.id)); (x.a ?? []).forEach(a => words.add(plain(a))); plain(x.t).split(/[^a-z0-9]+/).filter(w => w.length > 3).forEach(w => words.add(w)); }
  for (const g of SYN.keys()) if (!g.includes(' ')) words.add(g);
  const tok = s.split(' ').sort((a, b) => b.length - a.length)[0]; const lim = tok.length <= 4 ? 1 : 2;
  return [...words].map(w => [lev(tok, w), w] as const).filter(([d, w]) => d > 0 && d <= lim && w !== tok).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).slice(0, max).map(e => e[1]);
}
// Saisie semi-automatique : numéros et titres commençant par la saisie (ou contenant un de ses mots).
export function suggest(list: SearchItem[], q: string, max = 8): string[] {
  const s = plain(q.trim()); if (s.length < 1) return [];
  return query(list, q, {}, max).map(x => x.id);
}

// ---- Pièce introuvable : liens de recherche vers des sources reconnues, et fiche de demande à nous envoyer ----
export interface Source { id: string; name: string; what: 'parts' | 'models' | 'learn'; url: string }
const enc = encodeURIComponent;
export function lookupLinks(q: string): Source[] {
  const e = enc(q.trim());
  return [
    { id: 'octopart', name: 'Octopart', what: 'parts', url: `https://octopart.com/search?q=${e}` },
    { id: 'digikey', name: 'Digi-Key', what: 'parts', url: `https://www.digikey.com/en/products/result?keywords=${e}` },
    { id: 'mouser', name: 'Mouser', what: 'parts', url: `https://www.mouser.com/c/?q=${e}` },
    { id: 'lcsc', name: 'LCSC / JLCPCB', what: 'parts', url: `https://www.lcsc.com/search?q=${e}` },
    { id: 'snapeda', name: 'SnapEDA', what: 'models', url: `https://www.snapeda.com/search/?q=${e}` },
    { id: 'ti', name: 'Texas Instruments', what: 'parts', url: `https://www.ti.com/sitesearch/en-us/docs/universalsearch.tsp?searchTerm=${e}` },
    { id: 'wikipedia', name: 'Wikipedia', what: 'learn', url: `https://en.wikipedia.org/w/index.php?search=${e}` },
  ];
}
export interface PartRequest { id: string; t: string; c: string; n: string[]; d?: string; ds?: string; p?: string[]; a?: string[]; note?: string }
// Une demande est déjà au format du catalogue : on peut la coller telle quelle dans scripts/community-parts.json.
export function cleanRequest(r: { id: string; t?: string; c?: string; pins?: string; d?: string; ds?: string; p?: string; a?: string; note?: string }): PartRequest | null {
  const id = r.id.trim().slice(0, 40); if (!id) return null;
  const n = (r.pins ?? '').split(/[\s,;|]+/).map(s => s.trim()).filter(Boolean).slice(0, 64);
  const ds = (r.ds ?? '').trim(); const out: PartRequest = { id, t: (r.t ?? '').trim().slice(0, 80) || id, c: (r.c ?? '').trim() || 'ICs', n };
  if (r.d?.trim()) out.d = r.d.trim().slice(0, 300); if (/^https:\/\//i.test(ds)) out.ds = ds.slice(0, 300);
  const p = (r.p ?? '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 8); if (p.length) out.p = p;
  const a = (r.a ?? '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 8); if (a.length) out.a = a;
  if (r.note?.trim()) out.note = r.note.trim().slice(0, 500);
  return out;
}
export const REPO = 'https://github.com/Drabo2019/Hardware-Tools';
export function issueUrl(r: PartRequest): string {
  const body = ['Pièce demandée depuis le catalogue / Part requested from the catalogue', '', '```json', JSON.stringify(r, null, 1), '```'].join('\n');
  return `${REPO}/issues/new?title=${enc('Catalogue : ' + r.id)}&body=${enc(body)}`;
}
