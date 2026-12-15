// Analyseur de signal : FFT à fenêtres, harmoniques, audio, protocoles de bus (UART, RS-485, I2C, SPI, CAN) et caméra thermique.
import assert from 'node:assert/strict';
import { DEMOS, WINDOWS, aWeight, audioStats, bands, cWeight, demoSignal, peaks, quality, quantize, spectrogram, spectrum, THIRD_OCT, dBv, type WinId } from '../src/core/dsp';

const fs = 48000, N = 8192;
// 1. amplitude exacte : sinus de 1 V crête → 0,7071 V efficaces, quelle que soit la fenêtre (raie sur une case, flat-top très exact)
for (const w of Object.keys(WINDOWS) as WinId[]) {
  const s = spectrum(demoSignal('sine', fs, N, 1000, 1), fs, w, 2); const p = peaks(s, 1)[0];
  assert.ok(Math.abs(p.f - 1000) < 8, `${w} : fréquence ${p.f}`); assert.ok(Math.abs(p.v - Math.SQRT1_2) < (w === 'rect' ? 0.02 : 0.03), `${w} : amplitude ${p.v}`);
}
// un sinus non cohérent : la fuite de la fenêtre rectangulaire fausse l'amplitude, le flat-top la corrige
const off = Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * 1000.37 * i / fs));
const aRect = peaks(spectrum(off, fs, 'rect', 1), 1)[0].v, aFlat = peaks(spectrum(off, fs, 'flat', 1), 1)[0].v;
assert.ok(Math.abs(aFlat - Math.SQRT1_2) < Math.abs(aRect - Math.SQRT1_2) && Math.abs(aFlat - Math.SQRT1_2) < 0.01, `flat-top : ${aFlat} contre rect ${aRect}`);
// 2. carré : harmoniques impaires en 1/n, THD de l'onde carrée ≈ 48,3 %
const sq = quality(spectrum(demoSignal('square', fs, N, 1000, 1), fs, 'bh', 2), 1000, 15);
assert.ok(Math.abs(sq.harms[2].v / sq.harms[0].v - 1 / 3) < 0.03 && sq.harms[1].v / sq.harms[0].v < 0.02, 'carré : 3e harmonique à 1/3, 2e absente');
assert.ok(sq.thd > 0.4 && sq.thd < 0.5, `THD carré ${sq.thd}`);
// 3. sinus distordu : harmoniques 2 (2 %) et 3 (2,2 %) → THD ≈ 3 %
const th = quality(spectrum(demoSignal('thd', fs, N, 1000, 1), fs, 'bh', 2), 1000, 10);
assert.ok(Math.abs(th.thd - 0.0297) < 0.004, `THD ${th.thd}`); assert.ok(Math.abs(th.harms[1].dBc + 34) < 1.5 && Math.abs(th.harms[2].dBc + 33.2) < 1.5, `dBc ${th.harms[1].dBc} ${th.harms[2].dBc}`);
// 4. bruit : SNR d'un sinus 1 V + bruit σ = 3 mV → 10log((0,5)/(9e-6)) ≈ 47,4 dB ; CAN idéal N bits → SINAD ≈ 6,02 N + 1,76
const nz = quality(spectrum(demoSignal('noisy', fs, N, 1000, 1), fs, 'bh', 2), 1000, 5); assert.ok(Math.abs(nz.snr - 47.4) < 2, `SNR ${nz.snr}`);
const q10 = quality(spectrum(quantize(demoSignal('sine', fs, 16384, 1013, 1), 10), fs, 'bh', 2), 1013, 5);
assert.ok(Math.abs(q10.sinad - 61.9) < 3.5 && Math.abs(q10.enob - 10) < 0.6, `CAN 10 bits : SINAD ${q10.sinad} ENOB ${q10.enob}`);
// 5. audio : pondération A (1 kHz = 0 dB, 100 Hz ≈ −19,1 dB, 10 kHz ≈ −2,5 dB), C (100 Hz ≈ −0,3 dB)
assert.ok(Math.abs(aWeight(1000)) < 0.05 && Math.abs(aWeight(100) + 19.1) < 0.2 && Math.abs(aWeight(10000) + 2.5) < 0.2 && Math.abs(cWeight(100) + 0.3) < 0.1);
const ch = demoSignal('chord', fs, 16384, 440, 1); const cs = spectrum(ch, fs, 'hann', 2); const bd = bands(cs, THIRD_OCT, true);
const top3 = [...bd].sort((a, b) => b.v - a.v).slice(0, 3).map(b => b.fc).sort((a, b) => a - b); assert.deepEqual(top3, [400, 500, 630], 'accord : bandes 400, 500, 630 Hz');
const st = audioStats(ch, cs, 1); assert.ok(st.crest > 1.5 && st.crest < 3 && st.clip === 0 && Math.abs(st.dbfs) < 20);
const a1 = audioStats(demoSignal('sine', fs, N, 1000, 1), spectrum(demoSignal('sine', fs, N, 1000, 1), fs, 'hann', 2), 1); assert.ok(Math.abs(a1.dbv - -3.01) < 0.2 && Math.abs(a1.dbA - a1.dbv) < 0.3 && Math.abs(a1.dbfs) < 0.2, `dBV ${a1.dbv}`);
// 6. deux tons : produits d'intermodulation visibles ; chirp : la fréquence monte dans le spectrogramme
const imd = peaks(spectrum(demoSignal('imd', fs, N, 1000, 1), fs, 'bh', 2), 8); assert.ok(imd.some(p => Math.abs(p.f - 700) < 20) || imd.some(p => Math.abs(p.f - 300) < 20), 'IMD : produit à 2f1−f2 = 700 Hz ou f2−f1 = 300 Hz');
const sg = spectrogram(demoSignal('chirp', fs, 32768, 500, 1), fs, 'hann', 512, 512); const pk = (k: number) => sg.db[k].indexOf(Math.max(...sg.db[k])); assert.ok(sg.db.length > 20 && pk(sg.db.length - 1) > pk(1) * 2, 'chirp : fréquence croissante');
// 7. MLI à 25 % : la 4e harmonique est supprimée
const pw = quality(spectrum(demoSignal('pwm', fs, N, 1000, 1), fs, 'bh', 2), 1000, 8); assert.ok(pw.harms[3].dBc < -45 && pw.harms[1].dBc > -15, `MLI : 4e ${pw.harms[3].dBc} dBc, 2e ${pw.harms[1].dBc} dBc`);
// 8. toutes les démos sont calculables
for (const d of DEMOS) { const x = demoSignal(d.id, fs, 4096, d.f || 1000, 1); assert.ok(x.every(Number.isFinite) && Math.max(...x.map(Math.abs)) > 0, d.id); assert.ok(isFinite(dBv(spectrum(x, fs).a[10]))); }
console.log('tests spectre OK');

