// Onglet « Sondes » : choisir une sonde de champ proche, balayer la carte, lister les points les plus émissifs ou les plus sensibles à une injection.
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { SIZES, holeXY, partPins, syncBoard, type Sub } from '../core/breadboard';
import { dBuV, si } from '../core/emc';
import { PROBES, eSources, harmonicNear, hotSpots, injection, probeLevel, probeOf, type Cell, type Probe } from '../core/probes';
import type { Netlist } from '../sim/netlist';
import type { Bench, EmcData } from './Analysis';

const FREQS = [0, 1e5, 1e6, 1e7, 3e7, 1e8, 3e8]; // 0 : fondamentale
const FLOOR = -10; // plancher de bruit de l'analyseur, dBµV à 9 kHz

const Icon = ({ p }: { p: Probe }) => { const R = p.id === 'e' || p.id === 'hv' ? 0 : 4 + Math.sqrt(p.r) * 2.6; return <svg viewBox="0 0 44 60" width={36} height={50} aria-hidden="true">
  <rect x={17} y={28} width={10} height={28} rx={2} fill="#16181c" /><rect x={18} y={55} width={8} height={5} fill="#d4a53a" />
  {R ? <circle cx={22} cy={30 - R} r={R - 2} fill="none" stroke="#1d6fb8" strokeWidth={4} /> : p.id === 'e' ? <><rect x={19} y={14} width={6} height={16} fill="#1d6fb8" /><path d="M22 14V4" stroke="#c9ced6" strokeWidth={2} /></> : <><rect x={20} y={8} width={4} height={22} fill="#1d6fb8" /><circle cx={22} cy={12} r={5} fill="none" stroke="#c9ced6" strokeWidth={2} /></>}</svg>; };

