// Quiz « trouve la pièce » : vue de dessus simplifiée de chaque carte (pas à l'échelle, dessin original), zones cliquables, score.
// Règle de score : seule une réponse juste du premier coup et sans indice rapporte un point.
import type { BoardId } from './boardinfo';

export interface QPart { id: string; x: number; y: number; w: number; h: number; n: [string, string]; d: [string, string] } // n : nom fr/en (« le … »), d : rôle fr/en
export interface QBoard { w: number; h: number; parts: QPart[] }
const q = (id: string, r: [number, number, number, number], n: [string, string], d: [string, string]): QPart => ({ id, x: r[0], y: r[1], w: r[2], h: r[3], n, d });

const MCU: [string, string] = ["Le cerveau de la carte : il garde votre programme et le fait tourner.", "The board's brain: it holds your program and runs it."];
const USBS: [string, string] = ["Alimente la carte et la relie à l'ordinateur pour le téléversement.", "Powers the board and links it to the computer for uploads."];
const BRIDGE: [string, string] = ["Traduit l'USB en liaison série : téléversement et moniteur série passent par lui.", "Turns USB into serial: uploads and the Serial Monitor go through it."];
const RESET: [string, string] = ["Relance le programme depuis le début, sans l'effacer.", "Restarts the program from the beginning without erasing it."];
const REG33: [string, string] = ["Transforme la tension d'entrée en 3,3 V pour la puce.", "Turns the input voltage into 3.3 V for the chip."];
const ANT: [string, string] = ["Émet et reçoit les ondes Wi-Fi et Bluetooth : ne rien poser dessus ni sous elle.", "Sends and receives Wi-Fi and Bluetooth: keep metal and wires away from it."];
const HEAD: [string, string] = ["Les broches d'entrée-sortie où l'on branche capteurs, LED et modules.", "The I/O pins where sensors, LEDs and modules connect."];

