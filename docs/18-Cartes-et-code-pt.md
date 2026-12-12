---
tags: [roadmap, microcontroleurs, ide, pt]
---
# Placas programáveis e IDE (rumo fixado a 9 de dezembro de 2026)

Tradução de [[18-Cartes-et-code]].

## Pedido
Inspirar-se no Wokwi e noutros: vasta gama de placas (Arduino, ESP32, Raspberry Pi e Pico, STM32, PIC…), linguagens C/C++, Python, HTML/CSS, IDE assistido por IA, sensação de prática real, ficheiros descarregáveis compatíveis com as outras plataformas.

## Dois níveis de execução
- **Oficina** (sem ligação, leve): o navegador interpreta o programa e comanda os pinos no nosso simulador. Funciona para todas as placas, mas só compreende parte da linguagem e das bibliotecas. O ecrã deve dizê-lo.
- **Real**: compilação e depois emulação do chip, ou envio para uma placa real. Exige motores por família e muitas vezes um serviço de compilação em linha.

## Viabilidade por família (pesquisa na web de 9/12/2026, a reverificar antes de integrar)
| Família | Oficina | Real |
|---|---|---|
| Arduino AVR | sim (C++ parcial) | avr8js (MIT); compilação a fornecer |
| Raspberry Pi Pico | sim (C++ parcial, MicroPython) | rp2040js (MIT); MicroPython WebAssembly (MIT) |
| ESP32 | sim (idem) | esp32sim (licença a verificar) ou Velxio (AGPLv3, em parte do lado do servidor); motor do Wokwi aparentemente fechado |
| STM32 | sim (API Arduino) | nada de leve identificado |
| PIC | primeiro editor e exportação | nenhum emulador de navegador encontrado |
| Raspberry Pi (Linux) | Python só nos pinos | sem emulação do sistema |

HTML/CSS: pré-visualização, numa moldura isolada, da página que uma placa Wi-Fi serviria.

## Etapas
1. **ESP32, Arduino Uno, Pico** no esquema; separador Código; sketch `pinMode`, `digitalWrite`, `delay`, `Serial`; monitor série; descarga de `.ino` e `diagram.json` (formato Wokwi).
2. Entradas e PWM (`digitalRead`, `analogRead`, `analogWrite`), potenciómetro, campainha, servo; missões de programação.
3. MicroPython (Pico, ESP32).
4. IDE: realce de sintaxe, erros na linha, assistente de IA (escrever, explicar, ligar) a partir do assistente existente.
5. Emulação real AVR e RP2040, envio para uma placa real.
6. STM32, páginas web ESP32, PIC.

## Etapa 1 feita (9 de dezembro de 2026)
- Placas ESP32 DevKit, Arduino Uno, Raspberry Pi Pico no esquema; exemplo «ESP32» (dois LED alternados).
- Separador de código no lugar da gaveta (botão «＋ peças» para voltar), erros na linha, monitor série, LED integrado.
- `core/sketch.ts` (intérprete, sem `eval`), `core/mcu.ts` (pinos ↔ simulador), `core/boards.ts`, `core/wokwi.ts`. Testes: `test-sketch.ts`, `test-boards.ts`.
- Compreendido: variáveis, matrizes, funções, `if`/`for`/`while`/`do`, `#define` simples, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Ainda não: bibliotecas, `analogRead`/`analogWrite`, `switch`, `struct`, objetos, ponteiros.
- Limites: placas ausentes da breadboard e do circuito impresso; condensadores e NE555 não animados quando há uma placa; `unsigned long` tratado como com sinal; arquivo Wokwi ainda não aberto no Wokwi.

## Etapa 2 feita (9 de dezembro de 2026)
- `analogRead` (Uno 10 bits, ESP32 12 bits, Pico 10 bits em GP26 a GP28, acrescentados ao desenho), `analogWrite`, `tone`/`noTone`, biblioteca `Servo` (`attach`, `write`, `read`, `detach`).
- PWM: a simulação resolve cada intervalo e depois faz a média, a corrente de um LED continua correta.
- Peças: potenciómetro (cursor ajustável durante a simulação), campainha piezo passiva (som real), servomotor. Presentes no esquema, breadboard, circuito impresso, exportações KiCad e Wokwi (`libraries.txt` se Servo).
- Missões 8 a 11: primeiro programa, campainha, regulador de intensidade, servomotor. Executam o programa para o verificar. CEM: resistência de pull, flancos PWM, condensador de 100 µF no servo.
- Teste: `test-inputs.ts`.
- Limites: só uma nota de campainha audível de cada vez; corrente do servo em movimento não simulada; ainda sem `analogReadResolution` nem interrupções; projeto Wokwi ainda não aberto no Wokwi; pegadas do potenciómetro e da campainha a comparar com as peças compradas antes do fabrico.

