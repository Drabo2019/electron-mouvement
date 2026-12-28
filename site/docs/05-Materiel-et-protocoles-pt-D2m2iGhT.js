var e=`---
tags: [materiel, hardware, pt]
---
# Ligação ao hardware real

Tradução de [[05-Materiel-et-protocoles]].

> Princípio: **uma única interface \`Bridge\`**, vários transportes. O circuito simulado e o circuito real comparam-se lado a lado.

## Transportes por plataforma (a validar por protótipo)
| Transporte | Android (Chrome/Capacitor) | iOS | Web de computador |
|---|---|---|---|
| Web Serial | consoante a versão do Chrome; senão um plugin Capacitor USB-série (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ via plugin nativo | ✅ |
| Wi-Fi / WebSocket para um gateway | ✅ | ✅ | ✅ |
| Ficheiro (CSV/traço) | ✅ | ✅ | ✅ |

→ iOS: privilegiar **BLE + Wi-Fi**; propor um «gateway» ESP32 por ~3 € que traduz USB/SCPI para WebSocket.

## Aparelhos
| Aparelho | Protocolo | Módulo |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Série 115200, Firmata, REPL MicroPython; carregamento: esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = simples cópia de ficheiro) | \`hw-mcu\` |
| Osciloscópio (Rigol, Siglent, OWON, Hantek…) | **SCPI** sobre USB-TMC / LAN (via gateway) | \`hw-scpi\` |
| Gerador de sinais | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Multímetro / amperímetro | SCPI ou BLE (p. ex. multímetros BLE), ou ADC INA219/INA226 num ESP32 | \`hw-meter\` |
| Fonte de alimentação de laboratório | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Analisador lógico | Sigrok/protocolos abertos via gateway | mais tarde |
| **Telemóvel como ponta de prova** | microfone/entrada de áudio = osciloscópio de baixa frequência (< 20 kHz), sensores | \`hw-phone\` ✨ |

## Funcionalidades «surpresa»
- **Gémeo digital**: sobrepor a curva simulada e a curva medida, desvio assinalado (especificações vivas do original reutilizadas).
- **Modo seguro**: qualquer saída (gerador, GPIO) pede confirmação e limites (tensão/corrente máximas) antes de ser ativada.
- **Registo CSV** das medições para as aulas práticas.

## Segurança
Nenhum controlo de hardware sem uma ação explícita do utilizador; os comandos SCPI estão listados e limitados; nenhum comando recebido de ficheiros de projeto (um \`.em\` não pode comandar um aparelho sozinho).

Ver [[04-Architecture]].
`;export{e as default};