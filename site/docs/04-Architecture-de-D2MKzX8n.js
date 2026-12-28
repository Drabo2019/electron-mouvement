var e=`---
tags: [architecture, de]
---
# Architektur (Vorschlag C)

Übersetzung von [[04-Architecture]].

\`\`\`
┌─────────── React-Hülle (Vite + Capacitor + PWA) ───────────┐
│ Designs · i18n · Navigation · Speicher (IndexedDB/FS)      │
├──────────────── TS-Kern (≈ 60 KB) ──────────────────────────┤
│ Schaltungsmodell (JSON) · Ereignisbus · Plugin-Register    │
├────────── Bei Bedarf geladene Plugins ─────────────────────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Plugin-Vertrag (Erweiterbarkeit)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // Bytes, dem Nutzer angezeigt
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // dynamisches import(), nie beim Start
  license: string;                                 // SPDX, in „Lizenzen“ angezeigt
}
\`\`\`
Ein Plugin = ein Ordner \`.empack\` (ZIP), installierbar aus dem Internet **oder** von einem USB-Stick / per Bluetooth / QR.

## Daten
- **Dokument**: \`.em\` = JSON, Obermenge von \`.dez\` v3 (Mil, eingebettete Bauteile) → öffnet bestehende \`.dez\`, exportiert nach \`.dez\`.
- Lokale Versionen + Export als einzelne Datei zum Versand per WhatsApp/Bluetooth. Optional ein QR-Code für kleine Schaltungen.
- Speicher: IndexedDB; keine Remote-API erforderlich.

## Engines
| Bedarf | Baustein | Lizenz |
|---|---|---|
| SPICE | ngspice → WASM (das Upstream-Repository hat bereits \`ngspice_backend\`) | BSD-3 |
| MCU | AVR-Simulation (avr8js) / ESP32 über begrenzte Emulation; echte Hardware über die Brücke | MIT |
| 3D | three.js, komprimierte glTF-Modelle (Draco/meshopt) | MIT |
| Gerber | Eigenentwicklung (einfaches Textformat) | — |
| QR/ZIP | kleine MIT-Bibliotheken | MIT |

## Qualität
- Headless-Selbsttest nach dem Vorbild von \`--selftest\` im Upstream (Bauteile, Datei-Round-Trips, Konnektivität, Simulation, Exporte).
- CI-Budgets: Hülle ≤ 300 KB gz, Plugin ≤ 1,5 MB gz je Stück.
- KI-Anbindung: optionaler MCP-Server nach dem Muster von \`docs/MCP.md\` im Upstream (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

Siehe [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};