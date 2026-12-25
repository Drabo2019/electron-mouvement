import { setErrLang } from './core/errLang';
import { lazy, Suspense, useEffect, useState } from 'react';
import { BOARDS } from './core/boards';
import { addPart, parseDez, serialize, type Circuit, type View } from './core/circuit';
import { sample } from './core/sample';
import { sync } from './core/sync';
import { detectLang, LANGS, loadDict, RTL, type Dict, type Lang } from './i18n';
import fr from './i18n/fr';
import { xt } from './ui/xt';
import Brand from './ui/Brand';
import Salon, { type SalonId } from './ui/Salon';
import { aiText } from './ui/aiText';
import { nbText } from './ui/notebookText';
import type { Notebook as Book } from './core/notebook';
import { configured as accounts, finishSignIn } from './account/cloud';
import { DOCS_LABEL, PRIVACY_LABEL } from './ui/docsLabels';
import { LEARN_LABEL, PROJECTS_LABEL } from './learn/labels';
import { IOT_LABEL } from './iot/label';
import { MissionCtx, TITLES, missionTitle, RELAY_NAME } from './ui/missionContext';
import { AOP_IDS, aopName, type AopId } from './ui/aopNames';
import { tr } from './core/errLang';
import { canFullscreen, detach, popParam, toggleFullscreen } from './ui/popout';

