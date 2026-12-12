import { lazy, Suspense, useEffect, useState } from 'react';
import { BOARDS } from './core/boards';
import { addPart, parseDez, serialize, type Circuit, type View } from './core/circuit';
import { sample } from './core/sample';
import { detectLang, LANGS, loadDict, RTL, type Dict, type Lang } from './i18n';
import fr from './i18n/fr';
import { DOCS_LABEL } from './ui/docsLabels';
import { MissionCtx, TITLES } from './ui/missionContext';

const Editor = lazy(() => import('./ui/Editor'));
const Home = lazy(() => import('./ui/Home'));
const Pcb = lazy(() => import('./ui/Pcb'));
const Breadboard = lazy(() => import('./ui/Breadboard'));
const BoardGuide = lazy(() => import('./ui/BoardGuide'));
const HardwarePanel = lazy(() => import('./ui/HardwarePanel'));
const ModulesPanel = lazy(() => import('./ui/ModulesPanel'));
const AiPanel = lazy(() => import('./ui/AiPanel'));
const CommunityPanel = lazy(() => import('./ui/CommunityPanel'));
const DocsPanel = lazy(() => import('./ui/DocsPanel'));
type Tab = 'home' | 'view' | 'boards' | 'hw' | 'ai' | 'community' | 'modules' | 'docs' | 'about';
const store = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ } return null; };

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const [t, setT] = useState<Dict>(fr);
  const [theme, setTheme] = useState(store('electronmouvement.theme') ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  const [lite, setLite] = useState(store('electronmouvement.lite') === '1');
  const [sym, setSym] = useState(store('electronmouvement.sym') ?? 'iec');
  const [tab, setTab] = useState<Tab>('home');
  // le montage en cours est gardé sur l'appareil
  const [circuit, setCircuit] = useState<Circuit>(() => { try { return parseDez(store('electronmouvement.circuit')!); } catch { return sample; } });
  const [prev, setPrev] = useState<Circuit | null>(() => { try { return parseDez(store('electronmouvement.prev')!); } catch { return null; } });
  const [loaded, setLoaded] = useState(0);
  const [mission, setMission] = useState(store('electronmouvement.mission') || '');
  const [won, setWon] = useState(() => (store('electronmouvement.won') ?? '').split(',').filter(Boolean));
  useEffect(() => { store('electronmouvement.circuit', serialize(circuit)); }, [circuit]);
  useEffect(() => { store('electronmouvement.prev', prev ? serialize(prev) : ''); }, [prev]);
  useEffect(() => { store('electronmouvement.mission', mission); }, [mission]);
  useEffect(() => { store('electronmouvement.won', won.join(',')); }, [won]);
  // d'une mission à l'autre, le « montage précédent » reste celui de l'utilisateur
  const load = (c: Circuit, next = '') => { if (!(mission && next)) setPrev(circuit); setCircuit(c); setMission(next); setLoaded(n => n + 1); };
  const [view, setView] = useState<View>('schematic');
  const [error, setError] = useState('');

  useEffect(() => { loadDict(lang).then(setT); store('electronmouvement.lang', lang); document.documentElement.lang = lang; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { document.documentElement.dataset.theme = theme; store('electronmouvement.theme', theme); }, [theme]);
  useEffect(() => { store('electronmouvement.sym', sym); }, [sym]);
  useEffect(() => { document.body.classList.toggle('lite', lite); store('electronmouvement.lite', lite ? '1' : '0'); }, [lite]);

  const [report, setReport] = useState<string[]>([]);
  const openFile = async (f?: File) => {
    if (!f) return; setReport([]);
    try {
      const text = await f.text();
      if (/\.kicad_sch$/i.test(f.name) || /^\s*\(\s*kicad_sch/.test(text)) { const { importKicadSch } = await import('./import/kicad'); const r = importKicadSch(text, f.name.replace(/\.kicad_sch$/i, '')); load(r.circuit); setReport([`KiCad : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]); }
      else if (/"schematics"|"shape"\s*:\s*\[/.test(text) && text.includes('LIB~')) {
        const { loadModule } = await import('./core/modules'); let mod;
        try { mod = await loadModule('easyeda'); } catch (e) { throw new Error((e as Error).message === 'MODULE_MISSING' ? t.mod_need : (e as Error).message); }
        const r = mod.importEasyEda(text, f.name.replace(/\.json$/i, '')); load(r.circuit);
        setReport([`EasyEDA : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]);
      } else load(parseDez(text));
      setError('');
    } catch (e) { setError((e as Error).message || t.err_file); }
  };
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize(circuit)], { type: 'application/json' })); a.download = (circuit.title || 'circuit') + '.dez'; a.click(); URL.revokeObjectURL(a.href); };
  const example = async (k: string) => {
    setReport([]); setError('');
    if (k === 'led') load(sample);
    else if (k === '555') load((await import('./core/sample555')).sample555());
    else if (k === 'relay') load((await import('./core/sampleRelay')).sampleRelay());
    else if (k === 'esp32') { load((await import('./core/sampleEsp32')).sampleEsp32()); setView('schematic'); }
    else if (k === 'new') load({ format: 'electronmouvement', version: 1, title: t.new_circuit, parts: [], wires: [], nextId: 1 });
  };
  const startMission = async (id: string) => {
    const m = (await import('./core/missions')).MISSIONS.find(x => x.id === id); if (!m) return;
    setReport([]); setError(''); load(m.start(), m.id); setView(m.view);
  };
  const state = mission ? { id: mission, setView, quit: () => setMission(''), start: startMission, win: (id: string) => setWon(w => w.includes(id) ? w : [...w, id]) } : null;
  const tabs: [Tab, string][] = [['home', t.tab_home], ['view', t.tab_view], ['boards', t.tab_boards], ['hw', t.tab_hw], ['ai', t.tab_ai], ['community', t.tab_community], ['modules', t.tab_modules], ['docs', DOCS_LABEL[lang]], ['about', t.tab_about]];

  return (<>
    <header>
      <img src="icon.svg" alt="" /><h1>{t.app}</h1>
      <select aria-label={t.lang} value={lang} onChange={e => setLang(e.target.value as Lang)} style={{ width: 'auto' }}>{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select aria-label={t.sym} value={sym} onChange={e => setSym(e.target.value)} style={{ width: 'auto' }}><option value="iec">CEI</option><option value="ansi">ANSI</option></select>
      <button aria-label={t.theme} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>◐</button>
      <button aria-pressed={lite} title={t.lite} onClick={() => setLite(!lite)}>{lite ? '⚡✓' : '⚡'}</button>
    </header>
    <nav role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</nav>
    <main>
      {tab === 'home' && <Suspense fallback={<p>…</p>}><Home t={t} lite={lite} go={(k, v) => { setTab(k as Tab); if (v) setView(v as View); else if (k === 'view') setView('schematic'); }} /></Suspense>}
      {tab === 'boards' && <Suspense fallback={<p>…</p>}><BoardGuide t={t} lang={lang} use={type => { setCircuit(addPart(circuit, type, (BOARDS[type]?.prefix ?? 'U') + (circuit.parts.filter(p => p.type === type).length + 1))); setView('schematic'); setTab('view'); }} /></Suspense>}
      {tab === 'view' && <>
        <div className="appbar">
          <div className="views" role="group" aria-label={t.view}>{([['breadboard', t.view_breadboard], ['schematic', t.view_schematic], ['pcb', t.view_pcb]] as const).map(([v, l]) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{l}</button>)}</div>
          <select aria-label={t.examples} value="" onChange={e => example(e.target.value)}><option value="">{t.examples}…</option><option value="led">LED</option><option value="555">NE555</option><option value="relay">Relais</option><option value="esp32">ESP32</option><option value="new">+ {t.new_circuit}</option></select>
          <select aria-label={t.missions} value="" onChange={e => startMission(e.target.value)}><option value="">{t.missions}{won.length ? ` (${won.length}/${Object.keys(TITLES).length})` : ''}…</option>{Object.entries(TITLES).map(([k, v], i) => <option key={k} value={k}>{won.includes(k) ? '✓' : `${i + 1}.`} {v}</option>)}</select>
          <label className="file"><input type="file" accept=".dez,.json,.kicad_sch" hidden onChange={e => { openFile(e.target.files?.[0]); e.target.value = ''; }} /><span role="button" tabIndex={0}>{t.open}</span></label>
          <button onClick={save}>{t.save}</button>
          {prev && <button onClick={() => { load(prev); setPrev(null); }}>↶ {t.prev_circuit}</button>}
          <span className="meta">{circuit.title} · {circuit.parts.length} {t.parts} · {circuit.wires.filter(w => w.view === view).length} {t.wires}</span>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        {report.length > 0 && <div className="card" role="status">{report.map((w, i) => <p key={i} className={i ? "warn" : ""} style={{ margin: "2px 0" }}>{i ? "⚠ " : "✓ "}{w}</p>)}</div>}
        <MissionCtx.Provider value={state}>
        {view === 'schematic' ? <Suspense fallback={<p>…</p>}><Editor key={loaded} t={t} circuit={circuit} setCircuit={setCircuit} iec={sym === 'iec'} /></Suspense> : view === 'breadboard' ? <Suspense fallback={<p>…</p>}><Breadboard key={loaded} t={t} circuit={circuit} setCircuit={setCircuit} /></Suspense> : view === 'pcb' ? <Suspense fallback={<p>…</p>}><Pcb key={loaded} t={t} circuit={circuit} setCircuit={setCircuit} /></Suspense> : null}
        </MissionCtx.Provider>
      </>}
      <Suspense fallback={<p>…</p>}>
        {tab === 'hw' && <HardwarePanel t={t} circuit={circuit} />}
        {tab === 'ai' && <AiPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} />}
        {tab === 'community' && <CommunityPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} />}
      </Suspense>
      {tab === 'docs' && <Suspense fallback={<p>…</p>}><DocsPanel lang={lang} /></Suspense>}
      {tab === 'modules' && <Suspense fallback={<p>…</p>}><ModulesPanel t={t} /></Suspense>}
      {tab === 'about' && <div className="card"><p>{t.about_text}</p><p style={{ color: 'var(--muted)' }}>MIT License — Électron Mouvement 0.1.0</p><p><a href="licences.txt" target="_blank" rel="noreferrer">avr8js · rp2040js · pico-bootrom · MicroPython : licences</a></p></div>}
    </main>
  </>);
}

