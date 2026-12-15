// Analyseur logique : décodeurs de bus (UART, RS-232/RS-485, I2C, SPI, CAN), générateurs de trames de démonstration, modèles de ligne
// (montée RC d'un bus I2C, réflexions d'une ligne non terminée) et contrôles électriques tirés des fiches techniques.
// Modèles d'enseignement : ils montrent pourquoi les valeurs des fiches techniques existent.

export interface Frame { t0: number; t1: number; kind: string; text: string; err?: string; lane?: number }
export interface Msg { t0: number; t1: number; text: string; ok: boolean; errs: string[] }
export interface Decoded { frames: Frame[]; msgs: Msg[]; notes: string[] }
export type Bits = ArrayLike<number>;
const hex = (n: number, w = 2) => '0x' + n.toString(16).toUpperCase().padStart(w, '0');
export const hexBytes = (b: number[]) => b.map(x => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');
const asc = (n: number) => n >= 32 && n < 127 ? String.fromCharCode(n) : n === 10 ? '\\n' : n === 13 ? '\\r' : n === 9 ? '\\t' : '·';

// ─── Niveaux logiques : seuils avec hystérésis (VIL / VIH), comme un vrai récepteur ───
export function levels(v: ArrayLike<number>, lo = 0.3, hi = 0.7): { lo: number; hi: number; min: number; max: number } {
  let a = Infinity, b = -Infinity; for (let i = 0; i < v.length; i++) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); }
  return { min: a, max: b, lo: a + lo * (b - a), hi: a + hi * (b - a) };
}
export function logic(v: ArrayLike<number>, lo: number, hi: number): Uint8Array {
  const o = new Uint8Array(v.length); let s = v.length && v[0] > (lo + hi) / 2 ? 1 : 0;
  for (let i = 0; i < v.length; i++) { if (v[i] >= hi) s = 1; else if (v[i] <= lo) s = 0; o[i] = s; }
  return o;
}
export const diff = (a: ArrayLike<number>, b: ArrayLike<number>): Float64Array => Float64Array.from({ length: Math.min(a.length, b.length) }, (_, i) => a[i] - b[i]);
// Fronts : indices où le niveau change.
export const edges = (b: Bits): number[] => { const e: number[] = []; for (let i = 1; i < b.length; i++) if (b[i] !== b[i - 1]) e.push(i); return e; };

export const BAUDS = [300, 600, 1200, 2400, 4800, 9600, 14400, 19200, 28800, 38400, 57600, 115200, 230400, 250000, 460800, 500000, 921600, 1000000, 2000000];
export const CAN_RATES = [10000, 20000, 50000, 100000, 125000, 250000, 500000, 800000, 1000000];
// Débit estimé d'après les plus courtes impulsions ; err : écart en % au débit normalisé le plus proche.
export function estimateBaud(b: Bits, fs: number, list = BAUDS): { baud: number; std: number; err: number } | null {
  const e = edges(b); if (e.length < 3) return null; const runs: number[] = []; for (let i = 1; i < e.length; i++) runs.push(e[i] - e[i - 1]);
  const m = Math.min(...runs); if (m < 2) return null; const unit = runs.filter(r => r < 1.5 * m).reduce((s, r) => s + r, 0) / runs.filter(r => r < 1.5 * m).length;
  // affinage : chaque impulsion vaut un nombre entier d'unités
  const est = runs.map(r => r / Math.max(1, Math.round(r / unit))); const Tb = est.reduce((s, x) => s + x, 0) / est.length, baud = fs / Tb;
  const std = list.reduce((p, q) => Math.abs(q - baud) < Math.abs(p - baud) ? q : p); return { baud, std, err: 100 * (baud - std) / std };
}

// ─── UART (aussi RS-232 et RS-485 : la couche logique est la même, seuls les niveaux changent) ───
export interface UartCfg { baud: number; data: number; parity: 'N' | 'E' | 'O'; stop: 1 | 2; inv?: boolean }
export const UART_DEF: UartCfg = { baud: 9600, data: 8, parity: 'N', stop: 1 };
export function decodeUart(bits: Bits, fs: number, c: UartCfg): Decoded {
  const out: Decoded = { frames: [], msgs: [], notes: [] }, b = c.inv ? Array.from(bits, x => 1 - x) : bits, Tb = fs / c.baud, par = c.parity !== 'N' ? 1 : 0; let line: { t0: number; t1: number; bytes: number[]; errs: string[] } | null = null;
  const flush = () => { if (!line) return; const txt = line.bytes.map(asc).join(''); out.msgs.push({ t0: line.t0, t1: line.t1, text: `${txt}  [${hexBytes(line.bytes)}]`, ok: !line.errs.length, errs: line.errs }); line = null; };
  if (Tb < 3) out.notes.push('Débit trop élevé pour la fréquence d\'échantillonnage (moins de 3 échantillons par bit).');
  let i = 1; const n = b.length;
  while (i < n) {
    if (!(b[i - 1] === 1 && b[i] === 0)) { i++; continue; }
    const e = i; if (e + (c.data + par + c.stop + 0.5) * Tb >= n) break;
    if (b[Math.round(e + 0.5 * Tb)] !== 0) { i++; continue; } // impulsion parasite
    let v = 0, ones = 0; for (let k = 0; k < c.data; k++) { const bit = b[Math.round(e + (1.5 + k) * Tb)]; v |= bit << k; ones += bit; }
    let err = ''; const sp = e + (1.5 + c.data) * Tb;
    if (par) { const pb = b[Math.round(sp)]; const want = c.parity === 'E' ? ones & 1 : (ones & 1) ^ 1; if (pb !== want) err = 'parité'; }
    const stopAt = sp + par * Tb; let framing = false; for (let s = 0; s < c.stop; s++) if (b[Math.round(stopAt + s * Tb)] !== 1) framing = true;
    if (framing) err = err ? err + ' + stop' : 'trame (stop)';
    const t0 = e / fs, t1 = (e + (1 + c.data + par + c.stop) * Tb) / fs;
    const gap = line ? t0 - line.t1 : 0; if (line && gap > 4 * (1 + c.data + par + c.stop) * Tb / fs) flush();
    if (!line) line = { t0, t1, bytes: [], errs: [] };
    line.bytes.push(v); line.t1 = t1; if (err) line.errs.push(`${hex(v)} : ${err}`);
    out.frames.push({ t0, t1, kind: err ? 'err' : 'data', text: `${hex(v)} '${asc(v)}'`, err: err || undefined });
    i = framing ? Math.round(e + (1 + c.data + par) * Tb) + 1 : Math.round(e + (c.data + par + c.stop + 0.5) * Tb); // reprend au milieu du dernier bit d'arrêt
  }
  flush(); return out;
}
export function uartBits(bytes: number[], c: UartCfg, gap = 2): number[] {
  const o: number[] = []; for (const by of bytes) {
    o.push(0); let ones = 0; for (let k = 0; k < c.data; k++) { const bit = (by >> k) & 1; ones += bit; o.push(bit); }
    if (c.parity !== 'N') o.push(c.parity === 'E' ? ones & 1 : (ones & 1) ^ 1); for (let s = 0; s < c.stop; s++) o.push(1); for (let g = 0; g < gap; g++) o.push(1);
  } return o;
}
// Échantillonnage d'une suite de bits : baud réel (peut différer du débit attendu), niveau de repos avant/après.
export function bitsToSamples(bits: number[], fs: number, baud: number, idleBefore = 3, idleAfter = 3, idle = 1): Uint8Array {
  const Tb = fs / baud, all = [...Array(idleBefore).fill(idle), ...bits, ...Array(idleAfter).fill(idle)], o = new Uint8Array(Math.ceil(all.length * Tb));
  for (let i = 0; i < o.length; i++) o[i] = all[Math.min(all.length - 1, Math.floor(i / Tb))]; return o;
}

