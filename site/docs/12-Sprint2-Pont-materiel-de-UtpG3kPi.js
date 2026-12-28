var e=`---
tags: [sprint, materiel, de]
---
# Sprint 2: Hardware-Brücke

Übersetzung von [[12-Sprint2-Pont-materiel]].

Code: \`app/src/hw/\` (Bridge, Session, Transporte), \`app/src/ui/HardwarePanel.tsx\`. Plugin \`hw-bridge\` ≈ 3 KB gz.

## Architektur
Eine einzige \`Bridge\`-Schnittstelle (\`open/close/write/onData\`), 4 Transporte: **USB-Seriell** (Web Serial), **Bluetooth LE** (Nordic UART), **WebSocket** (WLAN-Gateway mit ESP32, für das iPhone), **Simulierte Demo** (ohne Hardware).
\`Session\`: zerlegt in Zeilen, wertet aus (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), begrenzte Puffer (500 Zeilen, 5000 Messwerte), CSV, getaktetes Senden.

## Sicherheit
Nichts wird ohne ausdrückliche Handlung gesendet; ein Projekt kann kein Gerät ansteuern; maximale Zeilenlänge 4096 Byte; begrenzter Speicher; WebSocket auf ws/wss beschränkt; empfangener Text wird von React angezeigt (nie interpretiert).

## Digitaler Zwilling
Einen gemessenen Kanal und einen simulierten Pin wählen: absolute/relative Abweichung, ✓ bei ±10 % (+ 50 mV).

## Nicht erledigt / an echter Hardware zu testen
Seriell, BLE und WebSocket sind nur durch Code und die Demo validiert; kein Hochladen von Programmen (esptool, UF2, AVR); kein SCPI (Oszilloskop/Generator: USB-TMC ist im Browser nicht verfügbar, ein LAN-Gateway ist vorzusehen); eine einzige vertikale Skala für alle Kanäle.

Siehe [[05-Materiel-et-protocoles]].
`;export{e as default};