// Catalogue de brochages : fichier généré valide, pièce ajoutée au schéma, enregistrée dans le .dez, relue sans le catalogue, non simulée.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addPart, parseDez, serialize, type Circuit } from '../src/core/circuit';
import { LIB } from '../src/core/library';
import { layout, makePart, pinName, search, typeOf, type CatPart } from '../src/core/catalog';
import { searchActions, searchCircuits, searchVideos } from '../src/learn/psearch';
import { PROJECTS } from '../src/learn/projects';
import { cleanRequest, didYouMean, issueUrl, lookupLinks, packages, query, REPO, suggest, valueHint, type Filters } from '../src/core/catsearch';
import { drc, FOOT, hasFoot } from '../src/core/pcb';
import { onBreadboard } from '../src/core/breadboard';
import { buildNetlist } from '../src/sim/netlist';
import { exportKicadSch } from '../src/export/kicad';
import { exportWokwi } from '../src/core/wokwi';

const base: CatPart[] = JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts;
const extra: CatPart[] = JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts;
const seen = new Set(base.map(p => p.id.toLowerCase())); const list: CatPart[] = [...base, ...extra.filter(p => !seen.has(p.id.toLowerCase()))]; // comme loadCatalog()
assert.ok(list.length >= 500, `${list.length} brochages`);
assert.equal(new Set(list.map(p => p.id.toLowerCase())).size, list.length, 'identifiants uniques');
assert.equal(new Set(extra.map(p => p.id.toLowerCase())).size, extra.length, 'identifiants uniques (extra)');
for (const p of list) { assert.ok(p.n.length >= 2 && p.n.every(Boolean), p.id); assert.ok(p.t && p.c, p.id); }

// recherche : numéro, alias, catégorie, sans accent ni casse
assert.ok(search(list, '74hc595').some(p => p.id === '74HC595'));
assert.ok(search(list, 'lm2904').some(p => p.id === 'LM358'), 'alias');
for (const id of ['aop-inverting', 'aop-summing', 'aop-comparator', 'aop-integrator']) { // projets AOP traduits dans les 7 langues, même structure
  const p = PROJECTS.find(x => x.id === id)!;
  for (const l of ['de', 'es', 'pt', 'sw', 'ar'] as const) { const x = p.t[l]; assert.ok(x, `${id} ${l}`); assert.equal(x.steps.length, p.t.en.steps.length, `${id} ${l} : étapes`); assert.equal(x.concepts.length, p.t.en.concepts.length, `${id} ${l} : notions`); assert.ok(x.title && x.goal && x.observe && x.pitfalls && x.next && x.parts.length, `${id} ${l} : champs`); }
}
for (const q of ['OPV','amplificador operacional', 'AmpOp', 'Kipaza-op', 'مضخم عمليات']) assert.ok(search(list, q).some(p => p.id === 'OPAMP'), `AOP : ${q}`);
for (const q of ['Komparator', 'comparador', 'kilinganishi', 'مقارن']) assert.ok(search(list, q).some(p => p.id.toLowerCase() === 'lm393'), `comparateur : ${q}`);
assert.ok(search(list, 'ssd1306').length >= 1);
assert.equal(search(list, 'zzzz-inconnu').length, 0);

// 74HC595 : 16 broches, bien nommées
const hc = list.find(p => p.id === '74HC595')!; assert.equal(hc.n.length, 16); assert.ok(hc.n.includes('SRCLK') || hc.n.includes('SHCP') || hc.n.some(n => /SH/.test(n)), hc.n.join(' '));

// disposition : 1..N, moitié gauche (de haut en bas), moitié droite (de bas en haut) ; toutes les broches sur la grille de 100 mils
for (const n of [2, 3, 8, 14, 16, 28]) {
  const l = layout(n); assert.equal(Object.keys(l).length, n);
  for (const [x, y] of Object.values(l)) { assert.ok(Math.abs(x) === 200 && y % 100 === 0, `${n} : ${x},${y}`); }
  assert.equal(new Set(Object.values(l).map(([x, y]) => `${x},${y}`)).size, n, `${n} : positions distinctes`);
}
assert.deepEqual(layout(8)['1'], [-200, -100]); assert.deepEqual(layout(8)['5'], [200, 200]); assert.deepEqual(layout(8)['8'], [200, -100]); // comme le DIP-8 de l'application

