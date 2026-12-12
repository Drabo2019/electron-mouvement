// Ce que partagent les émulateurs de puces : leurs entrées-sorties et la mesure des signaux de sortie.

export interface ChipIo {
  mode(n: number, mode: 0 | 2): void;          // broche en entrée (2 : avec tirage vers le haut)
  pwm(n: number, duty: number, hz: number): void; // broche en sortie ; hz = 0 : niveau continu
  volts(n: number): number | undefined;        // tension vue par la broche ; undefined : broche non dessinée
  print(text: string): void;
}
export interface Chip { advance(ms: number): void }
export type Engine = (io: ChipIo) => Chip;

interface Seen { mode: 0 | 1 | 2; high: boolean; rise: number; fall: number; period: number; width: number; sent: string }
// La puce bascule ses broches bien plus vite que le simulateur ne calcule le circuit :
// on mesure la période et le temps à l'état haut, et on transmet un rapport cyclique. Temps en secondes.
export function meter(io: ChipIo) {
  const pins = new Map<number, Seen>();
  return {
    change(n: number, mode: 0 | 1 | 2, high: boolean, t: number) {
      let p = pins.get(n); if (!p) { if (!mode) return; pins.set(n, p = { mode: 0, high: false, rise: -1, fall: -1, period: 0, width: 0, sent: '0' }); }
      if (mode !== 1) { p.mode = mode; p.high = false; p.rise = -1; p.period = 0; return; }
      if (high && !(p.mode === 1 && p.high)) {
        if (p.rise >= 0 && p.fall > p.rise) { p.period = t - p.rise; p.width = p.fall - p.rise; }
        p.rise = t;
      } else if (!high && p.mode === 1 && p.high) p.fall = t;
      p.mode = mode; p.high = high;
    },
    flush(now: number) {
      for (const [n, p] of pins) {
        // périodique : au moins 30 Hz, et le dernier front montant est récent
        const periodic = p.mode === 1 && p.period > 0 && p.period < 0.033 && now - p.rise < 2 * p.period;
        const duty = periodic ? Math.round(p.width / p.period * 1000) / 1000 : p.high ? 1 : 0;
        const hz = periodic ? Math.round(1 / p.period) : 0;
        const next = p.mode === 1 ? `${duty} ${hz}` : String(p.mode);
        if (next === p.sent) continue;
        p.sent = next;
        if (p.mode === 1) io.pwm(n, duty, hz); else io.mode(n, p.mode);
      }
    },
  };
}
