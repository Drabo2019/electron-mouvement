// Panneau « Tester la CEM » : même fonctionnement que « Tester mon circuit ».
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { EMC_CATS, emcTest, type EmcCat } from '../core/emctest';
import type { Lang } from '../i18n';
import type { Bench } from './Analysis';
import { EMC_TEXT } from './emcTestText';
import { ST_TEXT } from './selfTestText';

const ICON = { fail: '❌', warn: '⚠️', skip: '⏭️', ok: '✅' } as const;
const QUICK: EmcCat[] = ['emission', 'esd'];
const fill = (s: string, args: string[]) => s.replace(/\{(\d)\}/g, (_, i) => args[+i] ?? '');

export default function EmcTest({ lang, title, circuit, show, showMap, onClose }: { lang: Lang; title: string; circuit: Circuit; show: (partId: number) => void; showMap: () => void; onClose: () => void }) {
  const x = ST_TEXT[lang], e = EMC_TEXT[lang];
  const [pick, setPick] = useState<EmcCat[]>([...EMC_CATS]); const [ran, setRan] = useState<EmcCat[] | null>(null);
  const B = (circuit.bench as Bench | undefined) ?? {};
  // déplacer une pièce sur la plaque change la boucle de découplage : la vue « breadboard » compte, pas celle du schéma
  const input = JSON.stringify([circuit.parts.map(p => [p.id, p.type, p.props, p.views.breadboard]), circuit.wires.map(w => [w.from, w.to, w.view === 'breadboard' && w.points]), B.sub, B.tr]);
  const checks = useMemo(() => ran && emcTest(circuit, ran, B.sub, B.tr), [input, ran]);
  const passed = checks ? ran!.filter(c => checks.some(k => k.cat === c && k.status === 'ok') && !checks.some(k => k.cat === c && (k.status === 'fail' || k.status === 'warn'))).length : 0;

  return <section className="card selftest" aria-label={title}>
    <div className="st-bar">
      <strong>🧲 {title}</strong>
      <button className="p" onClick={() => setRan([...QUICK])}>{x.quick}</button>
      <button className="p" onClick={() => setRan([...EMC_CATS])}>{x.full}</button>
      <button className="st-close" onClick={onClose}>✕ {x.close}</button>
    </div>
    <details>
      <summary>{x.custom}</summary>
      <div className="st-bar">{EMC_CATS.map(c => <label key={c}><input type="checkbox" checked={pick.includes(c)} onChange={ev => setPick(EMC_CATS.filter(k => k === c ? ev.target.checked : pick.includes(k)))} /> {e.cat[c]}</label>)}
        <button disabled={!pick.length} onClick={() => setRan([...pick])}>▶ {x.custom}</button></div>
    </details>
    {checks && ran && (!circuit.parts.length ? <p>{x.empty}</p> : <div role="status">
      <p className="st-sum"><progress max={ran.length || 1} value={passed} /> {fill(e.passed, [String(passed), String(ran.length)])}</p>
      {ran.map(cat => <div key={cat}><h4>{e.cat[cat]}</h4>
        {checks.filter(k => k.cat === cat).map((k, i) => { const [head, why, fix] = e.msg[k.code].map(s => s && fill(s, k.args)); return <details key={k.code + i} className={'st-item st-' + k.status} open={k.status === 'fail'}>
          <summary><span title={e.status[k.status]} aria-label={e.status[k.status]}>{ICON[k.status]}</span> {head}</summary>
          {why && <p><b>{x.why} :</b> {why}</p>}
          {fix && <p><b>{x.fix} :</b> {fix}</p>}
          {k.partId !== undefined && <button onClick={() => show(k.partId!)}>🔍 {x.show}</button>}
        </details>; })}
        {cat === 'emission' && !checks.some(k => k.code === 'noSwitching' || k.code === 'noGround') && <button title={e.mapHint} onClick={showMap}>🧲 {e.map}</button>}
      </div>)}
      <p className="st-note">{e.note}</p>
    </div>)}
  </section>;
}
