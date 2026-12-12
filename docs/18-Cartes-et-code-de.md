---
tags: [roadmap, microcontroleurs, ide, de]
---
# Programmierbare Platinen und IDE (am 9. Dezember 2026 festgelegter Kurs)

Übersetzung von [[18-Cartes-et-code]].

## Anfrage
Sich an Wokwi und anderen orientieren: große Auswahl an Platinen (Arduino, ESP32, Raspberry Pi und Pico, STM32, PIC …), Sprachen C/C++, Python, HTML/CSS, KI-gestützte IDE, das Gefühl echter Praxis, herunterladbare Dateien, die mit anderen Plattformen kompatibel sind.

## Zwei Ausführungsstufen
- **Werkstatt** (offline, leicht): Der Browser interpretiert das Programm und steuert die Pins in unserem Simulator. Funktioniert für alle Platinen, versteht aber nur einen Teil der Sprache und der Bibliotheken. Die Anzeige muss das sagen.
- **Real**: Kompilierung, dann Emulation des Chips, oder Senden an eine echte Platine. Braucht Engines je Familie und oft einen Online-Kompilierdienst.

## Machbarkeit je Familie (Websuche vom 9.12.2026, vor der Integration neu zu prüfen)
| Familie | Werkstatt | Real |
|---|---|---|
| Arduino AVR | ja (teilweise C++) | avr8js (MIT); Kompilierung bereitzustellen |
| Raspberry Pi Pico | ja (teilweise C++, MicroPython) | rp2040js (MIT); MicroPython WebAssembly (MIT) |
| ESP32 | ja (gleich) | esp32sim (Lizenz zu prüfen) oder Velxio (AGPLv3, teils serverseitig); Engine von Wokwi offenbar geschlossen |
| STM32 | ja (Arduino-API) | nichts Leichtes gefunden |
| PIC | zunächst Editor und Export | kein Browser-Emulator gefunden |
| Raspberry Pi (Linux) | Python nur auf den Pins | keine Systememulation |

HTML/CSS: Vorschau der Seite, die eine WLAN-Platine ausliefern würde, in einem isolierten Rahmen.

## Etappen
1. **ESP32, Arduino Uno, Pico** im Schaltplan; Reiter Code; Sketch `pinMode`, `digitalWrite`, `delay`, `Serial`; serieller Monitor; Download von `.ino` und `diagram.json` (Wokwi-Format).
2. Eingänge und PWM (`digitalRead`, `analogRead`, `analogWrite`), Potentiometer, Summer, Servo; Programmiermissionen.
3. MicroPython (Pico, ESP32).
4. IDE: Hervorhebung, Fehler in der Zeile, KI-Assistent (schreiben, erklären, verdrahten) auf Basis des vorhandenen Assistenten.
5. Echte Emulation AVR und RP2040, Senden an eine echte Platine.
6. STM32, ESP32-Webseiten, PIC.

## Etappe 1 erledigt (9. Dezember 2026)
- Platinen ESP32 DevKit, Arduino Uno, Raspberry Pi Pico im Schaltplan; Beispiel „ESP32“ (zwei abwechselnde LEDs).
- Code-Reiter anstelle der Schublade (Schaltfläche „＋ Bauteile“ zum Zurückkehren), Fehler in der Zeile, serieller Monitor, eingebaute LED.
- `core/sketch.ts` (Interpreter, ohne `eval`), `core/mcu.ts` (Pins ↔ Simulator), `core/boards.ts`, `core/wokwi.ts`. Tests: `test-sketch.ts`, `test-boards.ts`.
- Verstanden: Variablen, Arrays, Funktionen, `if`/`for`/`while`/`do`, einfaches `#define`, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Noch nicht: Bibliotheken, `analogRead`/`analogWrite`, `switch`, `struct`, Objekte, Zeiger.
- Grenzen: Platinen fehlen auf dem Steckbrett und der Leiterplatte; Kondensatoren und NE555 werden bei vorhandener Platine nicht animiert; `unsigned long` wird als vorzeichenbehaftet behandelt; Wokwi-Archiv noch nicht in Wokwi geöffnet.

