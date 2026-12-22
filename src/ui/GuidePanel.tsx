// Guide local : trouve un montage prêt, explique comment mesurer et donne les sources. Aucune IA, aucun envoi.
import { useEffect, useState } from 'react';
import type { Lang } from '../i18n';
import type { ActionHit, CircuitHit, VideoHit } from '../learn/psearch';
import { guideText } from './guideText';

export type GuideTarget = ActionHit['kind'] | 'project' | 'breadboard' | 'learn';
export type GuideOpen = (kind: GuideTarget, id?: string) => void;

const THEMES = [['led', 'led'], ['transistor', 'transistor'], ['timer', '555'], ['relay', 'relais'], ['sensor', 'capteur'], ['amp', 'amplificateur']] as const;
const SOURCES = ['khan-ee', 'sparkfun-learn', 'adafruit-learn', 'electronics-tutorials'];
type Data = typeof import('../learn/psearch') & typeof import('../learn/projects') & typeof import('../learn/resources');

export default function GuidePanel({ lang, open }: { lang: Lang; open: GuideOpen }) {
  const g = guideText(lang);
  const [q, setQ] = useState(''); const [data, setData] = useState<Data>();
  useEffect(() => { let live = true; Promise.all([import('../learn/psearch'), import('../learn/projects'), import('../learn/resources')]).then(([a, b, c]) => { if (live) setData({ ...a, ...b, ...c }); }, () => { /* hors ligne avant mise en cache */ }); return () => { live = false; }; }, []);
  // une phrase (« je veux un ampli ») qui ne donne rien est reprise mot par mot, les plus longs d'abord
  const find = (text: string) => ({ acts: data!.searchActions(text, lang, 6), circuits: data!.searchCircuits(data!.PROJECTS, text, lang, 4), videos: data!.searchVideos(text) });
  let hits: { acts: ActionHit[]; circuits: CircuitHit[]; videos: VideoHit[] } | undefined;
  if (data && q.trim()) for (const text of [q, ...q.split(/[\s'’]+/).filter(w => w.length > 2).sort((a, b) => b.length - a.length)]) {
    hits = find(text); if (hits.acts.length + hits.circuits.length + hits.videos.length) break;
  }
  const row = (key: string, kind: string, title: string, go: () => void, note?: string) => <li key={key} style={{ marginBottom: 8 }}>
    <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap', marginBottom: 0 }}><span><span className="lr-tag">{kind}</span> {title}</span><button className="p" onClick={go}>{g.open}</button></div>
    {note && <p className="hint">{note}</p>}
  </li>;
  return <div className="card">
    <h3 style={{ marginTop: 0 }}>{g.title}</h3>
    <p className="hint">{g.intro}</p>
    <input type="search" aria-label={g.search} placeholder={g.search} value={q} onChange={e => setQ(e.target.value)} />
    <div className="row" style={{ marginTop: 8 }}>{THEMES.map(([label, query]) => <button key={label} aria-pressed={q === query} onClick={() => setQ(query)}>{g[label]}</button>)}</div>
    {hits && (hits.acts.length + hits.circuits.length + hits.videos.length ? <>
      <h4>{g.found}</h4>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {hits.acts.map(a => row(a.kind + a.id, g[a.kind], a.title, () => open(a.kind, a.id)))}
        {hits.circuits.map(c => row('p' + c.id, g.project, c.title, () => open('project', c.id), c.goal))}
        {hits.videos.map(v => <li key={v.id}><span className="lr-tag">{g.video}</span> <a className="lr-chip" href={v.url} target="_blank" rel="noopener noreferrer">{v.title} ↗</a></li>)}
      </ul>
    </> : <p role="status">{g.none}</p>)}
    <h4>{g.measure}</h4>
    {(['volt', 'cont', 'scope'] as const).map(k => <details key={k}><summary>{g[k]}</summary><ol>{g[`${k}_s`].split('|').map((s, i) => <li key={i}>{s}</li>)}</ol></details>)}
    <p><button onClick={() => open('breadboard')}>{g.bench}</button></p>
    <h4>{g.sources}</h4>
    <div className="row">{data?.LINKS.filter(l => SOURCES.includes(l.id)).map(l => <a key={l.id} className="lr-chip" href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.name} ↗</a>)}</div>
    <button onClick={() => open('learn')}>{g.more}</button>
  </div>;
}