// ─── I2C ───
export interface I2cTxn { addr: number; rw: 'W' | 'R'; data: number[]; nack?: boolean /* personne ne répond à l'adresse */ }
export function decodeI2c(sdaB: Bits, sclB: Bits, fs: number): Decoded {
  const out: Decoded = { frames: [], msgs: [], notes: [] }, n = Math.min(sdaB.length, sclB.length); let inTx = false, bit = 0, val = 0, bt0 = 0, addr = -1, rw = 'W';
  let cur: { t0: number; bytes: number[]; errs: string[]; lastNack: boolean } | null = null;
  const close = (t: number) => { if (!cur) return; if (rw === 'R' && cur.lastNack) { /* NACK du maître sur le dernier octet lu : normal */ cur.errs = cur.errs.filter(e => e !== 'NACK_LAST'); } cur.errs = cur.errs.map(e => e === 'NACK_LAST' ? 'NACK : l\'esclave refuse l\'octet' : e);
    out.msgs.push({ t0: cur.t0, t1: t, text: `${hex(addr)} ${rw === 'W' ? '←' : '→'} ${hexBytes(cur.bytes) || '—'}`, ok: !cur.errs.length, errs: cur.errs }); cur = null; };
  for (let i = 1; i < n; i++) {
    const t = i / fs;
    if (sclB[i] && sclB[i - 1]) {
      if (sdaB[i - 1] && !sdaB[i]) { const rep = inTx; if (inTx && bit) out.frames.push({ t0: bt0, t1: t, kind: 'err', text: 'octet incomplet', err: 'incomplet' }); if (inTx) close(t); inTx = true; bit = 0; val = 0; addr = -1; cur = { t0: t, bytes: [], errs: [], lastNack: false }; out.frames.push({ t0: t, t1: t + 1 / fs, kind: 'start', text: rep ? 'Sr' : 'S' }); continue; }
      if (!sdaB[i - 1] && sdaB[i] && inTx) { if (bit) out.frames.push({ t0: bt0, t1: t, kind: 'err', text: 'octet incomplet', err: 'incomplet' }); out.frames.push({ t0: t, t1: t + 1 / fs, kind: 'stop', text: 'P' }); close(t); inTx = false; continue; }
    }
    if (!inTx || !(sclB[i] && !sclB[i - 1])) continue;
    if (bit === 0) bt0 = t; const s = sdaB[i];
    if (bit < 8) { val = (val << 1) | s; bit++; continue; }
    const nack = s === 1, first = addr < 0; // 9e impulsion : acquittement
    if (first) { addr = val >> 1; rw = val & 1 ? 'R' : 'W'; out.frames.push({ t0: bt0, t1: t + 1 / fs, kind: 'addr', text: `${hex(addr)} ${rw} ${nack ? 'NACK' : 'ACK'}`, err: nack ? 'Personne ne répond : adresse fausse, composant non alimenté ou pull-up absentes.' : undefined }); if (nack) cur!.errs.push(`${hex(addr)} : pas d'acquittement (NACK)`); }
    else { cur!.bytes.push(val); cur!.lastNack = nack; out.frames.push({ t0: bt0, t1: t + 1 / fs, kind: 'data', text: `${hex(val)} ${nack ? 'NACK' : 'ACK'}`, err: nack && rw === 'W' ? 'NACK' : undefined }); if (nack && rw === 'W') cur!.errs.push('NACK_LAST'); }
    bit = 0; val = 0;
  }
  if (inTx) { close(n / fs); out.notes.push('Transaction non terminée (pas de STOP) dans la capture.'); } return out;
}
// Signaux SDA/SCL idéaux : 4 « ticks » par période d'horloge.
export function i2cSignals(txns: I2cTxn[], fs: number, fscl: number): { sda: Uint8Array; scl: Uint8Array } {
  const st: [number, number][] = [[1, 1], [1, 1]]; const put = (sda: number, scl: number, k = 1) => { for (let j = 0; j < k; j++) st.push([sda, scl]); };
  const byte = (v: number, ackLow: boolean, driveBits = true) => { for (let k = 7; k >= 0; k--) { const b = driveBits ? (v >> k) & 1 : 1; put(b, 0); put(b, 1, 2); put(b, 0); } const a = ackLow ? 0 : 1; put(a, 0); put(a, 1, 2); put(a, 0); };
  for (const t of txns) {
    put(1, 1); put(0, 1); put(0, 0); // START : SDA tombe pendant que SCL est haut
    byte((t.addr << 1) | (t.rw === 'R' ? 1 : 0), !t.nack);
    if (!t.nack) t.data.forEach((v, i) => { if (t.rw === 'W') byte(v, true); else { // lecture : l'esclave pilote SDA, le maître acquitte sauf le dernier
      for (let k = 7; k >= 0; k--) { const b = (v >> k) & 1; put(b, 0); put(b, 1, 2); put(b, 0); } const a = i === t.data.length - 1 ? 1 : 0; put(a, 0); put(a, 1, 2); put(a, 0); } });
    put(0, 0); put(0, 1); put(1, 1, 3); // STOP : SDA monte pendant que SCL est haut
  }
  put(1, 1, 4); const tick = fs / (4 * fscl), n = Math.ceil(st.length * tick), sda = new Uint8Array(n), scl = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const [a, b] = st[Math.min(st.length - 1, Math.floor(i / tick))]; sda[i] = a; scl[i] = b; } return { sda, scl };
}

