import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../i18n';
import { Markdown } from './md';
import { DOCS_LABEL } from './docsLabels';
import { DOCS_TITLES } from './docsTitles';

// Les notes sont des chunks séparés (dist/docs/), téléchargés à la demande : rien au chargement initial.
const files = import.meta.glob('@docs/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const SUFFIX = /-(en|de|pt|ar|sw|es)$/;
const byName: Record<string, () => Promise<string>> = {};
for (const [p, f] of Object.entries(files)) byName[p.replace(/^.*\//, '').replace(/\.md$/, '')] = f;
const bases = Object.keys(byName).filter(n => !SUFFIX.test(n)).sort();
const pretty = (n: string, lang: Lang) => { const t = DOCS_TITLES[lang]?.[n], num = n.match(/^\d+/)?.[0]; return t ? (num ? `${num} · ${t}` : t) : n.replace(/^(\d+)-/, '$1 · ').replace(/-/g, ' '); };
const MISSING: Record<Lang, string> = { fr: 'Note introuvable.', en: 'Note not found.', de: 'Notiz nicht gefunden.', pt: 'Nota não encontrada.', ar: 'الملاحظة غير موجودة.', sw: 'Dokezo halipatikani.', es: 'Nota no encontrada.' };

const SAVE: Record<Lang, [string, string]> = { fr: ['Enregistrer pour le hors-ligne', 'Disponible hors ligne'], en: ['Save for offline use', 'Available offline'], de: ['Offline speichern', 'Offline verfügbar'], pt: ['Guardar para uso offline', 'Disponível offline'], ar: ['حفظ للاستخدام دون اتصال', 'متاح دون اتصال'], sw: ['Hifadhi kwa matumizi bila mtandao', 'Inapatikana bila mtandao'], es: ['Guardar para uso sin conexión', 'Disponible sin conexión'] };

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
  const [saved, setSaved] = useState(0), [busy, setBusy] = useState(false);
  useEffect(() => { setSaved(0); }, [lang]);
  const names = useMemo(() => bases.map(b => (lang !== 'fr' && byName[`${b}-${lang}`] ? `${b}-${lang}` : b)), [lang]);
  // Les notes d'une langue (environ 25) ne sont téléchargées que sur demande ; le service worker les garde ensuite.
  const saveAll = async () => { setBusy(true); setSaved(0); for (const n of names) { try { await byName[n](); } catch { /* hors ligne */ } setSaved(x => x + 1); } setBusy(false); };
  const go = (target: string) => { const b = target.replace(SUFFIX, ''); if (byName[b]) { setBase(b); window.scrollTo(0, 0); } };
  return <>
    <select dir="ltr" aria-label={DOCS_LABEL[lang]} value={base} onChange={e => setBase(e.target.value)}>{bases.map(n => <option key={n} value={n}>{pretty(n, lang)}</option>)}</select>
    <button disabled={busy} onClick={saveAll} style={{ marginBlock: 8 }}>{busy ? `… ${saved}/${names.length}` : saved === names.length ? `✓ ${SAVE[lang][1]}` : SAVE[lang][0]}</button>
    {fallback && <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>Version française (traduction indisponible).</p>}
    <div className="card" dir={name === base || lang !== 'ar' ? undefined : 'rtl'}>{text ? <Markdown src={text} go={go} /> : <p>…</p>}</div>
  </>;
}