## Etapa 3 feita (9 de dezembro de 2026)
- MicroPython no ESP32 e no Pico: escolha «C++ (Arduino) / MicroPython» no separador Código; cada linguagem guarda o seu programa.
- `core/python.ts`: intérprete dedicado, sem `eval`, sem ligação. O verdadeiro motor MicroPython (WebAssembly) fica para a etapa 5.
- Compreendido: variáveis, listas, tuplos, f-strings, `if`/`while`/`for`, funções, `global`; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM: LED (corrente média), campainha (frequência), servomotor (50 Hz, `duty_u16` ou `duty_ns`).
- Descarga de `main.py` e projeto Wokwi (`main.py` + `diagram.json`).
- Ainda não: classes, dicionários, compreensões, fatias, `try` completo (apenas `KeyboardInterrupt`), interrupções, I2C/SPI/UART, `network`.
- Limites: os mesmos pinos que os desenhados (sem GP10 a GP15 no Pico); o atributo `env` MicroPython do `diagram.json` não é confirmado pela documentação do Wokwi e o projeto não foi aberto no Wokwi.
- Teste: `test-python.ts`.

## Etapa 4 feita (9 de dezembro de 2026)
- Realce de C++ e MicroPython (`core/highlight.ts`, sem dependência); a linha com erro é realçada e um clique na mensagem leva até ela.
- «Assistente de código» no separador Código: Escrever, Explicar (sem ferramentas, não altera nada), Ligar. Definições partilhadas com o separador Assistente de IA; ↶ desfaz.
- Assistente: nova ferramenta `write_code` (programa compilado antes de ser guardado), pinos e tipos verificados, ligações enviadas por nome de pino, regras CEM nas instruções.
- Limites: não experimentado com uma chave de API real (respostas simuladas); sem ligação, sem explicação; erro de execução não localizado se houver várias placas; mensagens do assistente em francês.
- Teste: `test-ide.ts`.

