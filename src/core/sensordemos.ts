// « Brancher et programmer » : relie un module à la première carte et charge son programme d'exemple (le câblage usuel).
import { MCU } from '../iot/catalog';
import { BOARDS } from './boards';
import type { Circuit, Part, Wire } from './circuit';
import { pinPos } from './library';
import { SENSORS, vccPin } from './sensors';

const PINS: Record<string, { d1: string; d2: string; an: string; v5: string; code: (label: string) => string }> = {
  uno: { d1: 'D2', d2: 'D3', an: 'A0', v5: '5V', code: l => l.startsWith('D') ? l.slice(1) : l },
  esp32: { d1: 'D4', d2: 'D5', an: 'D32', v5: 'VIN', code: l => l.slice(1) },
  pico: { d1: 'GP2', d2: 'GP3', an: 'GP26', v5: 'VBUS', code: l => l.slice(2) },
  stm32: { d1: 'PA1', d2: 'PA2', an: 'PA0', v5: '5V', code: l => l },
};
export const demoBoard = (c: Circuit) => c.parts.find(p => PINS[p.type]);

type Code = { top: string; setup?: string; loop: string };
const serial = (label: string, value: string) => `  Serial.print("${label}");\n  Serial.println(${value});`;
const PROGRAMS: Record<string, (d1: string, d2: string, an: string) => Code> = {
  oled: () => ({ top: '#include <Wire.h>\n#include <Adafruit_SSD1306.h>\n\nAdafruit_SSD1306 ecran(128, 64, &Wire, -1);', setup: '  if (!ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {\n    Serial.println("OLED introuvable : vérifiez VCC, GND, SDA, SCL");\n    for (;;);\n  }\n  ecran.setTextColor(SSD1306_WHITE);',
    loop: '  ecran.clearDisplay();\n  ecran.setTextSize(2);\n  ecran.setCursor(0, 0);\n  ecran.println("Bonjour !");\n  ecran.setTextSize(1);\n  ecran.print("secondes : ");\n  ecran.println(millis() / 1000);\n  ecran.drawRect(0, 40, 128, 12, SSD1306_WHITE);\n  ecran.fillRect(2, 42, (millis() / 100) % 124, 8, SSD1306_WHITE);\n  ecran.display();\n  delay(200);' }),
  lcd1602: () => ({ top: '#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\n\nLiquidCrystal_I2C lcd(0x27, 16, 2);', setup: '  lcd.init();\n  lcd.backlight();\n  lcd.print("Bonjour !");', loop: '  lcd.setCursor(0, 1);\n  lcd.print(millis() / 1000);\n  lcd.print(" s");\n  delay(500);' }),
  dht22: d1 => ({ top: `#include <DHT.h>\n\nDHT dht(${d1}, DHT22);`, setup: '  dht.begin();', loop: '  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) Serial.println("DHT22 : pas de réponse");\n  else {\n    Serial.print(t, 1);\n    Serial.print(" °C  ");\n    Serial.print(h, 0);\n    Serial.println(" %");\n  }\n  delay(2000);' }),
  ds18b20: d1 => ({ top: `#include <OneWire.h>\n#include <DallasTemperature.h>\n\nOneWire bus(${d1});\nDallasTemperature sonde(&bus);`, setup: '  sonde.begin();', loop: '  sonde.requestTemperatures();\n  Serial.print(sonde.getTempCByIndex(0), 1);\n  Serial.println(" °C");\n  delay(1000);' }),
  bme280: () => ({ top: '#include <Wire.h>\n#include <Adafruit_BME280.h>\n\nAdafruit_BME280 bme;', setup: '  if (!bme.begin(0x76)) Serial.println("BME280 introuvable");', loop: `${serial('°C : ', 'bme.readTemperature(), 1')}\n${serial('% : ', 'bme.readHumidity(), 0')}\n${serial('hPa : ', 'bme.readPressure() / 100, 0')}\n  delay(1000);` }),
  bh1750: () => ({ top: '#include <Wire.h>\n#include <BH1750.h>\n\nBH1750 luxmetre;', setup: '  Wire.begin();\n  if (!luxmetre.begin()) Serial.println("BH1750 introuvable");', loop: `${serial('lux : ', 'luxmetre.readLightLevel(), 0')}\n  delay(500);` }),
  mpu6050: () => ({ top: '#include <Wire.h>\n#include <MPU6050.h>\n\nMPU6050 mpu;', setup: '  Wire.begin();\n  mpu.initialize();\n  if (!mpu.testConnection()) Serial.println("MPU6050 introuvable");', loop: `${serial('accel Y : ', 'mpu.getAccelerationY()')}\n${serial('accel Z : ', 'mpu.getAccelerationZ()')}\n${serial('gyro X : ', 'mpu.getRotationX()')}\n  delay(500);` }),
  max30102: () => ({ top: '#include <Wire.h>\n#include <MAX30105.h>\n#include <heartRate.h>\n\nMAX30105 capteur;\nlong dernier = 0;\nint bpm = 0;', setup: '  if (!capteur.begin(Wire, I2C_SPEED_FAST)) {\n    Serial.println("MAX30102 introuvable");\n    for (;;);\n  }\n  capteur.setup();',
    loop: '  long ir = capteur.getIR();\n  if (ir < 50000) Serial.println("Posez un doigt");\n  else if (checkForBeat(ir)) {\n    long t = millis();\n    if (dernier > 0) bpm = 60000 / (t - dernier);\n    dernier = t;\n    Serial.print("BPM : ");\n    Serial.println(bpm);\n  }\n  delay(20);' }),
  hcsr04: (d1, d2) => ({ top: `// Carte 3,3 V : ECHO sort en 5 V, ajoutez un pont diviseur sur un vrai montage.\nconst int TRIG = ${d1};\nconst int ECHO = ${d2};`, setup: '  pinMode(TRIG, OUTPUT);\n  pinMode(ECHO, INPUT);', loop: '  digitalWrite(TRIG, LOW);\n  delayMicroseconds(2);\n  digitalWrite(TRIG, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(TRIG, LOW);\n  long duree = pulseIn(ECHO, HIGH);\n  Serial.print(duree * 0.0343 / 2, 1);\n  Serial.println(" cm");\n  delay(300);' }),
  pir: d1 => digital(d1, 'Mouvement détecté', 'Rien', 'HIGH'),
  irobst: d1 => digital(d1, 'Obstacle', 'Libre', 'LOW'),
  soil: (_, __, an) => analog(an, 'sol'),
  mq2: (_, __, an) => analog(an, 'gaz'),
  ldrmod: (_, __, an) => analog(an, 'lumière (bas = clair)'),
  ds3231: () => ({ top: '#include <Wire.h>\n#include <RTClib.h>\n\nRTC_DS3231 rtc;', setup: '  if (!rtc.begin()) Serial.println("DS3231 introuvable");', loop: '  // simplification du simulateur : rtc.hour() au lieu de rtc.now().hour()\n  Serial.print(rtc.hour());\n  Serial.print(":");\n  Serial.print(rtc.minute());\n  Serial.print(":");\n  Serial.println(rtc.second());\n  delay(1000);' }),
};
const digital = (d1: string, yes: string, no: string, level: string): Code => ({ top: `const int SORTIE = ${d1};`, setup: '  pinMode(SORTIE, INPUT);', loop: `  if (digitalRead(SORTIE) == ${level}) Serial.println("${yes}");\n  else Serial.println("${no}");\n  delay(300);` });
const analog = (an: string, name: string): Code => ({ top: `const int ENTREE = ${an};`, loop: `${serial(`${name} : `, 'analogRead(ENTREE)')}\n  delay(500);` });

