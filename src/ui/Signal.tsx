// Analyseur de signal : Fourier (fenêtres, marqueurs, moyenne, cascade), harmoniques (THD, SNR, ENOB), audio (dBA, tiers d'octave) et bus.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { pinAtHole } from '../core/breadboard';
import { DEMOS, THIRD_OCT, FULL_OCT, WINDOWS, audioStats, bands, dBv, demoSignal, peaks, quality, quantize, rng, spectrogram, spectrum, type DemoId, type Spec, type WinId, type Weight } from '../core/dsp';
import { si } from '../core/emc';
import { color } from '../core/thermal';
import { capture, column } from '../sim/capture';
import type { Netlist } from '../sim/netlist';
import { pick as tx } from './bt';
import type { Bench } from './Analysis';
import BusTab from './BusTab';

type TF = (a: string, b: string) => string;
const font = 'ui-monospace,Consolas,"Courier New",monospace';
// Réglages conservés quand on change d'onglet de la fenêtre d'analyse.
const mem: Record<string, unknown> = {};
function useKeep<V>(k: string, init: V): [V, (v: V) => void] { const [v, set] = useState<V>((mem[k] as V) ?? init); return [v, x => { mem[k] = x; set(x); }]; }

// ─── Acquisition commune aux onglets Fourier, Harmoniques et Audio ───
export interface Acq { x: Float64Array; fs: number; label: string; why?: { fr: string; en: string }; f0?: number; err?: string }
export interface Cfg { src: string; span: number; n: number; f: number; amp: number; noise: number; bits: number; coh: boolean }
export const CFG0: Cfg = { src: 'sine', span: 20000, n: 8192, f: 1000, amp: 1, noise: 0, bits: 0, coh: true };
const SPANS = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 500000, 1000000]; const NS = [1024, 2048, 4096, 8192, 16384];
export function acquire(c: Cfg, circuit: Circuit, nl: Netlist | null, B: Bench, on: boolean, sweep: number, T: TF): Acq {
  const fs = c.span * 2.56, n = c.n;
  if (c.src === 'ch1' || c.src === 'ch2') {
    const hole = c.src === 'ch1' ? B.ch1 : B.ch2, k = hole ? pinAtHole(circuit, hole) : null, node = k && nl ? nl.pinNode.get(k) : undefined;
    if (!hole || node === undefined) return { x: new Float64Array(0), fs, label: c.src.toUpperCase(), err: T(`Posez la sonde ${c.src.toUpperCase()} sur la plaque (instrument Oscilloscope).`, `Place probe ${c.src.toUpperCase()} on the board (Oscilloscope instrument).`) };
    if (!on) return { x: new Float64Array(0), fs, label: c.src.toUpperCase(), err: T('Lancez la simulation (▶).', 'Run the simulation (▶).') };
    try { const cap = capture(nl!, n / fs, n, n); return { x: Float64Array.from(column(cap, node)), fs, label: `${c.src.toUpperCase()} · ${T('simulation', 'simulation')}` }; } catch (e) { return { x: new Float64Array(0), fs, label: c.src, err: (e as Error).message }; }
  }
  const d = DEMOS.find(q => q.id === c.src) ?? DEMOS[0]; let x = demoSignal(d.id as DemoId, fs, n, c.f || d.f, c.amp, 7, c.coh);
  if (c.noise > 0) { const r = rng(100 + sweep), g = () => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r()); x = x.map(v => v + c.noise * 1e-3 * g()); }
  if (c.bits > 0) x = quantize(x, c.bits, Math.max(1, c.amp * 1.05)) as Float64Array<ArrayBuffer>;
  return { x, fs, label: T(d.fr, d.en), why: d.why, f0: c.f || d.f };
}
function SourceControls({ T, lang, c, set, B }: { T: TF; lang: string; c: Cfg; set: (q: Partial<Cfg>) => void; B: Bench }) {
  const demo = !(c.src === 'ch1' || c.src === 'ch2');
  return <>
    <label className="anal-f">{T('Source', 'Source')}<select value={c.src} onChange={e => set({ src: e.target.value })}>
      <optgroup label={T('Plaque (simulation)', 'Board (simulation)')}><option value="ch1">CH1 {B.ch1 ? '' : `(${T('sonde absente', 'no probe')})`}</option><option value="ch2">CH2 {B.ch2 ? '' : `(${T('sonde absente', 'no probe')})`}</option></optgroup>
      <optgroup label={T('Signaux de démonstration', 'Demo signals')}>{DEMOS.map(d => <option key={d.id} value={d.id}>{tx(lang, d.fr, d.en)}</option>)}</optgroup></select></label>
    {demo && <><label className="anal-f">{T('Fréquence de base (Hz)', 'Base frequency (Hz)')}<input type="number" value={c.f} min={1} onChange={e => { const v = +e.target.value; if (v > 0) set({ f: v }); }} /></label>
      <label className="anal-f">{T('Amplitude crête (V)', 'Peak amplitude (V)')}<input type="number" value={c.amp} step={0.1} min={0.01} onChange={e => { const v = +e.target.value; if (v > 0) set({ amp: v }); }} /></label>
      <label className="anal-f">{T('Bruit ajouté (mV rms)', 'Added noise (mV rms)')}<input type="number" value={c.noise} min={0} step={1} onChange={e => set({ noise: Math.max(0, +e.target.value || 0) })} /></label>
      <label className="anal-f">{T('Numériseur (CAN)', 'Digitiser (ADC)')}<select value={c.bits} onChange={e => set({ bits: +e.target.value })}><option value={0}>{T('idéal (aucun)', 'ideal (none)')}</option>{[6, 8, 10, 12, 14, 16, 24].map(b => <option key={b} value={b}>{b} bits</option>)}</select></label>
      <label className="anal-f" style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={!c.coh} onChange={e => set({ coh: !e.target.checked })} />{T('Fréquence non cohérente (fuite spectrale)', 'Non-coherent frequency (spectral leakage)')}</label></>}
    <div className="row" style={{ gap: 6 }}><label className="anal-f" style={{ flex: 1 }}>{T('Plage jusqu\'à', 'Span up to')}<select value={c.span} onChange={e => set({ span: +e.target.value })}>{SPANS.map(s => <option key={s} value={s}>{si(s, 'Hz')}</option>)}</select></label>
      <label className="anal-f" style={{ flex: 1 }}>{T('Points', 'Points')}<select value={c.n} onChange={e => set({ n: +e.target.value })}>{NS.map(s => <option key={s} value={s}>{s}</option>)}</select></label></div>
    <p className="hint" style={{ margin: 0 }}>fs = {si(c.span * 2.56, 'Hz')} · {T('résolution', 'resolution')} {si(c.span * 2.56 / c.n, 'Hz')} · {T('durée', 'duration')} {si(c.n / (c.span * 2.56), 's')}</p></>;
}

