// Accessoires de l'entrée RF de l'analyseur : ce qu'on branche, ce qu'on lit, et les facteurs de correction associés.
export type AccId = 'lisn' | 'nf' | 'ant' | 'cp' | 'rf';
export interface Acc { id: AccId; unit: 'dBµV' | 'dBµV/m' | 'dBµA'; fmin: number; fmax: number; rbw: number; fr: string; en: string; whatFr: string; whatEn: string; how: [string, string][] }
export const ACCS: Acc[] = [
  { id: 'lisn', unit: 'dBµV', fmin: 150e3, fmax: 30e6, rbw: 9000, fr: 'LISN (RSIL)', en: 'LISN', whatFr: 'Perturbations conduites sur le câble d\'alimentation.', whatEn: 'Conducted disturbance on the supply cable.',
    how: [['Intercaler le LISN entre la source et le montage.', 'Insert the LISN between the source and the circuit.'], ['Brancher sa sortie 50 Ω à l\'entrée RF, avec un limiteur.', 'Connect its 50 Ω port to the RF input, through a limiter.']] },
  { id: 'nf', unit: 'dBµV', fmin: 1e6, fmax: 100e6, rbw: 9000, fr: 'Sonde de champ proche', en: 'Near-field probe', whatFr: 'Trouver la piste ou le composant qui rayonne. Mesure relative.', whatEn: 'Find the trace or part that radiates. Relative measurement.',
    how: [['Choisir une boucle H (courant) ou la pointe E (tension).', 'Choose an H loop (current) or the E tip (voltage).'], ['La passer à 2 ou 3 mm de la plaque en la tournant.', 'Sweep it 2 to 3 mm above the board while rotating it.']] },
  { id: 'ant', unit: 'dBµV/m', fmin: 30e6, fmax: 1e9, rbw: 120000, fr: 'Antenne bilog', en: 'Bilog antenna', whatFr: 'Champ rayonné, à comparer aux limites CISPR 32.', whatEn: 'Radiated field, to compare with CISPR 32 limits.',
    how: [['Placer l\'antenne à 3 m ou 10 m, hauteur 1 à 4 m.', 'Place the antenna at 3 m or 10 m, height 1 to 4 m.'], ['Le facteur d\'antenne est ajouté à la lecture.', 'The antenna factor is added to the reading.']] },
  { id: 'cp', unit: 'dBµA', fmin: 150e3, fmax: 100e6, rbw: 9000, fr: 'Pince de courant RF', en: 'RF current clamp', whatFr: 'Courant haute fréquence dans un câble, sans le couper.', whatEn: 'High-frequency current in a cable, without cutting it.',
    how: [['Refermer la pince autour du fil.', 'Close the clamp around the wire.'], ['Courant = tension lue − impédance de transfert (14 dBΩ).', 'Current = measured voltage − transfer impedance (14 dBΩ).']] },
  { id: 'rf', unit: 'dBµV', fmin: 150e3, fmax: 30e6, rbw: 9000, fr: 'Câble coaxial (point CH1)', en: 'Coax cable (CH1 point)', whatFr: 'Signal d\'un point du circuit. Les 50 Ω de l\'entrée le chargent.', whatEn: 'Signal at one circuit point. The 50 Ω input loads it.',
    how: [['Poser la sonde CH1 sur le point à analyser.', 'Place probe CH1 on the point to analyse.'], ['S\'il y a du continu, ajouter un bloqueur DC.', 'If there is DC on it, add a DC block.']] },
];
export const accOf = (id?: string) => ACCS.find(a => a.id === id) ?? ACCS[0];
export const ZT = 5; // pince de courant : impédance de transfert en Ω (14 dBΩ)
// Facteur d'antenne typique d'une bilog (dB/m), interpolé en log(f).
const AF: [number, number][] = [[30, 18], [60, 8], [100, 11], [300, 14], [500, 18], [1000, 23]];
export function antennaFactor(f: number): number {
  const m = Math.max(30, Math.min(1000, f / 1e6));
  for (let i = 0; i < AF.length - 1; i++) { const [a, x] = AF[i], [b, y] = AF[i + 1]; if (m <= b) return x + (y - x) * Math.log(m / a) / Math.log(b / a); }
  return AF[AF.length - 1][1];
}
// Champ (V/m efficace) d'une petite boucle parcourue par i ampères, à r mètres, avec réflexion du sol (formule d'Ott).
export const loopField = (i: number, f: number, area: number, r: number) => 263e-16 * f * f * area * i / r;
