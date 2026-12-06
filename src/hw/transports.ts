import type { Bridge } from './bridge';

// ---- Démo simulée : charge d'un condensateur (aucun matériel requis) ----
export class DemoBridge implements Bridge {
  readonly kind = 'demo'; onData = (_: string) => {}; onClose = () => {};
  private id: ReturnType<typeof setInterval> | undefined; private t = 0; private gain = 5;
  async open() { this.id = setInterval(() => this.tick(), 100); }
  tick() { this.t += 0.1; this.onData(`V=${(this.gain * (1 - Math.exp(-this.t))).toFixed(3)} T=${(20 + Math.sin(this.t) ).toFixed(2)}\n`); }
  async close() { if (this.id) clearInterval(this.id); this.onClose(); }
  async write(d: string) { const m = /^V=(\d+(?:\.\d+)?)/.exec(d); if (m) { this.gain = Math.min(12, +m[1]); this.t = 0; } }
}

// ---- Série USB (Web Serial : Chrome/Edge bureau, Chrome Android récent) ----
export class SerialBridge implements Bridge {
  readonly kind = 'serial'; onData = (_: string) => {}; onClose = () => {};
  private port: any; private reader: any; private alive = false;
  constructor(private baud = 115200) {}
  static supported = () => typeof navigator !== 'undefined' && 'serial' in navigator;
  async open() {
    this.port = await (navigator as any).serial.requestPort(); await this.port.open({ baudRate: this.baud });
    this.alive = true; const dec = new TextDecoder(); this.reader = this.port.readable.getReader();
    (async () => { try { while (this.alive) { const { value, done } = await this.reader.read(); if (done) break; if (value) this.onData(dec.decode(value, { stream: true })); } } catch { /* débranché */ } finally { this.alive = false; this.onClose(); } })();
  }
  async close() { this.alive = false; try { await this.reader?.cancel(); this.reader?.releaseLock(); await this.port?.close(); } catch { /* déjà fermé */ } }
  async write(d: string) { const w = this.port.writable.getWriter(); try { await w.write(new TextEncoder().encode(d)); } finally { w.releaseLock(); } }
}

// ---- WebSocket (passerelle ESP32 Wi-Fi, utile sur iPhone) ----
export class WsBridge implements Bridge {
  readonly kind = 'ws'; onData = (_: string) => {}; onClose = () => {};
  private ws?: WebSocket; constructor(private url: string) {}
  async open() {
    if (!/^wss?:\/\//i.test(this.url)) throw new Error('Adresse ws:// ou wss:// requise');
    await new Promise<void>((res, rej) => { const w = this.ws = new WebSocket(this.url); w.onopen = () => res(); w.onerror = () => rej(new Error('Connexion WebSocket impossible (https exige wss://)')); w.onmessage = e => this.onData(String(e.data)); w.onclose = () => this.onClose(); });
  }
  async close() { this.ws?.close(); }
  async write(d: string) { this.ws?.send(d); }
}

// ---- Bluetooth LE, service UART Nordic (ESP32, micro:bit, HM-10 compatibles) ----
const NUS = '6e400001-b5a3-f393-e0a9-e50e24dcca9e', RX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e', TX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
export class BleBridge implements Bridge {
  readonly kind = 'ble'; onData = (_: string) => {}; onClose = () => {};
  private dev: any; private rx: any;
  static supported = () => typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  async open() {
    this.dev = await (navigator as any).bluetooth.requestDevice({ filters: [{ services: [NUS] }] });
    this.dev.addEventListener('gattserverdisconnected', () => this.onClose());
    const svc = await (await this.dev.gatt.connect()).getPrimaryService(NUS); const tx = await svc.getCharacteristic(TX); this.rx = await svc.getCharacteristic(RX);
    const dec = new TextDecoder(); tx.addEventListener('characteristicvaluechanged', (e: any) => this.onData(dec.decode(e.target.value)));
    await tx.startNotifications();
  }
  async close() { this.dev?.gatt?.disconnect(); }
  async write(d: string) { const b = new TextEncoder().encode(d); for (let i = 0; i < b.length; i += 20) await this.rx.writeValueWithoutResponse(b.slice(i, i + 20)); }
}
