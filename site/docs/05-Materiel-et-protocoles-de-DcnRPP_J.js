var e=`---
tags: [materiel, hardware, de]
---
# Anbindung an echte Hardware

Übersetzung von [[05-Materiel-et-protocoles]].

> Prinzip: **eine einzige \`Bridge\`-Schnittstelle**, mehrere Transporte. Die simulierte und die reale Schaltung werden nebeneinander verglichen.

## Transporte je Plattform (per Prototyp zu validieren)
| Transport | Android (Chrome/Capacitor) | iOS | Desktop-Web |
|---|---|---|---|
| Web Serial | je nach Chrome-Version; sonst ein Capacitor-USB-Seriell-Plugin (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ über natives Plugin | ✅ |
| WLAN / WebSocket zu einem Gateway | ✅ | ✅ | ✅ |
| Datei (CSV/Trace) | ✅ | ✅ | ✅ |

→ iOS: **BLE + WLAN** bevorzugen; ein ESP32-„Gateway“ für ~3 € anbieten, das USB/SCPI in WebSocket übersetzt.

## Geräte
| Gerät | Protokoll | Modul |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Seriell 115200, Firmata, MicroPython-REPL; Flashen: esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = einfaches Kopieren einer Datei) | \`hw-mcu\` |
| Oszilloskop (Rigol, Siglent, OWON, Hantek …) | **SCPI** über USB-TMC / LAN (über Gateway) | \`hw-scpi\` |
| Signalgenerator | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Multimeter / Strommesser | SCPI oder BLE (z. B. BLE-Multimeter) oder ein INA219/INA226-ADC an einem ESP32 | \`hw-meter\` |
| Labornetzgerät | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Logikanalysator | Sigrok/offene Protokolle über Gateway | später |
| **Smartphone als Tastkopf** | Mikrofon/Audioeingang = niederfrequentes Oszilloskop (< 20 kHz), Sensoren | \`hw-phone\` ✨ |

## „Überraschungs“-Funktionen
- **Digitaler Zwilling**: simulierte und gemessene Kurve überlagern, Abweichung markiert (lebendige Specs des Upstreams wiederverwendet).
- **Sicherer Modus**: Jeder Ausgang (Generator, GPIO) verlangt vor der Aktivierung eine Bestätigung und Grenzwerte (max. Spannung/Strom).
- **CSV-Protokoll** der Messwerte für Übungen.

## Sicherheit
Keine Hardwaresteuerung ohne ausdrückliche Handlung der Nutzenden; SCPI-Befehle sind aufgelistet und begrenzt; keine Befehle aus Projektdateien (eine \`.em\` kann ein Gerät nicht von allein ansteuern).

Siehe [[04-Architecture]].
`;export{e as default};