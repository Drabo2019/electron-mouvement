// Fenêtre d'analyse de la plaque d'essai : grand oscilloscope (curseurs, mesures, FFT), analyseur de spectre CEM, comparaison des supports, guide des équipements.
import Salon from './Salon';
import AnalysisFrame from './AnalysisFrame';
import type { Lang } from '../i18n';
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { pinAtHole, type Size, type Sub } from '../core/breadboard';
import { LIMITS, SUBS, analyze, decoupling, leak, limitAt, lines, measure, report, si, spectrum, trace, type Line, type Sig, type Src } from '../core/emc';
import { PROBES, eSources, probeLines, probeOf, type ProbeId } from '../core/probes';
import Probes from './Probes';
import { GEAR, TIERS, TIPS, type Tier } from '../core/emcgear';
import { capture, column, type Cap, type Gen } from '../sim/capture';
import type { Netlist } from '../sim/netlist';
import { pick as tx, bt } from './bt';
import { ScopeScreen, type DmmMode, type Trace } from './Instruments';
import SignalTab from './Signal';
import ThermalTab, { type Heat } from './Thermal';
import type { PalId } from '../core/thermal';

export interface Bench {
  ipos?: Record<string, [number, number]>; ilim?: number; psu?: boolean; dmm?: boolean; scope?: boolean; gen?: boolean; sa?: boolean; map?: boolean; red?: string; black?: string; ch1?: string; ch2?: string; tdiv?: number;
  size?: Size; sub?: Sub; dmode?: DmmMode; v1?: number; v2?: number; x1?: boolean; x2?: boolean; cp1?: 'dc' | 'ac' | 'gnd'; cp2?: 'dc' | 'ac' | 'gnd'; trig?: 'auto' | 'ch1' | 'ch2' | 'off'; tlev?: number;
  wave?: Gen['wave']; gf?: number; gamp?: number; goff?: number; genHole?: string; tr?: number; src?: 'lisn' | 'rf' | 'nf'; probe?: ProbeId; ph?: number; pmode?: 'em' | 'imm'; pf?: number; fi?: number; lim?: string; rbw?: number; det?: 'pk' | 'qp' | 'av'; fmin?: number; fmax?: number; nf?: [number, number]; mapn?: number;
  ir?: boolean; irov?: boolean; ta?: number; air?: 'still' | 'fan' | 'box'; tsec?: number; cam?: string; zoom?: number; ceps?: number; pal?: PalId; rlo?: number; rhi?: number; alarm?: number; spot?: [number, number]; // caméra thermique
}
export type ScopeData = { t: number[]; tr: (Trace & { zero: 'mid' | 'low' })[]; raw: (number[] | null)[]; trig?: { ch: number; level: number }; err: string };

// ─── Analyse du régime périodique : le circuit tourne assez longtemps pour qu'on y lise fréquence et courants ───
export interface EmcData { cap: Cap | null; T: number; sigs: Record<string, Sig>; f0: number; srcs: Src[]; bat?: string }
export function useEmc(circuit: Circuit, nl: Netlist | null, genF: number | undefined, enabled: boolean): EmcData | null {
  return useMemo(() => {
    if (!enabled || !nl) return null;
    const bat = circuit.parts.find(p => p.type === 'battery')?.label;
    try {
      for (const T of [...(genF ? [5 / genF] : []), 2e-6, 2e-5, 2e-4, 2e-3, 2e-2, 2e-1, 2, 20]) {
        const cap = capture(nl, T, 600, 300); const sigs: Record<string, Sig> = {}; for (const [l, i] of Object.entries(cap.i)) sigs[l] = analyze(cap.t, i, 1e-7);
        if (!Object.values(sigs).some(s => s.f0 * T >= 3 && s.f0 * T <= 120)) continue;
        const srcs: Src[] = []; let f0 = 0, best = 0;
        for (const p of circuit.parts) { const s = sigs[p.label], at = p.views.breadboard?.at; if (!s || !at || !s.f0) continue; srcs.push({ x: at[0], y: at[1], sig: s }); if (s.pp > best) { best = s.pp; f0 = s.f0; } }
        return { cap, T, sigs, f0, srcs, bat };
      }
    } catch { /* circuit non simulable : aucune donnée */ }
    return { cap: null, T: 0, sigs: {}, f0: 0, srcs: [], bat };
  }, [circuit, nl, genF, enabled]);
}

