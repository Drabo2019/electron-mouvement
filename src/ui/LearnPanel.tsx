import { useMemo, useState } from 'react';
import type { Lang } from '../i18n';
import { KIND, TOPIC, levelName, two } from '../learn/labels';
import { PROJECTS, pick } from '../learn/projects';
import { IDEAS, LINKS, PATHS, type Kind, type Link, type Topic } from '../learn/resources';

const S = {
  fr: {
    intro: 'Apprenez avec les meilleures ressources libres, puis appliquez tout de suite : chaque parcours renvoie vers un projet guidé que vous ouvrez dans l\'éditeur, et tout projet trouvé en ligne se copie et se colle dans l\'onglet Projets.',
    offline: 'Les parcours, projets et la documentation fonctionnent hors ligne ; les liens externes demandent une connexion et s\'ouvrent dans un nouvel onglet.',
    paths: 'Parcours guidés', ideas: 'Projets et idées qui font progresser', res: 'Toutes les ressources', must: 'Incontournables',
    search: 'Rechercher…', all: 'Tous', level: 'Niveau', kind: 'Type', topic: 'Sujet', onlyMust: '★ Incontournables seulement', count: 'résultat(s)', none: 'Aucune ressource ne correspond.',
    open: 'Ouvrir le projet guidé', docs: 'Ouvrir la documentation', boards: 'Ouvrir les cartes', hw: 'Ouvrir le matériel', skills: 'Compétences', links: 'Liens', fr: 'en français', steps: 'étapes',
    how: 'Comment copier un projet trouvé en ligne ?', how1: 'Wokwi : ouvrez le projet, onglet diagram.json, tout copier ; puis l\'onglet sketch.ino (ou main.py), tout copier.', how2: 'GitHub : ouvrez le fichier (.kicad_sch, .ino, .py, .json) puis le bouton « Raw » ; ou collez directement l\'adresse de la page dans Projets ▸ Importer.', how3: 'Forum ou Discord : copiez le circuit en texte (lignes « R1 resistor 470 »…), même format que « Copier mon circuit ».', go: 'Aller à Projets ▸ Importer',
  },
  en: {
    intro: 'Learn from the best free resources, then apply it straight away: each path points to a guided project you open in the editor, and any project found online can be copied and pasted into the Projects tab.',
    offline: 'Paths, projects and the documentation work offline; external links need a connection and open in a new tab.',
    paths: 'Guided paths', ideas: 'Popular projects and ideas that build skills', res: 'All resources', must: 'Must-see',
    search: 'Search…', all: 'All', level: 'Level', kind: 'Type', topic: 'Topic', onlyMust: '★ Must-see only', count: 'result(s)', none: 'No resource matches.',
    open: 'Open the guided project', docs: 'Open the documentation', boards: 'Open the boards', hw: 'Open hardware', skills: 'Skills', links: 'Links', fr: 'in French', steps: 'steps',
    how: 'How do I copy a project I found online?', how1: 'Wokwi: open the project, the diagram.json tab, copy everything; then the sketch.ino (or main.py) tab, copy everything.', how2: 'GitHub: open the file (.kicad_sch, .ino, .py, .json) then the “Raw” button; or paste the page address straight into Projects ▸ Import.', how3: 'Forum or Discord: copy the circuit as text (lines like “R1 resistor 470”…), the same format as “Copy my circuit”.', go: 'Go to Projects ▸ Import',
  },
};

function Item({ l, lang, s }: { l: Link; lang: Lang; s: typeof S.en }) {
  return <li className="lr-item">
    <div className="lr-head">
      <a href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.must && <span title={s.must}>★ </span>}{l.name} ↗</a>
      <span className="lr-tag">{two(KIND[l.kind], lang)}</span>
      {l.level ? <span className="lr-tag" data-l={l.level}>{levelName(l.level, lang)}</span> : null}
      {l.site === 'fr' && <span className="lr-tag">FR</span>}
    </div>
    <p>{lang === 'fr' ? l.fr : l.en}</p>
  </li>;
}

