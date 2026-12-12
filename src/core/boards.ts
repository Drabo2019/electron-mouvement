// Cartes programmables. left / right : broches dessinées de haut en bas ; led : broche de la LED intégrée ;
// iMax : courant conseillé par broche (A) ; code : programme proposé à l'ajout.
export interface Board {
  name: string; prefix: string; volts: number; iMax: number; led: number; intBits: 16 | 32; left: string[]; right: string[];
  wokwi?: string; constants: Record<string, number>; label: (gpio: number) => string; code: string;
  py?: string; // programme MicroPython proposé, pour les cartes qui l'acceptent
  ledLow?: boolean; // LED intégrée allumée à l'état bas
  noSim?: boolean; // éditeur et export seulement : le programme n'est pas exécuté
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
// STM32 : PA0 à PA15 = 0 à 15, PB0 à PB15 = 16 à 31, PC13 à PC15 = 45 à 47.
const stmName = (n: number) => n < 16 ? `PA${n}` : n < 32 ? `PB${n - 16}` : `PC${n - 32}`;
const STM_PINS = Object.fromEntries([...Array(32).keys(), 45, 46, 47].map(n => [stmName(n), n]));
// Sur la Blue Pill, la LED intégrée (PC13) s'allume quand la broche est à LOW.
const BLINK_STM32 = `// La LED de la carte (PC13) s'allume à LOW.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(LED_BUILTIN, LOW);
  Serial.println("allumé");
  delay(500);
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("éteint");
  delay(500);
}
`;
// PIC : C pour le compilateur XC8 (MPLAB X). Non simulé.
const BLINK_PIC = `// PIC16F877A, compilateur XC8 (MPLAB X) : LED avec sa résistance sur RB0.
// Câblage : quartz 8 MHz + 2 x 22 pF, 100 nF sur chaque paire VDD/VSS, 10 k entre MCLR et 5 V.
#include <xc.h>

#pragma config FOSC = HS, WDTE = OFF, PWRTE = ON, BOREN = ON, LVP = OFF
#define _XTAL_FREQ 8000000

void main(void) {
  TRISBbits.TRISB0 = 0;  // RB0 en sortie
  while (1) {
    PORTBbits.RB0 = 1;
    __delay_ms(500);
    PORTBbits.RB0 = 0;
    __delay_ms(500);
  }
}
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
  stm32: {
    name: 'STM32 Blue Pill', prefix: 'STM', volts: 3.3, iMax: 0.008, led: 45, ledLow: true, intBits: 32, wokwi: 'board-stm32-bluepill',
    adc: { bits: 10, pins: [0, 1, 2, 3, 4, 5, 6, 7, 16, 17] }, pwm: [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 16, 17, 22, 23, 24, 25],
    left: ['3V3', 'GND', 'PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7', 'PB0', 'PB1'],
    right: ['5V', 'GND2', 'PC13', 'PB12', 'PB13', 'PA8', 'PA9', 'PA10', 'PB6', 'PB7', 'PB8', 'PB9'],
    constants: { ...STM_PINS, LED_BUILTIN: 45 }, label: stmName, code: BLINK_STM32,
  },
  pic: {
    name: 'PIC16F877A', prefix: 'PIC', volts: 5, iMax: 0.02, led: -1, intBits: 16, noSim: true,
    adc: { bits: 10, pins: [] },
    left: ['5V', 'GND', 'MCLR', 'RA0', 'RA1', 'RA2', 'RA3', 'RA4', 'RA5', 'RE0', 'RE1'],
    right: ['RB0', 'RB1', 'RB2', 'RB3', 'RB4', 'RB5', 'RB6', 'RB7', 'RC2', 'RC6', 'RC7', 'GND2'],
    constants: {}, label: n => `RB${n}`, code: BLINK_PIC,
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
