// Plaque d'essai étendue : tailles, plaque cuivrée, générateur, multimètre (Ω, diode), spectre CEM, comparaison des supports.
import assert from 'node:assert/strict';
import { SIZES, autoPlace, autoWire, compare, deriveFromBoard, holeAt, pinAtHole, strip, syncBoard } from '../src/core/breadboard';
import { LIMITS, analyze, decoupling, leak, limitAt, lines, report, spectrum, trace, zPdn } from '../src/core/emc';
import { GEAR } from '../src/core/emcgear';
import { sample555 } from '../src/core/sample555';
import { buildNetlist, diodeModel } from '../src/sim/netlist';
import { capture, column, diodeTest, resistance, withBench } from '../src/sim/capture';

// tailles : 17, 30, 63 et 126 colonnes
syncBoard({ bench: { size: 'mini' } }); assert.equal(holeAt(1600, 300), '16:a'); assert.equal(holeAt(1700, 300), null);
syncBoard({ bench: { size: 'xl' } }); assert.equal(holeAt(12500, 300), '125:a'); assert.equal(SIZES.full * 10 + 200, 830);
// plaque cuivrée : chaque plot est isolé, les deux rails − forment le plan de masse
syncBoard({ bench: { sub: 'cu' } }); assert.notEqual(strip('5:b'), strip('5:e')); assert.equal(strip('2:T-'), strip('9:B-')); assert.notEqual(strip('2:T+'), strip('2:T-'));
syncBoard({ bench: { sub: 'bb' } }); assert.equal(strip('5:b'), strip('5:e')); assert.notEqual(strip('2:T-'), strip('9:B-'));

// l'exemple 555 se place et se câble aussi sur la plaque cuivrée et sur la plaque géante, et simule de la même façon
for (const bench of [{}, { sub: 'cu' }, { size: 'full' }, { size: 'xl', sub: 'cu' }, { size: 'mini' }]) {
  let c = { ...sample555(), bench }; c.parts = c.parts.map(p => ({ ...p, views: { schematic: p.views.schematic } }));
  const pl = autoPlace(c); c = pl.circuit; const w = autoWire(c); c = w.circuit;
  console.log(JSON.stringify(bench), 'avertissements', pl.warnings.length + w.warnings.length, 'écarts', compare(c).length);
  if (bench.size !== 'mini') { assert.deepEqual(pl.warnings.concat(w.warnings), []); assert.deepEqual(compare(c), []); }
}

