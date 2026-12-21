import { useEffect, useMemo, useState } from 'react';
import { loadCatalog, type CatPart } from '../core/catalog';
import { applyFilters, cleanRequest, didYouMean, issueUrl, lookupLinks, packages, query, suggest, valueHint, type Filters, type PartRequest } from '../core/catsearch';
import { detectLang, type Dict } from '../i18n';
import { ct } from './catText';
import type { ActionHit, CircuitHit, VideoHit } from '../learn/psearch';

const LS = 'electronmouvement.requests';
const saved = (): PartRequest[] => { try { return JSON.parse(localStorage.getItem(LS) ?? '[]'); } catch { return []; } };

// Catalogue de pièces (puces, discrets, cartes, capteurs…) : chargé au premier clic, jamais au démarrage.
// Recherche multi-mots avec synonymes, filtres, suggestions ; si la pièce manque : sources fiables + fiche à proposer.
export default function CatalogPicker({ t, add, q, setQ, openProject, run }: { t: Dict; add: (p: CatPart) => void; q: string; setQ: (q: string) => void; openProject?: (id: string) => void; run?: (kind: 'example' | 'mission', id: string) => void }) {
  const [open, setOpen] = useState(false); const [list, setList] = useState<CatPart[] | null>(null); const [err, setErr] = useState('');
  const [f, setF] = useState<Filters>({}); const [form, setForm] = useState(false);
  const { s, cat } = ct(detectLang());
  useEffect(() => { if (q.trim()) setOpen(true); }, [q]); // on cherche : le catalogue s'ouvre tout seul
  useEffect(() => { if (open && !list) loadCatalog().then(setList, e => setErr(e.message)); }, [open, list]);
  const cats = useMemo(() => [...new Set((list ?? []).map(p => p.c))].sort((a, b) => cat(a).localeCompare(cat(b))), [list]); // eslint-disable-line react-hooks/exhaustive-deps
  const pkgs = useMemo(() => packages(list ?? []).slice(0, 24), [list]);
  const shown = useMemo(() => list ? query(list, q, f, 60) : [], [list, q, f]);
  const total = useMemo(() => list ? query(list, q, f, 1e6).length : 0, [list, q, f]);
  const sugg = useMemo(() => list && q.trim() ? suggest(applyFilters(list, f), q, 8) : [], [list, q, f]);
  const dym = useMemo(() => list && q.trim() && !shown.length ? didYouMean(list, q) : [], [list, q, shown.length]);
  const [circuits, setCircuits] = useState<CircuitHit[]>([]); const [acts, setActs] = useState<ActionHit[]>([]); const [vids, setVids] = useState<VideoHit[]>([]); const lang = detectLang();
  useEffect(() => { // circuits complets : le module des projets n'est chargé que lorsqu'on cherche
    if (!open || !q.trim()) { setCircuits([]); setActs([]); setVids([]); return; } let live = true;
    Promise.all([import('../learn/projects'), import('../learn/psearch')]).then(([p, m]) => { if (live) { setCircuits(m.searchCircuits(p.PROJECTS, q, lang)); setActs(m.searchActions(q, lang)); setVids(m.searchVideos(q)); } }, () => { /* hors ligne : pièces seulement */ });
    return () => { live = false; };
  }, [open, q, lang]);
  const hint = valueHint(q);
  const filtered = !!(f.cat || f.pkg || f.pins);
  const showHelp = form || (!!q.trim() && shown.length + circuits.length + acts.length < 3);
  return <details open={open} onToggle={e => setOpen((e.target as HTMLDetailsElement).open)} style={{ marginTop: 12 }}>
    <summary><strong>{t.catalog}</strong></summary>
    {err ? <p role="alert">{t.catalog_off}</p> : !list ? open && <p>…</p> : <>
      <p style={{ margin: '6px 0' }}>{t.catalog_note}</p>
      {!!sugg.length && <p className="meta" style={{ margin: '4px 0' }}>{sugg.slice(0, 6).map((id, i) => <span key={id}>{i > 0 && ' · '}<button className="linklike" onClick={() => setQ(id)}>{id}</button></span>)}</p>}
      <div className="row" style={{ marginTop: 4 }}>
        <select aria-label={s('cat_all')} value={f.cat ?? ''} onChange={e => setF({ ...f, cat: e.target.value })}><option value="">{s('cat_all')}</option>{cats.map(c => <option key={c} value={c}>{cat(c)}</option>)}</select>
        <select aria-label={s('pkg_all')} value={f.pkg ?? ''} onChange={e => setF({ ...f, pkg: e.target.value })}><option value="">{s('pkg_all')}</option>{pkgs.map(p => <option key={p}>{p}</option>)}</select>
        <select aria-label={s('pins_all')} value={f.pins ?? ''} onChange={e => setF({ ...f, pins: e.target.value as Filters['pins'] })}><option value="">{s('pins_all')}</option>
          {([['le3', 'pins_le3'], ['4-8', 'pins_48'], ['9-16', 'pins_916'], ['17+', 'pins_17']] as const).map(([v, k]) => <option key={v} value={v}>{s(k)}</option>)}</select>
        {(filtered || q) && <button onClick={() => { setF({}); setQ(''); }}>↺ {s('reset')}</button>}
      </div>
      <p className="meta" role="status" style={{ margin: '4px 0' }}>{shown.length < total ? `${shown.length} ${s('of')} ${total}` : total} {s('found')}</p>
      <div className="tiles">{shown.map(p => <button key={p.id} onClick={() => add(p.sym && hint ? { ...p, v: hint } : p)} title={p.d}><span><strong>{p.id}</strong> · {p.t}<br /><small>{p.n.length} {t.catalog_pins}{p.p?.length ? ' · ' + p.p.slice(0, 2).join(', ') : ''}</small></span></button>)}</div>
      {!!circuits.length && openProject && <section aria-label={s('circuits')}><strong>{s('circuits')}</strong>
        <ul style={{ margin: '4px 0', paddingInlineStart: 0, listStyle: 'none' }}>{circuits.map(c => <li key={c.id} style={{ margin: '4px 0' }}><button className="linklike" onClick={() => openProject(c.id)}>▶ {c.title}</button><br /><small>{'★'.repeat(c.level)} · {c.min} min — {c.goal}</small></li>)}</ul></section>}
      {!!acts.length && run && ([['example', s('examples')], ['mission', s('missions')]] as const).map(([k, h]) => { const l = acts.filter(a => a.kind === k); return !!l.length && <section key={k} aria-label={h}><strong>{h}</strong>
        <ul style={{ margin: '4px 0', paddingInlineStart: 0, listStyle: 'none' }}>{l.map(a => <li key={a.id} style={{ margin: '4px 0' }}><button className="linklike" onClick={() => run(a.kind, a.id)}>▶ {a.title}</button></li>)}</ul></section>; })}
      {!!vids.length && <section aria-label={s('videos')}><strong>{s('videos')}</strong>
        <ul style={{ margin: '4px 0', paddingInlineStart: 0, listStyle: 'none' }}>{vids.map(v => <li key={v.id} style={{ margin: '4px 0' }}><a href={v.url} target="_blank" rel="noopener noreferrer">▶ {v.title}</a>{v.short && <> · <a href={v.short} target="_blank" rel="noopener noreferrer">Short</a></>} <small>({s('video_fr')})</small></li>)}</ul></section>}
      {!shown.length && !circuits.length && !acts.length && <p>{s('none')}</p>}
      {!!dym.length && <p>{s('dym')} {dym.map((w, i) => <span key={w}>{i > 0 && ', '}<button className="linklike" onClick={() => setQ(w)}>{w}</button></span>)} ?</p>}
      {!showHelp && <p><button className="linklike" onClick={() => setForm(true)}>＋ {s('missing')}</button> <small>{s('missing_hint')}</small></p>}
      {showHelp && <Missing q={q} cats={cats} add={add} close={() => setForm(false)} />}
    </>}
  </details>;
}

