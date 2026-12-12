// Envoi sur une vraie carte par USB : .hex vers l'Arduino Uno (bootloader STK500), main.py vers MicroPython.
import { parseHex } from '../core/firmware';

export interface Wire {
  write(data: Uint8Array): Promise<void>;
  read(n: number, ms: number): Promise<Uint8Array>;        // n octets, ou erreur après ms
  until(text: string, ms: number): Promise<string>;        // tout ce qui est reçu jusqu'à text
  reset(): Promise<void>;                                  // redémarre l'Arduino (lignes DTR/RTS)
  flush(): void;
  close(): Promise<void>;
}
export const pause = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const SILENT = 'La carte ne répond pas. Vérifiez le câble, le port choisi et le type de carte, puis fermez les autres moniteurs série.';

// Port série du navigateur (Web Serial : Chrome ou Edge sur ordinateur).
export async function openWire(baudRate: number): Promise<Wire> {
  const port = await (navigator as any).serial.requestPort(); await port.open({ baudRate });
  // Les deux lignes actives : un ESP32 reste en marche (une seule des deux pourrait le bloquer en redémarrage).
  await port.setSignals({ dataTerminalReady: true, requestToSend: true });
  const reader = port.readable.getReader(); let got: number[] = []; let wake = () => {};
  (async () => { try { for (;;) { const { value, done } = await reader.read(); if (done) break; got.push(...value); wake(); } } catch { /* débranché */ } })();
  const wait = async <T>(take: () => T | undefined, ms: number): Promise<T> => {
    const end = Date.now() + ms;
    for (;;) {
      const r = take(); if (r !== undefined) return r;
      if (Date.now() >= end) throw new Error(`${SILENT} Reçu de la carte : ${got.length ? JSON.stringify(String.fromCharCode(...got.slice(-80))) : 'rien'}.`);
      await new Promise<void>(res => { const t = setTimeout(res, end - Date.now()); wake = () => { clearTimeout(t); res(); }; });
    }
  };
  return {
    async write(data) { const w = port.writable.getWriter(); try { await w.write(data); } finally { w.releaseLock(); } },
    read: (n, ms) => wait(() => got.length >= n ? new Uint8Array(got.splice(0, n)) : undefined, ms),
    until: (text, ms) => wait(() => { const s = String.fromCharCode(...got.slice(-20000)); const at = s.indexOf(text); if (at < 0) return undefined; got = got.slice(got.length - s.length + at + text.length); return s.slice(0, at); }, ms),
    async reset() { await port.setSignals({ dataTerminalReady: false, requestToSend: false }); await pause(250); await port.setSignals({ dataTerminalReady: true, requestToSend: true }); await pause(50); },
    flush() { got = []; },
    async close() { try { await reader.cancel(); reader.releaseLock(); await port.close(); } catch { /* déjà fermé */ } },
  };
}

// ---- Arduino Uno : protocole STK500v1 du bootloader (115200 bauds) ----
const PAGE = 128, ROOM = 32256; // le bootloader occupe les 512 derniers octets
export async function flashUno(wire: Wire, hex: string, progress: (percent: number) => void = () => {}) {
  const program = parseHex(hex, ROOM); // vérifié avant de toucher à la carte
  const command = async (bytes: number[], answer = 0, ms = 1000) => {
    await wire.write(new Uint8Array([...bytes, 0x20]));
    const r = await wire.read(answer + 2, ms);
    if (r[0] !== 0x14 || r[answer + 1] !== 0x10) throw new Error('Réponse inattendue du bootloader.');
    return r.subarray(1, answer + 1);
  };
  await wire.reset();
  for (let i = 0; ; i++) {
    wire.flush();
    try { await command([0x30], 0, 250); break; } catch (e) { if (i === 7) throw new Error(SILENT); }
  }
  const signature = await command([0x75], 3);
  if (signature.join() !== '30,149,15') throw new Error("La puce n'est pas un ATmega328P : ce n'est pas un Arduino Uno. Rien n'a été écrit.");
  await command([0x50]);
  const pages = Math.ceil(program.length / PAGE);
  for (let i = 0; i < pages; i++) {
    const data = new Uint8Array(PAGE).fill(0xff); data.set(program.subarray(i * PAGE, (i + 1) * PAGE));
    const word = i * PAGE / 2, address = [0x55, word & 0xff, word >> 8];
    await command(address); await command([0x64, 0, PAGE, 0x46, ...data]);
    await command(address); const back = await command([0x74, 0, PAGE, 0x46], PAGE);
    if (back.some((b, k) => b !== data[k])) throw new Error("La relecture ne correspond pas : recommencez l'envoi.");
    progress(Math.round((i + 1) / pages * 100));
  }
  await command([0x51]);
}

// ---- MicroPython (Pico, ESP32) : enregistre main.py par le mode « raw REPL », puis redémarre la carte ----
export async function sendMain(wire: Wire, code: string) {
  const send = async (text: string) => { const b = new TextEncoder().encode(text); for (let i = 0; i < b.length; i += 128) { await wire.write(b.subarray(i, i + 128)); await pause(10); } };
  // Ouvrir le port redémarre souvent la carte (ESP32) : on insiste jusqu'à ce que MicroPython écoute.
  for (let i = 0; ; i++) {
    await send('\r\x03\x03'); await pause(300); wire.flush(); // interrompt le programme en cours
    await send('\x01');
    try { await wire.until('raw REPL; CTRL-B to exit\r\n>', 1000); break; } catch (e) { if (i === 5) throw e; }
  }
  // le fichier voyage en hexadécimal : aucun caractère ne peut être pris pour une commande
  const hex = [...new TextEncoder().encode(code)].map(b => b.toString(16).padStart(2, '0')).join('');
  await send(`from binascii import unhexlify\nf=open('main.py','wb')\n${(hex.match(/.{1,128}/g) ?? []).map(h => `f.write(unhexlify('${h}'))\n`).join('')}f.close()\n\x04`);
  await wire.until('OK', 5000);
  await wire.until('\x04', 15000);
  const error = await wire.until('\x04>', 3000);
  if (error.trim()) throw new Error(`MicroPython : ${error.trim().split('\n').pop()}`);
  await send('\x02\x04'); // invite normale, puis redémarrage : main.py se lance
}
