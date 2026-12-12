---
tags: [sprint, modules, formats, de]
---
# Sprint 4: optionale Module, EasyEDA, KiCad-Export, Deutsch

Übersetzung von [[14-Sprint4-Modules-Export]].

## Zwei Wege, je nach Zugang (Internet oder Hardware)
- **Standardmäßig enthalten**: KiCad-Import (`.kicad_sch`) und **KiCad-Export** (bei Bedarf geladen, ~0 KB beim Start).
- **Optional**: **EasyEDA-Import** (Standard-JSON), ~11 KB. Zwei Wege, ihn zu bekommen: *herunterladen* (Internet) oder *aus einer* `.empack`*-Datei installieren*, die per USB, Bluetooth oder Messenger eingegangen ist. Reiter **Module**.
- Sicherheit: Das Manifest gibt den SHA-256-Fingerabdruck jedes Moduls an; eine Datei mit abweichendem Fingerabdruck wird abgelehnt. Speicher: Cache Storage (`em-modules-v1`), Laden über `import()` eines Blobs.
- Ein Modul lässt sich **erneut exportieren**, um es offline weiterzugeben.

## KiCad-Export
`app/src/export/kicad.ts`: schreibt eine `.kicad_sch` (KiCad-8-Format) mit eigenen eingebetteten Symbolen (Bibliothek „EM“), Leitungen, Verbindungspunkten, Referenzen. Geprüft: Round-Trip Export → Import → gleiche Konnektivität (`test-kicad-export.ts`) sowie Laden + ERC durch `kicad-cli` 10 (0 Fehler; erwartete Warnung: Bibliothek „EM“ in der Konfiguration nicht vorhanden, die Symbole sind eingebettet).

## EasyEDA-Import
`app/src/modules/easyeda.ts`: Zeichenketten `LIB~`, `W~`, `J~`, `F~`, `O~`; Bauteile erkannt über SPICE-Präfix / Bezeichner; Warnungen bei ignorierten Bauteilen, angenommener Polarität, nicht gelesenen Netzlabels. An einem echten Projekt validiert (4 Bauteile importiert, 17 ignoriert).

## Deutsch
`de.ts` typisiert als `typeof en`: Ein fehlender Schlüssel bricht die Kompilierung.

## Nicht erledigt (ehrlich gesagt)
- **Gerber**: kein Leiterplatteneditor, also nichts zu exportieren; zurückgestellt, bis die Platine existiert. Siehe [[09-Roadmap]].
- Export auf die 6 Bauteiltypen der Bibliothek beschränkt; EasyEDA Pro und Eagle/Altium werden nicht gelesen.
- `.empack`-Dateien sind nicht signiert (nur gehasht): Integrität, nicht Authentizität.
