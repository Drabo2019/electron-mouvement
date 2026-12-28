var e=`---
tags: [architecture, es]
---
# Arquitectura (propuesta C)

Traducción de [[04-Architecture]].

\`\`\`
┌─────────── Shell React (Vite + Capacitor + PWA) ───────────┐
│ Temas · i18n · Navegación · Almacenamiento (IndexedDB/FS)  │
├──────────────── Núcleo TS (≈ 60 KB) ───────────────────────┤
│ Modelo Circuit(JSON) · Bus de eventos · Registro de plugins│
├────────── Plugins cargados bajo demanda ───────────────────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Contrato de plugin (extensibilidad)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // bytes, mostrados al usuario
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // import() dinámico, nunca al arrancar
  license: string;                                 // SPDX, mostrada en «Licencias»
}
\`\`\`
Un plugin = una carpeta \`.empack\` (zip) instalable desde internet **o** desde una memoria USB / Bluetooth / QR.

## Datos
- **Documento**: \`.em\` = JSON, superconjunto de \`.dez\` v3 (mils, piezas incorporadas) → abre los \`.dez\` existentes, exporta a \`.dez\`.
- Versiones locales + exportación a un solo archivo para enviar por WhatsApp/Bluetooth. Adición opcional de un QR para circuitos pequeños.
- Almacenamiento: IndexedDB; ninguna API remota obligatoria.

## Motores
| Necesidad | Componente | Licencia |
|---|---|---|
| SPICE | ngspice → WASM (el repositorio de origen ya tiene \`ngspice_backend\`) | BSD-3 |
| MCU | simulación AVR (avr8js) / ESP32 mediante emulación limitada; hardware real mediante puente | MIT |
| 3D | three.js, modelos glTF comprimidos (Draco/meshopt) | MIT |
| Gerber | generación propia (formato de texto sencillo) | — |
| QR/zip | pequeñas bibliotecas MIT | MIT |

## Calidad
- Autotest headless inspirado en el \`--selftest\` de origen (piezas, ida y vuelta de archivos, conectividad, simulación, exportaciones).
- Presupuestos de CI: shell ≤ 300 KB gz, plugin ≤ 1,5 MB gz cada uno.
- Integración de IA: servidor MCP opcional, según el modelo de \`docs/MCP.md\` de origen (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

Ver [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};