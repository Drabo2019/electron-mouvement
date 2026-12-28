var e=`---
tags: [guide, en]
---
# User guide

Translation of [[Guide-Utilisation]].

1. **Create**: *Examples* ▸ LED, NE555, relay, ESP32, op-amp circuits, or *New circuit*.
2. **Place**: open the parts drawer ▸ pick a part. Zoom: mouse wheel, buttons or two-finger pinch.
3. **Wire**: connect two pins on the drawing.
4. **Simulate**: ▶; the LEDs light up. **🧪 Test my circuit** checks connections, limits and expected behaviour.
5. **Views**: Breadboard ⇄ Schematic ⇄ PCB ⇄ Enclosure (kept in sync).
6. **Hardware**: *Hardware* tab ▸ Demo / USB-Serial / Bluetooth LE / WebSocket ▸ *Connect*. Received readings are plotted and can be exported as CSV.
7. **Export**: *Save* (\`.dez\`), KiCad, SPICE, Gerber and parts list.
8. **Share**: *Community* tab ▸ publish a project (\`.emproject.json\` file) and pass it on by USB stick or messaging. Or the *📤 Share* button in the workshop: link and QR code.
9. **Settings**: theme, language, ⚡ data saver, IEC/ANSI symbols.

## Shortcuts
\`R\` rotate · \`Del\` delete · \`Ctrl+Z\` undo · \`Ctrl+Y\` redo.

## Troubleshooting
| Symptom | Likely cause | Fix |
|---|---|---|
| Board not detected | charge-only cable / driver | try another cable, install CH340/CP210x |
| iPhone does not see the board | no web USB on iOS | Bluetooth LE or WebSocket |
| App is slow | modest phone | turn on *Data saver* |
`;export{e as default};