## Etappe 2 erledigt (9. Dezember 2026)
- `analogRead` (Uno 10 Bit, ESP32 12 Bit, Pico 10 Bit auf GP26 bis GP28, der Zeichnung hinzugefügt), `analogWrite`, `tone`/`noTone`, Bibliothek `Servo` (`attach`, `write`, `read`, `detach`).
- PWM: Die Simulation löst jedes Intervall und bildet dann den Mittelwert, der Strom einer LED bleibt richtig.
- Bauteile: Potentiometer (Schleifer während der Simulation einstellbar), passiver Piezo-Summer (echter Ton), Servomotor. Vorhanden in Schaltplan, Steckbrett, Leiterplatte, KiCad- und Wokwi-Export (`libraries.txt` bei Servo).
- Missionen 8 bis 11: erstes Programm, Türklingel, Dimmer, Servomotor. Sie führen das Programm zur Prüfung aus. EMV: Pull-Widerstand, PWM-Flanken, 100-µF-Kondensator am Servo.
- Test: `test-inputs.ts`.
- Grenzen: nur eine Summerton-Note gleichzeitig hörbar; Servostrom in Bewegung nicht simuliert; noch kein `analogReadResolution` und keine Interrupts; Wokwi-Projekt weiterhin nicht in Wokwi geöffnet; Footprints von Potentiometer und Summer vor der Fertigung mit den gekauften Bauteilen vergleichen.

## Etappe 3 erledigt (9. Dezember 2026)
- MicroPython auf ESP32 und Pico: Auswahl „C++ (Arduino) / MicroPython“ im Reiter Code; jede Sprache behält ihr Programm.
- `core/python.ts`: eigener Interpreter, ohne `eval`, offline. Die echte MicroPython-Engine (WebAssembly) bleibt für Etappe 5.
- Verstanden: Variablen, Listen, Tupel, f-Strings, `if`/`while`/`for`, Funktionen, `global`; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM: LED (mittlerer Strom), Summer (Frequenz), Servomotor (50 Hz, `duty_u16` oder `duty_ns`).
- Download von `main.py` und Wokwi-Projekt (`main.py` + `diagram.json`).
- Noch nicht: Klassen, Dictionaries, Comprehensions, Slices, vollständiges `try` (nur `KeyboardInterrupt`), Interrupts, I2C/SPI/UART, `network`.
- Grenzen: dieselben Pins wie gezeichnet (kein GP10 bis GP15 beim Pico); das MicroPython-Attribut `env` in `diagram.json` wird von der Wokwi-Dokumentation nicht bestätigt, und das Projekt wurde nicht in Wokwi geöffnet.
- Test: `test-python.ts`.

## Etappe 4 erledigt (9. Dezember 2026)
- Hervorhebung für C++ und MicroPython (`core/highlight.ts`, ohne Abhängigkeit); die fehlerhafte Zeile wird markiert, und ein Klick auf die Meldung führt dorthin.
- „Code-Assistent“ im Reiter Code: Schreiben, Erklären (ohne Werkzeuge, ändert nichts), Verdrahten. Einstellungen mit dem Reiter KI-Assistent geteilt; ↶ macht rückgängig.
- Assistent: neues Werkzeug `write_code` (Programm wird vor dem Speichern kompiliert), Pins und Typen geprüft, Verbindungen nach Pinnamen gesendet, EMV-Regeln in den Anweisungen.
- Grenzen: nicht mit einem echten API-Schlüssel erprobt (simulierte Antworten); offline keine Erklärung; Laufzeitfehler bei mehreren Platinen nicht lokalisiert; Meldungen des Assistenten auf Französisch.
- Test: `test-ide.ts`.

