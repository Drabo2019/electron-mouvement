// Catalogue de brochages (public/catalog/parts.json) : ~290 puces, cartes, capteurs et afficheurs, chargé à la demande.
// Données issues de designElectronics (MIT, © 2026 Nesara Hippla), voir public/licences.txt et scripts/build-catalog.mjs.
// Ces pièces sont « brochage seulement » : sur le schéma, câblables et exportables, mais non simulées (kind 'P').
import { LIB } from './library';
import type { Circuit, Part } from './circuit';

export interface CatPart { id: string; t: string; c: string; n: string[]; d?: string; p?: string[]; a?: string[]; ds?: string; sym?: string }
let cache: Promise<CatPart[]> | null = null;
export function loadCatalog(): Promise<CatPart[]> {
  cache ??= fetch('catalog/parts.json').then(r => { if (!r.ok) throw new Error('Catalogue indisponible (' + r.status + ')'); return r.json(); }).then(j => j.parts as CatPart[]).catch(e => { cache = null; throw e; });
  return cache;
}

export const typeOf = (id: string) => 'ic_' + id.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
// Une moitié des broches à gauche (de haut en bas), l'autre à droite (de bas en haut), comme un boîtier DIP.
export function layout(n: number): Record<string, [number, number]> {
  const h = Math.ceil(n / 2), r = n - h, out: Record<string, [number, number]> = {};
  for (let i = 0; i < n; i++) out[String(i + 1)] = i < h ? [-200, -100 + 100 * i] : [200, -100 + 100 * (r - 1 - (i - h))];
  return out;
}
// Broches numérotées 1..N dans la pièce ; leurs noms (props.pins, séparés par « | ») restent dans le fichier .dez.
export function register(pn: string, names: string[], title = ''): string {
  const type = typeOf(pn);
  LIB[type] = { type, kind: 'P', prefix: 'U', pins: layout(names.length), prop: '', def: '', name: title ? `${pn} — ${title}` : pn };
  return type;
}
export function makePart(c: Circuit, p: CatPart, at: [number, number]): Circuit {
  const type = register(p.id, p.n, p.t); let count = 1; while (c.parts.some(x => x.label === 'U' + count)) count++;
  const part: Part = { id: c.nextId, type, label: 'U' + count, props: { pn: p.id, pins: p.n.join('|'), title: p.t }, views: { schematic: { at, rot: 0 } } };
  return { ...c, nextId: c.nextId + 1, parts: [...c.parts, part] };
}
// À l'ouverture d'un fichier : rend aux pièces du catalogue leur définition, sans réseau (elle est dans le fichier).
export function restore(c: Circuit): void {
  for (const p of c.parts) {
    if (!p.type.startsWith('ic_') || LIB[p.type] || !p.props?.pins) continue;
    register(p.props.pn ?? p.type.slice(3), p.props.pins.split('|'), p.props.title);
  }
}
export const pinName = (p: Part, pin: string) => p.props.pins?.split('|')[+pin - 1];
export function search(list: CatPart[], q: string, limit = 40): CatPart[] {
  const s = plain(q.trim()); if (!s) return list.slice(0, limit);
  return list.filter(x => plain(`${x.id} ${x.t} ${x.c} ${(x.a ?? []).join(' ')}`).includes(s)).slice(0, limit);
}
