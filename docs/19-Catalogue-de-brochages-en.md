---
tags: [catalogue, designElectronics, licences, en]
---
# Pinout catalogue (12 December 2026)

Translation of [[19-Catalogue-de-brochages]].

## Done
- **288 pinouts** (chips, boards, sensors, displays) imported from designElectronics (MIT, © 2026 Nesara Hippla), credited in `public/licences.txt`.
- Source: `parts/*.txt` (218 blocks: 74xx/4000/little logic, op-amps, STM32F405 and sensors) and the `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` calls of `src/catalog.cpp` (70 more). Converter: `app/scripts/build-catalog.mjs <parts folder>` → `app/public/catalog/parts.json` (84 KB, 17 KB compressed).
- Alternative names (aliases) are searchable: "LM2904" finds the LM358.
- Loaded on the first click on the schematic's "Catalogue" (never at startup: 84.6 KB, budget 300). Cached for offline use after the first opening (`vite.config.ts`).
- Code: `core/catalog.ts`, `ui/CatalogPicker.tsx`, part type `kind 'P'` (pinout only). Test: `scripts/test-catalog.ts`.
- The part definition (number and pin names) is written into the `.dez`: the file reopens without the catalogue.

## Limits
- **Not simulated**: the simulation flags it ("catalogue part, not simulated"). designElectronics' simulation models are not reused (`sim`/`simParams` ignored: our solver is different).
- **Schematic only**: not on the breadboard, not on the printed circuit (no footprint), absent from the KiCad export (counted as "outside the library").
- Generic drawing: two-column package, pins numbered in order; no part-specific symbol.
- Not reused: Uno, Nano, Mega, Raspberry Pi (drawn by specific code in their project), BGA packages, the ~25 basic parts (`builtin.txt`).
- Descriptions are in English (source); only the interface's 3 strings are translated (fr, en, de; pt/ar/sw fall back to English).
- Pinouts copied as-is from the source: cross-check against datasheets before manufacturing a circuit.

## Possible next steps
PCB footprints and breadboard placement for DIPs, symbols per type (op-amp, logic gate), simulation models for 74xx gates.

Related: [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
