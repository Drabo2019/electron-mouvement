var e=`---
tags: [sprint, en]
---
# The workbench (workshop overhaul)

Translation of [[17-Etabli]].

Inspired by two sites, without reusing their code or images:
- designElectronics (MIT, already credited): three tabbed views, parts drawer with search, inspector;
- Robotics Lab (unknown licence, ideas only): guided assembly, one step at a time.

## What changed
- Full-screen workbench: toolbar, drawer of drawn parts (search, categories), drawing area, side panel.
- "Next step" card (\`core/steps.ts\`, test \`test-steps.ts\`): says what to do and does it in one click.
- Zoom (buttons, wheel, two-finger pinch) and panning by dragging the background. Test: \`test-zoom.ts\`.
- Assembly kept on the device; "Previous assembly" after opening an example or a file.
- Assembly title and notes; "New assembly".
- Shortcuts: Del, Ctrl+Z, R.
- Phone: scrolling bars, drawing first, drawer as a strip.

## Guided missions
"Missions" menu: light an LED, control it with a button, build it on the breadboard, draw the board, transistor as a switch, relay, NE555 blinker. A question at the end of each.
- \`core/missions.ts\`: each step is checked against the circuit (nets, simulation, breadboard, DRC), however you go about it. Test: \`test-missions.ts\`.
- Progress and "Previous assembly" kept on the device.
- Mission texts in French only.
- The last three also teach EMC: pull resistor on the base, flyback diode, 555 decoupling (already placed at the start).
- NE555: succeeded if the LED blinks at a visible rate, whatever values are chosen.

## Not done yet (seen on the reference sites)
- Arduino / ESP32 boards on the workbench, with code run in the simulator.
- More parts (reference: 178).
- Part names and alerts still in French whatever the language; Arabic and Swahili fall back to English for the new texts.
`;export{e as default};