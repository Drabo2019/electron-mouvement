// Modules capteurs et afficheurs tels qu'on les voit : circuit imprimé, composants, barrette, sérigraphie.
// Unités : mils. Origine au point de pose ; la barrette est sur y = 0, la carte s'étend vers le haut (y négatif).
// Une seule description : la 2D et le tiroir la dessinent à plat, la 3D (ui/lab3d/parts.ts) la monte en volume.
import { SENSORS, reading } from '../core/sensors';
import type { Screen } from '../core/sensorlibs';

// x, y : centre, par rapport au milieu de la barrette ; z : hauteur en volume (mils) ; k « cyl » et « dome » : w = diamètre
export interface MF { k: 'box' | 'cyl' | 'dome' | 'screen' | 'text'; x: number; y: number; w: number; h: number; z: number; c: string; t?: string }
const box = (x: number, y: number, w: number, h: number, c: string, z = 40, t?: string): MF => ({ k: 'box', x, y, w, h, c, z, t });
const cyl = (x: number, y: number, d: number, c: string, z = 60): MF => ({ k: 'cyl', x, y, w: d, h: d, c, z });
const dome = (x: number, y: number, d: number, c: string): MF => ({ k: 'dome', x, y, w: d, h: d, c, z: d / 2 });
const text = (x: number, y: number, t: string, size = 60, c = '#e8ecf2'): MF => ({ k: 'text', x, y, w: 0, h: size, z: 0, c, t });
const CHIP = '#14161b', STEEL = '#c3c8d0', WHITE = '#eef0ea', GOLD = '#c9a227', TRIM = '#1f5bd6', SMD = '#b98d55';
const trimmer = (x: number, y: number): MF[] => [box(x, y, 250, 250, TRIM, 180), cyl(x, y, 110, '#e8d9a8', 200), box(x, y, 100, 24, '#6b5a2a', 215)];
const led = (x: number, y: number, c: string) => box(x, y, 70, 45, c, 30);