// ajout au schéma, câblage d'une broche, aller-retour .dez dans un « nouveau processus » (LIB vidée du type)
let c: Circuit = { format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 };
c = makePart(c, hc, [0, 0]); c = makePart(c, hc, [800, 0]);
assert.deepEqual(c.parts.map(p => p.label), ['U1', 'U2']);
const type = typeOf('74HC595'); assert.equal(c.parts[0].type, type); assert.equal(LIB[type].kind, 'P');
assert.equal(pinName(c.parts[0], '1'), hc.n[0]);
const text = serialize(c); delete LIB[type];
const back = parseDez(text); assert.ok(LIB[type], 'restauré sans réseau'); assert.equal(Object.keys(LIB[type].pins).length, 16); assert.equal(back.parts.length, 2);

// pièce non simulée : prévenue dans la simulation, posable sur la plaque, ignorée par les exports sans les casser
assert.equal(onBreadboard(back.parts[0]), true);
const warn = buildNetlist(back).warnings.join('\n'); assert.match(warn, /74HC595.*non simulée/);
assert.doesNotThrow(() => exportKicadSch(back)); assert.doesNotThrow(() => exportWokwi(addPart(back, 'uno', 'B1')));

// --- recherche : synonymes français/anglais, plusieurs mots, filtres, suggestions
const ids = (q: string, f: Filters = {}) => query(list, q, f, 60).map(p => p.id);
assert.ok(ids('bobine').some(i => i.startsWith('L-POWER')) && ids('bobine').includes('INDUCTOR'), 'bobine → inductances');
assert.equal(valueHint('inductor 33uh'), '33µh'); assert.equal(valueHint('condensateur 100 nF'), '100nF'); assert.equal(valueHint('ne555'), ''); assert.equal(valueHint('7805'), ''); assert.equal(valueHint('res 4k7'), '4k7');
assert.ok(ids('inductor 33uh').includes('INDUCTOR') && ids('self').includes('INDUCTOR'));
assert.ok(ids('ampli classe d').includes('PAM8403') && ids('class d amplifier').includes('TPA3116D2'), 'amplificateur classe D');
assert.ok(ids('buck').includes('LM2596') && ids('abaisseur').includes('MP1584') && ids('boost').includes('MT3608'), 'convertisseurs');
assert.ok(ids('supercondensateur').includes('CAP-SUPER') && ids('supercap').includes('CAP-SUPER-2V7'), 'supercondensateurs');
assert.ok(ids('condensateur electrolytique').includes('CAP-ELEC') && ids('condensateur ceramique').includes('CAP-MLCC') && ids('tantale').includes('CAP-TANTALUM'));
assert.ok(ids('schottky').includes('1N5822') && ids('ams1117').includes('AMS1117-3.3') && ids('lm2904')[0] === 'LM358');
assert.equal(query(list, 'LM2596', {}, 5)[0].id, 'LM2596', 'le numéro exact passe en premier');
assert.ok(ids('sda').length > 5, 'recherche aussi dans les noms de broches');
assert.equal(ids('zzzz-inconnu').length, 0);
assert.ok(ids('', { cat: 'Capacitors' }).length >= 30 && ids('', { cat: 'Capacitors' }).every(i => list.find(p => p.id === i)!.c === 'Capacitors'));
assert.ok(ids('', { pins: 'le3' }).every(i => list.find(p => p.id === i)!.n.length <= 3) && ids('', { pkg: 'TO-220' }).includes('LM317'));
assert.ok(packages(list).includes('TO-220') && packages(list).includes('SOIC'));
assert.ok(didYouMean(list, 'inductr').includes('inductor') && didYouMean(list, 'lm2569').includes('lm2596'), 'fautes de frappe');
assert.ok(suggest(list, 'lm25').some(i => i.startsWith('LM25')));

