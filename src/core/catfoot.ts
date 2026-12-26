// Empreintes traversantes des pièces du catalogue. On n'en donne une que si la géométrie et l'ordre des pattes sont sûrs :
// une pièce absente de la carte se voit, des pattes croisées se découvrent après fabrication.
// Le code choisi est enregistré dans la pièce (props.fp) : un .dez se relit sans le catalogue.
import type { FP } from './pcb';

type Pt = [number, number];
type Src = { id: string; n: string[]; p?: string[]; sym?: string };

// Boîtiers à 3 pattes (TO-92, TO-220) : noms des broches dans l'ordre physique, face marquée vers soi, de gauche à droite.
// L'ordre du catalogue est celui du schéma, pas forcément celui du boîtier.
const TO92: Record<string, string> = { BC557: 'C B E', BC337: 'C B E', BC517: 'C B E', '2N3906': 'E B C', '2N7000': 'S G D', LM35: '+VS VOUT GND', DS18B20: 'GND DQ VDD', TL431: 'REF ANODE CATHODE', A3144: 'VCC GND OUT' };
const TO220: Record<string, string> = { TIP31C: 'B C E', TIP32C: 'B C E', TIP120: 'B C E', TIP127: 'B C E', IRF540N: 'G D S', IRLZ44N: 'G D S', IRF9540N: 'G D S', IGBT: 'G C E', BT136: 'MT1 MT2 G',
  LM317: 'ADJ OUT IN', LM337: 'ADJ IN OUT', L7805: 'IN GND OUT', L7905: 'GND IN OUT', LM2940: 'IN GND OUT', MBR20100: 'A1 K A2' };

// deux pattes : [écart en mils, forme, largeur ou rayon, profondeur, hauteur mm, perçage, repère]
type Two = [pitch: number, kind: 'r' | 'c', a: number, b: number, h: number, drill?: number, pol?: 'plus' | 'band'];
const TWO: Record<string, Two> = {
  axial: [400, 'r', 300, 90, 3.2], do35: [300, 'r', 160, 80, 2.5], do41: [400, 'r', 210, 110, 3.4, 40], do201: [600, 'r', 380, 210, 6, 55], led5: [100, 'c', 120, 0, 8.8],
  film: [200, 'r', 300, 120, 9], x2: [600, 'r', 720, 280, 14, 40], disc: [200, 'r', 340, 140, 10], y2: [400, 'r', 460, 200, 12, 40],
  el5: [100, 'c', 125, 0, 11], el8: [150, 'c', 165, 0, 13], el10: [200, 'c', 200, 0, 18], el16: [300, 'c', 320, 0, 27, 40],
  hc49: [200, 'r', 440, 190, 11], ldr: [140, 'c', 110, 0, 3], fuse520: [890, 'r', 980, 360, 10, 55],
};
const ELEC: Record<string, string> = { 'CE-1uF-50V': 'el5', 'CE-10uF-50V': 'el5', 'CE-47uF-35V': 'el5', 'CE-100uF-25V': 'el8', 'CE-220uF-25V': 'el8', 'CE-470uF-25V': 'el10', 'CE-1000uF-16V': 'el10', 'CE-2200uF-35V': 'el16', 'CE-4700uF-25V': 'el16' };

function twoLead(p: Src): string | undefined {
  const has = (s: string) => p.p?.includes(s);
  const code = ELEC[p.id] ?? (p.id === 'CAP-X2' ? 'x2' : p.id === 'CAP-Y2' ? 'y2' : p.id === 'FUSE' || p.id === 'FUSE-HOLDER' ? 'fuse520'
    : has('DO-201') ? 'do201' : has('DO-41') ? 'do41' : has('DO-35') ? 'do35' : has('5mm') ? (p.sym === 'ldr' ? 'ldr' : 'led5')
    : has('HC-49') ? 'hc49' : has('axial') ? 'axial' : has('disc') ? 'disc' : has('radial') ? (p.sym === 'capp' ? 'el8' : p.sym === 'cap' ? 'film' : 'disc') : undefined);
  const pol = p.sym === 'capp' ? '+plus' : ['dio', 'sch', 'zen', 'pd', 'led'].includes(p.sym ?? '') || p.id === 'TVS-UNI' ? '+band' : '';
  return code && code + pol;
}

