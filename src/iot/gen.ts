// Studio IoT : de l'architecture aux fichiers. Squelette de firmware Arduino, diagramme Mermaid, contrat des messages (sujets MQTT et schéma JSON).
// Le firmware est un point de départ à relire, compiler et tester : il n'est ni compilé ni exécuté ici.
import { board, def, info, linksOf, node, type ALink, type ANode, type Arch } from './arch';
import { PROTO } from './catalog';
import { budget } from './lens';
import { inc, resolve } from './libs';

export interface Snip { decl: string; setup?: string; pre?: string; read?: [key: string, expr: string][]; helper?: string; mode?: 'in' | 'out' }
export const SNIP: Record<string, Snip> = {
  bme280: { decl: 'Adafruit_BME280 {v};', setup: 'if (!{v}.begin({addr})) Serial.println("BME280 introuvable");', read: [['temp', '{v}.readTemperature()'], ['hum', '{v}.readHumidity()'], ['pres', '{v}.readPressure() / 100.0F']] },
  dht22: { decl: 'DHT {v}({pin}, DHT22);', setup: '{v}.begin();', read: [['temp', '{v}.readTemperature()'], ['hum', '{v}.readHumidity()']] },
  ds18b20: { decl: 'OneWire {v}_bus({pin});\nDallasTemperature {v}(&{v}_bus);', setup: '{v}.begin();', pre: '{v}.requestTemperatures();', read: [['temp', '{v}.getTempCByIndex(0)']] },
  bh1750: { decl: 'BH1750 {v};', setup: '{v}.begin();', read: [['lux', '{v}.readLightLevel()']] },
  hcsr04: { decl: '', helper: '// Ultrason en mode 1 broche : TRIG et ECHO réunis (par une résistance de 1 kΩ côté ECHO).\nfloat readDistance(int pin) {\n  pinMode(pin, OUTPUT); digitalWrite(pin, LOW); delayMicroseconds(2);\n  digitalWrite(pin, HIGH); delayMicroseconds(10); digitalWrite(pin, LOW);\n  pinMode(pin, INPUT);\n  return pulseIn(pin, HIGH, 30000UL) / 58.0F;\n}', read: [['dist', 'readDistance({pin})']] },
  pir: { decl: '', setup: 'pinMode({pin}, INPUT);', read: [['motion', 'digitalRead({pin})']] },
  soil: { decl: '', read: [['soil', '100 - analogRead({pin}) * 100.0F / ADC_MAX']] },
  mq135: { decl: '', read: [['air', 'analogRead({pin})']] },
  pot: { decl: '', read: [['pot', 'analogRead({pin}) * 100.0F / ADC_MAX']] },
  button: { decl: '', setup: 'pinMode({pin}, INPUT_PULLUP);', read: [['button', '!digitalRead({pin})']] },
  mpu6050: { decl: 'Adafruit_MPU6050 {v};\nsensors_event_t {v}_a, {v}_g, {v}_t;', setup: '{v}.begin({addr});', pre: '{v}.getEvent(&{v}_a, &{v}_g, &{v}_t);', read: [['ax', '{v}_a.acceleration.x'], ['ay', '{v}_a.acceleration.y'], ['az', '{v}_a.acceleration.z']] },
  ina219: { decl: 'Adafruit_INA219 {v};', setup: '{v}.begin();', read: [['volts', '{v}.getBusVoltage_V()'], ['ma', '{v}.getCurrent_mA()']] },
  gps: { decl: 'TinyGPSPlus {v};', pre: 'while (GPS_SERIAL.available()) {v}.encode(GPS_SERIAL.read());', read: [['lat', '{v}.location.lat()'], ['lon', '{v}.location.lng()']] },
  servo: { decl: 'Servo {v};', setup: '{v}.attach({pin});' },
  relay: { decl: '', setup: 'pinMode({pin}, OUTPUT);' },
  buzzer: { decl: '', setup: 'pinMode({pin}, OUTPUT);' },
  motor: { decl: '', setup: 'pinMode({pin}, OUTPUT);' },
  led: { decl: 'Adafruit_NeoPixel {v}(8, {pin}, NEO_GRB + NEO_KHZ800);', setup: '{v}.begin();' },
  oled: { decl: 'Adafruit_SSD1306 {v}(128, 64, &Wire, -1);', setup: '{v}.begin(SSD1306_SWITCHCAPVCC, {addr});' },
};
export const ident = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^(\d)/, '_$1');
export const num = (pin: string) => /^D\d+$/.test(pin) ? pin.slice(1) : /^GP\d+$/.test(pin) ? pin.slice(2) : pin;
export const fill = (t: string, v: string, addr: string) => t.replace(/\{v\}/g, v).replace(/\{pin\}/g, 'PIN_' + v.toUpperCase()).replace(/\{addr\}/g, addr || '0x00');