// ─── SPI ───
export interface SpiCfg { mode: 0 | 1 | 2 | 3; bits: number; msb: boolean; csLow: boolean }
export function decodeSpi(sck: Bits, mosi: Bits, miso: Bits | null, cs: Bits | null, fs: number, c: SpiCfg): Decoded {
  const out: Decoded = { frames: [], msgs: [], notes: [] }, n = Math.min(sck.length, mosi.length), cpol = c.mode >> 1, cpha = c.mode & 1, rise = (cpol ^ cpha) === 0;
  let a = 0, b = 0, k = 0, t0 = 0, tx: number[] = [], rx: number[] = [], m0 = 0, active = !cs;
  const idle = sck[0]; if (idle !== cpol) out.notes.push(`L'horloge repose à ${idle} : cela correspond au mode ${idle ? 2 : 0} ou ${idle ? 3 : 1} (CPOL = ${idle}), pas au mode ${c.mode} choisi.`);
  const end = (t: number) => { if (k) out.frames.push({ t0, t1: t, kind: 'err', text: `${k} bit(s) seulement`, err: 'mot incomplet' }); if (tx.length) out.msgs.push({ t0: m0, t1: t, text: `MOSI ${hexBytes(tx)}${miso ? `  ·  MISO ${hexBytes(rx)}` : ''}`, ok: !k, errs: k ? ['mot incomplet'] : [] }); a = b = k = 0; tx = []; rx = []; };
  for (let i = 1; i < n; i++) {
    const t = i / fs;
    if (cs) { const on = c.csLow ? !cs[i] : !!cs[i], was = c.csLow ? !cs[i - 1] : !!cs[i - 1]; if (on && !was) { active = true; m0 = t; a = b = k = 0; tx = []; rx = []; } else if (!on && was) { active = false; end(t); continue; } }
    if (!active || !(rise ? sck[i] && !sck[i - 1] : !sck[i] && sck[i - 1])) continue;
    if (!k) t0 = t; if (!tx.length && !k && !cs) m0 = t;
    const sm = mosi[i], sr = miso ? miso[i] : 0; a = c.msb ? (a << 1) | sm : a | (sm << k); b = c.msb ? (b << 1) | sr : b | (sr << k); k++;
    if (k === c.bits) { tx.push(a); rx.push(b); out.frames.push({ t0, t1: t + 1 / fs, kind: 'data', text: `${hex(a, Math.ceil(c.bits / 4))}${miso ? ` / ${hex(b, Math.ceil(c.bits / 4))}` : ''}`, lane: 0 }); a = b = k = 0; }
  }
  if (!cs) end(n / fs); return out;
}
export interface SpiWord { mosi: number; miso: number }
export function spiSignals(words: SpiWord[][], fs: number, fsck: number, c: SpiCfg): { sck: Uint8Array; mosi: Uint8Array; miso: Uint8Array; cs: Uint8Array } {
  const half = fs / (2 * fsck), cpol = c.mode >> 1, cpha = c.mode & 1; const st: [number, number, number, number][] = []; // sck, mosi, miso, cs
  const put = (s: number, mo: number, mi: number, cs: number, k = 1) => { for (let j = 0; j < k; j++) st.push([s, mo, mi, cs]); }; const off = c.csLow ? 1 : 0, on = 1 - off;
  put(cpol, 0, 0, off, 4);
  for (const frame of words) {
    put(cpol, 0, 0, on, 2);
    for (const w of frame) for (let q = 0; q < c.bits; q++) {
      const sh = c.msb ? c.bits - 1 - q : q, mo = (w.mosi >> sh) & 1, mi = (w.miso >> sh) & 1;
      // CPHA 0 : la donnée est posée avant le premier front ; CPHA 1 : posée sur le premier front
      if (cpha === 0) { put(cpol, mo, mi, on, 1); put(cpol ^ 1, mo, mi, on, 1); } else { put(cpol, 0, 0, on, 0); put(cpol ^ 1, mo, mi, on, 1); put(cpol, mo, mi, on, 1); }
    }
    put(cpol, 0, 0, on, 2); put(cpol, 0, 0, off, 4);
  }
  const n = Math.ceil(st.length * half), o = { sck: new Uint8Array(n), mosi: new Uint8Array(n), miso: new Uint8Array(n), cs: new Uint8Array(n) };
  for (let i = 0; i < n; i++) { const s = st[Math.min(st.length - 1, Math.floor(i / half))]; o.sck[i] = s[0]; o.mosi[i] = s[1]; o.miso[i] = s[2]; o.cs[i] = s[3]; } return o;
}

