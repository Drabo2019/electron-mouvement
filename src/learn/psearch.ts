// Recherche des circuits complets (projets guidés) avec le même moteur que les pièces : synonymes, classement, fautes de frappe.
import type { Lang } from '../i18n';
import { query, type SearchItem } from '../core/catsearch';
import { pick, type Project } from './projects';
import { TITLES, missionTitle, RELAY_NAME } from '../ui/missionContext';

export interface CircuitHit { id: string; title: string; goal: string; level: number; min: number }
export function searchCircuits(projects: Project[], q: string, lang: Lang, limit = 6): CircuitHit[] {
  if (!q.trim()) return [];
  const items: (SearchItem & { p0: Project })[] = projects.map(p => { const x = pick(p.t, lang); return { id: p.id, t: x.title, c: p.cat, n: [], d: [x.goal, ...x.concepts, ...x.parts].join(' '), a: [p.t.en.title, p.t.fr.title], p0: p }; });
  return query(items, q, {}, limit).map(i => { const x = pick(i.p0.t, lang); return { id: i.p0.id, title: x.title, goal: x.goal, level: i.p0.level, min: i.p0.min }; });
}

// Exemples et missions : mêmes règles de recherche (ils s'ouvrent depuis les menus du haut, la barre les rend trouvables).
export interface ActionHit { kind: 'example' | 'mission'; id: string; title: string }
const EXAMPLES: [string, string, string][] = [['led', 'LED', 'led pile battery resistance resistor circuit simple'], ['555', 'NE555', '555 ne555 timer minuterie temporisateur astable oscillateur clignotant'], ['relay', '', 'relay relais bobine'], ['esp32', 'ESP32', 'esp32 wifi bluetooth microcontroleur microcontroller']];
export function searchActions(q: string, lang: Lang, limit = 6): ActionHit[] {
  if (!q.trim()) return [];
  const ex: (SearchItem & { k: ActionHit['kind'] })[] = EXAMPLES.map(([id, t, d]) => ({ id, t: t || RELAY_NAME[lang] || 'Relais', c: 'example', n: [], d, a: [t || 'Relais', 'Relay'], k: 'example' }));
  const ms: (SearchItem & { k: ActionHit['kind'] })[] = (Object.keys(TITLES) as (keyof typeof TITLES)[]).map(id => ({ id, t: missionTitle(id, lang), c: 'mission', n: [], d: id, a: [TITLES[id], missionTitle(id, 'en')], k: 'mission' }));
  return query([...ex, ...ms], q, {}, limit).map(i => ({ kind: i.k, id: i.id, title: i.t }));
}
