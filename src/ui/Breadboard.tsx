import { useMemo, useRef, useState } from 'react';
import type { Circuit, Part, Wire } from '../core/circuit';
import { COLS, GAP_Y, ROWS, autoPlace, autoWire, compare, deriveFromBoard, holeAt, holeXY, partPins, onBreadboard } from '../core/breadboard';
import { LIB, fmt, icOf, npnOf } from '../core/library';
import { usePress, useSim } from './useSim';
import type { Dict } from '../i18n';

const JC = ['#e5484d', '#3b82f6', '#f5a524', '#22c55e', '#a855f7', '#06b6d4'];
const nearRow = (y: number) => { const r = ROWS.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a); return Math.abs(r[1] - y) <= 150 ? r[1] : Math.round(y / 100) * 100; };

function Body({ p, glow }: { p: Part; glow: number }) {
  const s = { stroke: 'var(--text)', strokeWidth: 8, strokeLinecap: 'round' } as const;
  const legs = <path d="M-200 0H200" stroke="#9aa4b2" strokeWidth={10} strokeLinecap="round" />;
  switch (p.type) {
    case 'resistor': return <g>{legs}<rect x={-110} y={-36} width={220} height={72} rx={30} fill="#d9b77e" {...s} />{[-60, -20, 20].map((x, i) => <rect key={x} x={x} y={-36} width={14} height={72} fill={['#7c3f00', '#111', '#e5484d'][i]} />)}</g>;
    case 'capacitor': return <g>{legs}<rect x={-50} y={-70} width={100} height={140} rx={20} fill="#3b82f6" {...s} /></g>;
    case 'led': { const col = String(p.props.color ?? 'red').toLowerCase(); return <g>{legs}<circle r={70} fill={col} {...s} opacity={0.35 + 0.65 * glow} /><circle r={110} fill={col} stroke="none" opacity={glow * 0.4} /></g>; }
    case 'diode': return <g>{legs}<rect x={-100} y={-34} width={200} height={68} rx={14} fill="#222" {...s} /><rect x={60} y={-34} width={18} height={68} fill="#ddd" /></g>;
    case 'battery': return <g>{legs}<rect x={-140} y={-55} width={280} height={110} rx={14} fill="var(--surface)" {...s} /><text x={0} y={16} textAnchor="middle" fontSize={50} fill="var(--spark)" stroke="none">{p.props.voltage}</text><text x={-170} y={-18} fontSize={50} fill="#e5484d" stroke="none" textAnchor="middle">+</text></g>;
    case 'dip8': return <g><path d="M-100-100V100M0-100V100M100-100V100M200-100V100" stroke="#9aa4b2" strokeWidth={18} /><rect x={-140} y={-72} width={380} height={144} rx={12} fill="#222" {...s} /><path d="M-140-28A28 28 0 0 1-140 28" fill="none" {...s} /><circle cx={-100} cy={38} r={11} fill="#ddd" /></g>;
    case 'button': return <g><path d="M0-100V100M200-100V100" stroke="#9aa4b2" strokeWidth={18} /><rect x={-20} y={-80} width={240} height={160} rx={18} fill="#333" {...s} /><circle cx={100} r={55} fill={glow ? '#e8590c' : '#9aa4b2'} {...s} /></g>;
    case 'npn': return <g><rect x={-140} y={-70} width={280} height={140} rx={60} fill="#222" {...s} /><path d="M-120 62H120" stroke="#ddd" strokeWidth={14} /></g>;
    case 'motor': return <g>{legs}<circle r={80} fill="#9aa4b2" {...s} /><text y={22} textAnchor="middle" fontSize={64} fill="#111" stroke="none">M</text></g>;
    case 'relay': return <g><rect x={-240} y={-80} width={480} height={160} rx={14} fill={glow ? '#1d4ed8' : '#2563eb'} {...s} />{['A1', 'A2', 'COM', 'NO', 'NC'].map((k, i) => <text key={k} x={(i - 2) * 100} y={62} textAnchor="middle" fontSize={36} fill="#fff" stroke="none">{k}</text>)}</g>;
    case 'connector4': return <g><rect x={-150} y={-50} width={400} height={100} rx={10} fill="#222" {...s} /><text x={-100} y={85} textAnchor="middle" fontSize={40} fill="var(--text)" stroke="none">1</text></g>;
    default: return <circle r={45} fill="var(--accent)" {...s} />;
  }
}