// ─── Bus : encodeurs de démonstration → décodeurs, aller-retour ───
import { addNoise, bitsToSamples, canBits, canSamples, checkCan, checkI2c, checkRs485, checkSpi, checkUart, crc15, decodeCan, decodeI2c, decodeSpi, decodeUart, drive, estimateBaud, hexBytes, i2cPullup, i2cSignals, levels, line, logic, rc, riseTime, spiSignals, uartBits, type SpiCfg } from '../src/core/buses';
import { rng } from '../src/core/dsp';
const FS = 2e6;
// UART 9600 8N1 « Hello » et estimation du débit
{ const cfg = { baud: 9600, data: 8, parity: 'N' as const, stop: 1 as const }; const msg = [...'Hello\r\n'].map(c => c.charCodeAt(0)); const w = bitsToSamples(uartBits(msg, cfg), FS, 9600);
  const d = decodeUart(w, FS, cfg); assert.deepEqual(d.frames.map(f => f.err), msg.map(() => undefined)); assert.equal(d.msgs.length, 1); assert.ok(d.msgs[0].text.startsWith('Hello'), d.msgs[0].text);
  const e = estimateBaud(w, FS)!; assert.equal(e.std, 9600); assert.ok(Math.abs(e.err) < 1, `débit estimé ${e.baud}`);
  // parité paire et 7 bits
  const c2 = { baud: 115200, data: 7, parity: 'E' as const, stop: 2 as const }; const d2 = decodeUart(bitsToSamples(uartBits([0x41, 0x7f, 0x00], c2), FS, 115200), FS, c2); assert.deepEqual(d2.frames.map(f => f.text.slice(0, 4)), ['0x41', '0x7F', '0x00']); assert.ok(d2.frames.every(f => !f.err));
  // mauvais débit de 8 % : erreurs de trame ; débit inversé (RS-232) avec inv
  const bad = decodeUart(bitsToSamples(uartBits(msg, cfg), FS, 9600 * 1.08), FS, cfg); assert.notEqual(bad.msgs[0]?.text, d.msgs[0].text, 'débit faux de 8 % : caractères faux'); assert.ok(decodeUart(bitsToSamples(uartBits(msg, cfg), FS, 9600 * 1.4), FS, cfg).frames.some(f => f.err), 'débit très faux : erreurs de trame');
  const inv = decodeUart(Uint8Array.from(w, x => 1 - x), FS, { ...cfg, inv: true }); assert.equal(inv.frames.length, msg.length);
  assert.ok(checkUart(e, cfg, 0).every(c => c.level === 'ok')); assert.ok(checkUart({ baud: 9600 * 1.06, std: 9600, err: 6 }, cfg, 3).some(c => c.level !== 'ok')); }
