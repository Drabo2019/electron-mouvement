// Envoi sur carte, sans matériel : un faux bootloader pour l'Uno, le vrai MicroPython émulé pour main.py.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Simulator, USBCDC } from 'rp2040js';
import { bootromB1 } from '../src/core/bootrom';
import { MICROPYTHON } from '../src/core/engines';
import { FLASH, parseHex, parseUf2 } from '../src/core/firmware';
import { flashUno, sendMain, type Wire } from '../src/hw/flash';

const hex = readFileSync(new URL('fixtures/avr-test.hex', import.meta.url)).toString();

function bootloader(signature = [0x1e, 0x95, 0x0f]) {
  const memory = new Uint8Array(32768).fill(0xff); let reply: number[] = [], at = 0, writes = 0;
  const wire: Wire = {
    async write(d) {
      assert.equal(d[d.length - 1], 0x20);
      let body: ArrayLike<number> = [];
      if (d[0] === 0x75) body = signature;
      if (d[0] === 0x55) at = (d[1] | d[2] << 8) * 2;
      if (d[0] === 0x64) { memory.set(d.subarray(4, -1), at); writes++; }
      if (d[0] === 0x74) body = memory.subarray(at, at + d[2]);
      reply = [0x14, ...Array.from(body), 0x10];
    },
    async read(n) { assert.equal(reply.length, n); return new Uint8Array(reply); },
    async until() { return ''; }, async reset() {}, flush() {}, async close() {},
  };
  return { wire, memory, writes: () => writes };
}
{
  const b = bootloader(); const steps: number[] = [];
  await flashUno(b.wire, hex, p => steps.push(p));
  const program = parseHex(hex, 32256);
  assert.deepEqual(b.memory.slice(0, program.length), program); assert.equal(steps.at(-1), 100);
  const other = bootloader([0x1e, 0x98, 0x01]);
  await assert.rejects(flashUno(other.wire, hex), /ATmega328P/); assert.equal(other.writes(), 0);
}

// Pico émulé : main.py est enregistré, puis se lance au redémarrage
{
  const sim = new Simulator(); const mcu = sim.rp2040, clock = sim.clock;
  mcu.logger = { debug() {}, info() {}, warn() {}, error() {} };
  mcu.loadBootrom(bootromB1);
  for (const b of parseUf2(new Uint8Array(readFileSync(new URL(`../public/${MICROPYTHON}`, import.meta.url))))) mcu.flash.set(b.data, b.at);
  mcu.core.PC = FLASH;
  const cdc = new USBCDC(mcu.usbCtrl); const queue: number[] = []; let got = '', ready = false;
  cdc.onDeviceConnected = () => { ready = true; }; cdc.onSerialData = d => { got += String.fromCharCode(...d); };
  const run = (ms: number) => {
    const end = clock.nanos + ms * 1e6;
    while (clock.nanos < end) {
      while (queue.length && !cdc.txFIFO.full) cdc.sendSerialByte(queue.shift()!);
      for (let i = 0; i < 1000 && clock.nanos < end; i++) {
        if (mcu.core.waiting) clock.tick(Math.min(clock.nanosToNextAlarm || 1e6, end - clock.nanos));
        else clock.tick(mcu.core.executeInstruction() * 8);
      }
    }
  };
  const until = async (text: string, ms: number) => {
    for (let t = 0; t <= ms; t += 5) { const at = got.indexOf(text); if (at >= 0) { const before = got.slice(0, at); got = got.slice(at + text.length); return before; } run(5); }
    throw new Error(`rien reçu : ${JSON.stringify(text)} / ${JSON.stringify(got.slice(-300))}`);
  };
  // L'émulateur ne sait pas écrire en flash : on monte un disque en mémoire vive,
  // et on relit le fichier avant le redémarrage final (qui démonterait ce disque).
  let reboot = false;
  const wire: Wire = {
    async write(d) { if (String.fromCharCode(...d) === '\x02\x04') { reboot = true; return; } queue.push(...d); run(5); }, until, async read() { return new Uint8Array(); },
    async reset() {}, flush() { got = ''; }, async close() {},
  };
  for (let i = 0; i < 400 && !ready; i++) run(5);
  run(500);
  const repl = async (code: string) => {
    queue.push(...new TextEncoder().encode(`\r\x01${code}\x04`));
    await until('OK', 3000); const out = await until('\x04', 5000); assert.equal(await until('\x04>', 3000), ''); return out;
  };
  await repl(`import os, vfs
class Disque:
    def __init__(s): s.d = bytearray(512 * 64)
    def readblocks(s, n, b, o=0): b[:] = s.d[n*512+o:n*512+o+len(b)]
    def writeblocks(s, n, b, o=0): s.d[n*512+o:n*512+o+len(b)] = b
    def ioctl(s, op, a):
        if op == 4: return 64
        if op == 5: return 512
        if op == 6: return 0
d = Disque()
vfs.VfsLfs2.mkfs(d)
vfs.mount(vfs.VfsLfs2(d), '/essai')
os.chdir('/essai')
`);
  const code = 'print("bonjour é \x04 \'guillemets\'")\n' + '# remplissage pour dépasser un paquet\n'.repeat(20);
  // comme un ESP32 qui redémarre à l'ouverture du port : les deux premières demandes se perdent
  let lost = 2;
  await sendMain({ ...wire, async write(d) { if (lost && d[0] === 1) { lost--; return; } await wire.write(d); } }, code);
  assert.equal(lost, 0);
  assert.ok(reboot, 'redémarrage demandé');
  const back = await repl("import binascii\nprint(binascii.hexlify(open('main.py','rb').read()).decode())\n");
  assert.equal(Buffer.from(back.trim(), 'hex').toString(), code);
}
console.log('envoi sur carte : ok');