## Etappe 5 erledigt (9. Dezember 2026)
- Echter Uno: Import einer kompilierten `.hex` (Arduino IDE), ausgeführt von avr8js. Echter Pico: Import einer `.uf2` oder echtes MicroPython 1.29.0, durch rp2040js.
- Kompilierung: Auswahl „importierte Datei“; kein Online-Dienst.
- USB-Senden (Web Serial, Chrome/Edge am Desktop): `.hex` an den Uno (STK500, Signatur geprüft, Rücklesen), `main.py` an Pico und ESP32 unter MicroPython.
- Dateien: `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Tests: `test-emu.ts`, `test-flash.ts` (gefälschter Bootloader für den Uno, emuliertes MicroPython für main.py).
- Grenzen: **Senden von main.py auf einen echten ESP32 gelang mit dem vom PC gestarteten Code der Anwendung (nach Einbau von Wiederholungsversuchen: Das Öffnen des Ports startet die Platine neu); aus dem Browser nie gelungen, Ursache unbekannt; Senden an den Uno nie an Hardware versucht**; C++-`.uf2` nicht erprobt (kein Pico-Core installiert); der emulierte Pico behält keine Dateien; I2C/SPI nicht mit der Schaltung verbunden; die Missionen prüfen den Text weiterhin mit dem Interpreter; ESP32 in C++: weder Emulation noch Senden.

## Etappe 6 erledigt (9. Dezember 2026)
- STM32 Blue Pill: Arduino-C++ (STM32duino) im Interpreter, Pins `PA0` … `PC13`, LED PC13 leuchtet bei LOW, Wokwi-Export (`board-stm32-bluepill`).
- ESP32-Webseite: HTML/CSS-Editor im Reiter Code, Vorschau in einem isolierten Rahmen (weder Skript noch externe Anfrage), Download eines Serverprogramms (`page-web.ino` oder `main.py`), das ein WLAN-Netz erzeugt.
- PIC16F877A: C-Editor (XC8) und Download von `main.c`; Programm weder geprüft noch simuliert, und die Anzeige sagt es.
- Test: `test-step6.ts`. Die erzeugte `page-web.ino` lässt sich kompilieren (ESP32-Core 3.3.10).
- Grenzen: STM32- und PIC-Programme nie kompiliert (weder STM32-Core noch XC8 installiert); Wokwi-STM32-Projekt nie geöffnet, Pinnamen aus öffentlichen Projekten abgeleitet; Webseite nie auf einer Platine erprobt; die Schaltflächen der Seite steuern die Pins nicht; STM32 und PIC fehlen auf Steckbrett und Leiterplatte; kein USB-Senden an STM32 oder PIC.
- EMV: Entkopplung, Quarz so nah wie möglich, Widerstand an MCLR, freie WLAN-Antenne, auf dem Bildschirm erklärt.

## Etappe 7 läuft: echte Versuche (10. Dezember 2026)
- ESP32 (CH340, COM4): Wetterstation gesichert und geprüft (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 für den Versuch installiert; Senden von `main.py` vom PC gelang.
- Korrigiert: Ohne gewählten Port zeigte die Anwendung nichts an; sie sagt jetzt, dass nichts gesendet wurde (FR, EN, DE).
- Webseite (`main.py` von `pythonServer`) vom PC gesendet: Die Platine startet den Server und zeigt `http://192.168.4.1` an. Versuch mit dem Handy ohne Ergebnis: Die Platine meldet den Access Point als aktiv (Kanal 1), aber kein verbundenes Gerät. Sichtbarkeit des Netzes nicht bestätigt (der PC kann Netze ohne Ortungsdienste nicht auflisten). Platinenseite: Access Point nicht versteckt, 19,5 dBm, und das Funkmodul empfängt gut (32 Netze, bestes -52 dBm).
- Weiterhin nicht erledigt: Senden aus Chrome (keines erreichte die Platine), STM32 und Wokwi.
- Um die Station wiederherzustellen: `esptool.exe --port COM4 --baud 115200 write-flash 0 <Sicherung>`.
- Ende der Sitzung: Station wiederhergestellt und geprüft (Temperatur, Feuchte, WLAN -63 dBm; MQTT-Broker 192.168.0.99 nicht erreichbar, wie zuvor). Die Verbindung zum Router zeigt, dass das Funkmodul sendet.
- Zweite Sitzung (10.12. abends): gleiche Ergebnisse. Kein Gerät am Access Point verbunden, kein Senden aus Chrome kam an. Station wiederhergestellt (`station-meteo_2026-12-10_2130.bin`).
- Aufgetretene Falle: Das Beenden einer Lauschaufgabe schließt ihre Prozesse nicht; sie hielten COM4 belegt. Vor einem Senden beenden.
- Die Seite `192.168.4.1` war im Chrome des PCs geöffnet worden, der nicht mit dem WLAN der Platine verbunden war.
- **Senden aus Chrome gelungen** (10.12., 22:14 Uhr): `main.py` vom ESP32 unter MicroPython empfangen und ausgeführt, über den seriellen Port zurückgelesen. Ursache der früheren Fehlschläge nicht geklärt.
- **Wieder aufzunehmen (nicht validiert):** Webseite auf dem Handy, STM32 und Wokwi.

