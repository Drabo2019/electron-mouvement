// Raspberry Pi Pico réel : le RP2040 exécute un fichier .uf2 (rp2040js, MIT).
// Avec un script, le .uf2 est MicroPython : le script lui est envoyé par USB, comme à une vraie carte.
import { GPIOPinState, Simulator, USBCDC } from 'rp2040js';
import { bootromB1 } from './bootrom';
import { meter, type Engine } from './chip';
import { FLASH, parseUf2 } from './firmware';

const PINS = [...Array(23).keys(), 25, 26, 27, 28]; // broches accessibles sur le Pico
const CYCLE = 1e9 / 125e6; // ns
export function rp2040(uf2: Uint8Array, script?: string): Engine {
  const blocks = parseUf2(uf2);
  return io => {
    const sim = new Simulator(); const mcu = sim.rp2040, clock = sim.clock;
    mcu.logger = { debug() {}, info() {}, warn() {}, error() {} };
    mcu.loadBootrom(bootromB1);
    for (const b of blocks) mcu.flash.set(b.data, b.at);
    mcu.core.PC = FLASH;
    const out = meter(io); const text = new TextDecoder(); let received: number[] = [];
    const cdc = new USBCDC(mcu.usbCtrl); const queue: number[] = [];
    const send = (s: string) => { for (const b of new TextEncoder().encode(s)) queue.push(b); };
    // dialogue avec MicroPython : invite → mode « raw REPL » → script → sortie du programme
    let stage = script === undefined ? 3 : 0, seen = '';
    const wait = [['>>>', '\x03\x01'], ['raw REPL; CTRL-B to exit\r\n>', `${script}\x04`], ['OK', '']];
    cdc.onDeviceConnected = () => { if (script !== undefined) send('\r\n'); };
    cdc.onSerialData = data => {
      if (stage === 3) { received.push(...data); return; }
      seen += String.fromCharCode(...data);
      const [expected, reply] = wait[stage]; const at = seen.indexOf(expected);
      if (at < 0) return;
      send(reply); seen = seen.slice(at + expected.length); stage++;
      if (stage === 3) for (const c of seen) received.push(c.charCodeAt(0));
    };
    mcu.uart[0].onByte = b => received.push(b);
    for (const n of PINS) mcu.gpio[n].addListener(state => {
      const driven = state === GPIOPinState.High || state === GPIOPinState.Low;
      out.change(n, driven ? 1 : state === GPIOPinState.InputPullUp ? 2 : 0, state === GPIOPinState.High, clock.nanos / 1e9);
    });
    const inputs = () => {
      for (const n of PINS) {
        const state = mcu.gpio[n].value; if (state === GPIOPinState.High || state === GPIOPinState.Low) continue;
        const v = io.volts(n); const high = v === undefined ? state === GPIOPinState.InputPullUp : v > 1.65;
        if (high !== mcu.gpio[n].inputValue) mcu.gpio[n].setInputValue(high);
      }
      for (let i = 0; i < 3; i++) mcu.adc.channelValues[i] = Math.round(Math.max(0, Math.min(1, (io.volts(26 + i) ?? 0) / 3.3)) * 4095);
    };
    let until = 0;
    return {
      advance(ms) {
        inputs(); until += ms * 1e6;
        while (queue.length && !cdc.txFIFO.full) cdc.sendSerialByte(queue.shift()!);
        while (clock.nanos < until) {
          if (mcu.core.waiting) { // en veille : on saute jusqu'au prochain réveil
            const next = clock.nanosToNextAlarm; clock.tick(next > 0 ? Math.min(next, until - clock.nanos) : until - clock.nanos);
          } else clock.tick(mcu.core.executeInstruction() * CYCLE);
        }
        out.flush(clock.nanos / 1e9);
        if (received.length) { io.print(text.decode(new Uint8Array(received), { stream: true }).replace(/[\r\x04]/g, '')); received = []; }
      },
    };
  };
}