export default function LearnPanel({ lang, go }: { lang: Lang; go: (tab: 'projects' | 'docs' | 'boards' | 'hw', project?: string) => void }) {
  const s = lang === 'fr' ? S.fr : S.en;
  const byId = useMemo(() => new Map(LINKS.map(l => [l.id, l])), []);
  const [q, setQ] = useState(''), [level, setLevel] = useState(0), [kind, setKind] = useState<'' | Kind>(''), [topic, setTopic] = useState<'' | Topic>(''), [must, setMust] = useState(false);
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return LINKS.filter(l => (!level || l.level === 0 || l.level === level) && (!kind || l.kind === kind) && (!topic || l.topics.includes(topic)) && (!must || l.must)
      && (!k || `${l.name} ${l.fr} ${l.en}`.toLowerCase().includes(k)))
      .sort((a, b) => Number(!!b.must) - Number(!!a.must) || a.level - b.level || a.name.localeCompare(b.name));
  }, [q, level, kind, topic, must]);
  const pj = (id: string) => PROJECTS.find(p => p.id === id);
  const chips = (ids: string[]) => ids.map(id => byId.get(id)).filter((l): l is Link => !!l).map(l => <a key={l.id} className="lr-chip" href={l.url} target="_blank" rel="noopener noreferrer" dir="ltr">{l.name} ↗</a>);

  return <div className="lr">
    <div className="card"><p style={{ marginTop: 0 }}>{s.intro}</p><p style={{ color: 'var(--muted)', marginBottom: 0 }}>{s.offline}</p></div>

    <h2>{s.paths}</h2>
    {PATHS.map(p => { const x = lang === 'fr' ? p.fr : p.en; return <details className="card lr-path" key={p.id} open={p.level === 1}>
      <summary><b>{x.title}</b> <span className="lr-tag" data-l={p.level}>{levelName(p.level, lang)}</span> <span className="lr-tag">{p.steps.length} {s.steps}</span></summary>
      <p style={{ color: 'var(--muted)' }}>{x.desc}</p>
      <ol className="lr-steps">{p.steps.map((st, i) => <li key={i}>
        <div>{lang === 'fr' ? st.fr : st.en}</div>
        <div className="lr-acts">
          {st.project && pj(st.project) && <button className="p" onClick={() => go('projects', st.project)}>▶ {pick(pj(st.project)!.t, lang).title}</button>}
          {st.tab && <button onClick={() => go(st.tab!)}>{st.tab === 'docs' ? s.docs : st.tab === 'boards' ? s.boards : s.hw}</button>}
          {st.res && chips(st.res)}
        </div>
      </li>)}</ol>
    </details>; })}

    <h2>{s.ideas}</h2>
    <div className="lr-grid">{IDEAS.map(i => { const x = lang === 'fr' ? i.fr : i.en; return <div className="card" key={i.id}>
      <div className="lr-head"><b>{x.title}</b><span className="lr-tag" data-l={i.level}>{levelName(i.level, lang)}</span></div>
      <p>{x.desc}</p>
      <p className="lr-skills">{s.skills} : {i.skills.join(' · ')}</p>
      <div className="lr-acts">{i.project && pj(i.project) && <button onClick={() => go('projects', i.project)}>▶ {pick(pj(i.project)!.t, lang).title}</button>}{chips(i.res)}</div>
    </div>; })}</div>

    <details className="card"><summary><b>{s.how}</b></summary>
      <ul><li>{s.how1}</li><li>{s.how2}</li><li>{s.how3}</li></ul>
      <button onClick={() => go('projects')}>{s.go}</button>
    </details>

    <h2>{s.res} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '.9rem' }}>({LINKS.length})</span></h2>
    <div className="card">
      <div className="row">
        <input type="search" aria-label={s.search} placeholder={s.search} value={q} onChange={e => setQ(e.target.value)} style={{ flex: '1 1 200px' }} />
        <select aria-label={s.level} value={level} onChange={e => setLevel(+e.target.value)} style={{ width: 'auto' }}><option value={0}>{s.level} : {s.all}</option>{([1, 2, 3] as const).map(n => <option key={n} value={n}>{levelName(n, lang)}</option>)}</select>
        <select aria-label={s.kind} value={kind} onChange={e => setKind(e.target.value as Kind | '')} style={{ width: 'auto' }}><option value="">{s.kind} : {s.all}</option>{(Object.keys(KIND) as Kind[]).map(k => <option key={k} value={k}>{two(KIND[k], lang)}</option>)}</select>
        <select aria-label={s.topic} value={topic} onChange={e => setTopic(e.target.value as Topic | '')} style={{ width: 'auto' }}><option value="">{s.topic} : {s.all}</option>{(Object.keys(TOPIC) as Topic[]).map(k => <option key={k} value={k}>{two(TOPIC[k], lang)}</option>)}</select>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', margin: 0 }}><input type="checkbox" style={{ width: 'auto' }} checked={must} onChange={e => setMust(e.target.checked)} />{s.onlyMust}</label>
      </div>
      <p style={{ color: 'var(--muted)', margin: '0 0 6px' }} role="status">{shown.length} {s.count}</p>
      {shown.length ? <ul className="lr-list">{shown.map(l => <Item key={l.id} l={l} lang={lang} s={s} />)}</ul> : <p>{s.none}</p>}
    </div>
  </div>;
}
