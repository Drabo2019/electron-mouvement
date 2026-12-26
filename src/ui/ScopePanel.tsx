// Façade d'un oscilloscope numérique : écran, vertical (CH1, CH2, MATH), horizontal, déclenchement, acquisition, affichage, curseurs et mesures.
import { useMemo, useState, type ReactNode } from 'react';
import { measure, si, spectrum } from '../core/emc';
import { TDIVS, VDIVS, type MathOp } from '../core/scope';
import { detent } from '../core/measure';
import { Knob, ScopeScreen, angle } from './Instruments';
import { Axis, lg, type Bench, type ScopeCtl, type ScopeData } from './Analysis';

type TF = (a: string, b: string) => string;

// Bouton rotatif de façade (le même que sur la paillasse) avec sa valeur ; un appui sur la valeur revient au réglage d'origine.
const Dial = ({ name, value, frac, turn, reset }: { name: string; value: string; frac: number; turn: (n: number) => void; reset?: () => void }) =>
  <div className="dial"><svg viewBox="-52 -52 104 104" width={46} height={46}><Knob x={0} y={0} a={angle(frac)} onTurn={turn} name={name} /></svg><small>{name}</small>
    <button type="button" onClick={reset} disabled={!reset}>{value}</button></div>;
const Box = ({ title, c, children }: { title: string; c?: string; children: ReactNode }) => <fieldset className="fp" style={c ? { borderColor: c } : undefined}><legend style={c ? { color: c } : undefined}>{title}</legend>{children}</fieldset>;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, Math.round(v * 10) / 10));

