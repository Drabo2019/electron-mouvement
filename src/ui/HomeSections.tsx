// Sections défilantes de l'accueil : présentation animée des quatre vues, atouts, projets à construire, parcours, idées, lectures.
// Les textes fr et en sont ici, les cinq autres langues dans homeText.ts. Les fiches de projets et de ressources restent en fr/en (les autres langues retombent sur l'anglais).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../i18n';
import { PROJECTS, pick, type Cat } from '../learn/projects';
import { IDEAS, LINKS, PATHS, type Link } from '../learn/resources';
import { CAT, KIND, catName, levelName, two } from '../learn/labels';
import { Scene, Thumb } from './HomeScenes';
import { EXTRA } from './homeText';

type Go = (tab: string, view?: string) => void;
const VIEWS = ['schematic', 'breadboard', 'pcb', 'enclosure'] as const;
const ICON: Record<string, string> = {
  sim: 'M2 12h4l2-5 4 10 3-8 1.5 3H22', hw: 'M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5', ai: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z',
  make: 'M12 3v12M7 10l5 5 5-5M4 20h16', offline: 'M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01', world: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  arrow: 'M5 12h14M13 6l6 6-6 6', out: 'M7 17L17 7M8 7h9v9', prev: 'M15 6l-6 6 6 6', next: 'M9 6l6 6-6 6',
};
const Ic = ({ k }: { k: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="ic"><path d={ICON[k]} /></svg>;

const TXT = {
  fr: {
    marquee: ['Schéma', "Plaque d'essai", 'Circuit imprimé', 'Boîtier 3D', 'Simulation SPICE', 'Arduino', 'ESP32', 'Raspberry Pi Pico', 'MicroPython', 'KiCad', 'Gerber', 'STL'],
    sh: { e: 'Du schéma au boîtier', h: 'Un seul circuit, quatre vues qui restent synchronisées', s: "Dessinez le schéma, montez-le sur la plaque d'essai, routez le circuit imprimé, puis concevez son boîtier. Chaque modification se répercute partout, et tout s'anime." },
    views: [
      { n: 'Schéma', tag: 'Simulation en direct', d: 'Placez les symboles, tracez les fils et lancez la simulation : le courant circule sous vos yeux.' },
      { n: "Plaque d'essai", tag: 'Plaque virtuelle', d: 'Reproduisez le montage comme vous le câblerez en vrai, trou par trou, avec des pièces réalistes.' },
      { n: 'Circuit imprimé', tag: 'Prêt à fabriquer', d: 'Placement, routage, plan de masse, contrôle des règles et de la CEM, puis export Gerber et KiCad.' },
      { n: 'Boîtier 3D', tag: 'Export STL', d: 'Un boîtier sur mesure autour de votre carte : parois, ouvertures et trous de fixation, prêt à imprimer.' },
    ],
    openView: 'Ouvrir cette vue', pause: 'Défilement automatique',
    ft: { e: 'Tout est dedans', h: "Tout ce qu'il faut, rien à installer", s: "Un atelier complet qui s'ouvre dans le navigateur et fonctionne même sans connexion." },
    feats: [
      { k: 'sim', go: ['view', 'schematic'], n: 'Simulation en direct', d: 'Tensions, courants et signaux calculés en temps réel : vous voyez ce que fait le circuit avant de souder.' },
      { k: 'hw', go: ['hw'], n: 'Matériel réel', d: 'Branchez une carte Arduino, ESP32 ou Pico en USB, Bluetooth ou WebSocket : courbes en direct et téléversement.' },
      { k: 'ai', go: ['ai'], n: 'Assistant IA', d: "Décrivez le montage voulu : l'IA le dessine et le vérifie. Vos clés restent sur votre appareil." },
      { k: 'make', go: ['view', 'pcb'], n: 'Vers la fabrication', d: 'Export KiCad, Gerber et STL : du prototype à la carte commandée et au boîtier imprimé en 3D.' },
      { k: 'offline', n: 'Léger et hors ligne', d: "Application installable, mode économie de données, aucune inscription : pensé pour les connexions difficiles." },
      { k: 'world', go: ['community'], n: '7 langues, une communauté', d: 'Interface en 7 langues et partage de projets par simple fichier, sans compte ni serveur.' },
    ],
    pj: { e: 'À construire', h: 'Des projets guidés, de la première LED au circuit imprimé', s: 'Chaque projet ouvre le circuit prêt à simuler, avec les étapes, les pièges à éviter et la suite.', all: 'Tous', more: (n: number) => `Voir les ${n} projets`, start: 'Commencer', min: 'min' },
    pa: { e: 'Progresser', h: 'Trois parcours pour aller loin, pas à pas', s: 'Des projets, des notes et les meilleures ressources externes, dans le bon ordre.', steps: (n: number) => `${n} étapes`, see: 'Voir les parcours' },
    id: { e: 'Inspiration', h: 'Des idées de projets très suivies', s: 'Classées par ce qu\'elles apprennent. Choisissez celle qui vous donne envie.', guided: 'Projet guidé', learn: 'Ressources' },
    rs: { e: 'À voir, à lire, à suivre', h: 'Articles, livres, tutoriels et vidéos choisis', s: 'Une sélection triée : les références que les makers recommandent vraiment.', tabs: { learn: 'Articles et tutoriels', video: 'Vidéos', book: 'Livres', community: 'Communautés', tool: 'Outils', github: 'GitHub' }, book: 'Livre', more: 'Plus de ressources' },
    books: [
      { t: 'The Art of Electronics', a: 'Paul Horowitz, Winfield Hill', l: 3, d: "La référence de l'électronique pratique, à garder sur l'étagère toute une vie." },
      { t: 'Make: Electronics', a: 'Charles Platt', l: 1, d: 'Apprendre en expérimentant : composants, circuits et mesures. Idéal pour débuter.' },
      { t: 'Practical Electronics for Inventors', a: 'Paul Scherz, Simon Monk', l: 2, d: "Un manuel complet, des composants aux microcontrôleurs, plein d'exemples." },
      { t: 'Getting Started with Arduino', a: 'Massimo Banzi, Michael Shiloh', l: 1, d: "Par le cofondateur d'Arduino : le chemin le plus court vers votre premier projet." },
      { t: 'Encyclopedia of Electronic Components', a: 'Charles Platt', l: 1, d: 'Chaque composant expliqué : à quoi il sert, comment le brancher, comment le choisir.' },
      { t: 'Exploring Arduino', a: 'Jeremy Blum', l: 2, d: "Des projets complets mêlant électronique, code et fabrication, avec vidéos d'accompagnement." },
    ],
    cta: { h: 'Allumez votre première LED en dix minutes', s: 'Aucun matériel, aucun compte : ouvrez le premier projet guidé et regardez-le fonctionner.', a: 'Commencer le premier projet', b: "Ouvrir l'atelier vide" },
    foot: 'Licence MIT · fonctionne hors ligne',
  },
  en: {
    marquee: ['Schematic', 'Breadboard', 'PCB', '3D enclosure', 'SPICE simulation', 'Arduino', 'ESP32', 'Raspberry Pi Pico', 'MicroPython', 'KiCad', 'Gerber', 'STL'],
    sh: { e: 'From schematic to enclosure', h: 'One circuit, four views that stay in sync', s: 'Draw the schematic, build it on the breadboard, route the PCB, then design its enclosure. Every change carries over everywhere, and everything is alive.' },
    views: [
      { n: 'Schematic', tag: 'Live simulation', d: 'Place symbols, draw wires and run the simulation: watch the current flow.' },
      { n: 'Breadboard', tag: 'Virtual breadboard', d: 'Reproduce the circuit as you will wire it for real, hole by hole, with realistic parts.' },
      { n: 'PCB', tag: 'Ready to manufacture', d: 'Placement, routing, ground plane, design-rule and EMC checks, then Gerber and KiCad export.' },
      { n: '3D enclosure', tag: 'STL export', d: 'A custom case around your board: walls, openings and mounting holes, ready to 3D-print.' },
    ],
    openView: 'Open this view', pause: 'Automatic rotation',
    ft: { e: 'Everything inside', h: 'Everything you need, nothing to install', s: 'A complete workshop that opens in the browser and keeps working without a connection.' },
    feats: [
      { k: 'sim', go: ['view', 'schematic'], n: 'Live simulation', d: 'Voltages, currents and signals computed in real time: see what the circuit does before you solder.' },
      { k: 'hw', go: ['hw'], n: 'Real hardware', d: 'Plug in an Arduino, ESP32 or Pico over USB, Bluetooth or WebSocket: live plots and uploads.' },
      { k: 'ai', go: ['ai'], n: 'AI assistant', d: 'Describe the circuit you want: the AI draws it and checks it. Your keys stay on your device.' },
      { k: 'make', go: ['view', 'pcb'], n: 'Towards manufacturing', d: 'KiCad, Gerber and STL export: from prototype to ordered board and 3D-printed case.' },
      { k: 'offline', n: 'Light and offline', d: 'Installable app, data-saver mode, no sign-up: built for difficult connections.' },
      { k: 'world', go: ['community'], n: '7 languages, one community', d: 'Interface in 7 languages and project sharing by a plain file, no account or server.' },
    ],
    pj: { e: 'Build something', h: 'Guided projects, from your first LED to a printed circuit board', s: 'Each project opens the circuit ready to simulate, with the steps, the pitfalls and what comes next.', all: 'All', more: (n: number) => `See all ${n} projects`, start: 'Start', min: 'min' },
    pa: { e: 'Level up', h: 'Three learning paths to go far, step by step', s: 'Projects, notes and the best outside resources, in the right order.', steps: (n: number) => `${n} steps`, see: 'See the paths' },
    id: { e: 'Inspiration', h: 'Popular project ideas', s: 'Sorted by what they teach. Pick the one you want to build.', guided: 'Guided project', learn: 'Resources' },
    rs: { e: 'Watch, read, follow', h: 'Hand-picked articles, books, tutorials and videos', s: 'A sorted selection: the references makers actually recommend.', tabs: { learn: 'Articles and tutorials', video: 'Videos', book: 'Books', community: 'Communities', tool: 'Tools', github: 'GitHub' }, book: 'Book', more: 'More resources' },
    books: [
      { t: 'The Art of Electronics', a: 'Paul Horowitz, Winfield Hill', l: 3, d: 'The reference for practical electronics. Worth a lifetime on the shelf.' },
      { t: 'Make: Electronics', a: 'Charles Platt', l: 1, d: 'Learn by experimenting: components, circuits and measurements. Ideal for beginners.' },
      { t: 'Practical Electronics for Inventors', a: 'Paul Scherz, Simon Monk', l: 2, d: 'A complete handbook, from components to microcontrollers, full of examples.' },
      { t: 'Getting Started with Arduino', a: 'Massimo Banzi, Michael Shiloh', l: 1, d: 'By the co-founder of Arduino: the shortest path to your first project.' },
      { t: 'Encyclopedia of Electronic Components', a: 'Charles Platt', l: 1, d: 'Every component explained: what it does, how to wire it, how to choose it.' },
      { t: 'Exploring Arduino', a: 'Jeremy Blum', l: 2, d: 'Complete projects mixing electronics, code and fabrication, with companion videos.' },
    ],
    cta: { h: 'Light your first LED in ten minutes', s: 'No hardware, no account: open the first guided project and watch it run.', a: 'Start the first project', b: 'Open the empty workshop' },
    foot: 'MIT licence · works offline',
  },
};
export type Tx = typeof TXT.fr;

function Head({ e, h, s }: { e: string; h: string; s?: string }) {
  return <header className="shead rv"><p className="eyebrow">{e}</p><h2>{h}</h2>{s && <p className="ssub">{s}</p>}</header>;
}

function Showcase({ c, still, go }: { c: Tx; still: boolean; go: Go }) {
  const [i, setI] = useState(0), [hold, setHold] = useState(false), [vis, setVis] = useState(false);
  const root = useRef<HTMLElement>(null), list = useRef<HTMLDivElement>(null), p = useRef(0);
  useEffect(() => {
    const el = root.current; if (!el || !('IntersectionObserver' in window)) { setVis(true); return; }
    const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.3 }); o.observe(el); return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (still || hold || !vis) return;
    const id = setInterval(() => { p.current += 60 / 6500; if (p.current >= 1) { p.current = 0; setI(x => (x + 1) % VIEWS.length); } list.current?.style.setProperty('--p', String(p.current)); }, 60);
    return () => clearInterval(id);
  }, [still, hold, vis]);
  const choose = (n: number) => { p.current = 0; list.current?.style.setProperty('--p', '0'); setI(n); };
  return <section className="hsec showcase" ref={root} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
    <Head {...c.sh} />
    <div className="sc-grid rv">
      <div className="stage2" role="img" aria-label={c.views[i].n + ' : ' + c.views[i].tag}>
        <div className="sbar"><i /><i /><i /><span>{c.views[i].tag}</span></div>
        {VIEWS.map((k, n) => <div key={k} className={'scene' + (n === i ? ' on' : '')} aria-hidden={n !== i}><Scene k={k} flow={!still && n === i} /></div>)}
      </div>
      <div className="sc-list" ref={list} role="group" aria-label={c.sh.e}>
        {VIEWS.map((k, n) => <div key={k} className={'sc-item' + (n === i ? ' on' : '')}>
          <button type="button" aria-pressed={n === i} onClick={() => choose(n)}><b>{'0' + (n + 1)}</b><span>{c.views[n].n}</span></button>
          <div className="sc-more"><div><p>{c.views[n].d}</p><button type="button" className="link" onClick={() => go('view', k)}>{c.openView}<Ic k="arrow" /></button></div></div>
          <span className="pg" aria-hidden="true" />
        </div>)}
      </div>
    </div>
  </section>;
}