export const QUIZ: Record<BoardId, QBoard> = {
  uno: { w: 200, h: 100, parts: [
    q('mcu', [86, 36, 48, 14], ['le microcontrôleur ATmega328P', 'the ATmega328P microcontroller'], MCU),
    q('usb', [0, 12, 22, 22], ['la prise USB-B', 'the USB-B socket'], USBS),
    q('bridge', [30, 38, 18, 14], ['le pont USB (ATmega16U2)', 'the USB bridge (ATmega16U2)'], BRIDGE),
    q('jack', [0, 64, 22, 24], ["la prise d'alimentation 7–12 V", 'the 7–12 V power jack'], ["Pour un adaptateur secteur ou un bloc de piles, pôle central positif.", "For a wall adapter or battery pack, centre pin positive."]),
    q('reg', [30, 66, 14, 12], ['le régulateur 5 V', 'the 5 V regulator'], ["Transforme les 7–12 V en 5 V stables ; il chauffe quand on tire beaucoup de courant.", "Turns 7–12 V into a steady 5 V; it warms up under heavy load."]),
    q('reset', [34, 10, 9, 9], ['le bouton RESET', 'the RESET button'], RESET),
    q('digital', [66, 3, 118, 7], ['les broches numériques 0–13', 'the digital pins 0–13'], ["Entrées ou sorties 0 V / 5 V ; PWM sur 3, 5, 6, 9, 10 et 11.", "0 V / 5 V inputs or outputs; PWM on 3, 5, 6, 9, 10 and 11."]),
    q('power', [60, 90, 50, 7], ["les broches d'alimentation", 'the power pins'], ["5V, 3,3V, GND et Vin pour alimenter capteurs et modules.", "5V, 3.3V, GND and Vin to power sensors and modules."]),
    q('analog', [114, 90, 70, 7], ['les entrées analogiques A0–A5', 'the analog inputs A0–A5'], ["Mesurent une tension de 0 à 5 V (valeur de 0 à 1023).", "Measure 0–5 V (a value from 0 to 1023)."]),
    q('icsp', [176, 38, 16, 16], ['le connecteur ICSP', 'the ICSP header'], ["Programmation directe de la puce, et bus SPI.", "Direct chip programming, and the SPI bus."]),
  ] },
  nano: { w: 200, h: 80, parts: [
    q('usb', [0, 28, 16, 22], ['la prise USB (mini ou micro)', 'the USB socket (mini or micro)'], USBS),
    q('bridge', [30, 30, 16, 16], ['la puce USB-série (souvent un CH340)', 'the USB-serial chip (often a CH340)'], BRIDGE),
    q('mcu', [88, 26, 28, 28], ['le microcontrôleur ATmega328P', 'the ATmega328P microcontroller'], MCU),
    q('reset', [24, 12, 9, 9], ['le bouton RESET', 'the RESET button'], RESET),
    q('reg', [60, 54, 12, 10], ['le régulateur 5 V', 'the 5 V regulator'], ["Fournit les 5 V depuis la broche Vin (7–12 V).", "Makes the 5 V from the Vin pin (7–12 V)."]),
    q('led', [70, 26, 6, 5], ['la LED L (broche 13)', 'the L LED (pin 13)'], ["La LED intégrée, reliée à la broche 13 : on peut la faire clignoter sans rien brancher.", "The built-in LED on pin 13: you can blink it with nothing connected."]),
    q('top', [20, 2, 168, 7], ['la rangée de broches numériques', 'the row of digital pins'], HEAD),
    q('bottom', [20, 70, 168, 7], ["la rangée d'entrées analogiques et d'alimentation", 'the row of analog and power pins'], ["Entrées analogiques A0–A7 (A4/A5 : bus I²C), 5V, GND, Vin.", "Analog inputs A0–A7 (A4/A5: I²C bus), 5V, GND, Vin."]),
    q('icsp', [186, 26, 10, 28], ['le connecteur ICSP', 'the ICSP header'], ["Programmation directe de la puce, et bus SPI.", "Direct chip programming, and the SPI bus."]),
  ] },
  mega: { w: 200, h: 105, parts: [
    q('mcu', [88, 38, 28, 28], ['le microcontrôleur ATmega2560', 'the ATmega2560 microcontroller'], MCU),
    q('usb', [0, 14, 22, 22], ['la prise USB-B', 'the USB-B socket'], USBS),
    q('bridge', [30, 40, 14, 14], ['le pont USB (ATmega16U2)', 'the USB bridge (ATmega16U2)'], BRIDGE),
    q('jack', [0, 70, 22, 24], ["la prise d'alimentation 7–12 V", 'the 7–12 V power jack'], ["Pour un adaptateur secteur ou un bloc de piles, pôle central positif.", "For a wall adapter or battery pack, centre pin positive."]),
    q('reg', [30, 72, 14, 12], ['le régulateur 5 V', 'the 5 V regulator'], ["Transforme les 7–12 V en 5 V stables.", "Turns 7–12 V into a steady 5 V."]),
    q('reset', [34, 10, 9, 9], ['le bouton RESET', 'the RESET button'], RESET),
    q('digital', [60, 3, 100, 7], ['les broches numériques 0–13', 'the digital pins 0–13'], ["Entrées ou sorties 0 V / 5 V, avec 15 sorties PWM sur l'ensemble de la carte.", "0 V / 5 V inputs or outputs, with 15 PWM outputs across the board."]),
    q('power', [40, 95, 40, 7], ["les broches d'alimentation", 'the power pins'], ["5V, 3,3V, GND et Vin.", "5V, 3.3V, GND and Vin."]),
    q('analog', [84, 95, 40, 7], ['les entrées analogiques A0–A7', 'the analog inputs A0–A7'], ["Mesurent une tension de 0 à 5 V ; huit autres (A8–A15) suivent.", "Measure 0–5 V; eight more (A8–A15) follow."]),
    q('analog2', [128, 95, 40, 7], ['les entrées analogiques A8–A15', 'the analog inputs A8–A15'], ["La seconde série d'entrées analogiques : 16 en tout.", "The second set of analog inputs: 16 in all."]),
    q('double', [176, 14, 20, 80], ['la double rangée de broches D22–D53', 'the double row of pins D22–D53'], ["Trente-deux broches numériques supplémentaires, pour les gros montages.", "Thirty-two extra digital pins for big builds."]),
  ] },
  esp32: { w: 200, h: 100, parts: [
    q('usb', [0, 38, 16, 24], ['la prise micro-USB', 'the micro-USB socket'], USBS),
    q('bridge', [36, 40, 16, 18], ['la puce USB-série', 'the USB-serial chip'], BRIDGE),
    q('reg', [60, 62, 14, 12], ['le régulateur 3,3 V', 'the 3.3 V regulator'], REG33),
    q('en', [22, 76, 10, 10], ['le bouton EN (reset)', 'the EN (reset) button'], RESET),
    q('boot', [22, 14, 10, 10], ['le bouton BOOT', 'the BOOT button'], ["Maintenu pendant un reset, il met la puce en mode programmation.", "Held during a reset, it puts the chip in programming mode."]),
    q('module', [112, 24, 50, 52], ['le module ESP32 (puce et mémoire flash)', 'the ESP32 module (chip and flash memory)'], MCU),
    q('antenna', [164, 24, 26, 52], ["l'antenne Wi-Fi / Bluetooth", 'the Wi-Fi / Bluetooth antenna'], ANT),
    q('top', [20, 3, 150, 7], ['la rangée de broches du haut', 'the top row of pins'], HEAD),
    q('bottom', [20, 90, 150, 7], ['la rangée de broches du bas', 'the bottom row of pins'], HEAD),
    q('led', [96, 66, 6, 5], ['la LED bleue (GPIO2)', 'the blue LED (GPIO2)'], ["La LED intégrée, reliée à GPIO2.", "The built-in LED on GPIO2."]),
  ] },
  nodemcu: { w: 200, h: 107, parts: [
    q('usb', [0, 40, 16, 24], ['la prise micro-USB', 'the micro-USB socket'], USBS),
    q('bridge', [36, 42, 16, 16], ['la puce USB-série (CP2102 ou CH340)', 'the USB-serial chip (CP2102 or CH340)'], BRIDGE),
    q('module', [112, 26, 50, 56], ['le module ESP-12E', 'the ESP-12E module'], MCU),
    q('antenna', [164, 26, 26, 56], ["l'antenne Wi-Fi", 'the Wi-Fi antenna'], ANT),
    q('flash', [22, 86, 10, 10], ['le bouton FLASH (BOOT)', 'the FLASH (BOOT) button'], ["Maintenu pendant un reset, il met la puce en mode programmation.", "Held during a reset, it puts the chip in programming mode."]),
    q('rst', [22, 12, 10, 10], ['le bouton RST (reset)', 'the RST (reset) button'], RESET),
    q('reg', [62, 72, 16, 12], ['le régulateur 3,3 V', 'the 3.3 V regulator'], REG33),
    q('top', [20, 3, 150, 7], ['la rangée de broches du haut', 'the top row of pins'], HEAD),
    q('bottom', [20, 97, 150, 7], ['la rangée de broches du bas', 'the bottom row of pins'], HEAD),
    q('led', [96, 70, 6, 5], ['la LED bleue (D4)', 'the blue LED (D4)'], ["La LED intégrée, reliée à D4 ; elle s'allume à l'état bas.", "The built-in LED on D4; it lights when the pin is low."]),
  ] },
  pico: { w: 200, h: 83, parts: [
    q('usb', [0, 30, 14, 22], ['la prise micro-USB', 'the micro-USB socket'], USBS),
    q('bootsel', [22, 34, 12, 10], ['le bouton BOOTSEL', 'the BOOTSEL button'], ["Maintenu au branchement, il fait apparaître la carte comme une clé USB où déposer le programme.", "Held while plugging in, it makes the board appear as a USB drive to drop the program on."]),
    q('rp', [84, 32, 22, 22], ['la puce RP2040', 'the RP2040 chip'], MCU),
    q('flash', [112, 36, 14, 10], ['la mémoire flash (2 Mo)', 'the flash memory (2 MB)'], ["Garde le programme quand la carte est éteinte.", "Keeps the program when the board is off."]),
    q('led', [40, 22, 6, 5], ['la LED intégrée (GP25)', 'the built-in LED (GP25)'], ["La LED de la carte, reliée à GP25.", "The on-board LED, wired to GP25."]),
    q('swd', [88, 60, 24, 9], ['le connecteur de débogage SWD', 'the SWD debug header'], ["Trois broches pour déboguer et programmer avec une sonde.", "Three pins for debugging and programming with a probe."]),
    q('top', [8, 3, 184, 7], ['la rangée de broches du haut', 'the top row of pins'], HEAD),
    q('bottom', [8, 73, 184, 7], ['la rangée de broches du bas', 'the bottom row of pins'], HEAD),
  ] },
  stm32: { w: 200, h: 87, parts: [
    q('usb', [0, 32, 14, 22], ['la prise micro-USB', 'the micro-USB socket'], USBS),
    q('mcu', [88, 30, 26, 26], ['le microcontrôleur STM32F103', 'the STM32F103 microcontroller'], MCU),
    q('xtal', [60, 38, 10, 7], ['le quartz 8 MHz', 'the 8 MHz crystal'], ["Donne le rythme de la puce ; à garder au plus près d'elle sur un circuit imprimé.", "Sets the chip's pace; keep it right next to the chip on a PCB."]),
    q('reg', [36, 62, 12, 10], ['le régulateur 3,3 V', 'the 3.3 V regulator'], REG33),
    q('reset', [28, 12, 10, 9], ['le bouton RESET', 'the RESET button'], RESET),
    q('boot', [150, 12, 22, 10], ['les cavaliers BOOT0 / BOOT1', 'the BOOT0 / BOOT1 jumpers'], ["Choisissent comment la puce démarre : programme, chargeur système ou mémoire vive.", "Choose how the chip boots: program, system loader or RAM."]),
    q('led', [132, 62, 6, 5], ['la LED (PC13)', 'the LED (PC13)'], ["La LED intégrée, reliée à PC13 : elle s'allume à l'état bas.", "The built-in LED on PC13: it lights when the pin is low."]),
    q('swd', [160, 60, 26, 9], ['le connecteur SWD', 'the SWD header'], ["Quatre broches pour programmer et déboguer avec une sonde ST-Link.", "Four pins to program and debug with an ST-Link probe."]),
    q('top', [16, 3, 170, 7], ['la rangée de broches du haut', 'the top row of pins'], HEAD),
    q('bottom', [16, 77, 170, 7], ['la rangée de broches du bas', 'the bottom row of pins'], HEAD),
  ] },
  pi4: { w: 200, h: 132, parts: [
    q('gpio', [24, 4, 152, 10], ['le connecteur GPIO de 40 broches', 'the 40-pin GPIO header'], ["Les broches d'entrée-sortie en 3,3 V, avec aussi du 5 V et des masses.", "3.3 V I/O pins, plus 5 V and grounds."]),
    q('soc', [78, 48, 30, 30], ['le processeur BCM2711', 'the BCM2711 processor'], ["Quatre cœurs sous un capot métallique : c'est lui qui fait tourner Linux.", "Four cores under a metal lid: it runs Linux."]),
    q('ram', [114, 50, 22, 18], ['la mémoire RAM', 'the RAM chip'], ["La mémoire de travail (1 à 8 Go selon le modèle).", "The working memory (1 to 8 GB depending on the model)."]),
    q('wifi', [44, 50, 26, 16], ['le module Wi-Fi / Bluetooth', 'the Wi-Fi / Bluetooth module'], ["Sous son blindage métallique : le sans-fil intégré.", "Under its metal shield: the built-in wireless."]),
    q('eth', [166, 20, 32, 30], ['le port Ethernet', 'the Ethernet port'], ["Réseau filaire gigabit.", "Gigabit wired network."]),
    q('usb', [166, 54, 32, 58], ['les ports USB (4)', 'the USB ports (4)'], ["Deux en USB 3 (bleus) et deux en USB 2 : clavier, souris, disques.", "Two USB 3 (blue) and two USB 2: keyboard, mouse, drives."]),
    q('power', [12, 112, 22, 16], ["le port USB-C d'alimentation", 'the USB-C power port'], ["Demande une alimentation de 5 V et 3 A.", "Needs a 5 V, 3 A supply."]),
    q('hdmi', [44, 112, 34, 16], ['les deux ports micro-HDMI', 'the two micro-HDMI ports'], ["Sorties vidéo : jusqu'à deux écrans.", "Video outputs: up to two screens."]),
    q('audio', [92, 112, 12, 16], ['la prise audio / vidéo (jack)', 'the audio / video jack'], ["Sortie audio stéréo et vidéo composite.", "Stereo audio and composite video output."]),
    q('sd', [0, 50, 16, 26], ['le lecteur de carte microSD', 'the microSD card slot'], ["Sous la carte : c'est le « disque dur » qui contient le système.", "Under the board: the \"hard drive\" holding the system."]),
  ] },
  pic: { w: 200, h: 100, parts: [
    q('notch', [0, 42, 8, 16], ["l'encoche du boîtier", 'the package notch'], ["Le repère : la broche 1 est du côté de l'encoche, en bas à gauche quand on la regarde de dessus.", "The marker: pin 1 is next to the notch, bottom left when seen from above."]),
    q('mclr', [10, 80, 9, 16], ['la broche 1 (MCLR, remise à zéro)', 'pin 1 (MCLR, reset)'], ["À relier à 5 V par 10 kΩ, sinon la puce redémarre au hasard.", "Tie to 5 V through 10 kΩ, or the chip resets at random."]),
    q('porta', [20, 80, 52, 16], ['les broches du port A (RA0–RA5)', 'the port A pins (RA0–RA5)'], ["Surtout des entrées analogiques.", "Mostly analog inputs."]),
    q('vdd', [100, 80, 9, 16], ["la broche d'alimentation VDD (broche 11)", 'the VDD supply pin (pin 11)'], ["Le + de l'alimentation, avec un condensateur de 100 nF au plus près.", "The + supply, with a 100 nF capacitor as close as possible."]),
    q('vss', [109, 80, 9, 16], ['la broche de masse VSS (broche 12)', 'the VSS ground pin (pin 12)'], ["Le 0 V de l'alimentation.", "The 0 V of the supply."]),
    q('osc', [118, 80, 18, 16], ['les broches du quartz (OSC1 et OSC2)', 'the crystal pins (OSC1 and OSC2)'], ["On y branche le quartz et ses deux condensateurs de 22 pF.", "The crystal and its two 22 pF capacitors go here."]),
    q('portb', [10, 4, 72, 16], ['les broches du port B (RB0–RB7)', 'the port B pins (RB0–RB7)'], ["Huit entrées-sorties numériques, avec interruption sur RB0.", "Eight digital I/O pins, with an interrupt on RB0."]),
  ] },
};