export function moduleFeats(type: string, props: Record<string, string> = {}): MF[] {
  switch (type) {
    case 'oled': return [box(0, -560, 1040, 760, '#05060a', 90), { k: 'screen', x: 0, y: -590, w: 940, h: 500, z: 95, c: '#0a0d18' }, box(0, -225, 420, 80, '#c8781e', 20), text(0, -1000, '0.96" I2C', 70)];
    case 'lcd1602': return [box(0, -480, 1940, 640, '#22252c', 260), { k: 'screen', x: 0, y: -480, w: 1700, h: 420, z: 265, c: '#1a4a1a' }, text(0, -840, 'LCD1602  I2C', 60)];
    case 'dht22': return [box(0, -560, 580, 720, WHITE, 300, ''), ...[-180, -60, 60, 180].flatMap(x => [-740, -600, -460].map(y => box(x, y, 60, 100, '#aeb4ac', 302))), text(0, -270, 'AM2302', 80, '#3a404b')];
    case 'ds18b20': return [box(0, -420, 190, 150, CHIP, 220, ''), text(0, -420, '18B20', 45), box(-150, -230, 110, 55, CHIP, 30), text(0, -600, 'DS18B20', 65)];
    case 'bme280': return [box(-90, -270, 110, 110, STEEL, 50), cyl(-62, -298, 24, '#2b2f36', 52), box(130, -270, 90, 120, CHIP), box(30, -150, 80, 40, SMD, 25), text(0, -390, 'BME280', 55)];
    case 'bh1750': return [box(0, -430, 140, 110, '#d7dde6', 55), dome(0, -430, 60, '#f6f8ff'), box(-130, -250, 80, 50, CHIP), box(130, -250, 80, 50, SMD), text(0, -620, 'BH1750', 55), cyl(-180, -580, 110, GOLD, 5), cyl(180, -580, 110, GOLD, 5)];
    case 'mpu6050': return [box(0, -460, 160, 160, CHIP, 45), cyl(-50, -510, 22, '#8b93a1', 47), box(-170, -280, 80, 50, CHIP), box(170, -280, 90, 60, SMD), text(0, -650, 'ITG/MPU', 55), text(200, -450, '↑Y', 60), text(-200, -450, 'X→', 60), cyl(-220, -720, 110, GOLD, 5), cyl(220, -720, 110, GOLD, 5)];
    case 'max30102': { const on = reading(props, type, 'finger') > 0; return [box(0, -340, 250, 150, '#05060a', 70), cyl(-55, -340, 80, on ? '#ff3030' : '#5a1f1f', 75), cyl(60, -340, 70, '#2c3040', 75), box(-260, -340, 90, 60, CHIP), box(260, -340, 90, 60, SMD), text(0, -485, 'MAX30102', 60), cyl(-320, -460, 100, GOLD, 5), cyl(320, -460, 100, GOLD, 5)]; }
    case 'hcsr04': return [...[-520, 520].flatMap(x => [cyl(x, -460, 640, STEEL, 470), cyl(x, -460, 500, '#4a4f59', 475), cyl(x, -460, 130, '#22252c', 480)]), box(0, -620, 300, 110, STEEL, 90, '4.000'), text(0, -420, 'HC-SR04', 75), text(-520, -90, 'T', 80), text(520, -90, 'R', 80)];
    case 'pir': return [box(0, -500, 920, 920, WHITE, 120), dome(0, -500, 900, '#f3f5f2'), ...trimmer(-500, -190).map(f => ({ ...f, w: f.w * 0.8, h: f.h * 0.8, c: f.c === TRIM ? '#e8a018' : f.c })), ...trimmer(500, -190).map(f => ({ ...f, w: f.w * 0.8, h: f.h * 0.8, c: f.c === TRIM ? '#e8a018' : f.c }))];
    case 'soil': return [box(0, -300, 300, 90, CHIP, 35, '555'), box(-250, -450, 140, 70, SMD), box(250, -450, 140, 70, CHIP), box(0, -560, 820, 12, WHITE, 2), text(0, -640, 'Capacitive Soil Moisture v1.2', 55), box(-200, -1300, 90, 1100, '#2c2f38', 3), box(200, -1300, 90, 1100, '#2c2f38', 3), box(0, -1300, 100, 1100, '#2c2f38', 3)];
    case 'mq2': return [cyl(0, -470, 640, STEEL, 420), cyl(0, -470, 500, '#8a8f99', 425), cyl(0, -470, 360, '#6b707a', 430), cyl(0, -470, 180, '#55595f', 435), ...trimmer(-470, -430), box(470, -440, 140, 200, CHIP, 45), led(470, -230, '#ff3b30'), led(470, -640, '#35e06f'), text(0, -110, 'MQ-2', 70)];
    case 'ldrmod': return [cyl(0, -1040, 200, '#e8e2d0', 90), text(0, -1040, '≈', 150, '#c0392b'), ...trimmer(0, -720), box(0, -430, 190, 150, CHIP, 45, 'LM393'), led(-170, -250, '#ff3b30'), led(170, -250, '#35e06f'), cyl(0, -880, 90, GOLD, 5)];
    case 'irobst': { const on = reading(props, type, 'obst') > 0; return [cyl(-120, -1120, 170, '#e9f2ff', 200), cyl(120, -1120, 170, '#101216', 200), ...trimmer(0, -760), box(0, -460, 190, 150, CHIP, 45, 'LM393'), led(-170, -270, '#35e06f'), led(170, -270, on ? '#35e06f' : '#1d4a2c'), cyl(0, -940, 90, GOLD, 5)]; }
    case 'ds3231': return [cyl(-380, -450, 640, STEEL, 180), text(-380, -450, 'CR2032 +', 70, '#2c313c'), box(330, -460, 300, 420, CHIP, 80, 'DS3231'), box(640, -330, 110, 150, CHIP), box(0, -130, 80, 40, SMD), text(380, -780, 'RTC', 80)];
    default: return [];
  }
}
export const moduleBox = (type: string) => { const s = SENSORS[type], n = s.pins.length, cx = n % 2 ? 0 : 50; return { cx, x: cx - s.w / 2, y: 60 - s.h, w: s.w, h: s.h }; };
export const pinX = (type: string, i: number) => (i - Math.floor((SENSORS[type].pins.length - 1) / 2)) * 100;