function Features({ c, go }: { c: Tx; go: Go }) {
  return <section className="hsec">
    <Head {...c.ft} />
    <div className="bento">
      {c.feats.map((f, n) => {
        const body = <><span className="fic"><Ic k={f.k} /></span><h3>{f.n}</h3><p>{f.d}</p>{'go' in f && f.go && <span className="link"><Ic k="arrow" /></span>}</>;
        return 'go' in f && f.go ? <button key={f.k} type="button" className={'feat spot rv f' + n} onClick={() => go(f.go![0], f.go![1])}>{body}</button> : <div key={f.k} className={'feat spot rv f' + n}>{body}</div>;
      })}
    </div>
  </section>;
}

function Projects({ c, lang, go, openProject }: { c: Tx; lang: Lang; go: Go; openProject: (id: string) => void }) {
  const [cat, setCat] = useState<'' | Cat>('');
  const cats = Object.keys(CAT) as Cat[];
  const shown = useMemo(() => PROJECTS.filter(p => !cat || p.cat === cat).sort((a, b) => a.level - b.level).slice(0, 8), [cat]);
  return <section className="hsec">
    <Head {...c.pj} />
    <div className="chips rv" role="group" aria-label={c.pj.e}>
      <button type="button" aria-pressed={cat === ''} onClick={() => setCat('')}>{c.pj.all}</button>
      {cats.map(k => <button key={k} type="button" aria-pressed={cat === k} onClick={() => setCat(k)}>{catName(k, lang)}</button>)}
    </div>
    <div className="pgrid" key={cat}>
      {shown.map((p, n) => { const T = pick(p.t, lang); return <button key={p.id} type="button" className="pcard spot" style={{ animationDelay: n * 50 + 'ms' }} onClick={() => openProject(p.id)}>
        <Thumb cat={p.cat} id={p.id} />
        <div className="pb">
          <div className="lr-head"><span className="lr-tag" data-l={p.level}>{levelName(p.level, lang)}</span><span className="lr-tag">{p.min} {c.pj.min}</span></div>
          <h3>{T.title}</h3><p>{T.goal}</p>
          <span className="link">{c.pj.start}<Ic k="arrow" /></span>
        </div>
      </button>; })}
    </div>
    <p className="more rv"><button type="button" className="ghost" onClick={() => go('projects')}>{c.pj.more(PROJECTS.length)}<Ic k="arrow" /></button></p>
  </section>;
}

