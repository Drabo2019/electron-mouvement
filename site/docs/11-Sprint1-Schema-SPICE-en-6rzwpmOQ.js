var e=`---
tags: [sprint, simulation, en]
---
# Sprint 1: schematic + simulation

Translation of [[11-Sprint1-Schema-SPICE]].

Code: \`app/src/sim/\` (netlist, solver, export), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Technical choice: in-house solver rather than ngspice WASM
- ~150 lines of TypeScript, ~2 KB gz, offline, instant. ngspice WASM (>1 MB) remains a later plugin for advanced cases (transistors, AC).
- **Method**: modified nodal analysis (MNA), Gaussian elimination, Newton with voltage limiting for LEDs/diodes, backward Euler for capacitors.
- **Parts**: resistor, capacitor, LED (colour → Vf), diode, DC source, ground.
- **\`.cir\` export**: readable by ngspice, LTspice, KiCad.

## Verified (scripts/test-sim.ts)
9 V divider (6 V), LED + 470 Ω (14.9 mA, Vf ≈ 2 V), reverse diode (≈ 0 A), transient RC (63 % at τ), LED without resistor (warning), SPICE export, pin aliases coming from other files.

## Editor
Place, move (100 mil grid), rotate, delete, undo (50 levels), draw pin-to-pin wires, edit values, live simulation (voltages on pins, LED lighting up, currents, warnings), transient curve with probe.

## Known limits
No transistor (except NPN, see below)/op-amp/inductor/AC; DC sources only; no zoom/pan; on external \`.dez\` files only the library's parts are simulated; backward Euler accuracy ~1 %.

Next: [[05-Materiel-et-protocoles]] (sprint 2).

## Simulated NE555 (simplified model)
A DIP-8 of model **NE555** is simulated; the LED blinks with **▶ Simulate** (schematic and breadboard), in real time, in 1 ms steps.
Model: 3 × 5 kΩ divider (CTRL at 2/3), flip-flop TRIG < 1/3, THR > 2/3, RESET < 0.7 V; output = 100 Ω to VCC or 10 Ω to ground; discharge = 10 Ω.
Astable example: R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–ground), RST to VCC → period 0.72 s.
Limits: high output more optimistic than the real part, no own consumption or switching time, no SPICE export of the 555; above about 50 Hz the animation is not reliable (use "Plot" with a suitable duration). A floating RST is treated as inactive (tie it to VCC in real life). EMC: 100 nF between VCC and ground as close as possible, 10 nF on CTRL.

## "NE555 blinker" example
**NE555 example** button (\`core/sample555.ts\`, test \`scripts/test-sample555.ts\`): schematic, breadboard and printed circuit (53 × 41 mm, B.Cu ground plane) ready-made. C2 100 nF as close as possible to the supplies, C3 10 nF on CTRL. The test checks the blinking (schematic and breadboard), the conforming breadboard, DRC and EMC with no alert.
The schematic now keeps the saved bends of the wires as long as the parts have not moved.

## NPN transistor
**NPN transistor** part (BC547, 2N3904, PN2222A): schematic, simulation, breadboard, printed circuit, Gerber, SPICE and KiCad exports, KiCad import. This section replaces the "no transistor" limit above.
- **Pinout** (flat face towards you, legs 1 to 3): BC547 = C B E; 2N3904 and PN2222A = E B C. A model mistake swaps collector and emitter: read the marking on the component. The **P2N2222A** is C B E: choose BC547 for that pinout.
- **Model**: Ebers-Moll, gain 200 for all three. The real gain varies from one unit to another (about 100 to 600): when switching, calculate the base resistor with a gain of 10.
- Warnings: more than 20 mA in the base, or collector beyond the maximum (100 / 200 / 600 mA).
- TO-92 footprint with legs spaced 2.54 mm apart; the silkscreen line is the flat side.
- **EMC and protection**: base resistor close to the transistor; base-emitter resistor (100 kΩ) so that it stays off when the input is floating; for a relay or a motor, flyback diode across the load, as close as possible, and a short current loop to ground.
- Verified: \`test-npn.ts\`; KiCad 10 on 24 boards (3 models, 8 orientations): schematic and board netlists identical, DRC with no notice other than the footprint library; browser trial.
- Limits: no PNP or MOSFET; no internal capacitances or switching times; no real circuit tried; EasyEDA import ignores transistors; the EMC check does not verify the flyback diode.

## Motor and relay
**DC motor** parts (winding resistance, 100 Ω by default) and **Relay** (SRD single changeover, 5, 9 or 12 V coil: 70, 225, 400 Ω).
- Simulated relay: pulls in at 75 % of the rated voltage, drops out below 10 %; warning if the coil is under-powered or overloaded.
- Board: relay footprint to the KiCad library dimensions (2.5 mm pads, 1.3 mm drill); the motor stays off the board, two terminals at 5.08 mm pitch drilled at 1 mm.
- Breadboard: the relay pins are not at 2.54 mm pitch, it is drawn connected by 5 wires.
- **Check EMC**: flyback diode missing, reversed or more than 10 mm from the coil or motor; 100 nF capacitor missing across the motor terminals.
- **Safety**: relay contacts at extra-low voltage (24 V at most). The board's clearances (0.2 mm) do not allow mains.
- Verified: \`test-loads.ts\`; KiCad 10 on 10 boards (with and without planes, zone filling): identical netlists, no errors; browser trial.
- Limits: no inductance (the overvoltage at switch-off is not simulated), nor motor starting or stall current; a latching relay is not simulated continuously; contacts not exported to SPICE; the diode's polarity is not judged if the + side cannot be deduced; no real circuit tried.

## "Relay" example
**Relay example** button (\`core/sampleRelay.ts\`, test \`scripts/test-sample-relay.ts\`): button, BC547, 9 V relay, flyback diode and LED on the NO contact; 53 × 48 mm board, B.Cu plane. Guide: [[Guide-Montage-Relais]].
`;export{e as default};