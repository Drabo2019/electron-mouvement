// Interface unique pour tout matériel : le reste de l'app ne connaît pas le transport.
export interface Bridge {
  readonly kind: 'serial' | 'ble' | 'ws' | 'demo';
  onData: (chunk: string) => void;
  onClose: () => void;
  open(): Promise<void>;
  close(): Promise<void>;
  write(data: string): Promise<void>;
}
export const MAX_LINE = 4096;

// Découpe un flux en lignes ; tolère \n, \r\n, \r et les paquets coupés au milieu d'une ligne.
export class LineSplitter {
  private buf = '';
  push(chunk: string): string[] {
    this.buf += chunk;
    const parts = this.buf.split(/\r\n|\n|\r/);
    this.buf = parts.pop() ?? '';
    if (this.buf.length > MAX_LINE) this.buf = ''; // un appareil sans fin de ligne ne doit pas saturer la mémoire
    return parts.filter(l => l.length > 0).map(l => l.slice(0, MAX_LINE));
  }
}

// "A0=512 A1=3.3", "t:1.2,v:3.4", un objet JSON à plat {"t":1.2,"v":3.4} (celui du firmware du Studio IoT) ou "1.2, 3.4, 5" (colonnes ch0, ch1…) → valeurs numériques.
export function parseSample(line: string): Record<string, number> | null {
  const s = line.trim(); if (!s) return null;
  if (/^[\s\d.,;+\-eE]+$/.test(s)) {
    const nums = s.split(/[\s,;]+/).filter(Boolean).map(Number);
    return nums.length && nums.every(Number.isFinite) ? Object.fromEntries(nums.map((n, i) => ['ch' + i, n])) : null;
  }
  const out: Record<string, number> = {}; let m: RegExpExecArray | null;
  const re = /([A-Za-z_][\w.]*)["']?\s*[:=]\s*([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)/g;
  while ((m = re.exec(s))) { const v = Number(m[2]); if (Number.isFinite(v)) out[m[1]] = v; }
  return Object.keys(out).length ? out : null;
}

// Comparaison valeur mesurée / simulée (jumeau numérique).
export function compare(measured: number, simulated: number, tol = 0.1, absTol = 0.05) {
  const delta = measured - simulated;
  return { delta, pct: simulated ? delta / Math.abs(simulated) * 100 : NaN, ok: Math.abs(delta) <= tol * Math.abs(simulated) + absTol };
}
