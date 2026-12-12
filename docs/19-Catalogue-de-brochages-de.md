---
tags: [catalogue, designElectronics, licences, de]
---
# Pinbelegungskatalog (12. Dezember 2026)

Übersetzung von [[19-Catalogue-de-brochages]].

## Erledigt
- **288 Pinbelegungen** (Chips, Platinen, Sensoren, Anzeigen) aus designElectronics importiert (MIT, © 2026 Nesara Hippla), genannt in `public/licences.txt`.
- Quelle: `parts/*.txt` (218 Blöcke: Logik 74xx/4000/little, Operationsverstärker, STM32F405 und Sensoren) und die Aufrufe `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` aus `src/catalog.cpp` (70 weitere). Konverter: `app/scripts/build-catalog.mjs <Ordner parts>` → `app/public/catalog/parts.json` (84 KB, 17 KB komprimiert).
- Alternative Namen (Aliase) sind durchsuchbar: „LM2904“ findet den LM358.
- Geladen beim ersten Klick auf „Katalog“ im Schaltplan (nie beim Start: 84,6 KB, Budget 300). Nach dem ersten Öffnen für den Offline-Betrieb zwischengespeichert (`vite.config.ts`).
- Code: `core/catalog.ts`, `ui/CatalogPicker.tsx`, Bauteiltyp `kind 'P'` (nur Pinbelegung). Test: `scripts/test-catalog.ts`.
- Die Bauteildefinition (Nummer und Pinnamen) wird in die `.dez` geschrieben: Die Datei öffnet sich ohne den Katalog wieder.

## Grenzen
- **Nicht simuliert**: Die Simulation weist darauf hin („Katalogbauteil, nicht simuliert“). Die Simulationsmodelle von designElectronics werden nicht übernommen (`sim`/`simParams` ignoriert: Unser Solver ist anders).
- **Nur Schaltplan**: nicht auf dem Steckbrett, nicht auf der Leiterplatte (kein Footprint), im KiCad-Export nicht enthalten (als „außerhalb der Bibliothek“ gezählt).
- Generische Darstellung: zweispaltiges Gehäuse, Pins der Reihe nach nummeriert; kein bauteilspezifisches Symbol.
- Nicht übernommen: Uno, Nano, Mega, Raspberry Pi (bei ihnen durch spezifischen Code gezeichnet), BGA-Gehäuse, die ~25 Basisbauteile (`builtin.txt`).
- Die Beschreibungen sind auf Englisch (Quelle); nur die 3 Zeichenketten der Oberfläche sind übersetzt (fr, en, de; pt/ar/sw fallen auf Englisch zurück).
- Pinbelegungen unverändert aus der Quelle kopiert: vor der Fertigung einer Schaltung mit Datenblättern abgleichen.

## Mögliche Fortsetzung
PCB-Footprints und Platzierung auf dem Steckbrett für DIPs, Symbole je Typ (Operationsverstärker, Logikgatter), Simulationsmodelle für 74xx-Gatter.

Verwandt: [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
