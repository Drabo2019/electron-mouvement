// Catalogue de brochages (public/catalog/parts.json) : ~290 puces, cartes, capteurs et afficheurs, chargé à la demande.
// Données issues de designElectronics (MIT, © 2026 Nesara Hippla), voir public/licences.txt et scripts/build-catalog.mjs.
// Ces pièces sont de kind 'P' : câblables et exportables ; celles dont le symbole est connu (sim/discrete.ts : passifs, diodes, transistors, thyristors) et les amplificateurs (sim/opamp.ts) sont simulées, les autres restent « brochage seulement ».
import { LIB } from './library';
import { FOOT, INDUCTOR } from './pcb';
import type { Circuit, Part } from './circuit';
import { footprint, fpCode } from './catfoot';
import { query } from './catsearch';

export interface CatPart { id: string; t: string; c: string; n: string[]; d?: string; p?: string[]; a?: string[]; ds?: string; sym?: string; v?: string /* valeur proposée (ex. 10µH) */ }
let cache: Promise<CatPart[]> | null = null;
export function loadCatalog(): Promise<CatPart[]> {
  const get = (f: string) => fetch('catalog/' + f).then(r => { if (!r.ok) throw new Error('Catalogue indisponible (' + r.status + ')'); return r.json(); }).then(j => j.parts as CatPart[]);
  // parts.json : brochages issus de designElectronics ; extra.json : nos ajouts (composants, dérivés, équivalents, propositions de la communauté)
  cache ??= Promise.all([get('parts.json'), get('extra.json').catch(() => [] as CatPart[])]).then(([a, b]) => { const seen = new Set(a.map(x => x.id.toLowerCase())); return [...a, ...b.filter(x => !seen.has(x.id.toLowerCase()))]; }).catch(e => { cache = null; throw e; });
  return cache;
}

