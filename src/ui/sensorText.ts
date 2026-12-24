// Textes des réglages de capteurs, dans les sept langues (même ordre que core/sensors.ts : fr, en, de, es, pt, ar, sw).
import { LANGS, type Input } from '../core/sensors';

type Row = [string, string, string, string, string, string, string];
const T: Record<Input['key'] | 'demo' | 'demoHint' | 'env' | 'cat_sensor' | 'cat_display', Row> = {
  temp: ['Température', 'Temperature', 'Temperatur', 'Temperatura', 'Temperatura', 'الحرارة', 'Joto'],
  hum: ['Humidité de l\'air', 'Air humidity', 'Luftfeuchte', 'Humedad del aire', 'Humidade do ar', 'رطوبة الهواء', 'Unyevu wa hewa'],
  pres: ['Pression', 'Pressure', 'Luftdruck', 'Presión', 'Pressão', 'الضغط', 'Shinikizo'],
  dist: ['Distance de l\'obstacle', 'Obstacle distance', 'Abstand zum Hindernis', 'Distancia al obstáculo', 'Distância ao obstáculo', 'مسافة العائق', 'Umbali wa kizuizi'],
  motion: ['Mouvement devant le capteur', 'Motion in front', 'Bewegung davor', 'Movimiento delante', 'Movimento à frente', 'حركة أمام المستشعر', 'Mwendo mbele'],
  lux: ['Lumière', 'Light', 'Licht', 'Luz', 'Luz', 'الإضاءة', 'Mwanga'],
  soil: ['Humidité du sol', 'Soil moisture', 'Bodenfeuchte', 'Humedad del suelo', 'Humidade do solo', 'رطوبة التربة', 'Unyevu wa udongo'],
  gas: ['Gaz ou fumée', 'Gas or smoke', 'Gas oder Rauch', 'Gas o humo', 'Gás ou fumo', 'غاز أو دخان', 'Gesi au moshi'],
  obst: ['Obstacle présent', 'Obstacle present', 'Hindernis vorhanden', 'Obstáculo presente', 'Obstáculo presente', 'يوجد عائق', 'Kizuizi kipo'],
  finger: ['Doigt posé', 'Finger on sensor', 'Finger aufgelegt', 'Dedo apoyado', 'Dedo pousado', 'الإصبع على المستشعر', 'Kidole kimewekwa'],
  bpm: ['Pouls', 'Heart rate', 'Puls', 'Pulso', 'Pulsação', 'النبض', 'Mapigo ya moyo'],
  spo2: ['Oxygène du sang (SpO2)', 'Blood oxygen (SpO2)', 'Sauerstoffsättigung (SpO2)', 'Oxígeno en sangre (SpO2)', 'Oxigénio no sangue (SpO2)', 'أكسجين الدم (SpO2)', 'Oksijeni ya damu (SpO2)'],
  tilt: ['Inclinaison', 'Tilt', 'Neigung', 'Inclinación', 'Inclinação', 'الميل', 'Mwinamo'],
  turn: ['Vitesse de rotation', 'Rotation speed', 'Drehrate', 'Velocidad de giro', 'Velocidade de rotação', 'سرعة الدوران', 'Kasi ya mzunguko'],
  demo: ['⚡ Brancher à la carte + code d\'exemple', '⚡ Wire to the board + example code', '⚡ An das Board anschließen + Beispielcode', '⚡ Conectar a la placa + código de ejemplo', '⚡ Ligar à placa + código de exemplo', '⚡ وصّله باللوحة مع برنامج مثال', '⚡ Unganisha kwenye bodi + msimbo wa mfano'],
  demoHint: ['Ajoutez d\'abord une carte (Uno, ESP32, Pico ou STM32).', 'Add a board first (Uno, ESP32, Pico or STM32).', 'Zuerst ein Board hinzufügen (Uno, ESP32, Pico oder STM32).', 'Añada primero una placa (Uno, ESP32, Pico o STM32).', 'Adicione primeiro uma placa (Uno, ESP32, Pico ou STM32).', 'أضف لوحة أولاً (Uno أو ESP32 أو Pico أو STM32).', 'Kwanza ongeza bodi (Uno, ESP32, Pico au STM32).'],
  env: ['Ce que mesure le capteur', 'What the sensor sees', 'Was der Sensor misst', 'Lo que mide el sensor', 'O que o sensor mede', 'ما يقيسه المستشعر', 'Kinachopimwa na kihisi'],
  cat_sensor: ['Capteurs', 'Sensors', 'Sensoren', 'Sensores', 'Sensores', 'المستشعرات', 'Vihisi'],
  cat_display: ['Afficheurs', 'Displays', 'Displays', 'Pantallas', 'Ecrãs', 'الشاشات', 'Skrini'],
};
export const st = (lang: string, k: keyof typeof T) => T[k][Math.max(0, LANGS.indexOf(lang))];