const wired = (a: Arch, m: ANode) => linksOf(a, m.id).map(l => ({ l, o: node(a, l.from === m.id ? l.to : l.from)! })).filter(x => (x.o.kind === 'sensor' || x.o.kind === 'actuator') && x.l.proto !== 'power');
const up = (a: Arch, m: ANode) => a.links.find(l => l.from === m.id && PROTO[l.proto].radio && node(a, l.to) && !['actuator', 'mcu'].includes(node(a, l.to)!.kind));
export const topic = (a: Arch, m: ANode, leaf = 'telemetry') => `${a.site}/${ident(m.name)}/${leaf}`;
export const keys = (n: ANode) => (SNIP[n.type]?.read ?? []).map(r => r[0]);

export function firmware(a: Arch, m: ANode): { code: string; notes: string[] } {
  const b = board(m), i = info(m), notes: string[] = [];
  if (!b || !i) return { code: '', notes };
  if (m.type === 'pic') return { code: '// PIC : le Studio ne génère pas de code pour cette puce (MPLAB X et XC8).\n', notes: ['pic'] };
  const rows = resolve(a, m), ws = wired(a, m), u = up(a, m); const esp = i.arch === 'esp32';
  const head: string[] = ['// Généré par le Studio IoT pour ' + m.name + ' (' + b.name + '). Point de départ : relisez, compilez et testez sur la carte.'];
  const includes = [...new Set(inc(rows))].map(h => `#include <${h}>`);
  const defs: string[] = [], decl: string[] = [], setup: string[] = [], helpers: string[] = [], read: string[] = [], fields: [string, string][] = [];
  defs.push(`#define ADC_MAX ${(1 << b.adc.bits) - 1}.0F`);
  if (ws.some(x => x.o.type === 'gps')) defs.push(esp ? '#define GPS_SERIAL Serial2' : '#define GPS_SERIAL Serial1');
  for (const { l, o } of ws) {
    const s = SNIP[o.type]; const v = ident(o.name);
    if (l.pin) defs.push(`#define PIN_${v.toUpperCase()} ${num(l.pin)} // ${o.name} sur ${l.pin}`);
    if (!s) { setup.push(`// ${o.name} : pas de code généré pour ce composant.`); continue; }
    const addr = o.props.addr || def(o).addr?.[0] || '';
    if (s.decl) decl.push(fill(s.decl, v, addr));
    if (s.helper && !helpers.includes(s.helper)) helpers.push(s.helper);
    if (s.setup) setup.push(fill(s.setup, v, addr));
    if (s.pre) read.push('  ' + fill(s.pre, v, addr));
    for (const [k, e] of s.read ?? []) fields.push([v + '_' + k, fill(e, v, addr)]);
  }
  let transport = '', send = '  Serial.println(payload);', after = '  delay(PERIOD_MS);';
  if (u) {
    const p = u.proto, target = node(a, u.to)!;
    if ((p === 'mqtt' || p === 'wifi') && i.radios.includes('wifi')) {
      const tls = u.tls !== false && esp;
      defs.push('const char* WIFI_SSID = "TODO";', 'const char* WIFI_PASS = "TODO";', 'const char* MQTT_HOST = "broker.example.org"; // ' + target.name, `const int MQTT_PORT = ${tls ? 8883 : 1883};`);
      decl.push(`${tls ? 'WiFiClientSecure' : 'WiFiClient'} net;`, 'PubSubClient mqtt(net);');
      setup.push('WiFi.begin(WIFI_SSID, WIFI_PASS);', 'while (WiFi.status() != WL_CONNECTED) delay(200);', ...(tls ? ['net.setInsecure(); // TODO : remplacez par net.setCACert(...) avant la mise en service'] : []), 'mqtt.setServer(MQTT_HOST, MQTT_PORT);');
      transport = `void connectMqtt() {\n  while (!mqtt.connected()) { if (!mqtt.connect("${ident(m.name)}")) delay(1000); }\n}\n`;
      send = `  connectMqtt();\n  mqtt.publish("${topic(a, m)}", payload);`;
    } else if (p === 'http' && esp) {
      defs.push('const char* WIFI_SSID = "TODO";', 'const char* WIFI_PASS = "TODO";', 'const char* API_URL = "https://api.example.org/telemetry"; // ' + target.name);
      setup.push('WiFi.begin(WIFI_SSID, WIFI_PASS);', 'while (WiFi.status() != WL_CONNECTED) delay(200);');
      send = '  HTTPClient http;\n  http.begin(API_URL);\n  http.addHeader("Content-Type", "application/json");\n  http.POST(payload);\n  http.end();';
    } else if (p === 'lora') {
      decl.push('SX1276 radio = new Module(10, 2, 9, 3); // CS, DIO0, RESET, DIO1 : adaptez au câblage');
      setup.push('radio.begin(868.0); // 868 MHz (Europe) ; 915 MHz en Amérique, vérifiez votre région');
      send = '  radio.transmit(payload);';
    } else if (p === 'ble') send = '  // TODO : publiez « payload » dans une caractéristique BLE (NimBLE-Arduino).\n  Serial.println(payload);';
    else notes.push('transport:' + p);
  }
  const battery = budget(a, m).battery;
  if (battery && esp) after = '  esp_deep_sleep(PERIOD_MS * 1000ULL); // la carte redémarre à chaque cycle : setup() refait tout';
  else if (battery && i.arch === 'avr') after = '  LowPower.powerDown(SLEEP_8S, ADC_OFF, BOD_OFF); // 8 s ; répétez pour allonger la période';
  const period = Math.round(3600000 / Math.max(1, +m.props.rate || 60));
  const json = fields.length ? `  JsonDocument doc;\n${fields.map(([k, e]) => `  doc["${k}"] = ${e};`).join('\n')}\n  char payload[256];\n  serializeJson(doc, payload, sizeof payload);` : '  const char* payload = "{}";';
  return {
    code: [head.join('\n'), '', includes.join('\n'), '', defs.join('\n'), `const unsigned long PERIOD_MS = ${period}UL; // ${+m.props.rate || 60} messages par heure`, '', decl.join('\n'), '', helpers.join('\n\n'), transport,
      `void setup() {\n  Serial.begin(115200);\n${setup.map(x => '  ' + x).join('\n')}\n}\n`, `void loop() {\n${read.join('\n')}\n${json}\n${send}\n${after}\n}\n`].join('\n').replace(/\n{3,}/g, '\n\n'),
    notes,
  };
}

