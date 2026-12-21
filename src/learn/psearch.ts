// Recherche des circuits complets (projets guidés) avec le même moteur que les pièces : synonymes, classement, fautes de frappe.
import type { Lang } from '../i18n';
import { query, type SearchItem } from '../core/catsearch';
import { pick, type Project } from './projects';

export interface CircuitHit { id: string; title: string; goal: string; level: number; min: number }
export function searchCircuits(projects: Project[], q: string, lang: Lang, limit = 6): CircuitHit[] {
  if (!q.trim()) return [];
  const items: (SearchItem & { p0: Project })[] = projects.map(p => { const x = pick(p.t, lang); return { id: p.id, t: x.title, c: p.cat, n: [], d: [x.goal, ...x.concepts, ...x.parts].join(' '), a: [p.t.en.title, p.t.fr.title], p0: p }; });
  return query(items, q, {}, limit).map(i => { const x = pick(i.p0.t, lang); return { id: i.p0.id, title: x.title, goal: x.goal, level: i.p0.level, min: i.p0.min }; });
}
