var e=`---
tags: [architecture, sw]
---
# Usanifu (pendekezo C)

Tafsiri ya [[04-Architecture]].

\`\`\`
┌─────────── Kifuko cha React (Vite + Capacitor + PWA) ──────┐
│ Mandhari · i18n · Urambazaji · Hifadhi (IndexedDB/FS)      │
├──────────────── Kiini cha TS (≈ KB 60) ─────────────────────┤
│ Kielelezo cha mzunguko (JSON) · Basi la matukio · Rejista  │
├────────── Programu-jalizi zinazopakiwa inapohitajika ──────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Mkataba wa programu-jalizi (uwezo wa kupanuka)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // baiti, huonyeshwa kwa mtumiaji
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // import() ya kidinamiki, kamwe wakati wa kuanza
  license: string;                                 // SPDX, huonyeshwa kwenye «Leseni»
}
\`\`\`
Programu-jalizi = folda ya \`.empack\` (zip) inayosakinishwa kutoka intaneti **au** kijiti cha USB / Bluetooth / QR.

## Data
- **Hati**: \`.em\` = JSON, seti pana ya \`.dez\` v3 (mils, vipuri vilivyowekwa ndani) → hufungua \`.dez\` zilizopo, husafirisha hadi \`.dez\`.
- Matoleo ya ndani + usafirishaji kama faili moja la kutuma kwa WhatsApp/Bluetooth. Nyongeza ya hiari ya QR kwa saketi ndogo.
- Hifadhi: IndexedDB; hakuna API ya mbali inayolazimishwa.

## Injini
| Hitaji | Kipengele | Leseni |
|---|---|---|
| SPICE | ngspice → WASM (hazina ya chanzo cha awali tayari ina \`ngspice_backend\`) | BSD-3 |
| MCU | uigaji wa AVR (avr8js) / ESP32 kwa uigaji mdogo; vifaa halisi kupitia daraja | MIT |
| 3D | three.js, miundo ya glTF iliyobanwa (Draco/meshopt) | MIT |
| Gerber | utengenezaji wa ndani (muundo rahisi wa maandishi) | — |
| QR/zip | maktaba ndogo za MIT | MIT |

## Ubora
- Jaribio la kujitegemea bila kiolesura lililoongozwa na \`--selftest\` ya chanzo cha awali (vipuri, kwenda na kurudi kwa faili, muunganiko, uigaji, usafirishaji).
- Bajeti za CI: kifuko ≤ KB 300 gz, kila programu-jalizi ≤ MB 1.5 gz.
- Muunganiko wa AI: seva ya MCP ya hiari, kwa mfano wa \`docs/MCP.md\` ya chanzo cha awali (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

Tazama [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};