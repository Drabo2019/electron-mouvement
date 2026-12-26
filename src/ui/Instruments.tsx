// Instruments de paillasse posés derrière la plaque d'essai : alimentation, multimètre et oscilloscope, avec cordons et pointes de touche.
// Coordonnées du dessin de la plaque (mils). Les instruments occupent la bande au-dessus de la plaque.
import { fmt } from '../core/library';
import { scopeStats } from '../core/measure';

export const BENCH_Y0 = -1150, BENCH_H = 800, BENCH_Y1 = BENCH_Y0 + BENCH_H;
export const PSU = { x: -200, w: 900 }, DMM = { x: 800, w: 900 }, SCOPE = { x: 1800, w: 1300 }, GEN = { x: 3200, w: 800 }, SA = { x: 4100, w: 1300 }, IR = { x: 5500, w: 1100 };
export const JACK: Record<string, [number, number]> = {
  dmmRed: [DMM.x + 250, BENCH_Y1 - 70], dmmBlack: [DMM.x + 650, BENCH_Y1 - 70],
  psuPlus: [PSU.x + 640, BENCH_Y1 - 70], psuMinus: [PSU.x + 780, BENCH_Y1 - 70],
  ch1: [SCOPE.x + 330, BENCH_Y1 - 70], ch2: [SCOPE.x + 560, BENCH_Y1 - 70], gen: [GEN.x + 400, BENCH_Y1 - 70],
};
export const BENCH_BOX = `-300 ${BENCH_Y0 - 100} 7000 ${BENCH_H + 100}`;

