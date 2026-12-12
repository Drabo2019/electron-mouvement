import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../i18n';
import { Markdown } from './md';
import { DOCS_LABEL } from './docsLabels';

// Les notes sont des chunks séparés (dist/docs/), téléchargés à la demande : rien au chargement initial.
const files = import.meta.glob('../../docs/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const SUFFIX = /-(en|de|pt|ar|sw)$/;
const byName: Record<string, () => Promise<string>> = {};
for (const [p, f] of Object.entries(files)) byName[p.replace(/^.*\//, '').replace(/\.md$/, '')] = f;
const bases = Object.keys(byName).filter(n => !SUFFIX.test(n)).sort();
const pretty = (n: string) => n.replace(/^(\d+)-/, '$1 · ').replace(/-/g, ' ');
const MISSING: Record<Lang, string> = { fr: 'Note introuvable.', en: 'Note not found.', de: 'Notiz nicht gefunden.', pt: 'Nota não encontrada.', ar: 'الملاحظة غير موجودة.', sw: 'Dokezo halipatikani.' };

export default function DocsPanel({ lang }: { lang: Lang }) {
  const [base, setBase] = useState('00-Index');
  const [text, setText] = useState('');
  const [fallback, setFallback] = useState(false);
  const name = useMemo(() => (lang !== 'fr' && byName[`${base}-${lang}`] ? `${base}-${lang}` : base), [base, lang]);
  useEffect(() => {
    let live = true; setText('');
    const f = byName[name]; setFallback(lang !== 'fr' && name === base);
    (f ? f() : Promise.resolve(MISSING[lang])).then(s => { if (live) setText(s); }).catch(() => { if (live) setText(MISSING[lang]); });
    return () => { live = false; };
  }, [name, base, lang]);
  const go = (target: string) => { const b = target.replace(SUFFIX, ''); if (byName[b]) { setBase(b); window.scrollTo(0, 0); } };
  return <>
    <select aria-label={DOCS_LABEL[lang]} value={base} onChange={e => setBase(e.target.value)}>{bases.map(n => <option key={n} value={n}>{pretty(n)}</option>)}</select>
    {fallback && <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>Version française (traduction indisponible).</p>}
    <div className="card" dir={name === base || lang !== 'ar' ? undefined : 'rtl'}>{text ? <Markdown src={text} go={go} /> : <p>…</p>}</div>
  </>;
}
