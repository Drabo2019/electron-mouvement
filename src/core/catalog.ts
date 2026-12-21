// Catalogue de brochages (public/catalog/parts.json) : ~290 puces, cartes, capteurs et afficheurs, chargé à la demande.
// Données issues de designElectronics (MIT, © 2026 Nesara Hippla), voir public/licences.txt et scripts/build-catalog.mjs.
// Ces pièces sont « brochage seulement » : sur le schéma, câblables et exportables, mais non simulées (kind 'P').
import { LIB } from './library';
import type { Circuit, Part } from './circuit';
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
const SYM3 = ['npn', 'pnp', 'nmos', 'pmos'];
// Une moitié des broches à gauche (de haut en bas), l'autre à droite (de bas en haut), comme un boîtier DIP.
export function layout(n: number): Record<string, [number, number]> {
  const h = Math.ceil(n / 2), r = n - h, out: Record<string, [number, number]> = {};
  for (let i = 0; i < n; i++) out[String(i + 1)] = i < h ? [-200, -100 + 100 * i] : [200, -100 + 100 * (r - 1 - (i - h))];
  return out;
}
// Broches numérotées 1..N dans la pièce ; leurs noms (props.pins, séparés par « | ») restent dans le fichier .dez.
export function register(pn: string, names: string[], title = '', sym = ''): string {
  const type = typeOf(pn);
  const two = sym && names.length === 2, three = SYM3.includes(sym) && names.length === 3;
  const pins: Record<string, [number, number]> = two ? { '1': [-200, 0], '2': [200, 0] } : three ? { '1': [-200, 0], '2': [100, -200], '3': [100, 200] } : layout(names.length);
  LIB[type] = { type, kind: 'P', prefix: PREFIX[sym] ?? 'U', pins, prop: two || three ? 'value' : '', def: '', name: title ? `${pn} — ${title}` : pn, ...(two || three ? { sym } : {}) };
  return type;
}
const PREFIX: Record<string, string> = { ind: 'L', bead: 'FB', cap: 'C', capp: 'C', res: 'R', ntc: 'RT', ptc: 'RT', mov: 'RV', ldr: 'R', fuse: 'F', xtal: 'Y', dio: 'D', sch: 'D', zen: 'D', tvs: 'D', led: 'D', npn: 'Q', pnp: 'Q', nmos: 'Q', pmos: 'Q' };
export function makePart(c: Circuit, p: CatPart, at: [number, number]): Circuit {
  const type = register(p.id, p.n, p.t, p.sym); const pre = LIB[type].prefix; let count = 1; while (c.parts.some(x => x.label === pre + count)) count++;
  const part: Part = { id: c.nextId, type, label: pre + count, props: { pn: p.id, pins: p.n.join('|'), title: p.t, ...(p.sym ? { sym: p.sym } : {}), ...(LIB[type].prop && p.v ? { value: p.v } : {}) }, views: { schematic: { at, rot: 0 } } };
  return { ...c, nextId: c.nextId + 1, parts: [...c.parts, part] };
}
// À l'ouverture d'un fichier : rend aux pièces du catalogue leur définition, sans réseau (elle est dans le fichier).
export function restore(c: Circuit): void {
  for (const p of c.parts) {
    if (!p.type.startsWith('ic_') || LIB[p.type] || !p.props?.pins) continue;
    register(p.props.pn ?? p.type.slice(3), p.props.pins.split('|'), p.props.title, p.props.sym);
  }
}
export const pinName = (p: Part, pin: string) => p.props.pins?.split('|')[+pin - 1];
export const search = (list: CatPart[], q: string, limit = 40): CatPart[] => query(list, q, {}, limit);