// générateur + sonde + capture
const c0 = sample555(); const nl = buildNetlist(deriveFromBoard(c0)); const bat = c0.parts.find(p => p.type === 'battery')!;
const run = withBench(nl, { probes: [{ node: nl.pinNode.get(`${bat.id}.+`)!, x10: true }] });
let cap = capture(run, 2e-2, 600, 300), supply = analyze(cap.t, cap.i[bat.label], 1e-7); for (const T of [2e-1, 2, 20]) { if (supply.f0 * (T / 10) >= 3) break; cap = capture(run, T, 600, 300); supply = analyze(cap.t, cap.i[bat.label], 1e-7); }
const _x = 0; void _x; void 0; const supply2 = supply;
console.log('courant pile : f0', supply.f0, 'pp', supply.pp); assert.ok(supply.f0 > 0 && supply.pp > 1e-4, 'le 555 découpe le courant de la pile');
// générateur sinus 1 kHz sur le + de la pile à travers 50 Ω : on le retrouve sur le nœud
const withGen = withBench(nl, { gen: { node: nl.pinNode.get(`${c0.parts.find(p => p.label === 'R1')!.id}.1`)!, g: { wave: 'sine', f: 1000, amp: 1, off: 0, tr: 0 } } });
const g = capture(withGen, 5e-3, 500, 250); const gs = analyze(g.t, column(g, nl.pinNode.get(`${c0.parts.find(p => p.label === 'R1')!.id}.1`)!));
console.log('générateur : f0', gs.f0, 'sinus', gs.sine); assert.ok(Math.abs(gs.f0 - 1000) < 40 && gs.sine, 'sinus de 1 kHz reconnu');
// multimètre hors tension
const r1 = c0.parts.find(p => p.label === 'R1')!; const rr = resistance(nl, nl.pinNode.get(`${r1.id}.1`)!, nl.pinNode.get(`${r1.id}.2`)!); console.log('R1 mesurée', rr);
assert.ok(rr > 0 && rr < 1e7, 'résistance mesurée');
// diode isolée (en circuit, les chemins parallèles faussent la mesure, comme avec un vrai multimètre)
const one = { nodes: 2, elements: [{ kind: 'D' as const, label: 'D', partId: 1, a: 1, b: 0, value: 0, model: diodeModel('led', 'Red') }], relays: [], gates: [], opamps: [], bjts: [], fets: [], thys: [], switches: [], timers: [], pinNode: new Map(), warnings: [] };
const vf = diodeTest(one, 1, 0), vr = diodeTest(one, 0, 1); console.log('LED', vf, vr); assert.ok(vf > 1.2 && vf < 2.6 && vr > 2.9, 'sens direct / inverse');
// FFT et limites
const sig = Array.from({ length: 500 }, (_, i) => Math.sin(2 * Math.PI * 10 * i / 500)); const sp = spectrum(Array.from({ length: 500 }, (_, i) => i / 500), sig); const top = sp.reduce((a, b) => b.v > a.v ? b : a);
assert.ok(Math.abs(top.f - 10) < 1.5 && Math.abs(top.v - Math.SQRT1_2) < 0.15, 'FFT : raie à 10 Hz');
assert.equal(limitAt(LIMITS[0].qp, 0.15), 66); assert.ok(Math.abs(limitAt(LIMITS[0].qp, 0.3)! - 60.2) < 1); assert.equal(limitAt(LIMITS[0].qp, 10), 60);
// supports : la plaque cuivrée tient mieux l'alimentation en haute fréquence que la plaque à bandes
const placed = autoWire(autoPlace(c0).circuit).circuit; const d = decoupling(placed); console.log('découplage', d);
const bb = report(placed, 'bb'), cu = report(placed, 'cu'); console.log('boucle', bb.loopL, cu.loopL, 'z100', bb.z100, cu.z100, 'srf', bb.fsr, cu.fsr);
assert.ok(cu.loopL < bb.loopL && cu.z100 < bb.z100 && (cu.fsr ?? 0) >= (bb.fsr ?? 0), 'plaque cuivrée : boucle plus courte, meilleur découplage');
assert.ok(leak(d.caps, 'cu', 30e6) <= leak(d.caps, 'bb', 30e6), 'fuite vers le réseau plus faible sur cuivre');
const L = lines(supply, 20e-9, 30e6, f => 50 * leak(d.caps, 'bb', f), 150e3, 9000); const tr = trace(L, supply.f0, 150e3, 30e6, 9000); assert.ok(tr.length === 700 && L.length > 10 && tr.some(p => p.pk > 0));
assert.ok(zPdn([], 'bb', 1e6) > 100, 'sans condensateur, l\'impédance reste élevée');
assert.ok(GEAR.length >= 12 && GEAR.every(g => g.how.fr.length && g.how.en.length));
console.log('tests plaque étendue OK');

// traductions : chaque langue couvre toute la liste anglaise, et chaque texte utilisé dans le code y figure
import { readFileSync } from 'node:fs';
import { BT_EN, BT_TABLES, bt } from '../src/ui/bt';
for (const [l, t] of Object.entries(BT_TABLES)) assert.equal(t.length, BT_EN.length, `${l} : même nombre de textes`);
const used = ['src/ui/Probes.tsx', 'src/ui/Analysis.tsx', 'src/ui/Breadboard.tsx', 'src/ui/ScopePanel.tsx', 'src/ui/SaPanel.tsx', 'src/ui/Guide.tsx', 'src/ui/Editor.tsx', 'src/ui/Lab3D.tsx'].flatMap(f => [...readFileSync(f, 'utf8').matchAll(/\b[TL]\('(?:[^'\\]|\\.)*',\s*'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'")));
const missing = used.filter(s => !BT_EN.includes(s)); assert.deepEqual(missing, [], 'textes sans traduction');
assert.equal(bt('de', 'Oscilloscope screen'), 'Oszilloskop-Bildschirm'); assert.equal(bt('es', 'Close'), 'Cerrar'); assert.equal(bt('xx', 'Close'), 'Close');
console.log('traductions OK', used.length);
import { TIERS, TIPS } from '../src/core/emcgear';
const gearEn = [...GEAR.flatMap(g => [g.name.en, g.role.en, g.spec.en, g.tip.en, ...g.how.en]), ...Object.values(TIERS).map(t => t.en), ...TIPS.map(t => t.en)];
assert.deepEqual(gearEn.filter(s => !BT_EN.includes(s)), [], 'fiches d\'équipement sans traduction');
import { LIMITS } from '../src/core/emc';
assert.deepEqual(LIMITS.map(l => l.en).filter(s => !BT_EN.includes(s)), [], 'limites CISPR sans traduction');
assert.equal(bt('de', LIMITS[0].en), 'CISPR 32 / EN 55032 Klasse B — leitungsgebunden (Netz)');
import { ACCS } from '../src/core/saacc';
assert.deepEqual(ACCS.flatMap(a => [a.en, a.whatEn, ...a.how.map(h => h[1])]).filter(s => !BT_EN.includes(s)), [], 'accessoires de l\'analyseur sans traduction');
