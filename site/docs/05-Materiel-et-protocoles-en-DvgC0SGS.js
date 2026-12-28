var e=`---
tags: [materiel, hardware, en]
---
# Connecting to real hardware

Translation of [[05-Materiel-et-protocoles]].

> Principle: **a single \`Bridge\` interface**, several transports. The simulated circuit and the real circuit are compared side by side.

## Transports by platform (to validate by prototype)
| Transport | Android (Chrome/Capacitor) | iOS | Desktop web |
|---|---|---|---|
| Web Serial | depends on the Chrome version; otherwise a Capacitor USB-serial plugin (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ via native plugin | ✅ |
| Wi-Fi / WebSocket to a gateway | ✅ | ✅ | ✅ |
| File (CSV/trace) | ✅ | ✅ | ✅ |

→ iOS: favour **BLE + Wi-Fi**; offer an ESP32 "gateway" at ~€3 that translates USB/SCPI to WebSocket.

## Devices
| Device | Protocol | Module |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Serial 115200, Firmata, MicroPython REPL; flashing: esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = simple file copy) | \`hw-mcu\` |
| Oscilloscope (Rigol, Siglent, OWON, Hantek…) | **SCPI** over USB-TMC / LAN (via gateway) | \`hw-scpi\` |
| Signal generator | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Multimeter / ammeter | SCPI or BLE (e.g. BLE multimeters), or an INA219/INA226 ADC on an ESP32 | \`hw-meter\` |
| Bench power supply | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Logic analyzer | Sigrok/open protocols via gateway | later |
| **Phone as a probe** | microphone/audio input = low-frequency oscilloscope (< 20 kHz), sensors | \`hw-phone\` ✨ |

## "Surprise" features
- **Digital twin**: overlay the simulated curve and the measured curve, deviation flagged (upstream's live specs reused).
- **Safe mode**: every output (generator, GPIO) asks for confirmation and limits (max voltage/current) before being enabled.
- **CSV log** of measurements for labs.

## Safety
No hardware control without an explicit user action; SCPI commands are listed and capped; no commands received from project files (an \`.em\` cannot drive a device on its own).

See [[04-Architecture]].
`;export{e as default};