// --- symboles des pièces discrètes : 2 broches en ligne, transistors comme le NPN, valeur proposée enregistrée et relue
const ind = list.find(p => p.id === 'INDUCTOR')!; assert.equal(ind.sym, 'ind');
for (const p of extra.filter(x => x.sym)) { const need = p.sym === 'opamp' ? 5 : p.sym === 'xfmr' ? 4 : ['npn', 'pnp', 'nmos', 'pmos', 'njf', 'pjf', 'igbt', 'scr', 'triac'].includes(p.sym!) ? 3 : 2; assert.equal(p.n.length, need, `${p.id} : symbole ${p.sym}`); }
let d: Circuit = { format: 'electronmouvement', version: 1, title: 'buck', parts: [], wires: [], nextId: 1 };
d = makePart(d, list.find(p => p.id === 'LM2596')!, [0, 0]); d = makePart(d, ind, [600, 0]); d = makePart(d, list.find(p => p.id === 'IRLZ44N')!, [1200, 0]); d = makePart(d, list.find(p => p.id === 'IRLZ44N')!, [1800, 0]);
assert.deepEqual(d.parts.map(p => p.label), ['U1', 'L1', 'Q1', 'Q2']); assert.equal(d.parts[1].props.value, '10µH');
assert.deepEqual(LIB[d.parts[1].type].pins, { '1': [-200, 0], '2': [200, 0] }); assert.deepEqual(LIB[d.parts[2].type].pins['2'], [100, -200]);
const saved = serialize(d); delete LIB[d.parts[1].type]; delete LIB[d.parts[2].type]; const again = parseDez(saved);
assert.equal(LIB[again.parts[1].type].sym, 'ind'); assert.equal(LIB[again.parts[1].type].prop, 'value'); assert.equal(LIB[again.parts[2].type].sym, 'nmos');
assert.doesNotThrow(() => exportKicadSch(again)); assert.doesNotMatch(buildNetlist(again).warnings.join('\n'), /non simulée/); // LM2596, bobine et MOSFET sont désormais simulés

