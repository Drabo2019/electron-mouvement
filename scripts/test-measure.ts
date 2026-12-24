// Affichages des instruments et limite de courant, comparés aux valeurs attendues.
import assert from 'node:assert/strict';
import { counts, detent, limitedVolts, scopeStats } from '../src/core/measure';
import { simulate } from '../src/sim';
import type { Circuit } from '../src/core/circuit';

assert.deepEqual(counts(9, 'V'), { v: '9.00', u: 'V' });
assert.deepEqual(counts(1.9823, 'V'), { v: '1.982', u: 'V' });
assert.deepEqual(counts(0.0123, 'V'), { v: '12.30', u: 'mV' });
assert.deepEqual(counts(0.6, 'V'), { v: '0.600', u: 'V' });
assert.deepEqual(counts(1000, 'Ω'), { v: '1.000', u: 'kΩ' });
assert.deepEqual(counts(-9, 'V'), { v: '-9.00', u: 'V' });

// sinus 1 kHz, 2 V crête, décalé de 1 V
const t = Array.from({ length: 500 }, (_, i) => i * 1e-5), s = scopeStats(t, t.map(x => 1 + 2 * Math.sin(2 * Math.PI * 1000 * x)));
assert.ok(Math.abs(s.vpp - 4) < 0.01 && Math.abs(s.mean - 1) < 0.01 && Math.abs(s.f! - 1000) < 2, JSON.stringify(s));
assert.equal(scopeStats(t, t.map(() => 5)).f, null);

// 9 V sur 1 kΩ : 9 mA ; limité à 5 mA, l'alimentation descend à 5 V
const c: Circuit = { v: 1, title: '', nextId: 9, parts: [
  { id: 1, type: 'battery', label: 'V1', props: { voltage: '9V' }, views: {} },
  { id: 2, type: 'resistor', label: 'R1', props: { resistance: '1k' }, views: {} },
  { id: 3, type: 'ground', label: 'G1', props: {}, views: {} },
], wires: [
  { id: 4, view: 'schematic', points: [], from: { part: 1, pin: '+' }, to: { part: 2, pin: '1' } },
  { id: 5, view: 'schematic', points: [], from: { part: 2, pin: '2' }, to: { part: 1, pin: '-' } },
  { id: 6, view: 'schematic', points: [], from: { part: 1, pin: '-' }, to: { part: 3, pin: 'G' } },
] } as Circuit;
const amps = (volts: number) => Math.abs(simulate({ ...c, parts: c.parts.map(p => p.id === 1 ? { ...p, props: { voltage: String(volts) } } : p) }).sol.iSrc.V1);
assert.ok(Math.abs(amps(9) - 0.009) < 1e-5, 'courant à 9 V : ' + amps(9));
assert.deepEqual(limitedVolts(9, 0.02, amps), { volts: 9, cc: false });
const l = limitedVolts(9, 0.005, amps); assert.ok(l.cc && Math.abs(l.volts - 5) < 0.01, JSON.stringify(l));

assert.equal(detent([1, 2, 5, 10], 2, 1), 5); assert.equal(detent([1, 2, 5, 10], 10, 1), 10); assert.equal(detent([1, 2, 5, 10], 1, -1), 1);
console.log('mesures : ok');
