// Panneau « Tester mon circuit » : une fois lancé, les résultats se recalculent à chaque correction.
import { useEffect, useMemo, useState } from 'react';
import { TARGETS, expectations, type Expect, type State } from '../core/behaviour';
import type { Circuit } from '../core/circuit';
import { CATS, selfTest, type Cat, type Check, type Status } from '../core/selftest';
import { changes, entry, record, testLog } from '../core/testlog';
import type { Lang } from '../i18n';
import { ST_TEXT } from './selfTestText';

const ICON: Record<Status, string> = { fail: '❌', warn: '⚠️', skip: '⏭️', ok: '✅' };
const QUICK: Cat[] = ['wiring', 'short'];
const STATES: State[] = ['on', 'off', 'blink'];
const fill = (s: string, args: string[]) => s.replace(/\{(\d)\}/g, (_, i) => args[+i] ?? '').trim();

export default function SelfTest({ lang, circuit, update, show, onClose }: { lang: Lang; circuit: Circuit; update: (f: (c: Circuit) => Circuit) => void; show: (partId: number) => void; onClose: () => void }) {
  const x = ST_TEXT[lang];
  const [pick, setPick] = useState<Cat[]>([...CATS]); const [ran, setRan] = useState<Cat[] | null>(null);
  // le calcul ne dépend que de l'électrique : déplacer une pièce ne le relance pas
  const electric = JSON.stringify([circuit.parts.map(p => [p.id, p.type, p.label, p.props]), circuit.wires.filter(w => w.view === 'schematic').map(w => [w.from, w.to]), circuit.expect]);
  // tout est toujours calculé (pour l'historique) ; « ran » choisit seulement ce qui est affiché
  const all = useMemo(() => ran && selfTest(circuit), [electric, ran]);
  useEffect(() => {
    if (!all?.length) return;
    update(c => ({ ...c, testLog: record(testLog(c), entry(all, Date.now())) }));
  }, [all]);

  const expects = expectations(circuit), log = testLog(circuit);
  const targets = circuit.parts.filter(p => TARGETS.includes(p.type)), buttons = circuit.parts.filter(p => p.type === 'button');
  const [draft, setDraft] = useState<Expect>({ part: 0, when: 0, is: 'on' });
  const part = targets.some(p => p.id === draft.part) ? draft.part : targets[0]?.id;
  const when = buttons.some(p => p.id === draft.when) ? draft.when : 0;
  const setExpects = (list: Expect[]) => update(c => ({ ...c, expect: list }));
  const label = (id: number) => circuit.parts.find(p => p.id === id)?.label ?? '?';
  const whenText = (button: string) => button ? fill(x.held, [button]) : x.rest;

  const text = (k: Check): [string, string?, string?] => {
    const [title, why, fix] = x.msg[k.code];
    const args = k.exp ? [k.args[0], whenText(k.args[1]), x.state[k.exp.is], k.exp.got ? x.state[k.exp.got] : ''] : k.args;
    return [fill(title, args) + (k.pressed ? ` (${x.pressed})` : ''), why && fill(why, args), fix && fill(fix, args)];
  };
  // une famille « attentes » vide n'est ni réussie ni ratée : elle ne compte pas
  const shown = (ran ?? []).filter(c => c !== 'behaviour' || expects.length);
  const checks = all && ran ? all.filter(k => ran.includes(k.cat) || (k.code === 'blocked' && ran.some(c => c === 'power' || c === 'limits'))) : null;
  const passed = checks ? shown.filter(c => checks.some(k => k.cat === c && k.status === 'ok') && !checks.some(k => k.cat === c && (k.status === 'fail' || (c === 'behaviour' && k.status === 'skip')))).length : 0;
  const diff = log.length > 1 ? changes(log[log.length - 2], log[log.length - 1]) : null;
  const date = (at: number) => new Date(at).toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short' });

  return <section className="card selftest" aria-label={x.button}>
    <div className="st-bar">
      <strong>🧪 {x.button}</strong>
      <button className="p" onClick={() => setRan([...QUICK])}>{x.quick}</button>
      <button className="p" onClick={() => setRan([...CATS])}>{x.full}</button>
      <button className="st-close" onClick={onClose}>✕ {x.close}</button>
    </div>
    <details>
      <summary>{x.custom}</summary>
      <div className="st-bar">{CATS.map(c => <label key={c}><input type="checkbox" checked={pick.includes(c)} onChange={e => setPick(CATS.filter(k => k === c ? e.target.checked : pick.includes(k)))} /> {x.cat[c]}</label>)}
        <button disabled={!pick.length} onClick={() => setRan([...pick])}>▶ {x.custom}</button></div>
    </details>
    <details>
      <summary>🎯 {x.expectTitle} ({expects.length})</summary>
      <p className="st-note">{x.expectHelp}</p>
      {expects.map((e, i) => <div key={i} className="st-bar"><span>{label(e.part)} · {whenText(e.when ? label(e.when) : '')} → {x.state[e.is]}</span>
        <button aria-label={x.remove} title={x.remove} onClick={() => setExpects(expects.filter((_, j) => j !== i))}>✕</button></div>)}
      {part === undefined ? <p>{x.noTarget}</p> : <div className="st-bar">
        <select aria-label={x.target} value={part} onChange={e => setDraft({ ...draft, part: +e.target.value })}>{targets.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
        <select aria-label={x.moment} value={when} onChange={e => setDraft({ ...draft, when: +e.target.value })}><option value={0}>{x.rest}</option>{buttons.map(p => <option key={p.id} value={p.id}>{fill(x.held, [p.label])}</option>)}</select>
        <select aria-label={x.expected} value={draft.is} onChange={e => setDraft({ ...draft, is: e.target.value as State })}>{STATES.map(s => <option key={s} value={s}>{x.state[s]}</option>)}</select>
        {/* une seule attente par pièce et par situation : la nouvelle remplace l'ancienne */}
        <button onClick={() => { setExpects([...expects.filter(e => e.part !== part || e.when !== when), { part, when, is: draft.is }]); setRan(r => r && [...new Set([...r, 'behaviour' as Cat])]); }}>＋ {x.add}</button>
      </div>}
    </details>
    {log.length > 0 && <details>
      <summary>🕘 {x.history} ({log.length})</summary>
      {diff && <><h4>{x.since}</h4>
        {!diff.fixed.length && !diff.appeared.length && <p>{x.same}</p>}
        <ul>{diff.fixed.map((k, i) => <li key={'f' + i}>✅ {x.fixed} : {text(k)[0]}</li>)}{diff.appeared.map((k, i) => <li key={'a' + i}>{ICON[k.status]} {x.appeared} : {text(k)[0]}</li>)}</ul></>}
      <ul>{[...log].reverse().map(e => <li key={e.at}>{date(e.at)} · {fill(x.counts, [String(e.defects.filter(k => k.status === 'fail').length), String(e.defects.filter(k => k.status === 'warn').length)])}{e.unknown.length ? ` · ${x.partial}` : ''}</li>)}</ul>
      <button onClick={() => update(c => ({ ...c, testLog: [] }))}>{x.clear}</button>
    </details>}
    {checks && ran && (!circuit.parts.length ? <p>{x.empty}</p> : <div role="status">
      <p className="st-sum"><progress max={shown.length || 1} value={passed} /> {fill(x.passed, [String(passed), String(shown.length)])}</p>
      {ran.map(cat => <div key={cat}><h4>{x.cat[cat]}</h4>
        {cat === 'behaviour' && !expects.length && <p className="st-note">{x.noExpect}</p>}
        {checks.filter(k => k.cat === cat).map((k, i) => { const [title, why, fix] = text(k); return <details key={k.code + i} className={'st-item st-' + k.status} open={k.status === 'fail'}>
          <summary><span title={x.status[k.status]} aria-label={x.status[k.status]}>{ICON[k.status]}</span> {title}</summary>
          {why && <p><b>{x.why} :</b> {why}</p>}
          {fix && <p><b>{x.fix} :</b> {fix}</p>}
          {k.partId !== undefined && <button onClick={() => show(k.partId!)}>🔍 {x.show}</button>}
        </details>; })}
      </div>)}
      <p className="st-note">{x.note}</p>
    </div>)}
  </section>;
}