export default function Breadboard({ t, circuit, setCircuit }: { t: Dict; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const [sel, setSel] = useState<{ k: 'part' | 'wire'; id: number } | null>(null); const [pend, setPend] = useState<string | null>(null);
  const [on, setOn] = useState(false); const [msgs, setMsgs] = useState<string[] | null>(null); const undo = useRef<Circuit[]>([]);
  const svg = useRef<SVGSVGElement>(null); const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const commit = (c: Circuit) => { undo.current = [...undo.current.slice(-49), circuit]; setCircuit(c); setMsgs(null); };
  const toLocal = (e: React.PointerEvent) => { const s = svg.current!; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const wired = useMemo(() => deriveFromBoard(circuit), [circuit]);
  const [pressed, press] = usePress();
  const res = useSim(on, wired, pressed)?.r ?? null;
  const unplaced = circuit.parts.filter(p => onBreadboard(p) && !p.views.breadboard).length;

  const add = (type: string) => {
    const d = LIB[type]; const count = circuit.parts.filter(p => p.type === type).length + 1; const n = circuit.parts.length;
    const part: Part = { id: circuit.nextId, type, label: d.prefix + count, props: d.prop ? { [d.prop]: d.def } : {}, views: { schematic: { at: [(n % 4) * 500, 1000 + Math.floor(n / 4) * 400], rot: 0 } } };
    const r = autoPlace({ ...circuit, nextId: circuit.nextId + 1, parts: [...circuit.parts, part] }); commit(r.circuit); setSel({ k: 'part', id: part.id }); if (r.warnings.length) setMsgs(r.warnings);
  };
  const patch = (id: number, f: (p: Part) => Part) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? f(p) : p) });
  const del = () => { if (!sel) return; commit(sel.k === 'part' ? { ...circuit, parts: circuit.parts.filter(p => p.id !== sel.id), wires: circuit.wires.filter(w => w.from?.part !== sel.id && w.to?.part !== sel.id) } : { ...circuit, wires: circuit.wires.filter(w => w.id !== sel.id) }); setSel(null); };
  const clickHole = (h: string) => {
    if (!pend) return setPend(h); if (pend === h) return setPend(null);
    const w: Wire = { id: circuit.nextId, view: 'breadboard', points: [holeXY(pend), holeXY(h)] }; commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); setPend(null);
  };
  const down = (e: React.PointerEvent, p: Part) => { e.stopPropagation(); if (on && p.type === 'button') return press(p.id); setSel({ k: 'part', id: p.id }); const [x, y] = toLocal(e); const at = p.views.breadboard!.at; undo.current = [...undo.current.slice(-49), circuit]; drag.current = { id: p.id, dx: x - at[0], dy: y - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [x, y] = toLocal(e); setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, at: [Math.round((x - d.dx) / 100) * 100, p.type === 'dip8' || p.type === 'button' ? GAP_Y : nearRow(y - d.dy)] as [number, number] } } } : p) }); };
  const holes = useMemo(() => { const l: string[] = []; for (const [r] of ROWS) for (let c = 0; c < COLS; c++) l.push(`${c}:${r}`); return l; }, []);
  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined; const sd = selPart && LIB[selPart.type];
  const check = () => { const m = compare(circuit); setMsgs(m.length ? m : [t.bb_ok]); };

  return <>
    <div className="row">{Object.values(LIB).map(d => <button key={d.type} onClick={() => add(d.type)} title={d.name}>+ {d.name}</button>)}</div>
    <div className="row">
      <button className={on ? 'p' : ''} aria-pressed={on} onClick={() => setOn(!on)}>{on ? '■' : '▶'} {t.ed_run}</button>
      <button disabled={!undo.current.length} onClick={() => { const c = undo.current.pop(); if (c) setCircuit(c); setMsgs(null); }}>↶ {t.ed_undo}</button>
      <button onClick={() => { const r = autoPlace(circuit); commit(r.circuit); if (r.warnings.length) setMsgs(r.warnings); }} disabled={!unplaced}>{t.bb_place}{unplaced ? ` (${unplaced})` : ''}</button>
      <button onClick={() => { const r = autoWire(circuit); commit(r.circuit); setMsgs(r.warnings.length ? r.warnings : [t.bb_wired]); }}>{t.bb_wire}</button>
      <button onClick={check}>{t.bb_check}</button>
      {pend && <span className="warn">{t.bb_hint}</span>}
    </div>
    <svg ref={svg} className="canvas" viewBox="-150 -150 3200 1950" onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerDown={() => { setSel(null); setPend(null); }} onContextMenu={e => e.preventDefault()} role="img" aria-label={t.view_breadboard}>
      <rect x={-100} y={-100} width={3100} height={1800} rx={60} fill="var(--surface)" stroke="var(--line)" strokeWidth={8} />
      <rect x={-60} y={240} width={3020} height={520} rx={20} fill="none" stroke="var(--line)" /><rect x={-60} y={840} width={3020} height={520} rx={20} fill="none" stroke="var(--line)" />
      {[['T+', '#e5484d'], ['T-', '#3b82f6'], ['B+', '#e5484d'], ['B-', '#3b82f6']].map(([r, col]) => <g key={r}><line x1={-60} x2={2960} y1={ROWS.find(x => x[0] === r)![1] - 50} y2={ROWS.find(x => x[0] === r)![1] - 50} stroke={col} strokeWidth={5} opacity={0.6} /><text x={-90} y={ROWS.find(x => x[0] === r)![1] + 18} fontSize={50} fill={col} textAnchor="end">{r[1]}</text></g>)}
      {[...'abcdefghij'].map(r => <text key={r} x={-90} y={ROWS.find(x => x[0] === r)![1] + 16} fontSize={44} fill="var(--muted)" textAnchor="end">{r}</text>)}
      {Array.from({ length: COLS }, (_, c) => (c + 1) % 5 === 0 || c === 0 ? <text key={c} x={c * 100} y={215} fontSize={44} fill="var(--muted)" textAnchor="middle">{c + 1}</text> : null)}
      {holes.map(h => { const [x, y] = holeXY(h); return <g key={h} onPointerDown={e => { e.stopPropagation(); clickHole(h); }} style={{ cursor: 'crosshair' }}><circle cx={x} cy={y} r={45} fill="transparent" /><circle cx={x} cy={y} r={pend === h ? 34 : 20} fill={pend === h ? 'var(--primary)' : 'var(--line)'} /></g>; })}
      {circuit.wires.filter(w => w.view === 'breadboard').map(w => { const [a, b] = [w.points[0], w.points[w.points.length - 1]]; const s = sel?.k === 'wire' && sel.id === w.id; const col = JC[w.id % JC.length];
        return <g key={w.id} onPointerDown={e => { e.stopPropagation(); setSel({ k: 'wire', id: w.id }); }}><path d={`M${a} Q${(a[0] + b[0]) / 2},${Math.min(a[1], b[1]) - 90} ${b}`} fill="none" stroke="transparent" strokeWidth={60} />
          <path d={`M${a} Q${(a[0] + b[0]) / 2},${Math.min(a[1], b[1]) - 90} ${b}`} fill="none" stroke={s ? 'var(--primary)' : col} strokeWidth={s ? 22 : 16} strokeLinecap="round" /><circle cx={a[0]} cy={a[1]} r={24} fill={col} /><circle cx={b[0]} cy={b[1]} r={24} fill={col} /></g>; })}
      {circuit.parts.map(p => { const v = p.views.breadboard; if (!v || !LIB[p.type]) return null; const s = sel?.k === 'part' && sel.id === p.id; const cur = Math.abs(res?.sol.iElem[p.label] ?? 0); const d = LIB[p.type]; const multi = d.kind === 'X'; const sw = p.type === 'button';
        return <g key={p.id}>
          <g transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0}${multi ? ' 50 0' : ''})`} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
            <rect x={sw ? -60 : multi ? -180 : -230} y={-90} width={sw ? 320 : 460} height={180} fill="transparent" stroke={s ? 'var(--primary)' : 'none'} strokeWidth={8} strokeDasharray="30 20" rx={30} /><Body p={p} glow={sw ? +pressed.has(p.id) : Math.min(1, cur / 0.015)} /></g>
          {sw ? <text x={v.at[0] + 100} y={v.at[1] + 16} textAnchor="middle" fontSize={42} fontWeight={700} fill="#111" pointerEvents="none">{p.label}</text>
          : multi ? <text x={v.at[0] + 50} y={v.at[1] + (p.type === 'dip8' ? 16 : 14)} textAnchor="middle" fontSize={42} fontWeight={700} fill="#fff" pointerEvents="none">{p.label}{p.type === 'dip8' ? ' ' + (p.props.model ?? '') : ''}</text>
          : <text x={v.at[0]} y={v.at[1] - (v.rot && d.kind !== 'Q' ? 0 : 95)} dx={v.rot && d.kind !== 'Q' ? 90 : 0} textAnchor={v.rot && d.kind !== 'Q' ? 'start' : 'middle'} fontSize={46} fontWeight={700} fill="var(--text)" pointerEvents="none">{p.label}{d.prop && p.type !== 'led' ? ' ' + (p.props[d.prop] ?? '') : ''}</text>}
          {partPins(p).map((q, i) => <g key={i} pointerEvents="none"><circle cx={q.x} cy={q.y} r={30} fill={q.hole ? 'var(--accent)' : 'var(--err)'} stroke="var(--bg)" strokeWidth={6} />
            {res && p.type !== 'ground' && res.pinV[`${p.id}.${q.pin}`] !== undefined && <text x={q.x} y={q.y + 80} textAnchor="middle" fontSize={40} fill="var(--spark)">{fmt(res.pinV[`${p.id}.${q.pin}`], 'V')}</text>}</g>)}
        </g>; })}
    </svg>
    {selPart && sd && <div className="card"><div className="row">
      <div><label>{t.ed_label}</label><input value={selPart.label} onChange={e => patch(selPart.id, p => ({ ...p, label: e.target.value }))} /></div>
      <button disabled={selPart.type === 'ground' || selPart.type === 'button' || selPart.type === 'relay'} onClick={() => patch(selPart.id, p => ({ ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, rot: p.views.breadboard!.rot ? 0 : sd.kind === 'X' || sd.kind === 'Q' ? 180 : 90 } } }))}>⟳ {t.ed_rotate}</button>
      <button onClick={del}>🗑 {t.ed_delete}</button></div>
      {selPart.type === 'npn' && <p style={{ margin: '6px 0 0' }}>{selPart.props.model} : {[...npnOf(selPart).order].map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}
      {selPart.type === 'relay' && <p className="warn" style={{ margin: '6px 0 0' }}>⚠ {t.pcb_mains}</p>}
      {icOf(selPart) && <p style={{ margin: '6px 0 0' }}>{icOf(selPart)!.names.map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}</div>}
    {sel?.k === 'wire' && <div className="card"><button onClick={del}>🗑 {t.ed_delete}</button></div>}
    {msgs && <div className="card" role="status">{msgs.map((m, i) => <p key={i} className={m === t.bb_ok || m === t.bb_wired ? '' : 'warn'} style={{ margin: '2px 0' }}>{m === t.bb_ok || m === t.bb_wired ? '✓ ' : '⚠ '}{m}</p>)}</div>}
    {on && res && <div className="card" role="status">{circuit.parts.some(p => p.type === 'button') && <p style={{ margin: '0 0 6px' }}>{t.sim_press}</p>}{res.warnings.map((w, i) => <p key={i} className="warn">⚠ {w}</p>)}<p style={{ margin: 0 }}>{Object.entries(res.sol.iElem).map(([k, i]) => `${k}: ${fmt(Math.abs(i), 'A')}`).join(' · ')}</p></div>}
    <p style={{ color: 'var(--muted)', margin: '4px 0' }}>{t.bb_note}</p>
  </>;
}
