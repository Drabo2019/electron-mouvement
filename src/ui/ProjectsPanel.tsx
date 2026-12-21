import type { AopId } from './aopNames';
import { useEffect, useState } from 'react';
import type { Circuit, View } from '../core/circuit';
import type { Lang } from '../i18n';
import { fromNetlist, toNetlist } from '../core/netlist';
import { CAT, catName, levelName } from '../learn/labels';
import { PROJECTS, pick, type Cat, type Level, type Project } from '../learn/projects';
import { tr } from '../core/errLang';

const S = {
  fr: {
    guided: 'Projets guidés', imp: 'Importer / copier-coller', level: 'Niveau', cat: 'Catégorie', all: 'Tous', min: 'min', back: '← Tous les projets', open: 'Ouvrir dans l\'éditeur',
    copyText: 'Copier le circuit en texte', copied: 'Copié ✓', goal: 'Objectif', concepts: 'Notions', parts: 'Matériel', steps: 'Pas à pas', observe: 'Ce que vous devez observer', pitfalls: 'Pièges à éviter', next: 'Ensuite',
    done: 'terminé', progress: 'étapes faites', reset: 'Tout décocher', empty: 'Aucun projet pour ce filtre.', fallback: 'Texte en anglais pour cette langue.', hasCode: 'Programme inclus',
    introGuided: 'Chaque projet se charge d\'un clic dans l\'éditeur (schéma, plaque et circuit imprimé synchronisés), se simule, et s\'explique étape par étape. Cochez les étapes au fur et à mesure.',
    impTitle: 'Coller un projet trouvé en ligne', impHelp: 'Collez ci-dessous le contenu d\'un fichier ou d\'un projet : le format est reconnu automatiquement.', ph: 'Collez ici : circuit en texte, diagram.json de Wokwi, fichier .kicad_sch, EasyEDA, .dez, projet de la communauté, ou un programme Arduino (.ino) / MicroPython (.py)…',
    importBtn: 'Importer', clear: 'Effacer', example: 'Insérer un exemple', fromUrl: 'Depuis une adresse (GitHub, fichier brut)', urlPh: 'https://github.com/…/fichier.ino', fetch: 'Récupérer', fetching: 'Récupération…',
    fromFile: 'Depuis un fichier', mine: 'Copier mon circuit actuel', mineHelp: 'Le montage en cours sous forme de texte, à coller dans un forum, un Discord ou un message : ceux qui reçoivent le texte le collent ici.', mineBtn: 'Copier mon circuit en texte',
    formats: 'Formats reconnus', f1: 'Circuit en texte', f1d: 'le format court de cette application', f2: 'Wokwi', f2d: 'diagram.json (le programme se colle ensuite à part)', f3: 'KiCad', f3d: 'fichier .kicad_sch (schéma)', f4: 'EasyEDA', f4d: 'JSON de schéma exporté (module EasyEDA)', f5: 'Programme', f5d: 'Arduino C++ ou MicroPython : ajouté à la carte du circuit ouvert', f6: 'Projet communautaire / .dez', f6d: 'fichiers de cette application',
    safe: 'Rien n\'est exécuté à l\'import ; les programmes sont signalés pour que vous les relisiez avant de les téléverser.', urlErr: 'Adresse invalide : utilisez une adresse https.', netErr: 'Téléchargement impossible (réseau ou serveur qui refuse). Ouvrez la page, copiez le contenu et collez-le ici.', big: 'Contenu trop volumineux (2 Mo max).',
    syntax: 'Syntaxe du texte', syntaxBody: 'title: Mon circuit\nR1 resistor 470 @400,200      ← pièce : ÉTIQUETTE TYPE valeur @x,y,rotation (position facultative)\nLED1 led Red\nGND1 ground\nR1.2 LED1.A                    ← liaison : BROCHE BROCHE (une masse s\'écrit sans broche)\n@code UNO1 … @end              ← programme de la carte',
  },
  en: {
    guided: 'Guided projects', imp: 'Import / copy-paste', level: 'Level', cat: 'Category', all: 'All', min: 'min', back: '← All projects', open: 'Open in the editor',
    copyText: 'Copy circuit as text', copied: 'Copied ✓', goal: 'Goal', concepts: 'Concepts', parts: 'Parts', steps: 'Step by step', observe: 'What you should observe', pitfalls: 'Pitfalls', next: 'Next',
    done: 'done', progress: 'steps done', reset: 'Uncheck all', empty: 'No project for this filter.', fallback: 'Text shown in English for this language.', hasCode: 'Program included',
    introGuided: 'Each project loads in one click in the editor (schematic, breadboard and PCB in sync), simulates, and is explained step by step. Tick the steps as you go.',
    impTitle: 'Paste a project found online', impHelp: 'Paste the content of a file or project below: the format is recognized automatically.', ph: 'Paste here: circuit as text, Wokwi diagram.json, .kicad_sch file, EasyEDA, .dez, community project, or an Arduino (.ino) / MicroPython (.py) program…',
    importBtn: 'Import', clear: 'Clear', example: 'Insert an example', fromUrl: 'From an address (GitHub, raw file)', urlPh: 'https://github.com/…/file.ino', fetch: 'Fetch', fetching: 'Fetching…',
    fromFile: 'From a file', mine: 'Copy my current circuit', mineHelp: 'The circuit you are working on as text, to paste in a forum, a Discord or a message: whoever receives it pastes it here.', mineBtn: 'Copy my circuit as text',
    formats: 'Recognized formats', f1: 'Circuit as text', f1d: 'this app\'s short format', f2: 'Wokwi', f2d: 'diagram.json (paste the program separately afterwards)', f3: 'KiCad', f3d: '.kicad_sch file (schematic)', f4: 'EasyEDA', f4d: 'exported schematic JSON (EasyEDA module)', f5: 'Program', f5d: 'Arduino C++ or MicroPython: added to the open circuit\'s board', f6: 'Community project / .dez', f6d: 'this app\'s own files',
    safe: 'Nothing is executed on import; programs are flagged so you can review them before uploading.', urlErr: 'Invalid address: use an https address.', netErr: 'Download failed (network, or the server refuses). Open the page, copy the content and paste it here.', big: 'Content too large (2 MB max).',
    syntax: 'Text syntax', syntaxBody: 'title: My circuit\nR1 resistor 470 @400,200      ← part: LABEL TYPE value @x,y,rotation (position optional)\nLED1 led Red\nGND1 ground\nR1.2 LED1.A                    ← link: PIN PIN (a ground is written without a pin)\n@code UNO1 … @end              ← the board\'s program',
  },
};

