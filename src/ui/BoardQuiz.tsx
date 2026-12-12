import { useState } from 'react';
import { QUIZ, click, hint, next, pickIds, skip, start, where, type Run } from '../core/boardquiz';
import type { BoardId } from '../core/boardinfo';
import type { Dict, Lang } from '../i18n';

// « Trouve la pièce » sur une vue de dessus simplifiée : on clique la zone demandée ; l'indice et l'abandon font perdre le point.
export default function BoardQuiz({ t, lang, board }: { t: Dict; lang: Lang; board: BoardId }) {
  const g = QUIZ[board], tx = (s: [string, string]) => lang === 'fr' ? s[0] : t.qz[s[1]] ?? s[1]; // fr dans les données, sinon traduction indexée par le texte anglais
  const [run, setRun] = useState<Run | null>(null); const [wrong, setWrong] = useState<string | null>(null);
  const cur = run && !run.done ? g.parts.find(p => p.id === run.ids[run.i])! : null;
  const play = (id: string) => {
    if (!run || run.revealed || run.done) return; const o = click(run, id); setRun(o.run); setWrong(o.ok ? null : id);
  };
  const fill = (id: string) => cur && run!.revealed && id === cur.id ? 'var(--ok, #2e9e6b)' : wrong === id ? 'var(--bad, #d6455d)' : run && cur && run.hinted && !run.revealed && id === cur.id ? 'transparent' : 'var(--bg)';
  const hintBox = cur && run!.hinted && !run!.revealed ? (() => { const m = 6; return { x: Math.max(0, cur.x - m), y: Math.max(0, cur.y - m), w: cur.w + 2 * m, h: cur.h + 2 * m }; })() : null;
  return <section className="card" aria-labelledby="bq-h" style={{ marginTop: 14 }}>
    <h3 id="bq-h" style={{ marginTop: 0 }}>{t.bq_title}</h3>
    {!run && <><p>{t.bq_intro}</p><button className="p" onClick={() => { setWrong(null); setRun(start(pickIds(g.parts))); }}>{t.bq_start}</button></>}
    {run && <>
      <svg viewBox={`-2 -2 ${g.w + 4} ${g.h + 4}`} role="group" aria-label={t.bq_title} style={{ width: '100%', maxWidth: 560, display: 'block', margin: '0 0 8px', touchAction: 'manipulation' }}>
        <rect x={0} y={0} width={g.w} height={g.h} rx={4} fill="var(--surface)" stroke="var(--line)" strokeWidth={1} />
        {g.parts.map((p, i) => <rect key={p.id} x={p.x} y={p.y} width={p.w} height={p.h} rx={1.5} fill={fill(p.id)} stroke="var(--muted)" strokeWidth={0.8} tabIndex={0} role="button" aria-label={`${t.bq_zone} ${i + 1}`}
          style={{ cursor: run.revealed || run.done ? 'default' : 'pointer' }} onClick={() => play(p.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(p.id); } }} />)}
        {cur && run!.revealed && (() => { // nom de la pièce trouvée, écrit sur le dessin (au-dessus de la zone, ou dessous si elle touche le haut), recentré pour rester dans la carte
          const name = tx(cur.n), fs = Math.min(5, (g.w - 6) / (name.length * 0.56)), hw = Math.min(g.w / 2 - 1, name.length * fs * 0.28 + 2), above = cur.y > fs + 4;
          return <text x={Math.min(Math.max(cur.x + cur.w / 2, hw + 1), g.w - hw - 1)} y={above ? cur.y - 2.5 : cur.y + cur.h + fs + 1} textAnchor="middle" fontSize={fs} fontWeight={600} fill="var(--text, #fff)" stroke="var(--bg)" strokeWidth={1.4} paintOrder="stroke" pointerEvents="none">{name}</text>;
        })()}
        {hintBox && <rect x={hintBox.x} y={hintBox.y} width={hintBox.w} height={hintBox.h} rx={3} fill="none" stroke="var(--accent)" strokeWidth={1.4} strokeDasharray="4 3" pointerEvents="none" />}
      </svg>
      {cur && <div role="status" aria-live="polite">
        <p style={{ margin: '0 0 6px' }}><strong>{run.i + 1}/{run.ids.length} · {t.bq_find} {tx(cur.n)}</strong></p>
        <p style={{ margin: '0 0 6px', minHeight: '3.2em', color: wrong && !run.revealed ? 'var(--bad, #d6455d)' : undefined }}>{run.revealed ? tx(cur.d) : wrong ? t.bq_wrong : ''}{!run.revealed && run.hinted && <>{wrong ? ' ' : ''}{t.bq_hint_at} {where(cur, g, t.bq_pos)}</>}</p>
        <div className="row">
          {!run.revealed && <><button onClick={() => setRun(hint(run))} disabled={run.hinted}>{t.bq_hint}</button><button onClick={() => { setWrong(null); setRun(skip(run)); }}>{t.bq_skip}</button></>}
          {run.revealed && <button className="p" onClick={() => { setWrong(null); setRun(next(run)); }}>{run.i + 1 >= run.ids.length ? t.bq_finish : t.bq_next}</button>}
        </div></div>}
      {run.done && <div role="status"><p><strong>{t.bq_score} : {run.score}/{run.ids.length}</strong></p><button className="p" onClick={() => { setWrong(null); setRun(start(pickIds(g.parts))); }}>{t.bq_again}</button></div>}
    </>}
    <p style={{ margin: '8px 0 0' }}><small>{t.bq_note}</small></p>
  </section>;
}
