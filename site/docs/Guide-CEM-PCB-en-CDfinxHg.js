var e=`---
tags: [guide, formation, pcb, cem, en]
---
# EMC and printed circuit board manufacturing guide

Translation of [[Guide-CEM-PCB]]. (EMC is called **CEM** in French.)

**EMC** (electromagnetic compatibility): the board must not disturb other devices (**emission**) nor be disturbed by them (**immunity**).

> Applying these rules reduces the risks, but does not prove compliance. Neither does a DRC with no errors. Only testing shows it.

The figures are starting points. The component datasheet and the manufacturer's rules come first.

## 1. The process, step by step

| Step | What you do | EMC question to ask |
|---|---|---|
| 1. Requirements | Voltages, currents, frequencies, environment, standards | Which sources and which victims? |
| 2. Schematic | Components, decoupling, protection | Is every input/output protected and filtered? |
| 3. Stack-up | Number of layers, planes | Does every signal have a neighbouring reference plane? |
| 4. Placement | Position of the parts | Are the critical loops short? |
| 5. Routing | Tracks, planes, vias | Does the return current have a continuous path? |
| 6. Verification | ERC, DRC, review | Is the checklist in section 6 ticked? |
| 7. Files | Gerber, drill, bill of materials | Reviewed in a Gerber viewer? |
| 8. Manufacturing and assembly | Etching, soldering | Visual and continuity checks done? |
| 9. Testing | Power-up with current limit, measurements, EMC | Measured, not assumed |

## 2. The EMC rules

### The basic idea: every current makes a loop
The current leaves along the track and **returns**. At high frequency, it returns right under the track, in the ground plane. The larger the loop, the more it radiates and picks up.

### Ground planes
- A **continuous** plane, with no slot or cut-out under signals.
- On 2 layers: keep one side mostly for ground.
- From fast signals onwards (USB, clocks of tens of MHz, radio): prefer 4 layers, for example signal / ground / power / signal.
- Do not split analog and digital ground out of reflex: rather separate the **placement zones** on a common plane.

### Ground vias
- A via next to each ground pad, with a short connection.
- When a signal changes layer, a ground via close to its via.
- **Stitching** between planes: spacing below λ/20. On FR4, about 7 cm at 100 MHz and 7 mm at 1 GHz.
- A via connected to no plane and no track is useless.

### Decoupling
- 100 nF ceramic per supply pin, as close as possible, with short connections to the plane.
- A reservoir (for example 10 µF) per zone or at the board input.
- The current must pass through the capacitor before reaching the pin.

### Fast signals and clocks
- Short tracks, away from edges and connectors.
- Spacing between sensitive tracks of at least 3 times the track width ("3W" rule).
- Series resistor (22 to 47 Ω) close to the output to soften the edges.
- Differential pairs: side by side, same length, impedance required by the bus.
- Crystal right next to the microcontroller, nothing routed underneath.

### Switching power supplies
- The switching loop (switch, diode, input capacitor) must be as small as possible.
- Compact switching node; feedback track kept away from the inductor.
- Follow the routing suggested in the datasheet.

### Connectors, cables and protection
Cables are often the main antennas.
- ESD protection (TVS diode) **at the connector**, before any other component, with a very short ground.
- Filtering at the input: RC, ferrite, common-mode choke depending on the signal.
- Group the connectors on the same side of the board.
- Provide ground pins in ribbon cables, interleaved between the signals.
- Inductive loads (relay, motor): flyback diode as close as possible.

### Shielding
A last resort, after placement and planes. A shield poorly tied to ground can make things worse.

## 3. Mistakes to avoid

| Mistake | Consequence | Fix |
|---|---|---|
| Track crossing a slot in the plane | Large loop, radiation | Route around the slot or fill it |
| Decoupling capacitor far away | Ineffective decoupling | Put it right at the pin |
| Floating copper | Picks up and re-radiates | Tie it to ground or remove it |
| TVS placed far from the connector | The discharge reaches the circuit | TVS at the connector |
| Clock along the board edge | Radiation | Pull the track in, plane underneath |
| "Daisy-chain" ground through a thin track | Common noise between circuits | Ground plane |
| Floating microcontroller input | Random triggering | Pull resistor |
| Power track too thin | Heating, voltage drop | 1 A: about 0.3 mm (35 µm external copper, +10 °C, IPC-2221) |
| No test points | Hard to troubleshoot | Provide some on the supplies and key signals |
| Footprint not checked | Component impossible to solder | Compare with the datasheet, print at 1:1 scale |

## 4. Fabrication techniques

| Method | For what | Strengths | Limits |
|---|---|---|---|
| Breadboard | Validating an idea | No soldering | Poor at high frequency |
| Perfboard | One-off prototype, low frequency | Immediate | No ground plane |
| Toner transfer | 1 to 2 sides in the workshop | Inexpensive | Fine tracks are difficult |
| UV exposure (photoresist) | 1 to 2 finer sides | Repeatable | Equipment and chemicals |
| CNC milling | Prototype without chemistry | Fast | Wider isolation gaps, dust |
| Industrial manufacturer | Production runs, 4 layers and more | Plated vias, solder mask, silkscreen | Lead time and shipping cost |

### Home etching
1. Print the artwork, checking scale and orientation (mirrored depending on the method).
2. Clean and degrease the copper.
3. Transfer or expose, then develop.
4. Etch (sodium persulfate or ferric chloride).
5. Rinse, remove the mask, drill.
6. Check continuity and the absence of short circuits.

**Safety:** gloves, glasses, ventilated room. Never pour the baths down the sink: take them to a waste collection centre.

**Vias at home:** the holes are not plated. Pass a wire through and solder it on both sides.

### Soldering and assembly
- Order: from the lowest components to the tallest.
- Iron at about 300–330 °C with lead, 340–370 °C lead-free. Extract the fumes.
- A good joint wets the pad and the leg, without a ball.
- Sensitive components: anti-static wrist strap.
- A pad buried in a plane without a **thermal relief** is hard to solder.

**Mains (230 V):** do not build a board connected to the mains without training; clearance and creepage distances are regulated.

## 5. Standards and testing

In the European Union, EMC falls under Directive 2014/30/EU. Elsewhere, check the country's regulations. The applicable standard depends on the product.

| Reference | Subject |
|---|---|
| EN 55032 / CISPR 32 | Emissions (multimedia equipment) |
| EN 55035 | Immunity (multimedia equipment) |
| IEC 61000-4-2 | Electrostatic discharge |
| IEC 61000-4-3 | Radiated field immunity |
| IEC 61000-4-4 | Electrical fast transients / bursts |
| IEC 61000-4-5 | Surge |
| IEC 61000-4-6 | Conducted disturbances |

In the workshop, near-field probes and a spectrum analyzer help locate the sources. This is a pre-diagnosis, not a certification.

## 6. Checklist before manufacturing
- [ ] Continuous reference plane under the signals
- [ ] 100 nF as close as possible to each supply pin
- [ ] Protection and filtering at every external connector
- [ ] Switching loops reduced
- [ ] Clocks and fast signals short, away from edges
- [ ] Ground vias near pads and layer changes
- [ ] No floating copper
- [ ] Track widths suited to the current
- [ ] Filled zones, ERC and DRC with no errors
- [ ] Gerber and drill files reviewed

## 7. With the app's PCB editor
According to [[16-Sprint6-Editeur-PCB]], it does not yet let you apply everything in this guide:
- ground vias connected to the plane ("Ground via" button), a plane on one or two sides and automatic stitching at a 5 mm pitch ("Auto stitch" button, plane on both sides). Stitching does not replace the via to place near each ground pad and each layer change;
- automatic thermal reliefs on ground pads (4 spokes of 0.5 mm, 0.25 mm gap; vias stay solid), not adjustable: for a high current or a high-frequency connection, a solid connection is set in KiCad;
- through-hole components only: 2 pins, 4-pin connector and DIP-8. The "Check EMC" button flags a missing decoupling or protection, or one more than 10 mm away, a missing ground plane and a signal via with no neighbouring ground via. It checks neither track length nor slots in the plane.

For a board with EMC requirements, export as \`.kicad_pcb\` and finish in KiCad.

See also [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};