const EXAMPLE = 'title: LED avec bouton\nV1 battery 9V\nR1 resistor 470\nSW1 button\nLED1 led Red\nGND1 ground\nV1.+ R1.1\nR1.2 SW1.1\nSW1.2 LED1.A\nLED1.K GND1\nV1.- GND1\n';
const KEY = 'electronmouvement.steps';
const loadDone = (): Record<string, number[]> => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
const saveDone = (d: Record<string, number[]>) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* stockage indisponible */ } };

// Adresse GitHub « blob » → fichier brut ; le reste est pris tel quel.
const rawUrl = (u: string) => u.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/, 'https://raw.githubusercontent.com/$1/$2/$3');

async function build(p: Project): Promise<{ circuit: Circuit; text: string }> {
  if ('net' in p.src) { const circuit = fromNetlist(p.src.net).circuit; return { circuit, text: p.src.net }; }
  const circuit = p.src.fn.startsWith('aop-') ? (await import('../core/sampleOpamp')).sampleOpamp(p.src.fn as AopId) : p.src.fn === '555' ? (await import('../core/sample555')).sample555() : p.src.fn === 'relay' ? (await import('../core/sampleRelay')).sampleRelay() : (await import('../core/sampleEsp32')).sampleEsp32();
  return { circuit, text: toNetlist(circuit) };
}
const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);

