// Projets guidés : chacun est un circuit en texte (core/netlist.ts) + une explication pas à pas.
// Textes en français et en anglais ; les autres langues retombent sur l'anglais (sauf les 4 projets AOP, traduits dans projectsAop.ts).
import type { Lang } from '../i18n';
import { AOP_TEXT } from './projectsAop';
import { TR_PROJECTS } from './projectsTr';
import type { AopId } from '../ui/aopNames';

export type Cat = 'basics' | 'arduino' | 'micro' | 'analog' | 'pcb';
export type Level = 1 | 2 | 3;
export interface ProjectText { title: string; goal: string; concepts: string[]; parts: string[]; steps: [string, string][]; observe: string; pitfalls: string; next: string }
export interface Project {
  id: string; cat: Cat; level: Level; min: number;
  src: { net: string } | { fn: '555' | 'relay' | 'esp32' | AopId };
  view?: 'schematic' | 'breadboard' | 'pcb' | 'enclosure'; // vue ouverte au chargement
  t: { fr: ProjectText; en: ProjectText } & Partial<Record<Lang, ProjectText>>;
}
export const pick = <T,>(m: { en: T } & Partial<Record<Lang, T>>, lang: Lang): T => m[lang] ?? m.en;

const GND_UNO = 'UNO1.GND GNDB'; // masse de la carte : symbole voisin, relié au même réseau que les autres masses
const GNDB = 'GNDB ground @-600,200';

const BLINK_UNO = `const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);
}`;
const PULLUP_UNO = `void setup() {
  pinMode(2, INPUT_PULLUP);   // bouton vers la masse : repos = HIGH, appuyé = LOW
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, !digitalRead(2));   // appuyé -> LED allumée
  delay(10);
}`;
const MELODY_UNO = `int notes[] = {262, 294, 330, 349, 392};   // do ré mi fa sol

void setup() {
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    for (int i = 0; i < 5; i++) {
      tone(8, notes[i], 200);
      delay(250);
    }
  }
}`;
const DIM_UNO = `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int v = analogRead(A0);              // 0 à 1023
  analogWrite(9, map(v, 0, 1023, 0, 255));   // 0 à 255 : rapport cyclique PWM
  delay(10);
}`;
const SERVO_UNO = `#include <Servo.h>
Servo bras;

void setup() {
  bras.attach(9);
}

void loop() {
  int v = analogRead(A0);
  bras.write(map(v, 0, 1023, 0, 180));   // angle 0 à 180 degrés
  delay(15);
}`;
const FADE_PICO = `from machine import Pin, PWM
from time import sleep

led = PWM(Pin(16))
led.freq(1000)

while True:
    for duty in range(0, 65536, 2048):
        led.duty_u16(min(duty, 65535))
        sleep(0.03)
    for duty in range(65535, -1, -2048):
        led.duty_u16(max(duty, 0))
        sleep(0.03)`;

const POT_LEFT = `P1 potentiometer 10k pos=50 @-1100,400,90
UNO1.5V P1.1 via -1100,0
P1.2 UNO1.A0
P1.3 GND2`;

