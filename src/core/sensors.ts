// Modules capteurs et afficheurs du commerce : brochage réel (ordre de la barrette), alimentation admise, grandeurs réglables.
// Données seulement : la bibliothèque de pièces, la simulation, les dessins et les programmes d'exemple s'en servent.

export interface Input { key: 'temp' | 'hum' | 'pres' | 'dist' | 'motion' | 'lux' | 'soil' | 'gas' | 'obst' | 'finger' | 'bpm' | 'spo2' | 'tilt' | 'turn'; min: number; max: number; step: number; def: number; unit: string }
export interface Sensor {
  prefix: string; pins: string[]; vmin: number; vmax: number; mA: number;
  optional?: string[]; // broches qu'on peut laisser libres
  w: number; h: number; pcb: string; // taille de la carte (mils) et couleur du circuit imprimé
  addr?: number; inputs: Input[];
  names: [string, string, string, string, string, string, string]; // fr, en, de, es, pt, ar, sw
}
const i = (key: Input['key'], min: number, max: number, def: number, unit = '', step = 1): Input => ({ key, min, max, def, unit, step });
const same = (n: string): Sensor['names'] => [n, n, n, n, n, n, n];
const BLUE = '#14458f', BLACK = '#17191f', PURPLE = '#4c2680', RED = '#a81f24', GREEN = '#0f6b3a';

