import { lazy, Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MissionCtx } from './missionContext';
import { nextWire, target } from '../core/guide';
import { flip, isSpdt, makePart, type CatPart } from '../core/catalog';
import CatalogPicker from './CatalogPicker';
import type { Circuit, Part, Wire } from '../core/circuit';
import { loosePins } from '../core/steps';
import { setSupport, holeAt, COLS, SIZES, SUB, GAP_Y, ROWS, autoPlace, autoWire, compare, deriveFromBoard, holeVoltage, holeXY, partPins, onBreadboard, pinAtHole, strip, syncBoard, midX, straddles, isModule, type Size } from '../core/breadboard';
import { BOARDS, isGnd, SUPPLY } from '../core/boards';
import { LIB, fmt, icOf, npnOf, parseValue } from '../core/library';
import { buildNetlist } from '../sim/netlist';
import { capture, column, diodeTest, resistance, withBench, type Gen } from '../sim/capture';
import { dBuAm, hField, si } from '../core/emc';
import { pick } from './bt';
import Analysis, { useEmc, type Bench, type ScopeData , type ScopeCtl } from './Analysis';
import PartArt from './PartArt';
import BoardArt, { boardLook } from './BoardArt';
import { Knob, NextStep, Palette, PartFields, Demo, SensorFields, Project, useKeys, useZoom, useHistory, HistoryButtons, LayoutButtons } from './bench';
import { moduleBox } from './ModuleArt';
import { SENSORS } from '../core/sensors';
import { useBeep, usePress, useSim } from './useSim';
import type { Dict, Lang } from '../i18n';
import ColorPicker from './ColorPicker';
import { TDIVS, VDIVS, acquire, autoset, mathTrace, periodic, view, type Acq } from '../core/scope';
import { capacitance } from '../sim/capture';
import { cycleMinMax, dmmShow, track, type DmmMem } from '../core/measure';
import { Cable, DMM_MODES, Dmm, GenBody, IrBody, JACK, Psu, SaBody, Scope, shape, angle, niceVdiv, PSU, DMM, SCOPE, GEN, SA, IR, BENCH_Y0, type DmmMode } from './Instruments';
import type { Cord, Hot, Panel } from './Lab3D';
import { useHeat } from './Thermal';
import BuildList, { pinTag } from './BuildList';
import { guidePoints, pointHole, type GuidePoint } from '../core/guidepoints';
import { GuideCard, GuideMarks, POINT_COLOR, pointTitle, reducedMotion, type Action, type Lead } from './Guide';
import { counts, detent, limitedVolts } from '../core/measure';
import { boardParts } from '../core/mcu';
import { simulate } from '../sim';
import { SHUNT, withAmmeter } from '../core/flow';
const Lab3D = lazy(() => import('./Lab3D'));
import { powers, solutions } from '../core/thermal';
import { xt } from './xt';
import { tr } from '../core/errLang';

// Fils de liaison : rouge pour le +, noir pour la masse, les autres reçoivent à tour de rôle une couleur de câble réelle (ordre gauche → droite).
const JC = ['#f08a24', '#f2c200', '#2fa84f', '#2f7de1', '#8e44ad', '#e9ecef', '#8b5a2b', '#17b6c9', '#e65fa0'];
const RED = '#d62839', BLK = '#23262d';
// Couloirs sans trou entre les rangées : les fils y courent à l'horizontale, décalés pour ne pas se superposer.
const LANES = [-120, 200, 800, 1400, 1720];
const lane = (ya: number, yb: number) => { const m = (ya + yb) / 2; return LANES.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); };
function jumperPath(a: [number, number], b: [number, number], y: number): string {
  // depuis une carte (à gauche de la plaque) : courbe libre, qui sort de la broche vers l'extérieur de la carte
  if (a[0] < -150 || b[0] < -150) { const out = (p: [number, number], q: [number, number]) => p[0] < -150 ? p[0] + (((-p[0] + 200) % 1000) < 500 ? 250 : -250) : p[0] + Math.sign(q[0] - p[0]) * 100; return `M${a}C${out(a, b)},${a[1]} ${out(b, a)},${b[1]} ${b}`; }
  if (Math.abs(a[0] - b[0]) < 30) return `M${a}L${b}`;
  const sa = Math.sign(y - a[1]) || 1, sb = Math.sign(y - b[1]) || 1, sx = Math.sign(b[0] - a[0]);
  const r = Math.max(0, Math.min(70, Math.abs(b[0] - a[0]) / 2, Math.abs(y - a[1]), Math.abs(y - b[1])));
  return `M${a}V${y - sa * r}Q${a[0]},${y} ${a[0] + sx * r},${y}H${b[0] - sx * r}Q${b[0]},${y} ${b[0]},${y - sb * r}V${b[1]}`;
}
// Fil façonné à la main : courbe souple qui passe par chacun de ses points.
type XY = [number, number];
function smoothPath(p: XY[]): string {
  return p.slice(1).reduce((d, b, i) => { const a = p[i], o = p[i - 1] ?? a, q = p[i + 2] ?? b; return `${d}C${a[0] + (b[0] - o[0]) / 6},${a[1] + (b[1] - o[1]) / 6} ${b[0] - (q[0] - a[0]) / 6},${b[1] - (q[1] - a[1]) / 6} ${b}`; }, `M${p[0]}`);
}
// rang où insérer un nouveau point : entre les deux voisins du tronçon le plus proche
function insertAt(p: XY[], x: number, y: number): number {
  const dist = ([ax, ay]: XY, [bx, by]: XY) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
  let best = 1; for (let i = 2; i < p.length; i++) if (dist(p[i - 1], p[i]) < dist(p[best - 1], p[best])) best = i; return best;
}
const ILIMS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 3];
const FREQS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6];
const WIRE_COLORS = ['#d62839', '#23262d', ...JC];
const nearRow = (y: number) => { const r = ROWS.reduce((a, b) => Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a); return Math.abs(r[1] - y) <= 150 ? r[1] : Math.round(y / 100) * 100; };

const HOLE = <g id="bbhole"><rect x={-17} y={-17} width={34} height={34} rx={7} fill="#34363c" /><rect x={-12} y={-12} width={24} height={24} rx={5} fill="#0e0f12" /><rect x={-12} y={6} width={24} height={6} rx={3} fill="#9ba1ab" opacity={0.55} /></g>;
// Plaque cuivrée : plot isolé collé sur le plan de masse (pas de trou, la patte se pose ou se pince dessus).
const PAD = <g id="cuhole"><rect x={-30} y={-30} width={60} height={60} rx={6} fill="#6b4a22" /><rect x={-25} y={-25} width={50} height={50} rx={4} fill="#e6c27a" stroke="#a37a35" strokeWidth={3} /><circle r={7} fill="#7a5a28" /></g>;
const RAILS: [string, string, number][] = [['T+', '#d62839', -62], ['T-', '#2f7de1', 162], ['B+', '#d62839', 1438], ['B-', '#2f7de1', 1662]];
const ink = '#7a7768';
// Corps de la plaque : tout ce qui ne bouge pas (plastique ou cuivre, rails, rainure centrale, repères imprimés). « cols » : colonnes de trous.
const BoardBody = ({ cols, cu }: { cols: number; cu: boolean }) => { const L = (cols - 1) * 100, W = L + 400, mid = L / 2, pts = cols * 10 + 100 * 2; return <g pointerEvents="none">
  <defs><linearGradient id="bbbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cu ? '#c4813f' : '#f1eee3'} /><stop offset="1" stopColor={cu ? '#a8662c' : '#ddd9c9'} /></linearGradient>
    <linearGradient id="bbgroove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f8b7c" /><stop offset="0.5" stopColor="#c5c1b1" /><stop offset="1" stopColor="#a39f90" /></linearGradient>{HOLE}{PAD}</defs>
  <rect x={-196} y={-156} width={W} height={1940} rx={70} fill="#000" opacity={0.25} transform="translate(16 26)" />
  <rect x={-200} y={-170} width={W} height={1940} rx={70} fill="url(#bbbody)" stroke={cu ? '#7a4a22' : '#b9b5a5'} strokeWidth={10} />
  <rect x={-170} y={-140} width={W - 60} height={1880} rx={50} fill="none" stroke="#fff" strokeWidth={4} opacity={cu ? 0.25 : 0.7} />
  {cu ? <>{[[-110, 230, 520], [-110, 850, 520]].map(([x, y, h]) => <rect key={y} x={x} y={y} width={W - 180} height={h} rx={24} fill="#8a5424" opacity={0.35} />)}
    {[-100, 1420].map(y => <rect key={y} x={-110} y={y} width={W - 180} height={280} rx={24} fill="#8a5424" opacity={0.35} />)}
    {[130, 1530].map(y => <rect key={y} x={-90} y={y - 50} width={W - 220} height={100} rx={14} fill="#e9b872" stroke="#8a5424" strokeWidth={4} opacity={0.95} />)}
    <text x={mid} y={820} textAnchor="middle" fontSize={34} fill="#3a2410" letterSpacing={10} opacity={0.8}>PLAQUE CUIVRÉE · SANS SOUDURE · PLAN DE MASSE</text></>
  : <>{[[-110, 230, 520], [-110, 850, 520]].map(([x, y, h]) => <rect key={y} x={x} y={y} width={W - 180} height={h} rx={24} fill="#e6e2d3" stroke="#c7c2b1" strokeWidth={6} />)}
    {[-100, 1420].map(y => <rect key={y} x={-110} y={y} width={W - 180} height={280} rx={24} fill="#e6e2d3" stroke="#c7c2b1" strokeWidth={6} />)}
    <rect x={-110} y={748} width={W - 180} height={104} rx={10} fill="url(#bbgroove)" /><rect x={-110} y={760} width={W - 180} height={80} fill="#000" opacity={0.18} /><rect x={-110} y={796} width={W - 180} height={6} fill="#fff" opacity={0.35} />
    <text x={mid} y={820} textAnchor="middle" fontSize={34} fill="#5d594b" letterSpacing={14} opacity={0.75}>ÉLECTRON MOUVEMENT · {pts}</text></>}
  {RAILS.map(([r, c, y]) => <g key={r}><line x1={-60} x2={L + 60} y1={y} y2={y} stroke={c} strokeWidth={9} strokeLinecap="round" opacity={0.85} /><text x={-150} y={ROWS.find(q => q[0] === r)![1] + 16} fontSize={48} fontWeight={700} fill={c} textAnchor="middle">{r[1] === '+' ? '+' : '−'}</text></g>)}
  {[...'abcdefghij'].map(r => <g key={r}><text x={-150} y={ROWS.find(x => x[0] === r)![1] + 15} fontSize={42} fill={ink} textAnchor="middle" fontWeight={600}>{r}</text><text x={L + 150} y={ROWS.find(x => x[0] === r)![1] + 15} fontSize={42} fill={ink} textAnchor="middle" fontWeight={600}>{r}</text></g>)}
  {Array.from({ length: cols }, (_, c) => c === 0 || (c + 1) % 5 === 0 ? <g key={c}><text x={c * 100} y={218} fontSize={38} fill={ink} textAnchor="middle">{c + 1}</text><text x={c * 100} y={1412} fontSize={38} fill={ink} textAnchor="middle">{c + 1}</text></g> : null)}
  {!cu && Array.from({ length: Math.floor((cols - 1) / 5) }, (_, i) => i * 5 + 4).map(c => <g key={c} stroke="#bfbaa8" strokeWidth={5} opacity={0.9}><path d={`M${c * 100 + 50} -40V140M${c * 100 + 50} 1460V1640`} /></g>)}
</g>; };

