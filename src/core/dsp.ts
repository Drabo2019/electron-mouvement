// Traitement du signal pour l'analyseur de spectre : FFT à fenêtres, harmoniques (THD, SNR, SINAD, SFDR, ENOB), audio (pondération A/C, tiers d'octave), spectrogramme.
// Modèles d'enseignement : ils expliquent les mesures d'un vrai analyseur, ils ne le remplacent pas.

// ─── Fenêtres ───
export type WinId = 'rect' | 'hann' | 'hamming' | 'bh' | 'flat';
const cosSum = (c: number[]) => (x: number) => c.reduce((s, a, k) => s + (k % 2 ? -a : a) * Math.cos(2 * Math.PI * k * x), 0);
export const WINDOWS: Record<WinId, { fr: string; en: string; f: (x: number) => number; lobe: number; use: { fr: string; en: string } }> = {
  rect: { fr: 'Rectangulaire (aucune)', en: 'Rectangular (none)', f: () => 1, lobe: 1, use: { fr: 'Signal exactement périodique dans la fenêtre, ou transitoires. Fuite spectrale maximale sinon.', en: 'Signal exactly periodic in the window, or transients. Maximum spectral leakage otherwise.' } },
  hann: { fr: 'Hann', en: 'Hann', f: cosSum([0.5, 0.5]), lobe: 2, use: { fr: 'Usage général : bon compromis résolution / fuite.', en: 'General purpose: good resolution / leakage compromise.' } },
  hamming: { fr: 'Hamming', en: 'Hamming', f: cosSum([0.54, 0.46]), lobe: 2, use: { fr: 'Séparer deux raies proches d\'amplitudes voisines.', en: 'Separate two close lines of similar amplitude.' } },
  bh: { fr: 'Blackman-Harris', en: 'Blackman-Harris', f: cosSum([0.35875, 0.48829, 0.14128, 0.01168]), lobe: 4, use: { fr: 'Grande dynamique (> 90 dB) : distorsion, harmoniques faibles.', en: 'High dynamic range (> 90 dB): distortion, weak harmonics.' } },
  flat: { fr: 'Flat-top', en: 'Flat-top', f: cosSum([0.21557895, 0.41663158, 0.277263158, 0.083578947, 0.006947368]), lobe: 5, use: { fr: 'Mesure d\'amplitude exacte d\'une raie (erreur < 0,01 dB), résolution faible.', en: 'Exact line amplitude (error < 0.01 dB), poor resolution.' } },
};
export const windowTable = (id: WinId, n: number): Float64Array => { const w = new Float64Array(n), f = WINDOWS[id].f; for (let i = 0; i < n; i++) w[i] = f(n > 1 ? i / (n - 1) : 0); return w; };

// ─── FFT radix 2 en place ───
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length; if (n & (n - 1)) throw new Error('FFT : taille non puissance de 2');
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const u = i + k, v = u + len / 2; const xr = re[v] * cr - im[v] * ci, xi = re[v] * ci + im[v] * cr; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
export const pow2 = (n: number) => { let p = 1; while (p < n) p <<= 1; return p; };

