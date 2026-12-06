import { LineSplitter, parseSample, type Bridge } from './bridge';

const MAX_LINES = 500, MAX_SAMPLES = 5000, MIN_SEND_GAP = 20;
export interface Sample { t: number; v: Record<string, number> }

export class Session {
  lines: { dir: 'rx' | 'tx'; text: string }[] = [];
  samples: Sample[] = [];
  channels = new Set<string>();
  open = false; error = '';
  onUpdate: () => void = () => {};
  private split = new LineSplitter(); private t0 = 0; private lastSend = 0;
  constructor(public bridge: Bridge, private now: () => number = Date.now) {}

  async connect() {
    this.t0 = this.now(); this.error = '';
    this.bridge.onData = c => this.feed(c);
    this.bridge.onClose = () => { this.open = false; this.onUpdate(); };
    try { await this.bridge.open(); this.open = true; } catch (e) { this.error = (e as Error).message; this.open = false; }
    this.onUpdate();
  }
  async disconnect() { try { await this.bridge.close(); } finally { this.open = false; this.onUpdate(); } }

  feed(chunk: string) {
    for (const text of this.split.push(chunk)) {
      this.lines.push({ dir: 'rx', text }); if (this.lines.length > MAX_LINES) this.lines.shift();
      const v = parseSample(text);
      if (v) { Object.keys(v).forEach(k => this.channels.add(k)); this.samples.push({ t: this.now() - this.t0, v }); if (this.samples.length > MAX_SAMPLES) this.samples.shift(); }
    }
    this.onUpdate();
  }
  // Rien n'est envoyé sans appel explicite de l'utilisateur ; cadence limitée.
  async send(text: string) {
    if (!this.open) throw new Error('non connecté');
    const wait = this.lastSend + MIN_SEND_GAP - this.now(); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    this.lastSend = this.now();
    await this.bridge.write(text.replace(/[\r\n]+$/, '') + '\n');
    this.lines.push({ dir: 'tx', text }); if (this.lines.length > MAX_LINES) this.lines.shift(); this.onUpdate();
  }
  latest(ch: string): number | undefined { for (let i = this.samples.length - 1; i >= 0; i--) if (ch in this.samples[i].v) return this.samples[i].v[ch]; }
  clear() { this.lines = []; this.samples = []; this.channels.clear(); this.onUpdate(); }
  csv(): string {
    const ch = [...this.channels];
    return [['t_ms', ...ch].join(','), ...this.samples.map(s => [s.t, ...ch.map(c => s.v[c] ?? '')].join(','))].join('\n') + '\n';
  }
}
