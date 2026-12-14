import { useMemo, useRef, useState } from 'react';
import type { Circuit, Part, Wire } from '../core/circuit';
import { COLS, GAP_Y, ROWS, autoPlace, autoWire, compare, deriveFromBoard, holeVoltage, holeXY, partPins, onBreadboard, pinAtHole, strip } from '../core/breadboard';
import { LIB, fmt, icOf, npnOf, parseValue } from '../core/library';
import { buildNetlist } from '../sim/netlist';
import { solveTransient } from '../sim/solver';
import PartArt from './PartArt';
import { NextStep, Palette, Project, useKeys, useZoom } from './bench';
import { usePress, useSim } from './useSim';
import type { Dict, Lang } from '../i18n';
import ColorPicker from './ColorPicker';
import { BENCH_BOX, Cable, Dmm, JACK, Psu, Scope } from './Instruments';
import { xt } from './xt';
import { tr } from '../core/errLang';

// Fils de liaison : rouge pour le +, noir pour la masse, les autres reçoivent à tour de rôle une couleur de câble réelle (ordre gauche → droite).
const JC = ['#f08a24', '#f2c200', '#2fa84f', '#2f7de1', '#8e44ad', '#e9ecef', '#8b5a2b', '#17b6c9', '#e65fa0'];
const RED = '#d62839', BLK = '#23262d';
// Couloirs sans trou entre les rangées : les fils y courent à l'horizontale, décalés pour ne pas se superposer.
const LANES = [-120, 200, 800, 1400, 1720];
const lane = (ya: number, yb: number) => { const m = (ya + yb) / 2; return LANES.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); };
function jumperPath(a: [number, number], b: [number, number], y: number): string {
  if (Math.abs(a[0] - b[0]) < 30) return `M${a}L${b}`;
  const sa = Math.sign(y - a[1]) || 1, sb = Math.sign(y - b[1]) || 1, sx = Math.sign(b[0] - a[0]);
  const r = Math.max(0, Math.min(70, Math.abs(b[0] - a[0]) / 2, Math.abs(y - a[1]), Math.abs(y - b[1])));
  return `M${a}V${y - sa * r}Q${a[0]},${y} ${a[0] + sx * r},${y}H${b[0] - sx * r}Q${b[0]},${y} ${b[0]},${y - sb * r}V${b[1]}`;
}
interface Bench { psu?: boolean; dmm?: boolean; scope?: boolean; red?: string; black?: string; ch1?: string; ch2?: string; tdiv?: number }
const TDIVS = [0.0001, 0.0005, 0.001, 0.005, 0.01, 0.05, 0.1, 0.5];
const WIRE_COLORS = ['#d62839', '#23262d', ...JC];
const nearRow = (y: number) => { const r = ROWS.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a); return Math.abs(r[1] - y) <= 150 ? r[1] : Math.round(y / 100) * 100; };

