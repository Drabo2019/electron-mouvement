// Missions guidées : un montage à réaliser pas à pas. Chaque étape se vérifie sur le circuit lui-même
// (réseaux, simulation, plaque, carte), quelle que soit la façon dont l'apprenant s'y est pris. Textes en français.
import { compare, onBreadboard } from './breadboard';
import type { Circuit, Part, View } from './circuit';
import { LIB, parseValue, pinPos } from './library';
import { session, type McuFrame } from './mcu';
import { drc, hasFoot, ratsnest, schNet } from './pcb';
import { sample } from './sample';
import { LIVE_STEP, live, simulate } from '../sim';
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
// vrai si une pièce de ce type (2 broches) est branchée entre les deux groupes de broches
const between = (c: Circuit, type: string, a: [Part[], string[]], b: [Part[], string[]]) => {
  const [x, y] = Object.keys(LIB[type].pins);
  return of(c, type).some(p => (linked(c, [[p], [x]], a) && linked(c, [[p], [y]], b)) || (linked(c, [[p], [y]], a) && linked(c, [[p], [x]], b)));
};
// courant de base du premier transistor, en mA
function baseMa(c: Circuit, pressed: boolean): number {
  const q = of(c, 'npn')[0]; if (!q) return 0;
  try { return (simulate(c, new Set(pressed ? of(c, 'button').map(p => p.id) : [])).sol.iBase[q.label] ?? 0) * 1000; } catch { return 0; }
}
// vrai si la première LED clignote à un rythme visible (2 à 15 allumages en 3 s). Mémorisé : le calcul fait 3000 pas.
const blinked = new WeakMap<Circuit, boolean>();
export function blinks(c: Circuit): boolean {
  let known = blinked.get(c); if (known !== undefined) return known;
  const led = of(c, 'led')[0]; let n = 0;
  try {
    const next = led && live(c);
    if (next) for (let t = 0, on = false; t < 3 / LIVE_STEP; t++) { const now = (next(1).sol.iElem[led.label] ?? 0) > 0.003; if (now !== on) n++; on = now; }
  } catch { n = 0; }
  known = n >= 4 && n <= 30; blinked.set(c, known); return known;
}
// Montage de départ : [type, nom, valeur, x, y, rotation] et liaisons [« pièce.broche », « pièce.broche », ...coudes].
function build(title: string, notes: string, list: [string, string, string, number, number, number?][], links: [string, string, ...[number, number][]][]): Circuit {
  const parts: Part[] = list.map(([type, label, value, x, y, rot = 0], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [x, y], rot } } }));
  const wires = links.map(([a, b, ...bends], i) => {
    const [from, to] = [a, b].map(s => { const [label, pin] = s.split('.'); return { part: parts.find(p => p.label === label)!.id, pin }; });
    return { id: 100 + i, view: 'schematic' as const, points: [pinPos(parts[from.part - 1], from.pin)!, ...bends, pinPos(parts[to.part - 1], to.pin)!], from, to };
  });
  return { format: 'electronmouvement', version: 1, title, notes, parts, wires, nextId: 200 };
}
// raccourcis vers les broches utilisées dans les vérifications
const plus = (c: Circuit): [Part[], string[]] => [of(c, 'battery'), ['+']];
const gnd = (c: Circuit): [Part[], string[]] => [of(c, 'ground'), ['G']];
const pin = (c: Circuit, type: string, ...pins: string[]): [Part[], string[]] => [of(c, type), pins];