// I2C : écriture 0x48 ← 01 A3, lecture 0x50 → 3 octets, adresse sans réponse
{ const { sda, scl } = i2cSignals([{ addr: 0x48, rw: 'W', data: [0x01, 0xa3] }, { addr: 0x50, rw: 'R', data: [0x11, 0x22, 0x33] }, { addr: 0x29, rw: 'W', data: [], nack: true }], FS, 100e3);
  const d = decodeI2c(sda, scl, FS); assert.equal(d.msgs.length, 3, JSON.stringify(d.msgs)); assert.equal(d.msgs[0].text, '0x48 ← 01 A3'); assert.equal(d.msgs[1].text, '0x50 → 11 22 33'); assert.ok(d.msgs[0].ok && d.msgs[1].ok && !d.msgs[2].ok, 'le NACK d\'adresse est signalé');
  assert.deepEqual(d.frames.filter(f => f.kind === 'start').length, 3); assert.ok(d.frames.some(f => f.kind === 'addr' && f.text === '0x29 W NACK'));
  // pull-up trop grosse sur un bus chargé : montée lente, SCL n'atteint plus 0,7·VDD en mode rapide → décodage faux
  const fast = i2cSignals([{ addr: 0x48, rw: 'W', data: [0x55, 0xaa] }], FS * 4, 400e3); const mk = (rp: number, cb: number) => ({ sda: rc(fast.sda, FS * 4, 0, 3.3, rp * cb, 20 * cb), scl: rc(fast.scl, FS * 4, 0, 3.3, rp * cb, 20 * cb) });
  const good = mk(2200, 50e-12), slow = mk(30000, 200e-12); const lg = levels(good.scl, 0.3, 0.7), ls = levels(slow.scl, 0.3, 0.7);
  const dg = decodeI2c(logic(good.sda, lg.lo, lg.hi), logic(good.scl, lg.lo, lg.hi), FS * 4), ds = decodeI2c(logic(slow.sda, ls.lo, ls.hi), logic(slow.scl, ls.lo, ls.hi), FS * 4);
  assert.equal(dg.msgs[0]?.text, '0x48 ← 55 AA'); assert.ok(!ds.msgs.length || ds.msgs[0].text !== '0x48 ← 55 AA' || !ds.msgs[0].ok, 'pull-up 30 kΩ / 200 pF à 400 kHz : échec');
  const tr = riseTime(good.sda, FS * 4)!; assert.ok(Math.abs(tr - 0.8473 * 2200 * 50e-12) < 0.25 * 0.8473 * 2200 * 50e-12, `tr ${tr}`);
  assert.ok(checkI2c(good.sda, good.scl, FS * 4, { vdd: 3.3, mode: 'fast', rp: 2200, cb: 50e-12, fscl: 400e3 }).every(c => c.level === 'ok')); assert.ok(checkI2c(slow.sda, slow.scl, FS * 4, { vdd: 3.3, mode: 'fast', rp: 30000, cb: 200e-12 }).some(c => c.level === 'fail'));
  const pr = i2cPullup(3.3, 100e-12, 'std'); assert.ok(Math.abs(pr.rmin - 967) < 2 && Math.abs(pr.rmax - 11800) < 100, `Rp ${pr.rmin} ${pr.rmax}`); }
