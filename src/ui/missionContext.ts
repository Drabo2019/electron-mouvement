// La mission en cours, transmise à la carte du panneau latéral sans passer par chaque vue. Reste minuscule : chargé au démarrage.
import { createContext } from 'react';
import type { View } from '../core/circuit';

export const TITLES = { led: 'Allumer une LED', button: 'Commander la LED', breadboard: "Passer sur la plaque d'essai", pcb: 'Dessiner la carte', npn: 'Le transistor interrupteur', relay: 'Commander un relais', ne555: 'Faire clignoter (NE555)', blink: 'Mon premier programme', doorbell: 'La sonnette', dimmer: 'Régler la lumière', servo: 'Piloter un servomoteur' };
// Titres du menu des missions (le contenu des cartes est dans core/missionsL*.ts).
const TITLES_L: Record<string, Record<keyof typeof TITLES, string>> = {
  en: { led: 'Light an LED', button: 'Control the LED', breadboard: 'Move to the breadboard', pcb: 'Draw the board', npn: 'The transistor switch', relay: 'Drive a relay', ne555: 'Make it blink (NE555)', blink: 'My first program', doorbell: 'The doorbell', dimmer: 'Adjust the light', servo: 'Drive a servo motor' },
  de: { led: 'Eine LED zum Leuchten bringen', button: 'Die LED steuern', breadboard: 'Auf das Steckbrett wechseln', pcb: 'Die Platine zeichnen', npn: 'Der Transistor als Schalter', relay: 'Ein Relais ansteuern', ne555: 'Zum Blinken bringen (NE555)', blink: 'Mein erstes Programm', doorbell: 'Die Türklingel', dimmer: 'Das Licht regeln', servo: 'Einen Servomotor ansteuern' },
  ar: { led: 'إضاءة LED', button: 'التحكم في الـ LED', breadboard: 'الانتقال إلى لوحة التجارب', pcb: 'رسم اللوحة', npn: 'الترانزستور كمفتاح', relay: 'تشغيل مرحّل', ne555: 'جعلها تومض (NE555)', blink: 'برنامجي الأول', doorbell: 'جرس الباب', dimmer: 'ضبط الإضاءة', servo: 'تشغيل محرك سيرفو' },
  pt: { led: 'Acender um LED', button: 'Comandar o LED', breadboard: 'Passar para a placa de ensaio', pcb: 'Desenhar a placa', npn: 'O transístor interruptor', relay: 'Comandar um relé', ne555: 'Fazer piscar (NE555)', blink: 'O meu primeiro programa', doorbell: 'A campainha', dimmer: 'Regular a luz', servo: 'Pilotar um servomotor' },
  sw: { led: 'Washa LED', button: 'Dhibiti LED', breadboard: 'Hamia kwenye ubao wa majaribio', pcb: 'Chora bodi', npn: 'Transistori kama swichi', relay: 'Dhibiti relei', ne555: 'Fanya ipepese (NE555)', blink: 'Programu yangu ya kwanza', doorbell: 'Kengele ya mlango', dimmer: 'Rekebisha mwanga', servo: 'Endesha servomota' },
  es: { led: 'Encender un LED', button: 'Controlar el LED', breadboard: 'Pasar a la placa de pruebas', pcb: 'Dibujar la placa', npn: 'El transistor como interruptor', relay: 'Controlar un relé', ne555: 'Hacerlo parpadear (NE555)', blink: 'Mi primer programa', doorbell: 'El timbre', dimmer: 'Regular la luz', servo: 'Controlar un servomotor' },
};
export const missionTitle = (id: keyof typeof TITLES, lang: string) => TITLES_L[lang]?.[id] ?? TITLES[id];
export const RELAY_NAME: Record<string, string> = { en: 'Relay', de: 'Relais', ar: 'مرحّل', pt: 'Relé', sw: 'Relei', es: 'Relé' };
export interface MissionState { id: string; lang: string; setView: (v: View) => void; quit: () => void; start: (id: string) => void; win: (id: string) => void }
export const MissionCtx = createContext<MissionState | null>(null);