export default function ScopeTab({ T, B, setB, sc, ctl }: { T: TF; B: Bench; setB: (q: Partial<Bench>) => void; sc: ScopeData; ctl: ScopeCtl }) {
  const [cur, setCur] = useState<number[]>([]); const tdiv = B.tdiv ?? 0.001, tmax = tdiv * 10, hpos = B.hpos ?? 0, disp = B.disp ?? 'yt', cm = B.cur ?? 't';
  const W = 1000, H = 520, SX = 60, SY = 16, SW = 900, SH = 440;
  const val = (v: number[] | null, tt: number) => { if (!v || !sc.t.length) return null; let k = 0; while (k < sc.t.length - 1 && sc.t[k] < tt) k++; return v[k]; };
  // curseurs : temps (verticaux) ou tension (horizontaux, lus avec la sensibilité de CH1, ou CH2 seule)
  const ref = sc.tr[0].v ? sc.tr[0] : sc.tr[1];
  const zeroY = SY + (ref.zero === 'low' ? SH - SH / 8 : SH / 2) - (ref.pos ?? 0) * SH / 8;
  const click = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (x < SX || x > SX + SW || y < SY || y > SY + SH) return;
    const q = cm === 't' ? (x - SX) / SW * tmax : (zeroY - y) / (SH / 8) * ref.vdiv; setCur(c => c.length === 1 ? [c[0], q] : [q]);
  };
  const specs = useMemo(() => sc.raw.map(r => r && r.length > 8 ? spectrum(sc.t, r) : null), [sc.raw, sc.t]);
  const all = specs.flatMap(s => s ?? []); const topdB = all.length ? Math.max(...all.map(p => 20 * Math.log10(Math.max(p.v, 1e-9)))) : 0; const yb = Math.ceil(topdB / 10) * 10 + 10, ya = yb - 90;
  const fa = specs.find(s => s)?.[0]?.f ?? 1, fb = specs.find(s => s)?.slice(-1)[0]?.f ?? 10;
  const ms = sc.raw.map((r, i) => r && r.length > 2 ? { n: `CH${i + 1}`, c: i ? '#4fd8ff' : '#ffd54a', m: measure(sc.t, r) } : null).filter(Boolean) as { n: string; c: string; m: ReturnType<typeof measure> }[];
  const [c1, c2] = cur;
  const channel = (i: 1 | 2) => {
    const R = B as Record<string, unknown>, set = (k: string, v: unknown) => setB({ [k + i]: v } as Partial<Bench>), q = sc.tr[i - 1], off = !!R['off' + i], pos = (R['p' + i] as number) ?? 0, manual = R['v' + i] as number | undefined;
    return <Box title={`CH${i}`} c={i === 1 ? '#c9a400' : '#1593b5'}>
      <div className="dials"><Dial name="VOLTS/DIV" value={manual ? si(manual, 'V') : `auto ${si(q.vdiv, 'V')}`} frac={Math.log10((manual ?? q.vdiv) / 0.001) / 4} turn={n => set('v', detent(VDIVS, manual ?? q.vdiv, n))} reset={() => set('v', undefined)} />
        <Dial name="POSITION" value={`${pos.toFixed(1)} div`} frac={(pos + 6) / 12} turn={n => set('p', clamp(pos + n * 0.2, -6, 6))} reset={() => set('p', 0)} /></div>
      <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
        <button aria-pressed={!off} onClick={() => set('off', !off)}>ON</button>
        {(['dc', 'ac', 'gnd'] as const).map(k => <button key={k} aria-pressed={((R['cp' + i] as string) ?? 'dc') === k} onClick={() => set('cp', k)}>{k.toUpperCase()}</button>)}
        <button aria-pressed={!!R['inv' + i]} onClick={() => set('inv', !R['inv' + i])}>INV</button>
        <button aria-pressed={!!R['x' + i]} onClick={() => set('x', !R['x' + i])}>×10</button></div></Box>;
  };
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" onPointerDown={click} role="img" aria-label={T('Écran de l\'oscilloscope', 'Oscilloscope screen')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} />
        {disp !== 'fft' ? <><ScopeScreen x={SX} y={SY} w={SW} h={SH} fs={17} t={sc.t} traces={sc.tr} tdiv={tdiv} trig={sc.trig} running={sc.t.length > 0} status={sc.status} hpos={hpos} xy={disp === 'xy'} />
          {disp === 'yt' && cur.map((q, i) => cm === 't' ? <g key={i}><path d={`M${SX + q / tmax * SW} ${SY}V${SY + SH}`} stroke="#fff" strokeDasharray="6 5" opacity={0.8} /><text x={SX + q / tmax * SW + 5} y={SY + 40} fill="#fff" fontSize={14}>{i ? 'B' : 'A'}</text></g>
            : <g key={i}><path d={`M${SX} ${zeroY - q / ref.vdiv * SH / 8}H${SX + SW}`} stroke="#fff" strokeDasharray="6 5" opacity={0.8} /><text x={SX + SW - 16} y={zeroY - q / ref.vdiv * SH / 8 - 5} fill="#fff" fontSize={14}>{i ? 'B' : 'A'}</text></g>)}</>
          : <g>{specs[0] || specs[1] ? <>
            <Axis x0={SX} y0={SY} w={SW} h={SH} fa={Math.max(fa, 1e-3)} fb={fb} ya={ya} yb={yb} unit="dBV" />
            {specs.map((s, k) => s && <polyline key={k} fill="none" stroke={k ? '#4fd8ff' : '#ffd54a'} strokeWidth={1.8} points={s.map(p => `${SX + lg(p.f, Math.max(fa, 1e-3), fb, SW)},${SY + SH - Math.max(0, Math.min(1, (20 * Math.log10(Math.max(p.v, 1e-9)) - ya) / (yb - ya))) * SH}`).join(' ')} />)}</> : <text x={W / 2} y={H / 2} fill="#9fe8b4" textAnchor="middle" fontSize={20}>{T('Posez une sonde (CH1/CH2) sur la plaque.', 'Place a probe (CH1/CH2) on the board.')}</text>}</g>}
      </svg>
      <p className="hint">{disp === 'fft' ? T('FFT (fenêtre de Hann) : amplitude efficace de chaque fréquence, axe logarithmique.', 'FFT (Hann window): rms amplitude at each frequency, log axis.') : T('Cliquez deux fois sur l\'écran pour placer les curseurs A et B.', 'Click twice on the screen to place cursors A and B.')}</p>
      {sc.status === 'WAIT' && <p className="warn">{T('En attente d\'un déclenchement : réglez le niveau, la pente ou la source.', 'Waiting for a trigger: adjust the level, slope or source.')}</p>}
      {sc.err && <p className="warn">{sc.err}</p>}
      <table className="anal-t"><thead><tr><th /><th>Vpp</th><th>Vmax</th><th>Vmin</th><th>Vrms</th><th>{T('Moy.', 'Mean')}</th><th>f</th><th>T</th><th>{T('Rap.', 'Duty')}</th><th>tr</th></tr></thead><tbody>
        {ms.map(({ n, c, m }) => <tr key={n}><th style={{ color: c }}>{n}</th><td>{si(m.vpp, 'V')}</td><td>{si(m.vmax, 'V')}</td><td>{si(m.vmin, 'V')}</td><td>{si(m.rms, 'V')}</td><td>{si(m.mean, 'V')}</td><td>{m.f ? si(m.f, 'Hz') : '—'}</td><td>{m.f ? si(1 / m.f, 's') : '—'}</td><td>{m.f ? Math.round(m.duty * 100) + ' %' : '—'}</td><td>{m.rise ? si(m.rise, 's') : '—'}</td></tr>)}</tbody></table>
      {c1 !== undefined && disp === 'yt' && (cm === 't' ? <p className="anal-cur">A {si(c1, 's')}{c2 !== undefined && <> · B {si(c2, 's')} · <b>Δt {si(Math.abs(c2 - c1), 's')}</b> · <b>1/Δt {si(1 / Math.max(1e-12, Math.abs(c2 - c1)), 'Hz')}</b></>}<br />
        {sc.raw.map((r, i) => r && <span key={i} style={{ color: i ? '#4fd8ff' : '#ffd54a' }}>CH{i + 1} : {si(val(r, c1) ?? 0, 'V')}{c2 !== undefined && <> → {si(val(r, c2) ?? 0, 'V')} (Δ {si((val(r, c2) ?? 0) - (val(r, c1) ?? 0), 'V')}) </>} </span>)}</p>
        : <p className="anal-cur">A {si(c1, 'V')}{c2 !== undefined && <> · B {si(c2, 'V')} · <b>ΔV {si(Math.abs(c2 - c1), 'V')}</b></>}</p>)}
    </div>
    <div className="anal-side">
      <div className="row" style={{ gap: 4 }}>
        <button className={sc.status === 'STOP' ? 'run' : 'p'} aria-pressed={sc.status === 'STOP'} onClick={ctl.run}>RUN/STOP</button><button onClick={ctl.single}>SINGLE</button><button onClick={ctl.auto}>AUTOSET</button></div>
      {channel(1)}{channel(2)}
      <Box title={T('Calcul (MATH)', 'Math')} c="#c2428f"><div className="row" style={{ gap: 4 }}>{([[undefined, 'OFF'], ['add', 'CH1+CH2'], ['sub', 'CH1−CH2'], ['mul', 'CH1×CH2']] as [MathOp | undefined, string][]).map(([k, n]) => <button key={n} aria-pressed={B.math === k} onClick={() => setB({ math: k })}>{n}</button>)}</div></Box>
      <Box title={T('Horizontal', 'Horizontal')}><div className="dials">
        <Dial name="SEC/DIV" value={si(tdiv, 's')} frac={Math.log10(tdiv / 1e-6) / 6} turn={n => setB({ tdiv: detent(TDIVS, tdiv, n) })} />
        <Dial name="POSITION" value={`${hpos.toFixed(1)} div`} frac={(hpos + 5) / 10} turn={n => setB({ hpos: clamp(hpos + n * 0.2, -5, 5) })} reset={() => setB({ hpos: 0 })} /></div></Box>
      <Box title={T('Déclenchement', 'Trigger')} c="#d9822b"><div className="dials">
        <Dial name="LEVEL" value={B.tlev === undefined ? `50 % (${si(sc.trig?.level ?? 0, 'V')})` : si(B.tlev, 'V')} frac={0.5 + ((B.tlev ?? sc.trig?.level ?? 0) / ((ref.vdiv || 1) * 8))} turn={n => setB({ tlev: +((B.tlev ?? sc.trig?.level ?? 0) + n * ref.vdiv / 10).toPrecision(4) })} reset={() => setB({ tlev: undefined })} /></div>
        <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
          {([['auto', 'CH1'], ['ch2', 'CH2'], ['off', T('Libre', 'Free-run')]] as const).map(([k, n]) => <button key={k} aria-pressed={(B.trig === 'ch1' || !B.trig ? 'auto' : B.trig) === k} onClick={() => setB({ trig: k })}>{n}</button>)}
          {(['auto', 'norm'] as const).map(k => <button key={k} aria-pressed={(B.tmode ?? 'auto') === k} onClick={() => setB({ tmode: k })}>{k === 'auto' ? 'AUTO' : 'NORMAL'}</button>)}
          <button aria-pressed={(B.slope ?? 'rise') === 'rise'} onClick={() => setB({ slope: 'rise' })} aria-label={T('Front montant', 'Rising edge')}>↗</button><button aria-pressed={B.slope === 'fall'} onClick={() => setB({ slope: 'fall' })} aria-label={T('Front descendant', 'Falling edge')}>↘</button></div></Box>
      <Box title={T('Affichage et curseurs', 'Display and cursors')}><div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
        {(['yt', 'xy', 'fft'] as const).map(k => <button key={k} aria-pressed={disp === k} onClick={() => setB({ disp: k })}>{k === 'yt' ? 'Y-T' : k === 'xy' ? 'X-Y' : 'FFT'}</button>)}
        {(['t', 'v'] as const).map(k => <button key={k} aria-pressed={cm === k} onClick={() => { setB({ cur: k }); setCur([]); }}>{k === 't' ? T('Curseurs temps', 'Time cursors') : T('Curseurs tension', 'Voltage cursors')}</button>)}
        <button onClick={() => setCur([])}>{T('Effacer les curseurs', 'Clear cursors')}</button></div></Box>
    </div></div>;
}
