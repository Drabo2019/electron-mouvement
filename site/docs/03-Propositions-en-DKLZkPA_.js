var e=`---
tags: [propositions, decision, en]
---
# Three proposals

Translation of [[03-Propositions]].

## A — "React shell around the existing engine" (fast)
Fork of designElectronics compiled to **WASM**, embedded in a **React + Capacitor** app (Android/iOS/PWA). React handles menus, languages, themes, hardware bridge; the engine draws in a \`<canvas>\`.
- ✅ MVP in weeks, simulation/PCB/Gerber already there, MIT.
- ❌ Canvas UI cannot be translated/made accessible, heavy WASM binary (several MB), hard to add 3D/EDA, dependent on upstream's pace.
- Estimated weight: 3–6 MB (WASM) → **limit** for Africa.

## B — "Enriched native SDL3" (faithful to upstream)
Keep going in C++/SDL3, add serial/BLE bridge, importers, languages.
- ✅ Maximum performance, base already mobile.
- ❌ Not React (against your request), C++ skills are rare among your students, i18n UI is painful.

## C — "Modular hybrid" ⭐ recommended
**Lightweight TypeScript core + React shell + WASM engines loaded on demand (plugins).**
- Shell: React + Vite + Capacitor (Android/iOS) + PWA (Web). First load **< 300 KB gzip**.
- Core: circuit model (netlist) in JSON, \`.dez\`-compatible (read/write), Schematic/Breadboard views in SVG/Canvas.
- Lazy plugins: \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (designElectronics WASM engine, optional), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Each plugin = a manifest + a bundle; **downloadable once (internet café) then offline**, shareable by USB/Bluetooth.
- ✅ Light, translatable, extensible, native React, independent evolution, reuses upstream in layers.
- ❌ More architecture up front; PCB engine to be rewired (step 2).

## Table
| Criterion | A | B | **C** |
|---|---|---|---|
| MVP lead time | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Initial weight | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / a11y | ⭐ | ⭐ | ⭐⭐⭐ |
| Extensibility | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Real hardware | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| EDA formats | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / modelling | ⭐ | ⭐ | ⭐⭐⭐ |

## Recommended path
1. **Sprint 0** (C): shell + themes + languages + load a \`.dez\` read-only.
2. **Sprint 1**: SVG schematic + light SPICE simulation (RC, diode, LED).
3. **Sprint 2**: serial bridge (Arduino/ESP32) + monitor + upload.
4. **Sprint 3**: KiCad/EasyEDA import + Gerber export.
5. **Sprint 4**: 3D boards + trainer mode.
Option "A" as a **fallback plan**: \`engine-dez\` plugin if the TS core falls behind.

Next: [[04-Architecture]].
`;export{e as default};