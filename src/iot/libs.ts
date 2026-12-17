// Studio IoT : gestionnaire de bibliothèques. L'architecture dit ce qu'il faut ; ici on résout les dépendances,
// on vérifie la compatibilité avec la puce et on produit les fichiers d'installation (arduino-cli, PlatformIO).
import { PROTO, type Arch, type Proto } from './catalog';
import { def, info, linksOf, node, type Arch as Model, type ANode } from './arch';

export interface Lib {
  name: string; ver: string; archs: Arch[] | '*'; deps?: string[]; conflicts?: string[]; inc: string[]; license: string; kb: number; core?: boolean; // core : fournie avec la carte, rien à installer
  pio?: string; // nom PlatformIO si différent
  about: string;
}
const ALL: Arch[] = ['avr', 'esp32', 'rp2040', 'stm32'];
export const LIBS: Record<string, Lib> = {
  wire: { name: 'Wire', ver: 'core', archs: '*', inc: ['Wire.h'], license: 'LGPL', kb: 1, core: true, about: 'Bus I²C' },
  spi: { name: 'SPI', ver: 'core', archs: '*', inc: ['SPI.h'], license: 'LGPL', kb: 1, core: true, about: 'Bus SPI' },
  'adafruit-sensor': { name: 'Adafruit Unified Sensor', ver: '1.1.14', archs: ALL, inc: ['Adafruit_Sensor.h'], license: 'Apache-2.0', kb: 1, pio: 'adafruit/Adafruit Unified Sensor', about: 'Interface commune des capteurs Adafruit' },
  'adafruit-busio': { name: 'Adafruit BusIO', ver: '1.16.2', archs: ALL, inc: ['Adafruit_BusIO_Register.h'], license: 'MIT', kb: 2, pio: 'adafruit/Adafruit BusIO', deps: ['wire', 'spi'], about: 'Couche I²C et SPI des bibliothèques Adafruit' },
  'adafruit-gfx': { name: 'Adafruit GFX Library', ver: '1.11.11', archs: ALL, inc: ['Adafruit_GFX.h'], license: 'BSD', kb: 8, pio: 'adafruit/Adafruit GFX Library', deps: ['adafruit-busio'], about: 'Dessin sur écran : texte, formes' },
  'adafruit-bme280': { name: 'Adafruit BME280 Library', ver: '2.2.4', archs: ALL, inc: ['Adafruit_BME280.h'], license: 'BSD', kb: 6, pio: 'adafruit/Adafruit BME280 Library', deps: ['adafruit-sensor', 'adafruit-busio'], about: 'Température, humidité et pression' },
  dht: { name: 'DHT sensor library', ver: '1.4.6', archs: ALL, inc: ['DHT.h'], license: 'MIT', kb: 3, pio: 'adafruit/DHT sensor library', deps: ['adafruit-sensor'], about: 'Capteurs DHT11 et DHT22' },
  onewire: { name: 'OneWire', ver: '2.3.8', archs: ALL, inc: ['OneWire.h'], license: 'MIT', kb: 2, pio: 'paulstoffregen/OneWire', about: 'Bus 1-Wire' },
  dallas: { name: 'DallasTemperature', ver: '3.9.0', archs: ALL, inc: ['DallasTemperature.h'], license: 'LGPL', kb: 4, pio: 'milesburton/DallasTemperature', deps: ['onewire'], about: 'Sondes DS18B20' },
  bh1750: { name: 'BH1750', ver: '1.3.0', archs: ALL, inc: ['BH1750.h'], license: 'GPL-3.0', kb: 2, pio: 'claws/BH1750', deps: ['wire'], about: 'Capteur de lumière BH1750' },
  mpu6050: { name: 'Adafruit MPU6050', ver: '2.2.6', archs: ALL, inc: ['Adafruit_MPU6050.h'], license: 'BSD', kb: 7, pio: 'adafruit/Adafruit MPU6050', deps: ['adafruit-sensor', 'adafruit-busio'], about: 'Accéléromètre et gyroscope' },
  ina219: { name: 'Adafruit INA219', ver: '1.2.3', archs: ALL, inc: ['Adafruit_INA219.h'], license: 'BSD', kb: 3, pio: 'adafruit/Adafruit INA219', deps: ['adafruit-busio'], about: 'Mesure de courant et de tension' },
  tinygps: { name: 'TinyGPSPlus', ver: '1.0.3', archs: ALL, inc: ['TinyGPS++.h'], license: 'LGPL', kb: 5, pio: 'mikalhart/TinyGPSPlus', about: 'Décodage des phrases NMEA du GPS' },
  ssd1306: { name: 'Adafruit SSD1306', ver: '2.5.9', archs: ALL, inc: ['Adafruit_SSD1306.h'], license: 'BSD', kb: 9, pio: 'adafruit/Adafruit SSD1306', deps: ['adafruit-gfx'], about: 'Écran OLED SSD1306' },
  neopixel: { name: 'Adafruit NeoPixel', ver: '1.12.3', archs: ALL, inc: ['Adafruit_NeoPixel.h'], license: 'LGPL', kb: 3, pio: 'adafruit/Adafruit NeoPixel', about: 'Rubans WS2812' },
  servo: { name: 'Servo', ver: 'core', archs: ['avr', 'stm32', 'rp2040'], conflicts: ['esp32servo'], inc: ['Servo.h'], license: 'LGPL', kb: 2, core: true, about: 'Servomoteurs (fournie avec la carte)' },
  esp32servo: { name: 'ESP32Servo', ver: '3.0.5', archs: ['esp32'], conflicts: ['servo'], inc: ['ESP32Servo.h'], license: 'LGPL', kb: 3, pio: 'madhephaestus/ESP32Servo', about: 'Servomoteurs sur ESP32 (PWM matériel)' },
  radiolib: { name: 'RadioLib', ver: '7.1.0', archs: ALL, inc: ['RadioLib.h'], license: 'MIT', kb: 40, pio: 'jgromes/RadioLib', deps: ['spi'], about: 'Radios LoRa, FSK, nRF24 et plus' },
  tinygsm: { name: 'TinyGSM', ver: '0.12.0', archs: ALL, inc: ['TinyGsmClient.h'], license: 'LGPL', kb: 25, pio: 'vshymanskyy/TinyGSM', about: 'Modems cellulaires' },
  ethernet: { name: 'Ethernet', ver: '2.0.2', archs: ALL, inc: ['Ethernet.h'], license: 'LGPL', kb: 12, core: false, pio: 'arduino-libraries/Ethernet', deps: ['spi'], about: 'Ethernet (W5x00, ENC28J60 via EthernetENC)' },
  pubsub: { name: 'PubSubClient', ver: '2.8', archs: ['esp32', 'rp2040'], inc: ['PubSubClient.h'], license: 'MIT', kb: 6, pio: 'knolleary/PubSubClient', about: 'Client MQTT' },
  wifi: { name: 'WiFi', ver: 'core', archs: ['esp32', 'rp2040'], inc: ['WiFi.h'], license: 'LGPL', kb: 60, core: true, about: 'Wi-Fi (fournie avec la carte)' },
  wifisecure: { name: 'WiFiClientSecure', ver: 'core', archs: ['esp32'], inc: ['WiFiClientSecure.h'], license: 'LGPL', kb: 40, core: true, about: 'TLS pour MQTT et HTTPS' },
  httpclient: { name: 'HTTPClient', ver: 'core', archs: ['esp32'], inc: ['HTTPClient.h'], license: 'LGPL', kb: 12, core: true, about: 'Client HTTP(S)' },
  nimble: { name: 'NimBLE-Arduino', ver: '2.1.0', archs: ['esp32'], inc: ['NimBLEDevice.h'], license: 'Apache-2.0', kb: 80, pio: 'h2zero/NimBLE-Arduino', about: 'BLE léger pour ESP32' },
  arduinojson: { name: 'ArduinoJson', ver: '7.2.0', archs: ALL, inc: ['ArduinoJson.h'], license: 'MIT', kb: 4, pio: 'bblanchon/ArduinoJson', about: 'Messages JSON' },
  lowpower: { name: 'Low-Power', ver: '1.81.0', archs: ['avr'], inc: ['LowPower.h'], license: 'CC-BY-SA', kb: 1, pio: 'rocketscream/Low-Power', about: 'Mise en veille de l\'AVR' },
};
const archOk = (l: Lib, a: Arch) => l.archs === '*' || l.archs.includes(a);

