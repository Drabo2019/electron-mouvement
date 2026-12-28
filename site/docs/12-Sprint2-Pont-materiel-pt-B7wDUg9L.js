var e=`---
tags: [sprint, materiel, pt]
---
# Sprint 2: ponte de hardware

Tradução de [[12-Sprint2-Pont-materiel]].

Código: \`app/src/hw/\` (bridge, session, transportes), \`app/src/ui/HardwarePanel.tsx\`. Plugin \`hw-bridge\` ≈ 3 KB gz.

## Arquitetura
Uma única interface \`Bridge\` (\`open/close/write/onData\`), 4 transportes: **USB-série** (Web Serial), **Bluetooth LE** (UART Nordic), **WebSocket** (gateway ESP32 Wi-Fi, para o iPhone), **Demonstração simulada** (sem hardware).
\`Session\`: divide em linhas, analisa (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), memórias intermédias limitadas (500 linhas, 5000 amostras), CSV, envio cadenciado.

## Segurança
Nada é enviado sem ação explícita; um projeto não pode comandar um aparelho; linha máxima de 4096 bytes; memória limitada; WebSocket limitado a ws/wss; texto recebido apresentado pelo React (nunca interpretado).

## Gémeo digital
Escolher um canal medido e um pino simulado: desvio absoluto/relativo, ✓ se dentro de ±10 % (+ 50 mV).

## Não feito / a testar em hardware real
Série, BLE e WebSocket só são validados por código e pela demonstração; sem carregamento de programa (esptool, UF2, AVR); sem SCPI (osciloscópio/gerador: USB-TMC não disponível no navegador, gateway LAN a prever); uma única escala vertical para todos os canais.

Ver [[05-Materiel-et-protocoles]].
`;export{e as default};