// Cartes programmables vues de dessus, avec leurs vrais éléments. Unités : mils, origine au point de pose (broches à x = ±300).
// Une seule disposition : la 2D et le tiroir la dessinent entière, la 3D n'en prend que le circuit imprimé (« flat ») et monte les éléments en volume.
import { BOARDS, boardPins } from '../core/boards';

export type FeatKind = 'usb' | 'usbB' | 'jack' | 'can' | 'chip' | 'qfp' | 'btn' | 'xtal' | 'cap' | 'led' | 'jumper';
export interface Feat { k: FeatKind; x: number; y: number; w: number; h: number; t?: string; rot?: number; c?: string }
const f = (k: FeatKind, x: number, y: number, w: number, h: number, more: Partial<Feat> = {}): Feat => ({ k, x, y, w, h, ...more });

const LOOK: Record<string, { pcb: string; top: number; title: string; female?: boolean; feats: (bottom: number) => Feat[] }> = {
  esp32: { pcb: '#17191e', top: -800, title: 'DEVKIT V1', feats: b => [
    f('can', 0, -390, 320, 390, { t: 'ESP32-WROOM' }), f('chip', -75, -80, 100, 120, { t: '1117' }), f('chip', 20, 190, 150, 150, { t: 'CP2102' }),
    f('led', 90, -90, 40, 60, { c: '#ff3b30' }), f('btn', -130, b - 120, 100, 120, { t: 'EN' }), f('btn', 130, b - 120, 100, 120, { t: 'BOOT' }), f('usb', 0, b - 60, 160, 170)] },
  uno: { pcb: '#00777f', top: -780, title: 'UNO R3', female: true, feats: () => [
    f('usbB', -110, -700, 190, 260), f('jack', 120, -690, 150, 250), f('btn', -90, -430, 110, 110, { t: 'RESET', c: '#c62828' }), f('chip', 70, -390, 120, 120, { t: '16U2' }),
    f('xtal', 70, -200, 80, 150, { t: '16.000' }), f('cap', -100, -250, 100, 100), f('cap', -100, -130, 100, 100), f('chip', 20, 260, 160, 580, { t: 'ATMEGA328P' }), f('led', -110, 0, 40, 60, { c: '#ffb020' })] },
  pico: { pcb: '#14743c', top: -760, title: 'Pico', feats: () => [
    f('usb', 0, -700, 190, 170), f('btn', 0, -450, 110, 150, { t: 'BOOTSEL', c: '#f2f2ee' }), f('led', -110, -560, 40, 60, { c: '#35e06f' }),
    f('chip', 0, -220, 140, 110, { t: 'W25Q16' }), f('qfp', 0, 40, 240, 240, { t: 'RP2040' }), f('xtal', 0, 310, 130, 80, { t: '12.000' })] },
  stm32: { pcb: '#174a9c', top: -760, title: 'Blue Pill', feats: () => [
    f('usb', 0, -700, 190, 170), f('btn', 0, -470, 110, 110, { t: 'RESET' }), f('jumper', -60, -280, 80, 160, { t: 'B0' }), f('jumper', 60, -280, 80, 160, { t: 'B1' }),
    f('qfp', 0, 40, 200, 200, { t: 'STM32F103', rot: 45 }), f('xtal', 0, 330, 90, 170, { t: '8.000' }), f('led', -90, 520, 40, 60, { c: '#35e06f' }), f('led', 90, 520, 40, 60, { c: '#ff3b30' })] },
  pic: { pcb: '#1d6b45', top: -780, title: 'PIC DEV', feats: () => [
    f('usb', 0, -720, 190, 170), f('xtal', 0, -500, 180, 90, { t: '8.000' }), f('chip', 0, 0, 180, 820, { t: 'PIC16F877A' }), f('cap', 0, 540, 120, 120), f('led', -100, 560, 40, 60, { c: '#35e06f' })] },
};