// ─── Axes et tracés ───
export type Unit = 'dBV' | 'dBu' | 'dBm' | 'V';
const UNITS: Unit[] = ['dBV', 'dBu', 'dBm', 'V'];
const conv = (v: number, u: Unit) => u === 'V' ? v : dBv(v) + (u === 'dBu' ? 2.218 : u === 'dBm' ? 13.01 : 0); // dBu : réf. 0,7746 V ; dBm : 1 mW sur 50 Ω
const fmtF = (f: number) => si(f, 'Hz');
function decimate(f: Float64Array, a: ArrayLike<number>, u: Unit, X: (f: number) => number, fa: number, fb: number, cols: number): { x: number; v: number }[] {
  const out: { x: number; v: number }[] = new Array(cols).fill(null).map(() => ({ x: 0, v: -Infinity })); for (let k = 1; k < f.length; k++) { if (f[k] < fa || f[k] > fb) continue; const c = Math.min(cols - 1, Math.max(0, Math.floor(X(f[k])))); const v = conv(a[k], u); if (v > out[c].v) out[c] = { x: c, v }; }
  return out.filter(p => p.v > -Infinity);
}
function Spectrum({ T, spec, a, u, logx, range, fa, fb, mk, setMk, extra, hold }: { T: TF; spec: Spec; a: ArrayLike<number>; u: Unit; logx: boolean; range: number; fa: number; fb: number; mk: number[]; setMk: (m: number[]) => void; extra?: { a: ArrayLike<number>; c: string }[]; hold?: ArrayLike<number> | null }) {
  const W = 1000, H = 420, X0 = 62, Y0 = 14, PW = 920, PH = 350; const lin = u === 'V';
  const X = (f: number) => logx ? Math.log(Math.max(f, fa) / fa) / Math.log(fb / fa) * PW : (f - fa) / (fb - fa) * PW;
  const top0 = Math.max(...Array.from({ length: spec.a.length - 1 }, (_, k) => spec.f[k + 1] >= fa && spec.f[k + 1] <= fb ? conv(spec.a[k + 1], u) : -Infinity)); const top = lin ? Math.max(top0 * 1.1, 1e-6) : Math.ceil(top0 / 10) * 10 + 10, bot = lin ? 0 : top - range;
  const Y = (v: number) => Y0 + PH - Math.max(0, Math.min(1, (v - bot) / (top - bot))) * PH;
  const path = (arr: ArrayLike<number>) => decimate(spec.f, arr, u, X, fa, fb, PW).map(p => `${(X0 + p.x).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const ticks: number[] = []; if (logx) { for (let e = Math.floor(Math.log10(fa)); e <= Math.ceil(Math.log10(fb)); e++) for (const m of [1, 2, 5]) { const f = m * 10 ** e; if (f >= fa && f <= fb) ticks.push(f); } } else for (let i = 0; i <= 10; i++) ticks.push(fa + (fb - fa) * i / 10);
  const click = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W - X0; if (px < 0 || px > PW) return; const f = logx ? fa * Math.pow(fb / fa, px / PW) : fa + px / PW * (fb - fa); const k = Math.max(1, Math.min(spec.a.length - 1, Math.round(f / spec.df))); // marqueur sur la raie la plus haute proche
    let best = k; for (let j = Math.max(1, k - 6); j <= Math.min(spec.a.length - 1, k + 6); j++) if (spec.a[j] > spec.a[best]) best = j; setMk(mk.length >= 2 ? [best] : [...mk, best]); };
  const lab = (v: number) => lin ? si(v, '') : v.toFixed(0);
  return <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" onPointerDown={click} role="img" aria-label={T('Écran de l\'analyseur de spectre', 'Spectrum analyzer screen')} style={{ cursor: 'crosshair' }}>
    <rect width={W} height={H} fill="#0a0c0f" rx={12} /><rect x={X0} y={Y0} width={PW} height={PH} fill="#071016" stroke="#24475a" />
    <g fontSize={12} fontFamily={font} fill="#9aa3b2">{ticks.map(f => <g key={f}><path d={`M${X0 + X(f)} ${Y0}V${Y0 + PH}`} stroke="#24475a" opacity={logx && String(f)[0] !== '1' ? 0.3 : 0.7} />{(!logx || String(f)[0] !== '2') && <text x={X0 + X(f)} y={Y0 + PH + 16} textAnchor="middle">{si(f, '')}</text>}</g>)}
      {Array.from({ length: 11 }, (_, i) => { const v = bot + (top - bot) * i / 10; return <g key={i}><path d={`M${X0} ${Y(v)}H${X0 + PW}`} stroke="#24475a" opacity={0.5} /><text x={X0 - 6} y={Y(v) + 4} textAnchor="end">{lab(v)}</text></g>; })}
      <text x={X0} y={Y0 - 3}>{u}{lin ? ' rms' : ''}</text><text x={X0 + PW} y={H - 4} textAnchor="end">Hz</text></g>
    {extra?.map((e, i) => <polyline key={i} fill="none" stroke={e.c} strokeWidth={1.2} opacity={0.7} points={path(e.a)} />)}
    {hold && <polyline fill="none" stroke="#ff7a7a" strokeWidth={1.2} strokeDasharray="4 3" points={path(hold)} />}
    <polyline fill="none" stroke="#ffd54a" strokeWidth={1.7} strokeLinejoin="round" points={path(a)} />
    {mk.map((k, i) => { const f = spec.f[k], v = conv(a[k], u); return <g key={i}><path d={`M${X0 + X(f)} ${Y0}V${Y0 + PH}`} stroke="#4fd8ff" strokeDasharray="5 4" opacity={0.7} /><circle cx={X0 + X(f)} cy={Y(v)} r={5} fill="#4fd8ff" /><text x={X0 + X(f) + 8} y={Y(v) - 8} fill="#4fd8ff" fontSize={13} fontFamily={font}>M{i + 1}</text></g>; })}
  </svg>;
}
function Waterfall({ x, fs, win, fmax }: { x: Float64Array; fs: number; win: WinId; fmax: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c || x.length < 1024) return; const sg = spectrogram(x, fs, win, 512, Math.max(64, Math.floor(x.length / 100))); const bins = Math.min(sg.f.length, Math.ceil(fmax / (fs / 512))), g = c.getContext('2d'); if (!g || !sg.db.length) return;
    c.width = bins; c.height = sg.db.length; const mx = Math.max(...sg.db.map(r => Math.max(...r.slice(1, bins)))), im = g.createImageData(bins, sg.db.length);
    sg.db.forEach((r, j) => { for (let i = 0; i < bins; i++) { const [R, G, B2] = color('iron', (r[i] - (mx - 90)) / 90); im.data.set([R, G, B2, 255], (j * bins + i) * 4); } }); g.putImageData(im, 0, 0);
  }, [x, fs, win, fmax]);
  return <canvas ref={ref} style={{ width: '100%', height: 150, imageRendering: 'pixelated', borderRadius: 8, background: '#000' }} aria-label="spectrogram" />;
}
function Scope({ x, fs, f0, T }: { x: Float64Array; fs: number; f0?: number; T: TF }) {
  const W = 1000, H = 130, n = Math.min(x.length, f0 && f0 > 0 ? Math.max(40, Math.round(4 * fs / f0)) : 600); if (!n) return null;
  const s = x.slice(0, n), lo = Math.min(...s), hi = Math.max(...s), pad = (hi - lo) * 0.1 || 1;
  return <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" style={{ maxHeight: 130 }} role="img" aria-label={T('Signal dans le temps', 'Signal in time')}><rect width={W} height={H} fill="#06140f" rx={10} />
    <path d={`M0 ${H / 2}H${W}`} stroke="#1f5a45" /><polyline fill="none" stroke="#9fe8b4" strokeWidth={1.6} points={Array.from(s, (v, i) => `${(i / (n - 1) * W).toFixed(1)},${(H - 10 - (v - lo + pad) / (hi - lo + 2 * pad) * (H - 20)).toFixed(1)}`).join(' ')} />
    <text x={8} y={16} fill="#9fe8b4" fontSize={13} fontFamily={font}>{si(hi, 'V')} / {si(lo, 'V')} · {si(n / fs, 's')}</text></svg>;
}

// ─── Onglet Fourier ───
function FourierTab({ T, lang, A, c, set, B }: { T: TF; lang: string; A: Acq; c: Cfg; set: (q: Partial<Cfg>) => void; B: Bench }) {
  const [win, setWin] = useKeep<WinId>('win', 'hann'), [logx, setLog] = useKeep('logx', true), [u, setU] = useKeep<Unit>('unit', 'dBV'), [range, setRange] = useKeep('range', 100);
  const [mode, setMode] = useKeep<'write' | 'avg' | 'max' | 'min'>('mode', 'write'), [navg, setNavg] = useKeep('navg', 8), [mk, setMk] = useState<number[]>([]), [water, setWater] = useKeep('water', false), [fmin, setFmin] = useKeep('fmin', 0), [sweep, setSweep] = useState(0), [auto, setAuto] = useState(false);
  const hist = useRef<{ key: string; list: Float64Array[]; max: Float64Array | null; min: Float64Array | null }>({ key: '', list: [], max: null, min: null });
  useEffect(() => { if (!auto) return; const id = setInterval(() => setSweep(s => s + 1), 450); return () => clearInterval(id); }, [auto]);
  const spec = useMemo(() => A.x.length >= 64 ? spectrum(A.x, A.fs, win, 2) : null, [A.x, A.fs, win]);
  const key = `${c.src}|${c.span}|${c.n}|${c.f}|${c.amp}|${c.noise}|${c.bits}|${c.coh}|${win}`;
  const shown = useMemo(() => {
    if (!spec) return null; const h = hist.current; if (h.key !== key) { h.key = key; h.list = []; h.max = null; h.min = null; }
    if (h.list[h.list.length - 1] !== spec.a) { h.list.push(spec.a); if (h.list.length > 64) h.list.shift(); h.max = h.max ? h.max.map((v, i) => Math.max(v, spec.a[i])) : Float64Array.from(spec.a); h.min = h.min ? h.min.map((v, i) => Math.min(v, spec.a[i])) : Float64Array.from(spec.a); }
    const last = h.list.slice(-navg); if (mode === 'avg') { const o = new Float64Array(spec.a.length); for (const l of last) for (let i = 0; i < o.length; i++) o[i] += l[i] * l[i]; return o.map(v => Math.sqrt(v / last.length)); }
    return mode === 'max' ? h.max! : mode === 'min' ? h.min! : spec.a;
  }, [spec, mode, navg, key, sweep]);
  const fb = Math.min(c.span, (A.fs / 2) * 0.999), fa = Math.max(logx ? Math.max(1, (spec?.df ?? 1) * 1.5) : fmin, 0.01); const fa2 = logx ? fa : fmin;
  const pk = useMemo(() => spec && shown ? peaks({ ...spec, a: shown as Float64Array }, 8, -110, fa2, fb) : [], [spec, shown, fa2, fb]);
  const lvl = (k: number) => shown ? conv(shown[k], u) : 0; const fmtV = (v: number) => u === 'V' ? si(v, 'V') : `${v.toFixed(1)} ${u}`;
  const win0 = WINDOWS[win];
  if (!spec || A.err) return <div className="anal-grid"><div><p className="hint">{A.err ?? T('Aucun signal.', 'No signal.')}</p></div><div className="anal-side"><SourceControls T={T} lang={lang} c={c} set={set} B={B} /></div></div>;
  const rms = Math.sqrt(A.x.reduce((s, v) => s + v * v, 0) / A.x.length), mean = A.x.reduce((s, v) => s + v, 0) / A.x.length, ac = Math.sqrt(Math.max(0, rms * rms - mean * mean)), pp = Math.max(...A.x) - Math.min(...A.x);
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <Spectrum T={T} spec={spec} a={shown ?? spec.a} u={u} logx={logx} range={range} fa={fa2 || spec.df} fb={fb} mk={mk} setMk={setMk} hold={mode === 'write' ? hist.current.max : null} />
      <div className="row" style={{ gap: 8, margin: '4px 0', flexWrap: 'wrap' }}><span className="hint">RBW (ENBW) {si(spec.enbw * A.fs / A.x.length, 'Hz')} · {T('fenêtre', 'window')} {tx(lang, win0.fr, win0.en)} · {T('fuite', 'leakage')} ±{win0.lobe} {T('cases', 'bins')}</span>
        {mk.length > 0 && <b style={{ color: '#4fd8ff' }}>M1 {fmtF(spec.f[mk[0]])} {fmtV(lvl(mk[0]))}{mk.length > 1 && <> · M2 {fmtF(spec.f[mk[1]])} {fmtV(lvl(mk[1]))} · Δ {si(Math.abs(spec.f[mk[1]] - spec.f[mk[0]]), 'Hz')}{u !== 'V' && ` ${(lvl(mk[1]) - lvl(mk[0])).toFixed(1)} dB`}</>}</b>}</div>
      <Scope x={A.x} fs={A.fs} f0={A.f0} T={T} />
      {water && <><p className="hint" style={{ margin: '6px 0 2px' }}>{T('Cascade : le temps descend, la fréquence va de 0 à', 'Waterfall: time goes down, frequency runs from 0 to')} {si(fb, 'Hz')} ; {T('la couleur donne le niveau.', 'colour gives the level.')}</p><Waterfall x={A.x} fs={A.fs} win={win} fmax={fb} /></>}
      {A.why && <p style={{ margin: '6px 0' }}>💡 {tx(lang, A.why.fr, A.why.en)}</p>}
      {!c.coh && win === 'rect' && !(c.src === 'ch1' || c.src === 'ch2') && <p className="warn" style={{ margin: '4px 0' }}>⚠ {T('Fenêtre rectangulaire et fréquence non cohérente : la raie « fuit » sur ses voisines et son amplitude baisse. Passez à Hann ou Flat-top.', 'Rectangular window with a non-coherent frequency: the line "leaks" into its neighbours and its amplitude drops. Switch to Hann or Flat-top.')}</p>}
      <p className="hint">{T('Fenêtre : ', 'Window: ')}{tx(lang, win0.use.fr, win0.use.en)}</p>
    </div>
    <div className="anal-side">
      <SourceControls T={T} lang={lang} c={c} set={set} B={B} />
      <label className="anal-f">{T('Fenêtre', 'Window')}<select value={win} onChange={e => setWin(e.target.value as WinId)}>{(Object.keys(WINDOWS) as WinId[]).map(k => <option key={k} value={k}>{tx(lang, WINDOWS[k].fr, WINDOWS[k].en)}</option>)}</select></label>
      <div className="row" style={{ gap: 6 }}><label className="anal-f" style={{ flex: 1 }}>{T('Unité', 'Unit')}<select value={u} onChange={e => setU(e.target.value as Unit)}>{UNITS.map(k => <option key={k} value={k}>{k}{k === 'dBm' ? ' (50 Ω)' : k === 'V' ? T(' linéaire', ' linear') : ''}</option>)}</select></label>
        <label className="anal-f" style={{ flex: 1 }}>{T('Échelle', 'Scale')}<select value={range} onChange={e => setRange(+e.target.value)}>{[50, 80, 100, 120, 140].map(r => <option key={r} value={r}>{r} dB</option>)}</select></label></div>
      <div className="seg" role="group" aria-label={T('Axe des fréquences', 'Frequency axis')}><button aria-pressed={logx} onClick={() => setLog(true)}>{T('Log', 'Log')}</button><button aria-pressed={!logx} onClick={() => setLog(false)}>{T('Linéaire', 'Linear')}</button></div>
      <label className="anal-f">{T('Tracé', 'Trace')}<select value={mode} onChange={e => setMode(e.target.value as typeof mode)}><option value="write">{T('Effacement (dernier balayage)', 'Clear-write (last sweep)')}</option><option value="avg">{T('Moyenne (puissance)', 'Average (power)')}</option><option value="max">{T('Maintien du maximum', 'Max hold')}</option><option value="min">{T('Maintien du minimum', 'Min hold')}</option></select></label>
      {mode === 'avg' && <label className="anal-f">{T('Nombre de moyennes', 'Averages')} : {navg}<input type="range" min={2} max={32} value={navg} onChange={e => setNavg(+e.target.value)} /></label>}
      <div className="row" style={{ gap: 6 }}><button onClick={() => setSweep(s => s + 1)}>↻ {T('Balayer', 'Sweep')}</button><button aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? '■' : '▶'} {T('Continu', 'Run')}</button><button onClick={() => { hist.current.key = ''; setMk([]); setSweep(s => s + 1); }}>{T('Raz', 'Reset')}</button></div>
      <label className="anal-f" style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={water} onChange={e => setWater(e.target.checked)} />{T('Afficher la cascade (spectrogramme)', 'Show waterfall (spectrogram)')}</label>
      <table className="anal-t"><thead><tr><th>#</th><th>f</th><th>{u}</th><th>dBc</th></tr></thead><tbody>{pk.map((p, i) => <tr key={i} onClick={() => setMk([p.k])} style={{ cursor: 'pointer' }}><th>{i + 1}</th><td>{fmtF(p.f)}</td><td>{u === 'V' ? si(p.v, 'V') : conv(p.v, u).toFixed(1)}</td><td>{(dBv(p.v) - dBv(pk[0].v)).toFixed(1)}</td></tr>)}</tbody></table>
      <p className="hint" style={{ margin: 0 }}>Vrms {si(rms, 'V')} · AC {si(ac, 'V')} · DC {si(mean, 'V')} · Vpp {si(pp, 'V')} · {T('facteur de crête', 'crest factor')} {(Math.max(...A.x.map(Math.abs)) / (rms || 1)).toFixed(2)}</p>
    </div></div>;
}

// ─── Onglet Harmoniques ───
function HarmTab({ T, lang, A, c, set, B }: { T: TF; lang: string; A: Acq; c: Cfg; set: (q: Partial<Cfg>) => void; B: Bench }) {
  const [win, setWin] = useKeep<WinId>('hwin', 'bh'), [nmax, setN] = useKeep('hn', 10), [f0m, setF0] = useKeep('hf0', 0);
  const spec = useMemo(() => A.x.length >= 64 ? spectrum(A.x, A.fs, win, 2) : null, [A.x, A.fs, win]);
  const q = useMemo(() => spec ? quality(spec, f0m || undefined, nmax, 0) : null, [spec, f0m, nmax]);
  if (!spec || !q || A.err) return <div className="anal-grid"><div><p className="hint">{A.err ?? T('Aucun signal.', 'No signal.')}</p></div><div className="anal-side"><SourceControls T={T} lang={lang} c={c} set={set} B={B} /></div></div>;
  const W = 1000, H = 300, X0 = 56, Y0 = 14, PW = 920, PH = 230, BOT = -100, bw = PW / Math.max(1, q.harms.length), Y = (d: number) => Y0 + PH - Math.max(0, Math.min(1, (d - BOT) / -BOT)) * PH;
  const stat = (n: string, v: string, hint?: string) => <div className="card" style={{ margin: 0, padding: '4px 8px' }}><div className="hint" style={{ margin: 0 }}>{n}</div><b style={{ fontSize: '1.15em' }}>{v}</b>{hint && <div className="hint" style={{ margin: 0, fontSize: '.75em' }}>{hint}</div>}</div>;
  const ideal = c.bits ? 6.02 * c.bits + 1.76 : null, db = (x: number) => isFinite(x) ? x.toFixed(1) + ' dB' : '∞';
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Harmoniques', 'Harmonics')}><rect width={W} height={H} fill="#0a0c0f" rx={12} />
        <g fontSize={12} fontFamily={font} fill="#9aa3b2">{[0, -20, -40, -60, -80, -100].map(d => <g key={d}><path d={`M${X0} ${Y(d)}H${X0 + PW}`} stroke="#24475a" opacity={0.6} /><text x={X0 - 6} y={Y(d) + 4} textAnchor="end">{d}</text></g>)}<text x={X0} y={Y0 - 2}>dBc</text></g>
        {q.harms.map((h, i) => { const d = Math.max(BOT, h.dBc), x = X0 + i * bw + bw * 0.15; return <g key={h.n}><rect x={x} y={Y(d)} width={bw * 0.7} height={Math.max(1, Y0 + PH - Y(d))} fill={i ? (h.n % 2 ? '#e8a90d' : '#4fd8ff') : '#2ea043'} opacity={0.85} /><text x={x + bw * 0.35} y={Y0 + PH + 16} textAnchor="middle" fontSize={13} fontFamily={font} fill="#d6dae2">{h.n === 1 ? 'f₁' : h.n}</text><text x={x + bw * 0.35} y={Math.max(Y0 + 12, Y(d) - 5)} textAnchor="middle" fontSize={11} fontFamily={font} fill="#fff">{i ? h.dBc.toFixed(0) : '0'}</text></g>; })}
        <text x={X0 + PW} y={H - 8} textAnchor="end" fontSize={12} fontFamily={font} fill="#9aa3b2">{T('rang de l\'harmonique (bleu : pairs, orange : impairs)', 'harmonic order (blue: even, orange: odd)')}</text></svg>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 6, margin: '6px 0' }}>
        {stat('THD', `${(q.thd * 100).toFixed(q.thd < 0.01 ? 3 : 2)} %`, db(q.thdDb))}{stat('THD+N', `${(q.thdn * 100).toFixed(q.thdn < 0.01 ? 3 : 2)} %`)}{stat('SNR', db(q.snr))}{stat('SINAD', db(q.sinad))}{stat('SFDR', db(q.sfdr), q.spur ? `${fmtF(q.spur.f)}` : undefined)}{stat('ENOB', `${q.enob.toFixed(2)} ${T('bits', 'bits')}`, ideal ? `${T('CAN', 'ADC')} ${c.bits} ${T('bits', 'bits')} · ${T('idéal', 'ideal')} ${ideal.toFixed(1)} dB` : undefined)}{stat(T('Fondamentale', 'Fundamental'), `${fmtF(q.f0)}`, si(q.v1, 'Vrms'))}{stat(T('Bruit', 'Noise'), si(q.noise, 'Vrms'))}</div>
      {A.why && <p style={{ margin: '4px 0' }}>💡 {tx(lang, A.why.fr, A.why.en)}</p>}
      <details className="card" style={{ margin: '6px 0' }}><summary><b>{T('Comment lire ces nombres, et que dit la fiche technique ?', 'How to read these numbers, and what does the datasheet say?')}</b></summary>
        <ul style={{ margin: '6px 0', paddingInlineStart: 18, fontSize: '.88em' }}>
          <li><b>THD</b> = √(Σ harmoniques²) / fondamentale. {T('Les fiches la donnent à une fréquence, une charge et un niveau précis : sans ces conditions, le nombre ne veut rien dire.', 'Datasheets give it at a given frequency, load and level: without these conditions the figure means nothing.')}</li>
          <li><b>SNR</b> {T('compare la fondamentale au bruit seul ; ', 'compares the fundamental to noise alone; ')}<b>SINAD</b> {T('y ajoute la distorsion ; ', 'adds distortion; ')}<b>ENOB</b> = (SINAD − 1,76) / 6,02 {T('donne le nombre de bits réellement utiles.', 'gives the number of really useful bits.')}</li>
          <li><b>SFDR</b> {T('est l\'écart à la plus grosse raie parasite : il fixe la plus petite chose que vous pouvez voir à côté d\'un gros signal.', 'is the gap to the largest spur: it sets the smallest thing you can see next to a large signal.')}</li>
          <li>{T('Ordres de grandeur de fiches : LM358 ≈ 0,02 %, TL072 ≈ 0,003 %, NE5532 ≈ 0,0005 % ; CAN 10 bits idéal : 61,96 dB ; 12 bits : 74 dB ; 16 bits : 98 dB.', 'Datasheet orders of magnitude: LM358 ≈ 0.02 %, TL072 ≈ 0.003 %, NE5532 ≈ 0.0005 %; ideal 10-bit ADC: 61.96 dB; 12-bit: 74 dB; 16-bit: 98 dB.')}</li>
          <li>{T('Un amplificateur écrêté (alimentation insuffisante) ou un étage saturé ajoute des harmoniques impaires fortes : comparez « Sinus écrêté » et « Sinus distordu ».', 'A clipped amplifier (insufficient supply) or a saturated stage adds strong odd harmonics: compare "Clipped sine" and "Distorted sine".')}</li></ul></details>
    </div>
    <div className="anal-side">
      <SourceControls T={T} lang={lang} c={c} set={set} B={B} />
      <label className="anal-f">{T('Fenêtre', 'Window')}<select value={win} onChange={e => setWin(e.target.value as WinId)}>{(['hann', 'bh', 'flat', 'hamming'] as WinId[]).map(k => <option key={k} value={k}>{tx(lang, WINDOWS[k].fr, WINDOWS[k].en)}</option>)}</select></label>
      <label className="anal-f">{T('Harmoniques analysées', 'Harmonics analysed')} : {nmax}<input type="range" min={3} max={20} value={nmax} onChange={e => setN(+e.target.value)} /></label>
      <label className="anal-f">{T('Fondamentale imposée (0 = automatique)', 'Forced fundamental (0 = automatic)')}<input type="number" value={f0m} min={0} onChange={e => setF0(Math.max(0, +e.target.value || 0))} /></label>
      <table className="anal-t"><thead><tr><th>n</th><th>f</th><th>Vrms</th><th>dBc</th></tr></thead><tbody>{q.harms.map(h => <tr key={h.n}><th>{h.n}</th><td>{fmtF(h.f)}</td><td>{si(h.v, 'V')}</td><td>{h.n === 1 ? '0' : h.dBc.toFixed(1)}</td></tr>)}</tbody></table>
    </div></div>;
}

// ─── Onglet Audio ───
function AudioTab({ T, lang, A, c, set, B }: { T: TF; lang: string; A: Acq; c: Cfg; set: (q: Partial<Cfg>) => void; B: Bench }) {
  const [w, setW] = useKeep<Weight>('aw', 'A'), [third, setThird] = useKeep('a3', true), [fsv, setFsv] = useKeep('afs', 1), [play, setPlay] = useState(false);
  const spec = useMemo(() => A.x.length >= 64 ? spectrum(A.x, A.fs, 'hann', 2) : null, [A.x, A.fs]);
  const ctx = useRef<AudioContext | null>(null), src = useRef<AudioBufferSourceNode | null>(null);
  useEffect(() => () => { try { src.current?.stop(); void ctx.current?.close(); } catch { /* */ } }, []);
  useEffect(() => { try { src.current?.stop(); } catch { /* */ } src.current = null; if (!play || !A.x.length || A.fs < 8000 || A.fs > 192000) return;
    const a = ctx.current ??= new AudioContext(), buf = a.createBuffer(1, A.x.length, A.fs), mx = Math.max(1e-6, ...A.x.map(Math.abs)); buf.copyToChannel(Float32Array.from(A.x, v => v / mx * 0.2), 0); // volume limité à 20 %
    const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(a.destination); void a.resume(); s.start(); src.current = s; return () => { try { s.stop(); } catch { /* */ } }; }, [play, A.x, A.fs]);
  const st = useMemo(() => spec ? audioStats(A.x, spec, fsv, A.f0) : null, [A.x, spec, fsv, A.f0]);
  const bd = useMemo(() => spec ? bands(spec, third ? THIRD_OCT : FULL_OCT, third, w) : [], [spec, third, w]);
  if (!spec || !st || A.err) return <div className="anal-grid"><div><p className="hint">{A.err ?? T('Aucun signal.', 'No signal.')}</p></div><div className="anal-side"><SourceControls T={T} lang={lang} c={c} set={set} B={B} /></div></div>;
  const W = 1000, H = 330, X0 = 56, Y0 = 14, PW = 920, PH = 250, top = Math.ceil(Math.max(...bd.map(b => dBv(b.v))) / 10) * 10 + 5, bot = top - 90, bwid = PW / bd.length, Y = (d: number) => Y0 + PH - Math.max(0, Math.min(1, (d - bot) / (top - bot))) * PH;
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Analyseur en bandes d\'octave', 'Octave-band analyzer')}><rect width={W} height={H} fill="#0a0c0f" rx={12} />
        <g fontSize={12} fontFamily={font} fill="#9aa3b2">{Array.from({ length: 10 }, (_, i) => bot + (top - bot) * i / 9).map(v => <g key={v}><path d={`M${X0} ${Y(v)}H${X0 + PW}`} stroke="#24475a" opacity={0.5} /><text x={X0 - 6} y={Y(v) + 4} textAnchor="end">{v.toFixed(0)}</text></g>)}<text x={X0} y={Y0 - 2}>dBV{w !== 'Z' ? `(${w})` : ''}</text></g>
        {bd.map((b, i) => { const d = dBv(b.v), x = X0 + i * bwid + bwid * 0.1; return <g key={b.fc}><rect x={x} y={Y(d)} width={bwid * 0.8} height={Math.max(1, Y0 + PH - Y(d))} fill={`hsl(${120 - 120 * Math.max(0, Math.min(1, (d - bot) / (top - bot)))} 75% 50%)`} /><text x={x + bwid * 0.4} y={Y0 + PH + 14} textAnchor="middle" fontSize={bd.length > 15 ? 9 : 12} fontFamily={font} fill="#d6dae2">{b.fc >= 1000 ? `${b.fc / 1000}k` : b.fc}</text></g>; })}
        <text x={X0 + PW} y={H - 6} textAnchor="end" fontSize={12} fontFamily={font} fill="#9aa3b2">{third ? T('tiers d\'octave (CEI 61260)', '1/3-octave (IEC 61260)') : T('octave', 'octave')} · Hz</text></svg>
      <Scope x={A.x} fs={A.fs} f0={A.f0} T={T} />
      {A.why && <p style={{ margin: '6px 0' }}>💡 {tx(lang, A.why.fr, A.why.en)}</p>}
      <p className="hint">{T('Pondération A : imite l\'oreille à faible niveau (−19 dB à 100 Hz, −2,5 dB à 10 kHz) ; C : presque plate, pour les niveaux forts ; Z : aucune.', 'A-weighting: mimics the ear at low level (−19 dB at 100 Hz, −2.5 dB at 10 kHz); C: nearly flat, for loud sounds; Z: none.')}</p>
    </div>
    <div className="anal-side">
      <SourceControls T={T} lang={lang} c={c} set={set} B={B} />
      <div className="seg" role="group" aria-label={T('Pondération', 'Weighting')}>{(['Z', 'A', 'C'] as Weight[]).map(k => <button key={k} aria-pressed={w === k} onClick={() => setW(k)}>{k}</button>)}</div>
      <div className="seg" role="group" aria-label={T('Bandes', 'Bands')}><button aria-pressed={third} onClick={() => setThird(true)}>1/3 {T('octave', 'oct.')}</button><button aria-pressed={!third} onClick={() => setThird(false)}>1/1 {T('octave', 'oct.')}</button></div>
      <label className="anal-f">{T('Pleine échelle (0 dBFS) = crête de', 'Full scale (0 dBFS) = peak of')}<select value={fsv} onChange={e => setFsv(+e.target.value)}>{[0.5, 1, 1.65, 2.5, 5].map(v => <option key={v} value={v}>{v} V</option>)}</select></label>
      <button aria-pressed={play} disabled={A.fs < 8000 || A.fs > 192000} onClick={() => setPlay(!play)}>{play ? '■' : '🔊'} {T('Écouter (volume réduit)', 'Listen (reduced volume)')}</button>
      <table className="anal-t"><tbody>
        <tr><th>Vrms</th><td>{si(st.vrms, 'V')}</td></tr><tr><th>{T('Crête', 'Peak')}</th><td>{si(st.vpeak, 'V')} · {T('facteur de crête', 'crest factor')} {st.crest.toFixed(2)} ({(20 * Math.log10(st.crest || 1)).toFixed(1)} dB)</td></tr>
        <tr><th>dBV / dBu</th><td>{st.dbv.toFixed(1)} / {st.dbu.toFixed(1)}</td></tr><tr><th>dBFS</th><td>{st.dbfs.toFixed(1)}</td></tr><tr><th>dB(A) / dB(C)</th><td>{st.dbA.toFixed(1)} / {st.dbC.toFixed(1)}</td></tr>
        <tr><th>THD+N</th><td>{(st.thdn * 100).toFixed(2)} %</td></tr><tr><th>DC</th><td>{si(st.dc, 'V')}</td></tr><tr><th>{T('Écrêtage', 'Clipping')}</th><td style={{ color: st.clip > 0 ? 'var(--err)' : undefined }}>{st.clip.toFixed(1)} % {st.clip > 0 ? '⚠' : '✓'}</td></tr></tbody></table>
      <p className="hint" style={{ margin: 0 }}>{T('Un ampli de gain 20 dB sur 3,3 V ne dépasse pas 3,3 V crête : au-delà de ce niveau le signal est écrêté, le THD explose.', 'A 20 dB gain stage on 3.3 V cannot exceed 3.3 V peak: beyond that the signal clips and THD explodes.')}</p>
    </div></div>;
}

// ─── Onglet principal « Signal & bus » ───
export default function SignalTab({ T, lang, circuit, B, setB, nl, on }: { T: TF; lang: string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; nl: Netlist | null; on: boolean }) {
  const [sub, setSub] = useKeep<'fft' | 'harm' | 'audio' | 'bus'>('sub', 'fft'), [c, setC] = useKeep<Cfg>('cfg', CFG0), [sweep] = useState(0);
  const set = (q: Partial<Cfg>) => setC({ ...c, ...q });
  const A = useMemo(() => sub === 'bus' ? null : acquire(c, circuit, nl, B, on, sweep, T), [sub, c, circuit, nl, B.ch1, B.ch2, on, sweep, lang]);
  return <div>
    <div className="seg" style={{ marginBottom: 8 }} role="tablist">{([['fft', T('📊 Fourier', '📊 Fourier')], ['harm', T('〰 Harmoniques', '〰 Harmonics')], ['audio', T('🔊 Audio', '🔊 Audio')], ['bus', T('🚌 Bus (UART, I2C, SPI, CAN, RS-485)', '🚌 Bus (UART, I2C, SPI, CAN, RS-485)')]] as const).map(([k, l]) => <button key={k} aria-pressed={sub === k} onClick={() => setSub(k)}>{l}</button>)}</div>
    {sub === 'fft' && A && <FourierTab T={T} lang={lang} A={A} c={c} set={set} B={B} />}
    {sub === 'harm' && A && <HarmTab T={T} lang={lang} A={A} c={c} set={set} B={B} />}
    {sub === 'audio' && A && <AudioTab T={T} lang={lang} A={A} c={c} set={set} B={B} />}
    {sub === 'bus' && <BusTab T={T} lang={lang} circuit={circuit} B={B} nl={nl} on={on} />}
  </div>;
}