export default function Breadboard({ t, lang, circuit, setCircuit, openProject, run }: { t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void; openProject?: (id: string) => void; run?: (kind: 'example' | 'mission', id: string) => void }) {
  const [pq, setPq] = useState('');
  const x = xt(lang); const L = (a: string, b: string) => pick(lang, a, b); syncBoard(circuit);
  const [sel, setSel] = useState<{ k: 'part' | 'wire'; id: number } | null>(null); const [pend, setPend] = useState<string | null>(null);
  const [probing, setProbing] = useState<'red' | 'black' | 'ch1' | 'ch2' | 'gen' | 'nf' | null>(null);
  const [panel, setPanel] = useState(false), [tab, setTab] = useState('scope');
  const [on, setOn] = useState(false); const [msgs, setMsgs] = useState<string[] | null>(null);
  const svg = useRef<SVGSVGElement>(null); const drag = useRef<{ id: number; dx: number; dy: number; moved?: boolean } | null>(null);
  const wdrag = useRef<{ id: number; i: number; pts: XY[]; from: XY; moved: boolean } | null>(null);
  const B: Bench = (circuit.bench as Bench | undefined) ?? {}; const setB = (q: Partial<Bench>) => setCircuit({ ...circuit, bench: { ...B, ...q } });
  const anyInst = !!(B.psu || B.dmm || B.scope || B.gen || B.sa || B.ir); const size: Size = B.size ?? 'half', sub = B.sub ?? 'bb';
  const hist = useHistory(circuit, c => { setCircuit(c); setMsgs(null); });
  const commit = (c: Circuit) => { hist.push(); setCircuit(c); setMsgs(null); };
  const toLocal = (e: React.PointerEvent) => { const s = svg.current!; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const wired = useMemo(() => deriveFromBoard(circuit), [circuit]);
  const [pressed, press] = usePress();
  // alimentation de laboratoire : au-delà de la limite de courant, sa tension baisse (montages sans carte ni NE555)
  const bat = circuit.parts.find(p => p.type === 'battery');
  const [d3, setD3] = useState(() => localStorage.getItem('bb3d') !== '0');
  const setDim = (v: boolean) => { localStorage.setItem('bb3d', v ? '1' : '0'); setD3(v); };
  // ampèremètre : en position A⎓, les deux pointes ferment le circuit à travers 0,1 Ω
  const metered = useMemo(() => B.dmm && B.dmode === 'dca' ? withAmmeter(wired, circuit, B.red, B.black) : null, [wired, B.dmm, B.dmode, B.red, B.black]);
  const measured = metered ?? wired;
  const supply = useMemo(() => {
    const set = bat ? parseValue(bat.props.voltage, 0) : 0;
    const idle = { c: measured, set, volts: set, cc: false };
    if (B.psu && bat && B.pout === false) return { c: { ...measured, parts: measured.parts.map(p => p.id === bat.id ? { ...p, props: { ...p.props, voltage: '0' } } : p) }, set, volts: 0, cc: false };
    if (!on || !B.psu || !bat || boardParts(measured).length || measured.parts.some(p => p.type === 'dip8')) return idle;
    const at = (v: number): Circuit => ({ ...measured, parts: measured.parts.map(p => p.id === bat.id ? { ...p, props: { ...p.props, voltage: String(v) } } : p) });
    try {
      const l = limitedVolts(set, B.ilim ?? 1, v => { const s = simulate(at(v), pressed).sol; return Math.abs(s.iSrc[bat.label] ?? 0); });
      return l.cc ? { c: at(l.volts), set, volts: l.volts, cc: true } : idle;
    } catch { return idle; }
  }, [on, B.psu, B.ilim, B.pout, measured, pressed]);
  const frame = useSim(on, supply.c, pressed), res = frame?.r ?? null, screens = on ? frame?.screens : undefined;
  const unplaced = circuit.parts.filter(p => onBreadboard(p) && !p.views.breadboard).length;

  const add = (type: string) => {
    const d = LIB[type]; const count = circuit.parts.filter(p => p.type === type).length + 1; const n = circuit.parts.length;
    const part: Part = { id: circuit.nextId, type, label: d.prefix + count, props: d.prop ? { [d.prop]: d.def } : {}, views: { schematic: { at: [(n % 4) * 500, 1000 + Math.floor(n / 4) * 400], rot: 0 } } };
    const r = autoPlace({ ...circuit, nextId: circuit.nextId + 1, parts: [...circuit.parts, part] }); commit(r.circuit); setSel({ k: 'part', id: part.id }); if (r.warnings.length) setMsgs(r.warnings);
  };
  const addCat = (cp: CatPart) => {
    const c = makePart(circuit, cp, [(circuit.parts.length % 4) * 500, 1000 + Math.floor(circuit.parts.length / 4) * 400]);
    const r = autoPlace(c); commit(r.circuit); setSel({ k: 'part', id: c.parts.at(-1)!.id }); if (r.warnings.length) setMsgs(r.warnings);
  };
  const patch = (id: number, f: (p: Part) => Part) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? f(p) : p) });
  const del = () => { if (!sel) return; const gone = sel.k === 'part' ? circuit.parts.filter(p => p.id === sel.id && isModule(p)).flatMap(partPins) : []; // les fils branchés sur une carte partent avec elle
    const onGone = (w: Wire) => w.view === 'breadboard' && [w.points[0], w.points[w.points.length - 1]].some(([px, py]) => gone.some(q => q.x === px && q.y === py));
    commit(sel.k === 'part' ? { ...circuit, parts: circuit.parts.filter(p => p.id !== sel.id), wires: circuit.wires.filter(w => w.from?.part !== sel.id && w.to?.part !== sel.id && !onGone(w)) } : { ...circuit, wires: circuit.wires.filter(w => w.id !== sel.id) }); setSel(null); };
  const clickHole = (h: string) => {
    if (probing === 'nf') { setB({ nf: holeXY(h) }); setProbing(null); return; }
    if (probing) { setB(probing === 'gen' ? { genHole: h } : { [probing]: h }); setProbing(null); return; }
    if (!pend) return setPend(h); if (pend === h) return setPend(null);
    const w: Wire = { id: circuit.nextId, view: 'breadboard', points: [holeXY(pend), holeXY(h)] }; commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); setPend(null);
  };
  const down = (e: React.PointerEvent, p: Part) => { e.stopPropagation(); if (on && p.type === 'button') return press(p.id); if (on && isSpdt(p)) return setCircuit({ ...circuit, parts: circuit.parts.map(x => x.id === p.id ? flip(x) : x) }); setSel({ k: 'part', id: p.id }); if (isModule(p)) return; const [px, py] = toLocal(e); const at = p.views.breadboard!.at; drag.current = { id: p.id, dx: px - at[0], dy: py - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [px, py] = toLocal(e); const q = circuit.parts.find(p => p.id === d.id); if (!q) return;
    const to: [number, number] = [Math.round((px - d.dx) / 100) * 100, straddles(q) ? GAP_Y : nearRow(py - d.dy)];
    if (!d.moved) { const at = q.views.breadboard!.at; if (at[0] === to[0] && at[1] === to[1]) return; d.moved = true; hist.push(); } // un simple clic n'entre pas dans l'historique
    setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, at: to } } } : p) }); };
  // ─ fils manipulables : tirer le fil ajoute un point, tirer un bout le rebranche dans un autre trou ─
  const setWire = (id: number, f: (w: Wire) => Wire) => setCircuit({ ...circuit, wires: circuit.wires.map(w => w.id === id ? f(w) : w) });
  const grabWire = (id: number, x: number, y: number, at?: number, from: XY = [0, 0]) => {
    const w = circuit.wires.find(w => w.id === id); if (!w) return; const pts = [...w.points] as XY[];
    let i = at ?? pts.findIndex(([px, py]) => Math.hypot(px - x, py - y) < 60);
    if (i < 0) { i = insertAt(pts, x, y); pts.splice(i, 0, [Math.round(x), Math.round(y)]); }
    wdrag.current = { id, i, pts, from, moved: false };
  };
  const moveWire = (x: number, y: number) => {
    const d = wdrag.current; if (!d) return; const end = d.i === 0 || d.i === d.pts.length - 1;
    let p: XY = [Math.round(x), Math.round(y)];
    if (end) { // un bout ne se pose que dans un trou ou sur la broche d'une carte
      const h = holeAt(x, y), q = circuit.parts.filter(isModule).flatMap(partPins).find(q => Math.hypot(q.x - x, q.y - y) < 50), other = d.pts[d.i ? 0 : d.pts.length - 1];
      const s: XY | null = h ? holeXY(h) : q ? [q.x, q.y] : null; if (!s || (s[0] === other[0] && s[1] === other[1])) return; p = s;
    }
    if (p[0] === d.pts[d.i][0] && p[1] === d.pts[d.i][1]) return;
    if (!d.moved) { d.moved = true; hist.push(); setMsgs(null); }
    d.pts[d.i] = p; const points = [...d.pts];
    setWire(d.id, w => ({ ...w, points, gen: end ? undefined : w.gen })); // rebranché à la main : le fil n'est plus recalculé
  };
  const dropWire = () => { wdrag.current = null; };
  const removePoint = (id: number, i: number) => { const w = circuit.wires.find(w => w.id === id); if (w && i > 0 && i < w.points.length - 1) commit({ ...circuit, wires: circuit.wires.map(o => o === w ? { ...w, points: w.points.filter((_, k) => k !== i) } : o) }); };
  const reshape = (w: Wire, straight: boolean) => { const a = w.points[0], b = w.points[w.points.length - 1];
    commit({ ...circuit, wires: circuit.wires.map(o => o.id === w.id ? { ...o, lift: straight ? 0.3 : undefined, points: straight ? [a, [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)], b] : [a, b] } : o) }); };
  const holes = useMemo(() => { const l: string[] = []; for (const [r] of ROWS) for (let c = 0; c < SIZES[size]; c++) l.push(`${c}:${r}`); return l; }, [size]);
  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined; const sd = selPart && LIB[selPart.type];
  const selWire = sel?.k === 'wire' ? circuit.wires.find(w => w.id === sel.id) : undefined;
  const loose = () => { const l = loosePins(circuit); return l.length ? [`${t.step_pins} ${l.slice(0, 6).join(', ')}${l.length > 6 ? '…' : ''}`] : []; };
  const mission = useContext(MissionCtx)?.id;
  const guide = !unplaced ? nextWire(circuit, mission) : null;
  const check = () => { const m = compare(target(circuit, mission)); setMsgs(m.length ? m : [t.bb_ok, ...loose()]); };
  const bw = Math.max((COLS - 1) * 100 + 560, B.ir ? 7100 : B.sa ? 5900 : B.gen ? 4300 : anyInst ? 3460 : 0); // les cartes élargissent la vue vers la gauche (et vers le bas pour les plus longues)
  const mods = circuit.parts.filter(p => isModule(p) && p.views.breadboard).flatMap(partPins);
  const left = Math.min(-260, ...mods.map(q => q.x - 260)), low = Math.max(1850, ...mods.map(q => q.y + 320));
  const high = mods.length ? 420 : 230; // les cartes dépassent au-dessus de la plaque
  const hasBat = circuit.parts.some(p => p.type === 'battery' && p.views.breadboard && !(B.psu && p.id === bat?.id));
  const batX = mods.length ? left - 80 : -480, viewLeft = hasBat ? Math.min(left, batX - 240) : left;
  const zm = useZoom(anyInst ? `${viewLeft} -1260 ${bw - 260 - viewLeft} ${low + 1260}` : `${viewLeft} ${-high} ${bw - 260 - viewLeft} ${low + high}`, svg, d3);
  
  const canRotate = !!selPart?.views.breadboard && !isModule(selPart) && selPart.type !== 'ground' && selPart.type !== 'button' && selPart.type !== 'relay' && sd?.kind !== 'T';
  const rotate = () => { if (selPart && canRotate) patch(selPart.id, p => ({ ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, rot: p.views.breadboard!.rot ? 0 : sd!.kind === 'X' || sd!.kind === 'N' || sd!.kind === 'Q' || (sd!.kind === 'P' && Object.keys(sd!.pins).length >= 3) ? 180 : 90 } } })); };
  const place = () => { const r = autoPlace(circuit); commit(r.circuit); if (r.warnings.length) setMsgs(r.warnings); };
  const wire = () => { const pl = autoPlace(circuit), r = autoWire(target(pl.circuit, mission)), w = [...pl.warnings, ...r.warnings], l = loose(); const added = r.circuit.wires.filter(q => q.view === 'breadboard' && !circuit.wires.some(o => o.id === q.id));
    let id = pl.circuit.nextId; commit({ ...pl.circuit, nextId: id + added.length, wires: [...pl.circuit.wires, ...added.map(q => ({ ...q, id: id++, gen: mission ? undefined : q.gen }))] }); setMsgs(w.length ? w : added.length ? [t.bb_wired, ...l] : l.length ? [t.bb_nowire, ...l] : [t.bb_ok]); };
  useKeys({ del, undo: hist.back, redo: hist.forward, rotate });
  const msgBox = useRef<HTMLDivElement>(null); useEffect(() => { msgBox.current?.scrollIntoView({ block: 'nearest' }); }, [msgs]); // la réponse d'un bouton doit se voir

  // ─ fils : couleur (choisie ou automatique) et couloir de passage ─
  const jumpers = useMemo(() => {
    const list = circuit.wires.filter(w => w.view === 'breadboard').map(w => ({ w, a: w.points[0], b: w.points[w.points.length - 1] }));
    const used = new Map<number, number>(); let k = 0;
    return [...list].sort((p, q) => Math.min(p.a[0], p.b[0]) - Math.min(q.a[0], q.b[0])).map(({ w, a, b }) => {
      const ra = ROWS.find(r => Math.abs(r[1] - a[1]) < 50)?.[0] ?? '', rb = ROWS.find(r => Math.abs(r[1] - b[1]) < 50)?.[0] ?? '';
      const pins = circuit.parts.filter(isModule).flatMap(partPins).filter(q => [a, b].some(([x, y]) => q.x === x && q.y === y)).map(q => q.pin);
      const auto = [ra, rb].some(r => r === 'T+' || r === 'B+') || pins.some(n => n in SUPPLY) ? RED : [ra, rb].some(r => r === 'T-' || r === 'B-') || pins.some(isGnd) ? BLK : JC[k++ % JC.length];
      const y = lane(a[1], b[1]); const n = used.get(y) ?? 0; used.set(y, n + 1);
      return { w, a, b, col: w.color ?? auto, d: w.points.length > 2 ? smoothPath(w.points) : jumperPath(a, b, y + ((n % 5) - 2) * 26) };
    });
  }, [circuit.wires, circuit.parts]);

  // ─ instruments ─
  const hv = (h?: string) => h && res ? holeVoltage(circuit, h, res.pinV) : undefined;
  const tdiv = B.tdiv ?? 0.001, dmode: DmmMode = B.dmode ?? 'dcv';
  const genSpec: (Gen & { hole: string }) | undefined = B.gen && B.genHole && B.gout !== false ? { wave: B.wave ?? 'sine', f: B.gf ?? 1000, amp: (B.gamp ?? 2) * (B.g50 ? 2 : 1) /* réglage « charge 50 Ω » : la tension à vide double */, off: (B.goff ?? 0) * (B.g50 ? 2 : 1), duty: B.gduty, tr: B.tr ?? 20e-9, hole: B.genHole } : undefined;
  const nlBase = useMemo(() => { try { return buildNetlist(supply.c); } catch { return null; } }, [supply.c]);
  const nodeOf = (h?: string) => { const k = h ? pinAtHole(circuit, h) : null; return k && nlBase ? nlBase.pinNode.get(k) : undefined; };
  // montage + générateur + charge des sondes (une sonde ×1 pèse 1 MΩ et ~110 pF : sur un point à haute impédance, elle change le signal)
  const nlRun = useMemo(() => {
    if (!nlBase) return null; const gn = genSpec ? nodeOf(genSpec.hole) : undefined;
    const probes = ([[B.ch1, B.x1], [B.ch2, B.x2]] as const).flatMap(([h, x10]) => B.scope && h ? [{ node: nodeOf(h) ?? 0, x10: !!x10 }] : []);
    return withBench(nlBase, { gen: genSpec && gn !== undefined ? { node: gn, g: genSpec } : undefined, probes });
  }, [nlBase, circuit, B.gen, B.genHole, B.wave, B.gf, B.gamp, B.goff, B.gout, B.g50, B.gduty, B.tr, B.scope, B.ch1, B.ch2, B.x1, B.x2]);
  // RUN : on réacquiert à chaque changement ; STOP : la mémoire reste et se relit à toute base de temps ; SINGLE : attend un déclenchement puis s'arrête
  const [sweep, setSweep] = useState<'run' | 'stop' | 'single'>('run'); const mem = useRef<Acq | null>(null);
  const warm = !!genSpec || !!nlRun?.timers.length;
  const scopeNodes = () => [B.ch1, B.ch2].map(nodeOf);
  const acq = useMemo((): { a: Acq | null; err: string } => {
    if (sweep === 'stop' || !on || !B.scope || !(B.ch1 || B.ch2) || !nlRun) return { a: null, err: '' };
    try {
      return { a: acquire(nlRun, scopeNodes(), { tdiv, src: B.trig === 'off' ? 'off' : B.trig === 'ch2' ? 'ch2' : 'ch1', mode: sweep === 'single' ? 'norm' : B.tmode ?? 'auto', slope: B.slope ?? 'rise', level: B.tlev, hpos: B.hpos ?? 0, ac: [B.cp1 === 'ac', B.cp2 === 'ac'] }, warm), err: '' };
    } catch (e) { return { a: null, err: (e as Error).message }; }
  }, [sweep, on, B.scope, B.ch1, B.ch2, tdiv, nlRun, B.trig, B.tmode, B.slope, B.tlev, B.hpos, B.cp1, B.cp2]);
  if (acq.a && acq.a.status !== 'wait') mem.current = acq.a;
  useEffect(() => { if (sweep === 'single' && acq.a?.status === 'trig') setSweep('stop'); }, [sweep, acq]);
  const scope: ScopeData = useMemo(() => {
    const m = sweep === 'stop' || (on && B.scope && (B.ch1 || B.ch2)) ? mem.current : null;
    const status = sweep === 'stop' ? 'STOP' : !acq.a ? '' : acq.a.status === 'wait' ? 'WAIT' : acq.a.status === 'trig' ? "Trig'd" : acq.a.status === 'auto' ? 'AUTO' : 'RUN';
    const w = m ? view(m, tdiv, B.hpos ?? 0) : { t: [], raw: [null, null] };
    const tr = [0, 1].map(i => {
      const mode = (i ? B.cp2 : B.cp1) ?? 'dc', off = i ? B.off2 : B.off1; let r = w.raw[i];
      if (r && (i ? B.inv2 : B.inv1)) r = r.map(v => -v);
      const sh = shape(off ? null : r, mode, i ? B.v2 : B.v1);
      return { c: i ? '#4fd8ff' : '#ffd54a', v: sh.v, vdiv: sh.vdiv, mode, name: `CH${i + 1}${(i ? B.x2 : B.x1) ? ' ×10' : ''}`, zero: sh.zero, pos: (i ? B.p2 : B.p1) ?? 0 };
    });
    const mt = mathTrace(tr[0].v, tr[1].v, B.math);
    if (mt) tr.push({ c: '#ff7ad9', v: mt, vdiv: niceVdiv(Math.max(...mt.map(Math.abs)), 3.6), mode: 'dc', name: 'MATH', zero: 'mid', pos: 0 });
    let trig: ScopeData['trig'];
    if (m && m.level !== undefined && tr[m.ch].v) trig = { ch: m.ch, level: (m.ch ? B.inv2 : B.inv1) ? -m.level : m.level };
    return { t: w.t, tr, raw: tr.slice(0, 2).map((q, i) => q.v ? w.raw[i]!.map(v => (i ? B.inv2 : B.inv1) ? -v : v) : null), trig, err: acq.err, status };
  }, [acq, sweep, on, B.scope, B.ch1, B.ch2, tdiv, B.hpos, B.v1, B.v2, B.cp1, B.cp2, B.p1, B.p2, B.inv1, B.inv2, B.off1, B.off2, B.math, B.x1, B.x2]);
  const ctl: ScopeCtl = {
    run: () => setSweep(r => r === 'stop' ? 'run' : 'stop'),
    single: () => { mem.current = null; setSweep('single'); },
    auto: () => {
      if (!on || !nlRun || !(B.ch1 || B.ch2)) return;
      try { const a = autoset(nlRun, scopeNodes(), warm, genSpec && genSpec.wave !== 'noise' && genSpec.wave !== 'dc' ? genSpec.f : undefined); setSweep('run'); setB({ tdiv: a.tdiv, v1: a.v[0], v2: a.v[1], p1: a.p[0], p2: a.p[1], trig: a.src, tlev: undefined, hpos: 0, cp1: 'dc', cp2: 'dc', disp: 'yt' }); } catch { /* matrice singulière : réglages inchangés */ }
    },
  };
  // multimètre : tension continue d'après la simulation en cours ; alternatif, fréquence, ohms, capacité, continuité et diode d'après le montage
  // x : grandeur mesurée (pour REL et MIN/MAX) ; absente quand l'écran n'affiche pas un nombre
  const dmmRaw = useMemo((): { v: string; u: string; s: string; beep?: boolean; x?: number; unit?: string } => {
    if (!B.dmm) return { v: '----', u: 'V', s: 'OFF' };
    const a = nodeOf(B.red), b = nodeOf(B.black), ok = a !== undefined && b !== undefined && nlBase;
    const num = (x: number, unit: string, st: string) => ({ ...counts(x, unit), s: st, x, unit });
    if (dmode === 'dcv') { const d = hv(B.red) !== undefined && hv(B.black) !== undefined ? hv(B.red)! - hv(B.black)! : undefined; return d === undefined ? { v: '----', u: 'V', s: on ? 'DC' : 'OFF' } : num(d, 'V', 'DC'); }
    if (dmode === 'dca') { const i = res?.sol.iElem[SHUNT]; return i === undefined ? { v: '----', u: 'A', s: on ? 'DC mA' : 'OFF' } : Math.abs(i) > 10 ? { v: 'OL', u: 'A', s: '⚠ FUSE' } : num(i, 'A', 'DC'); }
    const unit = { acv: 'V', hz: 'Hz', cap: 'F', ohm: 'Ω', cont: 'Ω', diode: 'V' }[dmode];
    if (!ok) return { v: '----', u: unit, s: dmode === 'acv' ? 'AC' : 'OFF' };
    try {
      if (dmode === 'acv' || dmode === 'hz') {
        if (!on || !nlRun) return { v: '----', u: unit, s: 'AC' };
        const p = periodic(nlRun, a!, b!, warm, genSpec && genSpec.wave !== 'noise' && genSpec.wave !== 'dc' ? genSpec.f : undefined);
        if (dmode === 'hz') return p.f ? num(p.f, 'Hz', `duty ${(p.duty * 100).toFixed(1)} %`) : { v: '0.000', u: 'Hz', s: 'Hz' };
        const m = p.d.reduce((x, y) => x + y, 0) / p.d.length; return num(Math.sqrt(p.d.reduce((x, y) => x + (y - m) ** 2, 0) / p.d.length), 'V', 'AC TRMS');
      }
      if (dmode === 'diode') { const d = diodeTest(nlBase!, a!, b!); return d > 2.9 ? { v: 'OL', u: 'V', s: '▷|' } : { v: d.toFixed(3), u: 'V', s: '▷|', x: d, unit: 'V' }; }
      const live = on ? '⚠ OFF!' : '';
      if (dmode === 'cap') { const c = capacitance(nlBase!, a!, b!); return !isFinite(c) ? { v: 'OL', u: 'F', s: '⊣⊢ ' + live } : c < 1e-9 ? { v: (c * 1e9).toFixed(3), u: 'nF', s: '⊣⊢ ' + live, x: c, unit: 'F' } : c < 1e-6 ? { v: (c * 1e9).toFixed(c < 6e-9 ? 3 : c < 6e-8 ? 2 : 1), u: 'nF', s: '⊣⊢ ' + live, x: c, unit: 'F' } : { v: (c * 1e6).toFixed(c < 6e-6 ? 3 : c < 6e-5 ? 2 : 1), u: 'µF', s: '⊣⊢ ' + live, x: c, unit: 'F' }; }
      const r = resistance(nlBase!, a!, b!);
      return dmode === 'cont' ? { v: r < 1e5 ? r.toFixed(r < 100 ? 1 : 0) : 'OL', u: 'Ω', s: '•)) ' + live, beep: r < 30 } : r > 1e8 ? { v: 'OL', u: 'Ω', s: 'Ω ' + live } : num(r, 'Ω', 'Ω ' + live);
    } catch { return { v: 'Err', u: '', s: '' }; }
  }, [B.dmm, B.red, B.black, dmode, on, res, nlBase, nlRun]);
  const [dm, setDm] = useState<DmmMem>({});
  useEffect(() => { setDm({}); }, [dmode]);
  useEffect(() => { setDm(m => track(m, dmmRaw.x ?? null)); }, [dmmRaw.x, dm.mm]);
  const dmmOut = (() => {
    if (dm.hold) return { ...dm.hold, s: dm.hold.s + ' HOLD', beep: false };
    if (dmmRaw.x === undefined || (!dm.mm && dm.rel === undefined)) return dmmRaw;
    const q = dmmShow(dm, dmmRaw.x); return { ...dmmRaw, ...counts(q.x, dmmRaw.unit!), s: `${dmmRaw.s} ${q.tag}` };
  })();
  const dmKey = (k: 'hold' | 'rel' | 'mm') => setDm(m => k === 'hold' ? { ...m, hold: m.hold ? undefined : { v: dmmOut.v, u: dmmOut.u, s: dmmRaw.s } } : k === 'rel' ? { ...m, rel: m.rel === undefined ? dmmRaw.x : undefined, lo: undefined, hi: undefined } : cycleMinMax(m));
  const held = { hold: !!dm.hold, rel: dm.rel !== undefined, mm: !!dm.mm };
  useBeep(dmmOut.beep ? 2400 : 0);
  const emc = useEmc(circuit, nlRun, nlRun?.elements.some(e => e.label === 'GEN') && genSpec?.wave !== 'noise' && genSpec?.wave !== 'dc' ? genSpec?.f : undefined, !!(on && (B.sa || B.map || B.ir || panel)));
  // caméra thermique : puissance moyenne de chaque pièce d'après la simulation (point de repos, ou moyenne sur la durée d'un oscillateur)
  const pw = useMemo(() => { if (!on || !nlRun || !(B.ir || (panel && tab === 'ir'))) return null; try { return powers(circuit, nlRun, solutions(nlRun, emc?.cap ? emc.T : undefined), sub); } catch { return null; } }, [on, nlRun, B.ir, panel, tab, emc, sub, circuit]);
  const heat = useHeat(circuit, pw, B);
  const map = useMemo(() => {
    if (!B.map || !emc?.cap || !emc.f0) return null; const n = B.mapn ?? 1, trr = B.tr ?? 20e-9; const cells: { x: number; y: number; db: number }[] = [];
    for (let c = 0; c < SIZES[size]; c++) for (let y = -100; y <= 1700; y += 100) cells.push({ x: c * 100, y, db: dBuAm(hField(emc.srcs, c * 100, y, n, trr, sub)) });
    const max = Math.max(...cells.map(q => q.db)); return { cells, max, f: n * emc.f0 };
  }, [B.map, B.mapn, B.tr, emc, size, sub]);
  const probeHole = (k: 'red' | 'black' | 'ch1' | 'ch2') => B[k];
  const jackOf = { red: JACK.dmmRed, black: JACK.dmmBlack, ch1: JACK.ch1, ch2: JACK.ch2 } as const; const cableCol = { red: '#e5484d', black: '#1b1d22', ch1: '#ffd54a', ch2: '#4fd8ff' } as const;
  const visibleProbes = (['red', 'black', 'ch1', 'ch2'] as const).filter(k => (k === 'red' || k === 'black' ? B.dmm : B.scope));
  const toggle = (k: 'psu' | 'dmm' | 'scope' | 'gen' | 'sa' | 'ir') => { setB({ [k]: !B[k] }); setProbing(null); };
  // ─ guide de mesure : affiché dès qu'un appareil est sorti (bouton 🧭 pour le masquer ou l'ouvrir sans appareil) ─
  const showPts = B.gpts ?? anyInst; const [gsel, setGsel] = useState(1);
  const points = useMemo(() => showPts ? guidePoints(wired, B.gen && B.genHole ? pinAtHole(circuit, B.genHole) : null) : [], [showPts, wired, B.gen, B.genHole]);
  const marks = points.flatMap(p => { const h = pointHole(circuit, p.pins); if (!h) return []; const [mx, my] = holeXY(h); return [{ p, hole: h, x: mx, y: my }]; });
  const holeFor = (p?: GuidePoint) => p && marks.find(m => m.p === p)?.hole;
  const groundHole = holeFor(points.find(p => p.kind === 'ground'));
  const volt = (p: GuidePoint) => on ? res?.pinV[p.pin] : undefined;
  const pointAt = (h?: string) => { const k = h ? pinAtHole(circuit, h) : null; return k ? points.find(p => p.pins.includes(k)) : undefined; };
  const vmode: DmmMode = ['dcv', 'acv', 'hz'].includes(dmode) ? dmode : 'dcv';
  const actions = (): Action[] => {
    const p = points.find(q => q.n === gsel) ?? points[0], h = holeFor(p); if (!p || !h) return [];
    if (p.kind === 'ground') return [{ label: L('Pointe noire ici', 'Black probe here'), on: !!B.dmm && B.black === h, run: () => setB({ dmm: true, black: h, dmode: vmode }) }];
    return [{ label: L('CH1 ici', 'CH1 here'), on: !!B.scope && B.ch1 === h, run: () => setB({ scope: true, ch1: h }) },
      { label: L('CH2 ici', 'CH2 here'), on: !!B.scope && B.ch2 === h, run: () => setB({ scope: true, ch2: h }) },
      { label: L('Multimètre ici', 'Multimeter here'), on: !!B.dmm && B.red === h, run: () => setB({ dmm: true, red: h, black: B.black ?? groundHole, dmode: vmode }) },
      ...(p.kind === 'input' ? [{ label: L('Injecter le signal ici', 'Inject the signal here'), on: !!B.gen && B.genHole === h, run: () => setB({ gen: true, genHole: h }) }] : []),
      ...(B.sa || B.map ? [{ label: L('Sonde CEM ici', 'EMC probe here'), run: () => setB({ nf: holeXY(h) }) }] : [])];
  };
  const autoConnect = () => {
    const sig = points.filter(p => p.kind !== 'supply' && p.kind !== 'ground'); const first = holeFor(sig[0]), last = holeFor(sig.at(-1)); if (!first) return;
    const none = !B.scope && !B.dmm && !B.gen; const scope = B.scope || none, dmm = B.dmm || none;
    setB({ ...(scope ? { scope: true, ch1: first, ch2: last === first ? undefined : last } : {}), ...(dmm ? { dmm: true, red: last, black: groundHole, dmode: vmode } : {}),
      ...(B.gen && sig[0].kind === 'input' ? { genHole: first } : {}) });
    setProbing(null); setOn(true);
  };
  // prises des appareils : celles qui ne sont pas encore branchées clignotent
  const sockets = [...(B.scope ? [['CH1', 'scope:CH1', 'ch1', B.ch1], ['CH2', 'scope:CH2', 'ch2', B.ch2]] : []), ...(B.dmm ? [['V Ω', 'dmm:V Ω', 'dmmRed', B.red], ['COM', 'dmm:COM', 'dmmBlack', B.black]] : []),
    ...(B.gen ? [['OUT', 'gen:OUT', 'gen', B.genHole]] : [])] as [string, string, keyof typeof JACK, string | undefined][];
  const leads: Lead[] = [...sockets.map(([name, , , h]) => ({ name, at: pointAt(h)?.n, where: h ? holeLabel(h) : undefined })),
    ...(B.psu && bat?.views.breadboard ? partPins(bat).map(q => ({ name: `${x.inst_psu} ${q.pin === '+' ? '+' : '−'}`, at: q.hole ? pointAt(q.hole)?.n : undefined, where: q.hole ? holeLabel(q.hole) : undefined })) : [])];
  const blink = showPts ? sockets.filter(s => !s[3]) : [];
  const saPts = useMemo(() => !B.sa || !emc?.cap || !emc.bat || !emc.sigs[emc.bat]?.f0 ? [] : Array.from({ length: 60 }, (_, i) => { const f = 1.5e5 * Math.pow(200, i / 59); return Math.max(0, 1 - i / 90 - 0.1 * ((i * 7) % 5) / 5 - (emc.sigs[emc.bat!].f0 > f ? 0.2 : 0)); }), [B.sa, emc]);
  const Sel = <K extends keyof Bench>(label: string, k: K, opts: [Bench[K], string][], dflt: Bench[K]) => <label>{label}<select value={String(B[k] ?? dflt)} onChange={e => setB({ [k]: opts.find(o => String(o[0]) === e.target.value)![0] } as Partial<Bench>)}>{opts.map(([v, n]) => <option key={String(v)} value={String(v)}>{n}</option>)}</select></label>;
  const Nm = (label: string, k: 'gf' | 'gamp' | 'goff', dflt: number, step: number) => <label>{label}<input type="number" step={step} value={B[k] ?? dflt} onChange={e => { const v = +e.target.value; if (isFinite(v)) setB({ [k]: v }); }} /></label>;

  // ─ appareils : le même dessin sert à la plaque 2D (SVG) et de face avant en 3D ; « hots » : boutons et prises ─
  const hot = (x: number, name: string, X: number, Y: number, r: number, rest: Partial<Hot>): Hot => ({ name, u: X - x, v: Y - BENCH_Y0, r, ...rest });
  const jack = (x: number, name: string, j: keyof typeof JACK, click?: () => void) => hot(x, name, JACK[j][0], JACK[j][1], 55, { click });
  const knob = (x: number, name: string, u: number, v: number, r: number, frac: number, turn: (n: number) => void): Hot => ({ name, u, v, r, a: angle(frac), turn });
  const panels: Panel[] = [];
  const togglePsu = () => setB({ pout: B.pout === false });
  const toggleGen = () => setB({ gout: B.gout === false });
  const openScope = () => { setPanel(true); setTab('scope'); };
  const setVolts = (n: number) => { if (bat) patch(bat.id, p => ({ ...p, props: { ...p.props, voltage: `${Math.max(0, Math.min(30, Math.round((supply.set + n * 0.1) * 10) / 10))}V` } })); };
  const setLimit = (n: number) => setB({ ilim: detent(ILIMS, B.ilim ?? 1, n) });
  const setTdiv = (n: number) => setB({ tdiv: detent(TDIVS, tdiv, n) });
  const setVdiv = (i: 1 | 2, n: number) => setB({ [`v${i}`]: detent(VDIVS, scope.tr[i - 1].vdiv, n) });
  const setFreq = (n: number) => setB({ gf: detent(FREQS, B.gf ?? 1000, n) });
  const setAmp = (n: number) => setB({ gamp: Math.max(0, Math.min(10, (B.gamp ?? 2) + n * 0.1)) });
  const nextWave = () => setB({ wave: ({ sine: 'square', square: 'tri', tri: 'noise', noise: 'dc', dc: 'sine' } as const)[B.wave ?? 'sine'] });
  if (B.psu) panels.push({ key: 'psu', x: PSU.x, w: PSU.w, node: <Psu volts={bat ? supply.volts.toFixed(2) : '--.--'} amps={Math.abs(res?.sol.iSrc?.[bat?.label ?? ''] ?? res?.sol.iElem[bat?.label ?? ''] ?? 0).toFixed(3)} on={on && !!bat && B.pout !== false} onOutput={togglePsu} set={supply.set} limit={B.ilim ?? 1} cc={supply.cc}
        onVolts={bat ? setVolts : undefined} onLimit={setLimit} />, hots: [{ name: 'OUTPUT', u: 805, v: 140, r: 55, click: togglePsu }, knob(PSU.x, 'VOLTAGE', 640, 230, 70, supply.set / 30, setVolts), knob(PSU.x, 'CURRENT', 640, 470, 52, Math.log10((B.ilim ?? 1) / 0.001) / Math.log10(3000), setLimit)] });
  if (B.dmm) panels.push({ key: 'dmm', x: DMM.x, w: DMM.w, node: <Dmm reading={dmmOut.v} unit={dmmOut.u} state={dmmOut.s} mode={dmode} red={B.red} black={B.black} held={held} onKey={dmKey} onJack={k => setProbing(k as 'red' | 'black')} onMode={m => setB({ dmode: m ?? DMM_MODES[(DMM_MODES.indexOf(dmode) + 1) % DMM_MODES.length] })} />, hots: [jack(DMM.x, 'V Ω', 'dmmRed', () => setProbing('red')), jack(DMM.x, 'COM', 'dmmBlack', () => setProbing('black')),
    ...DMM_MODES.map((m, i) => { const a = (-126 + i * 36) * Math.PI / 180; return { name: m.toUpperCase(), u: DMM.w / 2 + Math.sin(a) * 152, v: 500 - Math.cos(a) * 152, r: 36, click: () => setB({ dmode: m }) }; }),
    { name: 'HOLD', u: 130, v: 419, r: 55, click: () => dmKey('hold') }, { name: 'REL', u: 130, v: 499, r: 55, click: () => dmKey('rel') }, { name: 'MIN MAX', u: DMM.w - 130, v: 419, r: 55, click: () => dmKey('mm') },
    { name: 'MODE', u: DMM.w / 2, v: 500, r: 100, click: () => setB({ dmode: DMM_MODES[(DMM_MODES.indexOf(dmode) + 1) % DMM_MODES.length] }) }] });
  if (B.scope) panels.push({ key: 'scope', x: SCOPE.x, w: SCOPE.w, node: <Scope t={scope.t} traces={scope.tr} trig={scope.trig} tdiv={tdiv} ch1={B.ch1} ch2={B.ch2} running={on} onJack={k => setProbing(k as 'ch1' | 'ch2')} onTdiv={setTdiv} onVdiv={setVdiv} status={scope.status} hpos={B.hpos} xy={B.disp === 'xy'} onRun={ctl.run} onSingle={ctl.single} onAuto={ctl.auto} />, hots: [{ name: 'RUN/STOP', u: 975, v: 599, r: 60, click: ctl.run }, { name: 'SINGLE', u: 1175, v: 599, r: 60, click: ctl.single }, { name: 'AUTOSET', u: 1072, v: 674, r: 60, click: ctl.auto }, jack(SCOPE.x, 'CH1', 'ch1', () => setProbing('ch1')), jack(SCOPE.x, 'CH2', 'ch2', () => setProbing('ch2')),
    knob(SCOPE.x, 'SEC/DIV', 1050, 200, 70, Math.log10(tdiv / 1e-6) / 6, setTdiv), knob(SCOPE.x, 'CH1 VOLTS/DIV', 1050, 420, 52, Math.log10(scope.tr[0].vdiv / 0.001) / 4, n => setVdiv(1, n)), knob(SCOPE.x, 'CH2 VOLTS/DIV', 1190, 420, 52, Math.log10(scope.tr[1].vdiv / 0.001) / 4, n => setVdiv(2, n))] });
  if (B.gen) panels.push({ key: 'gen', x: GEN.x, w: GEN.w, node: <GenBody wave={B.wave ?? 'sine'} f={si(B.gf ?? 1000, 'Hz')} amp={`${+((B.gamp ?? 2) * 2).toFixed(1)} Vpp`} on={!!genSpec && on} out={B.gout !== false} onOutput={toggleGen} hole={B.genHole} onJack={() => setProbing('gen')} onFreq={setFreq} onAmp={setAmp} onWave={nextWave} />, hots: [jack(GEN.x, 'OUT', 'gen', () => setProbing('gen')), { name: 'WAVE', u: 190, v: 190, r: 110, click: nextWave }, { name: 'OUTPUT', u: 400, v: 424, r: 60, click: toggleGen },
    knob(GEN.x, 'FREQ', 200, 500, 56, Math.log10(B.gf ?? 1000) / 6, setFreq), knob(GEN.x, 'AMPL', 600, 500, 56, (B.gamp ?? 2) / 10, setAmp)] });
  if (B.sa) panels.push({ key: 'sa', x: SA.x, w: SA.w, node: <SaBody pts={saPts} on={on && saPts.length > 0} label={L('Analyseur CEM · voir 🔬 Analyse', 'EMC analyzer · see 🔬 Analysis')} />, hots: [{ name: 'ANALYZER', u: 510, v: 380, r: 260, click: () => { setPanel(true); setTab('sa'); } }] });
  if (B.ir) panels.push({ key: 'ir', x: IR.x, w: IR.w, node: <IrBody url={heat?.url ?? ''} on={!!heat} tmax={heat?.field.max} hot={heat?.rep[0]?.part.label} smooth={heat?.smooth} label={L('Caméra thermique · voir 🔬 Analyse', 'Thermal camera · see 🔬 Analysis')} />, hots: [{ name: 'THERMAL', u: 450, v: 380, r: 260, click: () => { setPanel(true); setTab('ir'); } }] });
  if (B.psu) panels.at(0)!.hots.push(jack(PSU.x, '+', 'psuPlus'), jack(PSU.x, '−', 'psuMinus'));
  const PROBE_FROM = { red: 'dmm:V Ω', black: 'dmm:COM', ch1: 'scope:CH1', ch2: 'scope:CH2' } as const;
  const cords: Cord[] = [...visibleProbes.flatMap(k => B[k] ? [{ key: k, from: PROBE_FROM[k], to: B[k]!, color: cableCol[k], clear: () => setB({ [k]: undefined }) }] : []),
    ...(B.gen && B.genHole ? [{ key: 'gen', from: 'gen:OUT', to: B.genHole, color: '#2fa84f', clear: () => setB({ genHole: undefined }) }] : []),
    ...(B.psu && bat?.views.breadboard ? partPins(bat).flatMap(q => q.hole ? [{ key: 'psu' + q.pin, from: q.pin === '+' ? 'psu:+' : 'psu:−', to: q.hole, color: q.pin === '+' ? RED : BLK }] : []) : [])];

  return <div className="bench">
    <div className="tools">
      <button className={on ? 'p' : 'run'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? '■' : '▶'} {t.ed_run}</button>
      <HistoryButtons t={t} h={hist} />
      <button onClick={place} disabled={!unplaced}>{t.bb_place}{unplaced ? ` (${unplaced})` : ''}</button>
      <button onClick={wire}>{t.bb_wire}</button>
      <button onClick={check}>{t.bb_check}</button>
      <div className="seg" role="group" aria-label="2D / 3D"><button aria-pressed={d3} onClick={() => setDim(true)}>3D</button><button aria-pressed={!d3} onClick={() => setDim(false)}>2D</button></div>
      <label className="tsel">{L('Plaque', 'Board')}<select aria-label={L('Taille de la plaque', 'Board size')} value={size} onChange={e => setB({ size: e.target.value as Size })}>{([['mini', L('Mini · 170 points', 'Mini · 170 points')], ['half', L('Demi · 400 points', 'Half · 400 points')], ['full', L('Complète · 830 points', 'Full · 830 points')], ['xl', L('Géante · 1660 points', 'Giant · 1660 points')]] as const).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <div className="seg" role="group" aria-label={L('Support', 'Support')}><button aria-pressed={sub === 'bb'} title={L('Plaque à bandes sans soudure', 'Solderless strip breadboard')} onClick={() => sub !== 'bb' && commit(setSupport(circuit, 'bb'))}>{L('À bandes', 'Strip')}</button><button aria-pressed={sub === 'cu'} title={L('Plaque cuivrée sans soudure : plan de masse, pattes courtes', 'Solderless copper-clad board: ground plane, short leads')} onClick={() => sub !== 'cu' && commit(setSupport(circuit, 'cu'))}>{L('Cuivrée', 'Copper')}</button></div>
      <div className="seg" role="group" aria-label={x.inst_title}><button aria-pressed={!!B.psu} onClick={() => toggle('psu')}>⚡ {x.inst_psu}</button><button aria-pressed={!!B.dmm} onClick={() => toggle('dmm')}>🔌 {x.inst_dmm}</button><button aria-pressed={!!B.scope} onClick={() => toggle('scope')}>📈 {x.inst_scope}</button><button aria-pressed={!!B.gen} onClick={() => toggle('gen')}>〰 {L('Générateur', 'Generator')}</button><button aria-pressed={!!B.sa} onClick={() => toggle('sa')}>📡 {L('Analyseur', 'Analyzer')}</button><button aria-pressed={!!B.ir} onClick={() => toggle('ir')}>🌡 {L('Caméra thermique', 'Thermal camera')}</button></div>
      <button aria-pressed={showPts} onClick={() => setB({ gpts: !showPts })}>🧭 {L('Points de mesure', 'Measurement points')}</button>
      <button aria-pressed={panel} onClick={() => setPanel(!panel)}>🔬 {L('Analyse', 'Analysis')}</button>{B.map && <button aria-pressed title={L('Carte du champ proche sur la plaque', 'Near-field map over the board')} onClick={() => setB({ map: false })}>🧲 {L('Carte CEM', 'EMC map')} ✕</button>}
      {pend && <span className="warn">{t.bb_hint}</span>}{probing && <span className="warn">{x.probe_hint}</span>}
      <LayoutButtons />
    </div>
    <aside className="left"><Palette t={t} add={add} q={pq} setQ={setPq} /><CatalogPicker t={t} add={addCat} q={pq} setQ={setPq} openProject={openProject} run={run} /></aside>
    <div className="work">
    <div className="bbstage">
    {d3 ? <Suspense fallback={<p className="hint" style={{ padding: 16 }}>3D…</p>}><Lab3D lang={lang} circuit={circuit} res={on ? res : null} screens={screens} panels={panels} cords={cords} wires={jumpers.map(j => ({ id: j.w.id, col: j.col, a: j.a, b: j.b, via: j.w.points.slice(1, -1), lift: j.w.lift }))} onWireGrab={grabWire} onWireMove={moveWire} onWireDrop={dropWire} onWirePoint={removePoint} points={marks.map(m => ({ n: m.p.n, hole: m.hole, from: m.p.from, color: POINT_COLOR[m.p.kind], title: `${m.p.n} · ${pointTitle(lang, m.p)}` }))} point={gsel} onPoint={setGsel} blink={blink.map(s => s[1])} sel={sel} pend={pend} aiming={!!probing || !!pend} guide={guide?.holes ?? []} pressed={pressed} pos={B.ipos ?? {}} holeName={holeLabel}
      onHole={clickHole} onWire={id => { setSel({ k: 'wire', id }); setProbing(null); }} onBackground={() => { setSel(null); setPend(null); setProbing(null); }} onPos={ipos => setB({ ipos })}
      onPart={p => { if (on && p.type === 'button') { press(p.id); return 'done'; } if (on && isSpdt(p)) { setCircuit({ ...circuit, parts: circuit.parts.map(x => x.id === p.id ? flip(x) : x) }); return 'done'; } setSel({ k: 'part', id: p.id }); return 'drag'; }}
      onDragStart={() => { hist.push(); }}
      onMovePart={(id, x, y) => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? { ...p, views: { ...p.views, breadboard: { ...p.views.breadboard!, at: [Math.round(x / 100) * 100, straddles(p) ? GAP_Y : nearRow(y)] as [number, number] } } } : p) })} /></Suspense>
    : <><svg ref={svg} className="canvas bbcanvas" viewBox={zm.viewBox} onPointerMove={e => { const d = wdrag.current; if (d) { if (e.buttons && (d.moved || Math.hypot(e.clientX - d.from[0], e.clientY - d.from[1]) > 4)) { svg.current!.setPointerCapture(e.pointerId); const [px, py] = toLocal(e); moveWire(px, py); } return; } move(e); if (!drag.current) zm.pan(e); }} onPointerUp={() => { drag.current = null; dropWire(); zm.end(); }} onPointerDown={e => { setSel(null); setPend(null); setProbing(null); zm.start(e); }} onContextMenu={e => e.preventDefault()} role="img" aria-label={t.view_breadboard}>
      <defs><linearGradient id="desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--desk-a)" /><stop offset="1" stopColor="var(--desk-b)" /></linearGradient>
        <pattern id="deskgrid" width={200} height={200} patternUnits="userSpaceOnUse"><path d="M200 0H0V200" fill="none" stroke="var(--desk-line)" strokeWidth={3} /></pattern></defs>
      <rect x={-6000} y={-6000} width={12000} height={12000} fill="url(#desk)" /><rect x={-6000} y={-6000} width={12000} height={12000} fill="url(#deskgrid)" />
      {panels.map(p => <g key={p.key}>{p.node}</g>)}
      <BoardBody cols={COLS} cu={SUB === 'cu'} />
      {holes.map(h => { const [hx, hy] = holeXY(h); return <g key={h} onPointerDown={e => { e.stopPropagation(); clickHole(h); }} style={{ cursor: 'crosshair' }}><circle cx={hx} cy={hy} r={46} fill="transparent" /><use href={SUB === 'cu' ? '#cuhole' : '#bbhole'} x={hx} y={hy} />{pend === h && <circle cx={hx} cy={hy} r={34} fill="none" stroke="var(--primary)" strokeWidth={10} />}</g>; })}
      {B.ir && B.irov !== false && heat && heat.url && <image href={heat.url} x={heat.area.x0} y={heat.area.y0} width={heat.area.x1 - heat.area.x0} height={heat.area.y1 - heat.area.y0} preserveAspectRatio="none" opacity={0.72} pointerEvents="none" style={{ imageRendering: heat.smooth ? 'auto' : 'pixelated' }} />}
      {map && <g pointerEvents="none">{map.cells.filter(q => q.db > map.max - 40).map(q => { const k = Math.min(1, (q.db - (map.max - 40)) / 40); return <rect key={`${q.x}:${q.y}`} x={q.x - 50} y={q.y - 50} width={100} height={100} fill={`hsl(${240 - 240 * k} 90% 50%)`} opacity={0.18 + 0.5 * k} />; })}</g>}
      {(B.sa || B.map) && B.nf && <g pointerEvents="none"><circle cx={B.nf[0]} cy={B.nf[1]} r={70} fill="none" stroke="#4fd8ff" strokeWidth={10} /><path d={`M${B.nf[0] - 100} ${B.nf[1]}H${B.nf[0] + 100}M${B.nf[0]} ${B.nf[1] - 100}V${B.nf[1] + 100}`} stroke="#4fd8ff" strokeWidth={6} /></g>}
      {circuit.parts.filter(isModule).map(p => { const v = p.views.breadboard; if (!v) return null; const pins = partPins(p), look = boardLook(p.type), top = v.at[1] + look.top, b = BOARDS[p.type]; const s = sel?.k === 'part' && sel.id === p.id;
        return <g key={p.id}>
          <g onPointerDown={e => down(e, p)} style={{ cursor: 'pointer' }}><g transform={`translate(${v.at[0]} ${v.at[1]})`}><BoardArt type={p.type} /></g>
            {s && <rect x={v.at[0] - 340} y={top} width={680} height={look.bottom - look.top} rx={28} fill="none" stroke="var(--primary)" strokeWidth={16} />}
            <text x={v.at[0]} y={top - 30} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--text)">{p.label} · {b.name}</text></g>
          {pins.map(q => <g key={q.pin} onPointerDown={e => { e.stopPropagation(); clickHole(q.hole!); }} style={{ cursor: 'crosshair' }}><circle cx={q.x} cy={q.y} r={46} fill="transparent" />{pend === q.hole && <circle cx={q.x} cy={q.y} r={40} fill="none" stroke="var(--primary)" strokeWidth={10} />}</g>)}
        </g>; })}
      {circuit.parts.map(p => { const v = p.views.breadboard; if (!v || !LIB[p.type] || isModule(p) || p.type === 'battery') return null;
        // la masse n'est pas un composant : sur une vraie plaque, c'est seulement le repère « 0 V » d'une bande
        if (p.type === 'ground') return <g key={p.id} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>{partPins(p).map((q, i) => <g key={i}><circle cx={q.x} cy={q.y} r={30} fill={q.hole ? '#23262d' : 'var(--err)'} stroke={sel?.k === 'part' && sel.id === p.id ? 'var(--primary)' : '#eeebe0'} strokeWidth={8} /><text x={q.x + 45} y={q.y + 14} fontSize={38} fontWeight={700} fill="#23262d" stroke="#eeebe0" strokeWidth={9} paintOrder="stroke">0 V</text></g>)}</g>; const s = sel?.k === 'part' && sel.id === p.id; const cur = Math.abs(res?.sol.iElem[p.label] ?? 0); const d = LIB[p.type]; const n = Object.keys(d.pins).length, cat = d.kind === 'P'; const multi = d.kind === 'X' || (cat && n >= 4); const sw = p.type === 'button';
        const cx = midX(p), wide = cat && n >= 4 ? Math.ceil(n / 2) * 100 + 60 : 0, upright = !!v.rot && d.kind !== 'Q' && !(cat && n >= 3);
        const lab = { fill: '#23262d', stroke: '#eeebe0', strokeWidth: 9, paintOrder: 'stroke' as const, fontWeight: 700, pointerEvents: 'none' as const };
        return <g key={p.id}>
          <g transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0}${multi ? ` ${cx} 0` : ''})`} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
            <g style={{ filter: 'drop-shadow(8px 12px 6px rgba(0,0,0,.35))' }}><PartArt p={p} glow={sw ? +pressed.has(p.id) : Math.min(1, cur / 0.015)} screen={screens?.[p.id]} /></g>
            <rect x={d.kind === 'N' ? moduleBox(p.type).x : wide ? cx - wide / 2 : sw ? -60 : multi ? -180 : -230} y={d.kind === 'N' ? moduleBox(p.type).y : -110} width={d.kind === 'N' ? moduleBox(p.type).w : wide || (sw ? 320 : 460)} height={d.kind === 'N' ? moduleBox(p.type).h : 220} fill="transparent" stroke={s ? 'var(--primary)' : 'none'} strokeWidth={8} strokeDasharray="30 20" rx={30} /></g>
          {sw ? <text x={v.at[0] + 100} y={v.at[1] + 130} textAnchor="middle" fontSize={40} {...lab}>{p.label}</text>
          : multi ? <text x={v.at[0] + cx} y={v.at[1] + 14} textAnchor="middle" fontSize={40} fill="#fff" fontWeight={700} pointerEvents="none">{p.label}{p.type === 'dip8' ? ' ' + (p.props.model ?? '') : cat ? ' ' + (p.props.pn ?? '').slice(0, Math.max(6, n)) : ''}</text>
          : <text x={v.at[0]} y={v.at[1] - (upright ? 0 : 118)} dx={upright ? 110 : 0} textAnchor={upright ? 'start' : 'middle'} fontSize={44} {...lab}>{p.label}{cat ? ' ' + (p.props.value ?? p.props.pn ?? '') : d.prop && p.type !== 'led' ? ' ' + (p.props[d.prop] ?? '') : ''}</text>}
          {partPins(p).map((q, i) => <g key={i} pointerEvents="none"><circle cx={q.x} cy={q.y} r={q.hole ? 15 : 28} fill={q.hole ? '#aab0ba' : 'var(--err)'} stroke={q.hole ? '#5d6470' : 'var(--bg)'} strokeWidth={q.hole ? 5 : 6} />
            {pinTag(p.type, q.pin) && <text x={q.x} y={q.y - 34} textAnchor="middle" fontSize={34} fontWeight={800} fill="#23262d" stroke="#eeebe0" strokeWidth={8} paintOrder="stroke">{pinTag(p.type, q.pin)}</text>}
            {res && p.type !== 'ground' && res.pinV[`${p.id}.${q.pin}`] !== undefined && <text x={q.x} y={q.y + 84} textAnchor="middle" fontSize={38} fill="#8a5a00" stroke="#eeebe0" strokeWidth={8} paintOrder="stroke" fontWeight={700}>{fmt(res.pinV[`${p.id}.${q.pin}`], 'V')}</text>}</g>)}
        </g>; })}
      {/* pile : posée à côté de la plaque avec ses deux fils ; alimentation affichée : les fils partent de ses bornes */}
      {circuit.parts.filter(p => p.type === 'battery' && p.views.breadboard).map((p, n) => { const pins = partPins(p), fromPsu = !!B.psu && p.id === bat?.id; const s = sel?.k === 'part' && sel.id === p.id;
        const bx = batX, by = 420 + n * 560;
        return <g key={p.id} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
          {pins.map((q, i) => { const red = q.pin === '+', from = fromPsu ? JACK[red ? 'psuPlus' : 'psuMinus'] : [bx + 170, by + (red ? -60 : 60)]; const col = red ? RED : BLK;
            const path = fromPsu ? `M${from[0]} ${from[1] + 40}C${from[0]} ${from[1] + 420} ${q.x} ${q.y - 420} ${q.x} ${q.y}` : `M${from}C${from[0] + 260},${from[1]} ${q.x - 60},${q.y - 260} ${q.x},${q.y}`;
            return <g key={q.pin}><path d={path} fill="none" stroke="#111" strokeWidth={24} strokeLinecap="round" /><path d={path} fill="none" stroke={col} strokeWidth={16} strokeLinecap="round" />
              <circle cx={q.x} cy={q.y} r={24} fill={q.hole ? col : 'var(--err)'} stroke="#111" strokeWidth={8} />
              <text x={q.x + 34} y={q.y - 24} fontSize={40} fontWeight={800} fill="#23262d" stroke="#eeebe0" strokeWidth={9} paintOrder="stroke">{red ? '+' : '−'}</text></g>; })}
          {!fromPsu && <g transform={`translate(${bx} ${by})`}>
            <rect x={-190} y={-130} width={340} height={260} rx={24} fill="#2b3340" stroke={s ? 'var(--primary)' : 'rgba(0,0,0,.55)'} strokeWidth={s ? 14 : 8} /><rect x={-190} y={-130} width={110} height={260} rx={24} fill="#c9a227" />
            <circle cx={170} cy={-60} r={30} fill="#cfd3da" stroke="#555" strokeWidth={6} /><circle cx={170} cy={60} r={38} fill="#8b929e" stroke="#555" strokeWidth={6} />
            <text x={30} y={20} textAnchor="middle" fontSize={76} fontWeight={800} fill="#fff">{p.props.voltage}</text><text x={-20} y={190} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--text)">{p.label}</text></g>}
        </g>; })}
      {jumpers.map(({ w, a, b, col, d }) => { const s = sel?.k === 'wire' && sel.id === w.id;
        return <g key={w.id} onPointerDown={e => { e.stopPropagation(); setSel({ k: 'wire', id: w.id }); setProbing(null); const [px, py] = toLocal(e); grabWire(w.id, px, py, undefined, [e.clientX, e.clientY]); }} style={{ cursor: 'grab' }}>
          <path d={d} fill="none" stroke="transparent" strokeWidth={70} />
          <path d={d} fill="none" stroke="#000" opacity={0.3} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" transform="translate(9 13)" />
          <path d={d} fill="none" stroke={s ? 'var(--primary)' : 'rgba(0,0,0,.55)'} strokeWidth={s ? 34 : 26} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={col} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke="#fff" opacity={0.32} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" transform="translate(-3 -4)" />
          {[a, b].map((q, i) => <g key={i}><rect x={q[0] - 17} y={q[1] - 17} width={34} height={34} rx={8} fill="#111" stroke={col} strokeWidth={6} /><circle cx={q[0]} cy={q[1]} r={7} fill="#9ba1ab" /></g>)}</g>; })}
      {selWire?.view === 'breadboard' && selWire.points.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={34} fill="#fff" fillOpacity={0.55} stroke="var(--primary)" strokeWidth={10} style={{ cursor: 'move' }}
        onPointerDown={e => { e.stopPropagation(); grabWire(selWire.id, px, py, i, [e.clientX, e.clientY]); }} onDoubleClick={() => removePoint(selWire.id, i)} />)}
      {guide?.holes.map(h => { const [x2, y2] = holeXY(h); return <circle key={h} cx={x2} cy={y2} r={44} fill="none" stroke="var(--primary)" strokeWidth={14} pointerEvents="none"><animate attributeName="r" values="34;62;34" dur="1.2s" repeatCount="indefinite" /></circle>; })}
      {B.gen && B.genHole && <Cable from={JACK.gen} to={holeXY(B.genHole)} color="#2fa84f" onClear={() => setB({ genHole: undefined })} />}
      {visibleProbes.map(k => { const h = probeHole(k); return h ? <Cable key={k} from={jackOf[k]} to={holeXY(h)} color={cableCol[k]} onClear={() => setB({ [k]: undefined })} /> : null; })}
      {showPts && <GuideMarks lang={lang} marks={marks} sel={gsel} onSel={setGsel} aiming={!!probing || !!pend} />}
      {blink.map(([name, , j]) => <g key={j} pointerEvents="none" transform={`translate(${JACK[j][0]} ${JACK[j][1]})`}><circle r={70} fill="none" stroke="var(--primary)" strokeWidth={14}>{!reducedMotion() && <animate attributeName="r" values="56;96;56" dur="1.1s" repeatCount="indefinite" />}</circle>
        <text y={-105} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff" stroke="#0b0e17" strokeWidth={10} paintOrder="stroke">{name} ▼</text></g>)}
    </svg>
    {zm.bar(t)}</>}
    </div>
    {panel && <Analysis lang={lang} circuit={circuit} B={B} setB={setB} sc={scope} ctl={ctl} emc={emc} nl={nlRun} tab={tab} setTab={setTab} onClose={() => setPanel(false)} pick={() => setProbing('nf')} on={on} heat={heat} onProp={(id, k, v) => patch(id, p => ({ ...p, props: { ...p.props, [k]: v } }))} />}</div>
    <aside className="right">
    {showPts && <GuideCard lang={lang} points={points} sel={gsel} onSel={setGsel} value={volt} where={p => { const h = holeFor(p); return h ? holeLabel(h) : ''; }} actions={actions()} auto={points.length ? autoConnect : undefined} leads={leads} running={on} />}
    {guide && <div className="card next" role="status"><p>👉 {t.bb_next.replace('{a}', `${holeLabel(guide.holes[0])} (${guide.pins[0]})`).replace('{b}', `${holeLabel(guide.holes[1])} (${guide.pins[1]})`)}</p><button className="p" onClick={() => commit(guide.circuit)}>{t.bb_do}</button></div>}
    {msgs && <div ref={msgBox} className="card" role="status">{msgs.map((m, i) => <p key={i} className={m === t.bb_ok || m === t.bb_wired ? '' : 'warn'} style={{ margin: '2px 0' }}>{m === t.bb_ok || m === t.bb_wired ? '✓ ' : '⚠ '}{tr(m)}</p>)}</div>}
    <NextStep t={t} circuit={circuit} view="breadboard" run={a => a === 'sim' ? setOn(true) : a === 'place' ? place() : wire()} />
    <BuildList lang={lang} circuit={circuit} wires={jumpers.map(j => ({ id: j.w.id, col: j.col, a: j.a, b: j.b }))} label={holeLabel} />
    {anyInst && <div className="card inst"><strong>{x.inst_title}</strong>
      {B.psu && <label>{x.inst_psu} · {bat?.label ?? '—'}{bat ? <input aria-label={x.inst_psu} value={bat.props.voltage ?? ''} onChange={e => patch(bat.id, p => ({ ...p, props: { ...p.props, voltage: e.target.value } }))} /> : <span className="hint"> {x.inst_nobat}</span>}</label>}
      {B.dmm && <><p style={{ margin: '6px 0 0' }}>{x.inst_dmm} : <b dir="ltr">{dmmOut.v} {dmmOut.u}</b> <span className="hint">{dmmOut.s}</span><br /><span className="hint">{x.probe_red} {B.red ? holeLabel(B.red) : '—'} · {x.probe_black} {B.black ? holeLabel(B.black) : '—'}</span></p>
        {Sel(L('Fonction (ou cliquez le sélecteur)', 'Function (or click the dial)'), 'dmode', [['dcv', L('Tension continue V⎓', 'DC voltage V⎓')], ['dca', L('Courant continu A⎓', 'DC current A⎓')], ['acv', L('Tension alternative V~ (eff. vrai)', 'AC voltage V~ (true rms)')], ['ohm', L('Résistance Ω (hors tension)', 'Resistance Ω (power off)')], ['cont', L('Continuité •))', 'Continuity •))')], ['diode', L('Test de diode ▷|', 'Diode test ▷|')], ['cap', L('Capacité ⊣⊢ (hors tension)', 'Capacitance ⊣⊢ (power off)')], ['hz', L('Fréquence Hz et rapport cyclique', 'Frequency Hz and duty cycle')]], 'dcv')}
        <div className="row" style={{ gap: 4 }}><button aria-pressed={held.hold} onClick={() => dmKey('hold')}>HOLD</button><button aria-pressed={held.rel} onClick={() => dmKey('rel')}>REL Δ</button><button aria-pressed={held.mm} onClick={() => dmKey('mm')}>MIN MAX</button></div></>}
      {B.scope && <><div className="row" style={{ gap: 4, flexWrap: 'wrap' }}><button aria-pressed={sweep === 'stop'} onClick={ctl.run}>RUN/STOP</button><button aria-pressed={sweep === 'single'} onClick={ctl.single}>SINGLE</button><button onClick={ctl.auto}>AUTOSET</button><button className="p" onClick={openScope}>{L('Façade complète', 'Full front panel')}</button></div>{Sel(x.inst_tdiv, 'tdiv', TDIVS.map(v => [v, fmt(v, 's')] as [number, string]), 0.001)}
        {[1, 2].map(i => { const k = (n: string) => n + i, R = B as Record<string, unknown>; return <div key={i} className="row" style={{ alignItems: 'end', gap: 4, flexWrap: 'wrap' }}><b style={{ color: i === 1 ? '#c9a400' : '#1593b5' }}>CH{i}</b>
          <select aria-label={`CH${i} V/div`} value={(R[k('v')] as number | undefined) ?? 0} onChange={e => setB({ [k('v')]: +e.target.value || undefined } as unknown as Partial<Bench>)}><option value={0}>auto</option>{VDIVS.map(v => <option key={v} value={v}>{fmt(v, 'V')}/div</option>)}</select>
          <select aria-label={`CH${i} ${L('couplage', 'coupling')}`} value={(R[k('cp')] as string | undefined) ?? 'dc'} onChange={e => setB({ [k('cp')]: e.target.value } as unknown as Partial<Bench>)}><option value="dc">DC</option><option value="ac">AC</option><option value="gnd">GND</option></select>
          <select aria-label={`CH${i} ${L('sonde', 'probe')}`} value={R[k('x')] ? 'x10' : 'x1'} onChange={e => setB({ [k('x')]: e.target.value === 'x10' } as unknown as Partial<Bench>)}><option value="x1">×1 · 1 MΩ</option><option value="x10">×10 · 10 MΩ</option></select></div>; })}
        {Sel(L('Déclenchement', 'Trigger'), 'trig', [['auto', 'Auto · CH1'], ['ch2', 'CH2'], ['off', L('Libre', 'Free-run')]], 'auto')}
        <p className="hint" style={{ margin: '4px 0 0' }}>CH1 {B.ch1 ? holeLabel(B.ch1) : '—'} · CH2 {B.ch2 ? holeLabel(B.ch2) : '—'}{scope.err ? ` · ${scope.err}` : ''}</p></>}
      {B.dmm && dmode === 'dca' && <p className="hint" style={{ margin: '4px 0 0' }}>{L('Courant : retirez un fil du circuit et posez les deux pointes à sa place.', 'Current: remove a wire from the circuit and put both probes in its place.')}</p>}
      {B.gen && <>{Sel(L('Générateur : forme', 'Generator: waveform'), 'wave', [['sine', L('Sinus', 'Sine')], ['square', L('Carré', 'Square')], ['tri', L('Triangle', 'Triangle')], ['noise', L('Bruit', 'Noise')], ['dc', L('Continu (DC)', 'DC level')]], 'sine')}
        <div className="row" style={{ gap: 4 }}><button aria-pressed={B.gout !== false} onClick={toggleGen}>OUTPUT</button></div>
        {(B.wave === 'square' || B.wave === 'tri') && <label>{B.wave === 'square' ? L('Rapport cyclique', 'Duty cycle') : L('Symétrie (dent de scie)', 'Symmetry (sawtooth)')} : {Math.round((B.gduty ?? 0.5) * 100)} %<input type="range" min={1} max={99} value={Math.round((B.gduty ?? 0.5) * 100)} onChange={e => setB({ gduty: +e.target.value / 100 })} /></label>}
        {Sel(L('Charge réglée', 'Load setting'), 'g50', [[false, L('Haute impédance', 'High impedance')], [true, '50 Ω']], false)}
        {Nm(L('Fréquence (Hz)', 'Frequency (Hz)'), 'gf', 1000, 100)}{Nm(L('Amplitude crête (V)', 'Peak amplitude (V)'), 'gamp', 2, 0.5)}{Nm(L('Décalage (V)', 'Offset (V)'), 'goff', 0, 0.5)}
        <p className="hint" style={{ margin: '4px 0 0' }}>{B.genHole ? `OUT → ${holeLabel(B.genHole)}` : L('Touchez OUT ▸ puis un trou relié à un composant.', 'Tap OUT ▸ then a hole joined to a component.')}</p></>}
      {B.map && <><label>{L('Carte de champ proche : harmonique n°', 'Near-field map: harmonic #')}<input type="range" min={1} max={30} value={B.mapn ?? 1} onChange={e => setB({ mapn: +e.target.value })} /></label>
        <p className="hint" style={{ margin: '2px 0' }}>{map ? `${si(map.f, 'Hz')} · ${map.max.toFixed(0)} dBµA/m max · ${L('support', 'support')} ${sub === 'cu' ? L('cuivré', 'copper') : L('à bandes', 'strip')}` : on ? L('Aucun courant variable : ajoutez un NE555, une carte ou le générateur.', 'No varying current: add a 555, a board or the generator.') : L('Lancez la simulation (▶).', 'Run the simulation (▶).')}</p>
        <button onClick={() => setProbing('nf')}>📍 {L('Poser la sonde', 'Place the probe')}</button></>}
      <p className="hint" style={{ margin: '6px 0 0' }}>{x.inst_note}</p></div>}
    {selPart && sd && <div className="card"><div className="row">
      <div><label>{t.ed_label}</label><input value={selPart.label} onChange={e => patch(selPart.id, p => ({ ...p, label: e.target.value }))} /></div>
      <button disabled={!canRotate} onClick={rotate}>⟳ {t.ed_rotate}</button>
      <PartFields t={t} part={selPart} patch={f => patch(selPart.id, f)} />
      <Demo circuit={circuit} part={selPart} commit={commit} />
      <button onClick={del}>🗑 {t.ed_delete}</button></div>
      {selPart.type === 'potentiometer' && !on && <Knob p={selPart} turn={pos => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === selPart.id ? { ...p, props: { ...p.props, pos } } : p) })} />}
      {selPart.type === 'npn' && <p style={{ margin: '6px 0 0' }}>{selPart.props.model} : {[...npnOf(selPart).order].map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}
      {selPart.type === 'relay' && <p className="warn" style={{ margin: '6px 0 0' }}>⚠ {t.pcb_mains}</p>}
      {icOf(selPart) && <p style={{ margin: '6px 0 0' }}>{icOf(selPart)!.names.map((n, i) => `${i + 1} ${n}`).join(' · ')}</p>}</div>}
    {selWire && <div className="card"><div className="row" style={{ marginBottom: 6 }}><strong style={{ flex: 1 }}>{x.wire_color}</strong><button onClick={del}>🗑 {t.ed_delete}</button></div>
      <ColorPicker x={x} swatches={WIRE_COLORS} value={jumpers.find(j => j.w.id === selWire.id)?.col ?? '#f08a24'} onChange={c => commit({ ...circuit, wires: circuit.wires.map(w => w.id === selWire.id ? { ...w, color: c } : w) })} />
      {selWire.color && <button style={{ marginTop: 6 }} onClick={() => commit({ ...circuit, wires: circuit.wires.map(w => w.id === selWire.id ? { ...w, color: undefined } : w) })}>↺ {x.col_auto}</button>}
      {d3 && <label>{L('Hauteur du fil', 'Wire height')}<input type="range" min={0.3} max={3} step={0.1} value={selWire.lift ?? 1} onPointerDown={() => { hist.push(); }} onChange={e => setWire(selWire.id, w => ({ ...w, lift: +e.target.value }))} /></label>}
      <div className="row" style={{ marginTop: 6, gap: 6 }}><button onClick={() => reshape(selWire, true)}>{L('Tendre au plus court', 'Shortest, straight')}</button><button disabled={selWire.points.length < 3 && selWire.lift === undefined} onClick={() => reshape(selWire, false)}>{L('Tracé automatique', 'Automatic route')}</button></div>
      <p className="hint" style={{ margin: '6px 0 0' }}>{L('Tirez le fil pour l’écarter, ses bouts pour changer de trou. Double-clic sur un point : le retirer.', 'Drag the wire to pull it aside, its ends to change hole. Double-click a point to remove it.')}</p></div>}
    {on && res && <div className="card" role="status">{circuit.parts.some(p => p.type === 'button') && <p style={{ margin: '0 0 6px' }}>{t.sim_press}</p>}{circuit.parts.filter(p => SENSORS[p.type]?.inputs.length && !(sel?.k === 'part' && sel.id === p.id)).map(p => <SensorFields key={p.id} part={p} patch={f => setCircuit({ ...circuit, parts: circuit.parts.map(q => q.id === p.id ? f(q) : q) })} />)}{circuit.parts.filter(p => p.type === 'potentiometer').map(q => <Knob key={q.id} p={q} turn={pos => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === q.id ? { ...p, props: { ...p.props, pos } } : p) })} />)}{res.warnings.map((w, i) => <p key={i} className="warn">⚠ {tr(w)}</p>)}<p style={{ margin: 0 }}>{Object.entries(res.sol.iElem).map(([k, i]) => `${k}: ${fmt(Math.abs(i), 'A')}`).join(' · ')}</p></div>}
    {!sel && <Project t={t} circuit={circuit} setCircuit={setCircuit} />}
    <p className="hint">{sub === 'cu' ? L('Plaque cuivrée : chaque plot est isolé, il faut un fil pour relier deux pattes ; les rails − forment le plan de masse. Le même montage doit fonctionner comme sur la plaque à bandes : la différence est en CEM (boutons « Carte CEM » et « Analyse »).', 'Copper board: every pad is isolated, so two legs need a wire to be joined; the − rails form the ground plane. The same circuit must work as on the strip breadboard: the difference is in EMC (the “EMC map” and “Analysis” buttons).') : t.bb_note}</p>
    </aside>
  </div>;
}
const holeLabel = (h: string) => { const [c, r, , k] = h.split(':'); return c === 'm' ? k.slice(k.indexOf('.') + 1) : `${+c + 1}${r.length === 1 ? r.toUpperCase() : r.replace('-', '−')}`; };
