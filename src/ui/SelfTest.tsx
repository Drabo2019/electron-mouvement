// Panneau « Tester mon circuit » : une fois lancé, les résultats se recalculent à chaque correction.
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { CATS, selfTest, type Cat, type Status } from '../core/selftest';
import type { Lang } from '../i18n';
import { ST_TEXT } from './selfTestText';

const ICON: Record<Status, string> = { fail: '❌', warn: '⚠️', skip: '⏭️', ok: '✅' };
const QUICK: Cat[] = ['wiring', 'short'];

export default function SelfTest({ lang, circuit, show, onClose }: { lang: Lang; circuit: Circuit; show: (partId: number) => void; onClose: () => void }) {
  const x = ST_TEXT[lang];
  const [pick, setPick] = useState<Cat[]>([...CATS]); const [ran, setRan] = useState<Cat[] | null>(null);
  const checks = useMemo(() => ran && selfTest(circuit, ran), [circuit, ran]);
  const fill = (s: string, args: string[]) => s.replace(/\{(\d)\}/g, (_, i) => args[+i] ?? '').trim();
  const passed = checks && ran ? ran.filter(c => checks.some(k => k.cat === c && k.status === 'ok')).length : 0;

  return <section className="card selftest" aria-label={x.button}>
    <div className="st-bar">
      <strong>🧪 {x.button}</strong>
      <button className="p" onClick={() => setRan(QUICK)}>{x.quick}</button>
      <button className="p" onClick={() => setRan([...CATS])}>{x.full}</button>
      <button className="st-close" onClick={onClose}>✕ {x.close}</button>
    </div>
    <details>
      <summary>{x.custom}</summary>
      <div className="st-bar">{CATS.map(c => <label key={c}><input type="checkbox" checked={pick.includes(c)} onChange={e => setPick(CATS.filter(k => k === c ? e.target.checked : pick.includes(k)))} /> {x.cat[c]}</label>)}
        <button disabled={!pick.length} onClick={() => setRan(pick)}>▶ {x.custom}</button></div>
    </details>
    {checks && ran && (!circuit.parts.length ? <p>{x.empty}</p> : <div role="status">
      <p className="st-sum"><progress max={ran.length} value={passed} /> {fill(x.passed, [String(passed), String(ran.length)])}</p>
      {ran.map(cat => <div key={cat}><h4>{x.cat[cat]}</h4>
        {checks.filter(k => k.cat === cat).map((k, i) => { const [title, why, fix] = x.msg[k.code]; return <details key={k.code + i} className={'st-item st-' + k.status} open={k.status === 'fail'}>
          <summary><span title={x.status[k.status]} aria-label={x.status[k.status]}>{ICON[k.status]}</span> {fill(title, k.args)}{k.pressed ? ` (${x.pressed})` : ''}</summary>
          {why && <p><b>{x.why} :</b> {fill(why, k.args)}</p>}
          {fix && <p><b>{x.fix} :</b> {fill(fix, k.args)}</p>}
          {k.partId !== undefined && <button onClick={() => show(k.partId!)}>🔍 {x.show}</button>}
        </details>; })}
      </div>)}
      <p className="st-note">{x.note}</p>
    </div>)}
  </section>;
}