## Etapa 5 feita (9 de dezembro de 2026)
- Uno real: importação de um `.hex` compilado (IDE Arduino), executado pelo avr8js. Pico real: importação de um `.uf2`, ou verdadeiro MicroPython 1.29.0, pelo rp2040js.
- Compilação: escolha «ficheiro importado»; nenhum serviço em linha.
- Envio por USB (Web Serial, Chrome/Edge de secretária): `.hex` para o Uno (STK500, assinatura verificada, releitura), `main.py` para Pico e ESP32 com MicroPython.
- Ficheiros: `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Testes: `test-emu.ts`, `test-flash.ts` (falso bootloader para o Uno, MicroPython emulado para o main.py).
- Limites: **envio do main.py bem-sucedido num ESP32 real com o código da aplicação lançado a partir do PC (após acrescentar novas tentativas: abrir a porta reinicia a placa); nunca bem-sucedido a partir do navegador, causa desconhecida; envio para o Uno nunca experimentado em hardware**; `.uf2` em C++ não experimentado (sem núcleo Pico instalado); o Pico emulado não guarda ficheiros; I2C/SPI não ligados ao circuito; as missões continuam a verificar o texto com o intérprete; ESP32 em C++: nem emulação nem envio.

## Etapa 6 feita (9 de dezembro de 2026)
- STM32 Blue Pill: C++ Arduino (STM32duino) no intérprete, pinos `PA0`…`PC13`, LED PC13 aceso a LOW, exportação Wokwi (`board-stm32-bluepill`).
- Página web ESP32: editor HTML/CSS no separador Código, pré-visualização numa moldura isolada (nem script nem pedido externo), descarga de um programa servidor (`page-web.ino` ou `main.py`) que cria uma rede Wi-Fi.
- PIC16F877A: editor C (XC8) e descarga de `main.c`; programa nem verificado nem simulado, e o ecrã di-lo.
- Teste: `test-step6.ts`. O `page-web.ino` gerado compila (núcleo ESP32 3.3.10).
- Limites: programas STM32 e PIC nunca compilados (nem núcleo STM32 nem XC8 instalados); projeto Wokwi STM32 nunca aberto, nomes de pinos deduzidos de projetos públicos; página web nunca experimentada numa placa; os botões da página não comandam os pinos; STM32 e PIC ausentes da breadboard e do circuito impresso; sem envio USB para STM32 nem PIC.
- CEM: desacoplamento, cristal o mais perto possível, resistência no MCLR, antena Wi-Fi desimpedida, explicados no ecrã.

## Etapa 7 em curso: ensaios reais (10 de dezembro de 2026)
- ESP32 (CH340, COM4): estação meteorológica guardada e verificada (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 instalado para o ensaio; envio do `main.py` a partir do PC bem-sucedido.
- Corrigido: sem porta escolhida, a aplicação não mostrava nada; agora diz que nada foi enviado (FR, EN, DE).
- Página web (`main.py` do `pythonServer`) enviada a partir do PC: a placa arranca o servidor e mostra `http://192.168.4.1`. Ensaio com o telemóvel sem resultado: a placa assinala o ponto de acesso ativo (canal 1) mas nenhum aparelho ligado. Visibilidade da rede não confirmada (o PC não consegue listar as redes sem os serviços de localização). Do lado da placa: ponto de acesso não oculto, 19,5 dBm, e o rádio recebe bem (32 redes, melhor -52 dBm).
- Ainda não feito: envio a partir do Chrome (nenhum chegou à placa), STM32 e Wokwi.
- Para repor a estação: `esptool.exe --port COM4 --baud 115200 write-flash 0 <cópia de segurança>`.
- Fim da sessão: estação restaurada e verificada (temperatura, humidade, Wi-Fi -63 dBm; broker MQTT 192.168.0.99 inacessível, como antes). A ligação ao router mostra que o rádio emite.
- Segunda sessão (10/12 à noite): mesmos resultados. Nenhum aparelho ligado ao ponto de acesso, nenhum envio a partir do Chrome chegou. Estação restaurada (`station-meteo_2026-12-10_2130.bin`).
- Armadilha encontrada: parar uma tarefa de escuta não fecha os seus processos; mantinham a COM4 ocupada. Pará-los antes de um envio.
- A página `192.168.4.1` tinha sido aberta no Chrome do PC, que não estava ligado ao Wi-Fi da placa.
- **Envio a partir do Chrome bem-sucedido** (10/12, 22 h 14): `main.py` recebido e executado pelo ESP32 com MicroPython, relido pela porta série. Causa das falhas anteriores não apurada.
- **A retomar (não validado):** página web no telemóvel, STM32 e Wokwi.