// Diagramme Mermaid : à coller dans un README GitHub ou n'importe quel éditeur compatible.
export function mermaid(a: Arch): string {
  const q = (s: string) => s.replace(/"/g, "'");
  const shape: Record<string, [string, string]> = { sensor: ['([', '])'], actuator: ['([', '])'], mcu: ['[[', ']]'], cloud: ['[(', ')]'], analytics: ['{{', '}}'], gateway: ['[', ']'], circuit: ['[', ']'] };
  const lines = ['flowchart LR', ...a.nodes.map(n => `  ${n.id}${shape[n.kind][0]}"${q(n.name)}<br/>${q(n.type)}"${shape[n.kind][1]}`), ...a.links.map((l: ALink) => `  ${l.from} ${l.proto === 'power' ? '-.->' : '-->'}|${l.proto}${l.pin ? ' ' + l.pin : ''}| ${l.to}`)];
  return lines.join('\n') + '\n';
}
// Contrat des messages : sujets et schéma JSON par carte.
export function contract(a: Arch) {
  return a.nodes.filter(n => n.kind === 'mcu').map(m => {
    const props = Object.fromEntries(wired(a, m).filter(x => x.o.kind === 'sensor').flatMap(x => (SNIP[x.o.type]?.read ?? []).map(([k]) => [ident(x.o.name) + '_' + k, { type: 'number', description: `${x.o.name} (${def(x.o).unit ?? ''})` }])));
    return { mcu: m.name, telemetry: topic(a, m), command: topic(a, m, 'cmd'), perHour: +m.props.rate || 60, schema: { type: 'object', properties: props, required: Object.keys(props) } };
  });
}