// Pièce introuvable : liens de recherche vers des sources reconnues, puis fiche (utilisable tout de suite et proposable au catalogue).
function Missing({ q, cats, add, close }: { q: string; cats: string[]; add: (p: CatPart) => void; close: () => void }) {
  const { s, cat } = ct(detectLang()); const links = lookupLinks(q || '');
  const [r, setR] = useState({ id: q.trim().slice(0, 40), t: '', c: 'ICs', pins: '', ds: '', note: '' }); const [msg, setMsg] = useState(''); const [mine, setMine] = useState(saved);
  useEffect(() => { setR(x => x.id && x.id !== q.trim().slice(0, 40) && x.t === '' && x.pins === '' ? { ...x, id: q.trim().slice(0, 40) } : x); }, [q]);
  const req = cleanRequest(r);
  const keep = (x: PartRequest) => { const all = [x, ...saved().filter(y => y.id !== x.id)].slice(0, 30); try { localStorage.setItem(LS, JSON.stringify(all)); } catch { /* */ } setMine(all); };
  const WHAT = { parts: 'src_parts', models: 'src_models', learn: 'src_learn' } as const;
  const field = (k: keyof typeof r, label: string, ph = '') => <label style={{ display: 'block', marginTop: 4 }}>{label}<input value={r[k]} placeholder={ph} onChange={e => setR({ ...r, [k]: e.target.value })} /></label>;
  return <section className="card" aria-label={s('nf_title')} style={{ marginTop: 8 }}>
    <strong>{s('nf_title')}</strong><button style={{ float: 'right' }} onClick={close} aria-label="×">×</button>
    <p>{s('nf_body')}</p>
    {(['parts', 'models', 'learn'] as const).map(w => <p key={w} style={{ margin: '4px 0' }}><small>{s(WHAT[w])} : </small>{links.filter(l => l.what === w).map((l, i) => <span key={l.id}>{i > 0 && ' · '}<a href={l.url} target="_blank" rel="noopener noreferrer">{l.name} ↗</a></span>)}</p>)}
    <p><small>{s('nf_open')}</small></p>
    <strong>{s('nf_add')}</strong>
    {field('id', s('f_ref'))}{field('t', s('f_title'))}
    <label style={{ display: 'block', marginTop: 4 }}>{s('f_cat')}<select value={r.c} onChange={e => setR({ ...r, c: e.target.value })}>{[...new Set(['ICs', ...cats])].map(c => <option key={c} value={c}>{cat(c)}</option>)}</select></label>
    <label style={{ display: 'block', marginTop: 4 }}>{s('f_pins')}<textarea rows={2} value={r.pins} placeholder={s('f_pins_ph')} onChange={e => setR({ ...r, pins: e.target.value })} style={{ width: '100%' }} /></label>
    {field('ds', s('f_ds'), 'https://')}{field('note', s('f_note'))}
    <div className="row" style={{ marginTop: 6 }}>
      <button disabled={!req} onClick={() => { if (!req || req.n.length < 2) return setMsg(s('need_pins')); keep(req); add(req); setMsg(s('saved')); }}>➕ {s('use')}</button>
      <button disabled={!req} onClick={() => { if (req) { keep(req); window.open(issueUrl(req), '_blank', 'noopener,noreferrer'); setMsg(s('thanks')); } }}>↗ {s('send')}</button>
      <button disabled={!req} onClick={() => { if (req) navigator.clipboard?.writeText(JSON.stringify(req, null, 1)).then(() => setMsg(s('copied')), () => { /* */ }); }}>⧉ {s('copy')}</button>
    </div>
    {msg && <p role="status">{msg}</p>}
    {!!mine.length && <details><summary>{s('mine')} ({mine.length})</summary><ul>{mine.map(x => <li key={x.id}>{x.id} — {x.t}</li>)}</ul></details>}
  </section>;
}