// SPI : 4 modes, MSB/LSB
for (const mode of [0, 1, 2, 3] as const) for (const msb of [true, false]) {
  const cfg: SpiCfg = { mode, bits: 8, msb, csLow: true }; const words = [[{ mosi: 0x9f, miso: 0x00 }, { mosi: 0x00, miso: 0xc2 }, { mosi: 0xa5, miso: 0x3c }], [{ mosi: 0x01, miso: 0xff }]];
  const s = spiSignals(words, FS, 1e6, cfg); const d = decodeSpi(s.sck, s.mosi, s.miso, s.cs, FS, cfg);
  assert.equal(d.msgs.length, 2, `mode ${mode} msb ${msb}: ${JSON.stringify(d.msgs)}`); assert.equal(d.msgs[0].text, 'MOSI 9F 00 A5  ·  MISO 00 C2 3C'); assert.equal(d.msgs[1].text, 'MOSI 01  ·  MISO FF'); assert.deepEqual(d.notes, []);
  if (mode === 0 && msb) { const bad = decodeSpi(s.sck, s.mosi, s.miso, s.cs, FS, { ...cfg, mode: 2 }); assert.ok(bad.notes.length, 'mode faux : note'); assert.ok(bad.msgs[0]?.text !== d.msgs[0].text, 'mode faux : données fausses'); assert.ok(checkSpi(s.sck, FS, { fmax: 10e6, mode: 0 }).every(c => c.level === 'ok')); assert.ok(checkSpi(s.sck, FS, { fmax: 0.5e6, mode: 2 }).some(c => c.level === 'fail')); }
}
// CAN : CRC15 connu, trame standard et étendue, bourrage, CRC faux, absence d'acquittement
assert.equal(crc15([]), 0);
{ const baud = 500e3, fr = [{ id: 0x123, data: [0x11, 0x22, 0x33] }, { id: 0x18daf110, ext: true, data: [1, 2, 3, 4, 5, 6, 7, 8] }, { id: 0x7ff, data: [0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0] }, { id: 0x0, rtr: true, data: [] }];
  const w = canSamples(fr, FS, baud); const d = decodeCan(w, FS, baud); assert.equal(d.msgs.length, 4, JSON.stringify(d.msgs)); assert.ok(d.msgs.every(m => m.ok), JSON.stringify(d.msgs));
  assert.equal(d.msgs[0].text, 'ID 0x123 · DLC 3 · 11 22 33'); assert.equal(d.msgs[1].text, 'ID 0x18DAF110 · DLC 8 · 01 02 03 04 05 06 07 08'); assert.equal(d.msgs[3].text, 'ID 0x000 · DLC 0 · RTR');
  assert.ok(canBits(fr[2]).length > 1 + 11 + 3 + 4 + 64 + 15 + 10, 'bits de bourrage ajoutés');
  const bc = decodeCan(canSamples([fr[0]], FS, baud, true), FS, baud); assert.ok(!bc.msgs[0].ok && bc.msgs[0].errs.some(e => e.startsWith('CRC faux')), JSON.stringify(bc.msgs));
  const na = decodeCan(canSamples([{ ...fr[0], ack: false }], FS, baud), FS, baud); assert.ok(na.msgs[0].errs.some(e => e.includes('acquittement')), 'pas d\'ACK signalé');
  // horloge de l'émetteur décalée de 1 % (la norme tolère environ 1,5 %) : la resynchronisation sur les fronts tient
  const drift = decodeCan(bitsToSamples(fr.flatMap(f => canBits(f)), FS, 125e3 * 1.01, 12, 12, 1), FS, 125e3); assert.ok(drift.msgs.length >= 3 && drift.msgs.slice(0, 3).every(m => m.ok), 'dérive de 1 % : ' + JSON.stringify(drift.msgs.map(m => m.ok)));
  // niveaux : CANH/CANL, différentiel 2 V ; une seule terminaison 120 Ω sur trois = anomalie
  const bits = canBits(fr[0]), sm = bitsToSamples(bits, FS, baud, 4, 4, 1), vd = drive(sm, 0, 0); for (let i = 0; i < sm.length; i++) vd[i] = sm[i] ? 0 : 2;
  assert.ok(checkCan(vd, { baud, lenM: 40, terms: 2, sample: 0.875 }).every(c => c.level === 'ok')); assert.ok(checkCan(vd, { baud: 1e6, lenM: 200, terms: 0, sample: 0.5 }).filter(c => c.level === 'fail').length >= 2); }
