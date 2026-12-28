var e=`---
tags: [propositions, decision, pt]
---
# Três propostas

Tradução de [[03-Propositions]].

## A — «Casca React em redor do motor existente» (rápido)
Fork do designElectronics compilado para **WASM**, incorporado numa aplicação **React + Capacitor** (Android/iOS/PWA). O React trata de menus, idiomas, temas, ponte de hardware; o motor desenha num \`<canvas>\`.
- ✅ MVP em semanas, simulação/PCB/Gerber já existem, MIT.
- ❌ IU do canvas não traduzível/acessível, binário WASM pesado (vários MB), difícil acrescentar 3D/EDA, dependência do ritmo de quem mantém o original.
- Peso estimado: 3–6 MB (WASM) → **limite** para África.

## B — «SDL3 nativo enriquecido» (fiel ao original)
Continuar em C++/SDL3, acrescentar ponte série/BLE, importadores, idiomas.
- ✅ Desempenho máximo, base já móvel.
- ❌ Não é React (contrário ao teu pedido), competências em C++ raras entre os teus alunos, IU com i18n penosa.

## C — «Híbrido modular» ⭐ recomendado
**Núcleo TypeScript leve + casca React + motores WASM carregados sob pedido (plugins).**
- Casca: React + Vite + Capacitor (Android/iOS) + PWA (Web). Primeiro carregamento **< 300 KB gzip**.
- Núcleo: modelo de circuito (netlist) em JSON, compatível com \`.dez\` (leitura/escrita), vistas Esquema/Breadboard em SVG/Canvas.
- Plugins sob pedido: \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (motor designElectronics WASM, opcional), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Cada plugin = um manifesto + um pacote; **descarregável uma vez (cibercafé), depois sem ligação**, partilhável por USB/Bluetooth.
- ✅ Leve, traduzível, extensível, React nativo, evolução independente, reutiliza o original por camadas.
- ❌ Mais arquitetura no início; motor de PCB a religar (etapa 2).

## Tabela
| Critério | A | B | **C** |
|---|---|---|---|
| Prazo do MVP | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Peso inicial | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / acessibilidade | ⭐ | ⭐ | ⭐⭐⭐ |
| Extensibilidade | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Hardware real | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Formatos EDA | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / maquetização | ⭐ | ⭐ | ⭐⭐⭐ |

## Caminho aconselhado
1. **Sprint 0** (C): casca + temas + idiomas + carregar um \`.dez\` só de leitura.
2. **Sprint 1**: esquema SVG + simulação SPICE leve (RC, díodo, LED).
3. **Sprint 2**: ponte série (Arduino/ESP32) + monitor + carregamento.
4. **Sprint 3**: importação KiCad/EasyEDA + exportação Gerber.
5. **Sprint 4**: placas 3D + modo formador.
Opção «A» como **plano de recurso**: plugin \`engine-dez\` se o núcleo TS se atrasar.

Seguinte: [[04-Architecture]].
`;export{e as default};