export function boardLook(type: string) {
  const look = LOOK[type] ?? LOOK.esp32, pins = Object.entries(boardPins(BOARDS[type] ?? BOARDS.esp32));
  const bottom = Math.max(...pins.map(([, [, y]]) => y)) + (type === 'esp32' ? 260 : 190);
  return { ...look, pins, bottom, feats: look.feats(bottom) };
}

const Txt = ({ x, y, size, fill = '#eef1f5', rot, anchor = 'middle', children }: { x: number; y: number; size: number; fill?: string; rot?: number; anchor?: 'start' | 'middle' | 'end'; children: string }) =>
  <text x={x} y={y} fontSize={size} fontWeight={700} fontFamily="system-ui,sans-serif" textAnchor={anchor} dominantBaseline="central" fill={fill} stroke="none" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>;

function Volume({ k, w, h, t, c }: Feat) {
  const x = -w / 2, y = -h / 2, edge = { stroke: 'rgba(0,0,0,.5)', strokeWidth: 5 };
  const R = ({ dx = 0, dy = 0, rw = w, rh = h, fill, r = 8 }: { dx?: number; dy?: number; rw?: number; rh?: number; fill: string; r?: number }) => <rect x={x + dx} y={y + dy} width={rw} height={rh} rx={r} fill={fill} {...edge} />;
  const legs = (n: number, vertical: boolean) => Array.from({ length: n }, (_, i) => vertical
    ? [x - 22, -x].map(lx => <rect key={`${lx}:${i}`} x={lx} y={y + (i + 0.25) * h / n} width={22} height={h / n / 2} fill="#d5d9e0" />)
    : [y - 22, -y].map(ly => <rect key={`${ly}:${i}`} x={x + (i + 0.25) * w / n} y={ly} width={w / n / 2} height={22} fill="#d5d9e0" />));
  if (k === 'chip') return <g>{legs(h > 300 ? 14 : 4, true)}<R fill="#23252b" /><circle cx={x + 26} cy={y + 26} r={11} fill="#8b93a1" /><path d={`M-22 ${y}A22 22 0 0 0 22 ${y}`} fill="#0c0e12" />{t && <Txt x={0} y={0} size={h > 300 ? 46 : 30} fill="#c3c8d2" rot={h > w * 1.5 ? 90 : 0}>{t}</Txt>}</g>;
  if (k === 'qfp') return <g>{legs(9, true)}{legs(9, false)}<R fill="#1d1f25" /><circle cx={x + 30} cy={y + 30} r={12} fill="#8b93a1" />{t && <Txt x={0} y={0} size={34} fill="#c3c8d2">{t}</Txt>}</g>;
  if (k === 'can') return <g><R fill="#b9bfc9" r={14} /><R dx={16} dy={16} rw={w - 32} rh={h - 32} fill="#ced3db" />{t && <Txt x={0} y={-20} size={38} fill="#3a404b">{t}</Txt>}<Txt x={0} y={45} size={26} fill="#5b6270">Wi-Fi · BT</Txt></g>;
  if (k === 'usb' || k === 'usbB') return <g><R fill="#c5cad3" r={k === 'usb' ? 22 : 8} /><R dx={w * 0.14} dy={k === 'usb' ? h * 0.55 : h * 0.1} rw={w * 0.72} rh={h * 0.3} fill="#8e95a2" />{[0.22, 0.66].map(p => <rect key={p} x={x + w * p} y={y + h * 0.3} width={w * 0.12} height={h * 0.14} fill="#565d69" />)}</g>;
  if (k === 'jack') return <g><R fill="#17181c" r={12} /><R dx={w * 0.12} dy={h * 0.06} rw={w * 0.76} rh={h * 0.42} fill="#2a2c33" /><circle cy={y + 16} r={w * 0.14} fill="#c5cad3" /></g>;
  if (k === 'btn') return <g><R fill="#b9bfc9" r={14} /><circle r={Math.min(w, h) * 0.32} fill={c ?? '#262a31'} {...edge} /></g>;
  if (k === 'xtal') return <g><R fill="#c9ced6" r={Math.min(w, h) / 2} />{t && <Txt x={0} y={0} size={26} fill="#444b57" rot={h > w ? 90 : 0}>{t}</Txt>}</g>;
  if (k === 'cap') return <g><circle r={w / 2} fill="#c9ced6" {...edge} /><path d={`M${-w * 0.18} ${w * 0.47}A${w / 2} ${w / 2} 0 0 0 ${w * 0.18} ${w * 0.47}Z`} fill="#1d1f25" /><path d={`M${-w * 0.25} 0H${w * 0.25}M0 ${-w * 0.25}V${w * 0.25}`} stroke="#7d8490" strokeWidth={8} /></g>;
  if (k === 'led') return <g><R fill="#e8e4d8" r={4} /><R dx={6} dy={14} rw={w - 12} rh={h - 28} fill={c ?? '#ff3b30'} r={4} /></g>;
  return <g><R fill="#17181c" />{[-45, 0, 45].map(py => <rect key={py} x={-9} y={py - 9} width={18} height={18} fill="#d4a72c" />)}<rect x={-30} y={-58} width={60} height={72} rx={8} fill="#f5c518" {...edge} />{t && <Txt x={0} y={115} size={30}>{t}</Txt>}</g>;
}

