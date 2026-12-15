// Analyseur logique : trames de démonstration ou signaux de la plaque, niveaux analogiques, décodage (UART, RS-232, RS-485, I2C, SPI, CAN) et contrôles de fiche technique.
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { pinAtHole } from '../core/breadboard';
import { I2C_MODES, addNoise, bitsToSamples, canBits, decodeCan, decodeI2c, decodeSpi, decodeUart, diff, drive, estimateBaud, hexBytes, i2cPullup, i2cSignals, levels, line, logic, rc, spiSignals, uartBits, velocity, checkCan, checkI2c, checkRs485, checkSpi, checkUart, type CanFrame, type Check, type Decoded, type I2cMode, type I2cTxn, type UartCfg } from '../core/buses';
import { rng } from '../core/dsp';
import { si } from '../core/emc';
import { capture, column } from '../sim/capture';
import type { Netlist } from '../sim/netlist';
import { pick as tx } from './bt';
import type { Bench } from './Analysis';

type TF = (a: string, b: string) => string; type Proto = 'uart' | 'rs232' | 'rs485' | 'i2c' | 'spi' | 'can';
const font = 'ui-monospace,Consolas,"Courier New",monospace';
export interface P {
  proto: Proto; probe: boolean; baud: number; fmt: string; msg: string; err: number; vdd: number; rxVdd: number; len: number; term: boolean; bias: boolean; noise: number; vcm: number; cmn: number;
  i2c: I2cMode; rp: number; cb: number; pre: string; addr: string; data: string; spiMode: number; decMode: number; spiHz: number; spiPre: string; mosi: string; miso: string; msb: boolean; fmax: number; edge: number; mdelay: number;
  canBaud: number; terms: number; clen: number; sp: number; cpre: string; noack: boolean; crc: boolean; cerr: number; zoom: number; pos: number;
}
export const P0: P = { proto: 'uart', probe: false, baud: 9600, fmt: '8N1', msg: 'Hello', err: 0, vdd: 3.3, rxVdd: 3.3, len: 50, term: true, bias: true, noise: 0.05, vcm: 2.5, cmn: 0,
  i2c: 'std', rp: 4700, cb: 100, pre: 'temp', addr: '48', data: '00', spiMode: 0, decMode: 0, spiHz: 1e6, spiPre: 'flash', mosi: '9F 00 00 00', miso: '00 EF 40 18', msb: true, fmax: 10e6, edge: 5, mdelay: 0,
  canBaud: 500000, terms: 2, clen: 40, sp: 0.875, cpre: 'std', noack: false, crc: false, cerr: 0, zoom: 1, pos: 0 };
