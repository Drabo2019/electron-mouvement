import { useEffect, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Dict, Lang } from '../i18n';
import { applyAnswer, ask, cfg, chatPrompt, isOffline, listModels, loadSettings, saveSettings, summary, review, NO_KEY, SERVICES, type AiSettings, type Cfg, type Provider } from '../ai/assistant';
import { connectOpenRouter } from '../ai/openrouter';
import { tr } from '../core/errLang';
import { aiText } from './aiText';
import GuidePanel, { type GuideOpen } from './GuidePanel';
import { guideText } from './guideText';

const CHATS = [['ChatGPT', 'https://chatgpt.com'], ['Claude', 'https://claude.ai/new'], ['DeepSeek', 'https://chat.deepseek.com'], ['Kimi', 'https://www.kimi.com'], ['GLM (Z.ai)', 'https://chat.z.ai'], ['Gemini', 'https://gemini.google.com'], ['Le Chat', 'https://chat.mistral.ai']];
const KEYED = (Object.keys(SERVICES) as Provider[]).filter(p => p !== 'offline' && !NO_KEY.includes(p));

// context : salon depuis lequel l'aide est demandée, ajouté à la question.
export default function AiPanel({ t, lang, circuit, setCircuit, context, open }: { open: GuideOpen; t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void; context?: string }) {
  const x = aiText(lang), g = guideText(lang);
  const [s, setS] = useState<AiSettings>(loadSettings);
  const [prompt, setPrompt] = useState(''); const [log, setLog] = useState<string[]>([]); const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState(''); const [copy, setCopy] = useState(''); const [models, setModels] = useState<string[]>([]);
  const ctl = useRef<AbortController>(undefined);
  const [before, setBefore] = useState<Circuit | null>(null); // l'IA peut remplacer un programme : on peut revenir
  const p = s.provider, c = cfg(s), svc = SERVICES[p];
  const [online, setOnline] = useState(p !== 'offline'); // replié tant qu'aucune IA n'a été choisie
  const save = (n: AiSettings) => { setS(n); saveSettings(n); };
  const upd = (v: Partial<Cfg>) => save({ ...s, by: { ...s.by, [p]: { ...c, ...v } } });
  const say = (...m: string[]) => setLog(l => [...l, ...m]);
  const full = context ? `(${context}) ${prompt}` : prompt;
  const changed = (next: Circuit) => { if (next !== circuit) { setBefore(circuit); setCircuit(next); } };
  // liste des modèles du service (clé ou Ollama) ; un premier choix est retenu si rien n'est saisi
  useEffect(() => {
    setModels([]); if (!svc.url || svc.model || isOffline(s)) return;
    let live = true;
    const id = setTimeout(() => listModels(s).then(m => { if (!live) return; setModels(m); if (!c.model && m.length) upd({ model: (svc.prefer && m.find(n => svc.prefer!.test(n))) || m[0] }); }).catch(e => { if (live) say('⚠ ' + x.models_err + ' ' + tr((e as Error).message)); }), 600);
    return () => { live = false; clearTimeout(id); };
  }, [p, c.key, c.ok]);
  const go = async () => {
    if (!prompt.trim()) return; setBusy(true); ctl.current = new AbortController();
    try { const r = await ask(s, circuit, full, lang, ctl.current.signal); changed(r.circuit); say('› ' + prompt, r.text); setPrompt(''); }
    catch (e) { const m = (e as Error).message; say('⚠ ' + (m === 'MODEL' ? x.need_model : m === 'IA 429' ? x.quota : tr(m))); } finally { setBusy(false); }
  };
  const copyQuestion = async () => {
    const q = chatPrompt(circuit, full, lang);
    try { await navigator.clipboard.writeText(q); setCopy(''); say(x.copied); } catch { setCopy(q); }
  };
  const apply = () => {
    const r = applyAnswer(circuit, answer); changed(r.circuit);
    say(r.text, ...r.errors.map(e => '⚠ ' + tr(e)), r.circuit !== circuit ? t.assist_done : x.nothing); setAnswer('');
  };
  const needOk = p !== 'offline' && p !== 'chat' && p !== 'ollama';
  // tant qu'aucune IA n'est branchée sur le site : un accord et un bouton, via OpenRouter
  const or = s.by.openrouter ?? {}, activate = p === 'offline' || p === 'chat' || p === 'openrouter' && !c.key;
  const turnOn = () => { save({ ...s, provider: 'openrouter', by: { ...s.by, openrouter: { ...or, ok: true } } }); if (!or.key) connectOpenRouter(); };
  return <>
    <GuidePanel lang={lang} open={open} />
    <details className="card" open={online} onToggle={e => setOnline(e.currentTarget.open)}>
    <summary><strong>{g.online}</strong></summary>
    <p className="warn">{g.age}</p>
    {activate && <div className="card">
      <p style={{ marginTop: 0 }}>{x.h_activate}</p>
      <label className="consent"><input type="checkbox" checked={!!or.ok} onChange={e => save({ ...s, by: { ...s.by, openrouter: { ...or, ok: e.target.checked } } })} /> {x.consent.replace('{s}', SERVICES.openrouter.name)}</label>
      <button className="p activate" disabled={!or.ok} onClick={turnOn}>✨ {x.activate}</button>
    </div>}
    <div className="card"><p style={{ marginTop: 0 }}>{t.ai_intro}</p><p className="warn">{t.ai_warn}</p>
      <label>{x.how}
      <select value={p} onChange={e => save({ ...s, provider: e.target.value as Provider })}>
        <optgroup label={x.nokey}><option value="openrouter">{x.openrouter}</option><option value="ollama">{x.ollama}</option></optgroup>
        <optgroup label={x.withkey}>{KEYED.map(k => <option key={k} value={k}>{SERVICES[k].name}</option>)}</optgroup>
        <option value="chat">{x.chat}</option>
        <option value="offline">{t.ai_offline}</option>
      </select></label>
      {p !== 'offline' && <p className="hint">{p === 'chat' ? x.h_chat : p === 'openrouter' ? x.h_openrouter : p === 'ollama' ? x.h_ollama : x.h_key}</p>}
      {needOk && !activate && <label className="consent"><input type="checkbox" checked={!!c.ok} onChange={e => upd({ ok: e.target.checked })} /> {x.consent.replace('{s}', svc.name)}</label>}
      {p === 'openrouter' && c.key && <div className="row"><span>✓ {x.connected}</span><button onClick={() => upd({ key: '', ok: false })}>{x.disconnect}</button></div>}
      {KEYED.includes(p) && <>
        <label>{t.ai_key}<input type="password" autoComplete="off" value={c.key ?? ''} onChange={e => upd({ key: e.target.value.trim() })} /></label>
        {svc.keys && <p className="hint"><a href={svc.keys} target="_blank" rel="noreferrer">{x.getkey} ↗</a></p>}
      </>}
      {p !== 'offline' && p !== 'chat' && <><label>{t.ai_model}<input list="ai-models" value={c.model ?? ''} placeholder={svc.model ?? ''} onChange={e => upd({ model: e.target.value })} /></label><datalist id="ai-models">{models.map(m => <option key={m} value={m} />)}</datalist></>}
      {p === 'custom' && <label>{t.ai_endpoint}<input value={c.endpoint ?? ''} onChange={e => upd({ endpoint: e.target.value })} /></label>}
    </div>
    <div className="card">
      <textarea aria-label={t.ai_prompt} value={prompt} placeholder={t.ai_prompt} onChange={e => setPrompt(e.target.value)} />
      <div className="row" style={{ marginTop: 8 }}>
        {p === 'chat' ? <button disabled={!prompt.trim()} onClick={copyQuestion}>{x.copy}</button>
          : <button className="p" disabled={busy || needOk && isOffline(s)} onClick={go}>{busy ? t.ai_busy : t.ai_send}</button>}
        <button onClick={() => say(review(circuit).map(tr).join('\n') || '✓')}>{t.ai_check}</button>
        {busy && <button onClick={() => ctl.current?.abort()}>✕</button>}
        {before && !busy && <button onClick={() => { setCircuit(before); setBefore(null); }}>↶ {t.ed_undo}</button>}
      </div>
      {p === 'chat' && <>
        <p className="hint">{x.open}</p>
        <div className="row">{CHATS.map(([n, u]) => <a key={n} className="btn" href={u} target="_blank" rel="noreferrer" onClick={e => { if (prompt.trim()) copyQuestion(); else { e.preventDefault(); say(x.need_q); } }}>{n} ↗</a>)}</div>
        {copy && <textarea readOnly aria-label={x.copy} value={copy} onFocus={e => e.target.select()} />}
        <textarea aria-label={x.paste} placeholder={x.paste} value={answer} onChange={e => setAnswer(e.target.value)} />
        <div className="row"><button disabled={!answer.trim()} onClick={apply}>{x.apply}</button></div>
      </>}
      <details><summary>{g.sent}</summary><pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '.75rem' }}>{summary(circuit)}</pre></details>
      {log.map((m, i) => m && <p key={i} className="chat">{m}</p>)}
    </div>
    </details></>;
}