export const PROJECTS: Project[] = [
  {
    id: 'led-ohm', cat: 'basics', level: 1, min: 10,
    src: { net: `title: LED et loi d'Ohm
V1 battery 9V @0,400
R1 resistor 470 @400,200
LED1 led Red @1000,200
GND1 ground @1200,700
V1.+ R1.1
R1.2 LED1.A
LED1.K GND1
V1.- GND1
` },
    t: {
      fr: { title: 'Première LED et loi d\'Ohm', goal: 'Allumer une LED sans la détruire, et comprendre pourquoi une résistance est obligatoire.',
        concepts: ['Tension, courant, résistance', 'Loi d\'Ohm : U = R × I', 'Sens d\'une LED (anode A, cathode K)'],
        parts: ['1 pile 9 V', '1 résistance 470 Ω', '1 LED rouge', '1 masse (référence 0 V)'],
        steps: [
          ['Charger le circuit', 'Cliquez « Ouvrir dans l\'éditeur ». Le schéma apparaît : pile, résistance, LED, masse. Chaque trait est un fil.'],
          ['Calculer le courant à la main', 'La LED « consomme » environ 2 V. Reste 9 − 2 = 7 V aux bornes de la résistance. I = U / R = 7 / 470 ≈ 15 mA : c\'est le bon ordre de grandeur (une LED supporte 20 à 30 mA).'],
          ['Lancer la simulation', 'Dans l\'éditeur, lancez la simulation. La LED s\'allume et le courant affiché doit être proche de 15 mA.'],
          ['Expérimenter', 'Changez R1 : 100 Ω donnera ~70 mA (trop fort : le simulateur vous avertit), 4,7 kΩ donnera ~1,5 mA (LED faible). Vérifiez avec U = R × I.'],
          ['Voir le montage réel', 'Passez à la vue Plaque : le même circuit est reporté sur une plaque d\'essai, sans soudure.']],
        observe: 'La LED est allumée, ~15 mA dans la résistance. Doubler R divise le courant par deux.',
        pitfalls: 'Une LED branchée directement sur une pile, sans résistance, s\'abîme en quelques secondes. Une LED branchée à l\'envers ne s\'allume pas (elle ne se détruit pas à 9 V, mais ne forcez pas).',
        next: 'Projet suivant : un bouton poussoir pour commander la LED.' },
      en: { title: 'First LED and Ohm\'s law', goal: 'Light an LED without destroying it, and understand why the resistor is mandatory.',
        concepts: ['Voltage, current, resistance', 'Ohm\'s law: V = R × I', 'LED orientation (anode A, cathode K)'],
        parts: ['1 × 9 V battery', '1 × 470 Ω resistor', '1 × red LED', '1 × ground (0 V reference)'],
        steps: [
          ['Load the circuit', 'Click “Open in the editor”. The schematic appears: battery, resistor, LED, ground. Every line is a wire.'],
          ['Compute the current by hand', 'The LED “uses” about 2 V. That leaves 9 − 2 = 7 V across the resistor. I = V / R = 7 / 470 ≈ 15 mA: the right order of magnitude (an LED tolerates 20 to 30 mA).'],
          ['Run the simulation', 'In the editor, start the simulation. The LED lights up and the displayed current should be close to 15 mA.'],
          ['Experiment', 'Change R1: 100 Ω gives ~70 mA (too much: the simulator warns you), 4.7 kΩ gives ~1.5 mA (dim LED). Check with V = R × I.'],
          ['See the real build', 'Switch to the Breadboard view: the same circuit laid out on a solderless board.']],
        observe: 'The LED is lit, ~15 mA through the resistor. Doubling R halves the current.',
        pitfalls: 'An LED wired straight to a battery without a resistor is damaged within seconds. A reversed LED stays dark (it will not die at 9 V, but do not push it).',
        next: 'Next project: a push button to switch the LED.' },
    },
  },
  {
    id: 'button-led', cat: 'basics', level: 1, min: 10,
    src: { net: `title: Bouton et LED
V1 battery 9V @0,400
R1 resistor 470 @400,200
SW1 button @900,200
LED1 led Red @1400,200
GND1 ground @1600,700
V1.+ R1.1
R1.2 SW1.1
SW1.2 LED1.A
LED1.K GND1
V1.- GND1
` },
    t: {
      fr: { title: 'Bouton poussoir : circuit ouvert, circuit fermé', goal: 'Comprendre qu\'un interrupteur ouvre ou ferme le chemin du courant.',
        concepts: ['Circuit en série', 'Contact ouvert / fermé', 'Boucle fermée obligatoire'],
        parts: ['1 pile 9 V', '1 résistance 470 Ω', '1 bouton poussoir', '1 LED', '1 masse'],
        steps: [
          ['Charger et lire le schéma', 'Le courant sort du + de la pile, traverse la résistance, le bouton, la LED, et revient par la masse. Tout est en série : un seul chemin.'],
          ['Prédire', 'Au repos le bouton est ouvert. Que fait la LED ? (Réponse : éteinte, le courant ne peut pas passer.)'],
          ['Tester en simulation', 'Lancez la simulation et maintenez le bouton enfoncé avec la souris ou le doigt : la LED s\'allume, relâchez : elle s\'éteint.'],
          ['Modifier', 'Déplacez le bouton avant la résistance : le comportement est identique. En série, l\'ordre n\'a pas d\'importance pour le courant.']],
        observe: 'LED allumée uniquement quand le bouton est enfoncé.',
        pitfalls: 'Si rien ne s\'allume : vérifiez qu\'aucune broche n\'est « en l\'air » et que la boucle est fermée jusqu\'à la masse.',
        next: 'Remplacez la pile par une carte Arduino qui lit ce bouton : projet « Bouton avec Arduino ».' },
      en: { title: 'Push button: open circuit, closed circuit', goal: 'Understand that a switch opens or closes the path of the current.',
        concepts: ['Series circuit', 'Open / closed contact', 'A closed loop is required'],
        parts: ['1 × 9 V battery', '1 × 470 Ω resistor', '1 × push button', '1 × LED', '1 × ground'],
        steps: [
          ['Load and read the schematic', 'Current leaves the + of the battery, goes through the resistor, the button, the LED, and returns through ground. Everything is in series: a single path.'],
          ['Predict', 'At rest the button is open. What does the LED do? (Answer: off, current cannot flow.)'],
          ['Test in simulation', 'Start the simulation and hold the button pressed with the mouse or your finger: the LED lights; release it: it goes off.'],
          ['Modify', 'Move the button in front of the resistor: same behaviour. In series, the order does not matter for the current.']],
        observe: 'The LED is lit only while the button is pressed.',
        pitfalls: 'If nothing lights: check that no pin is left floating and that the loop is closed back to ground.',
        next: 'Replace the battery with a board that reads this button: the “Button with Arduino” project.' },
    },
  },
  {
    id: 'pot-divider', cat: 'basics', level: 1, min: 15,
    src: { net: `title: Diviseur de tension
V1 battery 9V @0,400
P1 potentiometer 1k pos=50 @500,400,90
R1 resistor 470 @1000,400
LED1 led Red @1500,400
GND1 ground @1700,900
V1.+ P1.1
P1.2 R1.1
R1.2 LED1.A
LED1.K GND1
P1.3 GND1
V1.- GND1
` },
    t: {
      fr: { title: 'Diviseur de tension avec un potentiomètre', goal: 'Régler une tension (et donc la luminosité d\'une LED) avec un potentiomètre.',
        concepts: ['Diviseur de tension', 'Curseur d\'un potentiomètre', 'Tension de seuil d\'une LED'],
        parts: ['1 pile 9 V', '1 potentiomètre 1 kΩ', '1 résistance 470 Ω', '1 LED', '1 masse'],
        steps: [
          ['Charger le circuit', 'Le potentiomètre est branché entre le + (broche 1) et la masse (broche 3). Son curseur (broche 2) donne une tension entre 0 et 9 V.'],
          ['Comprendre', 'Un potentiomètre est deux résistances en série dont on règle le rapport : V_curseur = 9 V × (R bas / R totale). Au milieu : 4,5 V.'],
          ['Simuler et tourner', 'Lancez la simulation et déplacez le curseur du potentiomètre : en bas la LED est éteinte (tension sous ~2 V), en haut elle brille.'],
          ['Pourquoi ces valeurs ?', 'La résistance de 470 Ω limite le courant en haut de course : (9 − 2) / 470 ≈ 15 mA. Le potentiomètre est volontairement petit (1 kΩ) : s\'il était grand (10 kΩ), la LED « chargerait » le diviseur et fausserait la tension.']],
        observe: 'La luminosité suit la position du curseur ; sous le seuil de la LED (~2 V) elle reste éteinte.',
        pitfalls: 'Ne branchez jamais le curseur directement sur une LED sans résistance : en bout de course le courant serait trop fort.',
        next: 'Le même principe, lu par un microcontrôleur : projets « Gradateur PWM » et « Servo piloté ».' },
      en: { title: 'Voltage divider with a potentiometer', goal: 'Adjust a voltage (and so an LED\'s brightness) with a potentiometer.',
        concepts: ['Voltage divider', 'Potentiometer wiper', 'LED forward voltage'],
        parts: ['1 × 9 V battery', '1 × 1 kΩ potentiometer', '1 × 470 Ω resistor', '1 × LED', '1 × ground'],
        steps: [
          ['Load the circuit', 'The potentiometer sits between + (pin 1) and ground (pin 3). Its wiper (pin 2) gives a voltage between 0 and 9 V.'],
          ['Understand', 'A potentiometer is two series resistors with an adjustable ratio: V_wiper = 9 V × (R_bottom / R_total). Halfway: 4.5 V.'],
          ['Simulate and turn', 'Start the simulation and move the potentiometer wiper: at the bottom the LED is off (voltage below ~2 V), at the top it shines.'],
          ['Why these values?', 'The 470 Ω resistor limits the current at full travel: (9 − 2) / 470 ≈ 15 mA. The potentiometer is deliberately small (1 kΩ): a large one (10 kΩ) would be “loaded” by the LED and distort the voltage.']],
        observe: 'Brightness follows the wiper position; below the LED threshold (~2 V) it stays dark.',
        pitfalls: 'Never wire the wiper straight to an LED without a resistor: at the end of travel the current would be too high.',
        next: 'The same principle read by a microcontroller: the “PWM dimmer” and “Servo control” projects.' },
    },
  },
  {
    id: 'uno-blink', cat: 'arduino', level: 1, min: 15,
    src: { net: `title: Arduino Uno : LED clignotante
UNO1 uno @0,500
${GNDB}
R1 resistor 470 @900,0
LED1 led Red @1400,0
GND1 ground @1600,900
UNO1.D13 R1.1
R1.2 LED1.A
LED1.K GND1
${GND_UNO}
@code UNO1
${BLINK_UNO}
@end
` },
    t: {
      fr: { title: 'Arduino : le « Hello World » de l\'électronique', goal: 'Faire clignoter une LED avec un programme, et relier le code au câblage.',
        concepts: ['setup() et loop()', 'pinMode, digitalWrite, delay', 'Sortie numérique et résistance de protection'],
        parts: ['1 carte Arduino Uno', '1 résistance 470 Ω', '1 LED'],
        steps: [
          ['Charger le projet', 'Le montage et le programme sont chargés ensemble. Ouvrez l\'onglet Code pour lire le programme.'],
          ['Lire le câblage', 'La broche D13 de la carte envoie 5 V ou 0 V. Elle traverse R1, puis la LED, puis rejoint la masse (GND).'],
          ['Lire le programme', 'setup() s\'exécute une fois : pinMode(13, OUTPUT) fait de D13 une sortie. loop() se répète sans fin : HIGH (5 V) pendant 1 s, LOW (0 V) pendant 1 s.'],
          ['Simuler', 'Lancez la simulation : la LED clignote. Changez delay(1000) en delay(200) pour clignoter plus vite.'],
          ['Aller plus loin', 'Ajoutez une 2e LED sur D12 avec sa propre résistance, et faites-la clignoter en alternance.']],
        observe: 'La LED s\'allume 1 s, s\'éteint 1 s, en boucle.',
        pitfalls: 'Oublier pinMode(…, OUTPUT) : la broche reste en entrée et la LED reste éteinte. Pas de résistance : la broche (20 mA max) risque d\'être surchargée.',
        next: 'Lire un bouton : projet « Bouton avec Arduino ».' },
      en: { title: 'Arduino: the electronics “Hello World”', goal: 'Blink an LED from a program, and tie the code to the wiring.',
        concepts: ['setup() and loop()', 'pinMode, digitalWrite, delay', 'Digital output and protection resistor'],
        parts: ['1 × Arduino Uno board', '1 × 470 Ω resistor', '1 × LED'],
        steps: [
          ['Load the project', 'The circuit and its program load together. Open the Code tab to read the program.'],
          ['Read the wiring', 'Pin D13 outputs 5 V or 0 V. It goes through R1, then the LED, then back to ground (GND).'],
          ['Read the program', 'setup() runs once: pinMode(13, OUTPUT) makes D13 an output. loop() repeats forever: HIGH (5 V) for 1 s, LOW (0 V) for 1 s.'],
          ['Simulate', 'Start the simulation: the LED blinks. Change delay(1000) to delay(200) to blink faster.'],
          ['Go further', 'Add a second LED on D12 with its own resistor and make it blink in alternation.']],
        observe: 'The LED stays on for 1 s, off for 1 s, in a loop.',
        pitfalls: 'Forgetting pinMode(…, OUTPUT): the pin stays an input and the LED stays dark. No resistor: the pin (20 mA max) may be overloaded.',
        next: 'Read a button: the “Button with Arduino” project.' },
    },
  },
  {
    id: 'uno-button', cat: 'arduino', level: 2, min: 20,
    src: { net: `title: Arduino : bouton avec INPUT_PULLUP
UNO1 uno @0,500
${GNDB}
R1 resistor 470 @900,0
LED1 led Red @1400,0
SW1 button @900,600
GND1 ground @1600,900
UNO1.D13 R1.1
R1.2 LED1.A
LED1.K GND1
UNO1.D2 SW1.1
SW1.2 GND1 via 1600,600
${GND_UNO}
@code UNO1
${PULLUP_UNO}
@end
` },
    t: {
      fr: { title: 'Bouton avec Arduino (INPUT_PULLUP)', goal: 'Lire un bouton sans composant externe grâce à la résistance de tirage interne.',
        concepts: ['Entrée numérique', 'Résistance de tirage (pull-up)', 'Logique inversée : appuyé = LOW'],
        parts: ['1 carte Arduino Uno', '1 bouton poussoir', '1 résistance 470 Ω', '1 LED'],
        steps: [
          ['Pourquoi un tirage ?', 'Une entrée « en l\'air » capte du bruit et lit n\'importe quoi. INPUT_PULLUP relie l\'entrée au 5 V par une résistance interne (~20-50 kΩ) : au repos elle lit HIGH.'],
          ['Lire le câblage', 'Le bouton relie D2 à la masse. Appuyé : D2 est tiré à 0 V (LOW). Relâché : le tirage interne remonte D2 à 5 V (HIGH).'],
          ['Lire le programme', 'digitalRead(2) vaut HIGH au repos, LOW appuyé. Le « ! » inverse : on écrit sur D13 le contraire de ce qu\'on lit, la LED s\'allume quand on appuie.'],
          ['Simuler', 'Lancez la simulation, appuyez sur le bouton : la LED suit.'],
          ['Aller plus loin', 'Faites basculer la LED à chaque appui (mémorisez l\'état dans une variable, détectez le front descendant).']],
        observe: 'LED allumée uniquement pendant l\'appui.',
        pitfalls: 'Sans INPUT_PULLUP ni résistance externe, l\'entrée flotte : la LED clignote toute seule. Autre écueil : l\'appui est LOW, pas HIGH.',
        next: 'Faire de la musique avec ce bouton : « Sonnette musicale ».' },
      en: { title: 'Button with Arduino (INPUT_PULLUP)', goal: 'Read a button with no external part thanks to the internal pull-up resistor.',
        concepts: ['Digital input', 'Pull-up resistor', 'Inverted logic: pressed = LOW'],
        parts: ['1 × Arduino Uno board', '1 × push button', '1 × 470 Ω resistor', '1 × LED'],
        steps: [
          ['Why a pull-up?', 'A floating input picks up noise and reads random values. INPUT_PULLUP ties the input to 5 V through an internal resistor (~20-50 kΩ): at rest it reads HIGH.'],
          ['Read the wiring', 'The button connects D2 to ground. Pressed: D2 is pulled to 0 V (LOW). Released: the internal pull-up lifts D2 back to 5 V (HIGH).'],
          ['Read the program', 'digitalRead(2) is HIGH at rest, LOW when pressed. The “!” inverts: D13 gets the opposite of what is read, so the LED lights on press.'],
          ['Simulate', 'Start the simulation and press the button: the LED follows.'],
          ['Go further', 'Toggle the LED on each press (store the state in a variable, detect the falling edge).']],
        observe: 'The LED is lit only while pressed.',
        pitfalls: 'Without INPUT_PULLUP or an external resistor the input floats: the LED flickers by itself. Also: a press reads LOW, not HIGH.',
        next: 'Make music with this button: “Musical doorbell”.' },
    },
  },
  {
    id: 'uno-melody', cat: 'arduino', level: 2, min: 25,
    src: { net: `title: Arduino : sonnette musicale
UNO1 uno @0,500
${GNDB}
SW1 button @900,600
BZ1 buzzer @900,300
GND1 ground @1600,900
UNO1.D2 SW1.1
SW1.2 GND1 via 1600,600
UNO1.D8 BZ1.+
BZ1.- GND1 via 1600,300
${GND_UNO}
@code UNO1
${MELODY_UNO}
@end
` },
    t: {
      fr: { title: 'Sonnette musicale (tone, tableaux, boucle for)', goal: 'Jouer une mélodie sur un buzzer quand on appuie sur un bouton.',
        concepts: ['tone(broche, fréquence, durée)', 'Tableaux', 'Boucle for', 'Fréquence et note de musique'],
        parts: ['1 carte Arduino Uno', '1 buzzer passif', '1 bouton poussoir'],
        steps: [
          ['Principe', 'Un buzzer passif est un haut-parleur minuscule : tone() lui envoie un signal carré à la fréquence voulue (262 Hz = do). Un buzzer « actif » a son propre oscillateur et ne sait faire qu\'une note.'],
          ['Lire le programme', 'Le tableau notes[] contient 5 fréquences. La boucle for les joue une par une : 200 ms de son, puis on attend 250 ms.'],
          ['Simuler', 'Lancez la simulation, appuyez : le simulateur affiche la fréquence jouée par le buzzer.'],
          ['Personnaliser', 'Remplacez les fréquences par votre mélodie (la = 440, si = 494, do aigu = 523). Allongez le tableau et la limite du for.']],
        observe: 'Cinq notes montantes à chaque appui.',
        pitfalls: 'tone() utilise un temporisateur : il perturbe analogWrite sur les broches 3 et 11 du Uno. Un buzzer sans résistance de protection est acceptable sur Uno (il tire peu), mais ne jamais brancher un haut-parleur de 8 Ω directement.',
        next: 'Des signaux analogiques : « Gradateur PWM ».' },
      en: { title: 'Musical doorbell (tone, arrays, for loop)', goal: 'Play a tune on a buzzer when a button is pressed.',
        concepts: ['tone(pin, frequency, duration)', 'Arrays', 'for loop', 'Frequency and musical note'],
        parts: ['1 × Arduino Uno board', '1 × passive buzzer', '1 × push button'],
        steps: [
          ['Principle', 'A passive buzzer is a tiny speaker: tone() sends it a square wave at the chosen frequency (262 Hz = C). An “active” buzzer has its own oscillator and can only play one note.'],
          ['Read the program', 'The notes[] array holds 5 frequencies. The for loop plays them one by one: 200 ms of sound, then a 250 ms wait.'],
          ['Simulate', 'Start the simulation and press: the simulator shows the frequency the buzzer plays.'],
          ['Customize', 'Replace the frequencies with your own tune (A = 440, B = 494, high C = 523). Lengthen the array and the for limit.']],
        observe: 'Five rising notes on every press.',
        pitfalls: 'tone() uses a timer: it disturbs analogWrite on pins 3 and 11 of the Uno. A buzzer needs no extra resistor on a Uno (it draws little), but never wire an 8 Ω speaker directly.',
        next: 'Analog-style signals: “PWM dimmer”.' },
    },
  },
  {
    id: 'uno-dimmer', cat: 'arduino', level: 2, min: 25,
    src: { net: `title: Arduino : gradateur PWM
UNO1 uno @0,500
${GNDB}
R1 resistor 470 @900,400
LED1 led Red @1400,400
GND1 ground @1600,900
GND2 ground @-1100,900
${POT_LEFT}
UNO1.D9 R1.1
R1.2 LED1.A
LED1.K GND1
${GND_UNO}
@code UNO1
${DIM_UNO}
@end
` },
    t: {
      fr: { title: 'Gradateur de LED : lecture analogique et PWM', goal: 'Lire un potentiomètre avec le convertisseur analogique-numérique et régler une LED par PWM.',
        concepts: ['analogRead (CAN 10 bits)', 'PWM : rapport cyclique', 'Fonction map()'],
        parts: ['1 carte Arduino Uno', '1 potentiomètre 10 kΩ', '1 résistance 470 Ω', '1 LED'],
        steps: [
          ['Entrée : le potentiomètre', 'Ses extrémités vont au 5 V et à la masse, le curseur à A0. La carte mesure la tension du curseur et la convertit en nombre de 0 à 1023.'],
          ['Sortie : le PWM', 'Une sortie numérique ne sait faire que 0 V ou 5 V. En alternant très vite (490 Hz), le rapport « temps haut / période » règle la luminosité moyenne : analogWrite(9, 128) = 50 %.'],
          ['Relier les deux', 'map(v, 0, 1023, 0, 255) convertit l\'échelle de lecture (0-1023) vers celle d\'analogWrite (0-255).'],
          ['Simuler', 'Lancez la simulation et déplacez le curseur : la luminosité de la LED suit.'],
          ['Aller plus loin', 'Affichez la valeur avec Serial.println(v) et observez-la dans le moniteur série.']],
        observe: 'Luminosité proportionnelle à la position du curseur.',
        pitfalls: 'analogWrite ne marche que sur les broches marquées « ~ » (3, 5, 6, 9, 10, 11). analogRead doit être sur A0 à A5.',
        next: 'Remplacez la LED par un servomoteur : « Servo piloté au potentiomètre ».' },
      en: { title: 'LED dimmer: analog read and PWM', goal: 'Read a potentiometer with the analog-to-digital converter and set an LED\'s brightness with PWM.',
        concepts: ['analogRead (10-bit ADC)', 'PWM: duty cycle', 'map() function'],
        parts: ['1 × Arduino Uno board', '1 × 10 kΩ potentiometer', '1 × 470 Ω resistor', '1 × LED'],
        steps: [
          ['Input: the potentiometer', 'Its ends go to 5 V and ground, the wiper to A0. The board measures the wiper voltage and converts it to a number from 0 to 1023.'],
          ['Output: PWM', 'A digital output can only be 0 V or 5 V. Switching very fast (490 Hz), the “high time / period” ratio sets the average brightness: analogWrite(9, 128) = 50 %.'],
          ['Link them', 'map(v, 0, 1023, 0, 255) converts the reading scale (0-1023) to the analogWrite scale (0-255).'],
          ['Simulate', 'Start the simulation and move the wiper: the LED brightness follows.'],
          ['Go further', 'Print the value with Serial.println(v) and watch it in the serial monitor.']],
        observe: 'Brightness proportional to the wiper position.',
        pitfalls: 'analogWrite only works on “~” pins (3, 5, 6, 9, 10, 11). analogRead must use A0 to A5.',
        next: 'Swap the LED for a servo: “Servo driven by a potentiometer”.' },
    },
  },
  {
    id: 'npn-motor', cat: 'analog', level: 2, min: 30,
    src: { net: `title: Transistor NPN : piloter un moteur
V1 battery 9V @0,400
SW1 button @400,500,90
R1 resistor 1k @400,1100
Q1 npn BC547 @900,1100
M1 motor 150 @1000,500,90
D1 diode 1N4148 @1500,500,270
GND1 ground @1500,1500
V1.+ SW1.1 via 400,200
SW1.2 R1.1 via 200,700
R1.2 Q1.B
V1.+ M1.1 via 1000,200
D1.K M1.1
M1.2 Q1.C
D1.A Q1.C via 1000,700
Q1.E GND1 via 1500,1300
V1.- GND1 via 0,1500
` },
    t: {
      fr: { title: 'Transistor NPN : un petit courant pilote un gros', goal: 'Commander un moteur avec un bouton, sans faire passer le courant du moteur par le bouton.',
        concepts: ['Transistor en commutation', 'Courant de base et gain', 'Diode de roue libre'],
        parts: ['1 pile 9 V', '1 transistor NPN BC547', '1 résistance de base 1 kΩ', '1 moteur CC', '1 diode 1N4148', '1 bouton poussoir'],
        steps: [
          ['Le rôle du transistor', 'Un petit courant dans la base (B) autorise un courant bien plus grand entre collecteur (C) et émetteur (E). Il joue le rôle d\'un interrupteur commandé.'],
          ['Calculer la résistance de base', 'Moteur : 9 V / 150 Ω = 60 mA. Avec un gain d\'environ 100, il faut au moins 0,6 mA de base. On en donne ~8 mA : (9 − 0,7) / 1 kΩ. Le transistor est saturé (interrupteur fermé franc).'],
          ['La diode de roue libre', 'Un moteur est une bobine : à la coupure elle génère une surtension qui peut détruire le transistor. La diode, montée à l\'envers en parallèle, absorbe cette pointe.'],
          ['Simuler', 'Appuyez sur le bouton : le moteur reçoit ~60 mA. Relâchez : plus rien. Le bouton ne voit que ~8 mA.'],
          ['Aller plus loin', 'Remplacez le bouton par une sortie de carte Arduino : exactement le même montage, la broche ne fournit que le courant de base.']],
        observe: 'Moteur actif seulement quand le bouton est enfoncé ; courant de base ≈ 1/10 du courant moteur.',
        pitfalls: 'Brancher la charge sur le collecteur et l\'émetteur à la masse (pas l\'inverse). Ne jamais piloter un moteur ou un relais directement par une broche de carte. Ne pas oublier la diode.',
        next: 'Même principe avec une charge isolée : « Relais ».' },
      en: { title: 'NPN transistor: a small current drives a big one', goal: 'Drive a motor from a button without sending the motor current through the button.',
        concepts: ['Transistor as a switch', 'Base current and gain', 'Flyback diode'],
        parts: ['1 × 9 V battery', '1 × BC547 NPN transistor', '1 × 1 kΩ base resistor', '1 × DC motor', '1 × 1N4148 diode', '1 × push button'],
        steps: [
          ['The transistor\'s role', 'A small current into the base (B) allows a much larger current between collector (C) and emitter (E). It acts as a controlled switch.'],
          ['Compute the base resistor', 'Motor: 9 V / 150 Ω = 60 mA. With a gain around 100, at least 0.6 mA of base current is needed. We give ~8 mA: (9 − 0.7) / 1 kΩ. The transistor is saturated (a clean closed switch).'],
          ['The flyback diode', 'A motor is a coil: when switched off it produces a voltage spike that can kill the transistor. The diode, reversed in parallel, absorbs it.'],
          ['Simulate', 'Press the button: the motor gets ~60 mA. Release: nothing. The button only sees ~8 mA.'],
          ['Go further', 'Replace the button with a board output: exactly the same circuit, the pin only supplies the base current.']],
        observe: 'Motor on only while the button is pressed; base current ≈ 1/10 of the motor current.',
        pitfalls: 'Put the load on the collector and the emitter to ground (not the other way round). Never drive a motor or relay directly from a board pin. Do not forget the diode.',
        next: 'Same idea with an isolated load: “Relay”.' },
    },
  },
  {
    id: 'esp32-two-leds', cat: 'micro', level: 2, min: 20,
    src: { fn: 'esp32' },
    t: {
      fr: { title: 'ESP32 : deux LED en alternance', goal: 'Découvrir une carte Wi-Fi/Bluetooth 3,3 V et ses broches.',
        concepts: ['Logique 3,3 V', 'Broches D2 et D4', 'Programme Arduino sur ESP32'],
        parts: ['1 carte ESP32 DevKit', '2 résistances', '2 LED'],
        steps: [
          ['Charger', 'Le montage ESP32 avec son programme s\'ouvre dans l\'éditeur.'],
          ['Particularité 3,3 V', 'L\'ESP32 sort 3,3 V, pas 5 V : une LED rouge (~2 V) reçoit moins de courant avec la même résistance. Recalculez : (3,3 − 2) / 1 kΩ ≈ 1,3 mA.'],
          ['Lire le programme', 'Deux broches en sortie, alternées avec delay(500).'],
          ['Simuler', 'Les LED s\'allument à tour de rôle. Changez les délais.'],
          ['Aller plus loin', 'Passez la carte en MicroPython (sélecteur de langage) : même résultat avec Pin(2, Pin.OUT).']],
        observe: 'Les deux LED alternent toutes les 500 ms.',
        pitfalls: 'Ne jamais appliquer 5 V sur une broche de l\'ESP32 : elles ne tolèrent que 3,3 V. Certaines broches (GPIO 34 à 39) sont en entrée seulement.',
        next: 'Une carte plus simple et économique : « Pico et MicroPython ».' },
      en: { title: 'ESP32: two alternating LEDs', goal: 'Discover a Wi-Fi/Bluetooth 3.3 V board and its pins.',
        concepts: ['3.3 V logic', 'Pins D2 and D4', 'Arduino program on ESP32'],
        parts: ['1 × ESP32 DevKit board', '2 × resistors', '2 × LEDs'],
        steps: [
          ['Load', 'The ESP32 circuit and its program open in the editor.'],
          ['The 3.3 V catch', 'The ESP32 outputs 3.3 V, not 5 V: a red LED (~2 V) gets less current with the same resistor. Recompute: (3.3 − 2) / 1 kΩ ≈ 1.3 mA.'],
          ['Read the program', 'Two output pins, alternated with delay(500).'],
          ['Simulate', 'The LEDs light in turn. Change the delays.'],
          ['Go further', 'Switch the board to MicroPython (language selector): same result with Pin(2, Pin.OUT).']],
        observe: 'The two LEDs alternate every 500 ms.',
        pitfalls: 'Never apply 5 V to an ESP32 pin: they only tolerate 3.3 V. Some pins (GPIO 34 to 39) are input-only.',
        next: 'A simpler, cheaper board: “Pico and MicroPython”.' },
    },
  },
  {
    id: 'pico-fade', cat: 'micro', level: 2, min: 25,
    src: { net: `title: Pico MicroPython : LED qui respire
PICO1 pico @0,500
R1 resistor 470 @900,900
LED1 led Red @1400,900
GND1 ground @1600,1200
PICO1.GP16 R1.1
R1.2 LED1.A
LED1.K GND1
PICO1.GND2 GND1 via 1600,1000
@py PICO1
${FADE_PICO}
@end
` },
    t: {
      fr: { title: 'Raspberry Pi Pico et MicroPython : LED qui respire', goal: 'Écrire du MicroPython et moduler une LED en PWM.',
        concepts: ['MicroPython', 'PWM matériel', 'Boucle for avec range()'],
        parts: ['1 carte Raspberry Pi Pico', '1 résistance 470 Ω', '1 LED'],
        steps: [
          ['Pourquoi MicroPython ?', 'Python tient dans un microcontrôleur : pas de compilation, on modifie et on relance. Idéal pour apprendre.'],
          ['Lire le programme', 'PWM(Pin(16)) place un générateur PWM sur GP16. duty_u16() règle le rapport cyclique de 0 à 65535. Deux boucles for font monter puis descendre la luminosité.'],
          ['Simuler', 'Lancez la simulation : la LED s\'éclaire puis s\'éteint en douceur.'],
          ['Modifier', 'Changez le pas (2048) ou le délai (0,03 s) pour changer la vitesse. Mettez freq(100) : le scintillement devient visible.'],
          ['Sur la vraie carte', 'Dans l\'onglet Matériel, vous pouvez téléverser ce programme sur un vrai Pico (Chrome/Edge, WebSerial). Le Pico accepte du 3,3 V sur ses broches.']],
        observe: 'La luminosité monte et descend en continu.',
        pitfalls: 'La valeur duty_u16 doit rester entre 0 et 65535. Les broches GP0 à GP28 : GP23 à GP25 sont réservées (LED interne, etc.).',
        next: 'Un microcontrôleur et un servo : « Servo piloté au potentiomètre ».' },
      en: { title: 'Raspberry Pi Pico and MicroPython: breathing LED', goal: 'Write MicroPython and modulate an LED with PWM.',
        concepts: ['MicroPython', 'Hardware PWM', 'for loop with range()'],
        parts: ['1 × Raspberry Pi Pico board', '1 × 470 Ω resistor', '1 × LED'],
        steps: [
          ['Why MicroPython?', 'Python fits in a microcontroller: no compile step, edit and rerun. Ideal for learning.'],
          ['Read the program', 'PWM(Pin(16)) puts a PWM generator on GP16. duty_u16() sets the duty cycle from 0 to 65535. Two for loops raise then lower the brightness.'],
          ['Simulate', 'Start the simulation: the LED fades in then out smoothly.'],
          ['Modify', 'Change the step (2048) or the delay (0.03 s) to change speed. Set freq(100): flicker becomes visible.'],
          ['On the real board', 'In the Hardware tab you can upload this program to a real Pico (Chrome/Edge, WebSerial). The Pico takes 3.3 V on its pins.']],
        observe: 'Brightness rises and falls continuously.',
        pitfalls: 'duty_u16 must stay between 0 and 65535. Among GP0 to GP28, GP23 to GP25 are reserved (onboard LED, etc.).',
        next: 'A microcontroller and a servo: “Servo driven by a potentiometer”.' },
    },
  },
  {
    id: 'ne555', cat: 'analog', level: 2, min: 40,
    src: { fn: '555' },
    t: {
      fr: { title: 'NE555 : un clignotant sans programme', goal: 'Comprendre le circuit intégré le plus célèbre du monde en mode astable.',
        concepts: ['Circuit intégré', 'Constante de temps RC', 'Découplage de l\'alimentation'],
        parts: ['1 pile 9 V', '1 NE555 (DIP-8)', 'résistances 10 kΩ, 47 kΩ, 470 Ω', 'condensateurs 10 µF, 100 nF, 10 nF', '1 LED'],
        steps: [
          ['Le principe', 'Le condensateur C1 se charge à travers R2 et R3 jusqu\'aux 2/3 de la tension, puis le 555 le décharge jusqu\'à 1/3 : un cycle sans fin. La sortie (broche 3) bascule à chaque seuil.'],
          ['Calculer la période', 'T = 0,693 × (R2 + 2 × R3) × C1 = 0,693 × (10k + 94k) × 10 µ ≈ 0,72 s. Chargez le projet et vérifiez que la LED clignote à ce rythme.'],
          ['Pourquoi C2 (100 nF) ?', 'Il fournit les pointes de courant du circuit intégré au plus près de la broche 8 : sans lui l\'alimentation vibre et perturbe tout (CEM).'],
          ['Expérimenter', 'Doublez C1 : la période double. Changez R3 : la vitesse change.'],
          ['Aller plus loin', 'Passez en vue Plaque puis Circuit imprimé : le même circuit se construit en trois vues synchronisées.']],
        observe: 'La LED clignote environ 1,4 fois par seconde.',
        pitfalls: 'Broche 4 (RESET) laissée en l\'air : le 555 se bloque aléatoirement. Oublier le condensateur de découplage : comportement instable.',
        next: 'Transformer ce circuit en carte imprimée : « Du schéma au circuit imprimé ».' },
      en: { title: 'NE555: a blinker with no program', goal: 'Understand the world\'s most famous IC in astable mode.',
        concepts: ['Integrated circuit', 'RC time constant', 'Supply decoupling'],
        parts: ['1 × 9 V battery', '1 × NE555 (DIP-8)', 'resistors 10 kΩ, 47 kΩ, 470 Ω', 'capacitors 10 µF, 100 nF, 10 nF', '1 × LED'],
        steps: [
          ['The principle', 'C1 charges through R2 and R3 up to 2/3 of the supply, then the 555 discharges it down to 1/3: an endless cycle. The output (pin 3) flips at each threshold.'],
          ['Compute the period', 'T = 0.693 × (R2 + 2 × R3) × C1 = 0.693 × (10k + 94k) × 10 µ ≈ 0.72 s. Load the project and check the LED blinks at that pace.'],
          ['Why C2 (100 nF)?', 'It supplies the IC\'s current spikes right at pin 8: without it the supply rings and disturbs everything (EMC).'],
          ['Experiment', 'Double C1: the period doubles. Change R3: the speed changes.'],
          ['Go further', 'Switch to the Breadboard then PCB view: the same circuit is built across three synchronized views.']],
        observe: 'The LED blinks about 1.4 times per second.',
        pitfalls: 'Pin 4 (RESET) left floating: the 555 locks up randomly. Forgetting the decoupling capacitor: unstable behaviour.',
        next: 'Turn this circuit into a printed board: “From schematic to PCB”.' },
    },
  },
  {
    id: 'uno-servo', cat: 'arduino', level: 3, min: 35,
    src: { net: `title: Arduino : servo piloté au potentiomètre
UNO1 uno @0,500
${GNDB}
SV1 servo @1200,500
GND2 ground @-1100,900
GND3 ground @800,900
${POT_LEFT}
UNO1.D9 SV1.SIG
UNO1.5V SV1.VCC via -300,-300 900,-300 900,500
SV1.GND GND3
${GND_UNO}
@code UNO1
${SERVO_UNO}
@end
` },
    t: {
      fr: { title: 'Servo piloté au potentiomètre', goal: 'Piloter un angle avec un signal de commande et une lecture analogique.',
        concepts: ['Servomoteur (signal 50 Hz)', 'Alimentation d\'un actuateur', 'Bibliothèque Servo'],
        parts: ['1 carte Arduino Uno', '1 servomoteur', '1 potentiomètre 10 kΩ'],
        steps: [
          ['Le servo', 'Trois fils : alimentation (rouge, 5 V), masse (marron/noir), signal (orange/jaune). Une impulsion de 1 à 2 ms toutes les 20 ms fixe l\'angle ; la bibliothèque Servo la génère.'],
          ['Lire le programme', 'attach(9) associe l\'objet à la broche D9 ; write(angle) fixe l\'angle de 0 à 180°. map() convertit la lecture du potentiomètre.'],
          ['Simuler', 'Déplacez le curseur : le bras du servo suit.'],
          ['Alimentation', 'Un petit servo tient sur le 5 V de l\'Uno, mais en charge il peut tirer plus de 500 mA. En vrai, utilisez une alimentation séparée avec une masse commune, et un condensateur de 100 µF près du servo.'],
          ['Aller plus loin', 'Faites balayer le servo automatiquement de 0 à 180° avec une boucle for.']],
        observe: 'Angle du servo proportionnel à la position du potentiomètre.',
        pitfalls: 'Alimenter un gros servo par la carte : le Uno redémarre (chute de tension). Oublier la masse commune quand l\'alimentation est séparée.',
        next: 'Voir la mission « Servomoteur » pour une version guidée pas à pas dans l\'éditeur.' },
      en: { title: 'Servo driven by a potentiometer', goal: 'Control an angle with a command signal and an analog reading.',
        concepts: ['Servo motor (50 Hz signal)', 'Powering an actuator', 'Servo library'],
        parts: ['1 × Arduino Uno board', '1 × servo motor', '1 × 10 kΩ potentiometer'],
        steps: [
          ['The servo', 'Three wires: power (red, 5 V), ground (brown/black), signal (orange/yellow). A 1 to 2 ms pulse every 20 ms sets the angle; the Servo library generates it.'],
          ['Read the program', 'attach(9) binds the object to pin D9; write(angle) sets the angle from 0 to 180°. map() converts the potentiometer reading.'],
          ['Simulate', 'Move the wiper: the servo arm follows.'],
          ['Power', 'A small servo can run from the Uno\'s 5 V, but under load it may draw over 500 mA. For real, use a separate supply with a common ground, and a 100 µF capacitor near the servo.'],
          ['Go further', 'Sweep the servo automatically from 0 to 180° with a for loop.']],
        observe: 'The servo angle is proportional to the potentiometer position.',
        pitfalls: 'Powering a large servo from the board: the Uno resets (voltage drop). Forgetting the common ground when using a separate supply.',
        next: 'See the “Servo motor” mission for a version guided step by step inside the editor.' },
    },
  },
  {
    id: 'relay', cat: 'analog', level: 3, min: 45,
    src: { fn: 'relay' },
    t: {
      fr: { title: 'Relais : commander une charge isolée', goal: 'Piloter un relais avec un transistor et le protéger.',
        concepts: ['Relais (bobine et contacts)', 'Isolement galvanique', 'Diode de roue libre'],
        parts: ['1 pile', '1 relais 9 V', '1 transistor NPN', '1 diode', '1 bouton', 'résistances', '1 LED'],
        steps: [
          ['Principe', 'Une bobine attire un contact mécanique : le circuit de commande (petit courant) est séparé du circuit de puissance. C\'est ainsi qu\'on commande une lampe ou un moteur sans relier les deux montages.'],
          ['Pourquoi un transistor ?', 'La bobine consomme ~40 mA, trop pour une broche de carte (20 mA). Le transistor amplifie.'],
          ['La diode', 'À la coupure, la bobine produit une surtension : la diode de roue libre l\'absorbe. Sans elle le transistor claque tôt ou tard.'],
          ['Simuler', 'Appuyez sur le bouton : la bobine colle, le contact bascule, la LED de sortie s\'allume.'],
          ['Sécurité', 'Ne commandez jamais le secteur 230 V sur une plaque d\'essai. Pour du réseau électrique, un module relais certifié et un professionnel.']],
        observe: 'Relais collé seulement bouton enfoncé ; courant de bobine ≈ 39 mA.',
        pitfalls: 'Oublier la diode ; commander la bobine par une broche directement ; manipuler du 230 V sans qualification.',
        next: 'Lisez la note « Guide Montage Relais » dans l\'onglet Documentation.' },
      en: { title: 'Relay: switch an isolated load', goal: 'Drive a relay with a transistor and protect it.',
        concepts: ['Relay (coil and contacts)', 'Galvanic isolation', 'Flyback diode'],
        parts: ['1 × battery', '1 × 9 V relay', '1 × NPN transistor', '1 × diode', '1 × button', 'resistors', '1 × LED'],
        steps: [
          ['Principle', 'A coil pulls a mechanical contact: the control circuit (small current) is separated from the power circuit. That is how you switch a lamp or motor without joining the two circuits.'],
          ['Why a transistor?', 'The coil draws ~40 mA, too much for a board pin (20 mA). The transistor amplifies.'],
          ['The diode', 'On release the coil produces a spike: the flyback diode absorbs it. Without it the transistor eventually fails.'],
          ['Simulate', 'Press the button: the coil pulls in, the contact flips, the output LED lights.'],
          ['Safety', 'Never switch 230 V mains on a breadboard. For mains, use a certified relay module and a qualified person.']],
        observe: 'Relay energized only while the button is pressed; coil current ≈ 39 mA.',
        pitfalls: 'Forgetting the diode; driving the coil straight from a pin; handling 230 V without qualification.',
        next: 'Read the “Relay build guide” note in the Documentation tab.' },
    },
  },
  {
    id: 'pcb-flow', cat: 'pcb', level: 3, min: 90,
    src: { fn: '555' }, view: 'pcb',
    t: {
      fr: { title: 'Du schéma au circuit imprimé (jusqu\'au boîtier)', goal: 'Suivre toute la chaîne de conception : schéma, plaque, circuit imprimé, vérifications, fabrication, boîtier.',
        concepts: ['Netlist et empreintes', 'Plan de masse', 'Règles de conception (DRC)', 'Compatibilité électromagnétique (CEM)', 'Fichiers Gerber'],
        parts: ['Le clignotant NE555 du projet précédent'],
        steps: [
          ['Partir d\'un schéma juste', 'Le projet s\'ouvre sur la vue Circuit imprimé du clignotant NE555. Avant de router, un schéma validé en simulation est la base : toute erreur ici coûte une carte.'],
          ['Placer les composants', 'Rapprochez le condensateur de découplage C2 du circuit intégré, groupez les composants par fonction, gardez les chemins de courant courts.'],
          ['Plan de masse', 'Choisissez un plan de masse sur la face arrière : il offre un retour de courant court, source n°1 de réduction du bruit.'],
          ['Router', 'Utilisez le routage automatique, puis vérifiez à la main les pistes critiques (alimentation plus larges que les signaux).'],
          ['Vérifier : DRC et CEM', 'Lancez le DRC (distances, largeurs) puis le contrôle CEM : les deux doivent être vides avant de fabriquer.'],
          ['Exporter', 'Exportez les fichiers Gerber (à envoyer au fabricant) et le projet KiCad si vous voulez continuer dans un logiciel professionnel.'],
          ['Le boîtier', 'Passez à la vue Boîtier : réglez parois, ouvertures, trous de fixation, puis exportez en STL pour l\'imprimer en 3D.']],
        observe: 'DRC et CEM sans alerte ; Gerber téléchargeables ; boîtier imprimable.',
        pitfalls: 'Router avant d\'avoir placé intelligemment ; oublier les trous de fixation ; commander sans relire les Gerber dans un visualiseur.',
        next: 'Lisez le « Guide CEM PCB » dans la documentation puis reprenez avec un projet à vous.' },
      en: { title: 'From schematic to PCB (all the way to the enclosure)', goal: 'Follow the whole design chain: schematic, breadboard, PCB, checks, manufacturing, enclosure.',
        concepts: ['Netlist and footprints', 'Ground plane', 'Design rule check (DRC)', 'Electromagnetic compatibility (EMC)', 'Gerber files'],
        parts: ['The NE555 blinker from the previous project'],
        steps: [
          ['Start from a correct schematic', 'The project opens on the PCB view of the NE555 blinker. Before routing, a schematic validated in simulation is the foundation: any error here costs a board.'],
          ['Place the components', 'Bring decoupling capacitor C2 next to the IC, group parts by function, keep current paths short.'],
          ['Ground plane', 'Choose a ground plane on the back layer: it gives a short current return, the number one noise reducer.'],
          ['Route', 'Use auto-routing, then check critical tracks by hand (power tracks wider than signals).'],
          ['Check: DRC and EMC', 'Run the DRC (clearances, widths) then the EMC check: both must come back empty before manufacturing.'],
          ['Export', 'Export the Gerber files (to send to the manufacturer) and the KiCad project if you want to continue in professional software.'],
          ['The enclosure', 'Switch to the Enclosure view: adjust walls, openings, mounting holes, then export STL to 3D-print it.']],
        observe: 'No DRC or EMC warning; Gerber files downloadable; printable enclosure.',
        pitfalls: 'Routing before placing sensibly; forgetting mounting holes; ordering without reviewing the Gerbers in a viewer.',
        next: 'Read the “EMC PCB guide” in the documentation, then redo it with a project of your own.' },
    },
  },
  {
    id: 'aop-inverting', cat: 'analog', level: 2, min: 30,
    src: { fn: 'aop-inv' },
    t: {
      fr: { title: 'AOP inverseur : multiplier un signal par −4,7', goal: "Régler le gain d'un amplificateur opérationnel avec deux résistances.",
        concepts: ['Contre-réaction', 'Masse virtuelle', 'Gain = −R2/R1', 'Saturation'],
        parts: ['1 amplificateur opérationnel', '2 piles 12 V (alimentation symétrique ±12 V)', '1 source 1 V', 'résistances 10 kΩ, 47 kΩ'],
        steps: [
          ['Le montage', "La source de 1 V attaque l'entrée − à travers R1. R2 ramène la sortie sur cette même entrée : c'est la contre-réaction. L'entrée + est à la masse."],
          ['La masse virtuelle', "Avec la contre-réaction, l'AOP règle sa sortie pour que les deux entrées soient au même potentiel : l'entrée − reste à 0 V. Tout le courant de R1 (1 V / 10 kΩ = 0,1 mA) traverse donc R2."],
          ['Calculer le gain', 'Vout = −R2 / R1 × Vin = −47 k / 10 k × 1 V = −4,7 V. Lancez la simulation et lisez la tension de sortie.'],
          ['Expérimenter', "Passez R2 à 100 kΩ : la sortie vaut −10 V. Passez-la à 1 MΩ : elle ne peut pas dépasser environ −10,5 V, c'est la saturation (alimentation moins 1,5 V)."],
          ['Aller plus loin', "Retournez la polarité de la source : la sortie devient positive. Le signe − du gain n'est pas un défaut, il dit que le montage inverse."]],
        observe: "La sortie vaut −4,7 V ; l'entrée − est à 0 V.",
        pitfalls: "Oublier de relier V− (alimentation négative) : la sortie ne peut plus descendre. Prendre un gain trop grand : la sortie sature et le gain formulé ne s'applique plus.",
        next: 'Additionner plusieurs signaux : « AOP additionneur ».' },
      en: { title: 'Inverting op-amp: multiply a signal by −4.7', goal: "Set an op-amp's gain with two resistors.",
        concepts: ['Negative feedback', 'Virtual ground', 'Gain = −R2/R1', 'Saturation'],
        parts: ['1 × op-amp', '2 × 12 V batteries (±12 V split supply)', '1 × 1 V source', 'resistors 10 kΩ, 47 kΩ'],
        steps: [
          ['The circuit', 'The 1 V source drives the − input through R1. R2 feeds the output back to that same input: that is the negative feedback. The + input is grounded.'],
          ['Virtual ground', "With feedback, the op-amp adjusts its output so both inputs sit at the same potential: the − input stays at 0 V. All of R1's current (1 V / 10 kΩ = 0.1 mA) therefore flows through R2."],
          ['Compute the gain', 'Vout = −R2 / R1 × Vin = −47 k / 10 k × 1 V = −4.7 V. Run the simulation and read the output voltage.'],
          ['Experiment', 'Set R2 to 100 kΩ: the output is −10 V. Set it to 1 MΩ: it cannot go beyond about −10.5 V, that is saturation (supply minus 1.5 V).'],
          ['Go further', 'Reverse the source polarity: the output turns positive. The minus sign of the gain is not a flaw, it says the circuit inverts.']],
        observe: 'The output is −4.7 V; the − input is at 0 V.',
        pitfalls: 'Forgetting to connect V− (negative supply): the output can no longer go down. Choosing too large a gain: the output saturates and the gain formula no longer applies.',
        next: 'Add several signals: “Op-amp summer”.' },
    },
  },
  {
    id: 'aop-summing', cat: 'analog', level: 2, min: 30,
    src: { fn: 'aop-sum' },
    t: {
      fr: { title: 'AOP additionneur : faire la somme de deux tensions', goal: 'Mélanger deux signaux avec un seul amplificateur opérationnel.',
        concepts: ['Masse virtuelle', 'Théorème de superposition', 'Mélangeur audio'],
        parts: ['1 amplificateur opérationnel', '2 piles 12 V (±12 V)', '2 sources 1 V et 2 V', '3 résistances 10 kΩ'],
        steps: [
          ['Le montage', "Deux sources attaquent la même entrée − chacune par sa résistance. Comme l'entrée − reste à 0 V (masse virtuelle), chaque source débite son courant sans gêner l'autre."],
          ['Calculer la sortie', "Les courants s'ajoutent : 1 V / 10 kΩ + 2 V / 10 kΩ = 0,3 mA, qui traverse R2. Vout = −(V1 + V2) = −3 V quand les trois résistances sont égales."],
          ['Pondérer', 'Changez la résistance de V2 à 20 kΩ : V2 compte deux fois moins. Vout = −(V1 × R2/R1 + V2 × R2/R3) = −(1 + 1) = −2 V.'],
          ['Retrouver le signe', 'Pour une vraie somme positive, ajoutez derrière un second étage inverseur de gain 1.'],
          ['Aller plus loin', "C'est le principe du mélangeur audio : chaque voie a son potentiomètre à la place de sa résistance."]],
        observe: 'La sortie vaut −3 V (= −(1 V + 2 V)).',
        pitfalls: 'Résistances différentes sans le vouloir : la somme est pondérée. Oublier le signe moins de la sortie.',
        next: 'Soustraire deux signaux : « AOP soustracteur » dans le menu Exemples.' },
      en: { title: 'Op-amp summer: add two voltages', goal: 'Mix two signals with a single op-amp.',
        concepts: ['Virtual ground', 'Superposition', 'Audio mixer'],
        parts: ['1 × op-amp', '2 × 12 V batteries (±12 V)', '2 sources 1 V and 2 V', '3 × 10 kΩ resistors'],
        steps: [
          ['The circuit', 'Two sources drive the same − input, each through its own resistor. As the − input stays at 0 V (virtual ground), each source delivers its current without disturbing the other.'],
          ['Compute the output', 'The currents add up: 1 V / 10 kΩ + 2 V / 10 kΩ = 0.3 mA, which flows through R2. Vout = −(V1 + V2) = −3 V when the three resistors are equal.'],
          ['Weighting', "Change V2's resistor to 20 kΩ: V2 counts half as much. Vout = −(V1 × R2/R1 + V2 × R2/R3) = −(1 + 1) = −2 V."],
          ['Recover the sign', 'For a true positive sum, add a second inverting stage of gain 1 behind it.'],
          ['Go further', 'This is the principle of an audio mixer: each channel has its own potentiometer in place of its resistor.']],
        observe: 'The output is −3 V (= −(1 V + 2 V)).',
        pitfalls: 'Unequal resistors by mistake: the sum becomes weighted. Forgetting the minus sign of the output.',
        next: 'Subtract two signals: “Op-amp subtractor” in the Examples menu.' },
    },
  },
  {
    id: 'aop-comparator', cat: 'analog', level: 2, min: 25,
    src: { fn: 'aop-cmp' },
    t: {
      fr: { title: 'AOP comparateur : un seuil qui allume une LED', goal: 'Utiliser un amplificateur opérationnel sans contre-réaction pour décider « plus grand ou plus petit ».',
        concepts: ['Boucle ouverte', 'Saturation', 'Seuil de comparaison', 'Diviseur de tension'],
        parts: ['1 amplificateur opérationnel', '1 pile 12 V (alimentation simple)', '1 potentiomètre 10 kΩ', '1 source de référence 6 V', '1 résistance 1 kΩ', '1 LED'],
        steps: [
          ['Le principe', 'Sans contre-réaction, le gain énorme (100 000) fait saturer la sortie dès que les entrées diffèrent de quelques microvolts : la sortie est haute si + > −, basse sinon.'],
          ['Le seuil', "L'entrée − reçoit la référence de 6 V. Le curseur du potentiomètre, entre 0 et 12 V, arrive sur l'entrée +. La sortie bascule quand le curseur passe 6 V."],
          ['Lancer la simulation', "Curseur à 30 % du côté + 12 V : le curseur est à 8,4 V, au-dessus de 6 V. La sortie monte à environ 10,5 V (12 V − 1,5 V) et la LED s'allume."],
          ['Changer la position', "Placez le curseur à 70 % : il tombe à 3,6 V, sous la référence. La sortie descend à environ 1,5 V, et la LED s'éteint."],
          ['Aller plus loin', "Un comparateur réel (LM393) a une sortie à collecteur ouvert : il faut ajouter une résistance de rappel vers l'alimentation."]],
        observe: 'LED allumée curseur à 30 %, éteinte à 70 % ; seuil à 6 V.',
        pitfalls: "Bruit sur l'entrée : la sortie vibre autour du seuil (il faut une hystérésis, ou trigger de Schmitt). Un AOP lent n'est pas un bon comparateur : préférez un vrai comparateur.",
        next: 'Lisez la vidéo « Le comparateur » via la barre de recherche.' },
      en: { title: 'Op-amp comparator: a threshold that lights an LED', goal: 'Use an op-amp without feedback to decide “greater or smaller”.',
        concepts: ['Open loop', 'Saturation', 'Comparison threshold', 'Voltage divider'],
        parts: ['1 × op-amp', '1 × 12 V battery (single supply)', '1 × 10 kΩ potentiometer', '1 × 6 V reference source', '1 × 1 kΩ resistor', '1 × LED'],
        steps: [
          ['The principle', 'Without feedback, the huge gain (100,000) saturates the output as soon as the inputs differ by a few microvolts: the output is high if + > −, low otherwise.'],
          ['The threshold', 'The − input gets the 6 V reference. The potentiometer wiper, anywhere between 0 and 12 V, goes to the + input. The output flips when the wiper crosses 6 V.'],
          ['Run the simulation', 'Wiper at 30 % on the +12 V side: the wiper is at 8.4 V, above 6 V. The output rises to about 10.5 V (12 V − 1.5 V) and the LED lights.'],
          ['Change the position', 'Set the wiper to 70 %: it falls to 3.6 V, below the reference. The output drops to about 1.5 V and the LED goes out.'],
          ['Go further', 'A real comparator (LM393) has an open-collector output: add a pull-up resistor to the supply.']],
        observe: 'LED on with the wiper at 30 %, off at 70 %; threshold at 6 V.',
        pitfalls: 'Noise on the input: the output chatters around the threshold (add hysteresis, a Schmitt trigger). A slow op-amp is a poor comparator: prefer a real comparator.',
        next: 'Watch the “comparator” video via the search bar.' },
    },
  },
  {
    id: 'aop-integrator', cat: 'analog', level: 3, min: 35,
    src: { fn: 'aop-int' },
    t: {
      fr: { title: 'AOP intégrateur : transformer un niveau en rampe', goal: "Observer un condensateur dans la contre-réaction qui intègre le signal d'entrée.",
        concepts: ['Intégration', 'Constante de temps RC', 'Rampe', 'Remise à zéro'],
        parts: ['1 amplificateur opérationnel', '2 piles 12 V (±12 V)', '1 source 1 V', '1 résistance 10 kΩ', '1 condensateur 100 nF', '1 bouton'],
        steps: [
          ['Le principe', "Le courant constant de R1 (1 V / 10 kΩ = 0,1 mA) charge C1 en entier, car l'entrée − est une masse virtuelle. Une charge à courant constant donne une tension qui monte en ligne droite."],
          ['La formule', 'Vout = −(1 / RC) × ∫ Vin dt. Ici RC = 10 kΩ × 100 nF = 1 ms : la sortie descend de 1 V par milliseconde pour 1 V en entrée.'],
          ["Tracer en fonction du temps", "Dans la barre du schéma, choisissez la sonde U1.3 (la sortie), une durée de 15 ms, puis cliquez sur Tracer : la rampe descend jusqu'à la saturation vers −10,5 V après environ 10 ms."],
          ['Remettre à zéro', "Le bouton en parallèle sur C1 le décharge : sortie à 0 V. Sans lui, les petits défauts de l'AOP finissent par saturer la sortie."],
          ['Aller plus loin', 'Doublez C1 : la pente est divisée par deux. Mettez une entrée alternative (carrée) : la sortie devient triangulaire.']],
        observe: "La sortie descend d'environ 1 V par ms jusqu'à la saturation vers −10,5 V.",
        pitfalls: "Pas de remise à zéro (dérive jusqu'à la saturation). Un condensateur fuyant : l'intégrale n'est plus parfaite.",
        next: "Dérivateur et filtres actifs : regardez la vidéo sur l'amplificateur opérationnel." },
      en: { title: 'Op-amp integrator: turn a level into a ramp', goal: 'See a feedback capacitor integrate the input signal.',
        concepts: ['Integration', 'RC time constant', 'Ramp', 'Reset'],
        parts: ['1 × op-amp', '2 × 12 V batteries (±12 V)', '1 × 1 V source', '1 × 10 kΩ resistor', '1 × 100 nF capacitor', '1 × push button'],
        steps: [
          ['The principle', "R1's constant current (1 V / 10 kΩ = 0.1 mA) all goes into C1, because the − input is a virtual ground. Charging at constant current gives a voltage that climbs in a straight line."],
          ['The formula', 'Vout = −(1 / RC) × ∫ Vin dt. Here RC = 10 kΩ × 100 nF = 1 ms: the output falls by 1 V per millisecond for 1 V at the input.'],
          ['Plot versus time', 'In the schematic toolbar, pick probe U1.3 (the output), a duration of 15 ms, then click Plot: the ramp falls until it saturates near −10.5 V after about 10 ms.'],
          ['Reset', "The button across C1 discharges it: output back to 0 V. Without it, the op-amp's small offsets end up saturating the output."],
          ['Go further', 'Double C1: the slope halves. Use an alternating (square) input: the output becomes triangular.']],
        observe: 'The output falls about 1 V per ms until it saturates near −10.5 V.',
        pitfalls: 'No reset (drift to saturation). A leaky capacitor: the integral is no longer perfect.',
        next: 'Differentiator and active filters: watch the op-amp video.' },
    },
  },
];
PROJECTS.push(...TR_PROJECTS);
for (const p of PROJECTS) Object.assign(p.t, AOP_TEXT[p.id]);