const Editor = lazy(() => import('./ui/Editor'));
const Home = lazy(() => import('./ui/Home'));
const Pcb = lazy(() => import('./ui/Pcb'));
const Enclosure = lazy(() => import('./ui/Enclosure'));
const Breadboard = lazy(() => import('./ui/Breadboard'));
const BoardGuide = lazy(() => import('./ui/BoardGuide'));
const HardwarePanel = lazy(() => import('./ui/HardwarePanel'));
const ModulesPanel = lazy(() => import('./ui/ModulesPanel'));
const AiPanel = lazy(() => import('./ui/AiPanel'));
const CommunityPanel = lazy(() => import('./ui/CommunityPanel'));
const DocsPanel = lazy(() => import('./ui/DocsPanel'));
const LearnPanel = lazy(() => import('./ui/LearnPanel'));
const ProjectsPanel = lazy(() => import('./ui/ProjectsPanel'));
const AccountPanel = lazy(() => import('./ui/AccountPanel'));
const IotStudio = lazy(() => import('./ui/IotStudio'));
const Notebook = lazy(() => import('./ui/Notebook'));
const SelfTest = lazy(() => import('./ui/SelfTest'));
const EmcTest = lazy(() => import('./ui/EmcTest'));
const EMC_LABEL: Record<Lang, string> = { fr: 'Tester la CEM', en: 'Test EMC', de: 'EMV prüfen', es: 'Probar CEM', pt: 'Testar CEM', sw: 'Jaribu EMC', ar: 'اختبر التوافق الكهرومغناطيسي' };
// le libellé seul est chargé au départ ; les explications arrivent avec le panneau
const TEST_LABEL: Record<Lang, string> = { fr: 'Tester mon circuit', en: 'Test my circuit', de: 'Schaltung testen', es: 'Probar mi circuito', pt: 'Testar o meu circuito', sw: 'Jaribu saketi yangu', ar: 'اختبر دارتي' };
type Tab = 'home' | 'view' | 'boards' | 'hw' | 'ai' | 'community' | 'modules' | 'docs' | 'about' | 'learn' | 'projects' | 'iot';
const store = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ } return null; };
// Appareil modeste : économie de données demandée, 2 Go de mémoire ou moins, ou 2 cœurs ou moins. Le choix de l'utilisateur (bouton ⚡) l'emporte.
const weakDevice = () => { const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }; return !!n.connection?.saveData || (n.deviceMemory ?? 8) <= 2 || (n.hardwareConcurrency ?? 8) <= 2; };

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const [t, setT] = useState<Dict>(fr);
  const [theme, setTheme] = useState(store('electronmouvement.theme') ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  const [lite, setLite] = useState(() => { const c = store('electronmouvement.lite'); return c === null ? weakDevice() : c === '1'; });
  const [sym, setSym] = useState(store('electronmouvement.sym') ?? 'iec');
  const pop = useState(popParam)[0]; // fenêtre détachée : une seule vue, en pleine page
  const [tab, setTab] = useState<Tab>(() => pop ? 'view' : (sessionStorage.getItem('electronmouvement.tab') as Tab | null) ?? 'home');
  // le montage en cours est gardé sur l'appareil
  const [circuit, setRaw] = useState<Circuit>(() => { try { return parseDez(store('electronmouvement.circuit')!); } catch { return sample; } });
  // synchro des vues : suspendue pendant les missions qui enseignent justement le placement à la main
  const [autoSync, setAutoSync] = useState(store('electronmouvement.sync') !== '0');
  const [mission, setMission] = useState(store('electronmouvement.mission') || '');
  const syncFor = (m: string) => autoSync && m !== 'breadboard' && m !== 'pcb'; const syncNow = syncFor(mission);
  // le cahier appartient au projet, pas à l'historique du montage : annuler un fil ne doit pas effacer des notes
  // le cahier, les attentes et l'historique des tests appartiennent au projet : une annulation sur le schéma ne les efface pas
  const keepBook = (c: Circuit) => (cur: Circuit): Circuit => ({ ...c, notebook: cur.notebook, expect: cur.expect, testLog: cur.testLog });
  const setCircuit = (c: Circuit, from: View = 'schematic') => setRaw(keepBook(syncNow ? sync(c, from) : c));
  const [book, setBook] = useState(false);
  useEffect(() => { store('electronmouvement.sync', autoSync ? '1' : '0'); }, [autoSync]);
  useEffect(() => { if (syncNow) setRaw(c => sync(c, 'schematic')); }, [syncNow]);
  const [prev, setPrev] = useState<Circuit | null>(() => { try { return parseDez(store('electronmouvement.prev')!); } catch { return null; } });
  const [loaded, setLoaded] = useState(0);
  const [won, setWon] = useState(() => (store('electronmouvement.won') ?? '').split(',').filter(Boolean));
  useEffect(() => { store('electronmouvement.circuit', serialize(circuit)); }, [circuit]);
  // une autre fenêtre (vue détachée) a modifié le montage : on le recharge (le contenu identique ne relance rien)
  useEffect(() => { const on = (e: StorageEvent) => { if (e.key !== 'electronmouvement.circuit' || !e.newValue) return; try { const c = parseDez(e.newValue); setRaw(cur => serialize(cur) === e.newValue ? cur : c); } catch { /* */ } }; addEventListener('storage', on); return () => removeEventListener('storage', on); }, []);
  useEffect(() => { store('electronmouvement.prev', prev ? serialize(prev) : ''); }, [prev]);
  useEffect(() => { store('electronmouvement.mission', mission); }, [mission]);
  useEffect(() => { store('electronmouvement.won', won.join(',')); }, [won]);
  // d'une mission à l'autre, le « montage précédent » reste celui de l'utilisateur
  const load = (c: Circuit, next = '') => { if (!(mission && next)) setPrev(circuit); setRaw(syncFor(next) ? sync(c, 'schematic') : c); setMission(next); setLoaded(n => n + 1); };
  const [view, setView] = useState<View | 'enclosure'>(() => pop ?? (sessionStorage.getItem('electronmouvement.view') as View | 'enclosure' | null) ?? 'schematic');
  useEffect(() => { if (pop) return; sessionStorage.setItem('electronmouvement.tab', tab); sessionStorage.setItem('electronmouvement.view', view); }, [tab, view]);
  const [error, setError] = useState('');
  // « Tester mon circuit » : panneau ouvert, et pièce à montrer sur le schéma
  const [testing, setTesting] = useState<false | 'circuit' | 'emc'>(false); const [focus, setFocus] = useState<{ id: number; n: number }>();
  const [projFocus, setProjFocus] = useState<string>();

  useEffect(() => { setErrLang(lang).then(() => loadDict(lang)).then(setT); store('electronmouvement.lang', lang); document.documentElement.lang = lang; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { document.documentElement.dataset.theme = theme; store('electronmouvement.theme', theme); }, [theme]);
  useEffect(() => { store('electronmouvement.sym', sym); }, [sym]);
  useEffect(() => { document.body.classList.toggle('lite', lite); }, [lite]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  const [report, setReport] = useState<string[]>([]);
  // aide IA disponible dans tous les salons : ouverte une fois, elle garde la conversation
  const [helper, setHelper] = useState<'no' | 'open' | 'hidden'>('no');
  const [signed, setSigned] = useState(0); // connexion terminée : le panneau Compte se relit
  // retour de la connexion OpenRouter (?code=…) : la clé est enregistrée, l'adresse nettoyée
  useEffect(() => {
    const u = new URL(location.href), code = u.searchParams.get('code'), auth = u.searchParams.has('auth'); // auth : retour de connexion au compte
    if (!code && !auth) return;
    for (const k of ['code', 'auth', 'error', 'error_code', 'error_description']) u.searchParams.delete(k);
    const why = new URL(location.href).searchParams.get('error_description'); history.replaceState(null, '', u);
    if (auth) { setTab('projects'); if (code && accounts) finishSignIn(code).then(() => setSigned(n => n + 1)).catch(e => { setError((e as Error).message); setTab('view'); }); else if (why) { setError(why); setTab('view'); } return; }
    if (!code) return;
    import('./ai/openrouter').then(m => m.finishOpenRouter(code)).then(ok => { if (ok) setTab('ai'); }).catch(e => { setError((e as Error).message); setTab('view'); });
  }, []);
  // Reconnaît le format du texte (KiCad, EasyEDA, Wokwi, projet communautaire, .dez, programme, circuit en texte), charge le résultat et remplit le rapport.
  const importText = async (text: string, name = '') => {
    setReport([]);
    const T = text.trim(); if (!T) throw new Error(t.err_file);
    if (/\.kicad_sch$/i.test(name) || /^\s*\(\s*kicad_sch/.test(T)) { const { importKicadSch } = await import('./import/kicad'); const r = importKicadSch(text, name.replace(/\.kicad_sch$/i, '')); load(r.circuit); setReport([`KiCad : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]); }
    else if (/"schematics"|"shape"\s*:\s*\[/.test(text) && text.includes('LIB~')) {
      const { loadModule } = await import('./core/modules'); let mod;
      try { mod = await loadModule('easyeda'); } catch (e) { throw new Error((e as Error).message === 'MODULE_MISSING' ? t.mod_need : (e as Error).message); }
      const r = mod.importEasyEda(text, name.replace(/\.json$/i, '')); load(r.circuit);
      setReport([`EasyEDA : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]);
    } else if (T.startsWith('{') && /"connections"\s*:/.test(T) && /"parts"\s*:/.test(T)) {
      const r = (await import('./core/netlist')).fromWokwi(text); load(r.circuit); setReport(['Wokwi : ' + r.circuit.parts.length + ' ' + t.parts, ...r.warnings]);
    } else if (T.startsWith('{') && /"kind"\s*:\s*"em-project"/.test(T)) {
      const r = await (await import('./community/pack')).readPack(text); load(r.pack.circuit); setReport([`${r.pack.meta.title} — ${r.pack.meta.author} (${r.pack.meta.license})`, ...r.warnings]);
    } else if (T.startsWith('{')) load(parseDez(text));
    else {
      const n = await import('./core/netlist');
      const lang2 = n.looksLikeSketch(T) ? 'cpp' : n.looksLikePython(T) ? 'py' : null;
      if (lang2) { const r = n.placeCode(circuit, text, lang2); load(r.circuit); setReport([`${r.note} : ${lang2 === 'py' ? 'MicroPython' : 'Arduino C++'}`, 'Relisez le programme avant de le téléverser sur une carte.']); }
      else { const r = n.fromNetlist(text); load(r.circuit); setReport([`${r.circuit.parts.length} ${t.parts}, ${r.circuit.wires.length} ${t.wires}`, ...r.warnings]); }
    }
    setError('');
  };
  const openFile = async (f?: File) => { if (!f) return; try { await importText(await f.text(), f.name); } catch (e) { setError((e as Error).message || t.err_file); } };
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize(circuit)], { type: 'application/json' })); a.download = (circuit.title || 'circuit') + '.dez'; a.click(); URL.revokeObjectURL(a.href); };
  const example = async (k: string) => {
    setReport([]); setError(''); if (view === 'enclosure') setView('schematic'); // sinon on reste dans la vue ouverte (plaque, carte)
    if (k === 'led') load(sample);
    else if (k === '555') load((await import('./core/sample555')).sample555());
    else if (k === 'relay') load((await import('./core/sampleRelay')).sampleRelay());
    else if (k === 'esp32') { load((await import('./core/sampleEsp32')).sampleEsp32()); }
    else if ((AOP_IDS as readonly string[]).includes(k)) { load((await import('./core/sampleOpamp')).sampleOpamp(k as AopId)); }
    else if (k === 'new') load({ format: 'electronmouvement', version: 1, title: t.new_circuit, parts: [], wires: [], nextId: 1 });
  };
  const startMission = async (id: string) => {
    const m = (await import('./core/missions')).MISSIONS.find(x => x.id === id); if (!m) return; const { localStart } = await import('./core/missionsL');
    setReport([]); setError(''); const c = localStart(m.start(), m.id, lang); load(c, m.id);
    if (!(view === 'breadboard' && m.view === 'schematic' && !c.wires.length)) setView(m.view); // montage à câbler de zéro : faisable sur la plaque, on y reste
  };
  // boutons du Guide : ouvrir un montage, une mission, un projet ou un salon
  const openGuide = (kind: 'example' | 'mission' | 'project' | 'breadboard' | 'learn', id = '') => {
    if (kind === 'learn') return setTab('learn');
    if (kind === 'project') { setProjFocus(id); return setTab('projects'); }
    setTab('view');
    if (kind === 'breadboard') setView('breadboard'); else if (kind === 'mission') startMission(id); else example(id);
  };
  const state = mission ? { id: mission, lang, setView, quit: () => setMission(''), start: startMission, win: (id: string) => setWon(w => w.includes(id) ? w : [...w, id]) } : null;
  const tabs: [Tab, string][] = [['home', t.tab_home], ['view', t.tab_view], ['iot', IOT_LABEL], ['learn', LEARN_LABEL[lang]], ['projects', PROJECTS_LABEL[lang]], ['boards', t.tab_boards], ['hw', t.tab_hw], ['ai', t.tab_ai], ['community', t.tab_community], ['modules', t.tab_modules], ['docs', DOCS_LABEL[lang]], ['about', t.tab_about]];

  const viewEl = view === 'schematic' ? <Suspense fallback={<p>…</p>}><Editor key={loaded} focus={focus} t={t} lang={lang} circuit={circuit} setCircuit={c => setCircuit(c, 'schematic')} iec={sym === 'iec'} openProject={id => { setProjFocus(id); setTab('projects'); }} run={(k, id) => k === 'example' ? example(id) : startMission(id)} /></Suspense> : view === 'breadboard' ? <Suspense fallback={<p>…</p>}><Breadboard key={loaded} t={t} lang={lang} circuit={circuit} setCircuit={c => setCircuit(c, 'breadboard')} openProject={id => { setProjFocus(id); setTab('projects'); }} run={(k, id) => k === 'example' ? example(id) : startMission(id)} /></Suspense> : view === 'pcb' ? <Suspense fallback={<p>…</p>}><Pcb key={loaded} t={t} lang={lang} auto={syncNow} circuit={circuit} setCircuit={c => setCircuit(c, 'pcb')} /></Suspense> : view === 'enclosure' ? <Suspense fallback={<p>…</p>}><Enclosure key={loaded} t={t} lang={lang} circuit={circuit} setCircuit={c => setCircuit(c, 'pcb')} /></Suspense> : null;
  const fs = canFullscreen();
  if (pop) return (<div className="popshell">
    <div className="popbar"><strong>{pop === 'enclosure' ? xt(lang).enc : ({ breadboard: t.view_breadboard, schematic: t.view_schematic, pcb: t.view_pcb })[pop]}</strong><span className="meta">{circuit.title} · {circuit.parts.length} {t.parts}</span><span className="gap" />
      <button aria-label={t.theme} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>◐</button>
      {fs && <button onClick={toggleFullscreen} title={xt(lang).fullscreen}>⛶ {xt(lang).fullscreen}</button>}
      <button onClick={() => window.close()} title={xt(lang).pop_close}>✕ {xt(lang).pop_close}</button></div>
    {error && <p className="err" role="alert">{tr(error)}</p>}
    <MissionCtx.Provider value={null}>{viewEl}</MissionCtx.Provider>
  </div>);

  const salonId = (tab === 'view' ? view : tab) as SalonId;
  const salonName = tab === 'view' ? (view === 'enclosure' ? xt(lang).enc : ({ breadboard: t.view_breadboard, schematic: t.view_schematic, pcb: t.view_pcb })[view]) : tabs.find(x => x[0] === tab)![1];
  const hasGuide = tab !== 'home' && tab !== 'about' && tab !== 'iot';

  return (<>
    <div className="top">
    <header>
      <Brand name={t.app} onHome={() => { setTab('home'); window.scrollTo({ top: 0 }); }} />
      <select aria-label={t.lang} value={lang} onChange={e => setLang(e.target.value as Lang)} style={{ width: 'auto' }}>{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select aria-label={t.sym} value={sym} onChange={e => setSym(e.target.value)} style={{ width: 'auto' }}><option value="iec">CEI</option><option value="ansi">ANSI</option></select>
      <button aria-label={t.theme} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>◐</button>
      <button aria-pressed={book} title={nbText(lang).title} onClick={() => setBook(!book)}>📓 {nbText(lang).title}</button>
      <button aria-pressed={lite} title={t.lite} onClick={() => { store('electronmouvement.lite', lite ? '0' : '1'); setLite(!lite); }}>{lite ? '⚡✓' : '⚡'}</button>
    </header>
    <nav role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</nav>
    </div>
    <main>
      {hasGuide && tab !== 'view' && <Salon key={salonId} id={salonId} name={salonName} t={t} lang={lang} askAi={tab === 'ai' ? undefined : () => setHelper('open')} />}
      {tab === 'home' && <Suspense fallback={<p>…</p>}><Home t={t} lang={lang} lite={lite} go={(k, v) => { setTab(k as Tab); if (v) setView(v as View); else if (k === 'view') setView('schematic'); }} openProject={id => { setProjFocus(id); setTab('projects'); }} /></Suspense>}
      {tab === 'learn' && <Suspense fallback={<p>…</p>}><LearnPanel lang={lang} go={(k, project) => { setTab(k); setProjFocus(project); }} /></Suspense>}
      {tab === 'projects' && accounts && <Suspense fallback={<p>…</p>}><AccountPanel key={signed} lang={lang} circuit={circuit} onOpen={c => { setReport([]); setError(''); load(c); setView('schematic'); setTab('view'); }} /></Suspense>}
      {tab === 'projects' && <Suspense fallback={<p>…</p>}><ProjectsPanel lang={lang} circuit={circuit} focus={projFocus} onOpen={(c, v) => { setReport([]); setError(''); load(c); setView(v); setTab('view'); }} onImport={async (text, name) => { await importText(text, name); setView('schematic'); setTab('view'); }} /></Suspense>}
      {tab === 'boards' && <Suspense fallback={<p>…</p>}><BoardGuide t={t} lang={lang} use={type => { setCircuit(addPart(circuit, type, (BOARDS[type]?.prefix ?? 'U') + (circuit.parts.filter(p => p.type === type).length + 1))); setView('schematic'); setTab('view'); }} /></Suspense>}
      {tab === 'view' && <>
        <div className="appbar">
          <div className="views" role="group" aria-label={t.view}>{([['breadboard', t.view_breadboard], ['schematic', t.view_schematic], ['pcb', t.view_pcb], ['enclosure', xt(lang).enc]] as const).map(([v, l]) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{l}</button>)}</div>
          <button title={xt(lang).detach_hint} onClick={() => { if (!detach(view)) setError(xt(lang).pop_blocked); }}>⧉ {xt(lang).detach}</button>
          <button className="run" aria-pressed={testing === 'circuit'} onClick={() => setTesting(testing === 'circuit' ? false : 'circuit')}>🧪 {TEST_LABEL[lang]}</button>
          <button className="run" aria-pressed={testing === 'emc'} onClick={() => setTesting(testing === 'emc' ? false : 'emc')}>🧲 {EMC_LABEL[lang]}</button>
          {fs && <button title={xt(lang).fullscreen} aria-label={xt(lang).fullscreen} onClick={toggleFullscreen}>⛶</button>}
          <select aria-label={t.examples} value="" onChange={e => example(e.target.value)}><option value="">{t.examples}…</option><option value="led">LED</option><option value="555">NE555</option><option value="relay">{RELAY_NAME[lang] ?? 'Relais'}</option><option value="esp32">ESP32</option><optgroup label="AOP / Op-amp">{AOP_IDS.map(k => <option key={k} value={k}>{aopName(k, lang)}</option>)}</optgroup><option value="new">+ {t.new_circuit}</option></select>
          <select aria-label={t.missions} value="" onChange={e => startMission(e.target.value)}><option value="">{t.missions}{won.length ? ` (${won.length}/${Object.keys(TITLES).length})` : ''}…</option>{Object.entries(TITLES).map(([k, v], i) => <option key={k} value={k}>{won.includes(k) ? '✓' : `${i + 1}.`} {missionTitle(k as keyof typeof TITLES, lang)}</option>)}</select>
          <label className="file"><input type="file" accept=".dez,.json,.kicad_sch" hidden onChange={e => { openFile(e.target.files?.[0]); e.target.value = ''; }} /><span role="button" tabIndex={0}>{t.open}</span></label>
          <button aria-pressed={autoSync} title={xt(lang).sync_hint} onClick={() => setAutoSync(!autoSync)}>{autoSync ? '🔗 ' : '⛓ '}{xt(lang).sync}</button>
          <button onClick={save}>{t.save}</button>
          {prev && <button onClick={() => { load(prev); setPrev(null); }}>↶ {t.prev_circuit}</button>}
          <span className="meta">{circuit.title} · {circuit.parts.length} {t.parts} · {circuit.wires.filter(w => w.view === view).length} {t.wires}</span>
        </div>
        <Salon key={salonId} id={salonId} name={salonName} t={t} lang={lang} askAi={() => setHelper('open')} />
        {error && <p className="err" role="alert">{tr(error)}</p>}
        {report.length > 0 && <div className="card" role="status">{report.map((w, i) => <p key={i} className={i ? "warn" : ""} style={{ margin: "2px 0" }}>{i ? "⚠ " : "✓ "}{tr(w)}</p>)}</div>}
        {view === 'schematic' && typeof circuit.simNote === 'string' && <p className="card sim-note" role="note"><span>▶ {circuit.simNote}</span><button aria-label={xt(lang).pop_close} title={xt(lang).pop_close} onClick={() => setRaw({ ...circuit, simNote: undefined })}>✕</button></p>}
        {testing === 'circuit' && <Suspense fallback={<p>…</p>}><SelfTest lang={lang} circuit={circuit} update={setRaw} onClose={() => { setTesting(false); setFocus(undefined); }} show={id => { setView('schematic'); setFocus(f => ({ id, n: (f?.n ?? 0) + 1 })); }} /></Suspense>}
        {testing === 'emc' && <Suspense fallback={<p>…</p>}><EmcTest lang={lang} title={EMC_LABEL[lang]} circuit={circuit} onClose={() => { setTesting(false); setFocus(undefined); }} show={id => { setView('schematic'); setFocus(f => ({ id, n: (f?.n ?? 0) + 1 })); }} showMap={() => { setRaw({ ...circuit, bench: { ...(circuit.bench as object | undefined), map: true } }); setView('breadboard'); }} /></Suspense>}
        <MissionCtx.Provider value={state}>
        {viewEl}
        </MissionCtx.Provider>
      </>}
      <Suspense fallback={<p>…</p>}>
        {tab === 'hw' && <HardwarePanel t={t} circuit={circuit} />}
        {tab === 'ai' && <AiPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} open={openGuide} />}
        {tab === 'community' && <CommunityPanel t={t} lang={lang} circuit={circuit} setCircuit={c => load(c)} />}
      </Suspense>
      {tab === 'iot' && <Suspense fallback={<p>…</p>}><IotStudio lang={lang} circuit={circuit} setCircuit={c => setRaw(keepBook(c))} go={setTab} onSimulate={c => { setReport([]); setError(''); load(c); setView('schematic'); setTab('view'); }} /></Suspense>}
      {tab === 'docs' && <Suspense fallback={<p>…</p>}><DocsPanel lang={lang} /></Suspense>}
      {tab === 'modules' && <Suspense fallback={<p>…</p>}><ModulesPanel t={t} /></Suspense>}
      {tab === 'about' && <div className="card"><p>{t.about_text}</p><p style={{ color: 'var(--muted)' }}>MIT License — Électron Mouvement 0.1.0</p><p><a href={`privacy.html#${lang}`} target="_blank" rel="noreferrer">{PRIVACY_LABEL[lang]}</a></p><p><a href="licences.txt" target="_blank" rel="noreferrer">avr8js · rp2040js · pico-bootrom · MicroPython : licences</a></p></div>}
    </main>
    {book && <Suspense fallback={null}><Notebook key={loaded} lang={lang} title={circuit.title} book={circuit.notebook as Book | undefined} onChange={b => setRaw(c => ({ ...c, notebook: b }))} onClose={() => setBook(false)} /></Suspense>}
    {tab !== 'ai' && tab !== 'home' && helper !== 'open' && <button className="p aifab" onClick={() => setHelper('open')}>✨ {aiText(lang).ask_ai}</button>}
    {tab !== 'ai' && helper !== 'no' && <aside className="aidrawer" hidden={helper !== 'open'} aria-label={t.tab_ai}>
      <div className="row" style={{ justifyContent: 'space-between' }}><strong>✨ {t.tab_ai}</strong><button onClick={() => setHelper('hidden')}>✕ {aiText(lang).close}</button></div>
      <Suspense fallback={<p>…</p>}><AiPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} context={salonName} open={openGuide} /></Suspense>
    </aside>}
  </>);
}

