---
tags: [roadmap, microcontroleurs, ide, es]
---
# Placas programables e IDE (rumbo fijado el 9 de diciembre de 2026)

Traducción de [[18-Cartes-et-code]].

## Petición
Inspirarse en Wokwi y otros: amplia gama de placas (Arduino, ESP32, Raspberry Pi y Pico, STM32, PIC…), lenguajes C/C++, Python, HTML/CSS, IDE asistido por IA, sensación de práctica real, archivos descargables compatibles con otras plataformas.

## Dos niveles de ejecución
- **Taller** (sin conexión, ligero): el navegador interpreta el programa y controla los pines en nuestro simulador. Funciona con todas las placas, pero solo entiende una parte del lenguaje y de las bibliotecas. La pantalla debe decirlo.
- **Real**: compilación y luego emulación del chip, o envío a una placa real. Exige motores por familia y a menudo un servicio de compilación en línea.

## Viabilidad por familia (búsqueda web del 9/12/2026, por revalidar antes de integrar)
| Familia | Taller | Real |
|---|---|---|
| Arduino AVR | sí (C++ parcial) | avr8js (MIT); compilación por proporcionar |
| Raspberry Pi Pico | sí (C++ parcial, MicroPython) | rp2040js (MIT); MicroPython WebAssembly (MIT) |
| ESP32 | sí (ídem) | esp32sim (licencia por verificar) o Velxio (AGPLv3, en parte del lado del servidor); el motor de Wokwi aparentemente cerrado |
| STM32 | sí (API Arduino) | no se ha identificado nada ligero |
| PIC | editor y exportación primero | ningún emulador de navegador encontrado |
| Raspberry Pi (Linux) | Python solo sobre los pines | sin emulación del sistema |

HTML/CSS: vista previa, en un marco aislado, de la página que serviría una placa Wi-Fi.

## Etapas
1. **ESP32, Arduino Uno, Pico** en el esquema; pestaña Código; sketch `pinMode`, `digitalWrite`, `delay`, `Serial`; monitor serie; descarga de `.ino` y `diagram.json` (formato Wokwi).
2. Entradas y PWM (`digitalRead`, `analogRead`, `analogWrite`), potenciómetro, zumbador, servo; misiones de programación.
3. MicroPython (Pico, ESP32).
4. IDE: coloración, errores en la línea, asistente de IA (escribir, explicar, cablear) a partir del asistente existente.
5. Emulación real AVR y RP2040, envío a placa real.
6. STM32, páginas web ESP32, PIC.

## Etapa 1 hecha (9 de diciembre de 2026)
- Placas ESP32 DevKit, Arduino Uno, Raspberry Pi Pico en el esquema; ejemplo «ESP32» (dos LED que alternan).
- Pestaña de código en lugar del cajón (botón «＋ piezas» para volver), errores en la línea, monitor serie, LED integrado.
- `core/sketch.ts` (intérprete, sin `eval`), `core/mcu.ts` (pines ↔ simulador), `core/boards.ts`, `core/wokwi.ts`. Tests: `test-sketch.ts`, `test-boards.ts`.
- Entendido: variables, matrices, funciones, `if`/`for`/`while`/`do`, `#define` sencillo, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Todavía no: bibliotecas, `analogRead`/`analogWrite`, `switch`, `struct`, objetos, punteros.
- Límites: placas ausentes de la placa de pruebas y del circuito impreso; condensadores y NE555 sin animar cuando hay una placa; `unsigned long` tratado como con signo; archivo Wokwi aún no abierto en Wokwi.

## Etapa 2 hecha (9 de diciembre de 2026)
- `analogRead` (Uno de 10 bits, ESP32 de 12 bits, Pico de 10 bits en GP26 a GP28, añadidos al dibujo), `analogWrite`, `tone`/`noTone`, biblioteca `Servo` (`attach`, `write`, `read`, `detach`).
- PWM: la simulación resuelve cada intervalo y luego hace la media, la corriente de un LED sigue siendo correcta.
- Piezas: potenciómetro (cursor ajustable durante la simulación), zumbador piezoeléctrico pasivo (sonido real), servomotor. Presentes en esquema, placa de pruebas, circuito impreso, exportaciones a KiCad y Wokwi (`libraries.txt` si hay Servo).
- Misiones 8 a 11: primer programa, timbre, regulador, servomotor. Ejecutan el programa para verificarlo. CEM: resistencia pull-up/pull-down, flancos PWM, condensador de 100 µF en el servo.
- Test: `test-inputs.ts`.
- Límites: solo se oye una nota de zumbador a la vez; corriente del servo en movimiento no simulada; todavía sin `analogReadResolution` ni interrupciones; proyecto Wokwi todavía sin abrir en Wokwi; huellas del potenciómetro y del zumbador por comparar con las piezas compradas antes de fabricar.