// ─── CAN 2.0A/B : bits dominants = 0, récessifs = 1 ───
export interface CanFrame { id: number; ext?: boolean; rtr?: boolean; data: number[]; ack?: boolean }
export const crc15 = (bits: number[]) => { let crc = 0; for (const b of bits) { const nx = b ^ ((crc >> 14) & 1); crc = (crc << 1) & 0x7fff; if (nx) crc ^= 0x4599; } return crc; };
const bitsOf = (v: number, n: number) => Array.from({ length: n }, (_, i) => (v >> (n - 1 - i)) & 1);
const stuff = (b: number[]) => { const o: number[] = []; let run = 0, last = -1; for (const x of b) { o.push(x); run = x === last ? run + 1 : 1; last = x; if (run === 5) { o.push(1 - x); last = 1 - x; run = 1; } } return o; };
export function canBits(f: CanFrame, badCrc = false): number[] {
  const dlc = f.data.length, head = f.ext ? [0, ...bitsOf(f.id >> 18, 11), 1, 1, ...bitsOf(f.id & 0x3ffff, 18), f.rtr ? 1 : 0, 0, 0, ...bitsOf(dlc, 4)] : [0, ...bitsOf(f.id, 11), f.rtr ? 1 : 0, 0, 0, ...bitsOf(dlc, 4)];
  const body = [...head, ...(f.rtr ? [] : f.data.flatMap(v => bitsOf(v, 8)))]; const crc = crc15(body) ^ (badCrc ? 0x0155 : 0);
  return [...stuff([...body, ...bitsOf(crc, 15)]), 1, f.ack === false ? 1 : 0, 1, ...Array(7).fill(1), ...Array(3).fill(1)];
}
export function decodeCan(bits: Bits, fs: number, baud: number, sample = 0.875): Decoded {
  const out: Decoded = { frames: [], msgs: [], notes: [] }, Tb = fs / baud, n = bits.length; let i = 1;
  if (Tb < 4) out.notes.push('Moins de 4 échantillons par bit : augmentez la fréquence d\'échantillonnage.');
  while (i < n) {
    // SOF : front descendant après un bus récessif d'au moins 6 bits
    if (!(bits[i - 1] === 1 && bits[i] === 0)) { i++; continue; }
    let rec = 0; for (let j = i - 1; j >= 0 && bits[j] === 1 && rec < 7 * Tb; j--) rec++; if (rec < 6 * Tb && i > 7 * Tb) { i++; continue; }
    let s0 = i; const at = (k: number) => bits[Math.min(n - 1, Math.floor(s0 + (k + sample) * Tb))];
    const resync = (k: number) => { const a = Math.floor(s0 + (k + sample) * Tb), z = Math.floor(s0 + (k + 1 + sample) * Tb); for (let j = a + 1; j <= Math.min(n - 1, z); j++) if (bits[j] !== bits[j - 1]) { const ns = j - (k + 1) * Tb; if (Math.abs(ns - s0) < 0.3 * Tb) s0 = ns; break; } };
    const raw: number[] = []; let D: number[] = [], rIdx: number[] = [], run = 0, last = -1, need = 0, k = 0, errs: string[] = [], stuffErr = false;
    while (true) { // lecture avec dé-bourrage
      if (s0 + (k + 1) * Tb >= n) break; const b = at(k); raw.push(b); resync(k); k++;
      if (run === 5) { if (b === last) { errs.push('erreur de bourrage (6 bits identiques)'); stuffErr = true; break; } last = b; run = 1; continue; }
      run = b === last ? run + 1 : 1; last = b; D.push(b); rIdx.push(k - 1);
      if (D.length >= 14 && !need) { const ide = D[13]; const hdr = ide ? 39 : 19; if (D.length === hdr) { const dlc = D.slice(hdr - 4, hdr).reduce((a, x) => (a << 1) | x, 0); const rtr = ide ? D[32] : D[12]; need = hdr + (rtr ? 0 : 8 * Math.min(dlc, 8)) + 15; } }
      if (need && D.length === need) { if (run === 5 && s0 + (k + 1) * Tb < n) { raw.push(at(k)); resync(k); k++; } break; } // un bit de bourrage peut suivre le dernier bit du CRC
    }
    const t = (kk: number) => (s0 + kk * Tb) / fs; const f0 = rIdx.length ? t(rIdx[0]) : i / fs;
    if (stuffErr || !need || D.length < need) { out.frames.push({ t0: f0, t1: t(k), kind: 'err', text: 'trame invalide', err: errs[0] ?? 'trame incomplète' }); out.msgs.push({ t0: f0, t1: t(k), text: 'trame invalide', ok: false, errs: errs.length ? errs : ['trame incomplète'] }); i = Math.max(i + 1, Math.round(s0 + k * Tb)); continue; }
    const ide = D[13], hdr = ide ? 39 : 19; const idv = ide ? (D.slice(1, 12).reduce((a, x) => (a << 1) | x, 0) * 262144) + D.slice(14, 32).reduce((a, x) => (a << 1) | x, 0) : D.slice(1, 12).reduce((a, x) => (a << 1) | x, 0);
    const rtr = ide ? D[32] : D[12], dlc = D.slice(hdr - 4, hdr).reduce((a, x) => (a << 1) | x, 0), nb = rtr ? 0 : Math.min(dlc, 8), data: number[] = [];
    for (let q = 0; q < nb; q++) data.push(D.slice(hdr + 8 * q, hdr + 8 * q + 8).reduce((a, x) => (a << 1) | x, 0));
    const crcRx = D.slice(need - 15, need).reduce((a, x) => (a << 1) | x, 0), crcOk = crc15(D.slice(0, need - 15)) === crcRx;
    // champs de fin (sans bourrage) : délimiteur CRC, ACK, délimiteur ACK, EOF
    const tailAt = k; const tail: number[] = []; for (let q = 0; q < 10; q++) { if (s0 + (k + 1) * Tb >= n) break; tail.push(at(k)); resync(k); k++; }
    const ack = tail[1] === 0; const form = tail[0] === 1 && tail[2] === 1 && tail.slice(3).every(x => x === 1) && tail.length === 10;
    if (!crcOk) errs.push(`CRC faux (reçu 0x${crcRx.toString(16)}, calculé 0x${crc15(D.slice(0, need - 15)).toString(16)})`);
    if (!ack) errs.push('pas d\'acquittement : aucun autre nœud ne l\'a reçue (câblage, débit ou terminaison ?)'); if (!form) errs.push('erreur de forme (délimiteur ou EOF)');
    const fr = (a: number, b: number, kind: string, text: string, err?: string) => out.frames.push({ t0: t(rIdx[a]), t1: t(rIdx[Math.min(b, rIdx.length - 1)] + 1), kind, text, err });
    fr(0, 0, 'start', 'SOF'); fr(1, ide ? 31 : 11, 'id', `ID ${ide ? hex(idv, 8) : hex(idv, 3)}`); fr(ide ? 32 : 12, hdr - 5, 'ctl', `${ide ? 'EXT ' : ''}${rtr ? 'RTR' : 'DATA'}`); fr(hdr - 4, hdr - 1, 'dlc', `DLC ${dlc}`);
    data.forEach((v, q) => fr(hdr + 8 * q, hdr + 8 * q + 7, 'data', hex(v))); fr(need - 15, need - 1, 'crc', `CRC ${crcOk ? 'ok' : '✗'}`, crcOk ? undefined : errs[0]);
    out.frames.push({ t0: t(tailAt + 1), t1: t(tailAt + 2), kind: 'ack', text: ack ? 'ACK' : 'no ACK', err: ack ? undefined : 'pas d\'acquittement' }, { t0: t(tailAt + 3), t1: t(tailAt + tail.length), kind: 'eof', text: 'EOF' });
    out.msgs.push({ t0: f0, t1: t(k), text: `ID ${ide ? hex(idv, 8) : hex(idv, 3)} · DLC ${dlc}${rtr ? ' · RTR' : ` · ${hexBytes(data) || '—'}`}`, ok: !errs.length, errs });
    i = Math.round(s0 + k * Tb); if (i < 1) i = 1;
  }
  return out;
}
export const canSamples = (f: CanFrame[], fs: number, baud: number, badCrc = false) => bitsToSamples(f.flatMap(x => canBits(x, badCrc)), fs, baud, 12, 12, 1);