export function fpCode(p: Src): string | undefined {
  const n = p.n.length, has = (s: string) => p.p?.includes(s);
  const to = TO92[p.id] ? ['to92', TO92[p.id]] : TO220[p.id] ? ['to220', TO220[p.id]] : undefined;
  if (to) { const order = to[1].split(' ').map(name => p.n.indexOf(name) + 1); return order.length === n && order.every(i => i > 0) ? `${to[0]}:${order.join(',')}` : undefined; }
  if (p.sym === 'ind') return undefined; // bobines : traitées à part (INDUCTOR)
  if (n === 2 && p.id.startsWith('TERMINAL') || n === 3 && p.id.startsWith('TERMINAL')) return has('5.08mm') ? 'term' : undefined;
  if (/^HDR-1X|^JST-(PH|XH)/.test(p.id)) return has('2.54mm') || has('2.5mm') ? 'row' : undefined; // JST PH (2 mm) : pas d'empreinte sûre ici
  if (/^HDR-2X/.test(p.id)) return 'rows';
  if (n === 2) return twoLead(p);
  if (p.p?.some(q => q === `DIP-${n}`) && !p.sym && n >= 6) return 'dip'; // les DIP-4 (pont, optocoupleur) n'ont pas l'ordre des noms du catalogue
  // modules à barrette : petits seulement ; les convertisseurs et relais statiques ont leurs cosses aux coins
  if (has('module') && n <= 5 && !p.n.some(x => /^(VIN\+|LOAD)/.test(x))) return 'row';
  return undefined;
}

const line = (xs: number[], keys: number[], y = 0): [string, Pt][] => keys.map((k, i) => [String(k), [xs[i], y]]);
const centred = (n: number, pitch: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch);
const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export function footprint(code: string, n: number): FP | undefined {
  const [kind, arg] = code.split(':');
  if (kind === 'to92' || kind === 'to220') {
    const big = kind === 'to220';
    return { pads: Object.fromEntries(line(centred(3, 100), arg.split(',').map(Number))), drill: big ? 47 : undefined, h: big ? 19 : 5.6,
      body: { kind: 'rect', w: big ? 410 : 300, h: 180 }, mark: [[big ? -205 : -150, 60], [big ? 205 : 150, 60]] };
  }
  if (kind === 'dip') {
    const h = n / 2, row = n > 28 ? 600 : 300, xs = centred(h, 100);
    return { pads: Object.fromEntries([...line(xs, seq(h), row / 2), ...line([...xs].reverse(), seq(h).map(i => i + h), -row / 2)]), h: 4.6,
      body: { kind: 'rect', w: h * 100, h: row - 80 }, mark: [[-h * 50, -35], [-h * 50 + 30, -25], [-h * 50 + 40, 0], [-h * 50 + 30, 25], [-h * 50, 35]] };
  }
  if (kind === 'row' || kind === 'term') {
    const term = kind === 'term', pitch = term ? 200 : 100;
    return { pads: Object.fromEntries(line(centred(n, pitch), seq(n))), d: term ? 90 : undefined, drill: term ? 52 : 40, h: 11.5,
      body: { kind: 'rect', w: n * pitch, h: term ? 320 : 100 }, mark: [[-n * pitch / 2, -50], [-n * pitch / 2, 50]] };
  }
  if (kind === 'rows') { // 2 × N : broches impaires en bas, paires en haut
    const xs = centred(n / 2, 100);
    return { pads: Object.fromEntries([...line(xs, seq(n / 2).map(i => 2 * i - 1), 50), ...line(xs, seq(n / 2).map(i => 2 * i), -50)]), drill: 40, h: 11.5,
      body: { kind: 'rect', w: n * 50, h: 200 }, mark: [[-n * 25, 0], [-n * 25, 100]] };
  }
  const [name, pol] = code.split('+'), t = TWO[name]; if (!t) return undefined;
  const [pitch, shape, a, b, h, drill, ] = t;
  return { pads: { '1': [-pitch / 2, 0], '2': [pitch / 2, 0] }, drill, d: drill && drill > 45 ? 100 : undefined, h, pol: pol as FP['pol'],
    body: shape === 'r' ? { kind: 'rect', w: a, h: b } : { kind: 'circle', r: a } };
}