const col = { bb: '#e0a030', cu: '#3fb8c0' } as const;
const lg = (v: number, a: number, b: number, w: number) => (Math.log(v / a) / Math.log(b / a)) * w;
const Axis = ({ x0, y0, w, h, fa, fb, ya, yb, unit }: { x0: number; y0: number; w: number; h: number; fa: number; fb: number; ya: number; yb: number; unit: string }) => {
  const dec: number[] = []; for (let e = Math.floor(Math.log10(fa)); e <= Math.ceil(Math.log10(fb)); e++) for (const m of [1, 2, 5]) { const f = m * Math.pow(10, e); if (f >= fa && f <= fb) dec.push(f); }
  return <g fontSize={13} fill="#9aa3b2" fontFamily="ui-monospace,Consolas,monospace"><rect x={x0} y={y0} width={w} height={h} fill="#071016" stroke="#24475a" />
    {dec.map(f => <g key={f}><path d={`M${x0 + lg(f, fa, fb, w)} ${y0}V${y0 + h}`} stroke="#24475a" opacity={String(f)[0] === '1' ? 0.9 : 0.35} />{String(f)[0] !== '2' && <text x={x0 + lg(f, fa, fb, w)} y={y0 + h + 16} textAnchor="middle">{si(f, 'Hz')}</text>}</g>)}
    {Array.from({ length: 10 }, (_, i) => { const v = ya + (yb - ya) * i / 9; const yy = y0 + h - (h * i) / 9; return <g key={i}><path d={`M${x0} ${yy}H${x0 + w}`} stroke="#24475a" opacity={0.5} /><text x={x0 - 6} y={yy + 4} textAnchor="end">{Math.round(v)}</text></g>; })}
    <text x={x0} y={y0 - 6}>{unit}</text></g>;
};

export default function Analysis({ lang, circuit, B, setB, sc, emc, nl, tab, setTab, onClose, pick, on, heat, onProp }: { lang: string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; sc: ScopeData; emc: EmcData | null; nl: Netlist | null; tab: string; setTab: (t: string) => void; onClose: () => void; pick: () => void; on: boolean; heat: Heat | null; onProp: (id: number, k: string, v: string) => void }) {
  const T = (a: string, b: string) => tx(lang, a, b);
  const sub: Sub = B.sub ?? 'bb';
  const [aim, setAim] = useState(0);
  const tabs = [['scope', T('📈 Oscilloscope', '📈 Oscilloscope')], ['sa', T('📡 Analyseur CEM', '📡 EMC analyzer')], ['nf', T('🧲 Sondes', '🧲 Probes')], ['sig', T('🎛 Signal & bus', '🎛 Signal & bus')], ['ir', T('🌡 Caméra thermique', '🌡 Thermal camera')], ['par', T('⚖ Parasites', '⚖ Parasitics')], ['gear', T('🧰 Équipements', '🧰 Equipment')]] as const;
  const here = tabs.find(x => x[0] === tab);
  return <AnalysisFrame T={T} tabs={tabs} tab={tab} setTab={setTab} onClose={onClose} dockRequest={aim}
    help={here && <Salon key={tab} id={here[0]} name={here[1]} lang={lang as Lang} start />}>
    {tab === 'scope' && <ScopeTab T={T} B={B} setB={setB} sc={sc} />}
    {tab === 'sa' && <SaTab T={T} circuit={circuit} B={B} setB={setB} emc={emc} sub={sub} pick={() => { setAim(aim + 1); pick(); }} nl={nl} />}
    {tab === 'nf' && <Probes T={T} circuit={circuit} B={B} setB={setB} emc={emc} nl={nl} sub={sub} toSpectrum={() => { setB({ src: 'nf', lim: undefined, fmin: 1e6, fmax: 100e6 }); setTab('sa'); }} />}
    {tab === 'sig' && <SignalTab T={T} lang={lang} circuit={circuit} B={B} setB={setB} nl={nl} on={on} />}
    {tab === 'ir' && <ThermalTab T={T} lang={lang} B={B} setB={setB} heat={heat} on={on} circuit={circuit} onProp={onProp} />}
    {tab === 'par' && <ParTab T={T} circuit={circuit} B={B} setB={setB} sub={sub} />}
    {tab === 'gear' && <GearTab T={T} lang={lang} />}
  </AnalysisFrame>;
}