// --- déroulement ---
export interface Run { ids: string[]; i: number; score: number; miss: number; hinted: boolean; revealed: boolean; done: boolean }
export function pickIds(parts: QPart[], n = 6, rnd: () => number = Math.random): string[] {
  const a = parts.map(p => p.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, Math.min(n, a.length));
}
export const start = (ids: string[]): Run => ({ ids, i: 0, score: 0, miss: 0, hinted: false, revealed: false, done: false });
export function click(r: Run, id: string): { run: Run; ok: boolean } {
  if (r.done || r.revealed) return { run: r, ok: false };
  if (id === r.ids[r.i]) return { run: { ...r, revealed: true, score: r.score + (r.miss === 0 && !r.hinted ? 1 : 0) }, ok: true };
  return { run: { ...r, miss: r.miss + 1 }, ok: false };
}
export const hint = (r: Run): Run => r.done || r.revealed ? r : { ...r, hinted: true };
export const skip = (r: Run): Run => r.done || r.revealed ? r : { ...r, revealed: true };
export const next = (r: Run): Run => !r.revealed ? r : r.i + 1 >= r.ids.length ? { ...r, done: true } : { ...r, i: r.i + 1, miss: 0, hinted: false, revealed: false };
// Indice : où chercher, d'après le centre de la zone.
// pos : 7 libellés [haut, milieu, bas, gauche, centre, droite, centre de la carte] (clé bq_pos du dictionnaire), ou 'fr' / 'en'.
const POS: Record<'fr' | 'en', string[]> = {
  fr: ['en haut', 'au milieu', 'en bas', 'à gauche', 'au centre', 'à droite', 'au centre de la carte'],
  en: ['at the top', 'in the middle', 'at the bottom', 'on the left', 'in the centre', 'on the right', 'in the centre of the board'],
};
export function where(p: QPart, b: QBoard, pos: 'fr' | 'en' | string[]): string {
  const cx = (p.x + p.w / 2) / b.w, cy = (p.y + p.h / 2) / b.h, w = typeof pos === 'string' ? POS[pos] : pos;
  const v = cy < 1 / 3 ? 0 : cy > 2 / 3 ? 2 : 1, h = cx < 1 / 3 ? 0 : cx > 2 / 3 ? 2 : 1;
  return v === 1 && h === 1 ? w[6] : `${w[v]}, ${w[3 + h]}`;
}