// Contenu d'un afficheur : pixels de l'OLED (bande jaune en haut et bleu ailleurs, comme les dalles courantes en bleu), caractères du LCD.
export function drawScreen(g: CanvasRenderingContext2D, w: number, h: number, type: string, s?: Screen) {
  g.fillStyle = type === 'oled' ? '#05070f' : s?.light ? '#2f66ff' : '#1d3318'; g.fillRect(0, 0, w, h);
  if (s?.px) { const dx = w / 128, dy = h / 64; g.fillStyle = '#8fd8ff'; for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) if (s.px[y * 128 + x]) g.fillRect(x * dx, y * dy, dx * 0.9, dy * 0.9); }
  if (s?.lines) { const cw = w / (s.lines[0].length + 1), lh = h / (s.lines.length + 0.4); g.fillStyle = s.light ? '#f2f6ff' : '#9bb08a'; g.font = `700 ${lh * 0.8}px ui-monospace,Consolas,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; s.lines.forEach((l, r) => [...l].forEach((c, i) => g.fillText(c, cw * (i + 1), lh * (r + 0.7)))); }
}
function ScreenArt({ f, x, type, s }: { f: MF; x: number; type: string; s?: Screen }) {
  const X = x - f.w / 2, Y = f.y - f.h / 2;
  let d = ''; if (s?.px) { const dx = f.w / 128, dy = f.h / 64; for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) if (s.px[j * 128 + i]) { let n = 1; while (i + n < 128 && s.px[j * 128 + i + n]) n++; d += `M${(X + i * dx).toFixed(1)} ${(Y + j * dy).toFixed(1)}h${(n * dx).toFixed(1)}v${(dy * 0.92).toFixed(1)}h${(-n * dx).toFixed(1)}z`; i += n - 1; } }
  return <g><rect x={X} y={Y} width={f.w} height={f.h} rx={8} fill={type === 'oled' ? '#05070f' : s?.light ? '#2f66ff' : '#1d3318'} />
    {d && <path d={d} fill="#8fd8ff" stroke="none" />}
    {s?.lines?.map((l, r) => <g key={r} fill={s.light ? '#f2f6ff' : '#9bb08a'} fontFamily="ui-monospace,Consolas,monospace" fontWeight={700} fontSize={f.h / 3} textAnchor="middle" stroke="none">{[...l].map((c, i) => <text key={i} x={X + f.w * (i + 1) / (l.length + 1)} y={Y + f.h * (r + 0.85) / (s.lines!.length + 0.4)}>{c}</text>)}</g>)}</g>;
}

export default function ModuleArt({ type, props, screen }: { type: string; props: Record<string, string>; screen?: Screen }) {
  const s = SENSORS[type], b = moduleBox(type);
  return <g>
    <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={36} fill={s.pcb} stroke="rgba(0,0,0,.55)" strokeWidth={8} />
    <rect x={b.x + 14} y={b.y + 14} width={b.w - 28} height={b.h - 28} rx={28} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={6} />
    {moduleFeats(type, props).map((f, i) => { const x = b.cx + f.x;
      if (f.k === 'screen') return <ScreenArt key={i} f={f} x={x} type={type} s={screen} />;
      if (f.k === 'text') return <text key={i} x={x} y={f.y + f.h * 0.35} textAnchor="middle" fontSize={f.h} fontWeight={700} fill={f.c} stroke="none">{f.t}</text>;
      if (f.k === 'box') return <g key={i}><rect x={x - f.w / 2} y={f.y - f.h / 2} width={f.w} height={f.h} rx={Math.min(16, f.h / 4)} fill={f.c} stroke="rgba(0,0,0,.45)" strokeWidth={4} />{f.t && <text x={x} y={f.y + 18} textAnchor="middle" fontSize={50} fill="#c3c8d2" stroke="none">{f.t}</text>}</g>;
      return <g key={i}><circle cx={x} cy={f.y} r={f.w / 2} fill={f.c} stroke="rgba(0,0,0,.45)" strokeWidth={5} />{f.k === 'dome' && <><circle cx={x} cy={f.y} r={f.w * 0.3} fill="none" stroke="rgba(0,0,0,.12)" strokeWidth={8} /><ellipse cx={x - f.w * 0.16} cy={f.y - f.w * 0.18} rx={f.w * 0.14} ry={f.w * 0.09} fill="#fff" opacity={0.7} stroke="none" /></>}</g>; })}
    {/* barrette et repères sérigraphiés */}
    <rect x={pinX(type, 0) - 50} y={-50} width={s.pins.length * 100} height={100} rx={12} fill="#101115" stroke="none" />
    {s.pins.map((p, i) => <g key={p} stroke="none"><rect x={pinX(type, i) - 24} y={-24} width={48} height={48} rx={8} fill={GOLD} />
      <text transform={`translate(${pinX(type, i) + 14} -68) rotate(-90)`} fontSize={40} fontWeight={800} fill="#fff">{p}</text></g>)}
  </g>;
}