export default function BoardArt({ type, flat }: { type: string; flat?: boolean }) {
  const b = boardLook(type), H = b.bottom - b.top;
  return <g>
    <rect x={-340} y={b.top} width={680} height={H} rx={28} fill={b.pcb} stroke="rgba(0,0,0,.55)" strokeWidth={flat ? 0 : 8} />
    {/* pistes et petits composants : ce qui fait « vrai » circuit imprimé */}
    <g fill="none" stroke="#fff" strokeOpacity={0.09} strokeWidth={14}>{b.pins.map(([pin, [x, y]]) => <path key={pin} d={`M${x} ${y}H${x * 0.62}L${x * 0.35} ${y * 0.7}V${y * 0.45}`} />)}</g>
    {[-135, 135].flatMap(x => [-160, 90, 400].map(y => <g key={`${x}:${y}`}><rect x={x - 14} y={y - 30} width={28} height={60} fill="#d5d9e0" /><rect x={x - 14} y={y - 15} width={28} height={30} fill={y === 90 ? '#2b2b2b' : '#a98a63'} /></g>))}
    {[-1, 1].flatMap(sx => [b.top + 50, b.bottom - 50].map(y => <g key={`${sx}:${y}`}><circle cx={sx * 290} cy={y} r={34} fill="#d4a72c" /><circle cx={sx * 290} cy={y} r={18} fill="#0c0e12" /></g>))}
    {type === 'esp32' && <><rect x={-160} y={b.top} width={320} height={215} fill="#101216" /><path d={`M-140 ${b.top + 190}V${b.top + 40}h50v100h50v-100h50v100h50v-100h50v100h50`} fill="none" stroke="#c9a227" strokeWidth={16} /></>}
    <Txt x={type === 'uno' ? -135 : 135} y={type === 'uno' ? 270 : 250} size={46} rot={-90}>{b.title}</Txt>
    {b.pins.map(([pin, [x, y]]) => { const s = Math.sign(x); return <g key={pin}>
      {b.female ? <rect x={x - 50} y={y - 50} width={100} height={100} fill="#17181c" /> : <circle cx={x} cy={y} r={34} fill="#d4a72c" />}
      {b.female ? <rect x={x - 18} y={y - 18} width={36} height={36} fill="#050608" stroke="#5b6270" strokeWidth={6} /> : <rect x={x - 14} y={y - 14} width={28} height={28} fill="#5b4a12" />}
      <Txt x={x - s * 62} y={y} size={36} anchor={s < 0 ? 'start' : 'end'}>{pin.replace(/^GND\d$/, 'GND')}</Txt></g>; })}
    {!flat && b.feats.map((q, i) => <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.rot ?? 0})`}><Volume {...q} />{q.k === 'btn' && q.t && <Txt x={0} y={q.h / 2 + 30} size={28}>{q.t}</Txt>}</g>)}
  </g>;
}
