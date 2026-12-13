import { useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Dict, Lang } from '../i18n';
import { LICENSES, makePack, readPack, type ProjectPack } from '../community/pack';
import { tr } from '../core/errLang';

export default function CommunityPanel({ t, lang, circuit, setCircuit }: { t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const [f, setF] = useState({ title: circuit.title, author: '', license: 'CC-BY-SA-4.0' as ProjectPack['meta']['license'], level: 1 as 1 | 2 | 3, tags: '', ai: false, readme: '' });
  const [msg, setMsg] = useState(''); const [warn, setWarn] = useState<string[]>([]); const [json, setJson] = useState('');
  const make = async () => {
    if (!confirm(t.pub_confirm)) return;
    try {
      const p = await makePack(circuit, { title: f.title, author: f.author, license: f.license, lang, level: f.level, tags: f.tags.split(',').map(x => x.trim()).filter(Boolean), aiAssisted: f.ai, readme: f.readme });
      const text = JSON.stringify(p); setJson(text);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = f.title.replace(/\W+/g, '_') + '.emproject.json'; a.click(); URL.revokeObjectURL(a.href);
      setMsg(t.pub_done);
    } catch (e) { setMsg('⚠ ' + tr((e as Error).message)); }
  };
  const imp = async (file?: File) => {
    if (!file) return;
    try { const r = await readPack(await file.text()); setCircuit(r.pack.circuit); setWarn(r.warnings); setMsg(`${r.pack.meta.title} — ${r.pack.meta.author} (${r.pack.meta.license})`); } catch { setMsg(t.err_file); }
  };
  return <>
    <div className="card"><h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{t.pub_title}</h2>
      <label>{t.pub_name}</label><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
      <label>{t.pub_author}</label><input value={f.author} onChange={e => setF({ ...f, author: e.target.value })} />
      <label>{t.pub_license}</label><select value={f.license} onChange={e => setF({ ...f, license: e.target.value as typeof f.license })}>{LICENSES.map(l => <option key={l}>{l}</option>)}</select>
      <label>{t.pub_level}</label><select value={f.level} onChange={e => setF({ ...f, level: +e.target.value as 1 | 2 | 3 })}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option></select>
      <label>{t.pub_tags}</label><input value={f.tags} onChange={e => setF({ ...f, tags: e.target.value })} />
      <label>{t.pub_readme}</label><textarea value={f.readme} onChange={e => setF({ ...f, readme: e.target.value })} />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={f.ai} onChange={e => setF({ ...f, ai: e.target.checked })} />{t.pub_ai}</label>
      <div className="row" style={{ marginTop: 8 }}><button className="p" onClick={make}>{t.pub_make}</button>
        {json && <button onClick={() => navigator.clipboard?.writeText(json).catch(() => {})}>{t.pub_copy}</button>}</div>
    </div>
    <div className="card"><label style={{ margin: 0 }}>{t.pub_import}</label><input type="file" accept=".json" onChange={e => imp(e.target.files?.[0])} />
      {warn.map((w, i) => <p key={i} className="warn">⚠ {tr(w)}</p>)}</div>
    {msg && <p role="status">{msg}</p>}</>;
}