export function demoCode(type: string, board: string): string {
  const b = PINS[board], p = PROGRAMS[type](b.code(b.d1), b.code(b.d2), b.code(b.an));
  return `${p.top}\n\nvoid setup() {\n  Serial.begin(115200);\n${p.setup ? p.setup + '\n' : ''}}\n\nvoid loop() {\n${p.loop}\n}\n`;
}
// broche de carte pour chaque broche du module (les broches facultatives restent libres)
export function demoWiring(type: string, board: string): [string, string][] {
  const b = PINS[board], s = SENSORS[type], i2c = MCU[board].i2c;
  const data: Record<string, string> = { SDA: i2c[0], SCL: i2c[1], DATA: b.d1, DQ: b.d1, TRIG: b.d1, ECHO: b.d2, OUT: b.d1, AOUT: b.an, AO: b.an };
  return s.pins.flatMap((pin): [string, string][] => pin === vccPin(type) ? [[pin, s.vmin > 3.3 ? b.v5 : '3V3']] : pin === 'GND' ? [[pin, 'GND']] : data[pin] ? [[pin, data[pin]]] : []);
}
export function connectDemo(c: Circuit, id: number): Circuit {
  const m = c.parts.find(p => p.id === id), board = demoBoard(c); if (!m || !board || !SENSORS[m.type]) return c;
  let next = c.nextId; const wires: Wire[] = [...c.wires];
  const linked = (p: Part, pin: string) => wires.some(w => w.view === 'schematic' && [w.from, w.to].some(e => e?.part === p.id && e.pin === pin));
  for (const [pin, to] of demoWiring(m.type, board.type)) {
    if (linked(m, pin) || !(to in (Object.fromEntries([...BOARDS[board.type].left, ...BOARDS[board.type].right].map(x => [x, 1]))))) continue;
    // tracé en couloirs : un fil vers une broche de gauche contourne la carte par le bas au lieu de la traverser
    const A = pinPos(m, pin) ?? [0, 0], B = pinPos(board, to) ?? [0, 0], at = board.views.schematic?.at ?? [0, 0], k = wires.filter(w => w.view === 'schematic').length % 24;
    const lane = at[0] + 450 + k * 30, left = B[0] < at[0], under = at[1] + 900 + k * 35, edge = at[0] - 400 - k * 30;
    const points: [number, number][] = left ? [A, [lane, A[1]], [lane, under], [edge, under], [edge, B[1]], B] : [A, [lane, A[1]], [lane, B[1]], B];
    wires.push({ id: next++, view: 'schematic', points, from: { part: m.id, pin }, to: { part: board.id, pin: to } });
  }
  return { ...c, wires, nextId: next, parts: c.parts.map(p => p.id === board.id ? { ...p, props: { ...p.props, code: demoCode(m.type, board.type), lang: 'cpp' } } : p) };
}
