import { useMemo, useRef, useState } from 'react';
import { BOARDS, boardPins } from '../core/boards';
import type { Circuit, Part, Wire } from '../core/circuit';
import { COILS, ICS, LIB, NPNS, coilOf, fmt, icOf, pinPos, potPos, spot } from '../core/library';
import CodePanel from './CodePanel';
import CatalogPicker from './CatalogPicker';
import { makePart, pinName, register, type CatPart } from '../core/catalog';
import { NextStep, Palette, Project, useKeys, useZoom } from './bench';
import { useBeep, usePress, useSim } from './useSim';
import { buildNetlist, toSpice } from '../sim/netlist';
import { solveTransient } from '../sim/solver';
import type { Dict } from '../i18n';
import { tr } from '../core/errLang';

type Sel = { k: 'part' | 'wire'; id: number } | null;
const snap = (n: number) => Math.round(n / 100) * 100;
const COLORS = ['Red', 'Green', 'Yellow', 'Orange', 'Blue', 'White'];
// bas du dessin d'une carte (mils) : elle s'allonge avec le nombre de broches
const boardBottom = (type: string) => (Math.max(BOARDS[type].left.length, BOARDS[type].right.length) - 6) * 100 + 160;

function Symbol({ p, glow, iec, held, angle }: { p: Part; glow: number; iec: boolean; held: boolean; angle: number }) {
  const s = { fill: 'none', stroke: 'var(--text)', strokeWidth: 14, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (p.type) {
    case 'resistor': return iec ? <g {...s}><path d="M-200 0H-120M120 0H200" /><rect x={-120} y={-45} width={240} height={90} /></g> : <g {...s}><path d="M-200 0H-120L-90-50-30 50 30-50 90 50 120 0H200" /></g>;
    case 'capacitor': return <g {...s}><path d="M-200 0H-30M30 0H200M-30-70V70M30-70V70" /></g>;
    case 'led': case 'diode': return <g {...s}><path d="M-200 0H-60M60 0H200M60-70V70" /><path d="M-60-70V70L60 0Z" fill="var(--surface)" />
      {p.type === 'led' && <><circle r={150} cx={0} cy={0} fill={String(p.props.color ?? 'red').toLowerCase()} stroke="none" opacity={glow * 0.6} /><path d="M-10-100L40-170M30-80L80-150" strokeWidth={9} /></>}</g>;
    case 'battery': return <g {...s}><path d="M0-200V-40M0 40V200M-90-40H90M-50 40H50" /><text x={110} y={-60} fill="var(--text)" stroke="none" fontSize={70}>+</text></g>;
    case 'button': { const y = held ? -22 : -70; return <g {...s}><path d={`M-200 0H-90M90 0H200M-100 ${y}H100M0 ${y}V${y - 70}`} /><circle cx={-70} r={18} /><circle cx={70} r={18} /></g>; }
    case 'npn': return <g {...s}><path d="M-200 0H-40M-40-80V80M-40-35L100-120V-200M-40 35L100 120V200" /><path d="M93 116L38 111L67 64Z" fill="var(--text)" stroke="none" />{['B', 'C', 'E'].map((k, i) => <text key={k} x={[-110, 140, 140][i]} y={[-30, -110, 150][i]} fontSize={48} fill="var(--muted)" stroke="none">{k}</text>)}</g>;
    case 'motor': return <g {...s}><path d="M-200 0H-90M90 0H200" /><circle r={90} fill={glow > 0.2 ? 'var(--spark)' : 'var(--surface)'} /><text y={28} textAnchor="middle" fontSize={80} fill="var(--text)" stroke="none">M</text></g>;
    case 'relay': return <g {...s}><path d="M-200-100H-100V-50M-200 100H-100V50M200-100H80V-55M200 0H80M200 100H30" /><rect x={-140} y={-50} width={80} height={100} fill="var(--surface)" /><path d={glow > 0.2 ? 'M30 100L80 0' : 'M30 100L80-55'} /><path d="M-60 0H30" strokeDasharray="14 22" strokeWidth={8} />
      {[['A1', -150, -62], ['A2', -150, 140], ['NC', 140, -62], ['NO', 140, 40], ['COM', 140, 140]].map(([k, x, y]) => <text key={k} x={x as number} y={y as number} textAnchor="middle" fontSize={40} fill="var(--muted)" stroke="none">{k}</text>)}</g>;
    case 'potentiometer': return <g {...s}>{iec ? <><path d="M-200 0H-120M120 0H200" /><rect x={-120} y={-45} width={240} height={90} /></> : <path d="M-200 0H-120L-90-50-30 50 30-50 90 50 120 0H200" />}<path d="M0-200V-60M-30-105L0-60L30-105" /></g>;
    case 'buzzer': return <g {...s}><path d="M-200 0H-90M90 0H200" /><circle r={90} fill={glow > 0.2 ? 'var(--spark)' : 'var(--surface)'} /><circle r={25} /><text x={-130} y={-30} textAnchor="middle" fontSize={64} fill="var(--text)" stroke="none">+</text>
      {glow > 0.2 && <path d="M-60-120Q0-165 60-120M-90-160Q0-225 90-160" strokeWidth={9} />}</g>;
    case 'servo': return <g {...s}><path d="M-200-100H-110M-200 0H-110M-200 100H-110" /><rect x={-110} y={-130} width={290} height={260} rx={24} fill="var(--surface)" />
      {Object.entries(LIB.servo.pins).map(([k, [, y]]) => <text key={k} x={-96} y={y + 14} fontSize={40} fill="var(--muted)" stroke="none">{k}</text>)}
      <circle cx={80} cy={0} r={60} /><path d="M80 0H-20" transform={`rotate(${angle} 80 0)`} strokeWidth={30} stroke="var(--accent)" /></g>;
    case 'ground': return <g {...s}><path d="M0 0V40M-80 40H80M-50 90H50M-20 140H20" /></g>;
    case 'connector4': case 'dip8': { const d = LIB[p.type]; return <g {...s}><rect x={-120} y={-170} width={p.type === 'dip8' ? 240 : 150} height={440} fill="var(--surface)" />
      {Object.entries(d.pins).map(([k, [x, y]]) => { const name = icOf(p)?.names[+k - 1]; return <g key={k}><path d={`M${x} ${y}H${x < 0 ? -120 : 120}`} /><text x={x < 0 ? (name ? -108 : -90) : (name ? 108 : 90)} y={y + (name ? 15 : 20)} fontSize={name ? 42 : 56} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{name ?? k}</text>
        {name && <text x={x < 0 ? -160 : 160} y={y - 14} fontSize={36} textAnchor="middle" fill="var(--muted)" stroke="none">{k}</text>}</g>; })}</g>; }
    case 'esp32': case 'uno': case 'pico': case 'stm32': case 'pic': { const b = BOARDS[p.type]; return <g {...s}><rect x={-240} y={-580} width={480} height={boardBottom(p.type) + 580} rx={30} fill="var(--surface)" />
      <rect x={-80} y={-600} width={160} height={70} rx={12} fill="var(--line)" /><circle cx={0} cy={-440} r={30} fill={glow > 0.2 ? '#ffd54a' : 'var(--line)'} strokeWidth={6} />
      {glow > 0.2 && <circle cx={0} cy={-440} r={80} fill="#ffd54a" opacity={0.35} stroke="none" />}
      {Object.entries(boardPins(b)).map(([k, [x, y]]) => <g key={k}><path d={`M${x} ${y}H${x < 0 ? -240 : 240}`} /><text x={x < 0 ? -222 : 222} y={y + 16} fontSize={46} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{k.replace(/^GND2$/, 'GND')}</text></g>)}
      <text transform="rotate(-90)" y={18} textAnchor="middle" fontSize={60} fontWeight={700} fill="var(--accent)" stroke="none">{b.name}</text></g>; }
    default: { const d = LIB[p.type]; if (d?.kind !== 'P') return <rect x={-150} y={-80} width={300} height={160} rx={20} {...s} />;
      const n = Object.keys(d.pins).length, h = Math.ceil(n / 2);
      return <g {...s}><rect x={-150} y={-170} width={300} height={100 * (h - 1) + 240} fill="var(--surface)" />
        {Object.entries(d.pins).map(([k, [x, y]]) => <g key={k}><path d={`M${x} ${y}H${x < 0 ? -150 : 150}`} /><text x={x < 0 ? -140 : 140} y={y + 13} fontSize={36} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{pinName(p, k) ?? k}</text>
          <text x={x < 0 ? -176 : 176} y={y - 12} fontSize={30} textAnchor="middle" fill="var(--muted)" stroke="none">{k}</text></g>)}
        <text transform={`translate(12 ${50 * (h - 1) - 50}) rotate(-90)`} textAnchor="middle" fontSize={40} fontWeight={700} fill="var(--accent)" stroke="none">{p.props.pn}</text></g>; }
  }
}

export default function Editor({ t, circuit, setCircuit, iec }: { t: Dict; circuit: Circuit; setCircuit: (c: Circuit) => void; iec: boolean }) {
  const [sel, setSel] = useState<Sel>(null); const [pending, setPending] = useState<{ part: number; pin: string } | null>(null);
  const [on, setOn] = useState(false); const undo = useRef<Circuit[]>([]); const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null); const frozen = useRef<string | null>(null);
  const hasBoard = circuit.parts.some(p => BOARDS[p.type]); const [showCode, setShowCode] = useState(true); const coding = hasBoard && showCode;
  const [probe, setProbe] = useState(''); const [ms, setMs] = useState('5'); const [plot, setPlot] = useState<{ t: number[]; v: number[] } | null>(null); const [err, setErr] = useState('');

  const commit = (c: Circuit) => { undo.current = [...undo.current.slice(-49), circuit]; setCircuit(c); };
  const pos = (p: Part, pin: string) => pinPos(p, pin);
  const wirePts = (w: Wire): [number, number][] => {
    const a = w.from && circuit.parts.find(p => p.id === w.from!.part), b = w.to && circuit.parts.find(p => p.id === w.to!.part);
    const A = a && pos(a, w.from!.pin), B = b && pos(b, w.to!.pin); if (!A || !B) return w.points;
    // coudes enregistrés (exemples, imports) tant que leurs extrémités touchent toujours les broches
    const [s, e] = [w.points[0], w.points[w.points.length - 1]]; if (w.points.length > 2 && s[0] === A[0] && s[1] === A[1] && e[0] === B[0] && e[1] === B[1]) return w.points;
    // broches d'un circuit ou d'un connecteur : sortir sur le côté pour ne pas dessiner le fil par-dessus les broches voisines
    const side = LIB[a.type]?.kind === 'X' || a.type === 'servo' ? Math.sign(A[0] - a.views.schematic!.at[0]) : 0;
    if (side && A[0] === B[0]) { const x = A[0] + side * 100; return [A, [x, A[1]], [x, B[1]], B]; }
    return A[1] === B[1] || A[0] === B[0] ? [A, B] : [A, [B[0], A[1]], B];
  };
  const vb = useMemo(() => {
    const xs: number[] = [0, 1500], ys: number[] = [0, 800];
    circuit.parts.forEach(p => { const v = p.views.schematic; if (v) { const [rx, up, down] = BOARDS[p.type] ? [400, 650, boardBottom(p.type)] : [300, 300, 300]; xs.push(v.at[0] - rx, v.at[0] + rx); ys.push(v.at[1] - up, v.at[1] + down); } });
    const x = Math.min(...xs) - 200, y = Math.min(...ys) - 200; return `${x} ${y} ${Math.max(...xs) - x + 200} ${Math.max(...ys) - y + 200}`;
  }, [circuit.parts.length, drag.current === null && circuit]);
  const zm = useZoom(frozen.current ?? vb, svg);

  const [pressed, press] = usePress();
  const res = useSim(on, circuit, pressed);
  useBeep(Object.values(res?.buzz ?? {})[0] ?? 0);
  const turn = (id: number, pos: string) => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? { ...p, props: { ...p.props, pos } } : p) }); // sans entrée dans « annuler » : le curseur bouge en continu
  const knob = (p: Part) => <label key={p.id} className="row">{p.label} <input type="range" min={0} max={100} value={potPos(p)} aria-label={p.label} onChange={e => turn(p.id, e.target.value)} style={{ flex: 1 }} /> {potPos(p)} %</label>;
  const toLocal = (e: React.PointerEvent) => { const s = svg.current!; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };

  const add = (type: string) => {
    const d = LIB[type]; const count = circuit.parts.filter(p => p.type === type).length + 1;
    const label = d.prefix + count; const at = spot(circuit, type);
    const part: Part = { id: circuit.nextId, type, label, props: d.prop ? { [d.prop]: d.def } : {}, views: { schematic: { at, rot: 0 } } };
    commit({ ...circuit, nextId: circuit.nextId + 1, parts: [...circuit.parts, part] }); setSel({ k: 'part', id: part.id }); if (d.kind === 'M') setShowCode(true);
  };
  const addCat = (cp: CatPart) => {
    const at = spot(circuit, register(cp.id, cp.n, cp.t)); const c = makePart(circuit, cp, at); const part = c.parts.at(-1)!;
    commit(c); setSel({ k: 'part', id: part.id });
  };
  const patchPart = (id: number, f: (p: Part) => Part) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? f(p) : p) });
  const del = () => { if (!sel) return; commit(sel.k === 'part' ? { ...circuit, parts: circuit.parts.filter(p => p.id !== sel.id), wires: circuit.wires.filter(w => w.from?.part !== sel.id && w.to?.part !== sel.id) } : { ...circuit, wires: circuit.wires.filter(w => w.id !== sel.id) }); setSel(null); };
  const clickPin = (part: number, pin: string) => {
    if (!pending) return setPending({ part, pin });
    if (pending.part === part && pending.pin === pin) return setPending(null);
    const A = circuit.parts.find(p => p.id === pending.part)!, B = circuit.parts.find(p => p.id === part)!;
    const w: Wire = { id: circuit.nextId, view: 'schematic', points: [pos(A, pending.pin)!, pos(B, pin)!], from: pending, to: { part, pin } };
    commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); setPending(null);
  };
  const down = (e: React.PointerEvent, p: Part) => {
    e.stopPropagation(); if (on && p.type === 'button') return press(p.id); // en simulation, on appuie au lieu de déplacer
    setSel({ k: 'part', id: p.id }); const [x, y] = toLocal(e); const at = p.views.schematic!.at;
    undo.current = [...undo.current.slice(-49), circuit]; frozen.current = vb; drag.current = { id: p.id, dx: x - at[0], dy: y - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [x, y] = toLocal(e); setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, schematic: { ...p.views.schematic!, at: [snap(x - d.dx), snap(y - d.dy)] } } } : p) }); };
  const up = () => { drag.current = null; frozen.current = null; zm.end(); };
  const back = () => { const c = undo.current.pop(); if (c) setCircuit(c); };
  const rotate = () => { if (sel?.k === 'part') patchPart(sel.id, p => ({ ...p, views: { ...p.views, schematic: { ...p.views.schematic!, rot: ((p.views.schematic!.rot ?? 0) + 90) % 360 } } })); };
  useKeys({ del, undo: back, rotate });

  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined; const sd = selPart && LIB[selPart.type];
  const pins = useMemo(() => circuit.parts.flatMap(p => Object.keys(LIB[p.type]?.pins ?? {}).map(k => `${p.id}.${k}`)), [circuit.parts]);
  const exportKicad = async () => { const { exportKicadSch } = await import('../export/kicad'); const r = exportKicadSch(circuit); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.text], { type: 'text/plain' })); a.download = (circuit.title || 'circuit') + '.kicad_sch'; a.click(); URL.revokeObjectURL(a.href); };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toSpice(circuit)], { type: 'text/plain' })); a.download = (circuit.title || 'circuit') + '.cir'; a.click(); URL.revokeObjectURL(a.href); };
  const runTr = () => { try { const nl = buildNetlist(circuit); const n = nl.pinNode.get(probe || pins[0]); if (n === undefined) throw new Error('sonde'); const r = solveTransient(nl, parseFloat(ms) / 1000); setPlot({ t: r.t, v: r.v.map(x => x[n]) }); setErr(''); } catch (e) { setErr((e as Error).message); } };
  const r = res?.r ?? null;

  return <div className={coding ? 'bench coding' : 'bench'}>
    <div className="tools">
      <button className={on ? 'p' : 'run'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? '■' : '▶'} {t.ed_run}</button>
      <button disabled={!undo.current.length} onClick={back}>↶ {t.ed_undo}</button>
      {pending && <span className="warn">{t.ed_wire_hint}</span>}
      {hasBoard && <button aria-pressed={showCode} onClick={() => setShowCode(!showCode)}>{showCode ? '＋ ' + t.parts : '</> ' + t.code}</button>}
      <span className="gap" />
      <button onClick={download}>{t.ed_spice}</button>
      <button onClick={exportKicad}>{t.ed_kicad}</button>
    </div>
    <aside className="left">{coding ? <CodePanel t={t} circuit={circuit} setCircuit={setCircuit} apply={commit} serial={on ? res?.serial : undefined} error={res?.e} selected={sel?.k === 'part' ? sel.id : undefined} /> : <><Palette t={t} add={add} /><CatalogPicker t={t} add={addCat} /></>}</aside>
    <div className="work">
    <svg ref={svg} className="canvas" viewBox={zm.viewBox} onPointerMove={e => { move(e); if (!drag.current) zm.pan(e); }} onPointerUp={up} onPointerDown={e => { setSel(null); setPending(null); zm.start(e); }} onContextMenu={e => e.preventDefault()} role="img" aria-label={circuit.title}>
      <defs><pattern id="g" width={100} height={100} patternUnits="userSpaceOnUse"><circle cx={0} cy={0} r={5} fill="var(--line)" /></pattern></defs>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill="url(#g)" />
      {circuit.wires.filter(w => w.view === 'schematic').map(w => { const pts = wirePts(w).map(p => p.join(',')).join(' '); const s = sel?.k === 'wire' && sel.id === w.id; return <g key={w.id} onPointerDown={e => { e.stopPropagation(); setSel({ k: 'wire', id: w.id }); }}>
        <polyline points={pts} fill="none" stroke="transparent" strokeWidth={90} /><polyline points={pts} fill="none" stroke={s ? 'var(--primary)' : 'var(--accent)'} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={w.gen === 'bb' ? '45 30' : undefined} /></g>; })}
      {circuit.parts.map(p => { const v = p.views.schematic; if (!v) return null; const d = LIB[p.type]; const cur = r?.sol.iElem[p.label] ?? 0; const s = sel?.k === 'part' && sel.id === p.id; const board = d?.kind === 'M'; const tall = d?.kind === 'X'; const angle = res?.servos?.[p.id] ?? 90;
        return <g key={p.id}>
          <g transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0})`} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
            <rect x={board ? -330 : -230} y={board ? -640 : -230} width={board ? 660 : 460} height={board ? boardBottom(p.type) + 680 : tall ? 530 : 460} fill="transparent" stroke={s ? 'var(--primary)' : 'none'} strokeWidth={8} strokeDasharray="30 20" rx={30} />
            <Symbol p={p} glow={p.type === 'relay' && r ? +(Math.abs((r.pinV[`${p.id}.A1`] ?? 0) - (r.pinV[`${p.id}.A2`] ?? 0)) >= 0.75 * coilOf(p).volts) : board ? +!!res?.leds?.has(p.id) : p.type === 'buzzer' ? +!!res?.buzz?.[p.id] : hasBoard && p.type === 'led' ? (cur > 0.00002 ? Math.min(1, 0.25 + cur / 0.004) : 0) : Math.min(1, Math.abs(cur) / 0.015)} iec={iec} held={pressed.has(p.id)} angle={angle} />
          </g>
          <text x={v.at[0] + (p.type === 'battery' || p.type === 'npn' || p.type === 'potentiometer' ? -130 : 0)} y={v.at[1] - (p.type === 'battery' ? 0 : board ? 630 : tall ? 200 : 150)} textAnchor={p.type === 'battery' ? 'end' : 'middle'} fontSize={64} fontWeight={700} fill="var(--text)" pointerEvents="none">{p.label}</text>
          {d?.prop && <text x={v.at[0] + (p.type === 'npn' ? -130 : 0)} y={v.at[1] + (tall ? 350 : 230)} textAnchor="middle" fontSize={52} fill="var(--muted)" pointerEvents="none">{p.props[d.prop]}</text>}
          {on && p.type === 'servo' && <text x={v.at[0]} y={v.at[1] + 250} textAnchor="middle" fontSize={60} fill="var(--spark)" pointerEvents="none">{angle}°</text>}
          {d && Object.keys(d.pins).map(k => { const q = pos(p, k)!; const act = pending?.part === p.id && pending.pin === k; const volt = r?.pinV[`${p.id}.${k}`];
            return <g key={k} onPointerDown={e => { e.stopPropagation(); clickPin(p.id, k); }} style={{ cursor: 'crosshair' }}>
              <circle cx={q[0]} cy={q[1]} r={board ? 50 : 75} fill="transparent" /><circle cx={q[0]} cy={q[1]} r={act ? 45 : board ? 22 : 28} fill={act ? 'var(--primary)' : 'var(--accent)'} />
              {volt !== undefined && p.type !== 'ground' && !board && <text x={q[0]} y={q[1] - 60} textAnchor="middle" fontSize={46} fill="var(--spark)" pointerEvents="none">{fmt(volt, 'V')}</text>}</g>; })}
        </g>; })}
    </svg>
    {zm.bar(t)}</div>
    <aside className="right">
    <NextStep t={t} circuit={circuit} view="schematic" run={a => a === 'sim' ? setOn(true) : add(a)} />
    {selPart && sd && <div className="card"><div className="row">
      <div><label>{t.ed_label}</label><input value={selPart.label} onChange={e => patchPart(selPart.id, p => ({ ...p, label: e.target.value }))} /></div>
      {sd.prop && <div><label>{t.ed_value}</label>{selPart.type === 'led' ? <select value={selPart.props.color} onChange={e => patchPart(selPart.id, p => ({ ...p, props: { ...p.props, color: e.target.value } }))}>{COLORS.map(c => <option key={c}>{c}</option>)}</select>
        : selPart.type === 'relay' ? <select value={selPart.props.coil} onChange={e => patchPart(selPart.id, p => ({ ...p, props: { ...p.props, coil: e.target.value } }))}>{Object.keys(COILS).map(m => <option key={m}>{m}</option>)}</select>
        : selPart.type === 'npn' ? <select value={selPart.props.model} onChange={e => patchPart(selPart.id, p => ({ ...p, props: { ...p.props, model: e.target.value } }))}>{Object.keys(NPNS).map(m => <option key={m}>{m}</option>)}</select>
        : selPart.type === 'dip8' ? <select value={selPart.props.model} onChange={e => patchPart(selPart.id, p => ({ ...p, props: { ...p.props, model: e.target.value } }))}>{[...new Set([sd.def, ...Object.keys(ICS), selPart.props.model ?? sd.def])].map(m => <option key={m}>{m}</option>)}</select>
        : <input value={selPart.props[sd.prop] ?? ''} onChange={e => patchPart(selPart.id, p => ({ ...p, props: { ...p.props, [sd.prop]: e.target.value } }))} />}</div>}
      <button onClick={rotate}>⟳ {t.ed_rotate}</button>
      <button onClick={del}>🗑 {t.ed_delete}</button></div>{sd.kind === 'P' && <p>{t.cat_part_note} {selPart.props.title}</p>}{selPart.type === 'potentiometer' && !on && knob(selPart)}</div>}
    {sel?.k === 'wire' && <div className="card"><button onClick={del}>🗑 {t.ed_delete}</button></div>}
    {on && <div className="card" role="status">
      {circuit.parts.some(p => p.type === 'button') && <p style={{ margin: '0 0 6px' }}>{t.sim_press}</p>}
      {res?.e && <p className="err">{tr(res.e)}</p>}
      {circuit.parts.filter(p => p.type === 'potentiometer').map(knob)}
      {r && <>{r.warnings.map((w, i) => <p key={i} className="warn">⚠ {tr(w)}</p>)}
        <p style={{ margin: 0 }}>{Object.entries(r.sol.iElem).filter(([k, i]) => !k.includes('.') || Math.abs(i) > 1e-6).map(([k, i]) => `${k}: ${fmt(Math.abs(i), 'A')}`).join(' · ')}</p></>}
      {circuit.parts.some(p => p.type === 'capacitor') && <div className="row" style={{ marginTop: 8 }}>
        <select aria-label={t.tr_probe} value={probe} onChange={e => setProbe(e.target.value)} style={{ width: 'auto' }}>{pins.map(k => { const [id, pin] = k.split('.'); return <option key={k} value={k}>{circuit.parts.find(p => p.id === +id)?.label}.{pin}</option>; })}</select>
        <input aria-label={t.tr_time} style={{ width: 90 }} value={ms} onChange={e => setMs(e.target.value)} /> ms <button onClick={runTr}>{t.tr_run}</button>{err && <span className="err">{err}</span>}</div>}
      {plot && <svg viewBox="0 0 400 140" style={{ width: '100%', maxHeight: 220 }} role="img" aria-label={t.tr_probe}>{(() => { const mx = Math.max(...plot.v, 1e-9), mn = Math.min(...plot.v, 0); const X = (i: number) => 30 + i / (plot.v.length - 1) * 360, Y = (v: number) => 120 - (v - mn) / (mx - mn || 1) * 100;
        return <><path d={`M30 10V120H390`} stroke="var(--muted)" fill="none" /><polyline fill="none" stroke="var(--accent)" strokeWidth={2} points={plot.v.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
          <text x={2} y={14} fontSize={9} fill="var(--muted)">{fmt(mx, 'V')}</text><text x={2} y={122} fontSize={9} fill="var(--muted)">{fmt(mn, 'V')}</text><text x={390} y={136} fontSize={9} textAnchor="end" fill="var(--muted)">{fmt(plot.t[plot.t.length - 1], 's')}</text></>; })()}</svg>}
    </div>}
    {!sel && <Project t={t} circuit={circuit} setCircuit={setCircuit} />}
    </aside>
  </div>;
}