function Num({ label, value, set, step, min, unit }: { label: string; value: number; set: (v: number) => void; step?: number; min?: number; unit?: string }) {
  return <label className="anal-f">{label}<span><input type="number" value={value} step={step} min={min} onChange={e => { const v = +e.target.value; if (isFinite(v)) set(v); }} />{unit}</span></label>;
}

// ─── Oscilloscope en grand ───
function ScopeTab({ T, B, setB, sc }: { T: (a: string, b: string) => string; B: Bench; setB: (q: Partial<Bench>) => void; sc: ScopeData }) {
  const [cur, setCur] = useState<number[]>([]); const [fft, setFft] = useState(false); const tdiv = B.tdiv ?? 0.001, tmax = tdiv * 10;
  const W = 1000, H = 520, SX = 60, SY = 16, SW = 900, SH = 440;
  const val = (v: number[] | null, tt: number) => { if (!v || sc.t.length < 2) return null; const k = Math.min(v.length - 2, Math.max(0, Math.floor(tt / sc.t[sc.t.length - 1] * (v.length - 1)))); return v[k]; };
  const click = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W; if (x < SX || x > SX + SW) return; const tt = (x - SX) / SW * tmax; setCur(c => c.length === 1 ? [c[0], tt] : [tt]); };
  const specs = useMemo(() => sc.raw.map(r => r ? spectrum(sc.t, r) : null), [sc.raw, sc.t]);
  const all = specs.flatMap(s => s ?? []); const topdB = all.length ? Math.max(...all.map(p => 20 * Math.log10(Math.max(p.v, 1e-9)))) : 0; const yb = Math.ceil(topdB / 10) * 10 + 10, ya = yb - 90;
  const fa = specs.find(s => s)?.[0]?.f ?? 1, fb = specs.find(s => s)?.slice(-1)[0]?.f ?? 10;
  const ms = sc.raw.map((r, i) => r ? { n: `CH${i + 1}`, c: i ? '#4fd8ff' : '#ffd54a', m: measure(sc.t, r) } : null).filter(Boolean) as { n: string; c: string; m: ReturnType<typeof measure> }[];
  const [c1, c2] = cur;
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" onPointerDown={click} role="img" aria-label={T('Écran de l\'oscilloscope', 'Oscilloscope screen')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} />
        {!fft ? <><ScopeScreen x={SX} y={SY} w={SW} h={SH} fs={17} t={sc.t} traces={sc.tr} tdiv={tdiv} trig={sc.trig} running={sc.t.length > 0} />
          {cur.map((tt, i) => <g key={i}><path d={`M${SX + tt / tmax * SW} ${SY}V${SY + SH}`} stroke="#fff" strokeDasharray="6 5" opacity={0.8} /><text x={SX + tt / tmax * SW + 5} y={SY + 16} fill="#fff" fontSize={14}>{i ? 'B' : 'A'}</text></g>)}</>
          : <g>{specs[0] || specs[1] ? <>
            <Axis x0={SX} y0={SY} w={SW} h={SH} fa={Math.max(fa, 1e-3)} fb={fb} ya={ya} yb={yb} unit="dBV" />
            {specs.map((s, k) => s && <polyline key={k} fill="none" stroke={k ? '#4fd8ff' : '#ffd54a'} strokeWidth={1.8} points={s.map(p => `${SX + lg(p.f, Math.max(fa, 1e-3), fb, SW)},${SY + SH - Math.max(0, Math.min(1, (20 * Math.log10(Math.max(p.v, 1e-9)) - ya) / (yb - ya))) * SH}`).join(' ')} />)}</> : <text x={W / 2} y={H / 2} fill="#9fe8b4" textAnchor="middle" fontSize={20}>{T('Posez une sonde (CH1/CH2) sur la plaque.', 'Place a probe (CH1/CH2) on the board.')}</text>}</g>}
      </svg>
      <p className="hint">{fft ? T('FFT (fenêtre de Hann) : amplitude efficace de chaque fréquence, axe logarithmique.', 'FFT (Hann window): rms amplitude at each frequency, log axis.') : T('Cliquez deux fois sur l\'écran pour placer les curseurs A et B.', 'Click twice on the screen to place cursors A and B.')}</p>
    </div>
    <div className="anal-side">
      <div className="seg"><button aria-pressed={!fft} onClick={() => setFft(false)}>{T('Temps', 'Time')}</button><button aria-pressed={fft} onClick={() => setFft(true)}>FFT</button></div>
      {sc.err && <p className="warn">{sc.err}</p>}
      <table className="anal-t"><thead><tr><th /><th>Vpp</th><th>Vrms</th><th>{T('Moy.', 'Mean')}</th><th>f</th><th>{T('Rap.', 'Duty')}</th><th>tr</th></tr></thead><tbody>
        {ms.map(({ n, c, m }) => <tr key={n}><th style={{ color: c }}>{n}</th><td>{si(m.vpp, 'V')}</td><td>{si(m.rms, 'V')}</td><td>{si(m.mean, 'V')}</td><td>{m.f ? si(m.f, 'Hz') : '—'}</td><td>{m.f ? Math.round(m.duty * 100) + ' %' : '—'}</td><td>{m.rise ? si(m.rise, 's') : '—'}</td></tr>)}</tbody></table>
      {c1 !== undefined && <p className="anal-cur">A {si(c1, 's')}{c2 !== undefined && <> · B {si(c2, 's')} · <b>Δt {si(Math.abs(c2 - c1), 's')}</b> · <b>1/Δt {si(1 / Math.max(1e-12, Math.abs(c2 - c1)), 'Hz')}</b></>}<br />
        {sc.raw.map((r, i) => r && <span key={i} style={{ color: i ? '#4fd8ff' : '#ffd54a' }}>CH{i + 1} : {si(val(r, c1) ?? 0, 'V')}{c2 !== undefined && <> → {si(val(r, c2) ?? 0, 'V')} (Δ {si((val(r, c2) ?? 0) - (val(r, c1) ?? 0), 'V')}) </>} </span>)}</p>}
      <button onClick={() => setCur([])}>{T('Effacer les curseurs', 'Clear cursors')}</button>
    </div></div>;
}