const HOLE = <g id="bbhole"><rect x={-17} y={-17} width={34} height={34} rx={7} fill="#34363c" /><rect x={-12} y={-12} width={24} height={24} rx={5} fill="#0e0f12" /><rect x={-12} y={6} width={24} height={6} rx={3} fill="#9ba1ab" opacity={0.55} /></g>;
const RAILS: [string, string, number][] = [['T+', '#d62839', -62], ['T-', '#2f7de1', 162], ['B+', '#d62839', 1438], ['B-', '#2f7de1', 1662]];
const ink = '#7a7768';
// Corps de la plaque : tout ce qui ne bouge pas (plastique, rails, rainure centrale, repères imprimés).
const BoardBody = () => <g pointerEvents="none">
  <defs><linearGradient id="bbbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1eee3" /><stop offset="1" stopColor="#ddd9c9" /></linearGradient>
    <linearGradient id="bbgroove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f8b7c" /><stop offset="0.5" stopColor="#c5c1b1" /><stop offset="1" stopColor="#a39f90" /></linearGradient>{HOLE}</defs>
  <rect x={-196} y={-156} width={3300} height={1940} rx={70} fill="#000" opacity={0.25} transform="translate(16 26)" />
  <rect x={-200} y={-170} width={3300} height={1940} rx={70} fill="url(#bbbody)" stroke="#b9b5a5" strokeWidth={10} />
  <rect x={-170} y={-140} width={3240} height={1880} rx={50} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />
  {[[-110, 230, 520], [-110, 850, 520]].map(([x, y, h]) => <rect key={y} x={x} y={y} width={3120} height={h} rx={24} fill="#e6e2d3" stroke="#c7c2b1" strokeWidth={6} />)}
  {[-100, 1420].map(y => <rect key={y} x={-110} y={y} width={3120} height={y < 0 ? 280 : 280} rx={24} fill="#e6e2d3" stroke="#c7c2b1" strokeWidth={6} />)}
  <rect x={-110} y={748} width={3120} height={104} rx={10} fill="url(#bbgroove)" /><rect x={-110} y={760} width={3120} height={80} fill="#000" opacity={0.18} /><rect x={-110} y={796} width={3120} height={6} fill="#fff" opacity={0.35} />
  {RAILS.map(([r, c, y]) => <g key={r}><line x1={-60} x2={2960} y1={y} y2={y} stroke={c} strokeWidth={9} strokeLinecap="round" opacity={0.85} /><text x={-150} y={ROWS.find(q => q[0] === r)![1] + 16} fontSize={48} fontWeight={700} fill={c} textAnchor="middle">{r[1] === '+' ? '+' : '−'}</text></g>)}
  {[...'abcdefghij'].map(r => <g key={r}><text x={-150} y={ROWS.find(x => x[0] === r)![1] + 15} fontSize={42} fill={ink} textAnchor="middle" fontWeight={600}>{r}</text><text x={3050} y={ROWS.find(x => x[0] === r)![1] + 15} fontSize={42} fill={ink} textAnchor="middle" fontWeight={600}>{r}</text></g>)}
  {Array.from({ length: COLS }, (_, c) => c === 0 || (c + 1) % 5 === 0 ? <g key={c}><text x={c * 100} y={218} fontSize={38} fill={ink} textAnchor="middle">{c + 1}</text><text x={c * 100} y={1412} fontSize={38} fill={ink} textAnchor="middle">{c + 1}</text></g> : null)}
  {[4, 9, 14, 19, 24].map(c => <g key={c} stroke="#bfbaa8" strokeWidth={5} opacity={0.9}><path d={`M${c * 100 + 50} -40V140M${c * 100 + 50} 1460V1640`} /></g>)}
  <text x={1450} y={820} textAnchor="middle" fontSize={34} fill="#5d594b" letterSpacing={14} opacity={0.75}>ÉLECTRON MOUVEMENT · 830</text>
</g>;

