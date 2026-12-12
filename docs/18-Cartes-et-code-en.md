---
tags: [roadmap, microcontroleurs, ide, en]
---
# Programmable boards and IDE (course set on 9 December 2026)

Translation of [[18-Cartes-et-code]].

## Request
Take inspiration from Wokwi and others: a wide range of boards (Arduino, ESP32, Raspberry Pi and Pico, STM32, PIC…), C/C++, Python, HTML/CSS languages, an AI-assisted IDE, a feel of real hands-on practice, downloadable files compatible with other platforms.

## Two execution levels
- **Workshop** (offline, light): the browser interprets the program and drives the pins in our simulator. Works for all boards, but understands only part of the language and libraries. The screen must say so.
- **Real**: compilation then emulation of the chip, or sending to a real board. Needs one engine per family and often an online compilation service.

## Feasibility by family (web research of 9/12/2026, to be rechecked before integrating)
| Family | Workshop | Real |
|---|---|---|
| Arduino AVR | yes (partial C++) | avr8js (MIT); compilation to be provided |
| Raspberry Pi Pico | yes (partial C++, MicroPython) | rp2040js (MIT); MicroPython WebAssembly (MIT) |
| ESP32 | yes (same) | esp32sim (licence to check) or Velxio (AGPLv3, partly server-side); Wokwi's engine apparently closed |
| STM32 | yes (Arduino API) | nothing light identified |
| PIC | editor and export first | no browser emulator found |
| Raspberry Pi (Linux) | Python on the pins only | no system emulation |

HTML/CSS: preview, in an isolated frame, of the page a Wi-Fi board would serve.

## Steps
1. **ESP32, Arduino Uno, Pico** on the schematic; Code tab; sketch `pinMode`, `digitalWrite`, `delay`, `Serial`; serial monitor; download of `.ino` and `diagram.json` (Wokwi format).
2. Inputs and PWM (`digitalRead`, `analogRead`, `analogWrite`), potentiometer, buzzer, servo; programming missions.
3. MicroPython (Pico, ESP32).
4. IDE: highlighting, line errors, AI assistant (write, explain, wire) based on the existing assistant.
5. Real AVR and RP2040 emulation, sending to a real board.
6. STM32, ESP32 web pages, PIC.

## Step 1 done (9 December 2026)
- ESP32 DevKit, Arduino Uno, Raspberry Pi Pico boards on the schematic; "ESP32" example (two LEDs alternating).
- Code tab in place of the drawer ("＋ parts" button to go back), errors on the line, serial monitor, built-in LED.
- `core/sketch.ts` (interpreter, no `eval`), `core/mcu.ts` (pins ↔ simulator), `core/boards.ts`, `core/wokwi.ts`. Tests: `test-sketch.ts`, `test-boards.ts`.
- Understood: variables, arrays, functions, `if`/`for`/`while`/`do`, simple `#define`, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Not yet: libraries, `analogRead`/`analogWrite`, `switch`, `struct`, objects, pointers.
- Limits: boards absent from the breadboard and the printed circuit; capacitors and NE555 not animated when a board is present; `unsigned long` treated as signed; Wokwi archive not yet opened in Wokwi.

## Step 2 done (9 December 2026)
- `analogRead` (Uno 10 bits, ESP32 12 bits, Pico 10 bits on GP26 to GP28, added to the drawing), `analogWrite`, `tone`/`noTone`, `Servo` library (`attach`, `write`, `read`, `detach`).
- PWM: the simulation solves each interval then averages, an LED's current stays correct.
- Parts: potentiometer (wiper adjustable during simulation), passive piezo buzzer (real sound), servomotor. Present on schematic, breadboard, printed circuit, KiCad and Wokwi exports (`libraries.txt` if Servo).
- Missions 8 to 11: first program, doorbell, dimmer, servomotor. They run the program to check it. EMC: pull resistor, PWM edges, 100 µF capacitor at the servo.
- Test: `test-inputs.ts`.
- Limits: only one buzzer note audible at a time; servo current while moving not simulated; no `analogReadResolution` or interrupts yet; Wokwi project still not opened in Wokwi; potentiometer and buzzer footprints to compare with the purchased parts before manufacturing.

## Step 3 done (9 December 2026)
- MicroPython on ESP32 and Pico: "C++ (Arduino) / MicroPython" choice in the Code tab; each language keeps its program.
- `core/python.ts`: dedicated interpreter, no `eval`, offline. The real MicroPython engine (WebAssembly) remains for step 5.
- Understood: variables, lists, tuples, f-strings, `if`/`while`/`for`, functions, `global`; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM: LED (average current), buzzer (frequency), servomotor (50 Hz, `duty_u16` or `duty_ns`).
- Download of `main.py` and Wokwi project (`main.py` + `diagram.json`).
- Not yet: classes, dictionaries, comprehensions, slices, full `try` (only `KeyboardInterrupt`), interrupts, I2C/SPI/UART, `network`.
- Limits: same pins as those drawn (no GP10 to GP15 on the Pico); the MicroPython `env` attribute of `diagram.json` is not confirmed by Wokwi's docs and the project has not been opened in Wokwi.
- Test: `test-python.ts`.