// RS-485 : ligne de 100 m sans terminaison = sonnerie, avec terminaison = propre
{ const cfg = { baud: 115200, data: 8, parity: 'N' as const, stop: 1 as const }, FS2 = 2e7; const dig = bitsToSamples(uartBits([0x55, 0xaa, 0x0f], cfg), FS2, 115200); const drv = Float64Array.from(dig, b => b ? -2.5 : 2.5);
  const open = line(drv, FS2, 300, 1e6), term = line(drv, FS2, 300, 120); const lo = levels(open); assert.ok(lo.max > 2.5 * 1.5, 'ligne ouverte : tension doublée en bout'); const t = levels(term); assert.ok(t.max < 3.1, 'ligne adaptée : pas de surtension');
  const L = (x: Float64Array, terminated: boolean) => checkRs485(x, { baud: 2e6, lenM: 300, term: terminated, bias: true }); assert.ok(L(open, false).some(c => c.level !== 'ok')); assert.ok(L(term, true).filter(c => c.level === 'fail').length <= L(open, false).filter(c => c.level === 'fail').length);
  const dt = decodeUart(logic(addNoise(term, 0.05, rng(3)), -0.2, 0.2).map(x => 1 - x), FS2, { ...cfg, inv: false }); assert.deepEqual(dt.frames.map(f => f.text.slice(0, 4)), ['0x55', '0xAA', '0x0F'], 'décodage différentiel : A−B > 0 = espace (0)'); }
console.log('tests bus OK', hexBytes([1, 2]));

// ─── Caméra thermique ───
import { AIR, CAMERAS, PALETTES, RES_RATINGS, advisedRating, apparent, color, deratingCurve, heatField, pMaxAt, powers, renderIR, report, rise, sampleAt, sources, specOf, type Env } from '../src/core/thermal';
import { buildNetlist } from '../src/sim/netlist';
import { solveDC } from '../src/sim/solver';
import { LIB } from '../src/core/library';
import { autoPlace, autoWire, deriveFromBoard, syncBoard } from '../src/core/breadboard';
function build(list: [string, string, string][], links: string): any {
  const parts = list.map(([type, label, value], i) => ({ id: i + 1, type, label, props: value ? { [LIB[type].prop]: value } : {}, views: { schematic: { at: [i * 600, 0] as [number, number], rot: 0 } } }));
  const wires = links.split(', ').map((l, i) => { const [from, to] = l.split(' ').map(s => { const [lab, pin] = s.split('.'); return { part: parts.find(p => p.label === lab)!.id, pin }; }); return { id: 100 + i, view: 'schematic', points: [[0, 0], [0, 0]], from, to }; });
  return { format: 'electronmouvement', version: 1, title: 'th', nextId: 500, parts, wires };
}
const therm = (c: any, env: Env) => { const placed = autoWire(autoPlace(c).circuit).circuit; syncBoard(placed); const nl = buildNetlist(deriveFromBoard(placed)); return { c: placed, rep: report(placed, powers(placed, nl, [solveDC(nl)], env.sub), env) }; };
const ENV: Env = { ta: 25, air: 'still', sub: 'bb', t: Infinity };
// résistance de 100 Ω sous 9 V : P = 0,81 W → très au-dessus d'un quart de watt : ΔT = 0,81 × 340 = 275 °C → défaillance ; en 1 W : 69 °C, avertissement
{ const mk = (rating?: string) => { const c = build([['battery', 'V1', '9V'], ['resistor', 'R1', '100'], ['ground', 'GND1', '']], 'V1.+ R1.1, R1.2 GND1.G, V1.- GND1.G'); if (rating) c.parts[1].props.rating = rating; return c; };
  const q = therm(mk(), ENV).rep.find(h => h.part.label === 'R1')!; assert.ok(Math.abs(q.pw.p - 0.81) < 0.03, `P ${q.pw.p}`); assert.equal(q.status, 'fail'); assert.ok(q.tBody > 155, `T ${q.tBody}`);
  const w = therm(mk('1 W'), ENV).rep.find(h => h.part.label === 'R1')!; assert.ok(w.tBody < q.tBody / 2 && w.tBody < 155 && w.status !== 'fail', `1 W : ${w.tBody} °C ${w.status}`);
  assert.equal(advisedRating(0.081), '1/4 W'); assert.equal(advisedRating(0.81), '1 W (ou plus)'); }
