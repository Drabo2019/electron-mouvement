var e=`---
tags: [architecture, en]
---
# Architecture (proposal C)

Translation of [[04-Architecture]].

\`\`\`
┌─────────── React shell (Vite + Capacitor + PWA) ───────────┐
│ Themes · i18n · Navigation · Storage (IndexedDB/FS)        │
├──────────────── TS core (≈ 60 KB) ──────────────────────────┤
│ Circuit model (JSON) · Event bus · Plugin registry         │
├────────── Plugins loaded on demand ────────────────────────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Plugin contract (extensibility)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // bytes, shown to the user
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // dynamic import(), never at startup
  license: string;                                 // SPDX, shown in "Licences"
}
\`\`\`
A plugin = an \`.empack\` folder (zip) installable from the internet **or** a USB stick / Bluetooth / QR.

## Data
- **Document**: \`.em\` = JSON, a superset of \`.dez\` v3 (mils, embedded parts) → opens existing \`.dez\` files, exports to \`.dez\`.
- Local versions + export as a single file to send by WhatsApp/Bluetooth. Optional QR for small circuits.
- Storage: IndexedDB; no remote API required.

## Engines
| Need | Building block | Licence |
|---|---|---|
| SPICE | ngspice → WASM (the upstream repository already has \`ngspice_backend\`) | BSD-3 |
| MCU | AVR simulation (avr8js) / ESP32 through limited emulation; real hardware through the bridge | MIT |
| 3D | three.js, compressed glTF models (Draco/meshopt) | MIT |
| Gerber | in-house generation (simple text format) | — |
| QR/zip | small MIT libs | MIT |

## Quality
- Headless self-test inspired by upstream's \`--selftest\` (parts, file round-trips, connectivity, simulation, exports).
- CI budgets: shell ≤ 300 KB gz, plugin ≤ 1.5 MB gz each.
- AI integration: optional MCP server, modelled on upstream's \`docs/MCP.md\` (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

See [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};