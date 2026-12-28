var e=`---
tags: [propositions, decision, de]
---
# Drei Vorschläge

Übersetzung von [[03-Propositions]].

## A — „React-Hülle um die bestehende Engine“ (schnell)
Fork von designElectronics, nach **WASM** kompiliert und in eine **React + Capacitor**-App (Android/iOS/PWA) eingebettet. React übernimmt Menüs, Sprachen, Designs und Hardware-Brücke; die Engine zeichnet in ein \`<canvas>\`.
- ✅ MVP in Wochen, Simulation/Platine/Gerber sind schon da, MIT.
- ❌ Canvas-Oberfläche nicht übersetz- und nicht barrierefrei machbar, schweres WASM-Binary (mehrere MB), 3D/EDA schwer ergänzbar, abhängig vom Tempo des Upstreams.
- Geschätztes Gewicht: 3–6 MB (WASM) → **Grenze** für Afrika.

## B — „Erweitertes natives SDL3“ (treu zum Upstream)
Weiter in C++/SDL3, serielle/BLE-Brücke, Importer und Sprachen ergänzen.
- ✅ Maximale Leistung, Basis bereits mobil.
- ❌ Kein React (gegen deinen Wunsch), C++-Kenntnisse sind bei deinen Lernenden selten, i18n-Oberfläche mühsam.

## C — „Modularer Hybrid“ ⭐ empfohlen
**Leichter TypeScript-Kern + React-Hülle + bei Bedarf geladene WASM-Engines (Plugins).**
- Hülle: React + Vite + Capacitor (Android/iOS) + PWA (Web). Erstes Laden **< 300 KB gzip**.
- Kern: Schaltungsmodell (Netzliste) in JSON, \`.dez\`-kompatibel (Lesen/Schreiben), Ansichten Schaltplan/Steckbrett in SVG/Canvas.
- Nachgeladene Plugins: \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (WASM-Engine von designElectronics, optional), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Jedes Plugin = ein Manifest + ein Bundle; **einmal herunterladbar (Internetcafé), dann offline**, per USB/Bluetooth weitergebbar.
- ✅ Leicht, übersetzbar, erweiterbar, natives React, unabhängige Weiterentwicklung, nutzt den Upstream schichtweise.
- ❌ Zu Beginn mehr Architektur; Platinen-Engine neu anzubinden (Schritt 2).

## Tabelle
| Kriterium | A | B | **C** |
|---|---|---|---|
| Zeit bis MVP | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Anfangsgewicht | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / Barrierefreiheit | ⭐ | ⭐ | ⭐⭐⭐ |
| Erweiterbarkeit | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Echte Hardware | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| EDA-Formate | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / Modellbau | ⭐ | ⭐ | ⭐⭐⭐ |

## Empfohlener Weg
1. **Sprint 0** (C): Hülle + Designs + Sprachen + eine \`.dez\` nur lesend laden.
2. **Sprint 1**: SVG-Schaltplan + leichte SPICE-Simulation (RC, Diode, LED).
3. **Sprint 2**: serielle Brücke (Arduino/ESP32) + Monitor + Hochladen.
4. **Sprint 3**: Import KiCad/EasyEDA + Gerber-Export.
5. **Sprint 4**: 3D-Boards + Ausbildermodus.
Option „A“ als **Notfallplan**: Plugin \`engine-dez\`, falls der TS-Kern in Verzug gerät.

Weiter: [[04-Architecture]].
`;export{e as default};