// ─── Spectre ───
export interface Spec {
  fs: number; n: number; nfft: number; df: number; pad: number;
  f: Float64Array; a: Float64Array; // amplitude efficace de chaque raie (V rms), de 0 à Nyquist
  enbw: number;                     // bande équivalente de bruit de la fenêtre, en cases de résolution (1/(N·dt))
  cg: number; win: WinId;
}
export const dBv = (v: number) => 20 * Math.log10(Math.max(v, 1e-15));
// Fenêtrage puis FFT avec bourrage de zéros (zp = facteur : lisse la courbe sans améliorer la résolution).
export function spectrum(x: ArrayLike<number>, fs: number, win: WinId = 'hann', zp = 2): Spec {
  const n = x.length; if (n < 8) throw new Error('Trop peu d\'échantillons');
  const nfft = pow2(n) * Math.max(1, pow2(zp)); const w = windowTable(win, n); let sw = 0, sw2 = 0, mean = 0; for (let i = 0; i < n; i++) mean += x[i]; mean /= n;
  const re = new Float64Array(nfft), im = new Float64Array(nfft); for (let i = 0; i < n; i++) { re[i] = (x[i] - mean) * w[i]; sw += w[i]; sw2 += w[i] * w[i]; }
  // la moyenne est retirée avant la fenêtre : la case 0 donne la composante continue séparément
  fft(re, im); const m = nfft / 2, f = new Float64Array(m), a = new Float64Array(m);
  for (let k = 0; k < m; k++) { f[k] = k * fs / nfft; a[k] = Math.hypot(re[k], im[k]) * Math.SQRT2 / sw; }
  a[0] = Math.abs(mean);
  return { fs, n, nfft, df: fs / nfft, pad: nfft / n, f, a, enbw: n * sw2 / (sw * sw), cg: sw / n, win };
}
export interface Peak { f: number; v: number; k: number }
// Raie la plus haute autour de la case k, affinée par interpolation parabolique sur le logarithme.
export function refine(s: Spec, k: number): Peak {
  const g = (i: number) => Math.log(Math.max(s.a[Math.max(0, Math.min(s.a.length - 1, i))], 1e-18));
  const a = g(k - 1), b = g(k), c = g(k + 1), den = a - 2 * b + c; const d = den < -1e-12 ? 0.5 * (a - c) / den : 0; const dd = Math.max(-0.5, Math.min(0.5, d));
  return { f: (k + dd) * s.df, v: Math.exp(b - 0.25 * (a - c) * dd), k };
}
export function peaks(s: Spec, count = 8, minDb = -120, fmin = 0, fmax = Infinity): Peak[] {
  const out: Peak[] = [], guard = Math.max(2, Math.round(WINDOWS[s.win].lobe * s.pad)); const lo = Math.max(2, Math.floor(fmin / s.df)), hi = Math.min(s.a.length - 2, Math.ceil(Math.min(fmax, s.fs / 2) / s.df));
  for (let k = lo; k <= hi; k++) { if (s.a[k] >= s.a[k - 1] && s.a[k] > s.a[k + 1] && dBv(s.a[k]) > minDb) { let max = true; for (let j = Math.max(1, k - guard); j <= Math.min(s.a.length - 1, k + guard); j++) if (s.a[j] > s.a[k]) { max = false; break; } if (max) out.push(refine(s, k)); } }
  return out.sort((p, q) => q.v - p.v).slice(0, count);
}
// Moyennage (puissance), maintien du maximum et du minimum d'un balayage à l'autre.
export const avgPower = (list: Spec[]): Float64Array => { const o = new Float64Array(list[0].a.length); for (const s of list) for (let i = 0; i < o.length; i++) o[i] += s.a[i] * s.a[i]; for (let i = 0; i < o.length; i++) o[i] = Math.sqrt(o[i] / list.length); return o; };

// ─── Harmoniques et qualité de signal ───
export interface Harm { n: number; f: number; v: number; dBc: number }
export interface Quality {
  f0: number; v1: number; harms: Harm[]; thd: number; thdDb: number; thdn: number; snr: number; sinad: number; sfdr: number; enob: number; noise: number; spur: Peak | null; dc: number;
}
// Analyse d'un signal à raie fondamentale : f0 imposée ou cherchée (raie la plus haute au-dessus de fmin).
export function quality(s: Spec, f0?: number, nmax = 10, fmin = 0): Quality {
  const lobe = Math.max(2, Math.ceil(WINDOWS[s.win].lobe * s.pad)), top = peaks(s, 1, -150, Math.max(fmin, 1.5 * s.df * lobe), s.fs / 2)[0];
  if (!top) return { f0: 0, v1: 0, harms: [], thd: 0, thdDb: -Infinity, thdn: 0, snr: 0, sinad: 0, sfdr: 0, enob: 0, noise: 0, spur: null, dc: s.a[0] };
  let fund = top; if (f0) { const k = Math.round(f0 / s.df), w = Math.max(lobe, Math.round(0.02 * f0 / s.df)); let b = k; for (let j = Math.max(1, k - w); j <= Math.min(s.a.length - 2, k + w); j++) if (s.a[j] > s.a[b]) b = j; fund = refine(s, b); }
  const F0 = fund.f, harms: Harm[] = [{ n: 1, f: F0, v: fund.v, dBc: 0 }], used = new Set<number>();
  const mark = (k: number) => { for (let j = k - lobe; j <= k + lobe; j++) used.add(j); };
  for (let j = 0; j <= lobe; j++) used.add(j); mark(fund.k);
  for (let h = 2; h <= nmax && h * F0 < s.fs / 2 - lobe * s.df; h++) {
    const k = Math.round(h * F0 / s.df), w = Math.max(2, Math.round(lobe / 2)); let b = k; for (let j = Math.max(1, k - w); j <= Math.min(s.a.length - 2, k + w); j++) if (s.a[j] > s.a[b]) b = j;
    const p = refine(s, b); harms.push({ n: h, f: p.f, v: p.v, dBc: dBv(p.v) - dBv(fund.v) }); mark(b);
  }
  const ph = harms.slice(1).reduce((a, h) => a + h.v * h.v, 0); let pn = 0, spur: Peak | null = null;
  for (let k = 1; k < s.a.length; k++) if (!used.has(k)) pn += s.a[k] * s.a[k]; pn /= s.enbw * s.pad;
  for (const p of peaks(s, 12, -150, 0, s.fs / 2)) if (Math.abs(p.k - fund.k) > lobe && !spur) spur = p;
  const p1 = fund.v * fund.v, thd = Math.sqrt(ph) / fund.v, sinad = 10 * Math.log10(p1 / Math.max(ph + pn, 1e-30));
  return { f0: F0, v1: fund.v, harms, thd, thdDb: 20 * Math.log10(Math.max(thd, 1e-12)), thdn: Math.sqrt(ph + pn) / fund.v, snr: 10 * Math.log10(p1 / Math.max(pn, 1e-30)), sinad, sfdr: spur ? dBv(fund.v) - dBv(spur.v) : Infinity, enob: (sinad - 1.76) / 6.02, noise: Math.sqrt(pn), spur, dc: s.a[0] };
}

