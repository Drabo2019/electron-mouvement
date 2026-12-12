---
tags: [sprint, modules, formats, en]
---
# Sprint 4: optional modules, EasyEDA, KiCad export, German

Translation of [[14-Sprint4-Modules-Export]].

## Two routes, depending on access (internet or hardware)
- **Included by default**: KiCad import (`.kicad_sch`) and **KiCad export** (loaded on demand, ~0 KB at startup).
- **Optional**: **EasyEDA import** (Standard JSON), ~11 KB. Two ways to get it: *download* (internet) or *install from a* `.empack` *file* received by USB, Bluetooth or messaging. **Modules** tab.
- Security: the manifest gives the SHA-256 fingerprint of each module; a file whose fingerprint does not match is refused. Storage: Cache Storage (`em-modules-v1`), loaded through `import()` of a blob.
- A module can be **re-exported** to be shared offline.

## KiCad export
`app/src/export/kicad.ts`: writes a `.kicad_sch` (KiCad 8 format) with its own embedded symbols ("EM" library), wires, junctions, references. Verified: round trip export → import → same connectivity (`test-kicad-export.ts`) and loading + ERC by `kicad-cli` 10 (0 errors; expected warning: "EM" library absent from the configuration, the symbols are embedded).

## EasyEDA import
`app/src/modules/easyeda.ts`: `LIB~`, `W~`, `J~`, `F~`, `O~` strings; parts recognised by SPICE prefix / designator; warnings for ignored parts, assumed polarity, net labels not read. Validated on a real project (4 parts imported, 17 ignored).

## German
`de.ts` typed `typeof en`: a missing key breaks the build.

## Not done (honestly)
- **Gerber**: no printed circuit editor, so nothing to export; postponed until the PCB exists. See [[09-Roadmap]].
- Export limited to the library's 6 part types; EasyEDA Pro and Eagle/Altium not read.
- `.empack` files are not signed (only hashed): integrity, not authenticity.