// --- pièce introuvable : liens fiables (HTTPS, requête encodée), fiche de demande propre, lien GitHub prérempli
const links = lookupLinks('TPA3255 & co/é'); assert.ok(links.length >= 5 && links.every(l => l.url.startsWith('https://') && !/\s|[&]co/.test(l.url.split('?')[1] ?? '')));
assert.ok(links.some(l => l.id === 'octopart') && links.some(l => l.id === 'snapeda') && links.some(l => l.id === 'wikipedia'));
const rq = cleanRequest({ id: ' XYZ123 ', t: '', pins: 'VIN, OUT;GND  FB', ds: 'javascript:alert(1)', p: 'SOIC-8, DIP-8' })!;
assert.deepEqual(rq.n, ['VIN', 'OUT', 'GND', 'FB']); assert.equal(rq.id, 'XYZ123'); assert.equal(rq.t, 'XYZ123'); assert.equal(rq.ds, undefined, 'seuls les liens https sont gardés'); assert.deepEqual(rq.p, ['SOIC-8', 'DIP-8']);
assert.equal(cleanRequest({ id: '  ' }), null);
const iu = issueUrl(rq); assert.ok(iu.startsWith(REPO + '/issues/new?title=') && decodeURIComponent(iu).includes('"VIN"'));
assert.doesNotThrow(() => makePart({ format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 }, rq, [0, 0]), 'une demande se pose telle quelle');
// --- circuits complets (projets guidés) dans la même recherche
const hits = (q: string, l: 'fr' | 'en' = 'fr') => searchCircuits(PROJECTS, q, l).map(h => h.id);
assert.ok(hits('555').includes('ne555') && hits('clignoter').length >= 1 && hits('relais').includes('relay'), 'projets trouvés par nom ou thème');
assert.ok(hits('servo').includes('uno-servo') && hits('led', 'en').includes('led-ohm') && hits('transistor moteur').includes('npn-motor'));
assert.deepEqual(hits(''), []); assert.deepEqual(hits('zzzz-inconnu'), []);
const acts = (q: string, l: 'fr' | 'en' = 'fr') => searchActions(q, l).map(h => `${h.kind}:${h.id}`);
assert.ok(acts('555').includes('example:555') && acts('relais').includes('example:relay') && acts('esp32').includes('example:esp32'), 'exemples trouvés');
assert.ok(acts('servomoteur').includes('mission:servo') && acts('doorbell', 'en').includes('mission:doorbell') && acts('transistor').includes('mission:npn'), 'missions trouvées');
assert.deepEqual(acts('relais').filter(a => a.startsWith('example')), ['example:relay'], 'relais : un seul exemple');
assert.ok(acts('inverseur').includes('example:aop-inv') && acts('additionneur').includes('example:aop-sum') && acts('integrator', 'en').includes('example:aop-int') && acts('comparateur').includes('example:aop-cmp'), 'montages AOP trouvés');
const vids = (q: string, d: string) => searchVideos(q, new Date(d + 'T12:00:00Z')).map(v => v.id);
assert.ok(vids('resistance', '2026-12-21').includes('resistance') && vids('capacitor', '2026-12-21').includes('condensateur'), 'vidéos déjà publiées trouvées');
assert.deepEqual(vids('aop', '2026-12-21'), [], 'vidéo pas encore publiée : aucun lien'); assert.ok(vids('aop', '2027-04-05').includes('aop') && vids('opamp', '2027-04-06').includes('aop'));
assert.ok(searchVideos('resistance', new Date('2026-12-21T12:00:00Z'))[0].short?.startsWith('https://youtube.com/shorts/')); assert.deepEqual(searchVideos('', new Date()), []);
assert.deepEqual(acts(''), []); assert.deepEqual(acts('zzzz-inconnu'), []);
// empreintes : pastilles = broches, sans chevauchement, ordre physique des boîtiers à 3 pattes
{ const empty: Circuit = { format: 'electronmouvement', version: 1, title: '', parts: [], wires: [], nextId: 1 }; let done = 0;
  const at = (id: string) => { const c = makePart(empty, list.find(p => p.id === id)!, [0, 0]); return { p: c.parts[0], f: FOOT[c.parts[0].type] }; };
  for (const cp of list) { const { p, f } = at(cp.id); if (!f) continue; done++;
    assert.deepEqual(Object.keys(f.pads).sort(), Object.keys(LIB[p.type].pins).sort(), cp.id + ' : pastilles ≠ broches');
    const q = Object.values(f.pads); for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) assert.ok(Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1]) >= (f.d ?? 60) + 8, cp.id + ' : pastilles trop proches'); }
  const order = (id: string) => { const { f } = at(id), names = list.find(p => p.id === id)!.n; return Object.entries(f.pads).sort((a, b) => a[1][0] - b[1][0]).map(([k]) => names[+k - 1]).join(' '); };
  assert.equal(order('2N3906'), 'E B C'); assert.equal(order('L7805'), 'IN GND OUT'); assert.equal(order('LM317'), 'ADJ OUT IN'); assert.equal(order('2N7000'), 'S G D');
  assert.deepEqual(at('LM358').f.pads['1'], [-150, 150]); assert.deepEqual(at('LM358').f.pads['8'], [-150, -150]);
  assert.equal(at('2N2222A').f, undefined, 'brochage variable : pas d\'empreinte'); assert.equal(at('R-SMD').f, undefined, 'CMS : pas d\'empreinte');
  console.log(`empreintes : ${done} pièces du catalogue`); }
// pièce sans empreinte : la vérification la nomme au lieu de l'oublier ; la masse n'est pas une pièce
{ const c = makePart({ format: 'electronmouvement', version: 1, title: '', parts: [{ id: 1, type: 'ground', label: 'GND1', props: {}, views: {} }], wires: [], nextId: 2 }, list.find(p => p.id === 'R-SMD')!, [0, 0]);
  assert.deepEqual(drc(c), [c.parts[1].label + ' : sans empreinte, absente de la carte.']); }
// bobines : une empreinte, sinon la carte exportée serait incomplète
{ const coils = list.filter(p => p.sym === 'ind' && p.n.length === 2); assert.ok(coils.length, 'des bobines au catalogue');
  for (const p of coils) assert.ok(hasFoot(makePart({ format: 'electronmouvement', version: 1, title: '', parts: [], wires: [], nextId: 1 }, p, [0, 0]).parts[0]), p.id + ' sans empreinte'); }
console.log(`catalogue : ${list.length} brochages, OK`);