## Step 4 done (9 December 2026)
- C++ and MicroPython highlighting (`core/highlight.ts`, no dependency); the line in error is highlighted, and a click on the message leads to it.
- "Code assistant" in the Code tab: Write, Explain (no tools, changes nothing), Wire. Settings shared with the AI Assistant tab; ↶ undoes.
- Assistant: new `write_code` tool (program compiled before being saved), pins and types checked, connections sent by pin name, EMC rules in the instructions.
- Limits: not tried with a real API key (simulated answers); offline, no explanation; runtime error not located if there are several boards; assistant messages in French.
- Test: `test-ide.ts`.

## Step 5 done (9 December 2026)
- Real Uno: import of a compiled `.hex` (Arduino IDE), run by avr8js. Real Pico: import of a `.uf2`, or real MicroPython 1.29.0, by rp2040js.
- Compilation: "imported file" choice; no online service.
- USB sending (Web Serial, desktop Chrome/Edge): `.hex` to the Uno (STK500, signature checked, read-back), `main.py` to Pico and ESP32 under MicroPython.
- Files: `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Tests: `test-emu.ts`, `test-flash.ts` (fake bootloader for the Uno, emulated MicroPython for main.py).
- Limits: **main.py sending succeeded on a real ESP32 with the application's code launched from the PC (after adding retries: opening the port restarts the board); never succeeded from the browser, cause unknown; sending to the Uno never tried on hardware**; C++ `.uf2` not tried (no Pico core installed); the emulated Pico keeps no files; I2C/SPI not connected to the circuit; missions still check the text with the interpreter; ESP32 in C++: neither emulation nor sending.

## Step 6 done (9 December 2026)
- STM32 Blue Pill: Arduino C++ (STM32duino) in the interpreter, pins `PA0`…`PC13`, LED PC13 lit at LOW, Wokwi export (`board-stm32-bluepill`).
- ESP32 web page: HTML/CSS editor in the Code tab, preview in an isolated frame (no script or external request), download of a server program (`page-web.ino` or `main.py`) that creates a Wi-Fi network.
- PIC16F877A: C editor (XC8) and download of `main.c`; program neither checked nor simulated, and the screen says so.
- Test: `test-step6.ts`. The generated `page-web.ino` compiles (ESP32 core 3.3.10).
- Limits: STM32 and PIC programs never compiled (neither STM32 core nor XC8 installed); STM32 Wokwi project never opened, pin names deduced from public projects; web page never tried on a board; the page's buttons do not drive the pins; STM32 and PIC absent from the breadboard and printed circuit; no USB sending to STM32 or PIC.
- EMC: decoupling, crystal as close as possible, resistor on MCLR, Wi-Fi antenna kept clear, explained on screen.

## Step 7 in progress: real trials (10 December 2026)
- ESP32 (CH340, COM4): weather station backed up and verified (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 installed for the trial; `main.py` sending from the PC succeeded.
- Fixed: with no port chosen, the application displayed nothing; it now says nothing was sent (FR, EN, DE).
- Web page (`main.py` of `pythonServer`) sent from the PC: the board starts the server and displays `http://192.168.4.1`. Phone trial with no result: the board reports the access point active (channel 1) but no connected device. Network visibility not confirmed (the PC cannot list networks without location services). Board side: access point not hidden, 19.5 dBm, and the radio receives well (32 networks, best -52 dBm).
- Still not done: sending from Chrome (none reached the board), STM32 and Wokwi.
- To put the station back: `esptool.exe --port COM4 --baud 115200 write-flash 0 <backup>`.
- End of session: station restored and verified (temperature, humidity, Wi-Fi -63 dBm; MQTT broker 192.168.0.99 unreachable, as before). The connection to the router shows the radio transmits.
- Second session (10/12 evening): same results. No device connected to the access point, no sending from Chrome arrived. Station restored (`station-meteo_2026-12-10_2130.bin`).
- Pitfall encountered: stopping a listening task does not close its processes; they kept COM4 busy. Stop them before sending.
- The `192.168.4.1` page had been opened in the PC's Chrome, which was not connected to the board's Wi-Fi.
- **Sending from Chrome succeeded** (10/12, 10:14 pm): `main.py` received and run by the ESP32 under MicroPython, read back through the serial port. Cause of the earlier failures not established.
- **To resume (not validated):** web page on phone, STM32 and Wokwi.

