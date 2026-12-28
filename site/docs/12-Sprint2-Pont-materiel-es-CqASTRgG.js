var e=`---
tags: [sprint, materiel, es]
---
# Sprint 2: puente de hardware

Traducción de [[12-Sprint2-Pont-materiel]].

Código: \`app/src/hw/\` (bridge, session, transports), \`app/src/ui/HardwarePanel.tsx\`. Plugin \`hw-bridge\` ≈ 3 KB gz.

## Arquitectura
Una única interfaz \`Bridge\` (\`open/close/write/onData\`), 4 transportes: **USB-serie** (Web Serial), **Bluetooth LE** (UART Nordic), **WebSocket** (pasarela ESP32 Wi-Fi, para iPhone), **Demo simulada** (sin hardware).
\`Session\`: divide en líneas, analiza (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), búferes limitados (500 líneas, 5000 muestras), CSV, envío espaciado.

## Seguridad
No se envía nada sin una acción explícita; un proyecto no puede controlar un dispositivo; línea máxima de 4096 bytes; memoria acotada; WebSocket limitado a ws/wss; el texto recibido lo muestra React (nunca se interpreta).

## Gemelo digital
Elegir un canal medido y un pin simulado: diferencia absoluta/relativa, ✓ si está dentro de ±10 % (+ 50 mV).

## No hecho / por probar en hardware real
Serie, BLE y WebSocket solo están validados por código y por la demo; sin carga de programas (esptool, UF2, AVR); sin SCPI (osciloscopio/generador: USB-TMC no está disponible en el navegador, habría que prever una pasarela LAN); una sola escala vertical para todos los canales.

Ver [[05-Materiel-et-protocoles]].
`;export{e as default};