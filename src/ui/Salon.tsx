// Fiche « Comment ça marche ? » en tête de chaque salon : c'est quoi, à quoi ça sert, comment faire, quel problème ça règle.
import { useEffect, useState } from 'react';
import type { Dict, Lang } from '../i18n';
import { aiText } from './aiText';

export type SalonId = 'breadboard' | 'schematic' | 'pcb' | 'enclosure' | 'learn' | 'projects' | 'boards' | 'hw' | 'ai' | 'community' | 'modules' | 'docs'
  | 'code' | 'scope' | 'sa' | 'sig' | 'ir' | 'par' | 'gear'; // outils à l'intérieur de l'atelier
export type Guides = Record<SalonId, [what: string, why: string, steps: string[], solves: string]>;

const FILES = import.meta.glob<{ default: Guides }>('./guides/*.ts');
const KEY = 'electronmouvement.guides'; // fiches déjà refermées
const seen = () => { try { return (localStorage.getItem(KEY) ?? '').split(','); } catch { return []; } };

// closed : replié par défaut (outils à l'intérieur de l'atelier, où la place manque)
export default function Salon({ id, name, t, lang, askAi, closed }: { id: SalonId; name: string; t?: Dict; lang: Lang; askAi?: () => void; closed?: boolean }) {
  const [g, setG] = useState<Guides>();
  const [open, setOpen] = useState(() => !closed && !seen().includes(id));
  useEffect(() => { let live = true; (FILES[`./guides/${lang}.ts`] ?? FILES['./guides/en.ts'])().then(m => { if (live) setG(m.default); }).catch(() => { /* hors ligne avant mise en cache */ }); return () => { live = false; }; }, [lang]);
  if (!g) return null;
  const x = aiText(lang); const [what, why, steps, solves] = g[id];
  const label = (s: string) => s.replace(/\{(\w+)\}/g, (_, k: string) => String((t as unknown as Record<string, unknown> | undefined)?.[k] ?? k));
  const toggle = () => { const next = !open; setOpen(next); if (!next) try { localStorage.setItem(KEY, [...new Set([...seen(), id])].filter(Boolean).join(',')); } catch { /* */ } };
  return <section className="card salon">
    <div className="salon-head">
      <button aria-expanded={open} onClick={toggle}>{open ? '▾' : '▸'} ❓ {name} : {x.guide}</button>
      {askAi && <button onClick={askAi}>✨ {x.ask_ai}</button>}
    </div>
    {open && <div className="salon-body">
      <h3>{x.what}</h3><p>{what}</p>
      <h3>{x.why}</h3><p>{why}</p>
      <h3>{x.steps}</h3><ol>{steps.map((s, i) => <li key={i}>{label(s)}</li>)}</ol>
      <h3>{x.solves}</h3><p>{solves}</p>
    </div>}
  </section>;
}
