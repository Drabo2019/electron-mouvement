// La mission en cours, transmise à la carte du panneau latéral sans passer par chaque vue. Reste minuscule : chargé au démarrage.
import { createContext } from 'react';
import type { View } from '../core/circuit';

export const TITLES = { led: 'Allumer une LED', button: 'Commander la LED', breadboard: "Passer sur la plaque d'essai", pcb: 'Dessiner la carte', npn: 'Le transistor interrupteur', relay: 'Commander un relais', ne555: 'Faire clignoter (NE555)', blink: 'Mon premier programme', doorbell: 'La sonnette', dimmer: 'Régler la lumière', servo: 'Piloter un servomoteur' };
export interface MissionState { id: string; setView: (v: View) => void; quit: () => void; start: (id: string) => void; win: (id: string) => void }
export const MissionCtx = createContext<MissionState | null>(null);