function Paths({ c, lang, go }: { c: Tx; lang: Lang; go: Go }) {
  const fr = lang === 'fr';
  return <section className="hsec">
    <Head {...c.pa} />
    <div className="paths">
      {PATHS.map((p, n) => { const T = fr ? p.fr : p.en; return <button key={p.id} type="button" className="path spot rv" style={{ transitionDelay: n * 80 + 'ms' }} onClick={() => go('learn')}>
        <span className="num" aria-hidden="true">{n + 1}</span>
        <span className="lr-tag" data-l={p.level}>{levelName(p.level, lang)}</span>
        <h3>{T.title}</h3><p>{T.desc}</p>
        <span className="track" aria-hidden="true">{p.steps.map((s, k) => <i key={k} data-p={s.project ? 1 : 0} />)}</span>
        <span className="link">{c.pa.steps(p.steps.length)}<Ic k="arrow" /></span>
      </button>; })}
    </div>
  </section>;
}

function Ideas({ c, lang, openProject }: { c: Tx; lang: Lang; openProject: (id: string) => void }) {
  const rail = useRef<HTMLDivElement>(null); const fr = lang === 'fr';
  const by = (d: number) => rail.current?.scrollBy({ left: d * Math.max(280, rail.current.clientWidth * 0.8), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <section className="hsec">
    <div className="rail-head"><Head {...c.id} />
      <div className="arrows" aria-hidden="false"><button type="button" aria-label="‹" onClick={() => by(-1)}><Ic k="prev" /></button><button type="button" aria-label="›" onClick={() => by(1)}><Ic k="next" /></button></div></div>
    <div className="rail" ref={rail} tabIndex={0} role="region" aria-label={c.id.h}>
      {IDEAS.map(d => { const T = fr ? d.fr : d.en; const r = LINKS.find(l => l.id === d.res[0]);
        return <article key={d.id} className="idea spot">
          <span className="lr-tag" data-l={d.level}>{levelName(d.level, lang)}</span>
          <h3>{T.title}</h3><p>{T.desc}</p>
          <div className="skills">{d.skills.map(s => <span key={s}>{s}</span>)}</div>
          {d.project ? <button type="button" className="link" onClick={() => openProject(d.project!)}>{c.id.guided}<Ic k="arrow" /></button>
            : r && <a className="link" href={r.url} target="_blank" rel="noreferrer noopener">{r.name}<Ic k="out" /></a>}
        </article>; })}
    </div>
  </section>;
}

type Card = { key: string; url: string; name: string; kind: string; level: number; desc: string; sub: string };
function Resources({ c, lang }: { c: Tx; lang: Lang }) {
  const fr = lang === 'fr'; const tabs = Object.keys(c.rs.tabs) as (keyof Tx['rs']['tabs'])[];
  const [tab, setTab] = useState<keyof Tx['rs']['tabs']>('learn');
  const fromLinks = (kinds: Link['kind'][]): Card[] => LINKS.filter(l => kinds.includes(l.kind)).sort((a, b) => Number(!!b.must) - Number(!!a.must) || a.level - b.level)
    .map(l => ({ key: l.id, url: l.url, name: l.name, kind: two(KIND[l.kind], lang), level: l.level, desc: fr ? l.fr : l.en, sub: new URL(l.url).hostname.replace(/^www\./, '') }));
  const data: Record<string, Card[]> = useMemo(() => ({
    learn: fromLinks(['course', 'tuto']), video: fromLinks(['video']), community: fromLinks(['community', 'chat']), tool: fromLinks(['tool', 'docs']), github: fromLinks(['github']),
    book: c.books.map(b => ({ key: b.t, url: 'https://openlibrary.org/search?q=' + encodeURIComponent(b.t + ' ' + b.a.split(',')[0]), name: b.t, kind: c.rs.book, level: b.l, desc: b.d, sub: b.a })),
  }), [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = data[tab].slice(0, 8);
  return <section className="hsec">
    <Head {...c.rs} />
    <div className="chips rv" role="group" aria-label={c.rs.e}>{tabs.map(k => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{c.rs.tabs[k]}</button>)}</div>
    <div className="rgrid" key={tab}>
      {items.map((r, n) => <a key={r.key} className="rcard spot" style={{ animationDelay: n * 40 + 'ms' }} href={r.url} target="_blank" rel="noreferrer noopener">
        <div className="lr-head"><span className="lr-tag">{r.kind}</span>{r.level > 0 && <span className="lr-tag" data-l={r.level}>{levelName(r.level as 1 | 2 | 3, lang)}</span>}</div>
        <h3>{r.name}</h3><p>{r.desc}</p>
        <span className="host">{r.sub}<Ic k="out" /></span>
      </a>)}
    </div>
  </section>;
}

export default function HomeSections({ lang, still, go, openProject }: { lang: Lang; still: boolean; go: Go; openProject: (id: string) => void }) {
  const c: Tx = lang === 'fr' ? TXT.fr : lang === 'en' ? TXT.en : EXTRA[lang];
  return <>
    <div className="marquee rv" aria-hidden="true"><div className="mq">{[0, 1].map(k => <ul key={k}>{c.marquee.map(w => <li key={w}>{w}</li>)}</ul>)}</div></div>
    <Showcase c={c} still={still} go={go} />
    <Features c={c} go={go} />
    <Projects c={c} lang={lang} go={go} openProject={openProject} />
    <Paths c={c} lang={lang} go={go} />
    <Ideas c={c} lang={lang} openProject={openProject} />
    <Resources c={c} lang={lang} />
    <section className="hsec cta rv">
      <div className="orbit" aria-hidden="true"><i /><i /><i /></div>
      <h2>{c.cta.h}</h2><p>{c.cta.s}</p>
      <div className="hcta"><button className="p" type="button" onClick={() => openProject('led-ohm')}>{c.cta.a}</button><button type="button" onClick={() => go('view')}>{c.cta.b}</button></div>
    </section>
    <p className="hfoot">{c.foot}</p>
  </>;
}