// ─── Audio ───
// Pondérations normalisées (CEI 61672) : gain en dB à la fréquence f.
export const aWeight = (f: number) => { const f2 = f * f; return 20 * Math.log10((12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2))) + 2.0; };
export const cWeight = (f: number) => { const f2 = f * f; return 20 * Math.log10((12194 ** 2 * f2) / ((f2 + 20.6 ** 2) * (f2 + 12194 ** 2))) + 0.06; };
export type Weight = 'Z' | 'A' | 'C';
export const weightDb = (w: Weight, f: number) => w === 'A' ? aWeight(f) : w === 'C' ? cWeight(f) : 0;
// Bandes d'octave et de tiers d'octave normalisées (fréquences nominales).
export const THIRD_OCT = [20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000];
export const FULL_OCT = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export interface Band { fc: number; lo: number; hi: number; v: number }
// Niveau efficace par bande (somme des puissances des raies de la bande, pondérée) : base 10 exacte des octaves (G = 10^0.3).
export function bands(s: Spec, centers: number[], third: boolean, w: Weight = 'Z'): Band[] {
  const r = third ? Math.pow(2, 1 / 6) : Math.SQRT2; const bw = s.enbw * s.pad;
  return centers.map(fc => { const lo = fc / r, hi = fc * r; let p = 0; for (let k = Math.max(1, Math.ceil(lo / s.df)); k < s.a.length && k * s.df < hi; k++) p += s.a[k] * s.a[k] * 10 ** (weightDb(w, k * s.df) / 10); return { fc, lo, hi, v: Math.sqrt(p / bw) }; });
}
export interface AudioStats { vrms: number; vpeak: number; crest: number; dbv: number; dbu: number; dbfs: number; dbA: number; dbC: number; thdn: number; dc: number; clip: number }
// Niveaux d'un signal audio : fs pleine échelle en volts crête (0 dBFS), pourcentage d'échantillons écrêtés.
export function audioStats(x: ArrayLike<number>, s: Spec, fullScale = 1, f0?: number): AudioStats {
  let sq = 0, pk = 0, mean = 0, clip = 0; for (let i = 0; i < x.length; i++) mean += x[i]; mean /= x.length;
  for (let i = 0; i < x.length; i++) { const v = x[i] - mean; sq += v * v; pk = Math.max(pk, Math.abs(v)); if (Math.abs(x[i]) >= 0.999 * fullScale) clip++; }
  const vrms = Math.sqrt(sq / x.length), all = [...Array(s.a.length - 1).keys()].map(i => i + 1), bw = s.enbw * s.pad;
  const lev = (w: Weight) => { let p = 0; for (const k of all) p += s.a[k] * s.a[k] * 10 ** (weightDb(w, k * s.df) / 10); return Math.sqrt(p / bw); };
  const q = quality(s, f0, 10, 20);
  return { vrms, vpeak: pk, crest: vrms > 0 ? pk / vrms : 0, dbv: dBv(vrms), dbu: dBv(vrms / 0.7746), dbfs: dBv(vrms / (fullScale / Math.SQRT2)), dbA: dBv(lev('A')), dbC: dBv(lev('C')), thdn: q.thdn, dc: mean, clip: 100 * clip / x.length };
}

// ─── Spectrogramme : trames successives (dB) pour la « cascade » ───
export function spectrogram(x: ArrayLike<number>, fs: number, win: WinId, size = 512, hop = 256, maxFrames = 120): { t: number[]; f: Float64Array; db: Float64Array[] } {
  const db: Float64Array[] = [], t: number[] = []; let f: Float64Array = new Float64Array(0);
  for (let i = 0; i + size <= x.length && db.length < maxFrames; i += hop) { const s = spectrum(Array.prototype.slice.call(x, i, i + size), fs, win, 1); f = s.f; db.push(Float64Array.from(s.a, v => dBv(v))); t.push((i + size / 2) / fs); }
  return { t, f, db };
}