## Etapa 7: página web ESP32, ensaio de 11 de dezembro de 2026
- Imagem Arduino `page-web` (compilada a 9/12) gravada pelo esptool: ponto de acesso arrancado (`192.168.4.1` mostrado na porta série), mas a rede continuava invisível no telemóvel.
- Variante gravada: rede aberta, canal 6, `WiFi.mode(WIFI_AP)`, potência 11 dBm, contador de clientes na porta série. A rede aparece então no telemóvel, mas `clients:0`: o telemóvel não se associa.
- **Página validada a partir do PC**: ligado a «ESP32-Atelier» (perfil Wi-Fi temporário, apagado depois), `http://192.168.4.1` devolve a página «Bonjour !». A placa e o programa funcionam.
- O problema que resta está do lado do telemóvel (causa não apurada). Pistas: esquecer a rede guardada, desligar o Wi-Fi inteligente, experimentar outro aparelho. Variante aberta não mantida para uso definitivo: repor uma palavra-passe.
- Armadilha: `192.168.4.1` só é acessível a partir de um aparelho ligado ao Wi-Fi da placa.
- Armadilha: uma aplicação Chrome ligada em série mantém a COM4 bloqueada (esptool: «Zugriff verweigert»); «Desligar» nem sempre chega, foi preciso voltar a ligar o USB.
- Fim do ensaio: estação meteorológica restaurada (`station-meteo_2026-12-10_2158.bin`, hash verificado).
- **Medições relidas após a restauração (12/12)**: arranque normal (v2.0.0, aparelho `drabo-s01`, DHT22 no GPIO4, leitura a cada 10 s), 21,5 e depois 21,6 °C, 38,2 e depois 38,1 % de humidade, Wi-Fi −65 dBm (Vodafone-E60B). Broker MQTT `192.168.0.99` ainda inacessível (código −2, 0 publicações), como antes dos ensaios. Apenas duas leituras em 25 s. Os acentos aparecem estragados no terminal (codificação), não no programa.
- **STM32 compilado (11/12)**: núcleo `STMicroelectronics:stm32` 3.1.0 instalado (índice `package_stmicroelectronics_index.json`, ~1 h de descarga). Alvo `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Os dois programas compilam sem erro: pisca em PC13 (12 636 B, 19 % da flash, 6 % da RAM) e PA0/PA1/PB12 com `analogWrite` e `analogRead` (19 252 B, 29 %, 6 %). Nunca enviados para uma placa real.
- **Exportação Wokwi STM32 validada (12/12)**: o `diagram.json` e o sketch gerados pela aplicação (STM32 + resistência + LED em PA1, PA0 ligado a 3V3) foram carregados no editor do wokwi.com (cópia local, nada guardado) e simulados. O sketch compila no Wokwi, o LED acende e o monitor série mostra `1023`, como no nosso emulador. Nomes de pinos confirmados pelo exemplo oficial «STM32 Blue Pill analogRead()» (`A0`, `A9`/`A10` para a série, `GND.x`, `3V3.x`). `C13` e `B12` também testados (12/12): um LED ligado a C13 (cátodo) acende com `digitalWrite(PC13, LOW)`, um LED em B12 acende com `analogWrite(PB12, 200)`; os dois nomes de pino são aceites. O ciclo de trabalho do PWM não foi medido (apenas LED aceso).
- **Pico C++ compilado (12/12)**: núcleo `rp2040:rp2040` 6.5.0 instalado (índice earlephilhower/arduino-pico), alvo `rp2040:rp2040:rpipico`. Um pisca com `LED_BUILTIN` + `Serial` compila (54 440 B, 2 % da flash) e produz um `.uf2` que corre no emulador da aplicação: LED 25 alternado, série «aceso / apagado». Nunca enviado para um Pico real. A primeira mensagem série pode faltar antes da ligação USB emulada. O RP2040 emite um aviso «Write to invalid SIO address: 50» (registo não emulado pelo rp2040js), sem efeito visível.
- **Página web validada no PC com palavra-passe (12/12)**: variante WPA2 (`atelier1234`), canal 6, 11 dBm (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). O PC liga-se (perfil WPA2PSK/AES) e recebe a página; o contador de clientes da placa passa a 1 e volta a 0 na desligação, logo é fiável.
- Telemóvel: ainda não validado. Diz-se ligado e mostra a página, mas a placa conta 0 clientes; hipóteses: cache do navegador ou ligação a outra rede com o mesmo nome. A verificar: endereço IP do telemóvel (`192.168.4.x` esperado) e `http://192.168.4.1/test`. Palavra-passe reposta pela variante WPA2 (ponto resolvido).
- Fim do ensaio (12/12): estação meteorológica restaurada a partir de `station-meteo_2026-12-10_2158.bin` (hash verificado); leitura após reinício: 21,4 °C, Wi-Fi −62 dBm.
- **Uno compilado (12/12)**: núcleo `arduino:avr` 1.8.8, alvo `arduino:avr:uno`. O pisca de exemplo da aplicação (`LED_BUILTIN` + `Serial`) compila (1 994 B, 6 % da flash, 204 B de RAM) e o seu `.hex` corre no emulador: LED 13 alternado, série «aceso / apagado». O sketch `scripts/fixtures/avr-test` também compila (2 680 B, 8 %). Envio para um Uno real continua nunca experimentado.
- Ainda por fazer: página web no telemóvel. O envio para uma Blue Pill real é abandonado por falta de placa (o utilizador não possui nenhuma): o STM32 continua validado apenas por compilação e pelo Wokwi.

## Regras
- Primeiro carregamento ≤ 300 KB: editor e motores carregados sob pedido.
- Um programa importado nunca deve poder executar JavaScript: intérprete dedicado, sem `eval`.
- Desenhos de placas originais; todo o código reutilizado é creditado na página Licenças.
- CEM: desacoplamento, resistências de pull e proteções explicados nas missões, como no [[Guide-CEM-PCB]].

## Fontes
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Relacionado: [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