## Step 7: ESP32 web page, trial of 11 December 2026
- Arduino `page-web` image (compiled on 9/12) flashed by esptool: access point started (`192.168.4.1` displayed on the serial port), but the network stayed invisible on the phone.
- Variant flashed: open network, channel 6, `WiFi.mode(WIFI_AP)`, power 11 dBm, client counter on the serial port. The network then appears on the phone, but `clients:0`: the phone does not associate.
- **Page validated from the PC**: connected to "ESP32-Atelier" (temporary Wi-Fi profile, deleted afterwards), `http://192.168.4.1` returns the "Bonjour !" page. The board and the program work.
- The remaining problem is on the phone side (cause not established). Leads: forget the saved network, turn off smart Wi-Fi, try another device. Open variant not kept for final use: put a password back.
- Pitfall: `192.168.4.1` is reachable only from a device connected to the board's Wi-Fi.
- Pitfall: a Chrome application connected over serial keeps COM4 locked (esptool: "Zugriff verweigert"); "Disconnect" is not always enough, the USB had to be unplugged and replugged.
- End of trial: weather station restored (`station-meteo_2026-12-10_2158.bin`, hash verified).
- **Measurements read back after restoration (12/12)**: normal startup (v2.0.0, device `drabo-s01`, DHT22 on GPIO4, reading every 10 s), 21.5 then 21.6 °C, 38.2 then 38.1 % humidity, Wi-Fi −65 dBm (Vodafone-E60B). MQTT broker `192.168.0.99` still unreachable (code −2, 0 publications), as before the trials. Only two readings over 25 s. Accents display garbled in the terminal (encoding), not in the program.
- **STM32 compiled (11/12)**: `STMicroelectronics:stm32` core 3.1.0 installed (index `package_stmicroelectronics_index.json`, ~1 h download). Target `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Both programs compile without error: PC13 blink (12,636 B, 19 % of flash, 6 % of RAM) and PA0/PA1/PB12 with `analogWrite` and `analogRead` (19,252 B, 29 %, 6 %). Never sent to a real board.
- **STM32 Wokwi export validated (12/12)**: the `diagram.json` and sketch generated by the application (STM32 + resistor + LED on PA1, PA0 tied to 3V3) were loaded in the wokwi.com editor (local copy, nothing saved) and simulated. The sketch compiles at Wokwi, the LED lights up and the serial monitor displays `1023`, as in our emulator. Pin names confirmed by the official "STM32 Blue Pill analogRead()" example (`A0`, `A9`/`A10` for serial, `GND.x`, `3V3.x`). `C13` and `B12` also tested (12/12): an LED connected to C13 (cathode) lights with `digitalWrite(PC13, LOW)`, an LED on B12 lights with `analogWrite(PB12, 200)`; both pin names are accepted. The PWM duty cycle was not measured (LED lit only).
- **Pico C++ compiled (12/12)**: `rp2040:rp2040` core 6.5.0 installed (earlephilhower/arduino-pico index), target `rp2040:rp2040:rpipico`. A `LED_BUILTIN` + `Serial` blink compiles (54,440 B, 2 % of flash) and produces a `.uf2` that runs in the application's emulator: LED 25 alternating, serial "on / off". Never sent to a real Pico. The first serial message may be missed before the emulated USB connection. The RP2040 emits a "Write to invalid SIO address: 50" warning (register not emulated by rp2040js), with no visible effect.
- **Web page validated on PC with a password (12/12)**: WPA2 variant (`atelier1234`), channel 6, 11 dBm (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). The PC connects to it (WPA2PSK/AES profile) and receives the page; the board's client counter goes to 1 then back to 0 on disconnection, so it is reliable.
- Phone: still not validated. It says it is connected and displays the page, but the board counts 0 clients; hypotheses: browser cache or connection to another network of the same name. To check: the phone's IP address (`192.168.4.x` expected) and `http://192.168.4.1/test`. Password put back by the WPA2 variant (point settled).
- End of trial (12/12): weather station restored from `station-meteo_2026-12-10_2158.bin` (hash verified); reading after restart: 21.4 °C, Wi-Fi −62 dBm.
- **Uno compiled (12/12)**: `arduino:avr` core 1.8.8, target `arduino:avr:uno`. The application's example blink (`LED_BUILTIN` + `Serial`) compiles (1,994 B, 6 % of flash, 204 B of RAM) and its `.hex` runs in the emulator: LED 13 alternating, serial "on / off". The `scripts/fixtures/avr-test` sketch also compiles (2,680 B, 8 %). Sending to a real Uno still never tried.
- Still to do: web page on phone. Sending to a real Blue Pill is abandoned for lack of a board (the user does not own one): STM32 remains validated by compilation and by Wokwi only.

## Rules
- First load ≤ 300 KB: editor and engines loaded on demand.
- An imported program must never be able to run JavaScript: dedicated interpreter, no `eval`.
- Original board drawings; any reused code is credited on the Licences page.
- EMC: decoupling, pull resistors and protections explained in the missions, as in [[Guide-CEM-PCB]].

## Sources
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Related: [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