// ─── Analyseur de spectre CEM ───
const PRESETS: [string, number, number][] = [['150 kHz – 30 MHz', 150e3, 30e6], ['9 kHz – 150 kHz', 9e3, 150e3], ['30 MHz – 300 MHz', 30e6, 300e6], ['30 MHz – 1 GHz', 30e6, 1e9], ['1 MHz – 100 MHz', 1e6, 100e6]];
function SaTab({ T, circuit, B, setB, emc, sub, pick, nl }: { T: (a: string, b: string) => string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; emc: EmcData | null; sub: Sub; pick: () => void; nl: Netlist | null }) {
  const src = B.src ?? 'lisn', tr = B.tr ?? 20e-9, rbw = B.rbw ?? 9000, fmin = B.fmin ?? 150e3, fmax = B.fmax ?? 30e6, det = B.det ?? 'qp';
  const limit = LIMITS.find(l => l.id === (B.lim ?? (src === 'lisn' ? 'cB' : ''))); const unit = 'dBµV';
  const data = useMemo(() => {
    if (!emc?.cap) return null; let L: Line[] = [], f0 = 0, note = '';
    if (src === 'lisn') { const s = emc.bat ? emc.sigs[emc.bat] : undefined; const d = decoupling(circuit); if (s?.f0) { f0 = s.f0; L = lines(s, tr, fmax, f => 50 * leak(d.caps, sub, f), fmin, rbw); } else note = T('Le courant de la pile ne varie pas : aucun découpage, aucune émission conduite à mesurer. Ajoutez un NE555, une carte ou le générateur.', 'The battery current does not vary: no switching, nothing to measure. Add a 555, a board or the generator.'); }
    else if (src === 'rf') { const k = B.ch1 ? pinAtHole(circuit, B.ch1) : null, n = k && nl ? nl.pinNode.get(k) : undefined; if (n !== undefined) { const s = analyze(emc.cap.t, column(emc.cap, n)); f0 = s.f0; L = lines(s, tr, fmax, () => 1, fmin, rbw); } else note = T('Posez la sonde CH1 sur le point à analyser (entrée RF 50 Ω).', 'Place probe CH1 on the point to analyse (50 Ω RF input).'); }
    else { const pr = probeOf(B.probe), [px, py] = B.nf ?? [1500, 700]; f0 = emc.f0; const srcs = pr.kind === 'H' ? emc.srcs : nl ? eSources(circuit, nl, emc.cap) : []; L = probeLines(pr, srcs, px, py, B.ph ?? 3, f0, fmax, tr, sub, rbw); if (!L.length) note = T('Aucun courant variable sur la plaque.', 'No varying current on the board.'); }
    const pts = trace(L, f0, fmin, fmax, rbw); const key: 'pk' | 'qp' | 'av' = det;
    const lim = (f: number) => limitAt(det === 'av' ? limit?.av : limit?.qp, f / 1e6);
    let peaks = pts.map((p, i) => ({ f: p.f, v: p[key], i })).filter((p, i) => i > 0 && i < pts.length - 1 && p.v >= pts[i - 1][key] && p.v > pts[i + 1][key] && p.v > -10 + 10 * Math.log10(rbw / 9000) + 4).sort((a, b) => b.v - a.v);
    peaks = peaks.filter((p, i) => peaks.findIndex(q => Math.abs(Math.log(q.f / p.f)) < 0.08) === i).slice(0, 6);
    const worst = limit ? Math.min(...pts.map(p => { const l = lim(p.f); return l === null ? 999 : l - p[key]; })) : null;
    return { pts, f0, note, key, peaks, lim, worst };
  }, [emc, src, tr, rbw, fmin, fmax, det, sub, B.ch1, B.nf, B.probe, B.ph, limit, circuit, nl]);
  const W = 1000, H = 440, X0 = 56, Y0 = 18, PW = 920, PH = 370;
  const top = data ? Math.max(...data.pts.map(p => p.pk), ...(limit ? [limitAt(limit.qp, fmin / 1e6) ?? 0] : [])) : 60; const yb = Math.ceil((Math.max(top, limit ? 70 : 40) + 5) / 10) * 10, ya = yb - 90;
  const Y = (v: number) => Y0 + PH - Math.max(0, Math.min(1, (v - ya) / (yb - ya))) * PH, X = (f: number) => X0 + lg(f, fmin, fmax, PW);
  const lpath = (p?: [number, number][]) => { if (!p) return ''; const out: string[] = []; const N = 200; for (let i = 0; i <= N; i++) { const f = fmin * Math.pow(fmax / fmin, i / N); const v = limitAt(p, f / 1e6); if (v !== null) out.push(`${out.length ? 'L' : 'M'}${X(f).toFixed(1)} ${Y(v).toFixed(1)}`); } return out.join(''); };
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Écran de l\'analyseur de spectre', 'Spectrum analyzer screen')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} /><Axis x0={X0} y0={Y0} w={PW} h={PH} fa={fmin} fb={fmax} ya={ya} yb={yb} unit={unit} />
        {limit && <><path d={lpath(limit.qp)} fill="none" stroke="#ff5a5a" strokeWidth={2} strokeDasharray="8 5" />{limit.av && <path d={lpath(limit.av)} fill="none" stroke="#ff9a5a" strokeWidth={2} strokeDasharray="3 4" />}</>}
        {data && data.pts.length > 1 && <polyline fill="none" stroke="#ffd54a" strokeWidth={1.8} strokeLinejoin="round" points={data.pts.map(p => `${X(p.f).toFixed(1)},${Y(p[data.key]).toFixed(1)}`).join(' ')} />}
        {data?.peaks.map((p, i) => <g key={i}><circle cx={X(p.f)} cy={Y(p.v)} r={4} fill="#4fd8ff" /><text x={X(p.f) + 6} y={Y(p.v) - 6} fill="#4fd8ff" fontSize={12} fontFamily="monospace">{i + 1}</text></g>)}
        <text x={X0 + 8} y={Y0 + PH - 8} fill="#9fe8b4" fontSize={14} fontFamily="monospace">RBW {si(rbw, 'Hz')} · {det.toUpperCase()} · {src === 'lisn' ? 'LISN 50 Ω/50 µH' : src === 'rf' ? 'RF IN 50 Ω' : T(probeOf(B.probe).fr, probeOf(B.probe).en)}</text>
        <text x={X0 + PW - 8} y={Y0 + 16} textAnchor="end" fill={sub === 'cu' ? col.cu : col.bb} fontSize={14} fontFamily="monospace">{sub === 'cu' ? T('Plaque cuivrée', 'Copper board') : T('Plaque à bandes', 'Strip breadboard')}</text>
        {(!data || data.note) && <text x={W / 2} y={H / 2 - 20} textAnchor="middle" fill="#9fe8b4" fontSize={17}>{!emc ? T('Lancez la simulation (▶) pour alimenter l\'analyseur.', 'Run the simulation (▶) to feed the analyzer.') : !emc.cap ? T('Aucun signal périodique détecté sur la plaque.', 'No periodic signal detected on the board.') : data?.note}</text>}
      </svg>
      {data && limit && data.worst !== null && data.worst < 900 && <p className={data.worst < 0 ? 'warn' : ''} style={{ margin: '4px 0' }}>{data.worst < 0 ? '✗' : data.worst < 6 ? '⚠' : '✓'} {T('Marge au plus juste', 'Tightest margin')} : <b>{data.worst.toFixed(1)} dB</b> {data.worst < 0 ? T('— limite dépassée.', '— limit exceeded.') : data.worst < 6 ? T('— moins de 6 dB : trop juste pour une pré-conformité.', '— under 6 dB: too tight for pre-compliance.') : T('— au-dessus des 6 dB conseillés.', '— above the advised 6 dB.')}</p>}
      <p className="hint">{T('Modèle d\'enveloppe trapézoïdale + découplage et boucle du support choisi : ordres de grandeur pour apprendre et comparer, pas une mesure de conformité.', 'Trapezoidal-envelope model + decoupling and loop of the chosen support: orders of magnitude for learning and comparing, not a compliance measurement.')}</p>
    </div>
    <div className="anal-side">
      <label className="anal-f">{T('Entrée', 'Input')}<select value={src} onChange={e => setB({ src: e.target.value as Bench['src'], lim: undefined, ...(e.target.value === 'nf' ? { fmin: 1e6, fmax: 100e6 } : e.target.value === 'lisn' ? { fmin: 150e3, fmax: 30e6 } : {}) })}>
        <option value="lisn">{T('Émission conduite (via LISN sur la pile)', 'Conducted emission (LISN on the battery)')}</option><option value="rf">{T('Entrée RF directe (point CH1)', 'Direct RF input (CH1 point)')}</option><option value="nf">{T('Sonde de champ proche', 'Near-field probe')}</option></select></label>
      <label className="anal-f">{T('Plage', 'Span')}<select value={`${fmin}-${fmax}`} onChange={e => { const [a, b] = e.target.value.split('-').map(Number); setB({ fmin: a, fmax: b }); }}>{PRESETS.map(([n, a, b]) => <option key={n} value={`${a}-${b}`}>{n}</option>)}</select></label>
      <label className="anal-f">RBW<select value={rbw} onChange={e => setB({ rbw: +e.target.value })}>{[200, 1000, 9000, 120000].map(v => <option key={v} value={v}>{si(v, 'Hz')}{v === 9000 ? ' (CISPR B)' : v === 120000 ? ' (CISPR C/D)' : ''}</option>)}</select></label>
      <label className="anal-f">{T('Détecteur', 'Detector')}<select value={det} onChange={e => setB({ det: e.target.value as Bench['det'] })}><option value="pk">{T('Crête', 'Peak')}</option><option value="qp">{T('Quasi-crête', 'Quasi-peak')}</option><option value="av">{T('Moyenne', 'Average')}</option></select></label>
      <label className="anal-f">{T('Limite', 'Limit')}<select value={B.lim ?? (src === 'lisn' ? 'cB' : '')} onChange={e => setB({ lim: e.target.value })}><option value="">—</option>{LIMITS.map(l => <option key={l.id} value={l.id}>{T(l.name, l.en)}</option>)}</select></label>
      <Num label={T('Temps de montée des fronts (ns)', 'Edge rise time (ns)')} value={tr * 1e9} set={v => setB({ tr: Math.max(0.1, v) * 1e-9 })} step={1} min={0.1} />
      {src === 'nf' && <><label className="anal-f">{T('Sonde', 'Probe')}<select value={probeOf(B.probe).id} onChange={e => setB({ probe: e.target.value as ProbeId })}>{PROBES.map(p => <option key={p.id} value={p.id}>{T(p.fr, p.en)}</option>)}</select></label><button onClick={pick}>{T('📍 Poser la sonde sur la plaque', '📍 Place the probe on the board')}</button></>}
      {data && <table className="anal-t"><thead><tr><th>#</th><th>f</th><th>{unit}</th>{limit && <th>{T('Marge', 'Margin')}</th>}</tr></thead><tbody>{data.peaks.map((p, i) => { const l = data.lim(p.f); return <tr key={i}><th>{i + 1}</th><td>{si(p.f, 'Hz')}</td><td>{p.v.toFixed(1)}</td>{limit && <td style={{ color: l !== null && l - p.v < 0 ? 'var(--err)' : undefined }}>{l === null ? '—' : (l - p.v).toFixed(1) + ' dB'}</td>}</tr>; })}</tbody></table>}
      {data && data.f0 > 0 && <p className="hint">{T('Fréquence de commutation détectée', 'Detected switching frequency')} : <b>{si(data.f0, 'Hz')}</b></p>}
    </div></div>;
}