export const SENSORS: Record<string, Sensor> = {
  oled: { prefix: 'OLED', pins: ['GND', 'VCC', 'SCL', 'SDA'], vmin: 3, vmax: 5.5, mA: 20, w: 1080, h: 1100, pcb: BLUE, addr: 0x3c, inputs: [],
    names: ['Écran OLED 0,96" SSD1306', 'OLED display 0.96" SSD1306', 'OLED-Display 0,96" SSD1306', 'Pantalla OLED 0,96" SSD1306', 'Ecrã OLED 0,96" SSD1306', 'شاشة OLED ‏SSD1306', 'Skrini ya OLED 0.96" SSD1306'] },
  lcd1602: { prefix: 'LCD', pins: ['GND', 'VCC', 'SDA', 'SCL'], vmin: 4.5, vmax: 5.5, mA: 25, w: 2000, h: 900, pcb: GREEN, addr: 0x27, inputs: [],
    names: ['Écran LCD 16×2 I²C', 'LCD 16×2 I²C', 'LCD 16×2 I²C', 'Pantalla LCD 16×2 I²C', 'Ecrã LCD 16×2 I²C', 'شاشة LCD 16×2 ‏I²C', 'Skrini ya LCD 16×2 I²C'] },
  dht22: { prefix: 'DHT', pins: ['VCC', 'DATA', 'GND'], vmin: 3.3, vmax: 5.5, mA: 1.5, w: 620, h: 1000, pcb: BLACK, inputs: [i('temp', -40, 80, 24, '°C', 0.1), i('hum', 0, 100, 55, '%', 0.1)], names: same('DHT22 (AM2302)') },
  ds18b20: { prefix: 'DS', pins: ['GND', 'DQ', 'VCC'], vmin: 3, vmax: 5.5, mA: 1.5, w: 500, h: 700, pcb: BLACK, inputs: [i('temp', -55, 125, 24, '°C', 0.1)], names: same('DS18B20') },
  bme280: { prefix: 'BME', pins: ['VCC', 'GND', 'SCL', 'SDA'], vmin: 1.8, vmax: 3.6, mA: 0.4, w: 600, h: 450, pcb: PURPLE, addr: 0x76, inputs: [i('temp', -40, 85, 24, '°C', 0.1), i('hum', 0, 100, 55, '%', 0.1), i('pres', 300, 1100, 1013, 'hPa')], names: same('BME280') },
  bh1750: { prefix: 'LUX', pins: ['VCC', 'GND', 'SCL', 'SDA', 'ADDR'], optional: ['ADDR'], vmin: 2.4, vmax: 5.5, mA: 0.2, w: 550, h: 720, pcb: BLUE, addr: 0x23, inputs: [i('lux', 0, 20000, 320, 'lx', 10)], names: same('BH1750 (GY-302)') },
  mpu6050: { prefix: 'IMU', pins: ['VCC', 'GND', 'SCL', 'SDA'], vmin: 3, vmax: 5.5, mA: 4, w: 630, h: 820, pcb: BLUE, addr: 0x68, inputs: [i('tilt', -90, 90, 0, '°'), i('turn', -250, 250, 0, '°/s')], names: same('MPU6050 (GY-521)') },
  max30102: { prefix: 'HR', pins: ['VIN', 'SDA', 'SCL', 'INT', 'GND'], optional: ['INT'], vmin: 3, vmax: 5.5, mA: 7, w: 800, h: 560, pcb: BLACK, addr: 0x57, inputs: [i('finger', 0, 1, 1), i('bpm', 40, 200, 72, 'bpm'), i('spo2', 80, 100, 98, '%')], names: same('MAX30102') },
  hcsr04: { prefix: 'US', pins: ['VCC', 'TRIG', 'ECHO', 'GND'], vmin: 4.5, vmax: 5.5, mA: 15, w: 1770, h: 800, pcb: BLUE, inputs: [i('dist', 2, 400, 30, 'cm')], names: same('HC-SR04') },
  pir: { prefix: 'PIR', pins: ['VCC', 'OUT', 'GND'], vmin: 4.5, vmax: 20, mA: 0.1, w: 1260, h: 960, pcb: GREEN, inputs: [i('motion', 0, 1, 0)], names: same('PIR HC-SR501') },
  soil: { prefix: 'SOL', pins: ['GND', 'VCC', 'AOUT'], vmin: 3.3, vmax: 5.5, mA: 5, w: 900, h: 2000, pcb: BLACK, inputs: [i('soil', 0, 100, 40, '%')],
    names: ['Humidité du sol capacitive', 'Capacitive soil moisture', 'Bodenfeuchte (kapazitiv)', 'Humedad del suelo capacitivo', 'Humidade do solo capacitivo', 'مستشعر رطوبة التربة', 'Unyevu wa udongo'] },
  mq2: { prefix: 'GAZ', pins: ['VCC', 'GND', 'DO', 'AO'], optional: ['DO', 'AO'], vmin: 4.8, vmax: 5.2, mA: 150, w: 1260, h: 800, pcb: BLUE, inputs: [i('gas', 0, 100, 8, '%')],
    names: ['MQ-2 (gaz et fumée)', 'MQ-2 (gas and smoke)', 'MQ-2 (Gas und Rauch)', 'MQ-2 (gas y humo)', 'MQ-2 (gás e fumo)', 'MQ-2 (غاز ودخان)', 'MQ-2 (gesi na moshi)'] },
  ldrmod: { prefix: 'LUM', pins: ['VCC', 'GND', 'DO', 'AO'], optional: ['DO', 'AO'], vmin: 3.3, vmax: 5.5, mA: 4, w: 560, h: 1200, pcb: BLUE, inputs: [i('lux', 0, 20000, 320, 'lx', 10)],
    names: ['Module photorésistance (LDR)', 'Light sensor module (LDR)', 'Lichtsensormodul (LDR)', 'Módulo fotorresistencia (LDR)', 'Módulo fotorresistência (LDR)', 'وحدة مقاومة ضوئية (LDR)', 'Moduli ya kihisi mwanga (LDR)'] },
  irobst: { prefix: 'IR', pins: ['OUT', 'GND', 'VCC'], vmin: 3.3, vmax: 5.5, mA: 20, w: 560, h: 1250, pcb: BLUE, inputs: [i('obst', 0, 1, 0)],
    names: ['Détecteur d\'obstacle infrarouge', 'IR obstacle sensor', 'IR-Hindernissensor', 'Sensor de obstáculos IR', 'Sensor de obstáculos IR', 'مستشعر عوائق بالأشعة تحت الحمراء', 'Kihisi vizuizi cha IR'] },
  ds3231: { prefix: 'RTC', pins: ['SDA', 'SCL', 'VCC', 'GND'], vmin: 2.3, vmax: 5.5, mA: 0.3, w: 1500, h: 870, pcb: RED, addr: 0x68, inputs: [],
    names: ['Horloge temps réel DS3231', 'DS3231 real-time clock', 'DS3231 Echtzeituhr', 'Reloj en tiempo real DS3231', 'Relógio de tempo real DS3231', 'ساعة الوقت الحقيقي DS3231', 'Saa halisi DS3231'] },
};
export const LANGS = ['fr', 'en', 'de', 'es', 'pt', 'ar', 'sw'];
export const sensorName = (type: string, lang: string) => SENSORS[type].names[Math.max(0, LANGS.indexOf(lang))];
// valeur réglée d'une grandeur (dans ses bornes)
export function reading(props: Record<string, string>, type: string, key: Input['key']): number {
  const d = SENSORS[type].inputs.find(x => x.key === key); if (!d) return 0;
  const v = parseFloat(props[key] ?? ''); return Number.isFinite(v) ? Math.max(d.min, Math.min(d.max, v)) : d.def;
}
// Alimentation du module : la broche s'appelle VCC, ou VIN sur le MAX30102.
export const vccPin = (type: string) => SENSORS[type].pins.includes('VIN') ? 'VIN' : 'VCC';
// Sorties électriques d'un module alimenté sous « u » volts : tension sur chaque broche de sortie (le reste est en haute impédance).
export function outputs(type: string, props: Record<string, string>, u: number): Record<string, number> {
  if (u < SENSORS[type].vmin - 0.3) return {};
  const v = (k: Input['key']) => reading(props, type, k);
  switch (type) {
    case 'pir': return { OUT: v('motion') ? 3.3 : 0 }; // la HC-SR501 sort toujours en 3,3 V
    case 'irobst': return { OUT: v('obst') ? 0 : u }; // actif à l'état bas
    case 'soil': return { AOUT: Math.min(u, 3) * (0.9 - 0.5 * v('soil') / 100) / 0.9 }; // la tension baisse quand le sol est mouillé
    case 'mq2': return { AO: u * v('gas') / 100, DO: v('gas') > 40 ? 0 : u };
    case 'ldrmod': { const k = 1 / (1 + (v('lux') / 300) ** 0.7); return { AO: u * k, DO: k > 0.5 ? u : 0 }; } // plus il fait clair, plus AO est bas
    default: return {};
  }
}