const font = 'ui-monospace,Consolas,"Courier New",monospace';
// Bouton rotatif : glisser vers le haut ou le bas (un cran tous les 4 px), cliquer à droite (+) ou à gauche (−), ou flèches du clavier.
let grab: { y: number; moved: boolean } | null = null;
export const Knob = ({ x, y, r = 46, a = -40, onTurn, name }: { x: number; y: number; r?: number; a?: number; onTurn?: (step: number) => void; name?: string }) => <g transform={`translate(${x} ${y})`}
  {...(onTurn ? { role: 'button', tabIndex: 0, 'aria-label': name, style: { cursor: 'ns-resize', touchAction: 'none' as const },
    onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); grab = { y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e: React.PointerEvent) => { if (!grab) return; e.stopPropagation(); const n = Math.trunc((grab.y - e.clientY) / 4); if (n) { grab = { y: e.clientY, moved: true }; onTurn(n); } },
    onPointerUp: (e: React.PointerEvent) => { if (grab && !grab.moved) { const b = e.currentTarget.getBoundingClientRect(); onTurn(e.clientX > b.left + b.width / 2 ? 1 : -1); } grab = null; },
    onKeyDown: (e: React.KeyboardEvent) => { const n = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (n) { e.preventDefault(); onTurn(n); } } } : {})}>
  {name && <title>{name}</title>}<circle r={r} fill="#14171c" stroke="#000" strokeWidth={4} /><circle r={r - 8} fill="#3a404b" /><path d={`M0 0V${-(r - 10)}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} /></g>;
// angle d'un bouton : 270° de course entre ses butées
export const angle = (frac: number) => -135 + 270 * Math.max(0, Math.min(1, frac));
const Jack = ({ x, y, c, label, hot, onClick }: { x: number; y: number; c: string; label: string; hot?: boolean; onClick?: () => void }) =>
  <g onPointerDown={e => { e.stopPropagation(); onClick?.(); }} style={{ cursor: onClick ? 'pointer' : 'default' }}>
    <circle cx={x} cy={y} r={hot ? 60 : 50} fill="#0d0f13" stroke={hot ? 'var(--primary)' : '#555b66'} strokeWidth={hot ? 10 : 6} /><circle cx={x} cy={y} r={32} fill={c} stroke="#000" strokeWidth={4} /><circle cx={x} cy={y} r={11} fill="#0d0f13" />
    <text x={x} y={y + 92} textAnchor="middle" fontSize={34} fontWeight={700} fill="#d6dae2">{label}</text></g>;
// Touche de façade, avec voyant quand la fonction est active.
const Btn = ({ x, y, w, label, on, c = '#2ee37b', onClick }: { x: number; y: number; w: number; label: string; on?: boolean; c?: string; onClick?: () => void }) =>
  <g role="button" tabIndex={0} aria-label={label} aria-pressed={on} style={{ cursor: 'pointer' }} onPointerDown={e => { e.stopPropagation(); onClick?.(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}>
    <rect x={x} y={y} width={w} height={58} rx={12} fill={on ? c : '#2b303a'} stroke="#000" strokeWidth={5} />
    <text x={x + w / 2} y={y + 39} textAnchor="middle" fontSize={27} fontWeight={800} fill={on ? '#04140a' : '#e8ebf2'}>{label}</text></g>;
const Body = ({ x, w, fill, title }: { x: number; w: number; fill: string; title: string }) => <g>
  <rect x={x + 14} y={BENCH_Y0 + 20} width={w} height={BENCH_H} rx={40} fill="#000" opacity={0.22} />
  <rect x={x} y={BENCH_Y0} width={w} height={BENCH_H} rx={40} fill={fill} stroke="#0008" strokeWidth={6} />
  <rect x={x + 10} y={BENCH_Y0 + 10} width={w - 20} height={BENCH_H / 3} rx={32} fill="#fff" opacity={0.07} />
  <text x={x + 40} y={BENCH_Y0 + 62} fontSize={38} fontWeight={700} fill="#e8ebf2" letterSpacing={3}>{title}</text></g>;
const Led = ({ x, y, on, c = '#2ee37b' }: { x: number; y: number; on: boolean; c?: string }) => <g><circle cx={x} cy={y} r={14} fill={on ? c : '#233' } stroke="#000" strokeWidth={3} />{on && <circle cx={x} cy={y} r={30} fill={c} opacity={0.3} />}</g>;

export function Psu({ volts, amps, on, set, limit, cc, onVolts, onLimit, onOutput }: { onOutput: () => void; volts: string; amps: string; on: boolean; set: number; limit: number; cc: boolean; onVolts?: (step: number) => void; onLimit: (step: number) => void }) {
  const x = PSU.x, y = BENCH_Y0; return <g role="img" aria-label="DC power supply">
    <Body x={x} w={PSU.w} fill="#394150" title="DC POWER SUPPLY" />
    {[['V', volts, 130], ['A', amps, 400]].map(([u, v, dy]) => <g key={u as string}><rect x={x + 60} y={y + (dy as number)} width={420} height={190} rx={14} fill="#05100a" stroke="#000" strokeWidth={6} />
      <text x={x + 450} y={y + (dy as number) + 128} textAnchor="end" fontSize={110} fontFamily={font} fontWeight={700} fill={on ? '#46ff8f' : '#1c4a30'}>{v as string}</text>
      <text x={x + 82} y={y + (dy as number) + 54} fontSize={34} fill="#2c8a55" fontFamily={font}>{u === 'V' ? 'VOLTS' : 'AMPS'}</text></g>)}
    <Knob x={x + 640} y={y + 230} r={70} a={angle(set / 30)} onTurn={onVolts} name="VOLTAGE" /><Knob x={x + 640} y={y + 470} r={52} a={angle(Math.log10(limit / 0.001) / Math.log10(3000))} onTurn={onLimit} name="CURRENT" />
    <text x={x + 640} y={y + 330} textAnchor="middle" fontSize={28} fill="#aab2c0">VOLTAGE</text><Led x={x + 800} y={y + 280} on={on && !cc} /><text x={x + 800} y={y + 330} textAnchor="middle" fontSize={24} fill="#aab2c0">C.V</text><Led x={x + 800} y={y + 420} on={on && cc} c="#ff5a4a" /><text x={x + 800} y={y + 470} textAnchor="middle" fontSize={24} fill="#aab2c0">C.C</text><text x={x + 270} y={y + 650} textAnchor="middle" fontSize={32} fill="#aab2c0" fontFamily={font}>{`SET ${set.toFixed(1)} V · LIM ${fmt(limit, 'A')}`}</text><text x={x + 640} y={y + 556} textAnchor="middle" fontSize={28} fill="#aab2c0">CURRENT</text>
    <Btn x={x + 740} y={y + 110} w={130} label="OUTPUT" on={on} onClick={onOutput} />
    <Jack x={x + 640} y={BENCH_Y1 - 70} c="#e5484d" label="+" /><Jack x={x + 780} y={BENCH_Y1 - 70} c="#222" label="−" /></g>;
}

export const DMM_MODES = ['dcv', 'dca', 'acv', 'ohm', 'cont', 'diode', 'cap', 'hz'] as const; export type DmmMode = typeof DMM_MODES[number];
const DMM_SYM = ['V⎓', 'A⎓', 'V~', 'Ω', '•))', '▷|', '⊣⊢', 'Hz'];
export function Dmm({ reading, unit, state, mode, red, black, onJack, onMode, held, onKey }: { held: { hold: boolean; rel: boolean; mm: boolean }; onKey: (k: 'hold' | 'rel' | 'mm') => void; reading: string; unit: string; state: string; mode: DmmMode; red?: string; black?: string; onJack: (k: string) => void; onMode: (m?: DmmMode) => void }) {
  const x = DMM.x, y = BENCH_Y0, mi = DMM_MODES.indexOf(mode); return <g role="img" aria-label="Multimeter">
    <Body x={x} w={DMM.w} fill="#e8a90d" title="MULTIMETER" />
    <rect x={x + 90} y={y + 100} width={DMM.w - 180} height={250} rx={18} fill="#aebba0" stroke="#222" strokeWidth={8} /><rect x={x + 90} y={y + 100} width={DMM.w - 180} height={250} rx={18} fill="#000" opacity={0.06} />
    <text x={x + DMM.w - 130} y={y + 270} textAnchor="end" fontSize={130} fontFamily={font} fontWeight={700} fill="#1a2418">{reading}</text>
    <text x={x + DMM.w - 130} y={y + 330} textAnchor="end" fontSize={44} fontFamily={font} fill="#1a2418">{unit}</text><text x={x + 130} y={y + 150} fontSize={34} fontFamily={font} fill="#1a2418">{state}</text><text x={x + 130} y={y + 330} fontSize={30} fontFamily={font} fill="#1a2418">AUTO · 10 MΩ</text>
    <g transform={`translate(${x + DMM.w / 2} ${y + 500})`} onPointerDown={e => { e.stopPropagation(); onMode(); }} style={{ cursor: 'pointer' }}><circle r={120} fill="#1d2027" stroke="#000" strokeWidth={6} />{DMM_SYM.map((k, i) => { const a = (-126 + i * 36) * Math.PI / 180; return <text key={k} onPointerDown={e => { e.stopPropagation(); onMode(DMM_MODES[i]); }} x={Math.sin(a) * 152} y={-Math.cos(a) * 152 + 10} textAnchor="middle" fontSize={32} fontWeight={i === mi ? 800 : 500} fill={i === mi ? '#fff' : '#3a2a00'}>{k}</text>; })}
      <circle r={78} fill="#3a404b" stroke="#000" strokeWidth={4} /><path d="M0 0V-62" stroke="#fff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${-126 + mi * 36})`} /></g>
    <Btn x={x + 60} y={y + 390} w={140} label="HOLD" on={held.hold} c="#ffd54a" onClick={() => onKey('hold')} /><Btn x={x + 60} y={y + 470} w={140} label="REL Δ" on={held.rel} c="#ffd54a" onClick={() => onKey('rel')} /><Btn x={x + DMM.w - 200} y={y + 390} w={140} label="MIN MAX" on={held.mm} c="#ffd54a" onClick={() => onKey('mm')} />
    <Jack x={JACK.dmmRed[0]} y={JACK.dmmRed[1]} c="#e5484d" label={red ? 'V Ω' : 'V Ω ▸'} hot={!red} onClick={() => onJack('red')} />
    <Jack x={JACK.dmmBlack[0]} y={JACK.dmmBlack[1]} c="#222" label={black ? 'COM' : 'COM ▸'} hot={!black} onClick={() => onJack('black')} /></g>;
}

