// Missions guidées : un montage à réaliser pas à pas. Chaque étape se vérifie sur le circuit lui-même
// (réseaux, simulation, plaque, carte), quelle que soit la façon dont l'apprenant s'y est pris. Textes en français.
import { compare, onBreadboard } from './breadboard';
import type { Circuit, Part, View } from './circuit';
import { LIB } from './library';
import { drc, hasFoot, ratsnest, schNet } from './pcb';
import { sample } from './sample';
import { simulate } from '../sim';
import { TITLES } from '../ui/missionContext';

export interface MStep { text: string; help?: string; done: (c: Circuit) => boolean }
export interface Mission {
  id: string; title: string; goal: string; view: View; start: () => Circuit; steps: MStep[];
  quiz: { q: string; options: string[]; answer: number; why: string };
}

const of = (c: Circuit, type: string) => c.parts.filter(p => p.type === type);
const has = (type: string) => (c: Circuit) => of(c, type).length > 0;
// vrai si une broche du premier groupe est sur le même réseau qu'une broche du second
const linked = (c: Circuit, a: [Part[], string[]], b: [Part[], string[]]) => {
  const net = schNet(c); const nets = (g: [Part[], string[]]) => g[0].flatMap(p => g[1].map(pin => net(`${p.id}.${pin}`)));
  const other = new Set(nets(b)); return nets(a).some(n => other.has(n));
};
// courant dans la première LED, en mA, avec ou sans les boutons enfoncés
export function ledMa(c: Circuit, pressed: boolean): number {
  const led = of(c, 'led')[0]; if (!led) return 0;
  try { return (simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).sol.iElem[led.label] ?? 0) * 1000; } catch { return 0; }
}
const lit = (ma: number) => ma >= 3 && ma <= 25;
const empty = (title: string): Circuit => ({ format: 'electronmouvement', version: 1, title, parts: [], wires: [], nextId: 1 });
const from = (title: string, notes: string) => (): Circuit => ({ ...structuredClone(sample), title, notes });
const placed = (view: 'breadboard' | 'pcb', fits: (p: Part) => boolean) => (c: Circuit) => c.parts.some(fits) && c.parts.every(p => !fits(p) || !!p.views[view]);
const wire = 'Pour relier deux broches, touchez la première puis la seconde.';

export const MISSIONS: Mission[] = [
  {
    id: 'led', title: TITLES.led, goal: 'Construisez de zéro le premier circuit de tout électronicien.', view: 'schematic',
    start: () => empty('Mission : allumer une LED'),
    steps: [
      { text: 'Ajoutez une pile (tiroir : « Pile / source »).', done: has('battery') },
      { text: 'Ajoutez une résistance. Elle limitera le courant.', done: has('resistor') },
      { text: 'Ajoutez une LED.', done: has('led') },
      { text: 'Ajoutez la masse : le 0 V de référence.', done: has('ground') },
      { text: 'Reliez le − de la pile à la masse.', help: wire, done: c => linked(c, [of(c, 'battery'), ['-']], [of(c, 'ground'), ['G']]) },
      { text: 'Reliez le + de la pile à la résistance.', help: wire, done: c => linked(c, [of(c, 'battery'), ['+']], [of(c, 'resistor'), ['1', '2']]) },
      { text: 'Reliez l\'autre patte de la résistance à l\'anode (A) de la LED.', help: wire, done: c => linked(c, [of(c, 'resistor'), ['1', '2']], [of(c, 'led'), ['A']]) },
      { text: 'Reliez la cathode (K) de la LED à la masse.', help: wire, done: c => linked(c, [of(c, 'led'), ['K']], [of(c, 'ground'), ['G']]) },
      { text: 'La LED doit recevoir entre 3 et 25 mA.', help: 'Vérifiez que le courant traverse bien la résistance, et que sa valeur est entre 300 Ω et 2 kΩ.', done: c => lit(ledMa(c, false)) },
    ],
    quiz: { q: 'Vous remplacez la résistance de 1 kΩ par 10 kΩ. La LED…', options: ['brille moins fort', 'brille plus fort', 'ne change pas'], answer: 0, why: 'Le courant vaut environ (9 V − 2 V) / R : dix fois plus de résistance, dix fois moins de courant.' },
  },
  {
    id: 'button', title: TITLES.button, goal: 'Faites que la LED ne s\'allume que lorsqu\'on appuie sur un bouton.', view: 'schematic',
    start: from('Mission : commander la LED', 'La LED est allumée en permanence. Ajoutez un bouton pour la commander.'),
    steps: [
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Faites passer le courant par le bouton : supprimez le fil entre la pile et la résistance, puis reliez pile + → bouton → résistance.', help: 'Touchez le fil puis « Supprimer ». La LED doit être éteinte au repos et allumée bouton enfoncé.', done: c => lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Au repos, le contact de ce bouton poussoir est…', options: ['ouvert : le courant ne passe pas', 'fermé : le courant passe'], answer: 0, why: 'C\'est un contact « normalement ouvert » : il ne se ferme que tant qu\'on appuie.' },
  },
  {
    id: 'breadboard', title: TITLES.breadboard, goal: 'Montez le circuit de la LED comme sur une vraie plaque, sans soudure.', view: 'breadboard',
    start: from('Mission : la plaque d\'essai', 'Pile 9 V, résistance, LED : à monter sur la plaque.'),
    steps: [
      { text: 'Posez les pièces sur la plaque (« Placer auto », puis déplacez-les si vous voulez).', done: placed('breadboard', onBreadboard) },
      { text: 'Câblez jusqu\'à ce que la plaque corresponde au schéma.', help: 'Touchez un trou puis un autre pour poser un fil, ou utilisez « Câbler auto ». « Vérifier / schéma » dit ce qui diffère.', done: c => compare(c).length === 0 },
    ],
    quiz: { q: 'Les trous a à e d\'une même colonne sont…', options: ['reliés entre eux', 'indépendants', 'reliés aussi aux trous f à j'], answer: 0, why: 'Chaque demi-colonne est une bande de métal. La rainure du milieu sépare a–e de f–j.' },
  },
  {
    id: 'pcb', title: TITLES.pcb, goal: 'Transformez le circuit en circuit imprimé prêt à fabriquer.', view: 'pcb',
    start: from('Mission : la carte imprimée', 'Pile 9 V, résistance, LED : à transformer en carte.'),
    steps: [
      { text: 'Placez les composants sur la carte (« Placer auto »).', done: placed('pcb', p => !!LIB[p.type] && hasFoot(p)) },
      { text: 'Choisissez un plan de masse sur la face B.Cu (colonne de gauche).', help: 'Le plan de masse donne au courant un retour court et réduit les parasites (CEM).', done: c => !!(c.board as { plane?: string } | undefined)?.plane },
      { text: 'Tracez les pistes (« Router auto »).', done: c => ratsnest(c).length === 0 },
      { text: 'La carte doit passer la vérification (DRC).', help: '« Vérifier (DRC) » montre les erreurs.', done: c => drc(c).length === 0 },
    ],
    quiz: { q: 'À quoi sert surtout un plan de masse ?', options: ['à offrir un retour court au courant et réduire les parasites', 'à augmenter la tension de la pile', 'à rendre la carte plus jolie'], answer: 0, why: 'Un retour court sous chaque piste réduit la boucle de courant, donc ce que la carte rayonne et capte.' },
  },
];

// Numéro de la première étape non réussie (steps.length : toutes réussies). Les étapes se valident dans l'ordre.
export function progress(m: Mission, c: Circuit): number {
  const i = m.steps.findIndex(s => !s.done(c)); return i < 0 ? m.steps.length : i;
}
