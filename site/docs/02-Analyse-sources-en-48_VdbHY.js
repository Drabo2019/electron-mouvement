var e=`---
tags: [analyse, en]
---
# Source analysis

Translation of [[02-Analyse-sources]].

## 1. designElectronics (technical base)
- **What**: linked breadboard ↔ schematic ↔ PCB designer, live simulation (555, LED, multimeter), Arduino/ESP32 sketches run line by line, autorouter, DRC, export to Gerber/SVG/BOM/netlist/SPICE.
- **Stack**: C++17 + SDL3 only (~1.8 MB of \`src/\` sources), Windows/macOS/Linux, Android/iOS (\`platform/\` folder), **web via WebAssembly** (\`docs/app\`).
- **\`.dez\` file**: JSON v3, units in mils, **embeds the part definitions** → offline sharing by USB/chat. Perfect for Africa.
- **Modules of high interest**: \`sim.cpp\`, \`ngspice_backend\`, \`router.cpp\`, \`drc.cpp\`, \`export.cpp\`, \`fritzing.cpp\` (Fritzing import), \`arduino.cpp\`, \`mcp.cpp\` (MCP server: drivable by AI), \`partmodels\` (\`.dezpart\`), live specs (\`check_specs\` with tolerances).
- **Strengths**: MIT, mobile, offline, already extensible (\`.txt\` parts, part models).
- **Limits for our case**: not React; UI drawn by SDL (no DOM → accessibility, RTL i18n, African fonts, IME are hard); no hardware bridge (serial/USB/BLE/SCPI); no KiCad/EasyEDA/Eagle import (only Fritzing); no 3D; limited languages.

## 2. Robotics Lab (teaching inspiration, **no code reuse**)
- 8 boards (Uno type…) in **three.js 3D**: rotation, labels, "find the part", virtual disassembly/soldering, workbench with pin-to-pin wires, guided missions, quiz, comparison table (price, 3.3/5 V logic).
- **Ideas kept**: "Meet the board", guided assembly, missions, price/logic comparison, 100 % static and light (vendored three.js).
- Hash routes (\`#uno\`) → we keep **deep links** per board/lesson.

## 3. Video "Websites are Goldmines for Electronics Engineers"
A list of useful sites (part catalogues, simulators, PCB tools). We use it as an **integration backlog** (component search, datasheets) after checking each one's terms of use/API.

## Summary
| User need | designElectronics | Robotics Lab | To build |
|---|---|---|---|
| Circuit simulation | ✅ | ◐ | extend |
| Schematic/PCB | ✅ | ❌ | EDA import/export |
| 3D / modelling | ❌ | ✅ (idea) | lazy three.js |
| Real hardware | ❌ | ❌ | **hardware bridge** |
| React Android/iOS/Web | ❌ | ❌ | **Capacitor shell** |
| Light/offline | ✅ | ✅ | strict budget |
| i18n / dark | ◐ | ◐ | complete |

See [[03-Propositions]].
`;export{e as default};