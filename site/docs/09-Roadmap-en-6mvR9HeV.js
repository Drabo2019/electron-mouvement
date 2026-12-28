var e=`---
tags: [roadmap, en]
---
# Roadmap (proposal C)

Translation of [[09-Roadmap]].

| Milestone | Content | Verification |
|---|---|---|
| **M0 Foundations** | Repo, React+Vite shell, light/dark themes, FR/EN i18n, CI with weight budget, Licences page | Lighthouse PWA ≥ 90, ≤ 300 KB |
| **M1 Schematic + SPICE** | SVG schematic editor, base parts, ngspice WASM, \`.dez\` read/write | 10 example circuits simulated = reference values |
| **M2 Hardware** | Arduino/ESP32 serial bridge, monitor, real-time plot, ESP/AVR flashing | Test with a real board |
| **M3 EDA** | KiCad/EasyEDA import, Gerber/BOM export, DRC | Gerbers read in a third-party viewer |
| **M4 Instruments** | SCPI: oscilloscope, generator, power supply, multimeter; digital twin | Test on a real device |
| **M5 3D & training** | 3D boards (original models), missions, trainer mode, \`.empack\` packs | Trial with a group of students |
| **M6 Stores** | Android (APK/AAB), iOS (TestFlight), PWA site; complete guides | Installation on a low-end device |

## Risks
- iOS: no Web Serial/USB → BLE/Wi-Fi only.
- Weight of the SPICE WASM → compression + conditional loading.
- Intellectual property: 3D models and lessons to be created ourselves.
- Local parts data: community model to be nurtured.

Related: [[03-Propositions]].
`;export{e as default};