## Etapa 3 hecha (9 de diciembre de 2026)
- MicroPython en ESP32 y Pico: opción «C++ (Arduino) / MicroPython» en la pestaña Código; cada lenguaje conserva su programa.
- `core/python.ts`: intérprete dedicado, sin `eval`, sin conexión. El verdadero motor MicroPython (WebAssembly) se deja para la etapa 5.
- Entendido: variables, listas, tuplas, f-cadenas, `if`/`while`/`for`, funciones, `global`; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM: LED (corriente media), zumbador (frecuencia), servomotor (50 Hz, `duty_u16` o `duty_ns`).
- Descarga de `main.py` y proyecto Wokwi (`main.py` + `diagram.json`).
- Todavía no: clases, diccionarios, comprensiones, segmentos, `try` completo (solo `KeyboardInterrupt`), interrupciones, I2C/SPI/UART, `network`.
- Límites: los mismos pines que los dibujados (sin GP10 a GP15 en la Pico); el atributo `env` de MicroPython del `diagram.json` no está confirmado por la documentación de Wokwi y el proyecto no se ha abierto en Wokwi.
- Test: `test-python.ts`.

## Etapa 4 hecha (9 de diciembre de 2026)
- Coloración de C++ y MicroPython (`core/highlight.ts`, sin dependencias); la línea con error se resalta y un clic en el mensaje lleva a ella.
- «Asistente de código» en la pestaña Código: Escribir, Explicar (sin herramientas, no modifica nada), Cablear. Ajustes compartidos con la pestaña Asistente de IA; ↶ deshace.
- Asistente: nueva herramienta `write_code` (programa compilado antes de guardarse), pines y tipos verificados, conexiones enviadas por nombre de pin, reglas de CEM en las instrucciones.
- Límites: no probado con una clave de API real (respuestas simuladas); sin conexión, sin explicación; error de ejecución sin ubicar si hay varias placas; mensajes del asistente en francés.
- Test: `test-ide.ts`.

## Etapa 5 hecha (9 de diciembre de 2026)
- Uno real: importación de un `.hex` compilado (IDE de Arduino), ejecutado por avr8js. Pico real: importación de un `.uf2`, o verdadero MicroPython 1.29.0, mediante rp2040js.
- Compilación: opción «archivo importado»; ningún servicio en línea.
- Envío USB (Web Serial, Chrome/Edge de escritorio): `.hex` al Uno (STK500, firma verificada, relectura), `main.py` a Pico y ESP32 con MicroPython.
- Archivos: `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Tests: `test-emu.ts`, `test-flash.ts` (bootloader falso para el Uno, MicroPython emulado para main.py).
- Límites: **envío de main.py logrado en un ESP32 real con el código de la aplicación lanzado desde el PC (tras añadir reintentos: abrir el puerto reinicia la placa); nunca logrado desde el navegador, causa desconocida; envío al Uno nunca probado en hardware**; `.uf2` de C++ no probado (sin núcleo Pico instalado); la Pico emulada no conserva archivos; I2C/SPI no unidos al circuito; las misiones siguen verificando el texto con el intérprete; ESP32 en C++: ni emulación ni envío.

## Etapa 6 hecha (9 de diciembre de 2026)
- STM32 Blue Pill: C++ Arduino (STM32duino) en el intérprete, pines `PA0`…`PC13`, LED PC13 encendido en LOW, exportación Wokwi (`board-stm32-bluepill`).
- Página web ESP32: editor HTML/CSS en la pestaña Código, vista previa en un marco aislado (sin scripts ni peticiones externas), descarga de un programa servidor (`page-web.ino` o `main.py`) que crea una red Wi-Fi.
- PIC16F877A: editor de C (XC8) y descarga de `main.c`; programa ni verificado ni simulado, y la pantalla lo dice.
- Test: `test-step6.ts`. El `page-web.ino` generado compila (núcleo ESP32 3.3.10).
- Límites: programas STM32 y PIC nunca compilados (ni núcleo STM32 ni XC8 instalados); proyecto Wokwi STM32 nunca abierto, nombres de pines deducidos de proyectos públicos; página web nunca probada en una placa; los botones de la página no controlan los pines; STM32 y PIC ausentes de la placa de pruebas y del circuito impreso; sin envío USB a STM32 ni PIC.
- CEM: desacoplo, cristal lo más cerca posible, resistencia en MCLR, antena Wi-Fi despejada, explicados en pantalla.

## Etapa 7 en curso: pruebas reales (10 de diciembre de 2026)
- ESP32 (CH340, COM4): estación meteorológica guardada y verificada (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 instalado para la prueba; envío de `main.py` desde el PC logrado.
- Corregido: sin puerto elegido, la aplicación no mostraba nada; ahora dice que no se envió nada (FR, EN, DE).
- Página web (`main.py` de `pythonServer`) enviada desde el PC: la placa arranca el servidor y muestra `http://192.168.4.1`. Prueba con el teléfono sin resultado: la placa señala el punto de acceso activo (canal 1) pero ningún dispositivo conectado. Visibilidad de la red no confirmada (el PC no puede listar las redes sin los servicios de ubicación). Del lado de la placa: punto de acceso no oculto, 19,5 dBm, y la radio recibe bien (32 redes, la mejor −52 dBm).
- Todavía no hecho: envío desde Chrome (ninguno llegó a la placa), STM32 y Wokwi.
- Para restaurar la estación: `esptool.exe --port COM4 --baud 115200 write-flash 0 <copia de seguridad>`.
- Fin de sesión: estación restaurada y verificada (temperatura, humedad, Wi-Fi −63 dBm; broker MQTT 192.168.0.99 inaccesible, como antes). La conexión al router muestra que la radio emite.
- Segunda sesión (10/12 por la noche): mismos resultados. Ningún dispositivo conectado al punto de acceso, ningún envío desde Chrome llegó. Estación restaurada (`station-meteo_2026-12-10_2130.bin`).
- Trampa encontrada: detener una tarea de escucha no cierra sus procesos; mantenían COM4 ocupado. Detenerlos antes de un envío.
- La página `192.168.4.1` se había abierto en el Chrome del PC, que no estaba conectado al Wi-Fi de la placa.
- **Envío desde Chrome logrado** (10/12, 22 h 14): `main.py` recibido y ejecutado por el ESP32 con MicroPython, releído por el puerto serie. Causa de los fallos anteriores sin establecer.
- **Por retomar (no validado):** página web en el teléfono, STM32 y Wokwi.

