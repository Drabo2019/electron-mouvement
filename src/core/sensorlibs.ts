// Bibliothèques Arduino des modules, pour le programme interprété (core/sketch.ts) : mêmes noms et mêmes appels que les vraies.
// Un module ne répond que s'il est alimenté et câblé sur les bonnes broches : c'est « device() » (core/mcu.ts) qui le vérifie.
import { FONT } from './font5x7';
import { reading, type Input } from './sensors';

export interface Screen { kind: 'oled' | 'lcd'; px?: Uint8Array /* 128 × 64 */; lines?: string[]; light?: boolean }
export interface Device { id: number; type: string; props: Record<string, string> }
// bus « i2c » : sur SDA / SCL de la carte, à l'adresse demandée ; sinon la broche « sig » du module reliée à la broche « pin » de la carte.
export type Query = { types: string[]; addr?: number } | { types: string[]; pin: number; sig: string };
export interface LibHost { device(q: Query): Device | undefined; show(id: number, s: Screen): void; millis(): number }

type Val = number | string;
type T = 'int' | 'long' | 'float' | 'bool' | 'void';
// args : valeurs ; types : leurs types C (pour print)
type Method = [min: number, max: number, t: T, f: (a: Val[], types: string[]) => Val];
export interface Obj { methods: Record<string, Method> }
export interface Lib { headers: string[]; args: [number, number]; make(a: Val[], host: LibHost): Obj }

const num = (v: Val | undefined, d = 0) => v === undefined ? d : +v;
const asText = (v: Val, t: string, digits?: Val) => t === 'char' ? String.fromCharCode(+v) : t === 'float' ? (+v).toFixed(Math.max(0, Math.min(8, num(digits, 2)))) : String(v);

// capteur : retrouve le module câblé à chaque lecture (un fil retiré en cours de route donne une erreur de lecture)
function probe(host: LibHost, q: () => Query) {
  let ready = false;
  const dev = () => ready ? host.device(q()) : undefined;
  return { begin: () => { ready = true; return +!!dev(); }, ok: () => +!!dev(), read: (k: Input['key'], fail: number, f = (v: number) => v) => { const d = dev(); return d ? f(reading(d.props, d.type, k)) : fail; }, dev };
}

// Onde de pouls du MAX30102 : lumière renvoyée par le doigt, un pic par battement. Rapport rouge / infrarouge d'après la SpO2.
export function pulse(ms: number, bpm: number): number {
  const x = (ms * bpm / 60000) % 1;
  return Math.exp(-(((x - 0.2) / 0.08) ** 2)) + 0.35 * Math.exp(-(((x - 0.5) / 0.1) ** 2));
}
const IR_DC = 100000, IR_AC = 1500, RED_DC = 80000;

function oled(a: Val[], host: LibHost): Obj {
  const w = num(a[0], 128), h = num(a[1], 64), px = new Uint8Array(128 * 64);
  let addr = 0x3c, began = false, cx = 0, cy = 0, size = 1, color = 1, bg = -1;
  const set = (x: number, y: number, c = color) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h && x < 128 && y < 64) px[y * 128 + x] = c === 2 ? px[y * 128 + x] ^ 1 : c ? 1 : 0; };
  const rect = (x: number, y: number, rw: number, rh: number, fill: boolean, c: number) => { for (let i = 0; i < Math.min(rw, 128); i++) for (let j = 0; j < Math.min(rh, 64); j++) if (fill || i === 0 || j === 0 || i === rw - 1 || j === rh - 1) set(x + i, y + j, c); };
  const line = (x0: number, y0: number, x1: number, y1: number, c: number) => { const n = Math.min(256, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
  const circle = (x: number, y: number, r: number, fill: boolean, c: number) => { r = Math.min(Math.abs(r), 90); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const d = Math.hypot(i, j); if (d <= r + 0.4 && (fill || d > r - 0.6)) set(x + i, y + j, c); } };
  const write = (s: string) => {
    for (const ch of s.slice(0, 400)) {
      if (ch === '\n') { cx = 0; cy += 8 * size; continue; }
      if (ch === '\r') continue;
      if (cx + 6 * size > w) { cx = 0; cy += 8 * size; }
      // lettres accentuées : la police de la puce ne les a pas, on affiche la lettre simple
      const code = (ch === '°' ? '\u007f' : ch.normalize('NFD')[0]).charCodeAt(0);
      const g = FONT[code - 32] ?? FONT[31];
      for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const on = i < 5 && (g[i] >> j) & 1; if (on || bg >= 0) for (let k = 0; k < size; k++) for (let l = 0; l < size; l++) set(cx + i * size + k, cy + j * size + l, on ? color : bg); }
      cx += 6 * size;
    }
  };
  const find = () => began ? host.device({ types: ['oled'], addr }) : undefined;
  const v = (f: (n: number[]) => void, n: number): Method => [n, n, 'void', x => (f(x.map(Number)), 0)];
  return { methods: {
    begin: [0, 4, 'bool', x => { addr = num(x[1], 0x3c); began = true; return +!!find(); }],
    display: [0, 0, 'void', () => { const d = find(); if (d) host.show(d.id, { kind: 'oled', px: px.slice() }); return 0; }],
    clearDisplay: v(() => { px.fill(0); cx = cy = 0; }, 0),
    setCursor: v(([x, y]) => { cx = x; cy = y; }, 2),
    setTextSize: v(([s]) => { size = Math.max(1, Math.min(8, Math.trunc(s))); }, 1),
    setTextColor: [1, 2, 'void', x => { color = num(x[0], 1); bg = x.length > 1 ? num(x[1]) : -1; return 0; }],
    print: [1, 2, 'void', (x, t) => (write(asText(x[0], t[0], x[1])), 0)],
    println: [0, 2, 'void', (x, t) => (write((x.length ? asText(x[0], t[0], x[1]) : '') + '\n'), 0)],
    drawPixel: v(([x, y, c]) => set(x, y, c), 3),
    drawLine: v(([x, y, x2, y2, c]) => line(x, y, x2, y2, c), 5),
    drawRect: v(([x, y, rw, rh, c]) => rect(x, y, rw, rh, false, c), 5),
    fillRect: v(([x, y, rw, rh, c]) => rect(x, y, rw, rh, true, c), 5),
    drawCircle: v(([x, y, r, c]) => circle(x, y, r, false, c), 4),
    fillCircle: v(([x, y, r, c]) => circle(x, y, r, true, c), 4),
    width: [0, 0, 'int', () => w], height: [0, 0, 'int', () => h],
  } };
}