// Pourquoi une bibliothèque est là : composants et protocoles qui la demandent.
export interface Row { id: string; lib: Lib; why: string[]; manual: boolean; status: 'ok' | 'incompatible' | 'conflict'; note?: string; dep?: boolean }
const transport: Partial<Record<Proto, string[]>> = { mqtt: ['wifi', 'pubsub', 'wifisecure'], http: ['wifi', 'httpclient', 'wifisecure'], wifi: ['wifi'], ble: ['nimble'], lora: ['radiolib'], ethernet: ['ethernet'], cellular: ['tinygsm'], i2c: ['wire'], spi: ['spi'] };
// Ajouts et retraits faits à la main : gardés sur la carte, séparés par des virgules.
export const listOf = (m: ANode, k: 'libAdd' | 'libSkip') => (m.props[k] ?? '').split(',').filter(Boolean);
// Ce que demande le montage, par carte : { bibliothèque → raisons }.
export function needs(a: Model, m: ANode): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>(); const arch = info(m)?.arch; if (!arch) return out;
  const add = (id: string, why: string) => { if (!out.has(id)) out.set(id, new Set()); out.get(id)!.add(why); };
  const useJson = linksOf(a, m.id).some(l => l.from === m.id && PROTO[l.proto].radio !== undefined);
  for (const l of linksOf(a, m.id)) {
    const o = node(a, l.from === m.id ? l.to : l.from); if (!o) continue;
    const d = def(o);
    if (o.kind !== 'mcu' && d?.libs) for (const id of d.libs[arch] ?? d.libs['*'] ?? []) add(id, o.name);
    if (l.from === m.id || o.kind === 'circuit') (transport[l.proto] ?? []).forEach(id => add(id, `${l.proto} → ${o.name}`));
    if (l.proto === 'i2c' || l.proto === 'spi') (transport[l.proto] ?? []).forEach(id => add(id, o.name));
  }
  if (useJson) add('arduinojson', 'message');
  if (arch === 'avr' && m.props.power === 'battery') add('lowpower', 'veille');
  return out;
}
// Liste complète pour une carte : besoins, ajouts à la main, dépendances, puis état de chaque ligne.
export function resolve(a: Model, m: ANode): Row[] {
  const arch = info(m)?.arch; if (!arch) return [];
  const want = needs(a, m), add = listOf(m, 'libAdd'); for (const id of add) if (LIBS[id] && !want.has(id)) want.set(id, new Set());
  for (const id of listOf(m, 'libSkip')) want.delete(id);
  const manual = new Set(add); const rows = new Map<string, Row>(); const deps = new Set<string>();
  const visit = (id: string, from?: string) => {
    const lib = LIBS[id]; if (!lib) return;
    if (!rows.has(id)) rows.set(id, { id, lib, why: [], manual: manual.has(id), status: 'ok', dep: !!from });
    const r = rows.get(id)!; if (from && !want.has(id)) { r.why.push('← ' + LIBS[from].name); deps.add(id); }
    for (const d of lib.deps ?? []) if (!rows.has(d)) visit(d, id); else if (!want.has(d)) rows.get(d)!.why.push('← ' + lib.name);
  };
  for (const [id, why] of want) { visit(id); const r = rows.get(id); if (r) { r.dep = false; r.why.unshift(...why); } }
  const all = [...rows.values()];
  for (const r of all) {
    if (!archOk(r.lib, arch)) { r.status = 'incompatible'; r.note = arch; }
    else if (r.lib.conflicts?.some(c => rows.has(c))) { r.status = 'conflict'; r.note = r.lib.conflicts.find(c => rows.has(c)); }
  }
  return all.sort((x, y) => +!!x.dep - +!!y.dep || x.lib.name.localeCompare(y.lib.name));
}
export const installable = (rows: Row[]) => rows.filter(r => !r.lib.core && r.status === 'ok');
export const flashKb = (rows: Row[]) => rows.filter(r => r.status === 'ok').reduce((s, r) => s + r.lib.kb, 0);

