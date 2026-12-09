// Cartes programmables. left / right : broches dessinées de haut en bas ; led : broche de la LED intégrée ;
// iMax : courant conseillé par broche (A) ; code : programme proposé à l'ajout.
export interface Board {
  name: string; prefix: string; volts: number; iMax: number; led: number; intBits: 16 | 32; left: string[]; right: string[];
  wokwi: string; constants: Record<string, number>; label: (gpio: number) => string; code: string;
  py?: string; // programme MicroPython proposé, pour les cartes qui l'acceptent
  adc: { bits: number; pins: number[] }; pwm?: number[]; // entrées analogiques ; sorties PWM si elles ne le sont pas toutes
}
const blink = (led: string) => `void setup() {
  pinMode(${led}, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(${led}, HIGH);
  Serial.println("allumé");
  delay(500);
  digitalWrite(${led}, LOW);
  Serial.println("éteint");
  delay(500);
}
`;
const blinkPy = (led: number) => `from machine import Pin
from time import sleep

led = Pin(${led}, Pin.OUT)

while True:
    led.on()
    print("allumé")
    sleep(0.5)
    led.off()
    print("éteint")
    sleep(0.5)
`;
export const BOARDS: Record<string, Board> = {
  esp32: {
    name: 'ESP32 DevKit', prefix: 'ESP', volts: 3.3, iMax: 0.02, led: 2, intBits: 32, wokwi: 'wokwi-esp32-devkit-v1',
    adc: { bits: 12, pins: [2, 4, 12, 13, 14, 15, 25, 26, 27, 32, 33, 34, 35, 36, 39] },
    left: ['3V3', 'GND', 'D13', 'D12', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32'],
    right: ['VIN', 'GND2', 'D23', 'D22', 'D21', 'D19', 'D18', 'D5', 'D4', 'D2', 'D15'],
    constants: { LED_BUILTIN: 2 }, label: n => `D${n}`, code: blink('LED_BUILTIN'), py: blinkPy(2),
  },
  uno: {
    name: 'Arduino Uno', prefix: 'UNO', volts: 5, iMax: 0.02, led: 13, intBits: 16, wokwi: 'wokwi-arduino-uno',
    adc: { bits: 10, pins: [14, 15, 16, 17, 18, 19] }, pwm: [3, 5, 6, 9, 10, 11],
    left: ['5V', '3V3', 'GND', 'GND2', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
    right: ['D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2'],
    constants: { LED_BUILTIN: 13, A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19 }, label: n => n >= 14 ? `A${n - 14}` : `D${n}`, code: blink('LED_BUILTIN'),
  },
  pico: {
    name: 'Raspberry Pi Pico', prefix: 'PICO', volts: 3.3, iMax: 0.012, led: 25, intBits: 32, wokwi: 'wokwi-pi-pico',
    adc: { bits: 10, pins: [26, 27, 28] },
    left: ['GP0', 'GP1', 'GP2', 'GP3', 'GP4', 'GP5', 'GP6', 'GP7', 'GP8', 'GP9', 'GP26', 'GP27', 'GP28'],
    right: ['VBUS', 'GND', '3V3', 'GP22', 'GP21', 'GP20', 'GP19', 'GP18', 'GP17', 'GP16', 'GND2'],
    constants: { LED_BUILTIN: 25 }, label: n => `GP${n}`, code: blink('LED_BUILTIN'), py: blinkPy(25),
  },
};
// Alimentations fournies par la carte (V).
export const SUPPLY: Record<string, number> = { '3V3': 3.3, '5V': 5, VIN: 5, VBUS: 5 };
export const isGnd = (pin: string) => pin.startsWith('GND');
// Position des broches (mils) : deux colonnes au pas de 100.
export const boardPins = (b: Board): Record<string, [number, number]> => Object.fromEntries(
  [[b.left, -300], [b.right, 300]].flatMap(([list, x]) => (list as string[]).map((pin, i) => [pin, [x as number, (i - 5) * 100]])));
// État d'une broche pilotée par le programme. mode : 0 entrée, 1 sortie, 2 entrée avec tirage.
// value : part du temps à l'état haut (0 à 1, PWM) ; hz : fréquence du signal (0 : continu) ; deg : consigne de servo (-1 : aucune).
export interface PinState { mode: number; value: number; hz?: number; deg?: number }
export type Io = ReadonlyMap<number, ReadonlyMap<string, PinState>>; // pièce → broche → état
