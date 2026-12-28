var e=`---
tags: [architecture, pt]
---
# Arquitetura (proposta C)

Tradução de [[04-Architecture]].

\`\`\`
┌─────────── Casca React (Vite + Capacitor + PWA) ───────────┐
│ Temas · i18n · Navegação · Armazenamento (IndexedDB/FS)    │
├──────────────── Núcleo TS (≈ 60 KB) ────────────────────────┤
│ Modelo de circuito (JSON) · Barramento de eventos · Registo│
├────────── Plugins carregados sob pedido ───────────────────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Contrato de plugin (extensibilidade)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // bytes, mostrados ao utilizador
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // import() dinâmico, nunca no arranque
  license: string;                                 // SPDX, mostrada em «Licenças»
}
\`\`\`
Um plugin = uma pasta \`.empack\` (zip) instalável a partir da internet **ou** de uma pen USB / Bluetooth / QR.

## Dados
- **Documento**: \`.em\` = JSON, superconjunto de \`.dez\` v3 (mils, peças incorporadas) → abre os \`.dez\` existentes, exporta para \`.dez\`.
- Versões locais + exportação num só ficheiro para enviar por WhatsApp/Bluetooth. Adição opcional de um QR para pequenos circuitos.
- Armazenamento: IndexedDB; nenhuma API remota obrigatória.

## Motores
| Necessidade | Bloco | Licença |
|---|---|---|
| SPICE | ngspice → WASM (o repositório original já tem \`ngspice_backend\`) | BSD-3 |
| MCU | simulação AVR (avr8js) / ESP32 por emulação limitada; hardware real através da ponte | MIT |
| 3D | three.js, modelos glTF comprimidos (Draco/meshopt) | MIT |
| Gerber | geração própria (formato de texto simples) | — |
| QR/zip | pequenas bibliotecas MIT | MIT |

## Qualidade
- Autoteste sem interface inspirado no \`--selftest\` do original (peças, idas e voltas de ficheiros, conectividade, simulação, exportações).
- Orçamentos de CI: casca ≤ 300 KB gz, plugin ≤ 1,5 MB gz cada.
- Integração de IA: servidor MCP opcional, segundo o modelo de \`docs/MCP.md\` do original (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

Ver [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};