export interface Trace { c: string; v: number[] | null; vdiv: number; mode: 'dc' | 'ac' | 'gnd'; name: string; pos?: number /* position verticale, en divisions */ }
// Choix d'une sensibilité 1-2-5 pour que la courbe tienne dans l'écran.
export const niceVdiv = (peak: number, divs: number) => { const need = Math.max(peak, 1e-6) / divs; const e = Math.pow(10, Math.floor(Math.log10(need))); const m = need / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };
// Voie vue à l'écran : couplage (DC, AC retire la moyenne, GND = zéro) puis sensibilité automatique si elle n'est pas imposée.
export function shape(raw: number[] | null, mode: 'dc' | 'ac' | 'gnd', manual?: number): { v: number[] | null; vdiv: number; zero: 'mid' | 'low' } {
  if (!raw) return { v: null, vdiv: manual || 1, zero: 'mid' };
  const m = raw.reduce((a, b) => a + b, 0) / raw.length; const v = mode === 'gnd' ? raw.map(() => 0) : mode === 'ac' ? raw.map(x => x - m) : raw; const lo = Math.min(...v), hi = Math.max(...v); const uni = mode === 'dc' && lo >= -1e-9 && hi > 1e-9;
  return { v, zero: uni ? 'low' : 'mid', vdiv: manual || niceVdiv(uni ? hi : Math.max(Math.abs(hi), Math.abs(lo)), uni ? 6.6 : 3.6) };
}
// Écran d'oscilloscope (dix divisions sur huit) : réutilisé par l'appareil de la paillasse et par la grande fenêtre d'analyse.
export function ScopeScreen({ x, y, w, h, fs, t, traces, tdiv, trig, running, fft, xy, hpos = 0, status }: { xy?: boolean; hpos?: number; status?: string; x: number; y: number; w: number; h: number; fs: number; t: number[]; traces: (Trace & { zero: 'mid' | 'low' })[]; tdiv: number; trig?: { ch: number; level: number }; running: boolean; fft?: boolean }) {
  const dx = w / 10, dy = h / 8, tmax = tdiv * 10, id = `scr${Math.round(x)}${Math.round(y)}`; const X = (tt: number) => x + (tt / tmax) * w;
  const zero = (q: { zero: 'mid' | 'low'; pos?: number }) => y + (q.zero === 'low' ? h - dy : h / 2) - (q.pos ?? 0) * dy; const Y = (q: Trace & { zero: 'mid' | 'low' }, v: number) => zero(q) - (v / q.vdiv) * dy;
  return <g>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath><rect x={x} y={y} width={w} height={h} fill="#06140f" />
    <g stroke="#1f5a45" strokeWidth={Math.max(1, fs / 14)}>{Array.from({ length: 11 }, (_, i) => <path key={'v' + i} d={`M${x + i * dx} ${y}V${y + h}`} opacity={i % 5 === 0 ? 0.9 : 0.5} />)}{Array.from({ length: 9 }, (_, i) => <path key={'h' + i} d={`M${x} ${y + i * dy}H${x + w}`} opacity={i === 4 ? 0.9 : 0.5} />)}</g>
    {xy && traces[0]?.v && traces[1]?.v && <g clipPath={`url(#${id})`}><polyline fill="none" stroke="#9fe8b4" strokeWidth={Math.max(2, fs / 6)} points={traces[0].v.map((v, i) => `${(x + w / 2 + (v / traces[0].vdiv + (traces[0].pos ?? 0) + (traces[0].zero === 'low' ? -3 : 0)) * dx).toFixed(1)},${Y(traces[1], traces[1].v![i]).toFixed(1)}`).join(' ')} /></g>}
    <g clipPath={`url(#${id})`}>{!xy && traces.map((q, k) => q.v && t.length > 1 ? <polyline key={k} fill="none" stroke={q.c} strokeWidth={Math.max(2, fs / 6)} strokeLinejoin="round" points={q.v.map((v, i) => `${X(t[i]).toFixed(1)},${Math.max(y - 40, Math.min(y + h + 40, Y(q, v))).toFixed(1)}`).join(' ')} /> : null)}</g>
    {!xy && traces.map((q, k) => q.v ? <path key={'g' + k} d={`M${x - fs * 0.1} ${zero(q) - fs * 0.35}L${x + fs * 0.55} ${zero(q)}L${x - fs * 0.1} ${zero(q) + fs * 0.35}Z`} fill={q.c} /> : null)}
    {traces.map((q, k) => { if (!q.v || t.length < 2 || q.mode === 'gnd' || q.name === 'MATH') return null; const m = scopeStats(t, q.v); return <text key={'m' + k} x={x + 12} y={y + fs * (1.1 + k * 1.15)} fontSize={fs * 0.9} fontFamily={font} fill={q.c}>{`${q.name.slice(0, 3)} Vpp ${fmt(m.vpp, 'V')} · Vavg ${fmt(m.mean, 'V')}${m.f ? ` · ${fmt(m.f, 'Hz')}` : ''}`}</text>; })}
    {trig && !xy && <path d={`M${x + (5 + hpos) * dx} ${y + fs * 0.6}l${-fs * 0.35} ${-fs * 0.6}h${fs * 0.7}z`} fill="#ff9f43" />}
    {status && <text x={x + w - 12} y={y + fs * 1.1} textAnchor="end" fontSize={fs} fontWeight={700} fontFamily={font} fill={status === 'STOP' ? '#ff6b6b' : status === 'WAIT' ? '#ffd54a' : '#9fe8b4'}>{status}</text>}
    {trig && !xy && traces[trig.ch]?.v && <path d={`M${x + w + fs * 0.1} ${Y(traces[trig.ch], trig.level)}l${-fs * 0.6} ${-fs * 0.3}v${fs * 0.6}z`} fill={traces[trig.ch].c} />}
    {traces.map((q, k) => q.v ? <text key={'l' + k} x={x + 12 + k * fs * 11} y={y + h - fs * 0.5} fontSize={fs} fontFamily={font} fill={q.c}>{`${q.name} ${fmt(q.vdiv, 'V')}/div${q.mode === 'ac' ? ' ~' : q.mode === 'gnd' ? ' GND' : ''}`}</text> : null)}
    <text x={x + w - 12} y={y + h - fs * 0.5} textAnchor="end" fontSize={fs} fontFamily={font} fill="#9fe8b4">{fft ? 'FFT' : xy ? 'X-Y (CH1 → X, CH2 → Y)' : `${fmt(tdiv, 's')}/div`}</text>
    {!running && <text x={x + w / 2} y={y + h / 2} textAnchor="middle" fontSize={fs * 1.6} fontFamily={font} fill="#9fe8b4" opacity={0.7}>▶ …</text>}</g>;
}
export function Scope({ t, traces, tdiv, ch1, ch2, onJack, running, trig, onTdiv, onVdiv, status, hpos, xy, onRun, onSingle, onAuto }: { status?: string; hpos?: number; xy?: boolean; onRun: () => void; onSingle: () => void; onAuto: () => void; onTdiv: (step: number) => void; onVdiv: (ch: 1 | 2, step: number) => void; t: number[]; traces: (Trace & { zero: 'mid' | 'low' })[]; tdiv: number; ch1?: string; ch2?: string; onJack: (k: string) => void; running: boolean; trig?: { ch: number; level: number } }) {
  const x = SCOPE.x, y = BENCH_Y0, SX = x + 60, SY = y + 100, SW = 800, SH = 600;
  return <g role="img" aria-label="Oscilloscope">
    <Body x={x} w={SCOPE.w} fill="#2a2f39" title="OSCILLOSCOPE" />
    <rect x={SX - 12} y={SY - 12} width={SW + 24} height={SH + 24} rx={20} fill="#0a0c0f" stroke="#000" strokeWidth={6} />
    <ScopeScreen x={SX} y={SY} w={SW} h={SH} fs={28} t={t} traces={traces} tdiv={tdiv} trig={trig} running={running} status={status} hpos={hpos} xy={xy} />
    <Btn x={x + 880} y={y + 570} w={190} label="RUN/STOP" on={status !== 'STOP'} c={status === 'STOP' ? '#ff6b6b' : '#2ee37b'} onClick={onRun} /><Btn x={x + 1085} y={y + 570} w={180} label="SINGLE" onClick={onSingle} /><Btn x={x + 880} y={y + 645} w={385} label="AUTOSET" onClick={onAuto} />
    <Knob x={x + 1050} y={y + 200} r={70} a={angle(Math.log10(tdiv / 1e-6) / 6)} onTurn={onTdiv} name="SEC/DIV" />{([1, 2] as const).map(i => <Knob key={i} x={x + 910 + i * 140} y={y + 420} r={52} a={angle(Math.log10(traces[i - 1].vdiv / 0.001) / 4)} onTurn={n => onVdiv(i, n)} name={`CH${i} VOLTS/DIV`} />)}
    <text x={x + 1050} y={y + 300} textAnchor="middle" fontSize={26} fill="#aab2c0">SEC/DIV</text><text x={x + 1120} y={y + 515} textAnchor="middle" fontSize={26} fill="#aab2c0">VOLTS/DIV</text>
    <Jack x={JACK.ch1[0]} y={JACK.ch1[1]} c="#ffd54a" label={ch1 ? 'CH1' : 'CH1 ▸'} hot={!ch1} onClick={() => onJack('ch1')} />
    <Jack x={JACK.ch2[0]} y={JACK.ch2[1]} c="#4fd8ff" label={ch2 ? 'CH2' : 'CH2 ▸'} hot={!ch2} onClick={() => onJack('ch2')} /></g>;
}

