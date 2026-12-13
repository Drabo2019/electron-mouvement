import { useEffect, useState } from 'react';
import type { Dict } from '../i18n';
import { plugins } from '../core/plugins';
import { download, exportModule, installFromFile, installed, manifest, remove, type ModInfo } from '../core/modules';
import { tr } from '../core/errLang';

export default function ModulesPanel({ t }: { t: Dict }) {
  const [list, setList] = useState<ModInfo[]>([]); const [have, setHave] = useState<Set<string>>(new Set()); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState('');
  const refresh = async () => { setList(await manifest()); setHave(await installed()); };
  useEffect(() => { refresh(); }, []);
  const run = async (id: string, f: () => Promise<unknown>) => { setBusy(id); setMsg(''); try { await f(); await refresh(); } catch (e) { setMsg('⚠ ' + tr((e as Error).message)); } finally { setBusy(''); } };
  const share = async (m: ModInfo) => { const b = await exportModule(m.id); if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = m.id + '.empack'; a.click(); URL.revokeObjectURL(a.href); };
  const kb = (n: number) => (n / 1024).toFixed(1) + ' Ko';
  return <>
    <h2 style={{ fontSize: '1rem' }}>{t.mod_bundled}</h2>
    {plugins.filter(p => !['sim-spice'].includes(p.id)).map(p => <div className="card" key={p.id}><b>{p.name}</b> <span style={{ color: 'var(--muted)' }}>· {kb(p.sizeKB * 1024)} · {p.license} · {t.mod_included}</span></div>)}
    <h2 style={{ fontSize: '1rem' }}>{t.mod_optional}</h2>
    <p style={{ color: 'var(--muted)', fontSize: '.9rem' }}>{t.mod_help}</p>
    {!list.length && <p>{t.mod_none}</p>}
    {list.map(m => <div className="card" key={m.id}><b>{m.name}</b> <span style={{ color: 'var(--muted)' }}>· v{m.version} · {kb(m.size)} · {m.license} · </span>
      <span style={{ color: have.has(m.id) ? 'var(--accent)' : 'var(--muted)' }}>{have.has(m.id) ? '● ' + t.mod_installed : '○ ' + t.mod_missing}</span>
      <div className="row" style={{ marginTop: 8 }}>
        {!have.has(m.id) && <button className="p" disabled={!!busy} onClick={() => run(m.id, () => download(m))}>{busy === m.id ? '…' : t.mod_download}</button>}
        {!have.has(m.id) && <label className="card" style={{ margin: 0, padding: '8px 12px', cursor: 'pointer', color: 'var(--text)' }}>{t.mod_from_file}<input type="file" accept=".empack,.js" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(m.id, () => installFromFile(f, list)); }} /></label>}
        {have.has(m.id) && <button onClick={() => share(m)}>{t.mod_share}</button>}
        {have.has(m.id) && <button onClick={() => run(m.id, () => remove(m.id))}>{t.mod_remove}</button>}
      </div></div>)}
    {msg && <p className="err" role="alert">{msg}</p>}
  </>;
}
