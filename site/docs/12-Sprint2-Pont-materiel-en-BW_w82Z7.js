var e=`---
tags: [sprint, materiel, en]
---
# Sprint 2: hardware bridge

Translation of [[12-Sprint2-Pont-materiel]].

Code: \`app/src/hw/\` (bridge, session, transports), \`app/src/ui/HardwarePanel.tsx\`. \`hw-bridge\` plugin ≈ 3 KB gz.

## Architecture
A single \`Bridge\` interface (\`open/close/write/onData\`), 4 transports: **USB-serial** (Web Serial), **Bluetooth LE** (Nordic UART), **WebSocket** (Wi-Fi ESP32 gateway, for iPhone), **Simulated demo** (no hardware).
\`Session\`: splits into lines, parses (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), capped buffers (500 lines, 5000 samples), CSV, paced sending.

## Safety
Nothing sent without an explicit action; a project cannot drive a device; max line 4096 bytes; bounded memory; WebSocket limited to ws/wss; received text displayed by React (never interpreted).

## Digital twin
Choose a measured channel and a simulated pin: absolute/relative deviation, ✓ if within ±10 % (+ 50 mV).

## Not done / to test on real hardware
Serial, BLE and WebSocket are validated only by code and the demo; no program upload (esptool, UF2, AVR); no SCPI (oscilloscope/generator: USB-TMC not available in the browser, a LAN gateway is to be planned); a single vertical scale for all channels.

See [[05-Materiel-et-protocoles]].
`;export{e as default};