// Générateur de fonctions : sinus, carré, triangle ; sa sortie (50 Ω) se pose dans un trou de la plaque.
export function GenBody({ wave, f, amp, on, hole, onJack, onFreq, onAmp, onWave, out, onOutput }: { out: boolean; onOutput: () => void; wave: string; f: string; amp: string; on: boolean; hole?: string; onJack: () => void; onFreq: (step: number) => void; onAmp: (step: number) => void; onWave: () => void }) {
  const x = GEN.x, y = BENCH_Y0, p = wave === 'noise' ? 'M0 40L15 10L30 70L45 25L60 80L75 0L90 50L105 20L120 75L135 35L150 60L165 5L180 40' : wave === 'dc' ? 'M0 40H180' : wave === 'sine' ? 'M0 40C30 -20 60 -20 90 40S150 100 180 40' : wave === 'tri' ? 'M0 40L45 0L135 80L180 40' : 'M0 80V0H90V80H180V0';
  return <g role="img" aria-label="Function generator"><Body x={x} w={GEN.w} fill="#2f4a63" title="FUNCTION GEN" />
    <rect x={x + 60} y={y + 110} width={GEN.w - 120} height={240} rx={14} fill="#05100a" stroke="#000" strokeWidth={6} />
    <g transform={`translate(${x + 100} ${y + 150})`} onPointerDown={e => { e.stopPropagation(); onWave(); }} style={{ cursor: 'pointer' }}><rect x={-20} y={-30} width={220} height={140} fill="transparent" /><path d={p} fill="none" stroke={on ? '#46ff8f' : '#1c4a30'} strokeWidth={9} /></g>
    <text x={x + GEN.w - 100} y={y + 220} textAnchor="end" fontSize={74} fontFamily={font} fontWeight={700} fill={on ? '#46ff8f' : '#1c4a30'}>{f}</text><text x={x + GEN.w - 100} y={y + 300} textAnchor="end" fontSize={56} fontFamily={font} fill={on ? '#46ff8f' : '#1c4a30'}>{amp}</text>
    <Knob x={x + 200} y={y + 500} r={56} onTurn={onFreq} name="FREQ" /><Knob x={x + 600} y={y + 500} r={56} onTurn={onAmp} name="AMPL" />
    <text x={x + 200} y={y + 600} textAnchor="middle" fontSize={28} fill="#d6dae2">FREQ</text><text x={x + 600} y={y + 600} textAnchor="middle" fontSize={28} fill="#d6dae2">AMPL</text>
    <Btn x={x + 300} y={y + 395} w={200} label="OUTPUT" on={out} onClick={onOutput} />
    <Jack x={JACK.gen[0]} y={JACK.gen[1]} c="#2fa84f" label={hole ? 'OUT 50Ω' : 'OUT ▸'} hot={!hole} onClick={onJack} /></g>;
}
// Analyseur de spectre : aperçu de la courbe (valeurs 0 à 1) ; la grande vue est dans la fenêtre d'analyse.
export function SaBody({ pts, label, on }: { pts: number[]; label: string; on: boolean }) {
  const x = SA.x, y = BENCH_Y0, SX = x + 60, SY = y + 100, SW = 900, SH = 560;
  return <g role="img" aria-label="Spectrum analyzer"><Body x={x} w={SA.w} fill="#3a2f4a" title="SPECTRUM ANALYZER" />
    <rect x={SX - 12} y={SY - 12} width={SW + 24} height={SH + 24} rx={20} fill="#0a0c0f" stroke="#000" strokeWidth={6} /><rect x={SX} y={SY} width={SW} height={SH} fill="#071016" />
    <g stroke="#24475a" strokeWidth={2}>{Array.from({ length: 11 }, (_, i) => <path key={'v' + i} d={`M${SX + i * SW / 10} ${SY}V${SY + SH}`} />)}{Array.from({ length: 9 }, (_, i) => <path key={'h' + i} d={`M${SX} ${SY + i * SH / 8}H${SX + SW}`} />)}</g>
    {on && pts.length > 1 && <polyline fill="none" stroke="#ffd54a" strokeWidth={4} strokeLinejoin="round" points={pts.map((v, i) => `${(SX + i / (pts.length - 1) * SW).toFixed(1)},${(SY + SH - Math.max(0, Math.min(1, v)) * SH).toFixed(1)}`).join(' ')} />}
    <text x={SX + 14} y={SY + SH - 16} fontSize={28} fontFamily={font} fill="#9fe8b4">{on ? label : '—'}</text>
    <Knob x={x + 1130} y={y + 220} r={70} a={40} /><Knob x={x + 1130} y={y + 450} r={52} a={-30} />
    <circle cx={x + 1130} cy={y + 640} r={34} fill="#0d0f13" stroke="#555b66" strokeWidth={6} /><text x={x + 1130} y={y + 722} textAnchor="middle" fontSize={26} fill="#d6dae2" fontWeight={700}>RF IN 50Ω</text></g>;
}

