var e=`---
tags: [sprint, breadboard, ui, en]
---
# Sprint 5: breadboard + 3D home

Translation of [[15-Sprint5-Plaque-et-Accueil-3D]].

## Breadboard (the "Breadboard" view)
Code: \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, test \`scripts/test-breadboard.ts\`.
- 30-column board: strips a–e and f–j joined per column, 4 rails (+/−) joined along the whole length. 2-leg parts placed on the holes (rot. 0 = horizontal, 90 = vertical), jumper wires between holes.
- **Auto place** / **Auto wire**: place the parts and wires from the schematic. **Check / schematic**: lists missing and extra links, parts off the board or not placed.
- **Simulate** uses what is actually wired on the board (nets deduced from the strips and wires), not the schematic: you can therefore see the effect of a wiring mistake.
- Not done: rails cut in the middle (real on some boards), battery off the board.
- **DIP-8 and 4-pin connector**: the DIP straddles the groove (rows e and f), "Rotate" turns it half a turn; touching a named model shows its pinout. The circuit is not simulated. Place the 100 nF on the board near the power pin (auto placement does not guarantee it).

## 3D home
Code: \`app/src/ui/Home.tsx\` + \`.home\` styles. Layout: introduction on the left, bench with the board on the right (stacked on mobile), quick links below; the board's scale is computed from the scene size so that it is never cropped. **Pure 3D CSS, no library** (≈1.5 KB gz): orbitable electronic board (drag, inertia, automatic rotation), views 3/4 · Top · Front, labels, floating components, animated current, quick access to the modules.
- Layout inspiration: the Robotics Lab home page (unlicensed, so no code, text or model was reused). Scene, components and texts are original.
- Light: "Data saver" mode and \`prefers-reduced-motion\` switch off all animations; no WebGL or 3D models to download.
- Accepted limit: it is not a real 3D model of boards (Arduino…) as at Robotics Lab; that would be a heavy three.js plugin (> 150 KB), to be reserved for an optional module.

## PCB
The "Printed circuit" choice is shown as "coming soon" and disabled. It will follow the breadboard; Gerber afterwards. See [[09-Roadmap]].
`;export{e as default};