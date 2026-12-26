import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit, Part, Wire } from '../core/circuit';
import { stripGen } from '../core/sync';
import { xt } from './xt';
import type { Lang } from '../i18n';
import { FOOT, TRACK_W, mountHoles, pcbKey, VIA_D, VIA_DRILL, autoPlace, autoRoute as autoRoute_, boardOf, drc, fitBoard, hasFoot, pads, planeFaces, planeNet, polarity, PLANE_EDGE, ratsnest, schNet, stitchVias, THERMAL_GAP, THERMAL_W, tracks, unstitch, viasOf } from '../core/pcb';
import { cemCheck } from '../core/cem';
import type { Dict } from '../i18n';
import { NextStep, Project, useKeys, useZoom, useHistory, HistoryButtons, LayoutButtons } from './bench';
import { tr } from '../core/errLang';

type Pt = [number, number];
const g = (n: number, s: number) => Math.round(n / s) * s;
const save = (name: string, data: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

const Pcb3D = lazy(() => import('./Pcb3D'));
export default function Pcb({ t, lang, auto, circuit, setCircuit }: { t: Dict; lang: Lang; auto: boolean; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const x = xt(lang); const [dim, setDim] = useState<'2d' | '3d'>('2d'); const [autoRoute, setAutoRoute] = useState(() => { try { return localStorage.getItem('electronmouvement.autoroute') !== '0'; } catch { return true; } });
  const [sel, setSel] = useState<{ k: 'part' | 'wire' | 'via'; id: number } | null>(null); const [layer, setLayer] = useState<'F' | 'B'>('F');
  const [mode, setMode] = useState<'move' | 'trace' | 'gvia'>('move'); const [draft, setDraft] = useState<Pt[]>([]); const [msgs, setMsgs] = useState<{ ok: boolean; m: string }[] | null>(null);
  const svg = useRef<SVGSVGElement>(null); const drag = useRef<{ id: number; dx: number; dy: number; moved?: boolean } | null>(null);
  const B = boardOf(circuit); const P = useMemo(() => pads(circuit), [circuit]); const rats = useMemo(() => ratsnest(circuit), [circuit]);
  const hist = useHistory(circuit, c => { setCircuit(c); setMsgs(null); });
  const commit = (c: Circuit, keep = false) => { hist.push(); setCircuit(c); if (!keep) setMsgs(null); };
  const toLocal = (e: React.PointerEvent): Pt => { const s = svg.current!; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const snapPt = (p: Pt): Pt => { const n = P.find(q => Math.hypot(q.x - p[0], q.y - p[1]) < 45); return n ? [n.x, n.y] : [g(p[0], 25), g(p[1], 25)]; };
  const unplaced = circuit.parts.filter(p => hasFoot(p) && !p.views.pcb).length;
  const finish = (pts: Pt[]) => { if (pts.length >= 2) { const w: Wire = { id: circuit.nextId, view: 'pcb', points: pts, layer, width: TRACK_W }; commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); } setDraft([]); };
  const addVia = () => {
    const p = draft[draft.length - 1]; if (!p) return; const wires = [...circuit.wires]; let id = circuit.nextId;
    if (draft.length >= 2) wires.push({ id: id++, view: 'pcb', points: draft, layer, width: TRACK_W });
    commit({ ...circuit, nextId: id + 1, wires, vias: [...viasOf(circuit), { id, x: p[0], y: p[1] }] }); setLayer(layer === 'F' ? 'B' : 'F'); setDraft([p]);
  };
  const addGndVia = ([x, y]: Pt) => { if (viasOf(circuit).some(v => Math.hypot(v.x - x, v.y - y) < VIA_D) || P.some(q => Math.hypot(q.x - x, q.y - y) < (q.d + VIA_D) / 2)) return; commit({ ...circuit, nextId: circuit.nextId + 1, vias: [...viasOf(circuit), { id: circuit.nextId, x, y, gnd: true }] }); };
  const canGndVia = !!B.plane && !!planeNet(circuit);
  const canStitch = B.plane === 'FB' && !!planeNet(circuit) && P.length > 0;
  const stitch = () => { const r = stitchVias(circuit); commit(r.circuit, true); setMsgs([{ ok: r.added > 0, m: `${t.pcb_stitched}: ${r.added}` }]); };
  const tapBoard = (e: React.PointerEvent) => {
    if (mode === 'gvia' && canGndVia) { const [x, y] = toLocal(e); return addGndVia([g(x, 25), g(y, 25)]); }
    if (mode !== 'trace') { setSel(null); return; } const p = snapPt(toLocal(e)); const last = draft[draft.length - 1];
    if (!last) return setDraft([p]);
    const el: Pt[] = last[0] === p[0] || last[1] === p[1] ? [p] : [[p[0], last[1]], p]; const pts = [...draft, ...el];
    if (P.some(q => q.x === p[0] && q.y === p[1])) finish(pts); else setDraft(pts);
  };
  const down = (e: React.PointerEvent, p: Part) => { if (mode !== 'move') return; e.stopPropagation(); setSel({ k: 'part', id: p.id }); const [x, y] = toLocal(e); const at = p.views.pcb!.at; drag.current = { id: p.id, dx: x - at[0], dy: y - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [x, y] = toLocal(e); const to: Pt = [g(x - d.dx, 50), g(y - d.dy, 50)];
    if (!d.moved) { const at = circuit.parts.find(p => p.id === d.id)?.views.pcb?.at; if (at && at[0] === to[0] && at[1] === to[1]) return; d.moved = true; hist.push(); } // un simple clic n'entre pas dans l'historique
    setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, pcb: { ...p.views.pcb!, at: to, auto: false } } } : p) }); };
  const del = () => { if (!sel) return; commit(sel.k === 'via' ? { ...circuit, vias: viasOf(circuit).filter(v => v.id !== sel.id) } : sel.k === 'part' ? { ...circuit, parts: circuit.parts.filter(p => p.id !== sel.id), wires: circuit.wires.filter(w => w.from?.part !== sel.id && w.to?.part !== sel.id) } : { ...circuit, wires: circuit.wires.filter(w => w.id !== sel.id) }); setSel(null); };
  const flip = (id: number) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? { ...p, views: { ...p.views, pcb: { ...p.views.pcb!, flip: !p.views.pcb!.flip } } } : p) });
  const rotate = (id: number) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? { ...p, views: { ...p.views, pcb: { ...p.views.pcb!, rot: (((p.views.pcb!.rot ?? 0) + 90) % 360) } } } : p) });
  const doDrc = () => { const m = drc(circuit); setMsgs(m.length ? m.map(x => ({ ok: false, m: x })) : [{ ok: true, m: t.pcb_ok }]); };
  const doCem = () => { const m = cemCheck(circuit, t); setMsgs([...(m.length ? m.map(x => ({ ok: false, m: x })) : [{ ok: true, m: t.pcb_cem_ok }]), { ok: false, m: t.pcb_cem_note }]); };
  const place = () => commit(fitBoard(autoPlace(circuit)));
  const route = () => { const r = autoRoute_(circuit); commit(r.circuit, true); setMsgs([{ ok: r.failed === 0, m: `${t.pcb_routed}: ${r.routed} · ${t.pcb_failed}: ${r.failed} · ${t.pcb_vias}: ${r.vias}` }]); };
  const gerber = async () => { const m = await import('../export/gerber'); const z = m.zip(m.gerberFiles(circuit)); save((circuit.title || 'circuit') + '-gerber.zip', z as unknown as BlobPart, 'application/zip'); };
  const kpcb = async () => { const m = await import('../export/kicadpcb'); save((circuit.title || 'circuit') + '.kicad_pcb', m.exportKicadPcb(circuit), 'text/plain'); };
  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined;
  const setBoard = (k: 'w' | 'h', mmv: string) => { const v = Math.max(500, Math.round(parseFloat(mmv) / 0.0254 / 100) * 100); if (v > 0) commit({ ...circuit, board: { ...B, [k]: v, custom: true } }); };
  const setHoles = (on: boolean) => commit({ ...circuit, board: { ...B, holes: on || undefined } });
  const setPlane = (v: string) => commit({ ...(v === 'FB' ? circuit : unstitch(circuit)), board: { ...B, plane: v === 'F' || v === 'B' || v === 'FB' ? v : undefined } });
  const zm = useZoom(`-100 -100 ${B.w + 200} ${B.h + 200}`, svg);
  
  useKeys({ del, undo: hist.back, redo: hist.forward, rotate: () => { if (sel?.k === 'part') rotate(sel.id); } });
  // Routage automatique : dès que la géométrie ou les liaisons changent, les pistes posées par le routeur sont refaites (celles tracées à la main restent).
  useEffect(() => {
    const key = pcbKey(circuit); if (circuit.pcbKey === key || drag.current) return;
    const h = setTimeout(() => { let c = stripGen(circuit); let note: string | null = null, failed = 0;
      if (auto && autoRoute && ratsnest(c).length && P.length <= 90) { const r = autoRoute_(c); c = r.circuit; failed = r.failed; note = `${t.pcb_routed}: ${r.routed} · ${t.pcb_failed}: ${r.failed} · ${t.pcb_vias}: ${r.vias}`; }
      setCircuit({ ...c, pcbKey: pcbKey(c) }); if (note) setMsgs([{ ok: failed === 0, m: note }]); }, 450);
    return () => clearTimeout(h);
  }, [circuit, auto, autoRoute]);
  const col = (l?: string) => l === 'B' ? '#3b82f6' : '#e5484d';
  const gndPads = useMemo(() => { const gn = planeNet(circuit); if (!boardOf(circuit).plane || !gn) return []; const net = schNet(circuit); return pads(circuit).filter(q => net(q.key) === gn); }, [circuit]);

  return <div className="bench">
    <div className="tools">
      <div className="seg" role="group" aria-label="2D/3D"><button aria-pressed={dim === '2d'} onClick={() => setDim('2d')}>2D</button><button aria-pressed={dim === '3d'} onClick={() => setDim('3d')}>3D</button></div>
      <button onClick={place} disabled={!unplaced && circuit.board !== undefined}>{t.pcb_place}{unplaced ? ` (${unplaced})` : ''}</button>
      <button onClick={route} disabled={!rats.length}>{t.pcb_route}{rats.length ? ` (${rats.length})` : ''}</button>
      <button onClick={doDrc}>{t.pcb_drc}</button>
      <button onClick={doCem} disabled={!P.length}>{t.pcb_cem}</button>
      <HistoryButtons t={t} h={hist} />
      <span className="gap" />
      <button onClick={gerber} disabled={!P.length}>{t.pcb_gerber}</button><button onClick={kpcb} disabled={!P.length}>{t.pcb_kpcb}</button>
      <LayoutButtons />
    </div>
    <aside className="left">
      <button aria-pressed={mode === 'trace'} className={mode === 'trace' ? 'p' : ''} onClick={() => { setMode(mode === 'trace' ? 'move' : 'trace'); setDraft([]); }}>✎ {t.pcb_trace}</button>
      <select aria-label={t.pcb_layer} value={layer} onChange={e => setLayer(e.target.value as 'F' | 'B')}><option value="F">F.Cu ({t.pcb_top})</option><option value="B">B.Cu ({t.pcb_bottom})</option></select>
      {draft.length > 0 && <><button onClick={addVia}>{t.pcb_via}</button><button onClick={() => finish(draft)}>{t.pcb_finish}</button><button onClick={() => setDraft([])}>✕</button></>}
      <label>{t.pcb_plane}<select value={B.plane ?? ''} disabled={!planeNet(circuit)} onChange={e => setPlane(e.target.value)}><option value="">—</option><option value="F">F.Cu</option><option value="B">B.Cu</option><option value="FB">F.Cu + B.Cu</option></select></label>
      <button aria-pressed={mode === 'gvia' && canGndVia} className={mode === 'gvia' && canGndVia ? 'p' : ''} disabled={!canGndVia} onClick={() => { setMode(mode === 'gvia' ? 'move' : 'gvia'); setDraft([]); }}>⏚ {t.pcb_gvia}</button>
      <button disabled={!canStitch} title={t.pcb_stitch_hint} onClick={stitch}>⁙ {t.pcb_stitch}</button>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={!!B.holes} onChange={e => setHoles(e.target.checked)} />{x.holes}</label>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={autoRoute} onChange={e => { setAutoRoute(e.target.checked); try { localStorage.setItem('electronmouvement.autoroute', e.target.checked ? '1' : '0'); } catch { /* */ } }} />{x.autoroute}</label>
      <label>{t.pcb_w}<input defaultValue={+(B.w * 0.0254).toFixed(1)} key={'w' + B.w} onBlur={e => setBoard('w', e.target.value)} /></label>
      <label>{t.pcb_h}<input defaultValue={+(B.h * 0.0254).toFixed(1)} key={'h' + B.h} onBlur={e => setBoard('h', e.target.value)} /></label>
    </aside>
    <div className="work">
    {dim === '3d' && <Suspense fallback={<p style={{ padding: 16 }}>…</p>}><Pcb3D circuit={circuit} x={x} /></Suspense>}
    <svg ref={svg} className="canvas" style={dim === '3d' ? { display: 'none' } : undefined} viewBox={zm.viewBox} onPointerMove={e => { move(e); if (!drag.current) zm.pan(e); }} onPointerUp={() => { drag.current = null; zm.end(); }} onPointerDown={e => { tapBoard(e); if (mode === 'move') zm.start(e); }} role="img" aria-label={t.view_pcb}>
      <rect x={0} y={0} width={B.w} height={B.h} rx={20} fill="#0e3b2f" stroke="#e8d24a" strokeWidth={8} />
      <defs><pattern id="pg" width={100} height={100} patternUnits="userSpaceOnUse"><circle r={3} fill="#ffffff22" /></pattern></defs><rect width={B.w} height={B.h} fill="url(#pg)" pointerEvents="none" />
      {planeFaces(B).map(f => <rect key={f} x={PLANE_EDGE} y={PLANE_EDGE} width={B.w - 2 * PLANE_EDGE} height={B.h - 2 * PLANE_EDGE} fill={col(f)} fillOpacity={0.16} pointerEvents="none" />)}
      {tracks(circuit).map(w => <g key={w.id} onPointerDown={e => { if (mode !== 'move') return; e.stopPropagation(); setSel({ k: 'wire', id: w.id }); }}>
        <polyline points={w.points.join(' ')} fill="none" stroke="transparent" strokeWidth={50} /><polyline points={w.points.join(' ')} fill="none" stroke={sel?.k === 'wire' && sel.id === w.id ? '#fff' : col(w.layer)} strokeOpacity={w.layer === 'B' ? 0.75 : 0.9} strokeWidth={w.width ?? TRACK_W} strokeLinecap="round" strokeLinejoin="round" /></g>)}
      {draft.length > 0 && <polyline points={draft.join(' ')} fill="none" stroke={col(layer)} strokeWidth={TRACK_W} strokeDasharray="20 12" strokeLinecap="round" />}
      {circuit.parts.map(p => { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) return null; const s = sel?.k === 'part' && sel.id === p.id;
        return <g key={p.id} transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0})`} onPointerDown={e => down(e, p)} style={{ cursor: mode === 'move' ? 'grab' : 'crosshair' }}>
          {f.body.kind === 'rect' ? <rect x={-f.body.w / 2} y={-f.body.h / 2} width={f.body.w} height={f.body.h} fill="#ffffff10" stroke={s ? '#fff' : v.flip ? '#6fb3ff' : '#e8f0ff'} strokeWidth={8} strokeDasharray={v.flip ? '24 14' : undefined} /> : <circle r={f.body.r} fill="#ffffff10" stroke={s ? '#fff' : v.flip ? '#6fb3ff' : '#e8f0ff'} strokeWidth={8} strokeDasharray={v.flip ? '24 14' : undefined} />}
          {f.mark && <polyline points={f.mark.map(([a, b]) => [v.flip ? -a : a, b]).join(' ')} fill="none" stroke={s ? '#fff' : v.flip ? '#6fb3ff' : '#e8f0ff'} strokeWidth={8} />}
          {polarity(circuit, p).map((m, i) => <polyline key={i} points={m.map(([a, b]) => [v.flip ? -a : a, b]).join(' ')} fill="none" stroke={s ? '#fff' : v.flip ? '#6fb3ff' : '#e8f0ff'} strokeWidth={8} />)}
          <g transform={`rotate(${-(v.rot ?? 0)})`}><text y={-(f.body.kind === 'rect' ? f.body.h / 2 : f.body.r) - 25} textAnchor="middle" fontSize={56} fontWeight={700} fill="#e8f0ff" pointerEvents="none">{p.label}</text></g></g>; })}
      {viasOf(circuit).map(v => <g key={v.id} onPointerDown={e => { if (mode !== 'move') return; e.stopPropagation(); setSel({ k: 'via', id: v.id }); }}><circle cx={v.x} cy={v.y} r={VIA_D / 2} fill={sel?.k === 'via' && sel.id === v.id ? '#fff' : '#d4a72c'} stroke={v.gnd && B.plane ? col(B.plane) : '#8a6a10'} strokeWidth={v.gnd && B.plane ? 8 : 3} /><circle cx={v.x} cy={v.y} r={VIA_DRILL / 2} fill="#0e3b2f" /></g>)}
      {gndPads.map(q => { const O = q.d / 2 + THERMAL_GAP; return <g key={'th' + q.key} pointerEvents="none"><circle cx={q.x} cy={q.y} r={O} fill="#0e3b2f" /><path d={`M${q.x - O} ${q.y}H${q.x + O}M${q.x} ${q.y - O}V${q.y + O}`} stroke={col(B.plane![0])} strokeWidth={THERMAL_W} /></g>; })}
      {mountHoles(B).map((h, i) => <g key={'mh' + i} pointerEvents="none"><circle cx={h.x} cy={h.y} r={h.d / 2 + 30} fill="none" stroke="#e8f0ff" strokeWidth={6} strokeDasharray="10 8" /><circle cx={h.x} cy={h.y} r={h.d / 2} fill="#0b1a14" stroke="#d4a72c" strokeWidth={5} /></g>)}
      {P.map(q => <g key={q.key} pointerEvents="none"><circle cx={q.x} cy={q.y} r={q.d / 2} fill="#d4a72c" /><circle cx={q.x} cy={q.y} r={q.drill / 2} fill="#0e3b2f" /></g>)}
      {rats.map((r, i) => <line key={i} x1={r.a.x} y1={r.a.y} x2={r.b.x} y2={r.b.y} stroke="#ffe27a" strokeWidth={6} strokeDasharray="14 12" pointerEvents="none" />)}
    </svg>
    {zm.bar(t)}</div>
    <aside className="right">
    <NextStep t={t} circuit={circuit} view="pcb" run={a => a === 'place' ? place() : a === 'route' ? route() : a === 'drc' ? doDrc() : gerber()} />
    {selPart && <div className="card"><div className="row"><strong>{selPart.label}</strong><button onClick={() => rotate(selPart.id)}>⟳ {t.ed_rotate}</button><button aria-pressed={!!selPart.views.pcb?.flip} onClick={() => flip(selPart.id)}>⇋ {t.pcb_flip}</button><button onClick={del}>🗑 {t.ed_delete}</button></div></div>}
    {(sel?.k === 'wire' || sel?.k === 'via') && <div className="card"><button onClick={del}>🗑 {t.ed_delete}</button></div>}
    {msgs && <div className="card" role="status">{msgs.map((x, i) => <p key={i} className={x.ok ? '' : 'warn'} style={{ margin: '2px 0' }}>{x.ok ? '✓ ' : '⚠ '}{tr(x.m)}</p>)}</div>}
    {!sel && <Project t={t} circuit={circuit} setCircuit={setCircuit} />}
    {circuit.parts.some(p => p.type === 'relay') && <p className="warn" style={{ margin: '4px 0' }}>⚠ {t.pcb_mains}</p>}
    <p className="hint">{t.pcb_note}</p>
    </aside>
  </div>;
}