// Caméra thermique : l'écran montre l'image infrarouge calculée (url) et la température maximale ; le détail est dans la fenêtre d'analyse.
export function IrBody({ url, label, on, tmax, hot, smooth }: { url: string; label: string; on: boolean; tmax?: number; hot?: string; smooth?: boolean }) {
  const x = IR.x, y = BENCH_Y0, SX = x + 70, SY = y + 100, SW = 760, SH = 570;
  return <g role="img" aria-label="Thermal camera"><Body x={x} w={IR.w} fill="#4a3a2a" title="THERMAL CAMERA" />
    <rect x={SX - 12} y={SY - 12} width={SW + 24} height={SH + 24} rx={20} fill="#0a0c0f" stroke="#000" strokeWidth={6} /><rect x={SX} y={SY} width={SW} height={SH} fill="#10131a" />
    {on && url ? <image href={url} x={SX} y={SY} width={SW} height={SH} preserveAspectRatio="none" style={{ imageRendering: smooth ? 'auto' : 'pixelated' }} /> : <text x={SX + SW / 2} y={SY + SH / 2} textAnchor="middle" fontSize={44} fontFamily={font} fill="#9fe8b4" opacity={0.7}>▶ …</text>}
    {on && tmax !== undefined && <><text x={SX + 16} y={SY + 44} fontSize={38} fontFamily={font} fontWeight={700} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{tmax.toFixed(1)} °C</text>{hot && <text x={SX + SW - 16} y={SY + 44} textAnchor="end" fontSize={34} fontFamily={font} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{hot}</text>}</>}
    <text x={SX} y={SY + SH + 64} fontSize={28} fontFamily={font} fill="#d6dae2">{label}</text>
    <Knob x={x + 990} y={y + 230} r={46} a={30} /><Knob x={x + 990} y={y + 400} r={36} a={-40} />
    <circle cx={x + 990} cy={y + 600} r={34} fill="#0d0f13" stroke="#555b66" strokeWidth={6} /><circle cx={x + 990} cy={y + 600} r={14} fill="#1b2a44" /></g>;
}