## Etappe 7: ESP32-Webseite, Versuch vom 11. Dezember 2026
- Arduino-Image `page-web` (am 9.12. kompiliert) per esptool geflasht: Access Point gestartet (`192.168.4.1` auf dem seriellen Port angezeigt), aber das Netz blieb auf dem Handy unsichtbar.
- Geflashte Variante: offenes Netz, Kanal 6, `WiFi.mode(WIFI_AP)`, Leistung 11 dBm, Client-Zähler auf dem seriellen Port. Das Netz erscheint dann auf dem Handy, aber `clients:0`: Das Handy verbindet sich nicht.
- **Seite vom PC aus validiert**: mit „ESP32-Atelier“ verbunden (temporäres WLAN-Profil, danach gelöscht), `http://192.168.4.1` liefert die Seite „Bonjour !“. Platine und Programm funktionieren.
- Das verbleibende Problem liegt auf der Handyseite (Ursache nicht geklärt). Ansätze: das gespeicherte Netz vergessen, das intelligente WLAN ausschalten, ein anderes Gerät versuchen. Offene Variante für den endgültigen Gebrauch nicht beibehalten: wieder ein Passwort setzen.
- Falle: `192.168.4.1` ist nur von einem mit dem WLAN der Platine verbundenen Gerät erreichbar.
- Falle: Eine über seriell verbundene Chrome-Anwendung hält COM4 gesperrt (esptool: „Zugriff verweigert“); „Trennen“ genügt nicht immer, der USB-Stecker musste neu eingesteckt werden.
- Ende des Versuchs: Wetterstation wiederhergestellt (`station-meteo_2026-12-10_2158.bin`, Hash geprüft).
- **Nach der Wiederherstellung zurückgelesene Messwerte (12.12.)**: normaler Start (v2.0.0, Gerät `drabo-s01`, DHT22 an GPIO4, Messung alle 10 s), 21,5 dann 21,6 °C, 38,2 dann 38,1 % Feuchte, WLAN −65 dBm (Vodafone-E60B). MQTT-Broker `192.168.0.99` weiterhin nicht erreichbar (Code −2, 0 Veröffentlichungen), wie vor den Versuchen. Nur zwei Messungen in 25 s. Akzente erscheinen im Terminal verstümmelt (Kodierung), nicht im Programm.
- **STM32 kompiliert (11.12.)**: Core `STMicroelectronics:stm32` 3.1.0 installiert (Index `package_stmicroelectronics_index.json`, ~1 h Download). Ziel `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Beide Programme kompilieren fehlerfrei: Blinken an PC13 (12.636 B, 19 % des Flashs, 6 % RAM) und PA0/PA1/PB12 mit `analogWrite` und `analogRead` (19.252 B, 29 %, 6 %). Nie an eine echte Platine gesendet.
- **Wokwi-Export für STM32 validiert (12.12.)**: Die von der Anwendung erzeugte `diagram.json` und der Sketch (STM32 + Widerstand + LED an PA1, PA0 mit 3V3 verbunden) wurden im Editor von wokwi.com geladen (lokale Kopie, nichts gespeichert) und simuliert. Der Sketch kompiliert bei Wokwi, die LED leuchtet, und der serielle Monitor zeigt `1023`, wie in unserem Emulator. Pinnamen durch das offizielle Beispiel „STM32 Blue Pill analogRead()“ bestätigt (`A0`, `A9`/`A10` für seriell, `GND.x`, `3V3.x`). `C13` und `B12` ebenfalls getestet (12.12.): Eine an C13 (Kathode) angeschlossene LED leuchtet bei `digitalWrite(PC13, LOW)`, eine LED an B12 leuchtet bei `analogWrite(PB12, 200)`; beide Pinnamen werden akzeptiert. Das PWM-Tastverhältnis wurde nicht gemessen (LED nur leuchtend).
- **Pico-C++ kompiliert (12.12.)**: Core `rp2040:rp2040` 6.5.0 installiert (Index earlephilhower/arduino-pico), Ziel `rp2040:rp2040:rpipico`. Ein Blinken mit `LED_BUILTIN` + `Serial` kompiliert (54.440 B, 2 % des Flashs) und erzeugt eine `.uf2`, die im Emulator der Anwendung läuft: LED 25 wechselt, seriell „an / aus“. Nie an einen echten Pico gesendet. Die erste serielle Meldung kann vor der emulierten USB-Verbindung fehlen. Der RP2040 gibt die Warnung „Write to invalid SIO address: 50“ aus (von rp2040js nicht emuliertes Register), ohne sichtbare Wirkung.
- **Webseite am PC mit Passwort validiert (12.12.)**: WPA2-Variante (`atelier1234`), Kanal 6, 11 dBm (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). Der PC verbindet sich (Profil WPA2PSK/AES) und erhält die Seite; der Client-Zähler der Platine geht auf 1 und beim Trennen wieder auf 0, ist also zuverlässig.
- Handy: weiterhin nicht validiert. Es meldet sich als verbunden und zeigt die Seite an, aber die Platine zählt 0 Clients; Hypothesen: Browser-Cache oder Verbindung zu einem anderen Netz gleichen Namens. Zu prüfen: IP-Adresse des Handys (`192.168.4.x` erwartet) und `http://192.168.4.1/test`. Passwort durch die WPA2-Variante wieder gesetzt (Punkt erledigt).
- Ende des Versuchs (12.12.): Wetterstation aus `station-meteo_2026-12-10_2158.bin` wiederhergestellt (Hash geprüft); Messung nach dem Neustart: 21,4 °C, WLAN −62 dBm.
- **Uno kompiliert (12.12.)**: Core `arduino:avr` 1.8.8, Ziel `arduino:avr:uno`. Das Beispiel-Blinken der Anwendung (`LED_BUILTIN` + `Serial`) kompiliert (1.994 B, 6 % des Flashs, 204 B RAM), und seine `.hex` läuft im Emulator: LED 13 wechselt, seriell „an / aus“. Der Sketch `scripts/fixtures/avr-test` kompiliert ebenfalls (2.680 B, 8 %). Senden an einen echten Uno weiterhin nie versucht.
- Noch zu tun: Webseite auf dem Handy. Das Senden an eine echte Blue Pill wird mangels Platine aufgegeben (der Nutzer besitzt keine): STM32 bleibt nur durch Kompilierung und durch Wokwi validiert.

## Regeln
- Erstes Laden ≤ 300 KB: Editor und Engines werden bei Bedarf geladen.
- Ein importiertes Programm darf nie JavaScript ausführen können: eigener Interpreter, kein `eval`.
- Eigene Platinenzeichnungen; jeder wiederverwendete Code wird auf der Seite „Lizenzen“ genannt.
- EMV: Entkopplung, Pull-Widerstände und Schutzbeschaltungen werden in den Missionen erklärt, wie im [[Guide-CEM-PCB]].

## Quellen
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Verwandt: [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
