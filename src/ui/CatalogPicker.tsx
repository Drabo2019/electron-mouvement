import { useEffect, useState } from 'react';
import { loadCatalog, search, type CatPart } from '../core/catalog';
import type { Dict } from '../i18n';

// Catalogue de brochages (puces, cartes, capteurs, afficheurs) : chargé au premier clic, jamais au démarrage.
export default function CatalogPicker({ t, add }: { t: Dict; add: (p: CatPart) => void }) {
  const [open, setOpen] = useState(false); const [list, setList] = useState<CatPart[] | null>(null); const [err, setErr] = useState('');
  const [q, setQ] = useState(''); const [cat, setCat] = useState('');
  useEffect(() => { if (open && !list) loadCatalog().then(setList, e => setErr(e.message)); }, [open, list]);
  const cats = [...new Set((list ?? []).map(p => p.c))].sort();
  const shown = list ? search(cat ? list.filter(p => p.c === cat) : list, q) : [];
  return <details open={open} onToggle={e => setOpen((e.target as HTMLDetailsElement).open)} style={{ marginTop: 12 }}>
    <summary><strong>{t.catalog}</strong></summary>
    {err ? <p role="alert">{t.catalog_off}</p> : !list ? open && <p>…</p> : <>
      <p style={{ margin: '6px 0' }}>{t.catalog_note}</p>
      <input type="search" aria-label={t.catalog_search} placeholder={t.catalog_search} value={q} onChange={e => setQ(e.target.value)} />
      <select aria-label={t.cat_all} value={cat} onChange={e => setCat(e.target.value)}><option value="">{t.cat_all}</option>{cats.map(c => <option key={c}>{c}</option>)}</select>
      <div className="tiles">{shown.map(p => <button key={p.id} onClick={() => add(p)} title={p.d}><span><strong>{p.id}</strong> · {p.t}<br /><small>{p.n.length} {t.catalog_pins}</small></span></button>)}</div>
      {!shown.length && <p>{t.catalog_none}</p>}
    </>}
  </details>;
}
