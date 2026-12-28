var e=`---
tags: [guide, formation, ne555, cem, en]
---
# Two circuits with the NE555: blinker and timer

Translation of [[Guide-Montages-NE555]].

Learning kit: power from a **9 V battery** only. Connect nothing to the mains.

## 1. The NE555 in brief

An 8-pin chip, powered from 4.5 to 16 V. It compares a voltage with two thresholds and flips its output.

| Pin | Name | Role |
|---|---|---|
| 1 | GND | ground |
| 2 | TRIG | below 1/3 of the supply: the output goes high |
| 3 | OUT | output |
| 4 | RST | to ground: output forced low. At rest, tie to + |
| 5 | CTRL | internal threshold; 10 nF to ground |
| 6 | THR | above 2/3: the output goes low again |
| 7 | DIS | discharges the capacitor when the output is low |
| 8 | VCC | supply |

**Find pin 1:** notch or dot on the package. With the notch on the left, pin 1 is at the bottom left; then count counter-clockwise.

## 2. Circuit A: the blinker (astable)

In the app: **NE555 example**, then **▶ Simulate**.

| Ref | Value | Between | Marking |
|---|---|---|---|
| R2 | 10 kΩ | + and pin 7 | brown, black, orange |
| R3 | 47 kΩ | pins 7 and 6 | yellow, violet, orange |
| C1 | 10 µF electrolytic | pin 6 (+ leg) and ground | light stripe = − leg |
| C2 | 100 nF ceramic | pins 8 and 1 | "104" |
| C3 | 10 nF ceramic | pin 5 and ground | "103" |
| R1 | 470 Ω | pin 3 and LED anode | yellow, violet, brown |
| LED1 | red | cathode to ground | long leg = anode |

Also connect: pin 2 to pin 6, pin 4 to +, pin 1 to ground.

**How it works.** C1 charges through R2 and R3. At 2/3 of the supply, the output flips and pin 7 discharges C1 through R3. At 1/3, charging starts again.

- Period: T = 0.693 × (R2 + 2 × R3) × C1 = **0.72 s**
- LED on: (R2 + R3) / (R2 + 2 × R3) = **55 %** of the time

**Try this:** C1 = 100 µF gives about 7 s; C1 = 1 µF, about 14 blinks per second.

## 3. Circuit B: the timer (monostable)

A short press lights the LED for a fixed time. No ready-made example: wire it in the schematic.

| Ref | Value | Between |
|---|---|---|
| Rt | 10 kΩ | + and pin 2 (holds the pin at rest) |
| SW1 | push button | pin 2 and ground |
| R | 100 kΩ (brown, black, yellow) | + and pins 6 and 7 joined |
| C | 10 µF electrolytic | pin 6 (+ leg) and ground |
| R1 + LED | 470 Ω | pin 3 to ground |

Plus: pins 8 and 4 to +, pin 1 to ground, 100 nF between 8 and 1, 10 nF on pin 5.

Duration: t = 1.1 × R × C = **1.1 s**. If the button is held longer, the LED stays on until it is released.

## 4. On the breadboard

1. Battery disconnected.
2. NE555 straddling the centre groove, notch on the left.
3. Supply and ground first, then C2 as close as possible to pins 8 and 1.
4. The other components, with short wires.
5. Check with **Check / schematic**, then by eye: polarity of C1 and the LED.
6. Connect the battery. If the circuit or the battery gets hot, disconnect at once.

## 5. Making the board

The example board measures 53 × 41 mm, with tracks on both sides and a ground plane underneath.

1. **Check (DRC)** and **Check EMC**.
2. Print or open the \`.kicad_pcb\` and lay the real components on it: not the legs, the size of the packages. A 10 µF electrolytic often has a 2 to 2.5 mm lead pitch for pads 5.08 mm apart: spread its legs.
3. Order from a manufacturer (**Export Gerber**). Have them check the files. Home etching is hard here: two sides, non-plated holes.

**Polarities.** The silkscreen marks a "+" near V1, C1 and LED1. On the example board, seen from above: battery + at the top of terminal block V1; C1 + on the left; LED1 anode on the left.

### Soldering
- Order: resistors, DIP-8 socket, ceramic capacitors, electrolytic, LED, terminal block.
- Solder a **socket** and insert the NE555 afterwards: no overheating, easy replacement.
- Iron at 300–330 °C with lead, 340–370 °C lead-free. Heat pad and leg together for 2 to 3 s, then add solder.
- Ventilate, wash your hands, wear glasses when cutting the legs.
- Before the battery: visual check, then an ohmmeter between + and ground (no short circuit).

## 6. EMC: why these choices

| Choice | Reason |
|---|---|
| 100 nF across pins 8 and 1 | The bipolar NE555 draws a large current spike at each flip; the capacitor supplies it on the spot |
| 10 nF on CTRL | Filters the internal threshold against interference |
| Continuous ground plane | Short return loops |
| Timing components close to the chip | Pin 6 and pin 2 are sensitive |
| Capacitor close to a button input | A touched or wired button picks up discharges and interference |

For the timer with a remote button, add 10 to 100 nF and a series resistor close to pin 2, then check that pressing still triggers it. None of these choices proves EMC compliance: see [[Guide-CEM-PCB]].

## 7. Common faults

| Symptom | What to check |
|---|---|
| LED always off | LED reversed; pin 4 floating or grounded; weak battery |
| LED always on (blinker) | pin 2 not joined to 6; C1 missing; blinking too fast for the eye (C1 too small) |
| Duration very different from the calculation | resistor value misread; electrolytic tolerance (often ± 20 %) |
| Triggers by itself | Rt missing; long wires on pin 2; no decoupling |
| The circuit gets hot | fitted backwards; output short-circuited. Disconnect |

## 8. Simulation is not the real circuit

The NE555 model is simplified: output voltage higher than in reality (the LED current will be lower), no button bounce, no interference. See [[11-Sprint1-Schema-SPICE]].
`;export{e as default};