// ---------- Missions de programmation : on fait tourner le programme et on regarde ce qu'il fait. ----------
// Images toutes les 50 ms ; null si le programme ne se compile pas ou s'arrête sur une erreur.
function observe(c: Circuit, ms: number, pressed = false): McuFrame[] | null {
  try {
    const run = session(c); const down = new Set(pressed ? of(c, 'button').map(p => p.id) : []);
    const frames = Array.from({ length: ms / 50 }, () => run.advance(50, c, down));
    return frames[frames.length - 1].e ? null : frames;
  } catch { return null; }
}
// Mémorisé par montage : la carte de mission est redessinée à chaque image de la simulation.
const once = (test: (c: Circuit) => boolean) => { const known = new WeakMap<Circuit, boolean>(); return (c: Circuit) => { let v = known.get(c); if (v === undefined) known.set(c, v = test(c)); return v; }; };
const turned = (c: Circuit, pos: number): Circuit => ({ ...c, parts: c.parts.map(p => p.type === 'potentiometer' ? { ...p, props: { ...p.props, pos: String(pos) } } : p) });
const ledOf = (c: Circuit, f: McuFrame) => (f.r.sol.iElem[of(c, 'led')[0]?.label] ?? 0) * 1000;
const uno = (c: Circuit, ...pins: string[]): [Part[], string[]] => [of(c, 'uno'), pins];
const digital = (c: Circuit) => uno(c, ...Array.from({ length: 12 }, (_, i) => `D${i + 2}`));
const analog = (c: Circuit) => uno(c, 'A0', 'A1', 'A2', 'A3', 'A4', 'A5');
const zero = (c: Circuit): [Part[], string[]] => [[...of(c, 'uno'), ...of(c, 'ground')], ['GND', 'GND2', 'G']];
const potWired = (c: Circuit) => of(c, 'potentiometer').some(p => {
  const end = (pin: string): [Part[], string[]] => [[p], [pin]];
  return linked(c, end('2'), analog(c)) && ((linked(c, end('1'), zero(c)) && linked(c, end('3'), uno(c, '5V'))) || (linked(c, end('3'), zero(c)) && linked(c, end('1'), uno(c, '5V'))));
});
const blinking = once(c => {
  const f = observe(c, 3000); if (!f) return false; let n = 0, on = false;
  for (const x of f) { const now = ledOf(c, x) > 0.5; if (now !== on) n++; on = now; if (ledOf(c, x) > 25) return false; }
  return n >= 3 && n <= 30;
});
const rings = once(c => { const idle = observe(c, 300), held = observe(c, 300, true); const sound = (f: McuFrame) => Object.keys(f.buzz).length > 0; return !!idle && !!held && !idle.some(sound) && sound(held[held.length - 1]); });
const dims = once(c => {
  const [a, b, d] = [0, 50, 100].map(pos => { const x = turned(c, pos); const f = observe(x, 300); return f ? ledOf(x, f[f.length - 1]) : NaN; });
  return Math.abs(d - a) > 3 && b > Math.min(a, d) + 0.5 && b < Math.max(a, d) - 0.5 && Math.max(a, d) <= 25;
});
const follows = once(c => {
  const id = of(c, 'servo')[0]?.id;
  const [a, b, d] = [0, 50, 100].map(pos => { const f = observe(turned(c, pos), 300); return f ? f[f.length - 1].servos[id] : NaN; });
  return Math.abs(d - a) >= 90 && b > Math.min(a, d) + 10 && b < Math.max(a, d) - 10;
});
const coded = (c: Circuit, code: string): Circuit => ({ ...c, parts: c.parts.map(p => p.type === 'uno' ? { ...p, props: { ...p.props, code } } : p) });
const skeleton = (hint: string, top = '') => `${top}// ${hint}

void setup() {

}

void loop() {

}
`;
const addParts = 'Le bouton « ＋ pièces », en haut, ouvre le tiroir ; « </> Code » revient au programme.';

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
  {
    id: 'npn', title: TITLES.npn, goal: 'Un petit courant en commande un plus grand : le bouton pilote la LED à travers un transistor.', view: 'schematic',
    start: from('Mission : le transistor', 'La LED est allumée en permanence. Un transistor NPN va la commander.'),
    steps: [
      { text: 'Ajoutez un transistor NPN.', done: has('npn') },
      { text: 'Supprimez le fil entre la cathode (K) de la LED et la masse, puis reliez K au collecteur (C) et l\'émetteur (E) à la masse.', help: 'Touchez le fil puis « Supprimer ».', done: c => linked(c, pin(c, 'led', 'K'), pin(c, 'npn', 'C')) && linked(c, pin(c, 'npn', 'E'), gnd(c)) && !linked(c, pin(c, 'led', 'K'), gnd(c)) },
      { text: 'Ajoutez un bouton poussoir.', done: has('button') },
      { text: 'Ajoutez une deuxième résistance : elle protégera la base.', done: c => of(c, 'resistor').length >= 2 },
      { text: 'Reliez pile + → bouton → résistance → base (B).', help: 'La LED doit être éteinte au repos et allumée bouton enfoncé. Jamais de bouton directement sur la base : le transistor grillerait.', done: c => lit(ledMa(c, true)) && ledMa(c, false) < 0.1 && baseMa(c, false) < 0.001 && baseMa(c, true) <= 20 },
      { text: 'Ajoutez une résistance de 100 kΩ entre la base et la masse.', help: 'Sans elle, la base reste « en l\'air » bouton relâché et capte les parasites (CEM).', done: c => between(c, 'resistor', pin(c, 'npn', 'B'), gnd(c)) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'Dans ce montage, le courant qui passe par le bouton est…', options: ['bien plus petit que celui de la LED', 'le même que celui de la LED', 'plus grand que celui de la LED'], answer: 0, why: 'Le bouton ne fournit que le courant de base ; le transistor laisse passer celui, plus grand, de la LED.' },
  },
  {
    id: 'relay', title: TITLES.relay, goal: 'Commandez un relais, et protégez le transistor contre sa bobine.', view: 'schematic',
    start: () => build('Mission : le relais', 'Le bouton commande déjà le transistor. Ajoutez le relais. Contacts en très basse tension uniquement.', [
      ['battery', 'VCC1', '9V', 0, 900], ['button', 'SW1', '', 900, 900], ['resistor', 'R1', '2k2', 1300, 900], ['resistor', 'R2', '100k', 1800, 1300, 90], ['npn', 'Q1', 'BC547', 2100, 900], ['ground', 'GND1', '', 1200, 1800],
    ], [
      ['SW1.1', 'VCC1.+', [700, 0], [0, 0]], ['SW1.2', 'R1.1'], ['R1.2', 'Q1.B'], ['R2.1', 'Q1.B', [1800, 900]],
      ['R2.2', 'GND1.G', [1800, 1800]], ['Q1.E', 'GND1.G', [2200, 1800]], ['VCC1.-', 'GND1.G', [0, 1800]],
    ]),
    steps: [
      { text: 'Ajoutez un relais et réglez sa bobine sur 9 V.', done: c => of(c, 'relay').some(p => p.props.coil === '9V') },
      { text: 'Branchez la bobine : A1 au + de la pile, A2 au collecteur (C).', help: wire, done: c => linked(c, pin(c, 'relay', 'A1', 'A2'), plus(c)) && linked(c, pin(c, 'relay', 'A1', 'A2'), pin(c, 'npn', 'C')) },
      { text: 'Ajoutez une diode en travers de la bobine : cathode (K) au +, anode (A) au collecteur.', help: 'C\'est la diode de roue libre. Sans elle, la coupure de la bobine produit une pointe de tension qui abîme le transistor et rayonne des parasites.', done: c => linked(c, pin(c, 'diode', 'K'), plus(c)) && linked(c, pin(c, 'diode', 'A'), pin(c, 'npn', 'C')) },
      { text: 'Sur le contact : pile + → COM, puis NO → résistance → LED → masse.', help: 'Ajoutez une résistance (1 kΩ) et une LED. Elle doit s\'allumer seulement bouton enfoncé.', done: c => linked(c, pin(c, 'relay', 'COM'), plus(c)) && linked(c, pin(c, 'relay', 'NO'), [[...of(c, 'resistor'), ...of(c, 'led')], ['1', '2', 'A']]) && lit(ledMa(c, true)) && ledMa(c, false) < 0.1 },
    ],
    quiz: { q: 'La diode en travers de la bobine sert à…', options: ['absorber la pointe de tension à la coupure', 'allumer le relais plus vite', 'empêcher la pile de se décharger'], answer: 0, why: 'Une bobine s\'oppose à l\'arrêt brutal du courant : la diode lui offre un chemin pour s\'éteindre sans surtension.' },
  },
  {
    id: 'ne555', title: TITLES.ne555, goal: 'Faites clignoter une LED toute seule avec le circuit NE555.', view: 'schematic',
    start: () => build('Mission : le clignotant', 'Alimentation (avec son condensateur de découplage C1) et LED déjà branchées. Il manque ce qui donne le rythme.', [
      ['battery', 'VCC1', '9V', -200, 500], ['dip8', 'U1', 'NE555', 900, 500], ['capacitor', 'C1', '100n', 200, 500, 90], ['resistor', 'R1', '470', 600, 1100, 90], ['led', 'LED1', 'Red', 600, 1500, 90], ['ground', 'GND1', '', 900, 1800],
    ], [
      ['VCC1.+', 'U1.8', [-200, 0], [1200, 0], [1200, 400]], ['C1.1', 'U1.8', [200, 0], [1200, 0], [1200, 400]], ['U1.4', 'U1.8', [500, 700], [500, 0], [1200, 0], [1200, 400]],
      ['U1.3', 'R1.1', [600, 600]], ['R1.2', 'LED1.A'],
      ['VCC1.-', 'GND1.G', [-200, 1800]], ['C1.2', 'GND1.G', [200, 1800]], ['U1.1', 'GND1.G', [400, 400], [400, 1800]], ['LED1.K', 'GND1.G', [600, 1800]],
    ]),
    steps: [
      { text: 'Reliez la broche 2 (TRIG) à la broche 6 (THR).', help: wire, done: c => linked(c, pin(c, 'dip8', '2'), pin(c, 'dip8', '6')) },
      { text: 'Ajoutez une résistance de 10 kΩ entre le + de la pile et la broche 7 (DIS).', done: c => between(c, 'resistor', plus(c), pin(c, 'dip8', '7')) },
      { text: 'Ajoutez une résistance de 47 kΩ entre la broche 7 et la broche 6.', done: c => between(c, 'resistor', pin(c, 'dip8', '7'), pin(c, 'dip8', '6')) },
      { text: 'Ajoutez un condensateur de 10 µF entre la broche 6 et la masse.', help: 'Réglez bien la valeur : 10u.', done: c => between(c, 'capacitor', pin(c, 'dip8', '6'), gnd(c)) },
      { text: 'La LED doit clignoter.', help: 'Si elle reste fixe, vérifiez les valeurs : 10 kΩ, 47 kΩ et 10 µF.', done: blinks },
    ],
    quiz: { q: 'Pour que la LED clignote plus lentement, on peut…', options: ['augmenter le condensateur de 10 µF', 'diminuer le condensateur de 10 µF', 'changer la couleur de la LED'], answer: 0, why: 'Un condensateur plus grand met plus de temps à se charger et à se décharger.' },
  },
  {
    id: 'blink', title: TITLES.blink, goal: 'Faites clignoter une LED avec un programme sur une carte Arduino Uno.', view: 'schematic',
    start: () => coded(build('Mission : premier programme', 'Une carte Arduino Uno, à câbler et à programmer.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Faites clignoter la LED branchée sur la broche 8.')),
    steps: [
      { text: 'Ajoutez une résistance et une LED.', help: addParts, done: c => has('resistor')(c) && has('led')(c) },
      { text: 'Reliez D8 → résistance → LED (A), puis la cathode (K) à une broche GND de la carte.', help: wire, done: c => linked(c, pin(c, 'resistor', '1', '2'), uno(c, 'D8')) && linked(c, pin(c, 'resistor', '1', '2'), pin(c, 'led', 'A')) && linked(c, pin(c, 'led', 'K'), zero(c)) },
      { text: 'Écrivez le programme qui fait clignoter la LED, puis lancez la simulation.', help: 'Dans setup() : pinMode(8, OUTPUT); Dans loop() : digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);', done: blinking },
    ],
    quiz: { q: 'delay(500) fait attendre…', options: ['une demi-seconde', 'cinq secondes', '500 secondes'], answer: 0, why: 'delay() compte en millisecondes : 500 ms, c\'est une demi-seconde.' },
  },
  {
    id: 'doorbell', title: TITLES.doorbell, goal: 'La carte lit un bouton et fait sonner un buzzer.', view: 'schematic',
    start: () => coded(build('Mission : la sonnette', 'Bouton sur D2, buzzer sur D8.', [['uno', 'UNO1', '', 0, 500]], []), skeleton('Le buzzer (D8) sonne tant que le bouton (D2) est enfoncé.')),
    steps: [
      { text: 'Ajoutez un bouton poussoir et un buzzer.', help: addParts, done: c => has('button')(c) && has('buzzer')(c) },
      { text: 'Branchez le bouton entre D2 et GND.', help: wire, done: c => between(c, 'button', digital(c), zero(c)) },
      { text: 'Branchez le buzzer : + sur D8, − sur GND.', help: wire, done: c => linked(c, pin(c, 'buzzer', '+'), digital(c)) && linked(c, pin(c, 'buzzer', '-'), zero(c)) },
      { text: 'Programmez : le buzzer sonne seulement quand on appuie.', help: 'pinMode(2, INPUT_PULLUP); le bouton enfoncé se lit LOW. Utilisez tone(8, 440); et noTone(8);', done: rings },
    ],
    quiz: { q: 'Avec INPUT_PULLUP, bouton relâché, digitalRead donne…', options: ['HIGH', 'LOW', 'une valeur au hasard'], answer: 0, why: 'La résistance de tirage interne maintient l\'entrée à l\'état haut : elle ne reste jamais « en l\'air » à capter les parasites (CEM).' },
  },
  {
    id: 'dimmer', title: TITLES.dimmer, goal: 'Un potentiomètre règle la luminosité d\'une LED.', view: 'schematic',
    start: () => coded(build('Mission : le variateur', 'La LED est déjà branchée sur D9, une sortie PWM.', [['uno', 'UNO1', '', 0, 500], ['resistor', 'R1', '470', 900, 300], ['led', 'LED1', 'Green', 1400, 300]],
      [['UNO1.D9', 'R1.1'], ['R1.2', 'LED1.A'], ['LED1.K', 'UNO1.GND', [1600, 1250], [-450, 1250], [-450, 200]]]), skeleton('La LED (D9) suit le potentiomètre (A0).')),
    steps: [
      { text: 'Ajoutez un potentiomètre.', help: addParts, done: has('potentiometer') },
      { text: 'Branchez ses extrémités (1 et 3) sur 5V et GND, et son curseur (2) sur A0.', help: wire, done: potWired },
      { text: 'Programmez : la luminosité suit le potentiomètre.', help: 'analogRead(A0) donne 0 à 1023 ; analogWrite(9, valeur) attend 0 à 255 : divisez par 4.', done: dims },
    ],
    quiz: { q: 'analogWrite(9, 64) envoie sur la broche…', options: ['du 5 V un quart du temps, très vite', 'une tension continue de 1,25 V', '64 V'], answer: 0, why: 'C\'est la PWM : la broche ne connaît que 0 V et 5 V, et l\'œil voit la moyenne. Ces fronts rapides rayonnent : gardez les fils courts (CEM).' },
  },
  {
    id: 'servo', title: TITLES.servo, goal: 'Le potentiomètre choisit l\'angle d\'un servomoteur.', view: 'schematic',
    start: () => coded(build('Mission : le servomoteur', 'Le potentiomètre est déjà branché sur A0.', [['uno', 'UNO1', '', 0, 500], ['potentiometer', 'P1', '10k', -1100, 600]],
      [['P1.1', 'UNO1.GND', [-1300, 200]], ['P1.2', 'UNO1.A0'], ['P1.3', 'UNO1.5V', [-500, 600], [-500, 0]]]), skeleton('Le servomoteur (D6) suit le potentiomètre (A0).', '#include <Servo.h>\nServo bras;\n\n')),
    steps: [
      { text: 'Ajoutez un servomoteur.', help: addParts, done: has('servo') },
      { text: 'Branchez VCC sur 5V, GND sur GND et SIG sur D6.', help: wire, done: c => linked(c, pin(c, 'servo', 'VCC'), uno(c, '5V')) && linked(c, pin(c, 'servo', 'GND'), zero(c)) && linked(c, pin(c, 'servo', 'SIG'), digital(c)) },
      { text: 'Ajoutez un condensateur de 100 µF entre VCC et GND, près du servo.', help: 'Au démarrage, le moteur tire un courant brusque qui peut faire redémarrer la carte et brouiller les mesures (CEM). Valeur : 100u.', done: c => of(c, 'capacitor').some(p => parseValue(p.props.capacitance) >= 4.7e-5 && between({ ...c, parts: c.parts.filter(x => x.type !== 'capacitor' || x === p) }, 'capacitor', pin(c, 'servo', 'VCC'), zero(c))) },
      { text: 'Programmez : l\'angle suit le potentiomètre.', help: 'Dans setup() : bras.attach(6); Dans loop() : bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);', done: follows },
    ],
    quiz: { q: 'Un gros servomoteur doit être alimenté…', options: ['par une alimentation à part, masses reliées', 'par une broche de sortie de la carte', 'sans masse commune'], answer: 0, why: 'La carte ne peut pas fournir son courant. La masse commune donne au signal sa référence.' },
  },
];

// Numéro de la première étape non réussie (steps.length : toutes réussies). Les étapes se valident dans l'ordre.
export function progress(m: Mission, c: Circuit): number {
  const i = m.steps.findIndex(s => !s.done(c)); return i < 0 ? m.steps.length : i;
}