export default function Probes({ T, circuit, B, setB, emc, nl, sub, toSpectrum }: { T: (a: string, b: string) => string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; emc: EmcData | null; nl: Netlist | null; sub: Sub; toSpectrum: () => void }) {
  const pr = probeOf(B.probe), h = B.ph ?? 3, tr = B.tr ?? 20e-9, mode = B.pmode ?? 'em', freq = B.pf ?? 1e6, rbw = B.rbw ?? 9000, finj = B.fi ?? 1e7;
  syncBoard(circuit); const W = SIZES[B.size ?? 'half'] * 100; const [px, py] = B.nf ?? [1500, 700];
  const [ref, setRef] = useState<{ v: number; at: string } | null>(null);
  const eSrc = useMemo(() => emc?.cap && nl ? eSources(circuit, nl, emc.cap) : [], [circuit, nl, emc]);
  const srcs = pr.kind === 'H' ? emc?.srcs ?? [] : eSrc;
  const scan = useMemo(() => {
    let cells: Cell[] = [], f = 0, n = 0;
    if (mode === 'imm') { if (nl) { try { cells = injection(circuit, nl, finj, h); f = finj; } catch { /* matrice singulière : pas de résultat */ } } }
    else if (emc?.f0 && srcs.length) { n = harmonicNear(emc.f0, freq, srcs, tr); f = n * emc.f0; for (let c = 0; c < W / 100; c++) for (let y = -100; y <= 1700; y += 100) cells.push({ x: c * 100, y, v: probeLevel(pr, srcs, c * 100, y, h, emc.f0, n, tr, sub, rbw) }); }
    const seen = mode === 'imm' ? cells : cells.filter(q => dBuV(q.v) >= FLOOR);
    const max = Math.max(0, ...seen.map(q => q.v)); return { cells: seen, max, f, n, hot: hotSpots(circuit, seen) };
  }, [mode, circuit, nl, emc, srcs, pr, h, tr, freq, finj, sub, W, rbw]);
  const here = mode === 'em' && scan.n ? probeLevel(pr, srcs, px, py, h, emc!.f0, scan.n, tr, sub, rbw) : 0;
  const shown = (v: number) => mode === 'imm' ? si(v, 'V') : (dBuV(v) < FLOOR ? T('sous le bruit', 'below noise') : dBuV(v).toFixed(1) + ' dBµV');
  const pins = useMemo(() => circuit.parts.map(p => ({ label: p.label, at: partPins(p).filter(q => q.hole).map(q => holeXY(q.hole!)) })).filter(p => p.at.length), [circuit]);
  const move = (e: React.PointerEvent<SVGSVGElement>) => { const m = e.currentTarget.getScreenCTM(); if (!m) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); setB({ nf: [Math.round(q.x / 50) * 50, Math.round(q.y / 50) * 50] }); };
  const range = mode === 'imm' ? 0.02 : 0.01; // étendue des couleurs : 34 ou 40 dB sous le maximum
  const col = (v: number) => { const k = Math.max(0, Math.min(1, Math.log(v / (scan.max * range)) / Math.log(1 / range))); return { fill: `hsl(${240 - 240 * k} 90% 50%)`, k }; };
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`-200 -300 ${W + 300} 2200`} className="anal-svg" onPointerDown={move} role="img" aria-label={T('Carte de balayage de la plaque', 'Board scan map')} style={{ cursor: 'crosshair' }}>
        <rect x={-200} y={-300} width={W + 300} height={2200} rx={40} fill="#0a0c0f" /><rect x={-80} y={-160} width={W + 60} height={1920} rx={30} fill="#14212a" stroke="#24475a" strokeWidth={6} />
        {scan.max > 0 && scan.cells.map((q, i) => { const c = col(q.v); if (c.k <= 0) return null; return mode === 'imm' ? <circle key={i} cx={q.x} cy={q.y} r={55 + 45 * c.k} fill={c.fill} opacity={0.3 + 0.45 * c.k} /> : <rect key={i} x={q.x - 50} y={q.y - 50} width={100} height={100} fill={c.fill} opacity={0.15 + 0.6 * c.k} />; })}
        {pins.map(p => <g key={p.label} pointerEvents="none">{p.at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20} fill="#e8ebf2" />)}<text x={p.at.reduce((s, q) => s + q[0], 0) / p.at.length} y={p.at.reduce((s, q) => s + q[1], 0) / p.at.length - 45} textAnchor="middle" fontSize={80} fontWeight={700} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke">{p.label}</text></g>)}
        {scan.hot.map((q, i) => <g key={i} pointerEvents="none"><circle cx={q.x} cy={q.y} r={75} fill="none" stroke="#fff" strokeWidth={12} /><text x={q.x + 85} y={q.y + 100} fontSize={90} fontWeight={800} fill="#fff" stroke="#000" strokeWidth={16} paintOrder="stroke">{i + 1}</text></g>)}
        <g pointerEvents="none" stroke="#4fd8ff" fill="none" strokeWidth={14}><circle cx={px} cy={py} r={Math.max(30, pr.r / 0.0254)} /><path d={`M${px - 60} ${py}H${px + 60}M${px} ${py - 60}V${py + 60}`} /></g>
      </svg>
      <p className="hint">{mode === 'imm' ? T('Rouge : broches où une perturbation injectée crée la plus forte tension parasite. Cliquez pour déplacer la sonde.', 'Red: pins where an injected disturbance creates the highest noise voltage. Click to move the probe.') : T('Rouge : signal le plus fort capté par la sonde. Cliquez pour déplacer la sonde.', 'Red: strongest signal picked up by the probe. Click to move the probe.')}</p>
      <p className="hint">{T('Modèle pédagogique : il classe les points et compare avant/après, il ne mesure pas la conformité.', 'Teaching model: it ranks points and compares before/after, it does not measure compliance.')}</p>
    </div>
    <div className="anal-side">
      <div className="seg" role="group" aria-label={T('Recherche', 'Search')}><button aria-pressed={mode === 'em'} onClick={() => { setB({ pmode: 'em' }); setRef(null); }}>{T('Émission', 'Emission')}</button><button aria-pressed={mode === 'imm'} onClick={() => { setB({ pmode: 'imm', probe: 'e' }); setRef(null); }}>{T('Sensibilité', 'Susceptibility')}</button></div>
      {mode === 'em' ? <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>{PROBES.map(p => <button key={p.id} aria-pressed={p.id === pr.id} title={T(p.fr, p.en)} aria-label={T(p.fr, p.en)} onClick={() => { setB({ probe: p.id }); setRef(null); }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 4 }}><Icon p={p} /><small>{p.id === 'e' ? 'E' : p.id === 'hv' ? 'H ⊥' : `H ${p.r * 2} mm`}</small></button>)}</div>
        <p style={{ margin: 0 }}><b>{T(pr.fr, pr.en)}</b><br /><span className="hint">{T(pr.useFr, pr.useEn)}</span></p>
        <label className="anal-f">{T('Fréquence cherchée', 'Target frequency')}<select value={freq} onChange={e => { setB({ pf: +e.target.value }); setRef(null); }}>{FREQS.map(v => <option key={v} value={v}>{v ? si(v, 'Hz') : T('Fondamentale', 'Fundamental')}</option>)}</select></label>
      </> : <label className="anal-f">{T('Fréquence injectée', 'Injected frequency')}<select value={finj} onChange={e => setB({ fi: +e.target.value })}>{[1.5e5, 1e6, 1e7, 3e7, 8e7].map(v => <option key={v} value={v}>{si(v, 'Hz')}</option>)}</select></label>}
      <label className="anal-f">{T('Hauteur de la sonde (mm)', 'Probe height (mm)')}<span><input type="range" min={1} max={30} value={h} onChange={e => setB({ ph: +e.target.value })} />{h} mm</span></label>
      {mode === 'em' && !emc?.cap && <p className="warn">{T('Lancez la simulation (▶) avec un montage qui commute (NE555, carte ou générateur).', 'Run the simulation (▶) with a circuit that switches (555, board or generator).')}</p>}
      {mode === 'em' && scan.n > 0 && !scan.hot.length && <p className="warn">{T('Rien au-dessus du bruit à cette fréquence : la carte n\'y rayonne presque pas. Essayez la fondamentale, une boucle plus grande ou un signal plus rapide.', 'Nothing above the noise at this frequency: this board barely radiates there. Try the fundamental, a larger loop or a faster signal.')}</p>}
      {scan.hot.length > 0 && <><p style={{ margin: 0 }}><b>{T('Points à corriger en premier', 'Points to fix first')}</b> · {si(scan.f, 'Hz')}{mode === 'imm' && <> · 10 V</>}</p>
        <table className="anal-t"><thead><tr><th>#</th><th>{T('Près de', 'Near')}</th><th>{T('Niveau', 'Level')}</th></tr></thead><tbody>{scan.hot.map((q, i) => <tr key={i} onClick={() => setB({ nf: [q.x, q.y] })} style={{ cursor: 'pointer' }}><th>{i + 1}</th><td>{q.part}</td><td>{shown(q.v)}</td></tr>)}</tbody></table></>}
      {mode === 'em' && here > 0 && <>
        <p style={{ margin: 0 }}>{T('Sous la sonde', 'Under the probe')} : <b>{shown(here)}</b>{ref && <> · {T('écart', 'difference')} <b>{(dBuV(here) - ref.v).toFixed(1)} dB</b> ({ref.at})</>}</p>
        <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}><button onClick={() => setRef({ v: dBuV(here), at: si(scan.f, 'Hz') })}>{T('Mémoriser (avant correction)', 'Store (before the fix)')}</button><button onClick={toSpectrum}>{T('📡 Voir le spectre ici', '📡 See the spectrum here')}</button></div></>}
    </div></div>;
}