function lcd(a: Val[], host: LibHost): Obj {
  const addr = num(a[0], 0x27), cols = Math.max(1, Math.min(20, num(a[1], 16))), rows = Math.max(1, Math.min(4, num(a[2], 2)));
  let lines = Array<string>(rows).fill(' '.repeat(cols)), cx = 0, cy = 0, began = false, light = false;
  const push = () => { const d = began ? host.device({ types: ['lcd1602'], addr }) : undefined; if (d) host.show(d.id, { kind: 'lcd', lines: [...lines], light }); };
  const write = (s: string) => { for (const c of s) { if (cx < cols && cy < rows) lines[cy] = lines[cy].slice(0, cx) + (c === '°' ? '°' : c.normalize('NFD')[0]) + lines[cy].slice(cx + 1); cx++; } push(); };
  const start: Method = [0, 3, 'void', () => { began = true; lines = Array<string>(rows).fill(' '.repeat(cols)); cx = cy = 0; push(); return 0; }];
  return { methods: {
    init: start, begin: start,
    backlight: [0, 0, 'void', () => { light = true; push(); return 0; }],
    noBacklight: [0, 0, 'void', () => { light = false; push(); return 0; }],
    clear: [0, 0, 'void', () => { lines = lines.map(() => ' '.repeat(cols)); cx = cy = 0; push(); return 0; }],
    home: [0, 0, 'void', () => { cx = cy = 0; return 0; }],
    setCursor: [2, 2, 'void', x => { cx = Math.max(0, num(x[0])); cy = Math.max(0, num(x[1])); return 0; }],
    print: [1, 2, 'void', (x, t) => (write(asText(x[0], t[0], x[1])), 0)],
  } };
}

