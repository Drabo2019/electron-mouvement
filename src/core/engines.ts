// Quel émulateur pour quelle carte. Chargés seulement quand on s'en sert.
import type { Engine } from './chip';
import type { Part } from './circuit';
import { fromBase64 } from './firmware';
import { codeOf, isPython } from './mcu';

export const MICROPYTHON = 'firmware/RPI_PICO-20260824-v1.29.0.uf2';
// Émulation réelle : un fichier compilé importé (Uno, Pico en C++), ou le vrai MicroPython (Pico).
export const isReal = (p: Part) => isPython(p) ? p.type === 'pico' && p.props.real === '1' : (p.type === 'uno' || p.type === 'pico') && !!p.props.fw;

const download = async () => {
  const r = await fetch(MICROPYTHON); if (!r.ok) throw new Error('MicroPython introuvable : connectez-vous une première fois à Internet.');
  return new Uint8Array(await r.arrayBuffer());
};
export async function loadEngine(p: Part, micropython: () => Promise<Uint8Array> = download): Promise<Engine> {
  if (p.type === 'uno') return (await import('./avr')).avr(p.props.fw);
  const { rp2040 } = await import('./rp2040');
  return isPython(p) ? rp2040(await micropython(), codeOf(p)) : rp2040(fromBase64(p.props.fw));
}
