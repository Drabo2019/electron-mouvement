---
tags: [guide, en]
---
# User guide (target)

Translation of [[Guide-Utilisation]].

1. **Create**: *New* ▸ pick a template (LED, 555, Arduino, solar).
2. **Place**: *Parts* ▸ tap a part ▸ tap the grid. Pinch to zoom.
3. **Wire**: drag from one pin to another. Red wire = +, black = ground.
4. **Simulate**: ▶; the LEDs light up, the virtual multimeter shows V/A. The *specs* ✓/✗ update.
5. **Views**: Breadboard ⇄ Schematic ⇄ PCB ⇄ 3D (linked).
6. **Hardware**: *Connect* ▸ Serial / BLE / SCPI ▸ pick the device ▸ *Measure* or *Upload*.
7. **Export**: `.em`, `.dez`, KiCad, Gerber, BOM, PDF.
8. **Share**: file, Bluetooth, QR.
9. **Settings**: theme, language, data-saver mode, IEC/ANSI units.

## Shortcuts
`Space` simulate · `R` rotate · `W` wire · `Del` delete · `Ctrl+Z/Y` undo/redo · `Ctrl+S` save.

## Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| Board not detected | charge-only cable / driver | try another cable, install CH340/CP210x |
| iPhone does not see the board | no web USB on iOS | BLE/Wi-Fi bridge |
| App is slow | modest phone | turn on *Data saver* |
