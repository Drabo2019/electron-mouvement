var e=`---
tags: [materiel, hardware, es]
---
# Conexión con el hardware real

Traducción de [[05-Materiel-et-protocoles]].

> Principio: **una única interfaz \`Bridge\`**, varios transportes. El circuito simulado y el real se comparan lado a lado.

## Transportes por plataforma (por validar con un prototipo)
| Transporte | Android (Chrome/Capacitor) | iOS | Web de escritorio |
|---|---|---|---|
| Web Serial | según la versión de Chrome; si no, plugin Capacitor USB-serie (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ mediante plugin nativo | ✅ |
| Wi-Fi / WebSocket hacia pasarela | ✅ | ✅ | ✅ |
| Archivo (CSV/traza) | ✅ | ✅ | ✅ |

→ iOS: priorizar **BLE + Wi-Fi**; propone una «pasarela» ESP32 de ~3 € que traduce USB/SCPI a WebSocket.

## Dispositivos
| Dispositivo | Protocolo | Módulo |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Serie 115200, Firmata, REPL de MicroPython; carga: esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = simple copia de un archivo) | \`hw-mcu\` |
| Osciloscopio (Rigol, Siglent, OWON, Hantek…) | **SCPI** sobre USB-TMC / LAN (mediante pasarela) | \`hw-scpi\` |
| Generador de señales | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Multímetro / amperímetro | SCPI o BLE (p. ej. multímetros BLE), o ADC INA219/INA226 en ESP32 | \`hw-meter\` |
| Fuente de laboratorio | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Analizador lógico | Sigrok/protocolos abiertos mediante pasarela | más adelante |
| **Teléfono como sonda** | micrófono/entrada de audio = osciloscopio de baja frecuencia (< 20 kHz), sensores | \`hw-phone\` ✨ |

## Funciones «sorpresa»
- **Gemelo digital**: superponer la curva simulada y la medida, con la diferencia señalada (se reutilizan las specs vivas de origen).
- **Modo seguro**: toda salida (generador, GPIO) pide confirmación y límites (tensión/corriente máximas) antes de activarse.
- **Registro CSV** de medidas para las prácticas.

## Seguridad
Ningún control del hardware sin una acción explícita del usuario; los comandos SCPI están listados y limitados; ningún comando recibido desde archivos de proyecto (un \`.em\` no puede controlar un dispositivo por sí solo).

Ver [[04-Architecture]].
`;export{e as default};