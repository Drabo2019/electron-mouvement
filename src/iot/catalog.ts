// Studio IoT : catalogue des composants, des protocoles et des cartes. Données seulement (aucune dépendance), vérifiables par les tests.
import { BOARDS } from '../core/boards';

export type Kind = 'mcu' | 'sensor' | 'actuator' | 'circuit' | 'gateway' | 'cloud' | 'analytics';
export const KINDS: Kind[] = ['sensor', 'mcu', 'actuator', 'circuit', 'gateway', 'cloud', 'analytics'];
// Colonne du schéma : le trajet d'une mesure se lit de gauche à droite.
export const LANE: Record<Kind, number> = { sensor: 0, circuit: 0, mcu: 2, actuator: 3, gateway: 4, cloud: 5, analytics: 6 };
export type Arch = 'avr' | 'esp32' | 'rp2040' | 'stm32' | 'pic';
export type Radio = 'wifi' | 'ble' | 'lora' | 'ethernet' | 'cellular';

export type Proto = 'gpio' | 'adc' | 'pwm' | 'i2c' | 'spi' | 'uart' | 'onewire' | 'power' | 'ble' | 'wifi' | 'lora' | 'ethernet' | 'cellular' | 'mqtt' | 'http';
export interface ProtoDef {
  wired: boolean; radio?: Radio; // radio : capacité demandée à la carte pour émettre
  overhead: number; // octets ajoutés à chaque message (en-têtes)
  ms: number; // latence typique d'un message (ms)
  setupMj: number; // énergie pour réveiller la radio, se connecter et émettre un message (mJ)
  ujPerByte: number; // énergie par octet émis (µJ)
  maxPayload?: number; // octets utiles maximum
  perMsgEur: number; // coût d'un message pour un réseau payant (€)
}
export const PROTO: Record<Proto, ProtoDef> = {
  gpio: { wired: true, overhead: 0, ms: 0, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  adc: { wired: true, overhead: 0, ms: 0, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  pwm: { wired: true, overhead: 0, ms: 0, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  i2c: { wired: true, overhead: 3, ms: 1, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  spi: { wired: true, overhead: 1, ms: 1, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  uart: { wired: true, overhead: 2, ms: 5, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  onewire: { wired: true, overhead: 2, ms: 10, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  power: { wired: true, overhead: 0, ms: 0, setupMj: 0, ujPerByte: 0, perMsgEur: 0 },
  ble: { wired: false, radio: 'ble', overhead: 20, ms: 60, setupMj: 5, ujPerByte: 2, maxPayload: 244, perMsgEur: 0 },
  wifi: { wired: false, radio: 'wifi', overhead: 54, ms: 400, setupMj: 250, ujPerByte: 1.5, perMsgEur: 0 },
  lora: { wired: false, radio: 'lora', overhead: 13, ms: 120, setupMj: 25, ujPerByte: 40, maxPayload: 51, perMsgEur: 0 },
  ethernet: { wired: true, radio: 'ethernet', overhead: 54, ms: 20, setupMj: 8, ujPerByte: 0.2, perMsgEur: 0 },
  cellular: { wired: false, radio: 'cellular', overhead: 80, ms: 2500, setupMj: 1500, ujPerByte: 3, perMsgEur: 0.0008 },
  mqtt: { wired: false, radio: 'wifi', overhead: 70, ms: 450, setupMj: 260, ujPerByte: 1.5, perMsgEur: 0 }, // MQTT par-dessus Wi-Fi
  http: { wired: false, radio: 'wifi', overhead: 420, ms: 900, setupMj: 320, ujPerByte: 1.5, perMsgEur: 0 }, // HTTPS par-dessus Wi-Fi
};
// Protocoles de la carte vers un composant câblé, puis ceux qui montent vers l'extérieur.
export const WIRED: Proto[] = ['gpio', 'adc', 'pwm', 'i2c', 'spi', 'uart', 'onewire', 'power'];
export const UPLINK: Proto[] = ['mqtt', 'http', 'ble', 'wifi', 'lora', 'ethernet', 'cellular']; // les protocoles applicatifs d'abord : ce sont eux qu'on veut le plus souvent

export interface McuInfo { eur: number; arch: Arch; radios: Radio[]; mA: number; uA: number; wakeMs: number; railMA: number; i2c: [string, string]; spi: string; uart: string; strap?: string[]; adc2?: string[]; core: string; fqbn: string; pio: string }
export const MCU: Record<string, McuInfo> = {
  esp32: { eur: 8, arch: 'esp32', radios: ['wifi', 'ble'], mA: 80, uA: 10, wakeMs: 300, railMA: 500, i2c: ['D21', 'D22'], spi: 'D23/D19/D18/D5', uart: 'D16/D17', strap: ['D2', 'D12', 'D15'], adc2: ['D2', 'D4', 'D12', 'D13', 'D14', 'D15', 'D25', 'D26', 'D27'], core: 'esp32:esp32', fqbn: 'esp32:esp32:esp32', pio: 'espressif32' },
  uno: { eur: 25, arch: 'avr', radios: [], mA: 45, uA: 4000, wakeMs: 5, railMA: 400, i2c: ['A4', 'A5'], spi: 'D11/D12/D13/D10', uart: 'D0/D1', core: 'arduino:avr', fqbn: 'arduino:avr:uno', pio: 'atmelavr' },
  pico: { eur: 5, arch: 'rp2040', radios: [], mA: 25, uA: 800, wakeMs: 20, railMA: 300, i2c: ['GP4', 'GP5'], spi: 'GP19/GP16/GP18/GP17', uart: 'GP0/GP1', core: 'rp2040:rp2040', fqbn: 'rp2040:rp2040:rpipico', pio: 'raspberrypi' },
  stm32: { eur: 4, arch: 'stm32', radios: [], mA: 30, uA: 1500, wakeMs: 10, railMA: 100, i2c: ['PB6', 'PB7'], spi: 'PA7/PA6/PA5/PA4', uart: 'PA9/PA10', core: 'STMicroelectronics:stm32', fqbn: 'STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8', pio: 'ststm32' },
  pic: { eur: 6, arch: 'pic', radios: [], mA: 10, uA: 200, wakeMs: 5, railMA: 100, i2c: ['RC3', 'RC4'], spi: 'RC5/RC4/RC3/RA5', uart: 'RC6/RC7', core: 'mplab', fqbn: '', pio: '' },
};
export const ARCH_NAME: Record<Arch, string> = { avr: 'AVR 8 bits', esp32: 'Xtensa / RISC-V (ESP32)', rp2040: 'ARM Cortex-M0+ (RP2040)', stm32: 'ARM Cortex-M3 (STM32)', pic: 'PIC 8 bits' };

// Composant du catalogue. sample : durée d'une mesure (ms) ; bytes : octets utiles par mesure ; unit : grandeur mesurée ; addr : adresses I²C possibles.
export interface PartDef {
  kind: Kind; name: string; buses: Proto[]; addr?: string[]; vmin: number; vmax: number; logic: number; mA: number; peak?: number; uA?: number;
  sample: number; bytes: number; unit?: string; eur: number; libs?: Record<string, string[]>; provides?: Radio[]; capacity?: number; harvest?: number; // capacity : mAh d'une source ; harvest : mA moyens récoltés
  field?: string; // nom du champ dans le message JSON
}
const sens = (name: string, buses: Proto[], o: Partial<PartDef> & Pick<PartDef, 'vmin' | 'vmax' | 'logic' | 'mA' | 'sample' | 'bytes' | 'eur'>): PartDef => ({ kind: 'sensor', name, buses, ...o });
const act = (name: string, buses: Proto[], o: Partial<PartDef> & Pick<PartDef, 'vmin' | 'vmax' | 'logic' | 'mA' | 'sample' | 'bytes' | 'eur'>): PartDef => ({ kind: 'actuator', name, buses, ...o });
export const PARTS: Record<string, PartDef> = {
  // capteurs
  bme280: sens('BME280 (température, humidité, pression)', ['i2c', 'spi'], { addr: ['0x76', '0x77'], vmin: 1.8, vmax: 3.6, logic: 3.3, mA: 0.4, uA: 0.1, sample: 10, bytes: 6, unit: '°C / %HR / hPa', eur: 4, field: 'env', libs: { '*': ['adafruit-bme280'] } }),
  dht22: sens('DHT22 (température, humidité)', ['gpio'], { vmin: 3.3, vmax: 5.5, logic: 3.3, mA: 1.5, uA: 50, sample: 250, bytes: 4, unit: '°C / %HR', eur: 5, field: 'dht', libs: { '*': ['dht'] } }),
  ds18b20: sens('DS18B20 (température étanche)', ['onewire'], { vmin: 3, vmax: 5.5, logic: 3.3, mA: 1.5, uA: 1, sample: 750, bytes: 2, unit: '°C', eur: 3, field: 'temp', libs: { '*': ['dallas', 'onewire'] } }),
  bh1750: sens('BH1750 (lumière)', ['i2c'], { addr: ['0x23', '0x5C'], vmin: 2.4, vmax: 3.6, logic: 3.3, mA: 0.2, uA: 1, sample: 120, bytes: 2, unit: 'lux', eur: 2, field: 'lux', libs: { '*': ['bh1750'] } }),
  hcsr04: sens('HC-SR04 (distance ultrason)', ['gpio'], { vmin: 4.5, vmax: 5.5, logic: 5, mA: 15, sample: 40, bytes: 2, unit: 'cm', eur: 2, field: 'dist' }),
  pir: sens('PIR HC-SR501 (présence)', ['gpio'], { vmin: 4.5, vmax: 20, logic: 3.3, mA: 0.1, sample: 1, bytes: 1, unit: '0 / 1', eur: 2, field: 'motion' }),
  soil: sens('Humidité du sol capacitive', ['adc'], { vmin: 3.3, vmax: 5.5, logic: 3.3, mA: 5, sample: 20, bytes: 2, unit: '%', eur: 3, field: 'soil' }),
  mq135: sens('MQ-135 (qualité de l\'air)', ['adc'], { vmin: 5, vmax: 5, logic: 5, mA: 150, sample: 20000, bytes: 2, unit: 'ppm', eur: 4, field: 'air' }), // 20 s : préchauffage du capteur
  mpu6050: sens('MPU6050 (accéléromètre, gyroscope)', ['i2c'], { addr: ['0x68', '0x69'], vmin: 3, vmax: 5, logic: 3.3, mA: 3.9, uA: 5, sample: 5, bytes: 12, unit: 'g / °/s', eur: 3, field: 'imu', libs: { '*': ['mpu6050'] } }),
  ina219: sens('INA219 (courant, tension)', ['i2c'], { addr: ['0x40', '0x41'], vmin: 3, vmax: 5.5, logic: 3.3, mA: 1, uA: 6, sample: 2, bytes: 4, unit: 'V / mA', eur: 4, field: 'power', libs: { '*': ['ina219'] } }),
  gps: sens('GPS NEO-6M', ['uart'], { vmin: 3.3, vmax: 5, logic: 3.3, mA: 45, sample: 1000, bytes: 8, unit: 'lat / lon', eur: 9, field: 'gps', libs: { '*': ['tinygps'] } }),
  pot: sens('Potentiomètre (entrée analogique)', ['adc'], { vmin: 0, vmax: 5.5, logic: 3.3, mA: 0.3, sample: 1, bytes: 2, unit: '%', eur: 1, field: 'pot' }),
  button: sens('Bouton poussoir', ['gpio'], { vmin: 0, vmax: 5.5, logic: 3.3, mA: 0, sample: 1, bytes: 1, unit: '0 / 1', eur: 0.2, field: 'button' }),
  // actionneurs
  servo: act('Servomoteur SG90', ['pwm'], { vmin: 4.8, vmax: 6, logic: 3.3, mA: 100, peak: 650, sample: 300, bytes: 1, eur: 3, libs: { avr: ['servo'], stm32: ['servo'], rp2040: ['servo'], esp32: ['esp32servo'] } }),
  relay: act('Module relais 5 V', ['gpio'], { vmin: 4.5, vmax: 5.5, logic: 3.3, mA: 70, sample: 10, bytes: 1, eur: 2 }),
  led: act('LED / ruban WS2812', ['gpio'], { vmin: 3.3, vmax: 5.5, logic: 3.3, mA: 20, peak: 60, sample: 1, bytes: 3, eur: 1, libs: { '*': ['neopixel'] } }),
  buzzer: act('Buzzer', ['pwm', 'gpio'], { vmin: 3, vmax: 5.5, logic: 3.3, mA: 25, sample: 1, bytes: 1, eur: 1 }),
  oled: act('Écran OLED SSD1306', ['i2c'], { addr: ['0x3C', '0x3D'], vmin: 3, vmax: 5, logic: 3.3, mA: 20, sample: 10, bytes: 0, eur: 4, libs: { '*': ['ssd1306', 'adafruit-gfx'] } }),
  motor: act('Moteur CC + pont L298N', ['pwm'], { vmin: 5, vmax: 35, logic: 5, mA: 200, peak: 2000, sample: 20, bytes: 1, eur: 4 }),
  // circuits et modules
  sx1276: { kind: 'circuit', name: 'Module LoRa SX1276', buses: ['spi'], vmin: 1.8, vmax: 3.7, logic: 3.3, mA: 12, peak: 120, sample: 0, bytes: 0, eur: 6, provides: ['lora'], libs: { '*': ['radiolib'] } },
  enc28j60: { kind: 'circuit', name: 'Module Ethernet ENC28J60', buses: ['spi'], vmin: 3.1, vmax: 3.6, logic: 3.3, mA: 160, sample: 0, bytes: 0, eur: 5, provides: ['ethernet'], libs: { '*': ['ethernet'] } },
  sim800: { kind: 'circuit', name: 'Module cellulaire SIM800L', buses: ['uart'], vmin: 3.4, vmax: 4.4, logic: 2.8, mA: 20, peak: 2000, sample: 0, bytes: 0, eur: 8, provides: ['cellular'], libs: { '*': ['tinygsm'] } },
  shifter: { kind: 'circuit', name: 'Convertisseur de niveau 3,3 ↔ 5 V', buses: ['gpio', 'i2c', 'uart'], vmin: 3.3, vmax: 5, logic: 3.3, mA: 0.1, sample: 0, bytes: 0, eur: 1 },
  liion: { kind: 'circuit', name: 'Batterie Li-ion 18650', buses: ['power'], vmin: 3, vmax: 4.2, logic: 3.3, mA: 0, sample: 0, bytes: 0, eur: 6, capacity: 2500 },
  solar: { kind: 'circuit', name: 'Batterie Li-ion + panneau solaire', buses: ['power'], vmin: 3, vmax: 4.2, logic: 3.3, mA: 0, sample: 0, bytes: 0, eur: 14, capacity: 2500, harvest: 15 },
  usb: { kind: 'circuit', name: 'Alimentation USB / secteur', buses: ['power'], vmin: 5, vmax: 5, logic: 5, mA: 0, sample: 0, bytes: 0, eur: 4, capacity: Infinity },
  // passerelles
  'gw-lora': { kind: 'gateway', name: 'Passerelle LoRa', buses: ['lora'], vmin: 5, vmax: 5, logic: 3.3, mA: 0, sample: 0, bytes: 0, eur: 90 },
  'gw-ble': { kind: 'gateway', name: 'Passerelle BLE (téléphone ou Raspberry Pi)', buses: ['ble'], vmin: 5, vmax: 5, logic: 3.3, mA: 0, sample: 0, bytes: 0, eur: 35 },
  'edge-pi': { kind: 'gateway', name: 'Raspberry Pi en bordure (Node-RED)', buses: ['wifi', 'ethernet', 'mqtt', 'http'], vmin: 5, vmax: 5, logic: 3.3, mA: 0, sample: 0, bytes: 0, eur: 45 },
  // nuage
  broker: { kind: 'cloud', name: 'Courtier MQTT', buses: ['mqtt', 'wifi', 'ethernet', 'cellular'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 0, bytes: 0, eur: 0 },
  api: { kind: 'cloud', name: 'API REST', buses: ['http', 'wifi', 'ethernet', 'cellular'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 0, bytes: 0, eur: 0 },
  tsdb: { kind: 'cloud', name: 'Base de séries temporelles', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 0, bytes: 0, eur: 5 },
  // analyse
  rule: { kind: 'analytics', name: 'Règle de seuil (hystérésis)', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 2, bytes: 0, eur: 0 },
  anomaly: { kind: 'analytics', name: 'Détection d\'anomalie (score z)', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 15, bytes: 0, eur: 0 },
  trend: { kind: 'analytics', name: 'Tendance et prévision', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 25, bytes: 0, eur: 0 },
  dashboard: { kind: 'analytics', name: 'Tableau de bord', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 40, bytes: 0, eur: 0 },
  alert: { kind: 'analytics', name: 'Alerte (SMS, courriel, notification)', buses: ['mqtt', 'http'], vmin: 0, vmax: 0, logic: 0, mA: 0, sample: 900, bytes: 0, eur: 0 },
};
// Latence ajoutée par le saut dans une passerelle ou le nuage (ms).
export const HOP_MS: Partial<Record<Kind, number>> = { gateway: 25, cloud: 35 };
// Cartes proposées : celles de l'atelier, avec les mêmes broches.
export const MCU_KEYS = Object.keys(BOARDS);
export const mcuName = (type: string) => BOARDS[type]?.name ?? type;
export const partName = (key: string) => PARTS[key]?.name ?? key;
export const partsOf = (kind: Kind) => Object.entries(PARTS).filter(([, d]) => d.kind === kind).map(([k]) => k);
