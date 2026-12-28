var e=`---
tags: [sprint, formats, kicad, en]
---
# Sprint 3: KiCad import

Translation of [[13-Sprint3-Import-KiCad]].

Code: \`app/src/import/\` (sexpr.ts, kicad.ts). \`import-kicad\` plugin ≈ 3.3 KB gz, loaded when a \`.kicad_sch\` is opened.

## What is read (KiCad 6, 7, 8)
Symbols (position, rotation, mirror, unit), pin geometry from \`lib_symbols\`, wires, junctions, local/global/hierarchical labels, power symbols.
**Connectivity**: geometric computation (wire ends, a pin or junction on a wire, label names), then pin-to-pin wire chains.

## Mappings
R, C/CP, LED, D (Schottky, Zener approximated), Battery/VDC → simulable parts. \`GND\` → ground. Rails \`+5V\`, \`+3V3\`, \`+12V\`… → a voltage source is added (VCC = 5 V, VDD = 3.3 V assumed, with a warning). \`PWR_FLAG\` ignored. \`4k7\` notation read.
The rotation is chosen so that the pins land in the same place as in KiCad.

## Honesty
Unsupported components (integrated circuits, op-amps, sine sources, connectors) are **ignored with a warning**: the imported circuit may therefore be incomplete or not simulable.
Hierarchical sheets ignored; KiCad 5 \`.sch\` files not read; no PCB import; no KiCad export yet.

## Verified
Synthetic file (LED 14.9 mA, +5V rail, label, unknown part, hostile inputs, depth 20,000), and error-free import of two real schematics from the KiCad demos (rectifier, Sallen-Key): simulable parts imported, the others flagged.
Not done: manual trial of the open button in the browser; EasyEDA, Eagle.

See [[06-Formats-EDA]].
`;export{e as default};