// Fichiers d'installation.
export function arduinoCli(a: Model, m: ANode): string {
  const i = info(m); const rows = installable(resolve(a, m));
  return ['# Installation des bibliothèques de ' + m.name, i.core ? `arduino-cli core install ${i.core}` : '', ...rows.map(r => `arduino-cli lib install "${r.lib.name}@${r.lib.ver}"`)].filter(Boolean).join('\n') + '\n';
}
export function platformio(a: Model, m: ANode): string {
  const i = info(m); const rows = installable(resolve(a, m));
  return `[env:${m.name.toLowerCase()}]\nplatform = ${i.pio}\nboard = ${m.type === 'esp32' ? 'esp32dev' : m.type === 'uno' ? 'uno' : m.type === 'pico' ? 'pico' : 'bluepill_f103c8'}\nframework = arduino\nmonitor_speed = 115200\nlib_deps =\n${rows.map(r => `  ${r.lib.pio ?? r.lib.name}@^${r.lib.ver}`).join('\n')}\n`;
}
// Registre cherchable : tout ce qu'on peut ajouter à la main.
export const search = (q: string, arch?: Arch) => Object.entries(LIBS).filter(([, l]) => (!arch || archOk(l, arch)) && (l.name + ' ' + l.about).toLowerCase().includes(q.toLowerCase())).map(([id]) => id);
export const inc = (rows: Row[]) => rows.filter(r => r.status === 'ok').flatMap(r => r.lib.inc);
