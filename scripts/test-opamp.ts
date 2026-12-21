// Montages à amplificateur opérationnel : gains attendus (inverseur, non inverseur, suiveur, additionneur, soustracteur), saturation, intégrateur et comparateur.
import assert from 'node:assert/strict';
import { sampleOpamp, OPAMP_IDS, type OpampId } from '../src/core/sampleOpamp';
import { simulate } from '../src/sim';
import { buildNetlist } from '../src/sim/netlist';
import { stepper } from '../src/sim/solver';
import type { Circuit } from '../src/core/circuit';

const out = (c: Circuit, pressed?: ReadonlySet<number>) => { const u = c.parts.find(p => p.label === 'U1')!; return simulate(c, pressed).pinV[`${u.id}.3`]; };
const near = (x: number, y: number, tol = 0.02, msg = '') => assert.ok(Math.abs(x - y) <= tol, `${msg} ${x} ≠ ${y}`);
for (const id of OPAMP_IDS) { const c = sampleOpamp(id); const r = simulate(c); assert.ok(!r.warnings.some(w => /non simulée|flotte|n'est pas reliée|singulier/.test(w)), `${id} : ${r.warnings.join(' / ')}`); }
near(out(sampleOpamp('aop-inv')), -4.7, 0.01, 'inverseur');
near(out(sampleOpamp('aop-noninv')), 5.7, 0.01, 'non inverseur');
near(out(sampleOpamp('aop-follower')), 3, 0.01, 'suiveur');
near(out(sampleOpamp('aop-sum')), -3, 0.01, 'additionneur');
near(out(sampleOpamp('aop-diff')), 2, 0.01, 'soustracteur');
// saturation : un gain de 47 sur 1 V dépasse l'alimentation, la sortie plafonne à V− + 1,5 V
const sat = sampleOpamp('aop-inv'); sat.parts.find(p => p.label === 'R2')!.props.resistance = '1meg'; near(out(sat), -10.5, 0.05, 'saturation basse');
// comparateur : curseur à 30 % (8,4 V vers le + 12 V) > 6 V : haut ; à 70 % (3,6 V) : bas
const cmp = sampleOpamp('aop-cmp'); const hi = out(cmp); assert.ok(hi > 10, `comparateur haut ${hi}`);
cmp.parts.find(p => p.label === 'P1')!.props.pos = '70'; const lo = out(cmp); assert.ok(lo < 2, `comparateur bas ${lo}`);
// intégrateur : −1 V par ms avec 1 V en entrée (R = 10 kΩ, C = 100 nF), bouton enfoncé = remise à zéro
const it = sampleOpamp('aop-int'); const nl = buildNetlist(it); const u = it.parts.find(p => p.label === 'U1')!; const node = nl.pinNode.get(`${u.id}.3`)!;
const run = stepper(nl, 1e-4); let v = 0; for (let i = 0; i < 20; i++) v = run().sol.v[node]; near(v, -2, 0.1, 'rampe après 2 ms');
const sw = it.parts.find(p => p.label === 'SW1')!.id; for (let i = 0; i < 5; i++) v = run(new Set([sw])).sol.v[node]; assert.ok(Math.abs(v) < 0.05, `remise à zéro ${v}`);
import { solveTransient } from '../src/sim/solver';
const tr = solveTransient(nl, 0.015); const last = tr.v[tr.v.length - 1][node], mid = tr.v[Math.round(tr.v.length * 2 / 15)][node]; near(mid, -2, 0.2, 'tracé : −2 V à 2 ms'); near(last, -10.5, 0.1, 'tracé : saturation');
// les boîtiers du catalogue sont reconnus par les noms de leurs broches (doubles, quadruples, comparateurs à sortie ouverte)
import { readFileSync } from 'node:fs';
import { makePart } from '../src/core/catalog';
import { opampOf } from '../src/sim/opamp';
const cat = [...JSON.parse(readFileSync('public/catalog/parts.json', 'utf8')).parts, ...JSON.parse(readFileSync('public/catalog/extra.json', 'utf8')).parts] as { id: string; t: string; c: string; n: string[]; sym?: string }[];
const info = (id: string) => { const c = makePart({ format: 'electronmouvement', version: 1, title: 't', parts: [], wires: [], nextId: 1 }, cat.find(p => p.id === id)!, [0, 0]); return opampOf(c.parts[0]); };
assert.equal(info('LM358')!.units.length, 2); assert.equal(info('lm324')!.units.length, 4); assert.equal(info('TL084')!.units.length, 4); assert.equal(info('lm741')!.units.length, 1); assert.equal(info('mcp6002')!.hi, 0.05);
assert.equal(info('LM358')!.lo, 0.05, 'LM358 : sortie jusqu\'à la masse'); assert.ok(info('LM393')!.oc && info('LM339')!.units.length === 4 && !info('LM358')!.oc);
assert.equal(info('NE555-DIP'), null, 'un NE555 n\'est pas un amplificateur'); assert.equal(info('lm386'), null);
console.log('amplificateur opérationnel : OK');