## Etapa 7: página web ESP32, prueba del 11 de diciembre de 2026
- Imagen Arduino `page-web` (compilada el 9/12) cargada con esptool: punto de acceso arrancado (`192.168.4.1` mostrado en el puerto serie), pero la red seguía invisible en el teléfono.
- Variante cargada: red abierta, canal 6, `WiFi.mode(WIFI_AP)`, potencia de 11 dBm, contador de clientes en el puerto serie. La red aparece entonces en el teléfono, pero `clients:0`: el teléfono no se asocia.
- **Página validada desde el PC**: conectado a «ESP32-Atelier» (perfil Wi-Fi temporal, eliminado después), `http://192.168.4.1` devuelve la página «¡Hola!». La placa y el programa funcionan.
- El problema restante está del lado del teléfono (causa sin establecer). Pistas: olvidar la red guardada, desactivar el Wi-Fi inteligente, probar con otro dispositivo. Variante abierta no retenida para un uso definitivo: volver a poner una contraseña.
- Trampa: `192.168.4.1` solo es accesible desde un dispositivo conectado al Wi-Fi de la placa.
- Trampa: una aplicación Chrome conectada por serie mantiene bloqueado COM4 (esptool: «Zugriff verweigert»); «Desconectar» no siempre basta, hubo que volver a conectar el USB.
- Fin de la prueba: estación meteorológica restaurada (`station-meteo_2026-12-10_2158.bin`, hash verificado).
- **Medidas releídas tras la restauración (12/12)**: arranque normal (v2.0.0, dispositivo `drabo-s01`, DHT22 en GPIO4, lectura cada 10 s), 21,5 y luego 21,6 °C, 38,2 y luego 38,1 % de humedad, Wi-Fi −65 dBm (Vodafone-E60B). Broker MQTT `192.168.0.99` todavía inaccesible (código −2, 0 publicaciones), como antes de las pruebas. Solo dos lecturas en 25 s. Los acentos se muestran dañados en el terminal (codificación), no en el programa.
- **STM32 compilado (11/12)**: núcleo `STMicroelectronics:stm32` 3.1.0 instalado (índice `package_stmicroelectronics_index.json`, ~1 h de descarga). Destino `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Los dos programas compilan sin error: parpadeo PC13 (12 636 B, 19 % de la flash, 6 % de RAM) y PA0/PA1/PB12 con `analogWrite` y `analogRead` (19 252 B, 29 %, 6 %). Nunca enviados a una placa real.
- **Exportación Wokwi STM32 validada (12/12)**: el `diagram.json` y el sketch generados por la aplicación (STM32 + resistencia + LED en PA1, PA0 unido a 3V3) se cargaron en el editor de wokwi.com (copia local, nada guardado) y se simularon. El sketch compila en Wokwi, el LED se enciende y el monitor serie muestra `1023`, como en nuestro emulador. Nombres de pines confirmados por el ejemplo oficial «STM32 Blue Pill analogRead()» (`A0`, `A9`/`A10` para el serie, `GND.x`, `3V3.x`). También se probaron `C13` y `B12` (12/12): un LED unido a C13 (cátodo) se enciende con `digitalWrite(PC13, LOW)`, un LED en B12 se enciende con `analogWrite(PB12, 200)`; ambos nombres de pin son aceptados. El ciclo de trabajo del PWM no se midió (solo LED encendido).
- **Pico C++ compilado (12/12)**: núcleo `rp2040:rp2040` 6.5.0 instalado (índice earlephilhower/arduino-pico), destino `rp2040:rp2040:rpipico`. Un parpadeo `LED_BUILTIN` + `Serial` compila (54 440 B, 2 % de la flash) y produce un `.uf2` que se ejecuta en el emulador de la aplicación: LED 25 alternado, serie «encendido / apagado». Nunca enviado a una Pico real. El primer mensaje serie puede faltar antes de la conexión USB emulada. El RP2040 emite un aviso «Write to invalid SIO address: 50» (registro no emulado por rp2040js), sin efecto visible.
- **Página web validada en PC con contraseña (12/12)**: variante WPA2 (`atelier1234`), canal 6, 11 dBm (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). El PC se conecta (perfil WPA2PSK/AES) y recibe la página; el contador de clientes de la placa pasa a 1 y vuelve a 0 al desconectar, por lo que es fiable.
- Teléfono: sigue sin validarse. Dice estar conectado y muestra la página, pero la placa cuenta 0 clientes; hipótesis: caché del navegador o conexión a otra red del mismo nombre. Por comprobar: dirección IP del teléfono (se espera `192.168.4.x`) y `http://192.168.4.1/test`. Contraseña repuesta por la variante WPA2 (punto resuelto).
- Fin de la prueba (12/12): estación meteorológica restaurada desde `station-meteo_2026-12-10_2158.bin` (hash verificado); lectura tras el reinicio: 21,4 °C, Wi-Fi −62 dBm.
- **Uno compilado (12/12)**: núcleo `arduino:avr` 1.8.8, destino `arduino:avr:uno`. El parpadeo de ejemplo de la aplicación (`LED_BUILTIN` + `Serial`) compila (1 994 B, 6 % de la flash, 204 B de RAM) y su `.hex` funciona en el emulador: LED 13 alternado, serie «encendido / apagado». El sketch `scripts/fixtures/avr-test` también compila (2 680 B, 8 %). Envío a un Uno real todavía nunca probado.
- Todavía por hacer: página web en el teléfono. El envío a una Blue Pill real se abandona por falta de placa (el usuario no tiene ninguna): STM32 solo queda validado por compilación y por Wokwi.