// ─── Modèles de ligne et de niveaux (signaux analogiques de démonstration) ───
export const drive = (b: ArrayLike<number>, lo: number, hi: number) => Float64Array.from({ length: b.length }, (_, i) => b[i] ? hi : lo);
// Réponse du premier ordre : montée en τr vers hi, descente en τf vers lo. I2C : τr = Rp·Cb (collecteur ouvert), τf = Ron·Cb très court.
export function rc(b: ArrayLike<number>, fs: number, lo: number, hi: number, tauR: number, tauF: number): Float64Array {
  const o = new Float64Array(b.length); let y = b.length && b[0] ? hi : lo; const kr = 1 - Math.exp(-1 / (fs * Math.max(tauR, 1e-12))), kf = 1 - Math.exp(-1 / (fs * Math.max(tauF, 1e-12)));
  for (let i = 0; i < b.length; i++) { const tg = b[i] ? hi : lo; y += (tg - y) * (tg > y ? kr : kf); o[i] = y; } return o;
}
// Ligne sans pertes de longueur L (m), vitesse 0,66 c : somme des échos entre un émetteur de coefficient rhoS et une charge rhoL.
export const velocity = 0.66 * 3e8;
export function line(x: Float64Array, fs: number, len: number, zl: number, zs = 10, z0 = 120): Float64Array {
  const td = len / velocity, rL = (zl - z0) / (zl + z0), rS = (zs - z0) / (zs + z0), d = Math.round(td * fs), o = new Float64Array(x.length); if (d < 1) return Float64Array.from(x);
  for (let i = 0; i < x.length; i++) { let y = 0, g = 1 + rL; for (let k = 0; k < 9; k++) { const j = i - (2 * k + 1) * d; if (j >= 0) y += g * x[j]; g *= rL * rS; } o[i] = y; }
  const base = x[0]; for (let i = 0; i < Math.min(o.length, 2 * d); i++) if (o[i] === 0) o[i] = base * (1 + rL); return o;
}
export const addNoise = (x: Float64Array, sigma: number, rnd: () => number): Float64Array => { const o = Float64Array.from(x); for (let i = 0; i < o.length; i++) o[i] += sigma * Math.sqrt(-2 * Math.log(Math.max(rnd(), 1e-12))) * Math.cos(2 * Math.PI * rnd()); return o; };

// ─── Mesures électriques sur un signal analogique ───
// Temps de montée entre deux fractions de l'excursion (I2C : 30 % à 70 % ; usage général : 10 % à 90 %).
export function riseTime(v: ArrayLike<number>, fs: number, a = 0.3, b = 0.7): number | null {
  const L = levels(v), pp = L.max - L.min; if (pp <= 0) return null; const ta = L.min + a * pp, tb = L.min + b * pp; let best: number | null = null, t0: number | null = null;
  for (let i = 1; i < v.length; i++) { if (v[i - 1] < ta && v[i] >= ta) t0 = i - (v[i] - ta) / (v[i] - v[i - 1]); if (t0 !== null && v[i - 1] < tb && v[i] >= tb) { const t1 = i - (v[i] - tb) / (v[i] - v[i - 1]); const r = (t1 - t0) / fs; best = best === null ? r : Math.max(best, r); t0 = null; } }
  return best;
}
export const overshoot = (v: ArrayLike<number>) => { const L = levels(v), pp = L.max - L.min; if (pp <= 0) return 0; const s = Array.from(v).sort((x, y) => x - y), lo = s[Math.floor(0.05 * s.length)], hi = s[Math.floor(0.95 * s.length)]; return 100 * Math.max(0, (L.max - hi), (lo - L.min)) / Math.max(hi - lo, 1e-9); };