// la batterie chauffe aussi (I²·Ri) ; la LED sans résistance est détruite (le simulateur la limite par la pile)
{ const c = build([['battery', 'V1', '9V'], ['led', 'LED1', 'Red'], ['ground', 'GND1', '']], 'V1.+ LED1.A, LED1.K GND1.G, V1.- GND1.G'); const r = therm(c, ENV).rep; const led = r.find(h => h.part.label === 'LED1')!; assert.equal(led.status, 'fail', `LED sans résistance : ${led.pw.p} W ${led.tBody} °C`); assert.ok(led.why.some(x => x.includes('mA')), 'courant au-dessus de 30 mA signalé'); }
// LED + 470 Ω : tout reste froid, à peine au-dessus de l'ambiante
{ const c = build([['battery', 'V1', '9V'], ['resistor', 'R1', '470'], ['led', 'LED1', 'Red'], ['ground', 'GND1', '']], 'V1.+ R1.1, R1.2 LED1.A, LED1.K GND1.G, V1.- GND1.G'); const r = therm(c, ENV).rep; assert.ok(r.every(h => h.status !== 'fail'), JSON.stringify(r.map(h => [h.part.label, h.status, h.tBody]))); const led = r.find(h => h.part.label === 'LED1')!; assert.ok(led.tBody > 25 && led.tBody < 40, `LED ${led.tBody}`); }
// déclassement : la puissance admissible baisse avec l'ambiante ; le ventilateur et le boîtier agissent sur Rθ ; montée exponentielle
{ const r = specOf({ id: 1, type: 'resistor', label: 'R', props: {}, views: {} })!; assert.equal(pMaxAt(r, 25), 0.25); assert.ok(Math.abs(pMaxAt(r, 112.5) - 0.125) < 1e-9 && pMaxAt(r, 155) === 0); const dc = deratingCurve(r); assert.ok(dc.every((p, i) => i === 0 || p[1] <= dc[i - 1][1] + 1e-12));
  const still = rise(r, 0.2, ENV), fan = rise(r, 0.2, { ...ENV, air: 'fan' }), box = rise(r, 0.2, { ...ENV, air: 'box' }), cu = rise(r, 0.2, { ...ENV, sub: 'cu' }); assert.ok(fan.ss < still.ss && still.ss < box.ss && cu.ss < still.ss && AIR.box.dta > 0);
  const t1 = rise(r, 0.2, { ...ENV, t: still.tau }); assert.ok(Math.abs(t1.dT / still.ss - (1 - Math.exp(-1))) < 1e-9, 'à t = τ : 63 % de la montée'); assert.ok(rise(r, 0.2, { ...ENV, t: 0 }).dT === 0); assert.ok(RES_RATINGS['1 W'] === 1); }