- **Prueba con el teléfono preparada (12/12, noche)**: sketch de diagnóstico Arduino cargado (WPA2 `atelier1234`, canal 6, 11 dBm) que muestra por el puerto serie la asociación (MAC), la IP asignada y las peticiones, con una ruta `http://192.168.4.1/test` (número de clientes e IP vista por la placa). Placa arrancada correctamente, `clients:0` durante 4 min de registro, pero el teléfono no se probó: **resultado no obtenido**, página en el teléfono todavía sin validar. En la próxima prueba: olvidar la red en el teléfono, volver a conectarse, abrir `/test`, anotar la IP del teléfono.
- Trampa: lectura serie con la herramienta Arduino MCP: el parámetro es `baudRate` (si no, 9600 por defecto, sin salida). Una copia de seguridad de la flash a 460 800 baudios falló («Corrupt data»); a 115 200 funciona (~6 min).
- Fin de la prueba (12/12): estación restaurada desde `station-meteo_2026-12-12_2007.bin` (hash verificado); lectura: 21,2 °C, 38,3 %, Wi-Fi −52 dBm, MQTT todavía sin conexión (`192.168.0.99`, código −2).

## Reglas
- Primera carga ≤ 300 KB: editor y motores cargados bajo demanda.
- Un programa importado nunca debe poder ejecutar JavaScript: intérprete dedicado, sin `eval`.
- Dibujos de placas originales; todo código reutilizado se acredita en la página Licencias.
- CEM: desacoplo, resistencias pull-up/pull-down y protecciones explicadas en las misiones, como en [[Guide-CEM-PCB]].

## Fuentes
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Relacionado: [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
