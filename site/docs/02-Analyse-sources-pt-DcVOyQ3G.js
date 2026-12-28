var e=`---
tags: [analyse, pt]
---
# Análise das fontes

Tradução de [[02-Analyse-sources]].

## 1. designElectronics (base técnica)
- **O quê**: conceção ligada de breadboard ↔ esquema ↔ PCB, simulação em direto (555, LED, multímetro), sketches Arduino/ESP32 executados linha a linha, autorouter, DRC, exportação para Gerber/SVG/BOM/netlist/SPICE.
- **Pilha**: apenas C++17 + SDL3 (~1,8 MB de código-fonte em \`src/\`), Windows/macOS/Linux, Android/iOS (pasta \`platform/\`), **web via WebAssembly** (\`docs/app\`).
- **Ficheiro \`.dez\`**: JSON v3, unidades em mils, **incorpora as definições das peças** → partilha sem ligação por USB/chat. Perfeito para África.
- **Módulos de grande interesse**: \`sim.cpp\`, \`ngspice_backend\`, \`router.cpp\`, \`drc.cpp\`, \`export.cpp\`, \`fritzing.cpp\` (importação Fritzing), \`arduino.cpp\`, \`mcp.cpp\` (servidor MCP: controlável por IA), \`partmodels\` (\`.dezpart\`), especificações vivas (\`check_specs\` com tolerâncias).
- **Pontos fortes**: MIT, móvel, sem ligação, já extensível (peças \`.txt\`, modelos de peças).
- **Limites para o nosso caso**: não é React; IU desenhada pelo SDL (sem DOM → acessibilidade, i18n RTL, tipos de letra africanos e IME difíceis); sem ponte de hardware (série/USB/BLE/SCPI); sem importação de KiCad/EasyEDA/Eagle (só Fritzing); sem 3D; idiomas limitados.

## 2. Robotics Lab (inspiração pedagógica, **sem reutilização de código**)
- 8 placas (tipo Uno…) em **3D three.js**: rotação, etiquetas, «encontra a peça», desmontagem/soldadura virtual, bancada com fios pino a pino, missões guiadas, quiz, tabela comparativa (preço, lógica 3,3/5 V).
- **Ideias retidas**: «Meet the board», montagem guiada, missões, comparativo de preço/lógica, 100 % estático e leve (three.js incluído).
- Rotas por hash (\`#uno\`) → mantemos **ligações diretas** por placa/lição.

## 3. Vídeo «Websites are Goldmines for Electronics Engineers»
Lista de sites úteis (catálogos de peças, simuladores, ferramentas de PCB). Usamo-la como **backlog de integrações** (pesquisa de componentes, folhas de dados) depois de verificar as condições de utilização/API de cada um.

## Síntese
| Necessidade do utilizador | designElectronics | Robotics Lab | A construir |
|---|---|---|---|
| Simulação de circuitos | ✅ | ◐ | alargar |
| Esquema/PCB | ✅ | ❌ | importação/exportação EDA |
| 3D / maquetização | ❌ | ✅ (ideia) | three.js sob pedido |
| Hardware real | ❌ | ❌ | **ponte de hardware** |
| React Android/iOS/Web | ❌ | ❌ | **shell Capacitor** |
| Leve/sem ligação | ✅ | ✅ | orçamento estrito |
| i18n / escuro | ◐ | ◐ | completo |

Ver [[03-Propositions]].
`;export{e as default};