// condensateur : la durée de vie est divisée par deux tous les 10 °C
{ const c = build([['battery', 'V1', '9V'], ['capacitor', 'C1', '100u'], ['ground', 'GND1', '']], 'V1.+ C1.1, C1.2 GND1.G, V1.- GND1.G'); const h1 = therm(c, ENV).rep.find(h => h.part.label === 'C1'); const h2 = therm(c, { ...ENV, ta: 55 }).rep.find(h => h.part.label === 'C1'); if (h1?.lifeH && h2?.lifeH) assert.ok(Math.abs(h1.lifeH / h2.lifeH - 8) < 0.5, `durée de vie ×8 pour 30 °C : ${h1.lifeH / h2.lifeH}`); }
// émissivité : une caméra réglée à 0,95 voit un cuivre brillant (ε 0,1) bien trop froid ; réglée juste, elle lit la température vraie
{ const hot = 80, refl = 22; assert.ok(Math.abs(apparent(hot, 0.95, 0.95, refl) - hot) < 1e-9); assert.ok(apparent(hot, 0.1, 0.95, refl) < 35, `cuivre brillant lu ${apparent(hot, 0.1, 0.95, refl)} °C`); assert.ok(Math.abs(apparent(hot, 0.1, 0.1, refl) - hot) < 1e-9); }
// image : la résistance chaude est le point le plus chaud ; une basse résolution moyenne la tache (lecture plus basse) ; palettes
{ const c = build([['battery', 'V1', '9V'], ['resistor', 'R1', '100'], ['ground', 'GND1', '']], 'V1.+ R1.1, R1.2 GND1.G, V1.- GND1.G'); const { c: pc, rep } = therm(c, ENV); const src = sources(pc, rep); assert.ok(src.length >= 1);
  const area = { x0: -100, y0: -100, x1: 3000, y1: 1700 }; const hi = heatField(src, area, ENV, { w: 320, h: 240, eps: 0.95, trefl: 25, netd: 0.03 }), lo = heatField(src, area, ENV, { w: 32, h: 24, eps: 0.95, trefl: 25, netd: 0.03 });
  assert.ok(hi.max > lo.max + 5 && hi.max > 80, `pic ${hi.max} contre ${lo.max}`); assert.ok(hi.min < 30 && hi.min > 20, `fond ${hi.min}`);
  const s = src[0]; assert.ok(Math.abs(sampleAt(hi, area, s.x, s.y) - hi.max) < 20); assert.ok(CAMERAS.length >= 3);
  const rgba = renderIR(hi, hi.min, hi.max, 'iron', 60); assert.equal(rgba.length, 320 * 240 * 4); assert.ok(rgba[3] === 255);
  for (const p of PALETTES) { const a = color(p.id, 0), b = color(p.id, 1); assert.notDeepEqual(a, b); }
  // plaque cuivrée nue (ε 0,15) : le fond paraît froid, la caméra réglée à 0,95 « voit » presque la température réfléchie
  const cu = heatField(src, area, { ...ENV, sub: 'cu' }, { w: 160, h: 120, eps: 0.95, trefl: 20, netd: 0 }); assert.ok(cu.min < Math.min(...cu.tTrue) - 1, `cuivre nu : fond lu ${cu.min} contre vrai ${Math.min(...cu.tTrue)}`); }
console.log('tests thermique OK');
{ // cadrage et solutions dynamiques
  const { frame, solutions } = await import('../src/core/thermal'); const s = [{ x: 500, y: 700, hx: 100, hy: 50, dT: 10, eps: 0.9, id: 1 }]; const a1 = frame(s, { w: 320, h: 240 }, 1), a4 = frame(s, { w: 320, h: 240 }, 4);
  assert.ok(Math.abs((a1.x1 - a1.x0) / (a1.y1 - a1.y0) - 4 / 3) < 1e-9 && Math.abs((a1.x1 - a1.x0) / (a4.x1 - a4.x0) - 4) < 1e-9, 'cadrage 4:3 et zoom ×4');
  const c = sample555(); const pl = autoWire(autoPlace(c).circuit); syncBoard(pl.circuit); const nl2 = buildNetlist(deriveFromBoard(pl.circuit)); const sols = solutions(nl2, 5); assert.equal(sols.length, 600);
  const pw = powers(pl.circuit, nl2, sols); const t555 = pl.circuit.parts.find(p => p.props.model === 'NE555'); if (t555) assert.ok(pw.get(t555.id)!.p > 0.01, 'le NE555 dissipe VCC × ICC');
  console.log('tests thermique (suite) OK'); }
import { sample555 } from '../src/core/sample555';
