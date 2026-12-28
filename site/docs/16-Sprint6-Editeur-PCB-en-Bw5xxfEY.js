var e=`---
tags: [sprint, pcb, fabrication, en]
---
# Sprint 6: printed circuit editor

Translation of [[16-Sprint6-Editeur-PCB]].

Code: \`app/src/core/pcb.ts\` (footprints, nets, ratsnest, placement, A* routing, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, test \`scripts/test-pcb.ts\`.

## What the "Printed circuit" view does
- Through-hole footprints (resistor, capacitor, LED, diode, battery/terminal block). 1.5 mm pad, 0.8 mm drill, 0.4 mm track, 0.2 mm clearance.
- Nets come from the schematic: the **ratsnest** (yellow lines) shows what is still to be connected.
- **Auto place**, **Auto route** (A* on a 0.635 mm grid, top layer then bottom), **Draw** by hand (touch pad / points, layer F or B), move / rotate, board dimensions.
- **DRC**: clearance, short circuits, parts off the board, unrouted connections.
- **Gerber export (.zip)**: top/bottom copper, mask, outline, silkscreen (body outlines, no text) + Excellon drill. **\`.kicad_pcb\` export** to open in KiCad.

## Verified
- Internal test: placement + routing → 0 connections left, clean DRC; a deliberate short circuit is detected.
- **KiCad 10 (\`kicad-cli\`)**: DRC of the exported board = 0 clearance errors, 0 unconnected pads (only warnings: "EM" footprint library absent, since they are embedded).
- **Gerber**: the aperture templates, X coordinates and drills are identical to those KiCad produces for the same board (only the Y origin differs).

## Honest limits
- No ground planes, no silkscreen text, round pads only, 2-pin parts.
- The router only makes right angles and can fail on dense boards.
- **Have the Gerbers checked by the manufacturer before any order** (check by an independent reader: see below).

## Vias (addition)
- Via 0.8 mm / drill 0.4 mm. The auto router uses 2 layers and places a via when needed (high cost: it prefers to stay on one layer). In manual drawing, the **Via + change layer** button places a via at the last point and switches layer.
- DRC: via too close to a pad, a track or another via, via off the board, via joining two nets.
- Exports: vias on both copper layers, second Excellon drill (0.406 mm), \`(via …)\` in the \`.kicad_pcb\`. Solder mask: vias not opened (covered).
- Verified: test case with two obstacles (vertical wall on top, horizontal wall underneath) that forces a via; internal DRC clean and KiCad 10 with no clearance error or unconnected pad on the routed connection (the only complaints concern the test's two fake "walls").
- Remaining: blind/buried vias, ground planes, 45° angles.

## Flipped parts (B side)
"⇋ Flip" button: \`views.pcb.flip\`. \`pads()\` applies the mirror in X before the rotation; the body is drawn in dotted blue.
- Gerber: body outline on \`B_Silkscreen.gbo\` (file added only if a flipped part exists).
- \`.kicad_pcb\`: footprint on \`B.Cu\`, pad X negative, angle \`(360-r)%360\`, Reference/Value on \`B.SilkS\`/\`B.Fab\`. Convention verified by KiCad 10 DRC over 4 rotations (0 unconnected pads).
- Tests: \`test-pcb-rotated.ts\` (48 rotated or flipped boards, 0 DRC errors); Gerber vs KiCad identical (flashes, segments, drills); published site = local hashes.
- Limits: through-hole components, so flipping only changes the mirror image and the silkscreen; no SMD.

## Silkscreen text
Each part carries its name (R1, LED2…) above its body, in the Gerbers \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Built-in stroke font (A–Z, 0–9, \`. - + /\`), 50 mil high, 7 mil stroke, text always horizontal; on the B side the text is mirrored (readable with the board flipped). Test: the B text is the exact mirror of the F text.
Limits: no free text or logo; no overlap detection with neighbouring pads; accents not handled (ignored); KiCad does not export this layer here, so visual comparison only.

## Ground plane
"Ground plane" menu (—, F.Cu, B.Cu): active if the schematic contains a ground symbol. The plane joins all pins of the ground net: no more ground connections to route (reduced ratsnest). Solid connection (no thermals), edge margin 0.5 mm, clearance 0.2 mm around other nets' copper.
- Gerber: \`G36\` region of the rectangle, clearances in clear polarity (\`%LPC%\`), then copper redrawn on top.
- \`.kicad_pcb\`: zone filled by KiCad (\`connect_pads yes\`, clearance 0.2032 mm).
- DRC: "Ground: X isolated from the plane" if a ground pin is surrounded by foreign copper (fill on a 10 mil grid); the router then draws a connection to the plane. The router avoids the plane's face (cost +0.3).
- Verified: KiCad 10 DRC with zone fill = 0 unconnected pads; rasterised copper (0.05 mm step) identical to that of the KiCad Gerbers within 0.01–0.02 % on 3 boards.
- Limits: a single zone, a single side, no thermals (hand soldering harder), no removal of useless copper islands that KiCad removes (none observed), plane meshing not verified for floating ground vias.

## Silkscreen: name placement, B-side texts in KiCad
- \`labelPlacements()\` (gerber.ts): the name goes above the body, otherwise below, right, left; the first placement touching neither a pad (0.15 mm margin), nor another text on the same side, and staying inside the board is kept. On 32 random boards: 106 overlaps with fixed placement, 0 with this placement.
- \`.kicad_pcb\`: the Reference/Value texts of B-side parts carry \`(justify mirror)\`; KiCad DRC no longer reports "text not mirrored on B side" ("lib_footprint_issues" remains: EM footprints are not in a KiCad library).

## Floating vias in the ground plane
A via that touches no pin or track is isolated copper, even placed in the plane: the plane keeps 0.2 mm away from it (clearance on the plane's side, like KiCad), so it is **not** a ground stitching via. A via placed on a ground pin or track is part of the plane.
Verified (20-part board with 12 flipped, 8 floating vias): EM DRC with no errors, KiCad 10 DRC with zone fill = 0 unconnected pads, plane copper identical to KiCad within 0.01 %, 49 drills on both sides, published site = local Gerbers (8/8 footprints). Automatic test: \`scripts/test-pcb-plane.ts\`.
Limit: no automatic stitching via.

## Ground via
**⏚ Ground via** button (active if a plane is chosen): each touch places a \`gnd\` via, joined to the plane (no clearance around it, ground net in the \`.kicad_pcb\`). Placement refused on a pad or another via. DRC: "Ground: via N isolated from the ground plane" if it is enclosed outside the plane.
Verified: \`test-pcb-plane.ts\`; 3 boards (82 to 130 ground vias) at KiCad 10 DRC = 0 unconnected items, no errors; browser trial.
On a single side, these vias stitch nothing (KiCad warns \`via_dangling\`): choose the plane on both sides.

## Ground plane on both sides
"Ground plane" menu: **F.Cu + B.Cu**. Ground vias then stitch the two planes; the router keeps signals preferably on F.Cu. The Gerber removes floating copper islands (also for a single plane).
Verified: 30 boards routed without errors; 4 boards at KiCad 10 DRC = 0 errors, 0 unconnected items; Gerber copper within 0.5 % of KiCad's on both sides; browser trial.
Limits: no automatic stitching; no thermal relief (a ground pad now touches the plane on both sides, harder soldering); fill on a 10 mil grid.

## Automatic stitching
**⁙ Auto stitching** button (plane **F.Cu + B.Cu** required): \`stitchVias()\` places a ground via every 5 mm (under λ/20 up to 1 GHz on FR4), away from any pad, track and via, then removes those that would not reach the plane. Running it again replaces the stitching; the auto router removes it then places it again; leaving the double-sided plane deletes it.
Verified: \`test-pcb-plane.ts\`; 3 boards (98 to 160 vias) at KiCad 10 DRC = 0 errors, 0 unconnected items, no \`via_dangling\`; browser trial.
Limits: fixed pitch, no densification around circuits or along the edge beyond the grid; a manual track on a stitching via is flagged by the DRC (rerun the stitching).

## Thermal reliefs
Every ground pad joined to a plane is connected by **4 spokes** of 0.5 mm separated by a 0.25 mm slot (screen, Gerber, \`.kicad_pcb\`); ground vias remain solid. The router avoids passing near these pads and the DRC flags a relief with fewer than 2 spokes on a side (KiCad's \`starved_thermal\` rule). This section replaces the "no thermal reliefs" limits above.
Verified: 36 boards (plane F, B, F+B) at KiCad 10 DRC = 0 errors outside the footprint library; Gerber copper within 0.5 % of KiCad's (14 layers compared); \`test-pcb-plane.ts\`.
Limits: fixed dimensions, no choice of solid connection; spokes are counted on a 10 mil grid.

## 4-pin connector and DIP-8
Schematic, printed circuit, Gerber, drill and KiCad exports. 2.54 mm pitch header drilled at **1 mm** (other pads stay at 0.8 mm); DIP-8 with 7.62 mm rows; pin 1 marker in silkscreen. This section replaces the "2-pin parts" limit.
\`.kicad_sch\` export: as soon as an IC or a connector is present (or a part was moved after wiring), connections are written as **labels** and not wires, to avoid short circuits and lost connections.
Verified: \`test-multi.ts\`; netlist re-read by KiCad 10 identical to the schematic; 32 boards at KiCad 10 DRC (only alert: the unrouted connection below); Gerber copper within 0.3 % of KiCad's; browser trial.
Limits: the integrated circuit is not simulated (breadboard: see [[15-Sprint5-Plaque-et-Accueil-3D]]); generic pinout 1 to 8 (no pin names or other sizes); on screen, a schematic wire can pass over a package; the router does not undo a placed track (1 unrouted connection in 32 test boards, flagged by the DRC).

## EMC checks
**Check EMC** button (\`core/cem.ts\`, test \`scripts/test-cem.ts\`), separate from the DRC. Alerts:
- no ground or no ground plane;
- DIP-8: decoupling (10 nF to 1 µF to ground) missing or more than 10 mm away; power pins known for named models; for the generic model, identified only if a battery is connected to them, otherwise decoupling near any pin is enough;
- connector: no ground pin, signal without a capacitor or diode to ground within 10 mm;
- planes on both sides: no ground via, or a signal via with no ground via within 3.8 mm.

Limits: distances measured in a straight line (not along tracks); an ordinary diode counts as protection (a TVS is not distinguished); no track length, loops or plane slots. Does not prove compliance.

## DIP-8 circuit models
DIP-8 "Value" menu: generic, **NE555, LM358, LM741, ATtiny85** (\`ICS\` in \`core/library.ts\`). Pins are named on the schematic. The EMC check verifies power, ground (555, ATtiny85) and decoupling; on a dual-supply op-amp, the V− pin too. This section replaces the "no pin names" limit.
Limits: the circuit is still not simulated; no names on the board or in the exported KiCad symbol (value only); no other package sizes.

## Push button
6 × 6 mm push button (pins at 6.5 × 4.5 mm, 1.1 mm drill), joined in pairs inside the package. Hold a finger or the mouse on it during simulation (schematic and breadboard). On the breadboard it straddles the groove; on the board, the two pads of each terminal are routed. Test \`scripts/test-button.ts\`; 8 orientations at KiCad 10 DRC = 0 unconnected pads (only notice: footprint library).
Limits: no keyboard actuation; no latching switch; no bounce simulated; "Plot" considers it open; check the footprint against the real button before manufacturing.
EMC: a button connected by a cable or reachable by hand receives discharges and noise: provide a pull resistor and a capacitor (10 to 100 nF) near the input.

## Gerber check by an independent reader (gerbonara 1.6.3)
Boards: NE555 example, relay example, and relay with planes on both sides, 89 stitching vias and one flipped part.
- Layers and drills recognised from the file names.
- Electrical test from the Gerber and Excellon files alone: 0 breaks, 0 short circuits, no gap between nets under 0.15 mm. The test does detect a fault introduced on purpose.
- Comparison with KiCad 10 files: all drills agree (24, 26, 115); copper identical apart from tiny plane tips (under 0.15 mm wide).
- Solder mask: opening wider than KiCad's (0.1 mm margin per side against 0), a normal choice.
- Fixed: the relay's silkscreen outline bit into the COM pad.
- The reader reports "G90 after the end of the header" in the drill file, as in KiCad's: no effect.
- Remaining: no board actually manufactured; the manufacturer's preview is still to be checked before ordering.

## Polarity marks
\`polarity()\` (pcb.ts), on screen, in the Gerbers and in the \`.kicad_pcb\`: double band on the cathode side of the diode; "+" on the LED's anode side and on the battery's + side; "+" on a capacitor of at least 1 µF with exactly one pin to ground (the + is the other).
Limits: the schematic has no polarised capacitor: an electrolytic between two non-ground points is not marked, and a non-polarised capacitor of 1 µF or more to ground receives a pointless "+". Test: \`test-polarity.ts\`.
`;export{e as default};