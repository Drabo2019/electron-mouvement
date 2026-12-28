var e=`---
tags: [analyse, de]
---
# Analyse der Quellen

Übersetzung von [[02-Analyse-sources]].

## 1. designElectronics (technische Basis)
- **Was**: verknüpfter Entwurf Steckbrett ↔ Schaltplan ↔ Platine, Live-Simulation (555, LED, Multimeter), Arduino/ESP32-Sketche zeilenweise ausgeführt, Autorouter, DRC, Export nach Gerber/SVG/BOM/Netzliste/SPICE.
- **Stack**: nur C++17 + SDL3 (~1,8 MB Quellcode in \`src/\`), Windows/macOS/Linux, Android/iOS (Ordner \`platform/\`), **Web über WebAssembly** (\`docs/app\`).
- **Datei \`.dez\`**: JSON v3, Einheiten in Mil, **bettet die Bauteildefinitionen ein** → Offline-Weitergabe per USB/Chat. Perfekt für Afrika.
- **Besonders interessante Module**: \`sim.cpp\`, \`ngspice_backend\`, \`router.cpp\`, \`drc.cpp\`, \`export.cpp\`, \`fritzing.cpp\` (Fritzing-Import), \`arduino.cpp\`, \`mcp.cpp\` (MCP-Server: von KI steuerbar), \`partmodels\` (\`.dezpart\`), lebendige Specs (\`check_specs\` mit Toleranzen).
- **Stärken**: MIT, mobil, offline, bereits erweiterbar (Bauteile als \`.txt\`, Bauteilmodelle).
- **Grenzen für unseren Fall**: kein React; Oberfläche von SDL gezeichnet (kein DOM → Barrierefreiheit, RTL-i18n, afrikanische Schriften, IME schwierig); keine Hardware-Brücke (seriell/USB/BLE/SCPI); kein Import von KiCad/EasyEDA/Eagle (nur Fritzing); kein 3D; wenige Sprachen.

## 2. Robotics Lab (didaktische Inspiration, **keine Code-Übernahme**)
- 8 Boards (Typ Uno …) in **three.js-3D**: Drehen, Beschriftungen, „finde das Bauteil“, virtuelles Zerlegen/Löten, Werkbank mit Pin-zu-Pin-Drähten, geführte Missionen, Quiz, Vergleichstabelle (Preis, 3,3/5-V-Logik).
- **Übernommene Ideen**: „Meet the board“, geführter Zusammenbau, Missionen, Preis-/Logikvergleich, 100 % statisch und leicht (three.js mitgeliefert).
- Hash-Routen (\`#uno\`) → wir behalten **Deep Links** je Board/Lektion.

## 3. Video „Websites are Goldmines for Electronics Engineers“
Eine Liste nützlicher Websites (Bauteilkataloge, Simulatoren, Platinenwerkzeuge). Wir nutzen sie als **Integrations-Backlog** (Bauteilsuche, Datenblätter), nachdem die Nutzungsbedingungen/API jeder einzelnen geprüft wurden.

## Zusammenfassung
| Nutzerbedarf | designElectronics | Robotics Lab | Zu bauen |
|---|---|---|---|
| Schaltungssimulation | ✅ | ◐ | erweitern |
| Schaltplan/Platine | ✅ | ❌ | EDA-Import/-Export |
| 3D / Modellbau | ❌ | ✅ (Idee) | three.js nachgeladen |
| Echte Hardware | ❌ | ❌ | **Hardware-Brücke** |
| React Android/iOS/Web | ❌ | ❌ | **Capacitor-Shell** |
| Leicht/offline | ✅ | ✅ | striktes Budget |
| i18n / dunkel | ◐ | ◐ | vollständig |

Siehe [[03-Propositions]].
`;export{e as default};