export default function ProjectsPanel({ lang, circuit, focus, onOpen, onImport }: { lang: Lang; circuit: Circuit; focus?: string; onOpen: (c: Circuit, view: View | 'enclosure') => void; onImport: (text: string, name?: string) => Promise<void> }) {
  const s = lang === 'fr' ? S.fr : S.en;
  const [mode, setMode] = useState<'guided' | 'import'>('guided');
  const [level, setLevel] = useState<0 | Level>(0), [cat, setCat] = useState<'' | Cat>('');
  const [cur, setCur] = useState<string | null>(focus ?? null);
  const [done, setDone] = useState(loadDone);
  const [msg, setMsg] = useState(''), [bad, setBad] = useState(false), [busy, setBusy] = useState(false);
  const [text, setText] = useState(''), [url, setUrl] = useState('');
  useEffect(() => { if (focus) { setMode('guided'); setCur(focus); window.scrollTo(0, 0); } }, [focus]);
  const say = (m: string, isErr = false) => { setMsg(m); setBad(isErr); };
  const tick = (id: string, i: number) => setDone(d => { const set = new Set(d[id] ?? []); set.has(i) ? set.delete(i) : set.add(i); const n = { ...d, [id]: [...set] }; saveDone(n); return n; });
  const reset = (id: string) => setDone(d => { const n = { ...d, [id]: [] }; saveDone(n); return n; });
  const run = async (f: () => Promise<void>) => { setBusy(true); say(''); try { await f(); } catch (e) { say('⚠ ' + tr((e as Error).message), true); } finally { setBusy(false); } };
  const doImport = (t: string, name?: string) => run(() => onImport(t, name));
  const fetchUrl = () => run(async () => {
    let u: URL; try { u = new URL(rawUrl(url.trim())); if (u.protocol !== 'https:') throw 0; } catch { throw new Error(s.urlErr); }
    let r: Response; try { r = await fetch(u.href); if (!r.ok) throw 0; } catch { throw new Error(s.netErr); }
    const t = await r.text(); if (t.length > 2e6) throw new Error(s.big);
    setText(t); await onImport(t, u.pathname.split('/').pop());
  });
  const flash = (ok: boolean) => say(ok ? s.copied : '⚠ ' + s.netErr, !ok);

  const p = cur ? PROJECTS.find(x => x.id === cur) : undefined;
  const list = PROJECTS.filter(x => (!level || x.level === level) && (!cat || x.cat === cat));
  const T = p && pick(p.t, lang);

  return <div className="lr">
    <div className="row" role="group" aria-label="mode">
      <button aria-pressed={mode === 'guided'} onClick={() => { setMode('guided'); say(''); }}>{s.guided}</button>
      <button aria-pressed={mode === 'import'} onClick={() => { setMode('import'); say(''); }}>{s.imp}</button>
    </div>

    {mode === 'guided' && !p && <>
      <p style={{ color: 'var(--muted)' }}>{s.introGuided}</p>
      <div className="row">
        <select aria-label={s.level} value={level} onChange={e => setLevel(+e.target.value as 0 | Level)} style={{ width: 'auto' }}><option value={0}>{s.level} : {s.all}</option>{([1, 2, 3] as const).map(n => <option key={n} value={n}>{levelName(n, lang)}</option>)}</select>
        <select aria-label={s.cat} value={cat} onChange={e => setCat(e.target.value as Cat | '')} style={{ width: 'auto' }}><option value="">{s.cat} : {s.all}</option>{(Object.keys(CAT) as Cat[]).map(c => <option key={c} value={c}>{catName(c, lang)}</option>)}</select>
      </div>
      {([1, 2, 3] as const).map(lv => { const items = list.filter(x => x.level === lv); return items.length ? <section key={lv}>
        <h2>{levelName(lv, lang)}</h2>
        <div className="lr-grid">{items.map(x => { const t = pick(x.t, lang), n = (done[x.id] ?? []).length; return <button key={x.id} className="card lr-card" onClick={() => { setCur(x.id); window.scrollTo(0, 0); }}>
          <b>{n >= t.steps.length ? '✓ ' : ''}{t.title}</b>
          <span className="lr-skills">{t.goal}</span>
          <span className="lr-head"><span className="lr-tag">{catName(x.cat, lang)}</span><span className="lr-tag">~{x.min} {s.min}</span>{'net' in x.src && x.src.net.includes('@code') || 'net' in x.src && x.src.net.includes('@py') ? <span className="lr-tag">{'</>'} {s.hasCode}</span> : null}{n > 0 && <span className="lr-tag">{n}/{t.steps.length}</span>}</span>
        </button>; })}</div>
      </section> : null; })}
      {!list.length && <p>{s.empty}</p>}
    </>}

    {mode === 'guided' && p && T && <article className="card lr-detail">
      <button onClick={() => { setCur(null); say(''); }}>{s.back}</button>
      <h2 style={{ marginBottom: 4 }}>{T.title}</h2>
      <div className="lr-head"><span className="lr-tag" data-l={p.level}>{levelName(p.level, lang)}</span><span className="lr-tag">{catName(p.cat, lang)}</span><span className="lr-tag">~{p.min} {s.min}</span></div>
      {lang !== 'fr' && lang !== 'en' && !p.t[lang] && <p style={{ color: 'var(--muted)' }}>{s.fallback}</p>}
      <p><b>{s.goal} : </b>{T.goal}</p>
      <div className="row">
        <button className="p" disabled={busy} onClick={() => run(async () => { const b = await build(p); onOpen(b.circuit, p.view ?? 'schematic'); })}>▶ {s.open}</button>
        <button disabled={busy} onClick={() => run(async () => { flash(await copy((await build(p)).text)); })}>{s.copyText}</button>
      </div>
      {msg && <p role="status" className={bad ? 'err' : ''}>{msg}</p>}
      <h3>{s.concepts}</h3><ul>{T.concepts.map(c => <li key={c}>{c}</li>)}</ul>
      <h3>{s.parts}</h3><ul>{T.parts.map(c => <li key={c}>{c}</li>)}</ul>
      <h3>{s.steps} <span className="lr-tag">{(done[p.id] ?? []).length}/{T.steps.length} {s.progress}</span></h3>
      <ol className="lr-steps lr-check">{T.steps.map(([h, b], i) => { const on = (done[p.id] ?? []).includes(i); return <li key={i} data-on={on}>
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', margin: 0 }}><input type="checkbox" style={{ width: 'auto', marginTop: 4 }} checked={on} onChange={() => tick(p.id, i)} /><span><b>{h}</b><br />{b}</span></label>
      </li>; })}</ol>
      {(done[p.id] ?? []).length > 0 && <button onClick={() => reset(p.id)}>{s.reset}</button>}
      <h3>{s.observe}</h3><p>{T.observe}</p>
      <h3>{s.pitfalls}</h3><p>{T.pitfalls}</p>
      <h3>{s.next}</h3><p>{T.next}</p>
    </article>}

    {mode === 'import' && <>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{s.impTitle}</h2>
        <p style={{ color: 'var(--muted)' }}>{s.impHelp}</p>
        <textarea aria-label={s.impTitle} dir="ltr" placeholder={s.ph} value={text} onChange={e => setText(e.target.value)} rows={9} style={{ fontFamily: 'ui-monospace,monospace', fontSize: '.85rem' }} />
        <div className="row" style={{ marginTop: 8 }}>
          <button className="p" disabled={busy || !text.trim()} onClick={() => doImport(text)}>{s.importBtn}</button>
          <button disabled={!text} onClick={() => { setText(''); say(''); }}>{s.clear}</button>
          <button onClick={() => setText(EXAMPLE)}>{s.example}</button>
          <label className="file"><input type="file" accept=".json,.dez,.kicad_sch,.ino,.py,.txt,.cpp" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { const t = await f.text(); setText(t); await doImport(t, f.name); } }} /><span role="button" tabIndex={0}>{s.fromFile}</span></label>
        </div>
        {msg && <p role="status" className={bad ? 'err' : ''}>{msg}</p>}
        <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginBottom: 0 }}>🛡 {s.safe}</p>
      </div>
      <div className="card">
        <label style={{ margin: 0 }}>{s.fromUrl}</label>
        <div className="row" style={{ marginTop: 6, marginBottom: 0 }}>
          <input type="url" dir="ltr" placeholder={s.urlPh} value={url} onChange={e => setUrl(e.target.value)} style={{ flex: '1 1 260px' }} />
          <button disabled={busy || !url.trim()} onClick={fetchUrl}>{busy ? s.fetching : s.fetch}</button>
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{s.mine}</h3>
        <p style={{ color: 'var(--muted)' }}>{s.mineHelp}</p>
        <button disabled={!circuit.parts.length} onClick={async () => flash(await copy(toNetlist(circuit)))}>{s.mineBtn}</button>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{s.formats}</h3>
        <ul>{[[s.f1, s.f1d], [s.f2, s.f2d], [s.f3, s.f3d], [s.f4, s.f4d], [s.f5, s.f5d], [s.f6, s.f6d]].map(([a, b]) => <li key={a}><b>{a}</b> : {b}</li>)}</ul>
        <details><summary>{s.syntax}</summary><pre dir="ltr"><code>{s.syntaxBody}</code></pre></details>
      </div>
    </>}
  </div>;
}
