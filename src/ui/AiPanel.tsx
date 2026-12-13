import { useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Dict, Lang } from '../i18n';
import { ask, loadSettings, saveSettings, review, type AiSettings } from '../ai/assistant';
import { tr } from '../core/errLang';

export default function AiPanel({ t, lang, circuit, setCircuit }: { t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const [s, setS] = useState<AiSettings>(loadSettings);
  const [prompt, setPrompt] = useState(''); const [log, setLog] = useState<string[]>([]); const [busy, setBusy] = useState(false);
  const ctl = useRef<AbortController>(undefined);
  const [before, setBefore] = useState<Circuit | null>(null); // l'IA peut remplacer un programme : on peut revenir
  const upd = (p: Partial<AiSettings>) => { const n = { ...s, ...p }; setS(n); saveSettings(n); };
  const go = async () => {
    if (!prompt.trim()) return; setBusy(true); ctl.current = new AbortController();
    try { const r = await ask(s, circuit, prompt, lang, ctl.current.signal); if (r.circuit !== circuit) { setBefore(circuit); setCircuit(r.circuit); } setLog(l => [...l, '› ' + prompt, r.text]); setPrompt(''); }
    catch (e) { setLog(l => [...l, '⚠ ' + tr((e as Error).message)]); } finally { setBusy(false); }
  };
  return <>
    <div className="card"><p style={{ marginTop: 0 }}>{t.ai_intro}</p><p className="warn">{t.ai_warn}</p>
      <label>{t.ai_provider}</label>
      <select value={s.provider} onChange={e => upd({ provider: e.target.value as AiSettings['provider'] })}><option value="offline">{t.ai_offline}</option><option value="anthropic">Anthropic (Claude)</option><option value="custom">Custom</option></select>
      {s.provider !== 'offline' && <>
        <label>{t.ai_key}</label><input type="password" autoComplete="off" value={s.key ?? ''} onChange={e => upd({ key: e.target.value })} />
        <label>{t.ai_model}</label><input value={s.model ?? ''} placeholder="claude-haiku-5-5" onChange={e => upd({ model: e.target.value })} />
        {s.provider === 'custom' && <><label>{t.ai_endpoint}</label><input value={s.endpoint ?? ''} onChange={e => upd({ endpoint: e.target.value })} /></>}
      </>}
    </div>
    <div className="card">
      <textarea value={prompt} placeholder={t.ai_prompt} onChange={e => setPrompt(e.target.value)} />
      <div className="row" style={{ marginTop: 8 }}>
        <button className="p" disabled={busy} onClick={go}>{busy ? t.ai_busy : t.ai_send}</button>
        <button onClick={() => setLog(l => [...l, review(circuit).map(tr).join('\n') || '✓'])}>{t.ai_check}</button>
        {busy && <button onClick={() => ctl.current?.abort()}>✕</button>}
        {before && !busy && <button onClick={() => { setCircuit(before); setBefore(null); }}>↶ {t.ed_undo}</button>}
      </div>
      {log.map((m, i) => <p key={i} className="chat">{m}</p>)}
    </div></>;
}