export const typeOf = (id: string) => 'ic_' + id.toLowerCase().replace(/[^a-z0-9]+/g, '_');
// Symboles à deux broches (bobine, condensateur…) : en ligne, sur la grille. À trois broches (transistors) : comme le NPN de la bibliothèque.
export const SYM3 = ['npn', 'pnp', 'nmos', 'pmos', 'njf', 'pjf', 'igbt', 'scr', 'triac'];
// Symboles à trois broches : la broche de commande va à gauche, la borne du haut (collecteur, drain, anode, MT2) et celle du bas (émetteur, source, cathode, MT1) à droite.
// On place chaque broche selon son nom, pour que le symbole soit juste quel que soit l'ordre du brochage du boîtier.
const ROLE: RegExp[] = [/^(G|B|GATE|BASE)$/i, /^(D|C|DRAIN|COLLECTOR|COLLECTEUR|A|ANODE|MT2)$/i, /^(S|E|SOURCE|EMITTER|EMETTEUR|K|CATHODE|MT1)$/i];
export function roleSlots(names: string[]): number[] | null { const at = ROLE.map(re => names.findIndex(n => re.test(n.trim()))); return at.every(i => i >= 0) && new Set(at).size === 3 ? at : null; }
// Une moitié des broches à gauche (de haut en bas), l'autre à droite (de bas en haut), comme un boîtier DIP.
// Amplificateur opérationnel seul : IN+, IN−, OUT, V+, V− (le triangle est dessiné par catSym).
export const OPAMP_PINS: Record<string, [number, number]> = { '1': [-200, -100], '2': [-200, 100], '3': [200, 0], '4': [0, -200], '5': [0, 200] };
const SLOT: [number, number][] = [[-200, 0], [100, -200], [100, 200]];
const THREE = (names: string[]): Record<string, [number, number]> => { const at = roleSlots(names) ?? [0, 1, 2]; const out: Record<string, [number, number]> = {}; at.forEach((pin, role) => { out[String(pin + 1)] = SLOT[role]; }); return out; };
export function layout(n: number): Record<string, [number, number]> {
  const h = Math.ceil(n / 2), r = n - h, out: Record<string, [number, number]> = {};
  for (let i = 0; i < n; i++) out[String(i + 1)] = i < h ? [-200, -100 + 100 * i] : [200, -100 + 100 * (r - 1 - (i - h))];
  return out;
}
// Interrupteurs à un contact inverseur (broches « 1 », « COM », « 2 ») : commun à gauche, les deux contacts à droite. props.pos = '2' : basculé.
const SPDT = /^SW-(TOGGLE|SLIDE)$/;
export const isSpdt = (p: Part) => SPDT.test(p.props.pn ?? '');
export const flip = (p: Part): Part => ({ ...p, props: { ...p.props, pos: p.props.pos === '2' ? '1' : '2' } });
// Broches numérotées 1..N dans la pièce ; leurs noms (props.pins, séparés par « | ») restent dans le fichier .dez.
export function register(pn: string, names: string[], title = '', sym = '', fp = ''): string {
  const type = typeOf(pn);
  const opamp = sym === 'opamp' && names.length === 5;
  if (SPDT.test(pn) && names.length === 3) sym = 'spdt';
  const two = sym && names.length === 2, three = SYM3.includes(sym) && names.length === 3;
  const pins: Record<string, [number, number]> = two ? { '1': [-200, 0], '2': [200, 0] } : opamp ? OPAMP_PINS : three ? THREE(names) : sym === 'spdt' ? { '1': [200, -100], '2': [-200, 0], '3': [200, 100] } : layout(names.length);
  LIB[type] = { type, kind: 'P', prefix: PREFIX[sym] ?? 'U', pins, prop: two || three || sym === 'xfmr' ? 'value' : '', def: '', name: title ? `${pn} — ${title}` : pn, ...(two || three || opamp || sym === 'xfmr' || sym === 'spdt' ? { sym } : {}) };
  const foot = two && sym === 'ind' ? INDUCTOR : fp ? footprint(fp, names.length) : undefined; if (foot) FOOT[type] = foot;
  return type;
}
const PREFIX: Record<string, string> = { spdt: 'SW', ind: 'L', bead: 'FB', cap: 'C', capp: 'C', res: 'R', ntc: 'RT', ptc: 'RT', mov: 'RV', ldr: 'R', fuse: 'F', xtal: 'Y', dio: 'D', sch: 'D', zen: 'D', tvs: 'D', led: 'D', npn: 'Q', pnp: 'Q', nmos: 'Q', pmos: 'Q', njf: 'Q', pjf: 'Q', igbt: 'Q', scr: 'Q', triac: 'Q', diac: 'D', pd: 'D' };
export function makePart(c: Circuit, p: CatPart, at: [number, number]): Circuit {
  const fp = fpCode(p); const type = register(p.id, p.n, p.t, p.sym, fp); const pre = LIB[type].prefix; let count = 1; while (c.parts.some(x => x.label === pre + count)) count++;
  const part: Part = { id: c.nextId, type, label: pre + count, props: { pn: p.id, pins: p.n.join('|'), title: p.t, ...(p.sym ? { sym: p.sym } : {}), ...(fp ? { fp } : {}), ...(LIB[type].prop && p.v ? { value: p.v } : {}) }, views: { schematic: { at, rot: 0 } } };
  return { ...c, nextId: c.nextId + 1, parts: [...c.parts, part] };
}
// À l'ouverture d'un fichier : rend aux pièces du catalogue leur définition, sans réseau (elle est dans le fichier).
export function restore(c: Circuit): void {
  for (const p of c.parts) {
    if (!p.type.startsWith('ic_') || LIB[p.type] || !p.props?.pins) continue;
    register(p.props.pn ?? p.type.slice(3), p.props.pins.split('|'), p.props.title, p.props.sym, p.props.fp);
  }
}
export const pinName = (p: Part, pin: string) => p.props.pins?.split('|')[+pin - 1];
export const search = (list: CatPart[], q: string, limit = 40): CatPart[] => query(list, q, {}, limit);