// ─── Signaux de démonstration (graine fixe : résultats reproductibles) ───
export type DemoId = 'sine' | 'square' | 'tri' | 'saw' | 'pwm' | 'noisy' | 'thd' | 'clip' | 'imd' | 'chord' | 'chirp' | 'mains' | 'am' | 'fm' | 'noise';
export const DEMOS: { id: DemoId; fr: string; en: string; f: number; why: { fr: string; en: string } }[] = [
  { id: 'sine', fr: 'Sinus pur', en: 'Pure sine', f: 1000, why: { fr: 'Une seule raie : la référence. Tout le reste est du bruit ou de la distorsion.', en: 'A single line: the reference. Everything else is noise or distortion.' } },
  { id: 'square', fr: 'Carré (50 %)', en: 'Square (50 %)', f: 1000, why: { fr: 'Harmoniques impaires en 1/n : un front raide étale l\'énergie très haut en fréquence (donc de la CEM).', en: 'Odd harmonics falling as 1/n: a sharp edge spreads energy far up in frequency (hence EMC).' } },
  { id: 'tri', fr: 'Triangle', en: 'Triangle', f: 1000, why: { fr: 'Harmoniques impaires en 1/n² : des fronts doux rayonnent bien moins.', en: 'Odd harmonics falling as 1/n²: soft edges radiate far less.' } },
  { id: 'saw', fr: 'Dent de scie', en: 'Sawtooth', f: 1000, why: { fr: 'Toutes les harmoniques, en 1/n : la couleur d\'un synthétiseur.', en: 'All harmonics, falling as 1/n: the colour of a synthesizer.' } },
  { id: 'pwm', fr: 'MLI 25 %', en: 'PWM 25 %', f: 1000, why: { fr: 'Le rapport cyclique supprime des harmoniques (ici la 4e, la 8e…) : sinc(nπD).', en: 'The duty cycle cancels some harmonics (here the 4th, 8th…): sinc(nπD).' } },
  { id: 'noisy', fr: 'Sinus + bruit', en: 'Sine + noise', f: 1000, why: { fr: 'Le plancher de bruit fixe le SNR : un CAN 10 bits ne fera pas mieux que 62 dB.', en: 'The noise floor sets the SNR: a 10-bit ADC cannot beat 62 dB.' } },
  { id: 'thd', fr: 'Sinus distordu (3 %)', en: 'Distorted sine (3 %)', f: 1000, why: { fr: 'Un amplificateur non linéaire crée des harmoniques 2 et 3 : c\'est le THD des fiches techniques.', en: 'A non-linear amplifier creates 2nd and 3rd harmonics: that is the datasheet THD.' } },
  { id: 'clip', fr: 'Sinus écrêté', en: 'Clipped sine', f: 1000, why: { fr: 'Dépasser la tension d\'alimentation écrête : harmoniques impaires fortes, son « saturé ».', en: 'Exceeding the supply rail clips: strong odd harmonics, a "fuzzy" sound.' } },
  { id: 'imd', fr: 'Deux tons (IMD)', en: 'Two tones (IMD)', f: 1000, why: { fr: 'Deux sinus dans un circuit non linéaire créent des produits f2−f1, 2f1−f2… à des fréquences inattendues.', en: 'Two sines in a non-linear circuit create f2−f1, 2f1−f2… products at unexpected frequencies.' } },
  { id: 'chord', fr: 'Accord La majeur (audio)', en: 'A major chord (audio)', f: 440, why: { fr: 'Trois notes : 440, 554,4 et 659,3 Hz. En tiers d\'octave on voit les trois bandes.', en: 'Three notes: 440, 554.4 and 659.3 Hz. In third-octave bands you see the three bands.' } },
  { id: 'chirp', fr: 'Balayage (chirp)', en: 'Sweep (chirp)', f: 500, why: { fr: 'La fréquence monte avec le temps : seul le spectrogramme (cascade) la montre.', en: 'Frequency rises over time: only the spectrogram (waterfall) shows it.' } },
  { id: 'mains', fr: 'Secteur 50 Hz + harmoniques', en: 'Mains 50 Hz + harmonics', f: 50, why: { fr: 'Le ronflement : 50 Hz et ses harmoniques 3, 5… viennent des redresseurs et des alimentations.', en: 'The hum: 50 Hz and its 3rd, 5th… harmonics come from rectifiers and supplies.' } },
  { id: 'am', fr: 'Modulation d\'amplitude', en: 'Amplitude modulation', f: 5000, why: { fr: 'Porteuse + deux bandes latérales à ±fm : l\'information est dans les côtés.', en: 'Carrier + two sidebands at ±fm: the information is in the sides.' } },
  { id: 'fm', fr: 'Modulation de fréquence', en: 'Frequency modulation', f: 5000, why: { fr: 'Beaucoup de raies latérales (fonctions de Bessel) : la largeur de bande suit la règle de Carson.', en: 'Many sideband lines (Bessel functions): bandwidth follows Carson\'s rule.' } },
  { id: 'noise', fr: 'Bruit blanc', en: 'White noise', f: 0, why: { fr: 'Spectre plat : l\'énergie est la même par hertz. Plus la RBW est large, plus le niveau lu monte.', en: 'Flat spectrum: same energy per hertz. The wider the RBW, the higher the level read.' } },
];
export function rng(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
// n échantillons à fs ; f : fréquence de base ; amp : amplitude crête (V). Les fréquences sont arrondies à une case entière quand c'est utile (pas de fuite).
export function demoSignal(id: DemoId, fs: number, n: number, f = 1000, amp = 1, seed = 7, coherent = true): Float64Array {
  const x = new Float64Array(n), r = rng(seed), T = n / fs; const ph = (t: number, ff = f) => 2 * Math.PI * ff * t;
  const coh = (ff: number) => coherent ? Math.max(1, Math.round(ff * T)) / T : ff; // fréquence cohérente (nombre entier de périodes)
  const fc = id === 'noise' ? 0 : coh(f);
  for (let i = 0; i < n; i++) {
    const t = i / fs; let v = 0;
    switch (id) {
      case 'sine': v = Math.sin(ph(t, fc)); break;
      case 'square': v = ((t * fc) % 1) < 0.5 ? 1 : -1; break;
      case 'tri': { const u = (t * fc) % 1; v = u < 0.5 ? 4 * u - 1 : 3 - 4 * u; break; }
      case 'saw': v = 2 * ((t * fc) % 1) - 1; break;
      case 'pwm': v = ((t * fc) % 1) < 0.25 ? 1 : -1; break;
      case 'noisy': v = Math.sin(ph(t, fc)) + 0.003 * gauss(r); break;
      case 'thd': v = Math.sin(ph(t, fc)) + 0.02 * Math.sin(2 * ph(t, fc)) + 0.022 * Math.sin(3 * ph(t, fc)); v /= 1.04; break;
      case 'clip': v = Math.max(-0.7, Math.min(0.7, 1.4 * Math.sin(ph(t, fc)))) / 0.7; break;
      case 'imd': { const f1 = coh(1000), f2 = coh(1300); v = 0.5 * Math.sin(ph(t, f1)) + 0.5 * Math.sin(ph(t, f2)); v += 0.05 * v * v + 0.04 * v * v * v; break; }
      case 'chord': v = (Math.sin(ph(t, 440)) + Math.sin(ph(t, 554.37)) + Math.sin(ph(t, 659.25))) / 3; break;
      case 'chirp': { const f1 = 200, f2 = Math.min(fs * 0.45, 12000); v = Math.sin(2 * Math.PI * (f1 * t + (f2 - f1) * t * t / (2 * T))); break; }
      case 'mains': { const f50 = coh(50); v = Math.sin(ph(t, f50)) + 0.12 * Math.sin(3 * ph(t, f50)) + 0.08 * Math.sin(5 * ph(t, f50)) + 0.04 * Math.sin(7 * ph(t, f50)); v /= 1.2; break; }
      case 'am': { const fm = coh(500), c = coh(f); v = (1 + 0.6 * Math.sin(ph(t, fm))) * Math.sin(ph(t, c)) / 1.6; break; }
      case 'fm': { const fm = coh(500), c = coh(f); v = Math.sin(ph(t, c) + 3 * Math.sin(ph(t, fm))); break; }
      case 'noise': v = gauss(r) * 0.3; break;
    }
    x[i] = amp * v;
  }
  return x;
}
// Quantification d'un CAN idéal à `bits` bits sur ±vref : montre la limite de dynamique 6,02·N + 1,76 dB.
export const quantize = (x: ArrayLike<number>, bits: number, vref = 1): Float64Array => { const q = 2 * vref / (2 ** bits), o = new Float64Array(x.length); for (let i = 0; i < x.length; i++) o[i] = Math.max(-vref, Math.min(vref - q, Math.round(x[i] / q) * q)); return o; };
