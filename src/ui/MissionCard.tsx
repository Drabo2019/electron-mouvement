// Carte de mission : étapes validées, consigne en cours, puis une question.
import { useEffect, useState } from 'react';
import type { Circuit, View } from '../core/circuit';
import { MISSIONS, progress } from '../core/missions';
import type { Dict } from '../i18n';
import type { MissionState } from './missionContext';

export default function MissionCard({ t, circuit, view, state }: { t: Dict; circuit: Circuit; view: View; state: MissionState }) {
  const [pick, setPick] = useState<number | null>(null);
  const m = MISSIONS.find(x => x.id === state.id); const n = m ? progress(m, circuit) : 0;
  const over = !!m && n === m.steps.length; const right = over && pick === m.quiz.answer;
  useEffect(() => { if (right) state.win(state.id); }, [right]);
  if (!m) return null;
  const next = MISSIONS[MISSIONS.indexOf(m) + 1];
  const names = { schematic: t.view_schematic, breadboard: t.view_breadboard, pcb: t.view_pcb };
  return <div className="card next mission" role="status">
    <h2>{t.mission} · {Math.min(n + 1, m.steps.length)}/{m.steps.length}</h2>
    <p><strong>{m.title}</strong><span className="goal"><br />{m.goal}</span></p>
    {n > 0 && <ul>{m.steps.slice(0, n).map(s => <li key={s.text}>{s.text}</li>)}</ul>}
    {!over && <>
      <p className="todo">{m.steps[n].text}</p>
      {m.steps[n].help && <p className="hint">{m.steps[n].help}</p>}
      {view !== m.view && <button className="p" onClick={() => state.setView(m.view)}>→ {names[m.view]}</button>}
    </>}
    {over && <>
      <p className="todo">{m.quiz.q}</p>
      <div className="quiz">{m.quiz.options.map((o, i) => <button key={o} aria-pressed={pick === i} onClick={() => setPick(i)}>{o}</button>)}</div>
      {pick !== null && <p className={right ? '' : 'warn'}>{right ? `✓ ${t.quiz_right} ${m.quiz.why}` : t.quiz_wrong}</p>}
      {right && next && <button className="p" onClick={() => state.start(next.id)}>{t.mission_next} : {next.title}</button>}
    </>}
    <button className="quit" onClick={state.quit}>{t.mission_quit}</button>
  </div>;
}