// ─── Parasites : plaque à bandes contre plaque cuivrée ───
function ParTab({ T, circuit, B, setB, sub }: { T: (a: string, b: string) => string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; sub: Sub }) {
  const R = useMemo(() => (['bb', 'cu'] as const).map(s => report(circuit, s)), [circuit, B.size]); const W = 560, H = 300, X0 = 50, Y0 = 14, PW = 490, PH = 240;
  const zy = (z: number) => Y0 + PH - Math.max(0, Math.min(1, (Math.log10(Math.max(z, 1e-2)) + 2) / 5)) * PH;
  const rows: [string, (r: typeof R[0]) => string][] = [
    [T('Contacts à ressort / pinces', 'Spring contacts / clips'), r => `${r.contacts}`], [T('Résistance de contact (par maille)', 'Contact resistance (per path)'), r => si(SUBS[r.sub].rc, 'Ω')],
    [T('Fil de liaison moyen', 'Average jumper'), r => r.wires ? `${r.wireMm.toFixed(0)} mm · ${r.wireL.toFixed(0)} nH` : '—'], [T('Capacité entre bandes voisines (total)', 'Neighbouring-strip capacitance (total)'), r => `${r.cStrips.toFixed(1)} pF`],
    [T('Boucle de découplage', 'Decoupling loop'), r => `${r.loopL.toFixed(1)} nH`], [T('Résonance (découplage)', 'Resonance (decoupling)'), r => r.fsr ? si(r.fsr, 'Hz') : '—'], [T('Impédance de l\'alimentation à 100 MHz', 'Supply impedance at 100 MHz'), r => si(r.z100, 'Ω')]];
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Impédance de l\'alimentation selon la fréquence', 'Supply impedance versus frequency')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} /><Axis x0={X0} y0={Y0} w={PW} h={PH} fa={1e5} fb={1e9} ya={-2} yb={3} unit="log₁₀ Ω" />
        {R.map(r => <polyline key={r.sub} fill="none" stroke={col[r.sub]} strokeWidth={r.sub === sub ? 3.4 : 1.8} opacity={r.sub === sub ? 1 : 0.6} points={r.zCurve.map(p => `${X0 + lg(p.f, 1e5, 1e9, PW)},${zy(p.z)}`).join(' ')} />)}
        <g fontSize={13} fontFamily="monospace"><text x={X0 + 10} y={Y0 + 20} fill={col.bb}>━ {T('plaque à bandes', 'strip breadboard')}</text><text x={X0 + 10} y={Y0 + 38} fill={col.cu}>━ {T('plaque cuivrée', 'copper board')}</text></g>
      </svg>
      <p className="hint">{T('Impédance vue par le circuit : plus la courbe est basse, mieux l\'alimentation est « tenue ». La remontée à droite du creux est la boucle (inductance) de câblage.', 'Impedance seen by the circuit: the lower the curve, the stiffer the supply. The rise to the right of the dip is the wiring loop (inductance).')}</p>
    </div>
    <div className="anal-side">
      <div className="seg" role="group" aria-label={T('Support', 'Support')}><button aria-pressed={sub === 'bb'} onClick={() => setB({ sub: 'bb' })}>{T('À bandes', 'Strip')}</button><button aria-pressed={sub === 'cu'} onClick={() => setB({ sub: 'cu' })}>{T('Cuivrée', 'Copper')}</button></div>
      <table className="anal-t"><thead><tr><th /><th style={{ color: col.bb }}>{T('Bandes', 'Strip')}</th><th style={{ color: col.cu }}>{T('Cuivre', 'Copper')}</th></tr></thead><tbody>{rows.map(([n, f]) => <tr key={n}><th>{n}</th><td>{f(R[0])}</td><td>{f(R[1])}</td></tr>)}</tbody></table>
      <ul className="anal-tips">{TIPS.map((t, i) => <li key={i}>{T(t.fr, t.en)}</li>)}</ul>
    </div></div>;
}