// Cordon de la prise de l'instrument à la pointe posée dans un trou de la plaque.
export function Cable({ from, to, color, onClear }: { from: [number, number]; to: [number, number]; color: string; onClear?: () => void }) {
  const sag = Math.max(160, Math.abs(to[1] - from[1]) * 0.45); const d = `M${from[0]} ${from[1] + 40}C${from[0]} ${from[1] + sag + 40} ${to[0]} ${to[1] - sag - 40} ${to[0]} ${to[1] - 110}`;
  return <g onPointerDown={e => { e.stopPropagation(); onClear?.(); }} style={{ cursor: onClear ? 'pointer' : undefined }}>
    <path d={d} fill="none" stroke="#000" opacity={0.28} strokeWidth={26} strokeLinecap="round" transform="translate(10 14)" /><path d={d} fill="none" stroke="#111" strokeWidth={22} strokeLinecap="round" /><path d={d} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
    <path d={`M${to[0]} ${to[1] - 112}V${to[1] - 40}`} stroke="#111" strokeWidth={34} strokeLinecap="round" /><path d={`M${to[0]} ${to[1] - 112}V${to[1] - 40}`} stroke={color} strokeWidth={22} strokeLinecap="round" />
    <path d={`M${to[0]} ${to[1] - 40}L${to[0]} ${to[1] - 4}`} stroke="#d5d9e0" strokeWidth={10} strokeLinecap="round" /></g>;
}