// ─── Contrôles issus des fiches techniques ───
export type Level = 'ok' | 'warn' | 'fail';
export interface Check { level: Level; fr: string; en: string; why: { fr: string; en: string } }
const chk = (cond: boolean, soft: boolean, fr: string, en: string, whyFr: string, whyEn: string): Check => ({ level: cond ? 'ok' : soft ? 'warn' : 'fail', fr, en, why: { fr: whyFr, en: whyEn } });
const f1 = (x: number) => (+x.toPrecision(3)).toString(); const ns = (x: number) => f1(x * 1e9) + ' ns';
export const I2C_MODES = { std: { name: 'Standard 100 kHz', f: 100e3, tr: 1000e-9, tHigh: 4e-6 }, fast: { name: 'Fast 400 kHz', f: 400e3, tr: 300e-9, tHigh: 0.6e-6 }, fmp: { name: 'Fast+ 1 MHz', f: 1e6, tr: 120e-9, tHigh: 0.26e-6 } } as const;
export type I2cMode = keyof typeof I2C_MODES;
// Résistances de rappel admissibles (UM10204) : Rmin d'après le courant de sortie 3 mA à VOL 0,4 V ; Rmax d'après le temps de montée et la capacité du bus.
export const i2cPullup = (vdd: number, cb: number, mode: I2cMode) => ({ rmin: (vdd - 0.4) / 3e-3, rmax: I2C_MODES[mode].tr / (0.8473 * cb) });
export function checkI2c(sda: ArrayLike<number>, scl: ArrayLike<number>, fs: number, o: { vdd: number; mode: I2cMode; rp?: number; cb?: number; fscl?: number }): Check[] {
  const m = I2C_MODES[o.mode], out: Check[] = [], trS = riseTime(sda, fs), trC = riseTime(scl, fs), tr = Math.max(trS ?? 0, trC ?? 0), L = levels(scl);
  if (trS !== null || trC !== null) out.push(chk(tr <= m.tr, tr <= m.tr * 1.3, `Temps de montée ${ns(tr)} (30→70 %), maximum ${ns(m.tr)} en ${m.name}`, `Rise time ${ns(tr)} (30→70 %), maximum ${ns(m.tr)} in ${m.name}`, 'Les pull-ups chargent la capacité du bus : t = 0,85·R·C. Trop lent, SCL n\'atteint plus 0,7·VDD pendant sa phase haute et les bits se perdent.', 'Pull-ups charge the bus capacitance: t = 0.85·R·C. Too slow, SCL no longer reaches 0.7·VDD during its high phase and bits are lost.'));
  out.push(chk(L.min <= 0.4 + 1e-9 || L.min < 0.1 * o.vdd, false, `Niveau bas ${f1(L.min)} V (VOL max 0,4 V)`, `Low level ${f1(L.min)} V (VOL max 0.4 V)`, 'Le transistor de sortie doit tenir 3 mA à 0,4 V : une pull-up trop faible (R < Rmin) dépasse le courant admissible.', 'The output transistor must sink 3 mA at 0.4 V: a pull-up that is too strong (R < Rmin) exceeds the rated current.'));
  if (o.rp !== undefined && o.cb !== undefined) { const r = i2cPullup(o.vdd, o.cb, o.mode); out.push(chk(o.rp >= r.rmin && o.rp <= r.rmax, o.rp >= r.rmin * 0.7 && o.rp <= r.rmax * 1.3, `Pull-up ${f1(o.rp / 1000)} kΩ : plage permise ${f1(r.rmin / 1000)} à ${f1(r.rmax / 1000)} kΩ (bus ${f1(o.cb * 1e12)} pF)`, `Pull-up ${f1(o.rp / 1000)} kΩ: allowed range ${f1(r.rmin / 1000)} to ${f1(r.rmax / 1000)} kΩ (bus ${f1(o.cb * 1e12)} pF)`, 'Entre Rmin (courant) et Rmax (vitesse), il existe une fenêtre : plus le bus est long, plus elle se ferme.', 'Between Rmin (current) and Rmax (speed) there is a window: the longer the bus, the smaller it gets.')); out.push(chk(o.cb <= 400e-12, false, `Capacité du bus ${f1(o.cb * 1e12)} pF (maximum 400 pF)`, `Bus capacitance ${f1(o.cb * 1e12)} pF (maximum 400 pF)`, 'La norme I2C limite le bus à 400 pF : au-delà, aucune résistance de rappel ne convient.', 'The I2C standard limits the bus to 400 pF: beyond, no pull-up value works.')); }
  if (o.fscl) out.push(chk(o.fscl <= m.f * 1.02, false, `Horloge ${f1(o.fscl / 1000)} kHz (maximum ${f1(m.f / 1000)} kHz en ${m.name})`, `Clock ${f1(o.fscl / 1000)} kHz (maximum ${f1(m.f / 1000)} kHz in ${m.name})`, 'Chaque composant annonce son mode maximal : le plus lent du bus impose sa vitesse à tous.', 'Each device states its top mode: the slowest on the bus sets the speed for all.'));
  return out;
}
export function checkUart(measured: { baud: number; std: number; err: number } | null, cfg: UartCfg, framingErrors: number, v?: { min: number; max: number }): Check[] {
  const out: Check[] = [];
  if (measured) out.push(chk(Math.abs(measured.err) <= 2, Math.abs(measured.err) <= 3.5, `Débit mesuré ${f1(measured.baud)} Bd (${measured.err >= 0 ? '+' : ''}${f1(measured.err)} % de ${measured.std})`, `Measured rate ${f1(measured.baud)} Bd (${measured.err >= 0 ? '+' : ''}${f1(measured.err)} % from ${measured.std})`, 'L\'UART échantillonne au milieu du bit : l\'erreur cumulée sur 10 bits doit rester sous un demi-bit, soit environ ±3 % au total entre les deux côtés.', 'The UART samples in mid-bit: the error accumulated over 10 bits must stay under half a bit, about ±3 % total between both sides.'));
  if (measured) out.push(chk(Math.abs(measured.std - cfg.baud) < 1, false, `Débit réglé ${cfg.baud} Bd`, `Configured rate ${cfg.baud} Bd`, 'Les deux côtés doivent être réglés sur le même débit, sinon on lit des caractères faux.', 'Both sides must use the same rate, otherwise you read wrong characters.'));
  out.push(chk(framingErrors === 0, false, framingErrors ? `${framingErrors} erreur(s) de trame ou de parité` : 'Aucune erreur de trame ni de parité', framingErrors ? `${framingErrors} framing or parity error(s)` : 'No framing or parity errors', 'Une erreur de trame vient presque toujours d\'un mauvais débit, d\'un format différent (8N1, 7E1…) ou de niveaux de tension non compatibles.', 'A framing error almost always comes from a wrong rate, a different format (8N1, 7E1…) or incompatible voltage levels.'));
  if (v) { const pp = v.max - v.min; out.push(chk(pp >= 2.4 || pp < 0.1, false, `Excursion ${f1(pp)} V`, `Swing ${f1(pp)} V`, 'Un UART 3,3 V relié à un 5 V sans adaptation de niveau : l\'entrée 5 V demande 0,7·VDD = 3,5 V pour voir un « 1 ».', 'A 3.3 V UART wired to a 5 V one without level shifting: the 5 V input needs 0.7·VDD = 3.5 V to see a "1".')); }
  return out;
}
export const RS485_MAX_BAUD = (lenM: number) => lenM <= 12 ? 10e6 : Math.min(10e6, 1.2e9 / Math.max(lenM, 1) * 1); // règle usuelle : débit × longueur ≤ ~ 1,2·10⁹ (b/s·m) sur 24 AWG
export function checkRs485(d: ArrayLike<number>, o: { baud: number; lenM: number; term: boolean; bias: boolean; vcm?: number }): Check[] {
  const L = levels(d), pp = L.max - L.min, os = overshoot(d), out: Check[] = [], idle = Array.from(d).sort((a, b) => a - b)[Math.floor(d.length * 0.5)];
  out.push(chk(pp >= 2 * 1.5 * 0.9 || L.max >= 1.5 && L.min <= -1.5, pp >= 2.0, `Tension différentielle ${f1(L.min)} … ${f1(L.max)} V (driver ≥ ±1,5 V sur 54 Ω)`, `Differential voltage ${f1(L.min)} … ${f1(L.max)} V (driver ≥ ±1.5 V into 54 Ω)`, 'TIA/EIA-485 : le driver doit donner au moins 1,5 V sur 54 Ω (deux terminaisons de 120 Ω en parallèle).', 'TIA/EIA-485: the driver must give at least 1.5 V into 54 Ω (two 120 Ω terminations in parallel).'));
  out.push(chk(Math.min(Math.abs(L.max), Math.abs(L.min)) > 0.2 + 0.1, Math.min(Math.abs(L.max), Math.abs(L.min)) > 0.2, `Marge sur le seuil du récepteur : ${f1(Math.min(Math.abs(L.max), Math.abs(L.min)) - 0.2)} V (seuil ±200 mV)`, `Margin over the receiver threshold: ${f1(Math.min(Math.abs(L.max), Math.abs(L.min)) - 0.2)} V (threshold ±200 mV)`, 'Le récepteur décide « 0 » au-dessus de +200 mV et « 1 » sous −200 mV ; entre les deux, l\'état est indéterminé.', 'The receiver decides "0" above +200 mV and "1" below −200 mV; in between the state is undefined.'));
  out.push(chk(os < 25, os < 40, `Dépassement ${f1(os)} % sur les fronts`, `Overshoot ${f1(os)} % on the edges`, o.term ? 'Avec terminaison de 120 Ω à chaque extrémité, la ligne est adaptée : peu de réflexions.' : 'Sans terminaison, l\'onde se réfléchit en bout de ligne et revient : sonnerie, voire bits faux si le temps aller-retour dépasse le temps de bit.', o.term ? 'With 120 Ω at each end the line is matched: few reflections.' : 'Without termination the wave bounces at the line end and returns: ringing, even wrong bits when the round trip exceeds the bit time.'));
  const tbit = 1 / o.baud, rt = 2 * o.lenM / velocity; out.push(chk(o.term || rt < 0.1 * tbit, rt < 0.3 * tbit, `Terminaison ${o.term ? '120 Ω aux extrémités' : 'absente'} · aller-retour ${ns(rt)} pour un bit de ${ns(tbit)}`, `Termination ${o.term ? '120 Ω at both ends' : 'missing'} · round trip ${ns(rt)} for a ${ns(tbit)} bit`, 'Règle : on termine quand le temps aller-retour dépasse ~10 % du temps de bit (ou du temps de montée).', 'Rule: terminate when the round trip exceeds ~10 % of the bit time (or of the rise time).'));
  out.push(chk(Math.abs(idle) > 0.2 || !o.bias ? Math.abs(idle) > 0.2 : true, Math.abs(idle) > 0.2, `Ligne au repos : ${f1(idle)} V ${Math.abs(idle) > 0.2 ? '(état « 1 » franc)' : '(indéterminé)'}`, `Idle line: ${f1(idle)} V ${Math.abs(idle) > 0.2 ? '(clear "1" state)' : '(undefined)'}`, 'Quand personne n\'émet, la ligne flotte et capte du bruit : des résistances de polarisation (fail-safe, ~560 Ω) imposent un « 1 » au repos.', 'When nobody transmits the line floats and picks up noise: bias resistors (fail-safe, ~560 Ω) force an idle "1".'));
  if (o.vcm !== undefined) out.push(chk(o.vcm >= -7 && o.vcm <= 12, false, `Mode commun ${f1(o.vcm)} V (plage −7 … +12 V)`, `Common mode ${f1(o.vcm)} V (range −7 … +12 V)`, 'Les masses de deux bâtiments diffèrent de plusieurs volts : le récepteur ne tolère que −7 à +12 V.', 'The grounds of two buildings differ by several volts: the receiver tolerates only −7 to +12 V.'));
  out.push(chk(o.baud <= RS485_MAX_BAUD(o.lenM), false, `${f1(o.baud / 1000)} kbit/s sur ${f1(o.lenM)} m (maximum conseillé ${f1(RS485_MAX_BAUD(o.lenM) / 1000)} kbit/s)`, `${f1(o.baud / 1000)} kbit/s over ${f1(o.lenM)} m (advised maximum ${f1(RS485_MAX_BAUD(o.lenM) / 1000)} kbit/s)`, 'Plus la ligne est longue, plus elle filtre les fronts : le débit maximal baisse avec la longueur.', 'The longer the line, the more it filters the edges: the maximum rate falls with length.'));
  return out;
}
// ISO 11898-2 : longueur maximale du bus selon le débit.
export const CAN_MAX_LEN = (baud: number) => baud >= 1e6 ? 40 : baud >= 800e3 ? 50 : baud >= 500e3 ? 100 : baud >= 250e3 ? 250 : baud >= 125e3 ? 500 : baud >= 50e3 ? 1000 : 5000;
export function checkCan(vdiff: ArrayLike<number>, o: { baud: number; lenM: number; terms: number; sample: number }): Check[] {
  const L = levels(vdiff), s = Array.from(vdiff).sort((a, b) => a - b), dom = s[Math.floor(0.95 * s.length)], rec = s[Math.floor(0.3 * s.length)], out: Check[] = [];
  out.push(chk(dom >= 1.5, dom >= 1.2, `Niveau dominant ${f1(dom)} V (nominal 2 V, minimum 1,5 V sur 60 Ω)`, `Dominant level ${f1(dom)} V (nominal 2 V, minimum 1.5 V into 60 Ω)`, 'ISO 11898-2 : une valeur trop basse trahit une terminaison en trop (30 Ω) ou un émetteur trop chargé.', 'ISO 11898-2: a value that is too low betrays a superfluous termination (30 Ω) or an overloaded driver.'));
  out.push(chk(Math.abs(rec) <= 0.5, Math.abs(rec) <= 0.7, `Niveau récessif ${f1(rec)} V (maximum 0,5 V)`, `Recessive level ${f1(rec)} V (maximum 0.5 V)`, 'Le récessif doit rester sous 0,5 V ; le seuil de décision se situe entre 0,5 et 0,9 V.', 'Recessive must stay under 0.5 V; the decision threshold lies between 0.5 and 0.9 V.'));
  out.push(chk(o.terms === 2, false, `${o.terms} résistance(s) de terminaison de 120 Ω (il en faut une à chaque extrémité : 60 Ω mesurés entre CANH et CANL)`, `${o.terms} 120 Ω termination resistor(s) (one at each end is needed: 60 Ω measured between CANH and CANL)`, 'Sans terminaison, les fronts se réfléchissent ; avec trois, la charge est trop lourde. Mesure hors tension : 60 Ω.', 'Without termination the edges reflect; with three the load is too heavy. Power-off measurement: 60 Ω.'));
  out.push(chk(o.lenM <= CAN_MAX_LEN(o.baud), false, `${f1(o.lenM)} m à ${f1(o.baud / 1000)} kbit/s (maximum ${CAN_MAX_LEN(o.baud)} m)`, `${f1(o.lenM)} m at ${f1(o.baud / 1000)} kbit/s (maximum ${CAN_MAX_LEN(o.baud)} m)`, 'Le bit doit se propager aller-retour avant le point d\'échantillonnage (arbitrage bit à bit) : débit × longueur est borné.', 'The bit must travel back and forth before the sample point (bit-wise arbitration): rate × length is bounded.'));
  out.push(chk(o.sample >= 0.75 && o.sample <= 0.875, o.sample >= 0.7 && o.sample <= 0.9, `Point d'échantillonnage ${f1(o.sample * 100)} % (recommandé 75 à 87,5 %)`, `Sample point ${f1(o.sample * 100)} % (recommended 75 to 87.5 %)`, 'Plus tard, c\'est plus sûr face au retard de propagation ; mais il reste moins de temps pour la resynchronisation.', 'Later is safer against propagation delay; but less time remains for resynchronisation.'));
  void L; return out;
}
export function checkSpi(sck: Bits, fs: number, o: { fmax: number; mode: number }): Check[] {
  const e = edges(sck); const half = e.length > 2 ? e.slice(1).map((x, i) => x - e[i]).sort((a, b) => a - b)[Math.floor(e.length / 2)] : 0, f = half ? fs / (2 * half) : 0; const idle = sck[0];
  return [chk(!f || f <= o.fmax, false, `Horloge ${f1(f / 1000)} kHz (maximum du composant ${f1(o.fmax / 1000)} kHz)`, `Clock ${f1(f / 1000)} kHz (device maximum ${f1(o.fmax / 1000)} kHz)`, 'La fiche donne fSCK max, mais aussi les temps d\'établissement et de maintien de MISO : les dépasser donne des bits faux sans aucune erreur visible.', 'The datasheet gives fSCK max, but also the MISO setup and hold times: exceeding them gives wrong bits with no visible error.'),
    chk(idle === (o.mode >> 1), false, `Horloge au repos à ${idle} (mode ${o.mode} : CPOL = ${o.mode >> 1})`, `Clock idles at ${idle} (mode ${o.mode}: CPOL = ${o.mode >> 1})`, 'Le mode SPI (CPOL, CPHA) est celui de l\'esclave, pas du maître : on le lit dans la fiche, rubrique « timing diagram ».', 'The SPI mode (CPOL, CPHA) is the slave\'s, not the master\'s: read it in the datasheet "timing diagram".')];
}