// ─── Guide des équipements ───
function GearTab({ T, lang }: { T: (a: string, b: string) => string; lang: string }) {
  const [tier, setTier] = useState<Tier | ''>(''); const L = (o: { fr: string; en: string }) => tx(lang, o.fr, o.en);
  return <div><div className="seg" style={{ marginBottom: 8 }}>{(['', 'start', 'pro', 'lab'] as const).map(k => <button key={k} aria-pressed={tier === k} onClick={() => setTier(k)}>{k ? L(TIERS[k]) : T('Tous', 'All')}</button>)}</div>
    <div className="anal-gear">{GEAR.filter(g => !tier || g.tier === tier).map(g => <details key={g.id} className="card"><summary><b>{g.icon} {L(g.name)}</b> <span className="hint">· {L(TIERS[g.tier])}{g.sim ? ' · ' + T('dans le simulateur', 'in the simulator') : ''}</span></summary>
      <p style={{ margin: '6px 0' }}>{L(g.role)}</p><p className="hint" style={{ margin: '2px 0' }}><b>{T('Références', 'Reference models')}</b> : {g.models}</p><p className="hint" style={{ margin: '2px 0' }}>{L(g.spec)}{g.std ? ` · ${g.std}` : ''}</p>
      <ol style={{ margin: '6px 0', paddingInlineStart: 20 }}>{g.how.en.map((h, i) => <li key={i}>{lang === 'fr' ? g.how.fr[i] : bt(lang, h)}</li>)}</ol><p style={{ margin: 0 }}>💡 {L(g.tip)}</p></details>)}</div>
    <p className="hint">{T('Caractéristiques indicatives : vérifiez toujours la fiche du constructeur et la norme applicable avant un achat ou un essai.', 'Indicative figures: always check the manufacturer datasheet and the applicable standard before buying or testing.')}</p></div>;
}