export default function Breadboard({ t, lang, circuit, setCircuit }: { t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const x = xt(lang);
  const [sel, setSel] = useState<{ k: 'part' | 'wire'; id: number } | null>(null); const [pend, setPend] = useState<string | null>(null);
  const [probing, setProbing] = useState<'red' | 'black' | 'ch1' | 'ch2' | null>(null);
  const [on, setOn] = useState(false); const [msgs, setMsgs] = useState<string[] | null>(null); const undo = useRef<Circuit[]>([]);
  const svg = useRef<SVGSVGElement>(null); const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const B: Bench = (circuit.bench as Bench | undefined) ?? {}; const setB = (q: Partial<Bench>) => setCircuit({ ...circuit, bench: { ...B, ...q } });
  const anyInst = !!(B.psu || B.dmm || B.scope);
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
    if (probing) { setB({ [probing]: h }); setProbing(null); return; }
    if (!pend) return setPend(h); if (pend === h) return setPend(null);
    const w: Wire = { id: circuit.nextId, view: 'breadboard', points: [holeXY(pend), holeXY(h)] }; commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); setPend(null);
  };
  const down = (e: React.PointerEvent, p: Part) => { e.stopPropagation(); if (on && p.type === 'button') return press(p.id); setSel({ k: 'part', id: p.id }); const [px, py] = toLocal(e); const at = p.views.breadboard!.at; undo.current = [...undo.current.slice(-49), circuit]; drag.current = { id: p.id, dx: px - at[0], dy: py - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [px, py] = toLocal(e); setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, at: [Math.round((px - d.dx) / 100) * 100, p.type === 'dip8' || p.type === 'button' ? GAP_Y : nearRow(py - d.dy)] as [number, number] } } } : p) }); };
  const holes = useMemo(() => { const l: string[] = []; for (const [r] of ROWS) for (let c = 0; c < COLS; c++) l.push(`${c}:${r}`); return l; }, []);
  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined; const sd = selPart && LIB[selPart.type];
  const selWire = sel?.k === 'wire' ? circuit.wires.find(w => w.id === sel.id) : undefined;
  const check = () => { const m = compare(circuit); setMsgs(m.length ? m : [t.bb_ok]); };
  const zm = useZoom(anyInst ? '-260 -1260 3460 3110' : '-260 -230 3460 2080', svg);
  const back = () => { const c = undo.current.pop(); if (c) setCircuit(c); setMsgs(null); };
  const canRotate = !!selPart && selPart.type !== 'ground' && selPart.type !== 'button' && selPart.type !== 'relay' && sd?.kind !== 'T';
  const rotate = () => { if (selPart && canRotate) patch(selPart.id, p => ({ ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, rot: p.views.breadboard!.rot ? 0 : sd!.kind === 'X' || sd!.kind === 'Q' ? 180 : 90 } } })); };
  const place = () => { const r = autoPlace(circuit); commit(r.circuit); if (r.warnings.length) setMsgs(r.warnings); };
  const wire = () => { const r = autoWire(circuit); commit(r.circuit); setMsgs(r.warnings.length ? r.warnings : [t.bb_wired]); };
  useKeys({ del, undo: back, rotate });

  // ─ fils : couleur (choisie ou automatique) et couloir de passage ─
  const jumpers = useMemo(() => {
    const list = circuit.wires.filter(w => w.view === 'breadboard').map(w => ({ w, a: w.points[0], b: w.points[w.points.length - 1] }));
    const used = new Map<number, number>(); let k = 0;
    return [...list].sort((p, q) => Math.min(p.a[0], p.b[0]) - Math.min(q.a[0], q.b[0])).map(({ w, a, b }) => {
      const ra = ROWS.find(r => Math.abs(r[1] - a[1]) < 50)?.[0] ?? '', rb = ROWS.find(r => Math.abs(r[1] - b[1]) < 50)?.[0] ?? '';
      const auto = [ra, rb].some(r => r === 'T+' || r === 'B+') ? RED : [ra, rb].some(r => r === 'T-' || r === 'B-') ? BLK : JC[k++ % JC.length];
      const y = lane(a[1], b[1]); const n = used.get(y) ?? 0; used.set(y, n + 1);
      return { w, a, b, col: w.color ?? auto, d: jumperPath(a, b, y + ((n % 5) - 2) * 26) };
    });
  }, [circuit.wires]);

  // ─ instruments ─
  const bat = circuit.parts.find(p => p.type === 'battery');
  const hv = (h?: string) => h && res ? holeVoltage(circuit, h, res.pinV) : undefined;
  const dv = hv(B.red) !== undefined && hv(B.black) !== undefined ? hv(B.red)! - hv(B.black)! : undefined;
  const dmmTxt = dv === undefined ? ['----', 'V'] : Math.abs(dv) < 1 ? [(dv * 1000).toFixed(1), 'mV'] : [dv.toFixed(3), 'V'];
  const tdiv = B.tdiv ?? 0.001;
  const scope = useMemo(() => {
    if (!on || !B.scope || !(B.ch1 || B.ch2)) return { t: [] as number[], c1: null as number[] | null, c2: null as number[] | null, err: '' };
    try {
      const nl = buildNetlist(wired); const r0 = solveTransient(nl, tdiv * 10, 500); const r = { t: r0.t.slice(1), v: r0.v.slice(1) }; // le 1er point est l'état initial, avant le régime établi
      const ch = (h?: string) => { const k = h ? pinAtHole(circuit, h) : null; const n = k ? nl.pinNode.get(k) : undefined; return n === undefined ? null : r.v.map(row => row[n]); };
      return { t: r.t, c1: ch(B.ch1), c2: ch(B.ch2), err: '' };
    } catch (e) { return { t: [], c1: null, c2: null, err: (e as Error).message }; }
  }, [on, B.scope, B.ch1, B.ch2, tdiv, wired]);
  const probeHole = (k: 'red' | 'black' | 'ch1' | 'ch2') => B[k];
  const jackOf = { red: JACK.dmmRed, black: JACK.dmmBlack, ch1: JACK.ch1, ch2: JACK.ch2 } as const; const cableCol = { red: '#e5484d', black: '#1b1d22', ch1: '#ffd54a', ch2: '#4fd8ff' } as const;
  const visibleProbes = (['red', 'black', 'ch1', 'ch2'] as const).filter(k => (k === 'red' || k === 'black' ? B.dmm : B.scope));
  const toggle = (k: 'psu' | 'dmm' | 'scope') => { setB({ [k]: !B[k] }); setProbing(null); };

  return <div className="bench">
    <div className="tools">
      <button className={on ? 'p' : 'run'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? '■' : '▶'} {t.ed_run}</button>
      <button disabled={!undo.current.length} onClick={back}>↶ {t.ed_undo}</button>
      <button onClick={place} disabled={!unplaced}>{t.bb_place}{unplaced ? ` (${unplaced})` : ''}</button>
      <button onClick={wire}>{t.bb_wire}</button>
      <button onClick={check}>{t.bb_check}</button>
      <div className="seg" role="group" aria-label={x.inst_title}><button aria-pressed={!!B.psu} onClick={() => toggle('psu')}>⚡ {x.inst_psu}</button><button aria-pressed={!!B.dmm} onClick={() => toggle('dmm')}>🔌 {x.inst_dmm}</button><button aria-pressed={!!B.scope} onClick={() => toggle('scope')}>📈 {x.inst_scope}</button></div>
      {pend && <span className="warn">{t.bb_hint}</span>}{probing && <span className="warn">{x.probe_hint}</span>}
    </div>
    <aside className="left"><Palette t={t} add={add} /></aside>
    <div className="work">
    <svg ref={svg} className="canvas bbcanvas" viewBox={zm.viewBox} onPointerMove={e => { move(e); if (!drag.current) zm.pan(e); }} onPointerUp={() => { drag.current = null; zm.end(); }} onPointerDown={e => { setSel(null); setPend(null); setProbing(null); zm.start(e); }} onContextMenu={e => e.preventDefault()} role="img" aria-label={t.view_breadboard}>
      <defs><linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--desk-a)" /><stop offset="1" stopColor="var(--desk-b)" /></linearGradient>
        <pattern id="deskgrid" width={200} height={200} patternUnits="userSpaceOnUse"><path d="M200 0H0V200" fill="none" stroke="var(--desk-line)" strokeWidth={3} /></pattern></defs>
      <rect x={-6000} y={-6000} width={12000} height={12000} fill="url(#desk)" /><rect x={-6000} y={-6000} width={12000} height={12000} fill="url(#deskgrid)" />
      {B.psu && <Psu volts={bat ? parseValue(bat.props.voltage, 0).toFixed(2) : '--.--'} amps={Math.abs(res?.sol.iSrc?.[bat?.label ?? ''] ?? res?.sol.iElem[bat?.label ?? ''] ?? 0).toFixed(3)} on={on && !!bat} />}
      {B.dmm && <Dmm reading={dmmTxt[0]} unit={dmmTxt[1]} state={on ? 'DC' : 'OFF'} red={B.red} black={B.black} onJack={k => setProbing(k as 'red' | 'black')} />}
      {B.scope && <Scope t={scope.t} traces={[{ c: '#ffd54a', v: scope.c1 }, { c: '#4fd8ff', v: scope.c2 }]} tdiv={tdiv} ch1={B.ch1} ch2={B.ch2} running={on} onJack={k => setProbing(k as 'ch1' | 'ch2')} />}
      <BoardBody />
      {holes.map(h => { const [hx, hy] = holeXY(h); return <g key={h} onPointerDown={e => { e.stopPropagation(); clickHole(h); }} style={{ cursor: 'crosshair' }}><circle cx={hx} cy={hy} r={46} fill="transparent" /><use href="#bbhole" x={hx} y={hy} />{pend === h && <circle cx={hx} cy={hy} r={34} fill="none" stroke="var(--primary)" strokeWidth={10} />}</g>; })}
      {circuit.parts.map(p => { const v = p.views.breadboard; if (!v || !LIB[p.type]) return null; const s = sel?.k === 'part' && sel.id === p.id; const cur = Math.abs(res?.sol.iElem[p.label] ?? 0); const d = LIB[p.type]; const multi = d.kind === 'X'; const sw = p.type === 'button';
        const lab = { fill: '#23262d', stroke: '#eeebe0', strokeWidth: 9, paintOrder: 'stroke' as const, fontWeight: 700, pointerEvents: 'none' as const };
        return <g key={p.id}>
          <g transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0}${multi ? ' 50 0' : ''})`} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
            <g style={{ filter: 'drop-shadow(8px 12px 6px rgba(0,0,0,.35))' }}><PartArt p={p} glow={sw ? +pressed.has(p.id) : Math.min(1, cur / 0.015)} /></g>
            <rect x={sw ? -60 : multi ? -180 : -230} y={-110} width={sw ? 320 : 460} height={220} fill="transparent" stroke={s ? 'var(--primary)' : 'none'} strokeWidth={8} strokeDasharray="30 20" rx={30} /></g>
          {sw ? <text x={v.at[0] + 100} y={v.at[1] + 130} textAnchor="middle" fontSize={40} {...lab}>{p.label}</text>
          : multi ? <text x={v.at[0] + 50} y={v.at[1] + 14} textAnchor="middle" fontSize={40} fill="#fff" fontWeight={700} pointerEvents="none">{p.label}{p.type === 'dip8' ? ' ' + (p.props.model ?? '') : ''}</text>
          : <text x={v.at[0]} y={v.at[1] - (v.rot && d.kind !== 'Q' ? 0 : 118)} dx={v.rot && d.kind !== 'Q' ? 110 : 0} textAnchor={v.rot && d.kind !== 'Q' ? 'start' : 'middle'} fontSize={44} {...lab}>{p.label}{d.prop && p.type !== 'led' ? ' ' + (p.props[d.prop] ?? '') : ''}</text>}
          {partPins(p).map((q, i) => <g key={i} pointerEvents="none"><circle cx={q.x} cy={q.y} r={q.hole ? 15 : 28} fill={q.hole ? '#aab0ba' : 'var(--err)'} stroke={q.hole ? '#5d6470' : 'var(--bg)'} strokeWidth={q.hole ? 5 : 6} />
            {res && p.type !== 'ground' && res.pinV[`${p.id}.${q.pin}`] !== undefined && <text x={q.x} y={q.y + 84} textAnchor="middle" fontSize={38} fill="#8a5a00" stroke="#eeebe0" strokeWidth={8} paintOrder="stroke" fontWeight={700}>{fmt(res.pinV[`${p.id}.${q.pin}`], 'V')}</text>}</g>)}
        </g>; })}
      {jumpers.map(({ w, a, b, col, d }) => { const s = sel?.k === 'wire' && sel.id === w.id;
        return <g key={w.id} onPointerDown={e => { e.stopPropagation(); setSel({ k: 'wire', id: w.id }); setProbing(null); }} style={{ cursor: 'pointer' }}>
          <path d={d} fill="none" stroke="transparent" strokeWidth={70} />
          <path d={d} fill="none" stroke="#000" opacity={0.3} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" transform="translate(9 13)" />
          <path d={d} fill="none" stroke={s ? 'var(--primary)' : 'rgba(0,0,0,.55)'} strokeWidth={s ? 34 : 26} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={col} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke="#fff" opacity={0.32} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" transform="translate(-3 -4)" />
          {[a, b].map((q, i) => <g key={i}><rect x={q[0] - 17} y={q[1] - 17} width={34} height={34} rx={8} fill="#111" stroke={col} strokeWidth={6} /><circle cx={q[0]} cy={q[1]} r={7} fill="#9ba1ab" /></g>)}</g>; })}
      {visibleProbes.map(k => { const h = probeHole(k); return h ? <Cable key={k} from={jackOf[k]} to={holeXY(h)} color={cableCol[k]} onClear={() => setB({ [k]: undefined })} /> : null; })}
    </svg>
    {zm.bar(t)}</div>
    <aside className="right">
    <NextStep t={t} circuit={circuit} view="breadboard" run={a => a === 'sim' ? setOn(true) : a === 'place' ? place() : wire()} />
    {anyInst && <div className="card inst"><strong>{x.inst_title}</strong>
      {B.psu && <label>{x.inst_psu} · {bat?.label ?? '—'}{bat ? <input aria-label={x.inst_psu} value={bat.props.voltage ?? ''} onChange={e => patch(bat.id, p => ({ ...p, props: { ...p.props, voltage: e.target.value } }))} /> : <span className="hint"> {x.inst_nobat}</span>}</label>}
      {B.dmm && <p style={{ margin: '6px 0 0' }}>{x.inst_dmm} : <b dir="ltr">{dmmTxt[0]} {dmmTxt[1]}</b> {!on && <span className="hint">({x.inst_run})</span>}<br /><span className="hint">{x.probe_red} {B.red ? holeLabel(B.red) : '—'} · {x.probe_black} {B.black ? holeLabel(B.black) : '—'}</span></p>}
      {B.scope && <><label>{x.inst_tdiv}<select value={tdiv} onChange={e => setB({ tdiv: +e.target.value })}>{TDIVS.map(v => <option key={v} value={v}>{fmt(v, 's')}</option>)}</select></label>
        <p className="hint" style={{ margin: '4px 0 0' }}>CH1 {B.ch1 ? holeLabel(B.ch1) : '—'} · CH2 {B.ch2 ? holeLabel(B.ch2) : '—'}{scope.err ? ` · ${scope.err}` : ''}</p></>}
      <p className="hint" style={{ margin: '6px 0 0' }}>{x.inst_note}</p></div>}
    {selPart && sd && <div className="card"><div className="row">
      <div><label>{t.ed_label}</label><input value={selPart.label} onChange={e => patch(selPart.id, p => ({ ...p, label: e.target.value }))} /></div>
      <button disabled={!canRotate} onClick={rotate}>⟳ {t.ed_rotate}</button>
      <button onClick={del}>🗑 {t.ed_delete}</button></div>
      {selPart.type === 'npn' && <p style={{ margin: '6px 0 0' }}>{selPart.props.model} : {[...npnOf(selPart).order].map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}
      {selPart.type === 'relay' && <p className="warn" style={{ margin: '6px 0 0' }}>⚠ {t.pcb_mains}</p>}
      {icOf(selPart) && <p style={{ margin: '6px 0 0' }}>{icOf(selPart)!.names.map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}</div>}
    {selWire && <div className="card"><div className="row" style={{ marginBottom: 6 }}><strong style={{ flex: 1 }}>{x.wire_color}</strong><button onClick={del}>🗑 {t.ed_delete}</button></div>
      <ColorPicker x={x} swatches={WIRE_COLORS} value={jumpers.find(j => j.w.id === selWire.id)?.col ?? '#f08a24'} onChange={c => commit({ ...circuit, wires: circuit.wires.map(w => w.id === selWire.id ? { ...w, color: c } : w) })} />
      {selWire.color && <button style={{ marginTop: 6 }} onClick={() => commit({ ...circuit, wires: circuit.wires.map(w => w.id === selWire.id ? { ...w, color: undefined } : w) })}>↺ {x.col_auto}</button>}</div>}
    {msgs && <div className="card" role="status">{msgs.map((m, i) => <p key={i} className={m === t.bb_ok || m === t.bb_wired ? '' : 'warn'} style={{ margin: '2px 0' }}>{m === t.bb_ok || m === t.bb_wired ? '✓ ' : '⚠ '}{tr(m)}</p>)}</div>}
    {on && res && <div className="card" role="status">{circuit.parts.some(p => p.type === 'button') && <p style={{ margin: '0 0 6px' }}>{t.sim_press}</p>}{res.warnings.map((w, i) => <p key={i} className="warn">⚠ {tr(w)}</p>)}<p style={{ margin: 0 }}>{Object.entries(res.sol.iElem).map(([k, i]) => `${k}: ${fmt(Math.abs(i), 'A')}`).join(' · ')}</p></div>}
    {!sel && <Project t={t} circuit={circuit} setCircuit={setCircuit} />}
    <p className="hint">{t.bb_note}</p>
    </aside>
  </div>;
}
const holeLabel = (h: string) => { const [c, r] = h.split(':'); return `${+c + 1}${r.length === 1 ? r.toUpperCase() : r.replace('-', '−')}`; };
