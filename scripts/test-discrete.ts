// Composants discrets du catalogue simulés : inductance, PNP, MOSFET N/P, JFET, IGBT, Zener, Schottky, TVS, thyristor, triac, diac.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makePart, type CatPart } from '../src/core/catalog';
import { LIB } from '../src/core/library';
import type { Circuit } from '../src/core/circuit';
import { simulate } from '../src/sim';
import { buildNetlist } from '../src/sim/netlist';
import { solveTransient, stepper } from '../src/sim/solver';

const cat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts] as CatPart[];
// parts : « V1=battery:9V », « Z1=ZENER:5V1 » (catalogue), « R1=resistor:1k » ; liens : « V1.+ R1.1, R1.2 GND.G »
function build(parts: string[], links: string): Circuit {
  let c: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 } as unknown as Circuit;
  for (const spec of parts) {
    const [label, rest] = spec.split('='); const [what, value] = rest.split(':'); const cp = cat.find(p => p.id === what);
    if (cp) { c = makePart(c, cp, [0, 0]); const p = c.parts[c.parts.length - 1]; p.label = label; if (value) p.props.value = value; }
    else c = { ...c, nextId: c.nextId + 1, parts: [...c.parts, { id: c.nextId, type: what, label, props: value ? { [LIB[what].prop]: value } : {}, views: { schematic: { at: [0, 0], rot: 0 } } } as any] };
  }
  const ref = (s: string) => { const [lab, pin] = s.split('.'); const p = c.parts.find(x => x.label === lab)!; const i = p.props.pins ? p.props.pins.split('|').indexOf(pin) + 1 : 0; return { part: p.id, pin: i > 0 ? String(i) : pin }; };
  c.wires = links.split(', ').map((l, i) => { const [from, to] = l.split(' ').map(ref); return { id: 100 + i, view: 'schematic', points: [[0, 0], [0, 0]], from, to } as any; });
  return c;
}
const V = (c: Circuit, label: string, pin: string, r = simulate(c)) => r.pinV[`${c.parts.find(p => p.label === label)!.id}.${pin}`];
const near = (x: number, y: number, tol: number, msg: string) => assert.ok(Math.abs(x - y) <= tol, `${msg} : ${x} ≠ ${y}`);
const pinOf = (c: Circuit, label: string, name: string) => String(c.parts.find(p => p.label === label)!.props.pins.split('|').indexOf(name) + 1);
const noWarn = (c: Circuit) => { const w = simulate(c).warnings.filter(x => /non simulée|singulier|non reliée|n'est pas reliée/.test(x)); assert.deepEqual(w, []); };

// Inductance : RL, τ = L/R = 100 µs ; courant final 100 mA
const rl = build(['V1=battery:10V', 'R1=resistor:100', 'L1=INDUCTOR:10mH', 'G=ground'], 'V1.+ R1.1, R1.2 L1.1, L1.2 G.G, V1.- G.G'); noWarn(rl);
near(simulate(rl).sol.iElem['L1'], 0.1, 1e-4, 'RL continu : bobine = court-circuit');
const nl = buildNetlist(rl); const run = stepper(nl, 1e-5); let s = run().sol; for (let i = 1; i < 10; i++) s = run().sol; near(s.iElem['L1'], 0.1 * (1 - Math.exp(-1)), 0.004, 'RL à t = τ');
for (let i = 0; i < 40; i++) s = run().sol; near(s.iElem['L1'], 0.1, 0.002, 'RL à 5τ');
solveTransient(nl, 1e-3);

// PNP en commutateur côté haut : base à la masse = passant, base au + = bloqué
const pnp = (base: string) => build(['V1=battery:9V', 'Q1=2N3906', 'R1=resistor:10k', 'R2=resistor:1k', 'G=ground'], `V1.+ Q1.E, Q1.B R1.1, R1.2 ${base}, Q1.C R2.1, R2.2 G.G, V1.- G.G${base === 'G.G' ? '' : ', V1.+ R1.2'}`.replace(', V1.+ R1.2', ''));
const on = pnp('G.G'); noWarn(on); near(V(on, 'Q1', pinOf(on, 'Q1', 'C')), 8.8, 0.3, 'PNP saturé : collecteur proche de 9 V');
const off = build(['V1=battery:9V', 'Q1=2N3906', 'R1=resistor:10k', 'R2=resistor:1k', 'G=ground'], 'V1.+ Q1.E, Q1.B R1.1, R1.2 V1.+, Q1.C R2.1, R2.2 G.G, V1.- G.G'); assert.ok(V(off, 'Q1', pinOf(off, 'Q1', 'C')) < 0.05, 'PNP bloqué');

// MOSFET N à 12 V : grille au + = conducteur (Vds faible) ; grille à la masse = ouvert
const nm = (gate: string) => build(['V1=battery:12V', 'Q1=IRLZ44N', 'R1=resistor:1k', 'R2=resistor:100', 'G=ground'], `V1.+ R2.1, R2.2 Q1.D, Q1.S G.G, Q1.G R1.1, R1.2 ${gate}, V1.- G.G`);
const n1 = nm('V1.+'); noWarn(n1); assert.ok(V(n1, 'Q1', pinOf(n1, 'Q1', 'D')) < 0.3, 'NMOS passant'); near(V(nm('G.G'), 'Q1', '2'), 12, 0.01, 'NMOS bloqué');
// MOSFET P côté haut : source au +, grille à la masse = la charge reçoit presque 12 V
const pm = (gate: string) => build(['V1=battery:12V', 'Q1=IRF9540N', 'R1=resistor:1k', 'R2=resistor:100', 'G=ground'], `V1.+ Q1.S, Q1.D R2.1, R2.2 G.G, Q1.G R1.1, R1.2 ${gate}, V1.- G.G`);
const p1 = pm('G.G'); noWarn(p1); assert.ok(V(p1, 'R2', '1') > 11, `PMOS passant ${V(p1, 'R2', '1')}`); assert.ok(V(pm('V1.+'), 'R2', '1') < 0.01, 'PMOS bloqué');
// JFET : Vgs = 0, courant ≈ Idss (10 mA)
const jf = build(['V1=battery:12V', 'Q1=J201', 'R1=resistor:470', 'G=ground'], 'V1.+ R1.1, R1.2 Q1.D, Q1.S G.G, Q1.G G.G, V1.- G.G'); noWarn(jf);
const id = (12 - V(jf, 'Q1', pinOf(jf, 'Q1', 'D'))) / 470; assert.ok(id > 0.009 && id < 0.013, `JFET Idss ${id}`);
// IGBT : passant = chute d'environ 1 V, bloqué = 12 V
const ig = (gate: string) => build(['V1=battery:12V', 'Q1=IGBT', 'R1=resistor:1k', 'R2=resistor:100', 'G=ground'], `V1.+ R2.1, R2.2 Q1.C, Q1.E G.G, Q1.G R1.1, R1.2 ${gate}, V1.- G.G`);
const i1 = ig('V1.+'); noWarn(i1); const vc = V(i1, 'Q1', pinOf(i1, 'Q1', 'C')); assert.ok(vc > 0.5 && vc < 1.6, `IGBT passant ${vc}`); near(V(ig('G.G'), 'Q1', '2'), 12, 0.01, 'IGBT bloqué');

// Zener 5,1 V en inverse, Schottky et TVS
const zn = build(['V1=battery:12V', 'R1=resistor:1k', 'Z1=ZENER:5V1', 'G=ground'], 'V1.+ R1.1, R1.2 Z1.K, Z1.A G.G, V1.- G.G'); noWarn(zn); near(V(zn, 'Z1', '2'), 5.1, 0.25, 'Zener en inverse');
const zf = build(['V1=battery:12V', 'R1=resistor:1k', 'Z1=ZENER:5V1', 'G=ground'], 'V1.+ R1.1, R1.2 Z1.A, Z1.K G.G, V1.- G.G'); near(V(zf, 'Z1', '1'), 0.7, 0.15, 'Zener en direct');
const sc = build(['V1=battery:5V', 'R1=resistor:1k', 'D1=1N5819', 'G=ground'], 'V1.+ R1.1, R1.2 D1.A, D1.K G.G, V1.- G.G'); const vs = V(sc, 'D1', '1'); assert.ok(vs > 0.15 && vs < 0.4, `Schottky ${vs}`);
const tv = (pn: string, k: string, a: string) => build(['V1=battery:20V', 'R1=resistor:1k', `T1=${pn}:SMAJ12A`, 'G=ground'], `V1.+ R1.1, R1.2 T1.${k}, T1.${a} G.G, V1.- G.G`);
near(V(tv('TVS-UNI', 'K', 'A'), 'T1', '2'), 13.4, 0.4, 'TVS unidirectionnel');
const tb = tv('TVS-BI', '1', '2'); near(V(tb, 'T1', '1'), 13.4, 0.4, 'TVS bidirectionnel (sens +)');

// Thyristor : s'amorce par la gâchette et reste passant quand le bouton est relâché
const scr = build(['V1=battery:12V', 'R1=resistor:100', 'Q1=BT169', 'R2=resistor:1k', 'SW1=button', 'G=ground'], 'V1.+ R1.1, R1.2 Q1.A, Q1.K G.G, V1.+ SW1.1, SW1.2 R2.1, R2.2 Q1.G, V1.- G.G'); noWarn(scr);
const nls = buildNetlist(scr), sw = scr.parts.find(p => p.label === 'SW1')!.id, step = stepper(nls, 1e-4);
const vA = () => step.length; void vA;
let r = step(); const an = nls.pinNode.get(`${scr.parts.find(p => p.label === 'Q1')!.id}.${pinOf(scr, 'Q1', 'A')}`)!;
assert.ok(r.sol.v[an] > 11.9, 'SCR bloqué au repos');
for (let i = 0; i < 3; i++) r = step(new Set([sw])); assert.ok(r.sol.v[an] < 2, `SCR amorcé ${r.sol.v[an]}`);
for (let i = 0; i < 3; i++) r = step(); assert.ok(r.sol.v[an] < 2, 'SCR reste passant (verrouillage)');
// triac : conduit dans les deux sens (MT2 positif puis négatif par rapport à MT1)
const tri = (rev: boolean) => build(['V1=battery:12V', 'R1=resistor:100', 'Q1=BT136', 'R2=resistor:1k', 'SW1=button', 'G=ground'], rev ? 'V1.+ Q1.MT1, V1.- R1.1, R1.2 Q1.MT2, V1.- G.G, SW1.1 V1.+, SW1.2 R2.1, R2.2 Q1.G' : 'V1.+ R1.1, R1.2 Q1.MT2, Q1.MT1 G.G, V1.+ SW1.1, SW1.2 R2.1, R2.2 Q1.G, V1.- G.G');
for (const rev of [false, true]) { const c = tri(rev); noWarn(c); const q = c.parts.find(p => p.label === 'Q1')!.id, w = buildNetlist(c), st = stepper(w, 1e-4), sid = c.parts.find(p => p.label === 'SW1')!.id; const m2 = w.pinNode.get(`${q}.${pinOf(c, 'Q1', 'MT2')}`)!;
  let x = st(); const open = Math.abs(x.sol.v[m2]); for (let i = 0; i < 3; i++) x = st(new Set([sid])); const closed = Math.abs(x.sol.v[m2]); assert.ok(closed < open - 5 || (rev ? closed < 2 : closed < 2), `triac ${rev ? 'inverse' : 'direct'} : ${open} → ${closed}`); }
// diac : bloqué sous 32 V (tension à vide), conducteur au-delà
const dc = (volts: string) => build([`V1=battery:${volts}`, 'R1=resistor:1k', 'D1=DIAC', 'R2=resistor:1k', 'G=ground'], 'V1.+ R1.1, R1.2 D1.MT1, D1.MT2 R2.1, R2.2 G.G, V1.- G.G');
assert.ok(Math.abs(V(dc('20V'), 'R2', '1')) < 0.01, 'diac bloqué à 20 V'); assert.ok(V(dc('50V'), 'R2', '1') > 20, 'diac passant à 50 V (claquage à 32 V)');

// pièces passives du catalogue : résistance, condensateur, ferrite
const dv = build(['V1=battery:10V', 'R1=R-FILM:10k', 'R2=R-SMD:10k', 'B1=FERRITE-BEAD', 'G=ground'], 'V1.+ R1.1, R1.2 R2.1, R2.2 B1.1, B1.2 G.G, V1.- G.G'); noWarn(dv); near(V(dv, 'R2', '1'), 5, 0.01, 'diviseur de pièces du catalogue');
console.log('composants discrets : OK');
