import { useState } from 'react';
import BoardQuiz from './BoardQuiz';
import { INFO, MISC_EN, localize, type BoardId, type Info } from '../core/boardinfo';
import type { Lang } from '../i18n';
import type { Dict } from '../i18n';

const COLS: [keyof Info['specs'], string][] = [['mcu', 'bd_mcu'], ['clock', 'bd_clock'], ['flash', 'bd_flash'], ['ram', 'bd_ram'], ['gpio', 'bd_gpio'], ['adc', 'bd_adc'], ['wireless', 'bd_wireless'], ['logic', 'bd_logic'], ['price', 'bd_price']];

// Fiches des cartes : caractéristiques, atouts et pièges, broches, premier programme, comparatif. Hors ligne, sans image externe.
export default function BoardGuide({ t, lang, use }: { t: Dict; lang: Lang; use: (type: string) => void }) {
  const [id, setId] = useState<BoardId>('uno'); const [copied, setCopied] = useState(false);
  const b = INFO.find(x => x.id === id)!; const tx = lang === 'fr' ? b.text.fr : t.bi.b?.[id] ?? b.text.en; const misc = lang === 'fr' ? undefined : lang === 'en' ? MISC_EN : t.bi.m; // fr dans les données ; en ; sinon dictionnaire de la langue, repli anglais
  // Caractéristiques : unités et mots convertis depuis le français ; virgule décimale gardée en de/pt/es, point ailleurs ; mots traduits par le dictionnaire.
  const loc = (v: string) => {
    if (lang === 'fr') return v;
    let s = v.replace(/ Ko\b/g, ' KB').replace(/ Mo\b/g, ' MB').replace(/ Go\b/g, ' GB').replace(' octets', ' bytes').replace('aucune', 'none').replace('carte microSD', 'microSD card').replace('cœurs', 'cores').replace(/(\d) bits/g, '$1-bit').replace(' à ', ' to ').replace('utiles', 'usable');
    if (lang !== 'de' && lang !== 'pt' && lang !== 'es') s = s.replace(/(\d),(\d)/g, '$1.$2');
    return lang === 'en' ? s : s.replace(/microSD card|\bbytes\b|\bnone\b|\bcores\b|\bto\b|\busable\b|\bmax\b|-bit/g, w => t.bi.m?.[w] ?? w);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(localize(b.code!.code, misc)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* presse-papiers refusé */ } };
  const list = (title: string, items: string[]) => <section className="card"><h3 style={{ marginTop: 0 }}>{title}</h3><ul style={{ margin: 0, paddingInlineStart: 20 }}>{items.map((s, i) => <li key={i}>{s}</li>)}</ul></section>;
  return <div className="guide">
    <div className="views" role="group" aria-label={t.tab_boards} style={{ flexWrap: 'wrap', marginBottom: 10 }}>
      {INFO.map(x => <button key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.name}</button>)}
    </div>
    <article>
      <h2 style={{ marginBottom: 2 }}>{b.name}</h2>
      <p style={{ margin: '0 0 8px' }}><small>{localize(b.maker, misc)} · {t[`bd_level_${b.level}` as 'bd_level_beginner']}</small></p>
      <p>{tx.intro}</p>
      <dl className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '6px 14px', margin: '0 0 10px' }}>
        {COLS.map(([k, l]) => <div key={k}><dt style={{ color: 'var(--muted)', fontSize: '.78rem' }}>{t[l as 'bd_mcu']}</dt><dd style={{ margin: 0 }}>{loc(b.specs[k])}</dd></div>)}
      </dl>
      {b.sim && <p><button className="p" onClick={() => use(b.sim!)}>{t.bd_use}</button></p>}
      {list(t.bd_strengths, tx.strengths)}{list(t.bd_pitfalls, tx.pitfalls)}{list(t.bd_pins, tx.pins)}
      {b.code && <section className="card"><h3 style={{ marginTop: 0 }}>{t.bd_code} <small>({b.code.lang})</small></h3>
        <pre dir="ltr" style={{ overflowX: 'auto', margin: '0 0 8px' }}><code>{localize(b.code.code, misc)}</code></pre><button onClick={copy}>{copied ? t.bd_copied : t.bd_copy}</button></section>}
      {list(t.bd_ideas, tx.ideas)}
      <BoardQuiz key={id} t={t} lang={lang} board={id} />
    </article>
    <h2>{t.bd_compare}</h2>
    <div className="card" style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '.84rem' }}>
        <thead><tr><th scope="col" style={{ textAlign: 'start' }}>{t.bd_board}</th>{COLS.map(([k, l]) => <th key={k} scope="col" style={{ textAlign: 'start', padding: '4px 8px', whiteSpace: 'nowrap' }}>{t[l as 'bd_mcu']}</th>)}</tr></thead>
        <tbody>{INFO.map(x => <tr key={x.id} aria-selected={x.id === id} style={{ borderTop: '1px solid var(--line)', background: x.id === id ? 'var(--bg)' : undefined }}>
          <th scope="row" style={{ textAlign: 'start', padding: '4px 8px' }}><button onClick={() => setId(x.id)} style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline', whiteSpace: 'nowrap' }}>{x.name}</button></th>
          {COLS.map(([k]) => <td key={k} style={{ padding: '4px 8px', whiteSpace: 'nowrap' }}><bdi>{loc(x.specs[k])}</bdi></td>)}</tr>)}</tbody>
      </table>
    </div>
    <p><small>{t.bd_note}</small></p>
  </div>;
}
