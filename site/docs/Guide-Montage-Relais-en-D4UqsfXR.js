var e=`---
tags: [guide, formation, transistor, relais, cem, en]
---
# Driving a relay with a button and a transistor

Translation of [[Guide-Montage-Relais]].

Learning kit: power from a **9 V battery** only. **Never put mains voltage on the relay contacts**: 24 V at most.

In the app: **Relay example**, then **▶ Simulate** and hold the button.

## 1. Why a transistor

The relay coil needs about 40 mA. A button could switch it alone, but a sensor or microcontroller output cannot. The transistor lets a small current (3.8 mA here) control a large one: the circuit teaches this principle, with a button in place of the output.

## 2. Components

| Ref | Component | Between | Marking or reference |
|---|---|---|---|
| V1 | 9 V battery | + and ground | |
| SW1 | 6 × 6 mm push button | + and R1 | |
| R1 | 2.2 kΩ | button and base of Q1 | red, red, red |
| R2 | 100 kΩ | base and ground | brown, black, yellow |
| Q1 | BC547 | collector to the coil, emitter to ground | flat face towards you: C, B, E |
| K1 | SRD relay, **9 V coil** (SRD-09VDC) | + and collector | "09VDC" on the case |
| D1 | 1N4007 diode | across the coil, **stripe on the + side** | stripe = cathode |
| C1 | 100 nF ceramic | + and ground | "104" |
| R3 | 1 kΩ | NO contact and LED | brown, black, red |
| LED1 | green | cathode to ground | long leg = anode |

The **COM** contact is tied to +. At rest, COM touches **NC** (left unconnected here). With the relay pulled in, COM touches **NO**: the LED lights.

**Identify the relay pins with an ohmmeter,** battery disconnected: the two pins that read about 225 Ω are the coil (no polarity); of the other three, the two that are continuous at rest are COM and NC. To tell them apart, power the coil: COM is the one that then switches over to NO.

## 3. The calculations

- Coil: 9 V / 225 Ω = **40 mA**, well below the BC547's 100 mA.
- Base current: (9 − 0.75) / 2200 = **3.8 mA**. That is about 1/10 of the coil current: the transistor is firmly saturated, whatever its exact gain.
- LED: (9 − 2) / 1000 = **7 mA**.
- The battery supplies about 50 mA with the relay pulled in: it runs flat after a few hours of pressing.

## 4. On the breadboard

1. Battery disconnected.
2. The relay pins do not fit the breadboard: solder five wires to them, or use a socket with leads. The app draws it connected by wires.
3. Transistor first, flat face identified, then R1, R2 and the button.
4. D1 **as close as possible to the coil wires**, stripe towards +. Reversed, it short-circuits the battery as soon as you press.
5. R3, the LED, C1. Check with **Check / schematic**, then by eye: D1, LED, transistor.
6. Connect the battery. If the diode or the battery gets hot, disconnect at once.

## 5. Making the board

The example board measures 53 × 48 mm, with a ground plane underneath.

1. **Check (DRC)** and **Check EMC**.
2. Lay the real components on a 1:1 printout: the relay above all, since other packages exist.
3. **Export Gerber** and have the manufacturer check the files.

**Polarities.** The silkscreen marks a "+" near V1 and LED1, a double stripe on the cathode side of D1 and the flat side of Q1. Board seen from above, as on screen:
- V1: + on the top pad;
- D1: stripe pointing down;
- LED1: anode on the left;
- Q1 (BC547): flat face down, so C, B, E from left to right.

### Soldering
- Order: resistors, diode, button, transistor, capacitor, LED, relay, terminal block.
- Transistor, diode and LED: 2 to 3 s per leg, no more.
- Relay: its pins are thick, heat a little longer until the solder wets the whole pad.
- Before the battery: visual check, then an ohmmeter between + and ground (no short circuit).

## 6. EMC: why these choices

| Choice | Reason |
|---|---|
| D1 across the coil | When switched off, the coil produces an overvoltage of several tens of volts or more, which destroys the transistor. The diode closes it on the spot |
| Short D1-coil loop | This loop radiates at every switch-off: small area, little interference |
| R2 base-to-ground | With the button released, the base is not floating: no false pull-in from interference |
| C1 on the supply | Supplies current surges close to the circuit |
| Continuous ground plane | Short return paths |
| Contact tracks kept apart | What is switched at the contact must not run alongside the base track |

If the button is at the end of a cable, add 10 to 100 nF between base and ground close to the transistor. None of these choices proves compliance: see [[Guide-CEM-PCB]].

## 7. Common faults

| Symptom | What to check |
|---|---|
| No "click" | coil of another voltage; transistor reversed or different pinout; weak battery |
| Click but LED off | LED reversed; R3 on NC instead of NO |
| LED on without pressing | R3 on NC; shorted transistor; button fitted a quarter turn off |
| The diode or the battery gets hot | D1 reversed. Disconnect |
| The transistor dies after a few presses | D1 missing or open |
| The relay buzzes | coil voltage too low |

## 8. Driving a motor next

Do not power a motor from the circuit's small 9 V battery. Have it switched by the COM and NO contacts, with its own supply (24 V at most), a diode across it (stripe on the + side) and 100 nF across the motor terminals.

## 9. Simulation is not the real circuit

The overvoltage at switch-off, the bounce of the button and the contacts, and the pull-in time (about 10 ms) are not simulated. This circuit has not yet been tried for real. See [[11-Sprint1-Schema-SPICE]].
`;export{e as default};