const mem: { p: P } = { p: P0 };
const hexList = (s: string) => (s.match(/[0-9a-f]{1,2}/gi) ?? []).map(h => parseInt(h, 16));
export const FMTS = ['8N1', '8E1', '8O1', '7E1', '8N2', '7E2'];
const fmtCfg = (f: string, baud: number): UartCfg => ({ baud, data: +f[0], parity: f[1] as 'N' | 'E' | 'O', stop: +f[2] as 1 | 2 });
export const I2C_PRE: Record<string, { fr: string; en: string; tx: I2cTxn[] }> = {
  temp: { fr: 'Capteur de température 0x48 : pointeur 00, lecture de 2 octets', en: 'Temperature sensor 0x48: pointer 00, read 2 bytes', tx: [{ addr: 0x48, rw: 'W', data: [0x00] }, { addr: 0x48, rw: 'R', data: [0x19, 0x80] }] },
  oled: { fr: 'Écran OLED 0x3C : commande puis données', en: 'OLED display 0x3C: command then data', tx: [{ addr: 0x3c, rw: 'W', data: [0x00, 0xae] }, { addr: 0x3c, rw: 'W', data: [0x40, 0xff, 0x00, 0xff] }] },
  absent: { fr: 'Adresse sans composant (0x29) : personne ne répond', en: 'Address with no device (0x29): nobody answers', tx: [{ addr: 0x29, rw: 'W', data: [0x00], nack: true }] },
};
export const SPI_PRE: Record<string, { fr: string; en: string; mosi: string; miso: string }> = {
  flash: { fr: 'Mémoire flash : lecture de l\'identifiant (9F)', en: 'Flash memory: read JEDEC ID (9F)', mosi: '9F 00 00 00', miso: '00 EF 40 18' },
  adc: { fr: 'CAN MCP3008 : canal 0', en: 'MCP3008 ADC: channel 0', mosi: '01 80 00', miso: '00 02 3A' },
  sd: { fr: 'Carte SD : CMD0 (reset)', en: 'SD card: CMD0 (reset)', mosi: '40 00 00 00 00 95', miso: 'FF FF FF FF FF 01' },
};
export const CAN_PRE: Record<string, { fr: string; en: string; f: CanFrame[] }> = {
  std: { fr: 'Trame standard 0x123 (3 octets)', en: 'Standard frame 0x123 (3 bytes)', f: [{ id: 0x123, data: [0x11, 0x22, 0x33] }] },
  obd: { fr: 'OBD-II : demande de régime (0x7DF) et réponse (0x7E8)', en: 'OBD-II: RPM request (0x7DF) and reply (0x7E8)', f: [{ id: 0x7df, data: [0x02, 0x01, 0x0c, 0, 0, 0, 0, 0] }, { id: 0x7e8, data: [0x04, 0x41, 0x0c, 0x1a, 0xf8, 0, 0, 0] }] },
  ext: { fr: 'Trame étendue J1939 (29 bits)', en: 'Extended J1939 frame (29 bits)', f: [{ id: 0x18daf110, ext: true, data: [1, 2, 3, 4, 5, 6, 7, 8] }] },
  multi: { fr: 'Trois messages : l\'arbitrage dépend de l\'identifiant', en: 'Three messages: arbitration depends on the identifier', f: [{ id: 0x100, data: [0xaa, 0x55] }, { id: 0x200, data: [0x01] }, { id: 0x080, data: [0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0] }] },
};
export interface Lane { name: string; v: ArrayLike<number>; c: string; thr?: [number, number] }
// Les décodeurs (core/buses.ts) écrivent leurs notes et erreurs en français : on les met en anglais puis dans la langue choisie.
const DEC: [RegExp, string][] = [
  [/^Débit trop élevé pour la fréquence d'échantillonnage \(moins de 3 échantillons par bit\)\.$/, 'Rate too high for the sampling frequency (fewer than 3 samples per bit).'],
  [/^Moins de 4 échantillons par bit : augmentez la fréquence d'échantillonnage\.$/, 'Fewer than 4 samples per bit: raise the sampling rate.'],
  [/^Transaction non terminée \(pas de STOP\) dans la capture\.$/, 'Transaction not finished (no STOP) in the capture.'],
  [/^L'horloge repose à (\d) : cela correspond au mode (\d) ou (\d) \(CPOL = (\d)\), pas au mode (\d) choisi\.$/, 'The clock idles at $1: this matches mode $2 or $3 (CPOL = $4), not the chosen mode $5.'],
  [/^(\S+) : pas d'acquittement \(NACK\)$/, '$1 : no acknowledge (NACK)'],
  [/^Personne ne répond : adresse fausse, composant non alimenté ou pull-up absentes\.$/, 'Nobody answers: wrong address, unpowered device or missing pull-ups.'],
  [/^(\d+) bit\(s\) seulement$/, '$1 bit(s) only'],
  [/^CRC faux \(reçu (0x[0-9a-f]+), calculé (0x[0-9a-f]+)\)$/, 'CRC wrong (received $1, computed $2)'],
  [/^pas d'acquittement : aucun autre nœud ne l'a reçue \(câblage, débit ou terminaison \?\)$/, 'no acknowledge: no other node received it (wiring, rate or termination?)'],
  [/^erreur de bourrage \(6 bits identiques\)$/, 'stuffing error (6 identical bits)'],
  [/^erreur de forme \(délimiteur ou EOF\)$/, 'form error (delimiter or EOF)'],
  [/^octet incomplet$/, 'incomplete byte'], [/^incomplet$/, 'incomplete'], [/^mot incomplet$/, 'incomplete word'], [/^trame invalide$/, 'invalid frame'], [/^trame incomplète$/, 'incomplete frame'],
];
const UART_ERR: Record<string, string> = { 'parité': 'parity', 'trame (stop)': 'framing (stop)', 'stop': 'stop' };
function dt(s: string, lang: string): string {
  if (lang === 'fr') return s;
  const u = /^(\S+) : (parité|trame \(stop\))(?: \+ (stop))?$/.exec(s);
  let en: string | null = u ? `${u[1]} : ${UART_ERR[u[2]]}${u[3] ? ' + stop' : ''}` : null;
  if (en === null) for (const [re, r] of DEC) if (re.test(s)) { en = s.replace(re, r); break; }
  return en === null ? s : tx(lang, s, en);
}
const localize = (b: Bus, lang: string): Bus => lang === 'fr' ? b : { ...b, dec: { notes: b.dec.notes.map(n => dt(n, lang)), frames: b.dec.frames.map(f => ({ ...f, text: dt(f.text, lang), err: f.err && dt(f.err, lang) })), msgs: b.dec.msgs.map(m => ({ ...m, text: dt(m.text, lang), errs: m.errs.map(e => dt(e, lang)) })) } };
export interface Bus { fs: number; lanes: Lane[]; dec: Decoded; checks: Check[]; head: string; err?: string }
const loc = (k: boolean, fr: string, en: string, why: { fr: string; en: string }, soft = false): Check => ({ level: k ? 'ok' : soft ? 'warn' : 'fail', fr, en, why });

// ─── Construction du signal et décodage ───
export function build(p: P, T: TF, probe?: { a: Float64Array; b: Float64Array | null; fs: number } | null): Bus {
  const R = rng(5), out = (fs: number, lanes: Lane[], dec: Decoded, checks: Check[], head: string): Bus => ({ fs, lanes, dec, checks, head });
  if (p.probe) {
    if (!probe) return { fs: 1, lanes: [], dec: { frames: [], msgs: [], notes: [] }, checks: [], head: '', err: T('Mode plaque : posez les sondes CH1 / CH2, lancez la simulation (▶) et reliez-les à un NE555 ou au générateur. Le simulateur ne fait pas tourner de microcontrôleur sur la plaque : pour voir des trames complètes, utilisez le mode démonstration.', 'Board mode: place probes CH1 / CH2, run the simulation (▶) and wire them to a 555 or the generator. The simulator does not run a microcontroller on the board: to see full frames use the demo mode.') };
    const { a, b, fs } = probe;
    if (p.proto === 'uart' || p.proto === 'rs232') { const L = levels(a), v = logic(a, L.lo, L.hi), cfg = fmtCfg(p.fmt, p.baud), dec = decodeUart(v, fs, { ...cfg, inv: p.proto === 'rs232' }); return out(fs, [{ name: 'CH1', v: a, c: '#ffd54a', thr: [L.lo, L.hi] }], dec, checkUart(estimateBaud(v, fs), cfg, dec.frames.filter(f => f.err).length, L), 'CH1'); }
    if (p.proto === 'rs485') { const d = b ? diff(a, b) : a, v = logic(d, -0.2, 0.2), cfg = fmtCfg(p.fmt, p.baud), dec = decodeUart(v, fs, { ...cfg, inv: true }); return out(fs, [{ name: 'CH1', v: a, c: '#ffd54a' }, ...(b ? [{ name: 'CH2', v: b, c: '#4fd8ff' }, { name: 'A−B', v: d, c: '#fff', thr: [-0.2, 0.2] as [number, number] }] : [])], dec, checkRs485(d, { baud: p.baud, lenM: p.len, term: p.term, bias: p.bias }).concat(checkUart(estimateBaud(v, fs), cfg, dec.frames.filter(f => f.err).length)), 'CH1−CH2'); }
    if (p.proto === 'i2c') { const sda = a, scl = b ?? a, ls = levels(scl), dec = decodeI2c(logic(sda, ls.lo, ls.hi), logic(scl, ls.lo, ls.hi), fs); return out(fs, [{ name: 'SDA (CH1)', v: sda, c: '#ffd54a', thr: [ls.lo, ls.hi] }, { name: 'SCL (CH2)', v: scl, c: '#4fd8ff', thr: [ls.lo, ls.hi] }], dec, checkI2c(sda, scl, fs, { vdd: Math.max(ls.max, 1), mode: p.i2c }), 'SDA CH1 · SCL CH2'); }
    if (p.proto === 'can') { const d = b ? diff(a, b) : a, dec = decodeCan(Uint8Array.from(logic(d, 0.5, 0.9), x => 1 - x), fs, p.canBaud, p.sp); return out(fs, [{ name: 'CH1', v: a, c: '#ffd54a' }, ...(b ? [{ name: 'CH2', v: b, c: '#4fd8ff' }, { name: 'CANH−CANL', v: d, c: '#fff', thr: [0.5, 0.9] as [number, number] }] : [])], dec, checkCan(d, { baud: p.canBaud, lenM: p.clen, terms: p.terms, sample: p.sp }), 'CH1−CH2'); }
    return { fs, lanes: [], dec: { frames: [], msgs: [], notes: [] }, checks: [], head: '', err: T('SPI demande 3 ou 4 sondes (SCK, MOSI, MISO, CS) : utilisez le mode démonstration.', 'SPI needs 3 or 4 probes (SCK, MOSI, MISO, CS): use the demo mode.') };
  }
  if (p.proto === 'uart' || p.proto === 'rs232') {
    const cfg = fmtCfg(p.fmt, p.baud), bytes = [...p.msg].map(c => c.charCodeAt(0) & ((1 << cfg.data) - 1)), fs = p.baud * 24, bits = uartBits(bytes, cfg, 2), dig = bitsToSamples(bits, fs, p.baud * (1 + p.err / 100), 4, 4, 1);
    const rs = p.proto === 'rs232', tr = 0.08 / p.baud, v = addNoise(rc(dig, fs, rs ? 9 : 0, rs ? -9 : p.vdd, tr, tr) as Float64Array, p.noise, R) as Float64Array, lv: [number, number] = rs ? [-3, 3] : [0.3 * p.rxVdd, 0.7 * p.rxVdd];
    // RS-232 : un « 1 » (marque) est une tension négative ; la sortie TTL 3,3 V d'un circuit n'atteint pas 0,7 × 5 V = 3,5 V
    const dec = decodeUart(logic(v, lv[0], lv[1]), fs, { ...cfg, inv: rs }), est = estimateBaud(logic(v, lv[0], lv[1]), fs);
    const ck = checkUart(est, cfg, dec.frames.filter(f => f.err).length); if (!rs) ck.push(loc(Math.max(...v) >= 0.7 * p.rxVdd, `Niveau haut ${Math.max(...v).toFixed(1)} V pour un récepteur ${p.rxVdd} V (il exige ≥ ${(0.7 * p.rxVdd).toFixed(2)} V)`, `High level ${Math.max(...v).toFixed(1)} V for a ${p.rxVdd} V receiver (it requires ≥ ${(0.7 * p.rxVdd).toFixed(2)} V)`, { fr: 'VIH = 0,7·VDD : un émetteur 3,3 V attaquant une entrée 5 V est à la limite ; ajoutez un adaptateur de niveau. Dans l\'autre sens, 5 V sur une entrée 3,3 V la détruit.', en: 'VIH = 0.7·VDD: a 3.3 V transmitter driving a 5 V input is at the edge; add a level shifter. The other way round, 5 V into a 3.3 V input destroys it.' }));
    else ck.push(loc(Math.min(...v) <= -3 && Math.max(...v) >= 3, `Excursion ${Math.min(...v).toFixed(0)} … +${Math.max(...v).toFixed(0)} V (norme : ±3 à ±15 V)`, `Swing ${Math.min(...v).toFixed(0)} … +${Math.max(...v).toFixed(0)} V (standard: ±3 to ±15 V)`, { fr: 'RS-232 : −3 à −15 V = « 1 », +3 à +15 V = « 0 ». Un MAX232 fabrique ces tensions depuis 5 V ; un microcontrôleur 3,3 V ne peut pas s\'y relier directement.', en: 'RS-232: −3 to −15 V = "1", +3 to +15 V = "0". A MAX232 makes these voltages from 5 V; a 3.3 V microcontroller cannot connect directly.' }));
    return out(fs, [{ name: rs ? 'TX RS-232' : 'TX', v, c: '#ffd54a', thr: lv }], dec, ck, `${p.fmt} · ${p.baud} Bd`);
  }
  if (p.proto === 'rs485') {
    const cfg = fmtCfg(p.fmt, p.baud), bytes = [...p.msg].map(c => c.charCodeAt(0) & ((1 << cfg.data) - 1)), bits = uartBits(bytes, cfg, 2), td = p.len / velocity, nb = bits.length + 16, dur = nb / p.baud;
    const fs = Math.min(2e7, Math.max(p.baud * 24, 12 / td), 6e5 / dur), bt = fs / p.baud, dig = bitsToSamples(bits, fs, p.baud * (1 + p.err / 100), 8, 8, 1), n = dig.length;
    const drv = Float64Array.from(dig, b => b ? -2.1 : 2.1), a0 = Math.round(8 * bt), a1 = n - Math.round(8 * bt); for (let i = 0; i < n; i++) if (i < a0 || i >= a1) drv[i] = p.bias ? -0.4 : 0; // émetteur coupé : seule la polarisation tient la ligne
    const d = line(drv, fs, p.len, p.term ? 120 : 1e6, 10, 120), cm = addNoise(new Float64Array(n), p.cmn, R), nA = addNoise(new Float64Array(n), p.noise, R), nB = addNoise(new Float64Array(n), p.noise, R);
    const A = Float64Array.from(d, (x, i) => p.vcm - x / 2 + cm[i] + nA[i]), Bv = Float64Array.from(d, (x, i) => p.vcm + x / 2 + cm[i] + nB[i]), dr = diff(A, Bv), v = logic(dr, -0.2, 0.2), dec = decodeUart(v, fs, { ...cfg, inv: true });
    const ck = checkRs485(dr, { baud: p.baud, lenM: p.len, term: p.term, bias: p.bias, vcm: p.vcm }).concat(checkUart(estimateBaud(v.slice(a0, a1), fs), cfg, dec.frames.filter(f => f.err).length));
    return out(fs, [{ name: 'A', v: A, c: '#ffd54a' }, { name: 'B', v: Bv, c: '#4fd8ff' }, { name: 'A−B', v: dr, c: '#fff', thr: [-0.2, 0.2] }], dec, ck, `${p.fmt} · ${p.baud} Bd · ${p.len} m`);
  }
  if (p.proto === 'i2c') {
    const m = I2C_MODES[p.i2c], tr = p.pre === 'custom' ? [{ addr: parseInt(p.addr, 16) & 0x7f, rw: 'W' as const, data: hexList(p.data) }] : I2C_PRE[p.pre].tx, fs = m.f * 80, dg = i2cSignals(tr, fs, m.f), tau = p.rp * p.cb * 1e-12;
    const sda = addNoise(rc(dg.sda, fs, 0.1, p.vdd, tau, 20 * p.cb * 1e-12) as Float64Array, p.noise * 0.5, R), scl = addNoise(rc(dg.scl, fs, 0.1, p.vdd, tau, 20 * p.cb * 1e-12) as Float64Array, p.noise * 0.5, R), lo = 0.3 * p.vdd, hi = 0.7 * p.vdd;
    const dec = decodeI2c(logic(sda, lo, hi), logic(scl, lo, hi), fs);
    return out(fs, [{ name: 'SCL', v: scl, c: '#4fd8ff', thr: [lo, hi] }, { name: 'SDA', v: sda, c: '#ffd54a', thr: [lo, hi] }], dec, checkI2c(sda, scl, fs, { vdd: p.vdd, mode: p.i2c, rp: p.rp, cb: p.cb * 1e-12, fscl: m.f }), `${m.name} · Rp ${si(p.rp, 'Ω')} · Cb ${p.cb} pF`);
  }
  if (p.proto === 'spi') {
    const pre = SPI_PRE[p.spiPre], mosi = hexList(p.spiPre === 'custom' ? p.mosi : pre.mosi), miso = hexList(p.spiPre === 'custom' ? p.miso : pre.miso), words = [mosi.map((m, i) => ({ mosi: m, miso: miso[i] ?? 0 }))];
    const dev = { mode: p.spiMode as 0 | 1 | 2 | 3, bits: 8, msb: p.msb, csLow: true }, tau = p.edge * 1e-9 / 2.2, dur = (mosi.length * 8 + 12) / p.spiHz, fs = Math.min(Math.max(p.spiHz * 20, 10 / tau), 4e5 / dur);
    const s = spiSignals(words, fs, p.spiHz, dev), sh = Math.round(p.mdelay * 1e-9 * fs), mi = new Uint8Array(s.miso.length); for (let i = 0; i < mi.length; i++) mi[i] = s.miso[Math.max(0, i - sh)];
    const an = (b: ArrayLike<number>) => addNoise(rc(b, fs, 0, p.vdd, tau, tau) as Float64Array, p.noise * 0.3, R), lanes: Lane[] = [{ name: 'CS', v: an(s.cs), c: '#e8a90d' }, { name: 'SCK', v: an(s.sck), c: '#4fd8ff' }, { name: 'MOSI', v: an(s.mosi), c: '#ffd54a' }, { name: 'MISO', v: an(mi), c: '#9be15d' }];
    const lg = (l: Lane) => logic(l.v, 0.3 * p.vdd, 0.7 * p.vdd), dec = decodeSpi(lg(lanes[1]), lg(lanes[2]), lg(lanes[3]), lg(lanes[0]), fs, { mode: p.decMode as 0 | 1 | 2 | 3, bits: 8, msb: p.msb, csLow: true });
    const ck = checkSpi(lg(lanes[1]), fs, { fmax: p.fmax, mode: p.spiMode }); ck.push(loc(p.mdelay * 1e-9 < 0.5 / p.spiHz * 0.8, `Retard de MISO ${p.mdelay} ns pour une demi-période de ${si(0.5 / p.spiHz, 's')}`, `MISO delay ${p.mdelay} ns for a half period of ${si(0.5 / p.spiHz, 's')}`, { fr: 'Le composant met un temps (tV) à présenter la donnée après le front d\'horloge : si ce temps dépasse la demi-période, le maître lit le bit précédent.', en: 'The device takes a time (tV) to present the data after the clock edge: if it exceeds the half period the master reads the previous bit.' }));
    ck.push(loc(p.edge * 1e-9 < 0.15 / p.spiHz, `Temps de montée ${p.edge} ns pour une période de ${si(1 / p.spiHz, 's')}`, `Rise time ${p.edge} ns for a period of ${si(1 / p.spiHz, 's')}`, { fr: 'Des fronts lents arrondissent l\'horloge : au-delà de 15 % de la période, le seuil est franchi tard et les bits glissent.', en: 'Slow edges round the clock: beyond 15 % of the period the threshold is crossed late and bits slip.' }, true));
    return out(fs, lanes, dec, ck, `${tx('fr', 'mode', 'mode')} ${p.spiMode} · ${si(p.spiHz, 'Hz')} · ${p.msb ? 'MSB' : 'LSB'}`);
  }
  // CAN
  const frames: CanFrame[] = (p.cpre === 'custom' ? CAN_PRE.std.f : CAN_PRE[p.cpre].f).map(f => ({ ...f, ack: !p.noack })), fs = Math.min(p.canBaud * 20, 8e5 / (frames.length * 140 / p.canBaud)), bits = frames.flatMap(f => canBits(f, p.crc));
  const dig = bitsToSamples(bits, fs, p.canBaud * (1 + p.cerr / 100), 12, 12, 1), Rt = p.terms ? 120 / p.terms : 1e9, vd = Math.max(0.9, Math.min(3, 2 * Rt / 60)), drv = Float64Array.from(dig, b => b ? 0 : vd);
  const d = line(drv, fs, p.clen, p.terms >= 2 ? 120 : 1e6, 10, 120), H = addNoise(Float64Array.from(d, x => 2.5 + x / 2), p.noise * 0.5, R), Lv = addNoise(Float64Array.from(d, x => 2.5 - x / 2), p.noise * 0.5, R), dr = diff(H, Lv);
  const dec = decodeCan(Uint8Array.from(logic(dr, 0.5, 0.9), x => 1 - x), fs, p.canBaud, p.sp);
  return out(fs, [{ name: 'CANH', v: H, c: '#ffd54a' }, { name: 'CANL', v: Lv, c: '#4fd8ff' }, { name: 'CANH−CANL', v: dr, c: '#fff', thr: [0.5, 0.9] }], dec, checkCan(dr, { baud: p.canBaud, lenM: p.clen, terms: p.terms, sample: p.sp }), `${si(p.canBaud, 'bit/s')} · ${p.clen} m · ${p.terms}×120 Ω`);
}

// ─── Dessin : voies analogiques et annotations de décodage ───
const KIND: Record<string, string> = { start: '#2ea043', stop: '#2ea043', addr: '#4f8cff', id: '#4f8cff', data: '#5b6b82', ctl: '#8a63d2', dlc: '#8a63d2', crc: '#b8860b', ack: '#2ea043', eof: '#5b6b82', err: '#e5484d' };
function env(v: ArrayLike<number>, i0: number, i1: number, cols: number, X: (c: number) => number, Y: (v: number) => number): string {
  const n = i1 - i0, pts: string[] = []; if (n <= cols * 2) { for (let i = i0; i < i1; i++) pts.push(`${X((i - i0) / n * cols).toFixed(1)},${Y(v[i]).toFixed(1)}`); return pts.join(' '); }
  for (let c = 0; c < cols; c++) { const a = i0 + Math.floor(c * n / cols), b = i0 + Math.floor((c + 1) * n / cols); let lo = Infinity, hi = -Infinity; for (let i = a; i < b; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; } const up = v[b - 1] >= v[a], x = X(c).toFixed(1); pts.push(`${x},${Y(up ? lo : hi).toFixed(1)}`, `${x},${Y(up ? hi : lo).toFixed(1)}`); }
  return pts.join(' ');
}
function Timeline({ bus, zoom, pos, T, lang }: { bus: Bus; zoom: number; pos: number; T: TF; lang: string }) {
  const W = 1000, X0 = 96, PW = 890, LH = 74, FH = 50, n = bus.lanes[0]?.v.length ?? 0, D = n / bus.fs, w = D / zoom, t0 = pos * (D - w), t1 = t0 + w, i0 = Math.max(0, Math.floor(t0 * bus.fs)), i1 = Math.min(n, Math.ceil(t1 * bus.fs));
  const H = bus.lanes.length * LH + FH + 36, tx_ = (t: number) => X0 + (t - t0) / w * PW; const frames = bus.dec.frames.filter(f => f.t1 >= t0 && f.t0 <= t1);
  return <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Voies du bus et décodage', 'Bus lines and decoding')}><rect width={W} height={H} fill="#0a0c0f" rx={12} />
    {bus.lanes.map((l, k) => { const L = Math.min(...Array.from({ length: Math.min(n, 4000) }, (_, i) => l.v[Math.floor(i * n / 4000)])), Hh = Math.max(...Array.from({ length: Math.min(n, 4000) }, (_, i) => l.v[Math.floor(i * n / 4000)])), pad = (Hh - L) * 0.12 || 0.5, y0 = 12 + k * LH, Y = (v: number) => y0 + LH - 12 - (v - L + pad) / (Hh - L + 2 * pad) * (LH - 20);
      return <g key={l.name}><path d={`M${X0} ${y0 + LH - 2}H${X0 + PW}`} stroke="#1f2a33" />{l.thr?.map((th, i) => <path key={i} d={`M${X0} ${Y(th)}H${X0 + PW}`} stroke="#ff9a5a" strokeDasharray="4 4" opacity={0.55} />)}
        <text x={8} y={y0 + LH / 2 + 4} fill={l.c} fontSize={13} fontFamily={font} fontWeight={700}>{l.name}</text><text x={X0 - 6} y={Y(Hh) + 4} textAnchor="end" fontSize={10} fontFamily={font} fill="#7d8896">{Hh.toFixed(1)}V</text><text x={X0 - 6} y={Y(L) + 4} textAnchor="end" fontSize={10} fontFamily={font} fill="#7d8896">{L.toFixed(1)}V</text>
        <polyline fill="none" stroke={l.c} strokeWidth={1.6} strokeLinejoin="round" points={env(l.v, i0, i1, PW, c => X0 + c, Y)} /></g>; })}
    <g transform={`translate(0 ${12 + bus.lanes.length * LH})`}><text x={8} y={FH / 2 + 4} fill="#d6dae2" fontSize={13} fontFamily={font} fontWeight={700}>{T('Décodage', 'Decode')}</text>
      {frames.map((f, i) => { const a = Math.max(X0, tx_(f.t0)), b = Math.min(X0 + PW, tx_(f.t1)), wd = Math.max(2, b - a); return <g key={i}><rect x={a} y={6} width={wd} height={FH - 12} rx={4} fill={f.err ? KIND.err : KIND[f.kind] ?? '#5b6b82'} opacity={0.9} stroke="#000" strokeWidth={0.6}><title>{f.text}{f.err ? ` — ${f.err}` : ''}</title></rect>{wd > f.text.length * 7 + 6 && <text x={a + wd / 2} y={FH / 2 + 4} textAnchor="middle" fontSize={12} fontFamily={font} fill="#fff" pointerEvents="none">{f.text}</text>}</g>; })}</g>
    <g fontSize={11} fontFamily={font} fill="#9aa3b2">{Array.from({ length: 6 }, (_, i) => t0 + w * i / 5).map((t, i) => <text key={i} x={tx_(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === 5 ? 'end' : 'middle'}>{si(t, 's')}</text>)}</g>
    <title>{tx(lang, 'Chronogramme', 'Timing diagram')}</title></svg>;
}

// ─── Onglet ───
const PROTOS: [Proto, string][] = [['uart', 'UART'], ['rs232', 'RS-232'], ['rs485', 'RS-485'], ['i2c', 'I²C'], ['spi', 'SPI'], ['can', 'CAN']];
const LV = { ok: '✓', warn: '⚠', fail: '✗' } as const; const LC = { ok: '#2ea043', warn: '#e8a90d', fail: '#e5484d' } as const;
export default function BusTab({ T, lang, circuit, B, nl, on }: { T: TF; lang: string; circuit: Circuit; B: Bench; nl: Netlist | null; on: boolean }) {
  const [p, setP] = useState<P>(mem.p); const set = (q: Partial<P>) => { const n = { ...p, ...q }; mem.p = n; setP(n); }; const L = (o: { fr: string; en: string }) => tx(lang, o.fr, o.en);
  const probe = useMemo(() => {
    if (!p.probe || !on || !nl) return null; const node = (h?: string) => { const k = h ? pinAtHole(circuit, h) : null; return k ? nl.pinNode.get(k) : undefined; }, a = node(B.ch1), b = node(B.ch2); if (a === undefined) return null;
    const Tw = p.proto === 'i2c' ? 40 / I2C_MODES[p.i2c].f : p.proto === 'can' ? 150 / p.canBaud : 40 / p.baud, N = 8192; try { const cap = capture(nl, Tw, N, N); return { a: Float64Array.from(column(cap, a)), b: b !== undefined ? Float64Array.from(column(cap, b)) : null, fs: N / Tw }; } catch { return null; }
  }, [p.probe, p.proto, p.baud, p.canBaud, p.i2c, on, nl, circuit, B.ch1, B.ch2]);
  const bus = useMemo(() => localize(build(p, T, probe), lang), [p, probe, lang]);
  const num = (k: keyof P, label: string, step = 1, min = 0) => <label className="anal-f">{label}<input type="number" value={p[k] as number} step={step} min={min} onChange={e => { const v = +e.target.value; if (isFinite(v)) set({ [k]: v } as Partial<P>); }} /></label>;
  const rng_ = (k: keyof P, label: string, min: number, max: number, step: number, unit = '') => <label className="anal-f">{label} : <b>{(p[k] as number)}{unit}</b><input type="range" min={min} max={max} step={step} value={p[k] as number} onChange={e => set({ [k]: +e.target.value } as Partial<P>)} /></label>;
  const chk = (k: keyof P, label: string) => <label className="anal-f" style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={!!p[k]} onChange={e => set({ [k]: e.target.checked } as Partial<P>)} />{label}</label>;
  const rm = p.proto === 'i2c' ? i2cPullup(p.vdd, p.cb * 1e-12, p.i2c) : null, ser = p.proto === 'uart' || p.proto === 'rs232' || p.proto === 'rs485';
  const nErr = bus.dec.msgs.filter(m => !m.ok).length, bad = bus.checks.filter(c => c.level === 'fail').length;
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      {bus.err ? <p className="hint">{bus.err}</p> : <>
        <Timeline bus={bus} zoom={p.zoom} pos={p.pos} T={T} lang={lang} />
        <div className="row" style={{ gap: 12, margin: '4px 0', flexWrap: 'wrap' }}><label className="anal-f" style={{ flex: 1, minWidth: 140 }}>Zoom ×{p.zoom}<input type="range" min={1} max={64} value={p.zoom} onChange={e => set({ zoom: +e.target.value })} /></label><label className="anal-f" style={{ flex: 2, minWidth: 180 }}>{T('Position', 'Position')}<input type="range" min={0} max={1} step={0.01} value={p.pos} onChange={e => set({ pos: +e.target.value })} /></label></div>
        <p className="hint" style={{ margin: '2px 0' }}>{bus.head} · fs {si(bus.fs, 'Hz')} · {T('traits orange : seuils VIL / VIH du récepteur', 'orange lines: receiver VIL / VIH thresholds')}</p>
        {bus.dec.notes.map((n, i) => <p key={i} className="warn" style={{ margin: '2px 0' }}>⚠ {n}</p>)}
        <table className="anal-t" style={{ textAlign: 'left' }}><thead><tr><th style={{ textAlign: 'left' }}>t</th><th style={{ textAlign: 'left' }}>{T('Message décodé', 'Decoded message')}</th><th /></tr></thead><tbody>
          {bus.dec.msgs.slice(0, 14).map((m, i) => <tr key={i}><td style={{ textAlign: 'left' }}>{si(m.t0, 's')}</td><td style={{ textAlign: 'left', fontFamily: font }}>{m.text}{m.errs.map((e, j) => <div key={j} style={{ color: 'var(--err)', fontSize: '.85em' }}>↳ {e}</div>)}</td><td style={{ color: m.ok ? '#2ea043' : '#e5484d', fontWeight: 700 }}>{m.ok ? '✓' : '✗'}</td></tr>)}
          {!bus.dec.msgs.length && <tr><td colSpan={3} className="hint" style={{ textAlign: 'left' }}>{T('Aucune trame décodée : vérifiez le débit, le format, les seuils et le câblage.', 'No frame decoded: check rate, format, thresholds and wiring.')}</td></tr>}</tbody></table>
        <details className="card" open style={{ margin: '8px 0' }}><summary><b>{T('Contrôles de la fiche technique', 'Datasheet checks')}</b> <span className="hint">{bad ? `${bad} ✗` : '✓'} · {nErr ? `${nErr} ${T('message(s) en erreur', 'message(s) in error')}` : T('aucune erreur de trame', 'no frame error')}</span></summary>
          <ul style={{ margin: '6px 0', paddingInlineStart: 0, listStyle: 'none' }}>{bus.checks.map((c, i) => <li key={i} style={{ margin: '6px 0' }}><span style={{ color: LC[c.level], fontWeight: 700 }}>{LV[c.level]}</span> {L(c)}<div className="hint" style={{ margin: '1px 0 0 18px', fontSize: '.82em' }}>{L(c.why)}</div></li>)}</ul></details>
        <details className="card" style={{ margin: '6px 0' }}><summary><b>{T('Trames et champs décodés', 'Decoded frames and fields')}</b> <span className="hint">({bus.dec.frames.length})</span></summary><p style={{ margin: '6px 0', fontFamily: font, fontSize: '.82em', wordBreak: 'break-word' }}>{bus.dec.frames.slice(0, 120).map((f, i) => <span key={i} style={{ color: f.err ? 'var(--err)' : undefined }}>{f.text}{' · '}</span>)}</p></details></>}
    </div>
    <div className="anal-side">
      <div className="seg" role="group" aria-label={T('Protocole', 'Protocol')} style={{ flexWrap: 'wrap' }}>{PROTOS.map(([k, n]) => <button key={k} aria-pressed={p.proto === k} onClick={() => set({ proto: k, pos: 0, zoom: 1, ...(k === 'rs232' ? { fmt: '8N1' } : {}), ...(k === 'can' ? {} : {}) })}>{n}</button>)}</div>
      <div className="seg" role="group" aria-label={T('Source', 'Source')}><button aria-pressed={!p.probe} onClick={() => set({ probe: false })}>{T('Démonstration', 'Demo')}</button><button aria-pressed={p.probe} onClick={() => set({ probe: true })}>{T('Plaque (CH1/CH2)', 'Board (CH1/CH2)')}</button></div>
      {ser && <><label className="anal-f">{T('Débit (bauds)', 'Baud rate')}<select value={p.baud} onChange={e => set({ baud: +e.target.value })}>{[1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200, 250000, 500000, 1000000].map(b => <option key={b} value={b}>{b}</option>)}</select></label>
        <label className="anal-f">{T('Format (bits · parité · stop)', 'Format (bits · parity · stop)')}<select value={p.fmt} onChange={e => set({ fmt: e.target.value })}>{FMTS.map(f => <option key={f} value={f}>{f}</option>)}</select></label></>}
      {ser && !p.probe && <><label className="anal-f">{T('Texte envoyé', 'Text sent')}<input value={p.msg} maxLength={16} onChange={e => set({ msg: e.target.value })} /></label>
        {rng_('err', T('Écart d\'horloge de l\'émetteur', 'Transmitter clock error'), -12, 12, 0.5, ' %')}</>}
      {(p.proto === 'uart') && !p.probe && <><label className="anal-f">{T('Tension de l\'émetteur', 'Transmitter voltage')}<select value={p.vdd} onChange={e => set({ vdd: +e.target.value })}><option value={3.3}>3,3 V</option><option value={5}>5 V</option></select></label>
        <label className="anal-f">{T('Tension du récepteur', 'Receiver voltage')}<select value={p.rxVdd} onChange={e => set({ rxVdd: +e.target.value })}><option value={3.3}>3,3 V</option><option value={5}>5 V</option></select></label></>}
      {p.proto === 'rs485' && <>{num('len', T('Longueur de câble (m)', 'Cable length (m)'), 10, 1)}{chk('term', T('Terminaison 120 Ω aux deux extrémités', '120 Ω termination at both ends'))}{!p.probe && <>{chk('bias', T('Polarisation fail-safe (repos = « 1 »)', 'Fail-safe bias (idle = "1")'))}{rng_('vcm', T('Décalage de masse (mode commun)', 'Ground offset (common mode)'), -10, 16, 0.5, ' V')}{rng_('cmn', T('Bruit de mode commun', 'Common-mode noise'), 0, 3, 0.1, ' V')}</>}</>}
      {p.proto === 'i2c' && <><label className="anal-f">{T('Mode', 'Mode')}<select value={p.i2c} onChange={e => set({ i2c: e.target.value as I2cMode })}>{(Object.keys(I2C_MODES) as I2cMode[]).map(k => <option key={k} value={k}>{I2C_MODES[k].name}</option>)}</select></label>
        {!p.probe && <><label className="anal-f">{T('Transaction', 'Transaction')}<select value={p.pre} onChange={e => set({ pre: e.target.value })}>{Object.entries(I2C_PRE).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}<option value="custom">{T('Personnalisée (adresse + octets)', 'Custom (address + bytes)')}</option></select></label>
          {p.pre === 'custom' && <div className="row" style={{ gap: 6 }}><label className="anal-f" style={{ flex: 1 }}>{T('Adresse (hex)', 'Address (hex)')}<input value={p.addr} onChange={e => set({ addr: e.target.value })} /></label><label className="anal-f" style={{ flex: 2 }}>{T('Octets (hex)', 'Bytes (hex)')}<input value={p.data} onChange={e => set({ data: e.target.value })} /></label></div>}
          <label className="anal-f">{T('Tension du bus', 'Bus voltage')}<select value={p.vdd} onChange={e => set({ vdd: +e.target.value })}><option value={3.3}>3,3 V</option><option value={5}>5 V</option></select></label>
          <label className="anal-f">{T('Résistances de rappel (pull-up)', 'Pull-up resistors')}<select value={p.rp} onChange={e => set({ rp: +e.target.value })}>{[470, 1000, 2200, 4700, 10000, 22000, 47000, 100000].map(r => <option key={r} value={r}>{si(r, 'Ω')}</option>)}</select></label>
          {rng_('cb', T('Capacité du bus (câbles + composants)', 'Bus capacitance (wires + devices)'), 10, 600, 10, ' pF')}</>}
        {rm && <p className="hint" style={{ margin: 0 }}>{T('Plage permise par la norme', 'Range allowed by the standard')} : <b>{si(rm.rmin, 'Ω')}</b> … <b>{si(rm.rmax, 'Ω')}</b></p>}</>}
      {p.proto === 'spi' && <>{!p.probe && <><label className="anal-f">{T('Échange', 'Exchange')}<select value={p.spiPre} onChange={e => set({ spiPre: e.target.value })}>{Object.entries(SPI_PRE).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}<option value="custom">{T('Personnalisé', 'Custom')}</option></select></label>
        {p.spiPre === 'custom' && <><label className="anal-f">MOSI (hex)<input value={p.mosi} onChange={e => set({ mosi: e.target.value })} /></label><label className="anal-f">MISO (hex)<input value={p.miso} onChange={e => set({ miso: e.target.value })} /></label></>}
        <label className="anal-f">{T('Horloge SCK', 'SCK clock')}<select value={p.spiHz} onChange={e => set({ spiHz: +e.target.value })}>{[100e3, 500e3, 1e6, 4e6, 10e6, 20e6].map(f => <option key={f} value={f}>{si(f, 'Hz')}</option>)}</select></label>
        <label className="anal-f">{T('Mode du composant (CPOL, CPHA)', 'Device mode (CPOL, CPHA)')}<select value={p.spiMode} onChange={e => set({ spiMode: +e.target.value })}>{[0, 1, 2, 3].map(m => <option key={m} value={m}>{m} ({m >> 1}, {m & 1})</option>)}</select></label>
        {num('edge', T('Temps de montée des fronts (ns)', 'Edge rise time (ns)'), 1, 1)}{num('mdelay', T('Retard de sortie MISO (ns)', 'MISO output delay (ns)'), 10, 0)}{num('fmax', T('Fréquence maximale du composant (Hz)', 'Device maximum frequency (Hz)'), 1e6, 1)}</>}
        <label className="anal-f">{T('Mode du décodeur / maître', 'Decoder / master mode')}<select value={p.decMode} onChange={e => set({ decMode: +e.target.value })}>{[0, 1, 2, 3].map(m => <option key={m} value={m}>{m} ({m >> 1}, {m & 1})</option>)}</select></label>{chk('msb', T('MSB en premier', 'MSB first'))}</>}
      {p.proto === 'can' && <><label className="anal-f">{T('Débit', 'Bit rate')}<select value={p.canBaud} onChange={e => set({ canBaud: +e.target.value })}>{[50000, 125000, 250000, 500000, 1000000].map(b => <option key={b} value={b}>{si(b, 'bit/s')}</option>)}</select></label>
        {!p.probe && <label className="anal-f">{T('Messages', 'Messages')}<select value={p.cpre} onChange={e => set({ cpre: e.target.value })}>{Object.entries(CAN_PRE).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}</select></label>}
        <div className="row" style={{ gap: 6 }}><label className="anal-f" style={{ flex: 1 }}>{T('Résistances 120 Ω', '120 Ω resistors')}<select value={p.terms} onChange={e => set({ terms: +e.target.value })}>{[0, 1, 2, 3].map(k => <option key={k} value={k}>{k}{k === 2 ? ' ✓' : ''}</option>)}</select></label><label className="anal-f" style={{ flex: 1 }}>{T('Longueur (m)', 'Length (m)')}<input type="number" value={p.clen} min={1} onChange={e => set({ clen: Math.max(1, +e.target.value || 1) })} /></label></div>
        {rng_('sp', T('Point d\'échantillonnage', 'Sample point'), 0.5, 0.95, 0.025)}
        {!p.probe && <>{chk('noack', T('Aucun autre nœud (pas d\'ACK)', 'No other node (no ACK)'))}{chk('crc', T('Corrompre le CRC', 'Corrupt the CRC'))}{rng_('cerr', T('Écart d\'horloge de l\'émetteur', 'Transmitter clock error'), -3, 3, 0.25, ' %')}</>}</>}
      {!p.probe && p.proto !== 'uart' && p.proto !== 'rs232' && p.proto !== 'rs485' ? null : null}
      {!p.probe && <label className="anal-f">{T('Bruit (V rms)', 'Noise (V rms)')} : {p.noise.toFixed(2)}<input type="range" min={0} max={1} step={0.01} value={p.noise} onChange={e => set({ noise: +e.target.value })} /></label>}
      <p className="hint" style={{ margin: 0 }}>{T('Les signaux de démonstration sont générés avec les modèles de ligne de la fiche technique (montée RC, réflexions) ; le décodeur ne voit que des tensions, comme un vrai analyseur logique.', 'Demo signals are generated with the datasheet line models (RC rise, reflections); the decoder only sees voltages, like a real logic analyzer.')}</p>
    </div></div>;
}
void hexBytes;
