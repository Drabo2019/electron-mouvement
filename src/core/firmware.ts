// Fichiers compilés : Intel HEX (Arduino) et UF2 (Raspberry Pi Pico). Données seulement, jamais exécutées par le navigateur.

// Image de la mémoire flash, de l'adresse 0 à la dernière adresse écrite ; les trous valent 0xFF.
export function parseHex(text: string, max: number): Uint8Array {
  const flash = new Uint8Array(max).fill(0xff); let size = 0, base = 0, ended = false;
  for (const line of text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
    if (!/^:(?:[0-9a-fA-F]{2}){5,}$/.test(line)) throw new Error('Fichier .hex illisible.');
    const b = line.slice(1).match(/../g)!.map(x => parseInt(x, 16));
    if (b.length !== b[0] + 5 || b.reduce((s, x) => s + x, 0) & 0xff) throw new Error('Fichier .hex abîmé (somme de contrôle).');
    const at = base + (b[1] << 8 | b[2]), data = b.slice(4, -1);
    if (b[3] === 1) { ended = true; break; }
    if (b[3] === 2) base = (data[0] << 8 | data[1]) * 16;
    else if (b[3] === 4) base = (data[0] << 8 | data[1]) * 65536;
    else if (b[3] === 0) {
      if (at + data.length > max) throw new Error(`Programme trop grand : plus de ${max} octets. Ce fichier est-il bien compilé pour l'Arduino Uno (sans bootloader) ?`);
      flash.set(data, at); size = Math.max(size, at + data.length);
    }
  }
  if (!ended || !size) throw new Error('Fichier .hex incomplet.');
  return flash.slice(0, size);
}

export const FLASH = 0x10000000;
const RP2040_FAMILY = 0xe48bff56;
// Blocs d'un fichier UF2 destinés à la flash d'un RP2040.
export function parseUf2(file: Uint8Array): { at: number; data: Uint8Array }[] {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength); const out: { at: number; data: Uint8Array }[] = [];
  if (!file.length || file.length % 512) throw new Error('Fichier .uf2 illisible.');
  for (let o = 0; o < file.length; o += 512) {
    const u = (i: number) => v.getUint32(o + i, true);
    if (u(0) !== 0x0a324655 || u(4) !== 0x9e5d5157 || u(508) !== 0x0ab16f30) throw new Error('Fichier .uf2 illisible.');
    const flags = u(8), at = u(12), n = u(16);
    if (flags & 1) continue; // bloc qui ne va pas en flash
    if (flags & 0x2000 && u(28) !== RP2040_FAMILY) throw new Error("Ce .uf2 n'est pas compilé pour le Raspberry Pi Pico (RP2040).");
    if (n > 476 || at < FLASH || at + n > FLASH + 0x200000) throw new Error('Fichier .uf2 : adresse hors de la mémoire du Pico (2 Mo).');
    out.push({ at: at - FLASH, data: file.subarray(o + 32, o + 32 + n) });
  }
  if (!out.length) throw new Error('Fichier .uf2 vide.');
  return out;
}

export const toBase64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const fromBase64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
