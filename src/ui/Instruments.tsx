// Instruments de paillasse posés derrière la plaque d'essai : alimentation, multimètre et oscilloscope, avec cordons et pointes de touche.
// Coordonnées du dessin de la plaque (mils). Les instruments occupent la bande au-dessus de la plaque.
import { fmt } from '../core/library';

export const BENCH_Y0 = -1150, BENCH_H = 800, BENCH_Y1 = BENCH_Y0 + BENCH_H;
export const PSU = { x: -200, w: 900 }, DMM = { x: 800, w: 900 }, SCOPE = { x: 1800, w: 1300 };
export const JACK: Record<string, [number, number]> = {
  dmmRed: [DMM.x + 250, BENCH_Y1 - 70], dmmBlack: [DMM.x + 650, BENCH_Y1 - 70],
  ch1: [SCOPE.x + 330, BENCH_Y1 - 70], ch2: [SCOPE.x + 560, BENCH_Y1 - 70],
};
export const BENCH_BOX = `-300 ${BENCH_Y0 - 100} 3500 ${BENCH_H + 100}`;

const font = 'ui-monospace,Consolas,"Courier New",monospace';
const Knob = ({ x, y, r = 46, a = -40 }: { x: number; y: number; r?: number; a?: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#14171c" stroke="#000" strokeWidth={4} /><circle r={r - 8} fill="#3a404b" /><path d={`M0 0V${-(r - 10)}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} /></g>;
const Jack = ({ x, y, c, label, hot, onClick }: { x: number; y: number; c: string; label: string; hot?: boolean; onClick?: () => void }) =>
  <g onPointerDown={e => { e.stopPropagation(); onClick?.(); }} style={{ cursor: onClick ? 'pointer' : 'default' }}>
    <circle cx={x} cy={y} r={hot ? 60 : 50} fill="#0d0f13" stroke={hot ? 'var(--primary)' : '#555b66'} strokeWidth={hot ? 10 : 6} /><circle cx={x} cy={y} r={32} fill={c} stroke="#000" strokeWidth={4} /><circle cx={x} cy={y} r={11} fill="#0d0f13" />
    <text x={x} y={y + 92} textAnchor="middle" fontSize={34} fontWeight={700} fill="#d6dae2">{label}</text></g>;
const Body = ({ x, w, fill, title }: { x: number; w: number; fill: string; title: string }) => <g>
  <rect x={x + 14} y={BENCH_Y0 + 20} width={w} height={BENCH_H} rx={40} fill="#000" opacity={0.22} />
  <rect x={x} y={BENCH_Y0} width={w} height={BENCH_H} rx={40} fill={fill} stroke="#0008" strokeWidth={6} />
  <rect x={x + 10} y={BENCH_Y0 + 10} width={w - 20} height={BENCH_H / 3} rx={32} fill="#fff" opacity={0.07} />
  <text x={x + 40} y={BENCH_Y0 + 62} fontSize={38} fontWeight={700} fill="#e8ebf2" letterSpacing={3}>{title}</text></g>;
const Led = ({ x, y, on, c = '#2ee37b' }: { x: number; y: number; on: boolean; c?: string }) => <g><circle cx={x} cy={y} r={14} fill={on ? c : '#233' } stroke="#000" strokeWidth={3} />{on && <circle cx={x} cy={y} r={30} fill={c} opacity={0.3} />}</g>;

export function Psu({ volts, amps, on }: { volts: string; amps: string; on: boolean }) {
  const x = PSU.x, y = BENCH_Y0; return <g role="img" aria-label="DC power supply">
    <Body x={x} w={PSU.w} fill="#394150" title="DC POWER SUPPLY" />
    {[['V', volts, 130], ['A', amps, 400]].map(([u, v, dy]) => <g key={u as string}><rect x={x + 60} y={y + (dy as number)} width={420} height={190} rx={14} fill="#05100a" stroke="#000" strokeWidth={6} />
      <text x={x + 450} y={y + (dy as number) + 128} textAnchor="end" fontSize={110} fontFamily={font} fontWeight={700} fill={on ? '#46ff8f' : '#1c4a30'}>{v as string}</text>
      <text x={x + 82} y={y + (dy as number) + 54} fontSize={34} fill="#2c8a55" fontFamily={font}>{u === 'V' ? 'VOLTS' : 'AMPS'}</text></g>)}
    <Knob x={x + 640} y={y + 230} r={70} a={50} /><Knob x={x + 640} y={y + 470} r={52} a={-20} />
    <text x={x + 640} y={y + 330} textAnchor="middle" fontSize={28} fill="#aab2c0">VOLTAGE</text><text x={x + 640} y={y + 556} textAnchor="middle" fontSize={28} fill="#aab2c0">CURRENT</text>
    <Led x={x + 800} y={y + 120} on={on} /><text x={x + 800} y={y + 170} textAnchor="middle" fontSize={24} fill="#aab2c0">OUT</text>
    <Jack x={x + 640} y={BENCH_Y1 - 70} c="#e5484d" label="+" /><Jack x={x + 780} y={BENCH_Y1 - 70} c="#222" label="−" /></g>;
}

export function Dmm({ reading, unit, state, red, black, onJack }: { reading: string; unit: string; state: string; red?: string; black?: string; onJack: (k: string) => void }) {
  const x = DMM.x, y = BENCH_Y0; return <g role="img" aria-label="Multimeter">
    <Body x={x} w={DMM.w} fill="#e8a90d" title="MULTIMETER" />
    <rect x={x + 90} y={y + 100} width={DMM.w - 180} height={250} rx={18} fill="#aebba0" stroke="#222" strokeWidth={8} /><rect x={x + 90} y={y + 100} width={DMM.w - 180} height={250} rx={18} fill="#000" opacity={0.06} />
    <text x={x + DMM.w - 130} y={y + 270} textAnchor="end" fontSize={130} fontFamily={font} fontWeight={700} fill="#1a2418">{reading}</text>
    <text x={x + DMM.w - 130} y={y + 330} textAnchor="end" fontSize={44} fontFamily={font} fill="#1a2418">{unit}</text><text x={x + 130} y={y + 150} fontSize={34} fontFamily={font} fill="#1a2418">{state}</text>
    <g transform={`translate(${x + DMM.w / 2} ${y + 500})`}><circle r={120} fill="#1d2027" stroke="#000" strokeWidth={6} />{['V⎓', 'V~', 'Ω', 'A'].map((k, i) => { const a = (-60 + i * 40) * Math.PI / 180; return <text key={k} x={Math.sin(a) * 150} y={-Math.cos(a) * 150 + 10} textAnchor="middle" fontSize={32} fontWeight={i === 0 ? 800 : 500} fill={i === 0 ? '#fff' : '#3a2a00'}>{k}</text>; })}
      <circle r={78} fill="#3a404b" stroke="#000" strokeWidth={4} /><path d="M0 0L-48-48" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>
    <Jack x={JACK.dmmRed[0]} y={JACK.dmmRed[1]} c="#e5484d" label={red ? 'V Ω' : 'V Ω ▸'} hot={!red} onClick={() => onJack('red')} />
    <Jack x={JACK.dmmBlack[0]} y={JACK.dmmBlack[1]} c="#222" label={black ? 'COM' : 'COM ▸'} hot={!black} onClick={() => onJack('black')} /></g>;
}

export type Trace = { c: string; v: number[] | null };
// Choix d'une sensibilité 1-2-5 pour que la courbe tienne dans l'écran.
export const niceVdiv = (peak: number, divs: number) => { const need = Math.max(peak, 1e-6) / divs; const e = Math.pow(10, Math.floor(Math.log10(need))); const m = need / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };
export function Scope({ t, traces, tdiv, ch1, ch2, onJack, running }: { t: number[]; traces: Trace[]; tdiv: number; ch1?: string; ch2?: string; onJack: (k: string) => void; running: boolean }) {
  const x = SCOPE.x, y = BENCH_Y0, SX = x + 60, SY = y + 100, SW = 800, SH = 600, dx = SW / 10, dy = SH / 8;
  const all = traces.flatMap(q => q.v ?? []); const lo = all.length ? Math.min(...all) : 0, hi = all.length ? Math.max(...all) : 0; const unipolar = lo >= -1e-9;
  const vdiv = niceVdiv(Math.max(Math.abs(hi), Math.abs(lo)), unipolar ? 6.6 : 3.6); const zero = SY + (unipolar ? SH - dy : SH / 2);
  const tmax = tdiv * 10; const X = (tt: number) => SX + (tt / tmax) * SW; const Y = (v: number) => zero - (v / vdiv) * dy;
  return <g role="img" aria-label="Oscilloscope">
    <Body x={x} w={SCOPE.w} fill="#2a2f39" title="OSCILLOSCOPE" />
    <rect x={SX - 12} y={SY - 12} width={SW + 24} height={SH + 24} rx={20} fill="#0a0c0f" stroke="#000" strokeWidth={6} />
    <clipPath id="scr"><rect x={SX} y={SY} width={SW} height={SH} /></clipPath><rect x={SX} y={SY} width={SW} height={SH} fill="#06140f" />
    <g stroke="#1f5a45" strokeWidth={2}>{Array.from({ length: 11 }, (_, i) => <path key={'v' + i} d={`M${SX + i * dx} ${SY}V${SY + SH}`} opacity={i % 5 === 0 ? 0.9 : 0.5} />)}{Array.from({ length: 9 }, (_, i) => <path key={'h' + i} d={`M${SX} ${SY + i * dy}H${SX + SW}`} opacity={i === 4 ? 0.9 : 0.5} />)}</g>
    <path d={`M${SX} ${zero}H${SX + SW}`} stroke="#ffffff" strokeWidth={2} strokeDasharray="10 12" opacity={0.35} />
    <g clipPath="url(#scr)">{traces.map((q, k) => q.v && t.length > 1 ? <polyline key={k} fill="none" stroke={q.c} strokeWidth={5} strokeLinejoin="round" points={q.v.map((v, i) => `${X(t[i]).toFixed(1)},${Math.max(SY - 40, Math.min(SY + SH + 40, Y(v))).toFixed(1)}`).join(' ')} /> : null)}</g>
    <text x={SX + 12} y={SY + SH - 14} fontSize={28} fontFamily={font} fill="#ffd54a">{ch1 ? `CH1 ${fmt(vdiv, 'V')}/div` : ''}</text><text x={SX + 330} y={SY + SH - 14} fontSize={28} fontFamily={font} fill="#4fd8ff">{ch2 ? `CH2 ${fmt(vdiv, 'V')}/div` : ''}</text>
    <text x={SX + SW - 12} y={SY + SH - 14} textAnchor="end" fontSize={28} fontFamily={font} fill="#9fe8b4">{fmt(tdiv, 's')}/div</text>
    {!running && <text x={SX + SW / 2} y={SY + SH / 2} textAnchor="middle" fontSize={44} fontFamily={font} fill="#9fe8b4" opacity={0.7}>▶ …</text>}
    <Knob x={x + 1050} y={y + 200} r={70} a={30} /><Knob x={x + 1050} y={y + 420} r={52} a={-60} /><Knob x={x + 1190} y={y + 420} r={52} a={80} />
    <text x={x + 1050} y={y + 300} textAnchor="middle" fontSize={26} fill="#aab2c0">SEC/DIV</text><text x={x + 1120} y={y + 515} textAnchor="middle" fontSize={26} fill="#aab2c0">VOLTS/DIV</text>
    <Jack x={JACK.ch1[0]} y={JACK.ch1[1]} c="#ffd54a" label={ch1 ? 'CH1' : 'CH1 ▸'} hot={!ch1} onClick={() => onJack('ch1')} />
    <Jack x={JACK.ch2[0]} y={JACK.ch2[1]} c="#4fd8ff" label={ch2 ? 'CH2' : 'CH2 ▸'} hot={!ch2} onClick={() => onJack('ch2')} /></g>;
}

// Cordon de la prise de l'instrument à la pointe posée dans un trou de la plaque.
export function Cable({ from, to, color, onClear }: { from: [number, number]; to: [number, number]; color: string; onClear?: () => void }) {
  const sag = Math.max(160, Math.abs(to[1] - from[1]) * 0.45); const d = `M${from[0]} ${from[1] + 40}C${from[0]} ${from[1] + sag + 40} ${to[0]} ${to[1] - sag - 40} ${to[0]} ${to[1] - 110}`;
  return <g onPointerDown={e => { e.stopPropagation(); onClear?.(); }} style={{ cursor: onClear ? 'pointer' : undefined }}>
    <path d={d} fill="none" stroke="#000" opacity={0.28} strokeWidth={26} strokeLinecap="round" transform="translate(10 14)" /><path d={d} fill="none" stroke="#111" strokeWidth={22} strokeLinecap="round" /><path d={d} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
    <path d={`M${to[0]} ${to[1] - 112}V${to[1] - 40}`} stroke="#111" strokeWidth={34} strokeLinecap="round" /><path d={`M${to[0]} ${to[1] - 112}V${to[1] - 40}`} stroke={color} strokeWidth={22} strokeLinecap="round" />
    <path d={`M${to[0]} ${to[1] - 40}L${to[0]} ${to[1] - 4}`} stroke="#d5d9e0" strokeWidth={10} strokeLinecap="round" /></g>;
}
