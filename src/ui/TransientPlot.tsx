// Fenêtre d'analyse transitoire : plusieurs sondes (tensions et courants), deux curseurs, mesures automatiques.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { LIB, fmt } from '../core/library';
import { measure, transient, type Run } from '../core/transient';
import { buildNetlist } from '../sim/netlist';
import { tr } from '../core/errLang';
import type { Lang } from '../i18n';
import { TR_TEXT } from './transientText';

const COLORS = ['#4ea3ff', '#ff9f43', '#2ecc71', '#e056fd'], W = 800, H = 320, L = 62, R = 62, T = 10, B = 26;
const num = (s: string) => parseFloat(s.replace(',', '.'));

export default function TransientPlot({ lang, circuit, first, ms: ms0, onClose }: { lang: Lang; circuit: Circuit; first: string; ms: string; onClose: () => void }) {
  const s = TR_TEXT[lang];
  const nl = useMemo(() => buildNetlist(circuit), [circuit]);
  const buttons = circuit.parts.filter(p => p.type === 'button').map(p => p.id);
  const choices = useMemo(() => [
    ...circuit.parts.flatMap(p => p.type === 'ground' ? [] : Object.keys(LIB[p.type]?.pins ?? {}).map(k => ({ id: `v:${p.id}.${k}`, name: `V ${p.label}.${k}` }))),
    ...[...new Set(nl.elements.filter(e => !e.hidden).map(e => e.label))].map(l => ({ id: `i:${l}`, name: `I ${l}` })),
  ], [circuit, nl]);
  const [ms, setMs] = useState(ms0), [on, setOn] = useState('0'), [off, setOff] = useState(() => String(num(ms0) / 2 || 1));
  const [traces, setTraces] = useState(() => [`v:${first}`]);
  const [run, setRun] = useState<Run | null>(null), [err, setErr] = useState('');
  const [cur, setCur] = useState<[number, number]>([0.25, 0.75]); const grab = useRef(0);

  const go = () => {
    try {
      setRun(transient(nl, num(ms) / 1000, buttons.length ? { ids: buttons, on: num(on) / 1000, off: num(off) / 1000 } : undefined)); setErr('');
    } catch (e) { setRun(null); setErr((e as Error).message); }
  };
  useEffect(go, [nl]);
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onClose]);

  const data = useMemo(() => !run ? [] : traces.map((id, k) => {
    const volt = id[0] === 'v', key = id.slice(2), node = nl.pinNode.get(key);
    const y = volt ? run.v.map(v => v[node ?? 0]) : run.i.map(i => i[key] ?? 0);
    return { id, volt, y, color: COLORS[k], name: choices.find(c => c.id === id)?.name ?? key, m: measure(run.t, y) };
  }), [run, traces, nl, choices]);

  // une échelle pour les tensions (à gauche), une pour les courants (à droite) ; le zéro reste visible
  const range = (volt: boolean) => { const d = data.filter(x => x.volt === volt); if (!d.length) return null; let lo = Math.min(0, ...d.map(x => x.m.min)), hi = Math.max(0, ...d.map(x => x.m.max)); if (!(hi - lo > 1e-9)) hi = lo + 1; const pad = (hi - lo) * 0.05; return { lo: lo - (lo < 0 ? pad : 0), hi: hi + pad }; };
  const scale = { v: range(true), i: range(false) };
  const X = (f: number) => L + f * (W - L - R);
  const Y = (v: number, volt: boolean) => { const r = (volt ? scale.v : scale.i)!; return H - B - (v - r.lo) / (r.hi - r.lo) * (H - B - T); };
  // par colonne de pixels, le minimum et le maximum : une pointe brève reste visible
  const path = (y: number[], volt: boolean) => {
    const cols = W - L - R, n = y.length; let out = '';
    for (let c = 0; c < cols; c++) {
      let lo = Infinity, hi = -Infinity, ilo = 0, ihi = 0;
      for (let k = Math.floor(c * n / cols); k < Math.floor((c + 1) * n / cols); k++) { if (y[k] < lo) { lo = y[k]; ilo = k; } if (y[k] > hi) { hi = y[k]; ihi = k; } }
      for (const v of ilo < ihi ? [lo, hi] : [hi, lo]) out += `${out ? 'L' : 'M'}${(L + c).toFixed(1)} ${Y(v, volt).toFixed(1)}`;
    }
    return out;
  };

  const at = (f: number) => run ? Math.round(f * (run.t.length - 1)) : 0;
  const tA = run?.t[at(cur[0])] ?? 0, tB = run?.t[at(cur[1])] ?? 0;
  const frac = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width * W - L) / (W - L - R))); };
  const set = (k: number, f: number) => setCur(c => k ? [c[0], f] : [f, c[1]]);
  const val = (x: number | null | undefined, u: string) => x === null || x === undefined ? '—' : fmt(x, u);
  const field = (label: string, value: string, change: (v: string) => void) => <label className="tr-f">{label}<input value={value} inputMode="decimal" onChange={e => change(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} /></label>;

  return <div className="tr-back" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="tr-win" role="dialog" aria-modal="true" aria-label={s.title}>
      <div className="row"><strong>📈 {s.title}</strong><span style={{ flex: 1 }} /><button onClick={onClose} aria-label={s.close}>✕</button></div>
      <div className="row">
        {field(s.duration, ms, setMs)}
        {buttons.length > 0 && <>{field(s.press, on, setOn)}{field(s.release, off, setOff)}</>}
        <button className="p" onClick={go}>{s.plot}</button>
      </div>
      <div className="row">
        {traces.map((id, k) => <span key={k} className="tr-probe" style={{ borderColor: COLORS[k] }}>
          <select aria-label={s.probe} value={id} onChange={e => setTraces(traces.map((x, j) => j === k ? e.target.value : x))}>{choices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          {traces.length > 1 && <button aria-label={s.remove} onClick={() => setTraces(traces.filter((_, j) => j !== k))}>✕</button>}
        </span>)}
        {traces.length < COLORS.length && <button onClick={() => setTraces([...traces, choices.find(c => !traces.includes(c.id))?.id ?? choices[0].id])}>＋ {s.add}</button>}
      </div>
      {err && <p className="err">{tr(err)}</p>}
      {run && <>
        <svg viewBox={`0 0 ${W} ${H}`} className="tr-svg" style={{ direction: 'ltr' }} role="img" aria-label={s.title}
          onPointerDown={e => { const f = frac(e); grab.current = Math.abs(f - cur[0]) <= Math.abs(f - cur[1]) ? 0 : 1; set(grab.current, f); e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) set(grab.current, frac(e)); }}>
          {Array.from({ length: 11 }, (_, k) => <path key={'x' + k} d={`M${X(k / 10)} ${T}V${H - B}`} stroke="var(--line)" />)}
          {Array.from({ length: 6 }, (_, k) => { const y = T + k * (H - B - T) / 5; return <g key={'y' + k}><path d={`M${L} ${y}H${W - R}`} stroke="var(--line)" />
            {scale.v && <text x={L - 4} y={y + 4} textAnchor="end" fontSize={11} fill="var(--muted)">{fmt(scale.v.hi - k * (scale.v.hi - scale.v.lo) / 5, 'V')}</text>}
            {scale.i && <text x={W - R + 4} y={y + 4} fontSize={11} fill="var(--muted)">{fmt(scale.i.hi - k * (scale.i.hi - scale.i.lo) / 5, 'A')}</text>}</g>; })}
          {[0, 0.5, 1].map(f => <text key={f} x={X(f)} y={H - 8} textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'} fontSize={11} fill="var(--muted)">{fmt(f * run.t[run.t.length - 1], 's')}</text>)}
          {data.map((d, k) => <path key={k} d={path(d.y, d.volt)} fill="none" stroke={d.color} strokeWidth={2} strokeDasharray={d.volt ? undefined : '6 3'} />)}
          {cur.map((f, k) => <g key={k} style={{ cursor: 'ew-resize' }}><path d={`M${X(f)} ${T}V${H - B}`} stroke="var(--text)" strokeWidth={1.5} strokeDasharray={k ? '2 3' : undefined} /><text x={X(f) + 4} y={T + 12} fontSize={12} fontWeight={700} fill="var(--text)">{'AB'[k]}</text></g>)}
        </svg>
        <p className="hint" style={{ margin: 0 }}>{s.hint}</p>
        <div className="row">{[0, 1].map(k => <label key={k} className="tr-f" style={{ flex: 1 }}>{'AB'[k]} = {fmt(k ? tB : tA, 's')}<input type="range" dir="ltr" min={0} max={1000} value={Math.round(cur[k] * 1000)} onChange={e => set(k, +e.target.value / 1000)} /></label>)}
          <span>Δt = {fmt(tB - tA, 's')}{tB !== tA && <> · 1/Δt = {fmt(1 / Math.abs(tB - tA), 'Hz')}</>}</span></div>
        <div style={{ overflowX: 'auto' }}><table className="tr-table">
          <thead><tr><th />{['A', 'B', 'B − A', 'min', 'max', s.final, s.overshoot, s.rise, 'τ', s.freq].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{data.map((d, k) => { const u = d.volt ? 'V' : 'A', a = d.y[at(cur[0])], b = d.y[at(cur[1])]; return <tr key={k}>
            <th style={{ color: d.color }}>{d.name}</th><td>{fmt(a, u)}</td><td>{fmt(b, u)}</td><td>{fmt(b - a, u)}</td><td>{fmt(d.m.min, u)}</td><td>{fmt(d.m.max, u)}</td>
            <td>{val(d.m.final, u)}</td><td>{d.m.overshoot === null ? '—' : d.m.overshoot.toFixed(1) + ' %'}</td><td>{val(d.m.rise, 's')}</td><td>{val(d.m.tau, 's')}</td><td>{val(d.m.freq, 'Hz')}</td></tr>; })}</tbody>
        </table></div>
      </>}
    </div>
  </div>;
}