export const LIBS: Record<string, Lib> = {
  Adafruit_SSD1306: { headers: ['Adafruit_SSD1306.h', 'Adafruit_GFX.h'], args: [0, 4], make: oled },
  LiquidCrystal_I2C: { headers: ['LiquidCrystal_I2C.h'], args: [3, 3], make: lcd },
  DHT: { headers: ['DHT.h'], args: [2, 2], make: (a, host) => {
    const s = probe(host, () => ({ types: ['dht22'], pin: num(a[0]), sig: 'DATA' }));
    return { methods: { begin: [0, 1, 'void', () => (s.begin(), 0)], readTemperature: [0, 2, 'float', x => s.read('temp', NaN, v => num(x[0]) ? v * 9 / 5 + 32 : v)], readHumidity: [0, 1, 'float', () => s.read('hum', NaN)] } };
  } },
  OneWire: { headers: ['OneWire.h'], args: [1, 1], make: a => ({ methods: { pin: [0, 0, 'int', () => num(a[0])] } }) },
  DallasTemperature: { headers: ['DallasTemperature.h'], args: [1, 1], make: (a, host) => {
    const bus = a[0] as unknown as Obj | number; const pin = typeof bus === 'object' ? +bus.methods.pin[3]([], []) : -1;
    const s = probe(host, () => ({ types: ['ds18b20'], pin, sig: 'DQ' }));
    let t = 85; // valeur lue avant la première conversion, comme sur le vrai capteur
    return { methods: { begin: [0, 0, 'void', () => (s.begin(), 0)], requestTemperatures: [0, 0, 'void', () => { t = s.read('temp', -127); return 0; }], getTempCByIndex: [1, 1, 'float', () => s.ok() ? t : -127], getDeviceCount: [0, 0, 'int', () => s.ok()] } };
  } },
  Adafruit_BME280: { headers: ['Adafruit_BME280.h', 'Adafruit_Sensor.h'], args: [0, 0], make: (_, host) => {
    let addr = 0x77; const s = probe(host, () => ({ types: ['bme280'], addr }));
    const pressure = () => s.read('pres', NaN, v => v * 100);
    return { methods: { begin: [0, 2, 'bool', x => { addr = num(x[0], 0x77); return s.begin(); }], readTemperature: [0, 0, 'float', () => s.read('temp', NaN)], readHumidity: [0, 0, 'float', () => s.read('hum', NaN)], readPressure: [0, 0, 'float', pressure], readAltitude: [1, 1, 'float', x => 44330 * (1 - (pressure() / 100 / num(x[0], 1013.25)) ** 0.1903)] } };
  } },
  BH1750: { headers: ['BH1750.h'], args: [0, 1], make: (a, host) => {
    const s = probe(host, () => ({ types: ['bh1750'], addr: num(a[0], 0x23) }));
    return { methods: { begin: [0, 2, 'bool', () => s.begin()], readLightLevel: [0, 0, 'float', () => s.read('lux', -1)] } };
  } },
  MPU6050: { headers: ['MPU6050.h', 'I2Cdev.h'], args: [0, 1], make: (a, host) => {
    const s = probe(host, () => ({ types: ['mpu6050'], addr: num(a[0], 0x68) }));
    const rad = () => s.read('tilt', 0, v => v * Math.PI / 180);
    const m = (f: () => number): Method => [0, 0, 'int', () => Math.round(f())];
    // inclinaison autour de l'axe X : la gravité (16384 = 1 g) se partage entre Y et Z ; rotation à 131 pour 1 °/s
    return { methods: { initialize: [0, 0, 'void', () => (s.begin(), 0)], testConnection: [0, 0, 'bool', () => s.ok()], getAccelerationX: m(() => 0), getAccelerationY: m(() => s.ok() ? 16384 * Math.sin(rad()) : 0), getAccelerationZ: m(() => s.ok() ? 16384 * Math.cos(rad()) : 0), getRotationX: m(() => s.read('turn', 0, v => v * 131)), getRotationY: m(() => 0), getRotationZ: m(() => 0), getTemperature: m(() => s.ok() ? (25 - 36.53) * 340 : 0) } };
  } },
  MAX30105: { headers: ['MAX30105.h'], args: [0, 0], make: (_, host) => {
    const s = probe(host, () => ({ types: ['max30102'], addr: 0x57 }));
    const light = (red: boolean) => {
      const d = s.dev(); if (!d) return 0;
      if (!reading(d.props, d.type, 'finger')) return red ? 700 : 900; // pas de doigt : presque rien ne revient
      const w = pulse(host.millis(), reading(d.props, d.type, 'bpm')), ratio = (110 - reading(d.props, d.type, 'spo2')) / 25;
      return Math.round(red ? RED_DC + RED_DC * ratio * IR_AC / IR_DC * w : IR_DC + IR_AC * w);
    };
    const none: Method = [0, 6, 'void', () => 0];
    return { methods: { begin: [0, 3, 'bool', () => s.begin()], setup: none, setPulseAmplitudeRed: none, setPulseAmplitudeIR: none, setPulseAmplitudeGreen: none, getIR: [0, 0, 'long', () => light(false)], getRed: [0, 0, 'long', () => light(true)] } };
  } },
  RTC_DS3231: { headers: ['RTClib.h'], args: [0, 0], make: (_, host) => {
    const s = probe(host, () => ({ types: ['ds3231'], addr: 0x68 }));
    const boot = new Date();
    // « rtc.hour() » remplace « rtc.now().hour() » : le programme simulé n'a pas d'objet DateTime
    const part = (f: (d: Date) => number): Method => [0, 0, 'int', () => s.ok() ? f(new Date(boot.getTime() + host.millis())) : 0];
    return { methods: { begin: [0, 1, 'bool', () => s.begin()], year: part(d => d.getFullYear()), month: part(d => d.getMonth() + 1), day: part(d => d.getDate()), hour: part(d => d.getHours()), minute: part(d => d.getMinutes()), second: part(d => d.getSeconds()) } };
  } },
};
export const HEADERS = new Set(['Arduino.h', 'Servo.h', 'ESP32Servo.h', 'Wire.h', 'SPI.h', 'heartRate.h', ...Object.values(LIBS).flatMap(l => l.headers)]);
export const CONSTANTS: Record<string, number> = { DHT11: 11, DHT22: 22, SSD1306_SWITCHCAPVCC: 2, SSD1306_WHITE: 1, SSD1306_BLACK: 0, SSD1306_INVERSE: 2, WHITE: 1, BLACK: 0, INVERSE: 2, Wire: 0, I2C_SPEED_FAST: 400000, I2C_SPEED_STANDARD: 100000 };
