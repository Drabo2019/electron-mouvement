import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { bounds, parseDez, serialize, type Circuit, type View } from './core/circuit';
import { sample } from './core/sample';
import { detectLang, LANGS, loadDict, RTL, type Dict, type Lang } from './i18n';
import fr from './i18n/fr';

const Editor = lazy(() => import('./ui/Editor'));
const Home = lazy(() => import('./ui/Home'));
const Breadboard = lazy(() => import('./ui/Breadboard'));
const HardwarePanel = lazy(() => import('./ui/HardwarePanel'));
const ModulesPanel = lazy(() => import('./ui/ModulesPanel'));
const AiPanel = lazy(() => import('./ui/AiPanel'));
const CommunityPanel = lazy(() => import('./ui/CommunityPanel'));
type Tab = 'home' | 'view' | 'hw' | 'ai' | 'community' | 'modules' | 'about';
const store = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ } return null; };

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const [t, setT] = useState<Dict>(fr);
  const [theme, setTheme] = useState(store('electronmouvement.theme') ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  const [lite, setLite] = useState(store('electronmouvement.lite') === '1');
  const [sym, setSym] = useState(store('electronmouvement.sym') ?? 'iec');
  const [tab, setTab] = useState<Tab>('home');
  const [circuit, setCircuit] = useState<Circuit>(sample);
  const [view, setView] = useState<View>('schematic');
  const [error, setError] = useState('');

  useEffect(() => { loadDict(lang).then(setT); store('electronmouvement.lang', lang); document.documentElement.lang = lang; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { document.documentElement.dataset.theme = theme; store('electronmouvement.theme', theme); }, [theme]);
  useEffect(() => { store('electronmouvement.sym', sym); }, [sym]);
  useEffect(() => { document.body.classList.toggle('lite', lite); store('electronmouvement.lite', lite ? '1' : '0'); }, [lite]);

  const vb = useMemo(() => bounds(circuit, view), [circuit, view]);
  const [report, setReport] = useState<string[]>([]);
  const openFile = async (f?: File) => {
    if (!f) return; setReport([]);
    try {
      const text = await f.text();
      if (/\.kicad_sch$/i.test(f.name) || /^\s*\(\s*kicad_sch/.test(text)) { const { importKicadSch } = await import('./import/kicad'); const r = importKicadSch(text, f.name.replace(/\.kicad_sch$/i, '')); setCircuit(r.circuit); setReport([`KiCad : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]); }
      else if (/"schematics"|"shape"\s*:\s*\[/.test(text) && text.includes('LIB~')) {
        const { loadModule } = await import('./core/modules'); let mod;
        try { mod = await loadModule('easyeda'); } catch (e) { throw new Error((e as Error).message === 'MODULE_MISSING' ? t.mod_need : (e as Error).message); }
        const r = mod.importEasyEda(text, f.name.replace(/\.json$/i, '')); setCircuit(r.circuit);
        setReport([`EasyEDA : ${r.stats.imported} ${t.kicad_ok}, ${r.stats.skipped} ${t.kicad_skipped}`, ...r.warnings]);
      } else setCircuit(parseDez(text));
      setError('');
    } catch (e) { setError((e as Error).message || t.err_file); }
  };
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize(circuit)], { type: 'application/json' })); a.download = (circuit.title || 'circuit') + '.dez'; a.click(); URL.revokeObjectURL(a.href); };
  const tabs: [Tab, string][] = [['home', t.tab_home], ['view', t.tab_view], ['hw', t.tab_hw], ['ai', t.tab_ai], ['community', t.tab_community], ['modules', t.tab_modules], ['about', t.tab_about]];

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
      {tab === 'view' && <>
        <p style={{ margin: '0 0 8px', color: 'var(--muted)' }}>{t.tagline}</p>
        <div className="row">
          <label className="p" style={{ margin: 0 }}><input type="file" accept=".dez,.json,.kicad_sch" hidden onChange={e => openFile(e.target.files?.[0])} /><span role="button" tabIndex={0} className="card" style={{ padding: '8px 12px', margin: 0, display: 'inline-block', cursor: 'pointer' }}>{t.open}</span></label>
          <button onClick={() => setCircuit(sample)}>{t.example}</button><button onClick={save}>{t.save}</button>
          <select aria-label={t.view} value={view} onChange={e => setView(e.target.value as View)} style={{ width: 'auto' }}>{([['schematic', t.view_schematic], ['breadboard', t.view_breadboard], ['pcb', t.view_pcb]] as const).map(([v, l]) => <option key={v} value={v} disabled={v === 'pcb'}>{l}</option>)}</select>
          <span style={{ color: 'var(--muted)' }}>{circuit.title} · {circuit.parts.length} {t.parts} · {circuit.wires.filter(w => w.view === view).length} {t.wires}</span>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        {report.length > 0 && <div className="card" role="status">{report.map((w, i) => <p key={i} className={i ? "warn" : ""} style={{ margin: "2px 0" }}>{i ? "⚠ " : "✓ "}{w}</p>)}</div>}
        {view === 'schematic' ? <Suspense fallback={<p>…</p>}><Editor t={t} circuit={circuit} setCircuit={setCircuit} iec={sym === 'iec'} /></Suspense> : view === 'breadboard' ? <Suspense fallback={<p>…</p>}><Breadboard t={t} circuit={circuit} setCircuit={setCircuit} /></Suspense> : <svg className="canvas" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={circuit.title}>
          {circuit.wires.filter(w => w.view === view).map(w => <polyline key={w.id} points={w.points.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={14} strokeLinecap="round" />)}
          {circuit.parts.filter(p => p.views[view] && !p.views[view]!.hidden).map(p => { const [x, y] = p.views[view]!.at; return (
            <g key={p.id} transform={`translate(${x} ${y})`}><rect x={-140} y={-80} width={280} height={160} rx={24} fill="var(--bg)" stroke="var(--primary)" strokeWidth={10} />
              <text textAnchor="middle" y={-10} fontSize={56} fill="var(--text)" fontWeight={700}>{p.label}</text><text textAnchor="middle" y={50} fontSize={40} fill="var(--muted)">{Object.values(p.props)[0] ?? p.type}</text></g>); })}
        </svg>}
      </>}
      <Suspense fallback={<p>…</p>}>
        {tab === 'hw' && <HardwarePanel t={t} circuit={circuit} />}
        {tab === 'ai' && <AiPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} />}
        {tab === 'community' && <CommunityPanel t={t} lang={lang} circuit={circuit} setCircuit={setCircuit} />}
      </Suspense>
      {tab === 'modules' && <Suspense fallback={<p>…</p>}><ModulesPanel t={t} /></Suspense>}
      {tab === 'about' && <div className="card"><p>{t.about_text}</p><p style={{ color: 'var(--muted)' }}>MIT License — Électron Mouvement 0.1.0</p></div>}
    </main>
  </>);
}

