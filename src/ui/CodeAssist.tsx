// Assistant dans l'onglet Code : écrire le programme, l'expliquer, câbler le montage. Mêmes réglages que l'onglet Assistant IA.
import { useEffect, useRef, useState } from 'react';
import { ask, isOffline, loadSettings } from '../ai/assistant';
import type { Circuit } from '../core/circuit';
import type { Dict, Lang } from '../i18n';
import { aiText } from './aiText';

export default function CodeAssist({ t, circuit, apply, board, problem }: { t: Dict; circuit: Circuit; apply: (c: Circuit) => void; board: string; problem?: string }) {
  const [open, setOpen] = useState(false); const [prompt, setPrompt] = useState(''); const [answer, setAnswer] = useState(''); const [busy, setBusy] = useState(false);
  const ctl = useRef<AbortController>(undefined); const now = useRef(circuit); now.current = circuit;
  useEffect(() => () => ctl.current?.abort(), []);
  const off = open && isOffline(loadSettings());
  const go = async (task: 'write' | 'explain' | 'wire') => {
    const want = prompt.trim(); const sent = circuit;
    const request = task === 'write' ? `Écris le programme de la carte ${board} avec write_code, sans changer de langage sauf si je le demande. Il doit : ${want}`
      : task === 'wire' ? `Câble le montage pour la carte ${board} (add_part, connect), en suivant son programme. ${want}`
      : `Explique simplement le programme de la carte ${board} et son câblage, pour un débutant.${problem ? ` Il y a cette erreur, explique comment la corriger : ${problem}` : ''} ${want}`;
    ctl.current = new AbortController(); setBusy(true); setAnswer('');
    try {
      const lang = document.documentElement.lang || 'fr';
      const r = await ask(loadSettings(), sent, request, lang, ctl.current.signal, task === 'explain');
      const changed = r.circuit !== sent; const stale = changed && now.current !== sent;
      if (changed && !stale) apply(r.circuit);
      setAnswer([r.text, stale ? t.assist_stale : changed ? t.assist_done : ''].filter(Boolean).join('\n\n'));
    } catch (e) { if ((e as Error).name !== 'AbortError') setAnswer('⚠ ' + (e as Error).message); }
    finally { setBusy(false); }
  };
  return <details className="assist" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>{t.assist}</summary>
    {off ? <p className="hint">{aiText(document.documentElement.lang as Lang).code_off}</p> : <>
      <textarea aria-label={t.assist_prompt} placeholder={t.assist_prompt} value={prompt} onChange={e => setPrompt(e.target.value)} />
      <div className="row">
        <button disabled={busy || !prompt.trim()} onClick={() => go('write')}>{t.assist_write}</button>
        <button disabled={busy} onClick={() => go('explain')}>{t.assist_explain}</button>
        <button disabled={busy} onClick={() => go('wire')}>{t.assist_wire}</button>
        {busy && <><span>{t.ai_busy}</span><button onClick={() => ctl.current?.abort()}>✕</button></>}
      </div>
      {answer && <p className="answer" role="status">{answer}</p>}
      <p className="warn">{t.ai_warn}</p>
    </>}
  </details>;
}
