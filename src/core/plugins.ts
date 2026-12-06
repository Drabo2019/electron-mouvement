// Registre de plugins : tout est chargé à la demande (import() dynamique).
export interface EmPlugin {
  id: string; name: string; sizeKB: number; license: string; provides: string[];
  load: () => Promise<unknown>;
}
export const plugins: EmPlugin[] = [
  { id: 'ai', name: 'Assistant IA', sizeKB: 6, license: 'MIT', provides: ['help', 'build'], load: () => import('../ai/assistant') },
  { id: 'community', name: 'Communauté', sizeKB: 4, license: 'MIT', provides: ['publish', 'import'], load: () => import('../community/pack') },
  { id: 'import-kicad', name: 'Import KiCad (.kicad_sch)', sizeKB: 5, license: 'MIT', provides: ['import'], load: () => import('../import/kicad') },
  { id: 'sim-spice', name: 'Simulation SPICE (ngspice WASM)', sizeKB: 1200, license: 'BSD-3', provides: ['sim'], load: async () => { throw new Error('à venir'); } },
  { id: 'hw-bridge', name: 'Pont matériel (série/BLE/SCPI)', sizeKB: 4, license: 'MIT', provides: ['bridge'], load: () => import('../hw/session') },
];
