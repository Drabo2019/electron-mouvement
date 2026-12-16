import { useEffect, useState } from 'react';
import type { Lang } from '../i18n';
import { parseDez, serialize, type Circuit } from '../core/circuit';
import { currentUser, deleteAccount, deleteProject, listProjects, providers, readProject, saveProject, signIn, signOut, PROVIDERS, type CloudProject, type ProviderId } from '../account/cloud';
import { accountText } from '../account/text';
import { PRIVACY_LABEL } from './docsLabels';

export default function AccountPanel({ lang, circuit, onOpen }: { lang: Lang; circuit: Circuit; onOpen: (c: Circuit) => void }) {
  const x = accountText(lang);
  const [user, setUser] = useState<string | null>(); const [offer, setOffer] = useState<ProviderId[]>([]);
  const [list, setList] = useState<CloudProject[]>([]); const [ok, setOk] = useState(false); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<unknown>, done = '') => { setBusy(true); setMsg(''); try { await f(); setMsg(done); } catch (e) { setMsg('⚠ ' + (e as Error).message); } finally { setBusy(false); } };
  const refresh = async () => { const u = await currentUser(); setUser(u); if (u) setList(await listProjects()); else setOffer(await providers()); };
  useEffect(() => { refresh().catch(() => setMsg('⚠ ' + x.offline)); }, []);
  return <div className="card">
    <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>👤 {x.title}</h2>
    {user === null && <>
      <p>{x.intro}</p>
      <label className="consent"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} /> {x.consent}</label>
      <p className="hint"><a href={`privacy.html#${lang}`} target="_blank" rel="noreferrer">{PRIVACY_LABEL[lang]} ↗</a></p>
      <div className="row">{offer.map(p => <button key={p} disabled={!ok || busy} onClick={() => run(() => signIn(p))}>{x.with} {PROVIDERS[p]}</button>)}</div>
    </>}
    {user && <>
      <div className="row"><bdi>✓ {user}</bdi><button disabled={busy} onClick={() => run(async () => { await signOut(); setList([]); await refresh(); })}>{x.out}</button></div>
      <div className="row"><button className="p" disabled={busy || !circuit.parts.length} onClick={() => run(async () => { await saveProject((circuit.title || 'circuit').slice(0, 120), serialize(circuit)); await refresh(); }, x.saved)}>{x.save} : {circuit.title}</button></div>
      {!list.length && <p className="hint">{x.empty}</p>}
      {list.map(p => <div className="row" key={p.id}><span style={{ flex: 1 }}>{p.title} <small className="hint">{new Date(p.updated_at).toLocaleDateString(lang)}</small></span>
        <button disabled={busy} onClick={() => run(async () => onOpen(parseDez(await readProject(p.id))))}>{x.open}</button>
        <button disabled={busy} onClick={() => confirm(x.confirm_remove.replace('{s}', p.title)) && run(async () => { await deleteProject(p.id); await refresh(); })}>{x.remove}</button></div>)}
      <button disabled={busy} onClick={() => confirm(x.confirm_erase) && run(async () => { await deleteAccount(); setList([]); await refresh(); })}>{x.erase}</button>
    </>}
    {msg && <p role="status">{msg}</p>}
  </div>;
}
