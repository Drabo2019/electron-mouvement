var e=`---
tags: [roadmap, de]
---
# Roadmap (Vorschlag C)

Übersetzung von [[09-Roadmap]].

| Meilenstein | Inhalt | Prüfung |
|---|---|---|
| **M0 Grundlagen** | Repo, React+Vite-Hülle, helle/dunkle Designs, i18n FR/EN, CI mit Gewichtsbudget, Seite „Lizenzen“ | Lighthouse PWA ≥ 90, ≤ 300 KB |
| **M1 Schaltplan + SPICE** | SVG-Schaltplaneditor, Basisbauteile, ngspice WASM, Lesen/Schreiben von \`.dez\` | 10 Beispielschaltungen simuliert = Referenzwerte |
| **M2 Hardware** | Serielle Brücke Arduino/ESP32, Monitor, Echtzeit-Plot, Flashen von ESP/AVR | Test mit einer echten Platine |
| **M3 EDA** | Import KiCad/EasyEDA, Export Gerber/BOM, DRC | Gerber in einem fremden Viewer gelesen |
| **M4 Messgeräte** | SCPI: Oszilloskop, Generator, Netzgerät, Multimeter; digitaler Zwilling | Test an einem echten Gerät |
| **M5 3D & Ausbildung** | 3D-Boards (eigene Modelle), Missionen, Ausbildermodus, \`.empack\`-Pakete | Erprobung mit einer Lerngruppe |
| **M6 Stores** | Android (APK/AAB), iOS (TestFlight), PWA-Seite; vollständige Anleitungen | Installation auf einem Einsteigergerät |

## Risiken
- iOS: kein Web Serial/USB → nur BLE/WLAN.
- Gewicht des SPICE-WASM → Kompression + bedingtes Laden.
- Geistiges Eigentum: 3D-Modelle und Lektionen müssen wir selbst erstellen.
- Lokale Bauteildaten: Community-Modell muss belebt werden.

Verwandt: [[03-Propositions]].
`;export{e as default};