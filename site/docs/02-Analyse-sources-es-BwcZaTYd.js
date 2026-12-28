var e=`---
tags: [analyse, es]
---
# Análisis de las fuentes

Traducción de [[02-Analyse-sources]].

## 1. designElectronics (base técnica)
- **Qué es**: diseñador placa de pruebas ↔ esquema ↔ PCB vinculados, simulación en vivo (555, LED, multímetro), sketches Arduino/ESP32 ejecutados línea a línea, autorouter, DRC, exportación Gerber/SVG/BOM/netlist/SPICE.
- **Pila**: solo C++17 + SDL3 (~1,8 MB de fuentes \`src/\`), Windows/macOS/Linux, Android/iOS (carpeta \`platform/\`), **web mediante WebAssembly** (\`docs/app\`).
- **Archivo \`.dez\`**: JSON v3, unidades en mils, **incorpora las definiciones de las piezas** → compartición sin conexión por USB/chat. Perfecto para África.
- **Módulos de gran interés**: \`sim.cpp\`, \`ngspice_backend\`, \`router.cpp\`, \`drc.cpp\`, \`export.cpp\`, \`fritzing.cpp\` (importación de Fritzing), \`arduino.cpp\`, \`mcp.cpp\` (servidor MCP: controlable por IA), \`partmodels\` (\`.dezpart\`), specs vivas (\`check_specs\` con tolerancias).
- **Ventajas**: MIT, móvil, sin conexión, ya extensible (piezas \`.txt\`, modelos de piezas).
- **Límites para nuestro caso**: no es React; interfaz dibujada por SDL (sin DOM → accesibilidad, i18n RTL, fuentes africanas, IME difíciles); sin puente de hardware (serie/USB/BLE/SCPI); sin importación de KiCad/EasyEDA/Eagle (solo Fritzing); sin 3D; idiomas limitados.

## 2. Robotics Lab (inspiración pedagógica, **sin reutilizar código**)
- 8 placas (tipo Uno…) en **3D con three.js**: rotación, etiquetas, «encuentra la pieza», desmontaje/soldadura virtual, banco de trabajo con cables de pin a pin, misiones guiadas, cuestionario, tabla comparativa (precio, lógica de 3,3/5 V).
- **Ideas retenidas**: «Meet the board», ensamblaje guiado, misiones, comparativa de precio/lógica, 100 % estático y ligero (three.js incluido).
- Rutas hash (\`#uno\`) → mantenemos **enlaces profundos** por placa/lección.

## 3. Vídeo «Websites are Goldmines for Electronics Engineers»
Lista de sitios útiles (catálogos de piezas, simuladores, herramientas de PCB). Lo usamos como **backlog de integraciones** (búsqueda de componentes, hojas de datos) tras verificar las condiciones de uso/API de cada uno.

## Síntesis
| Necesidad del usuario | designElectronics | Robotics Lab | Por construir |
|---|---|---|---|
| Simulación de circuitos | ✅ | ◐ | ampliar |
| Esquema/PCB | ✅ | ❌ | importación/exportación EDA |
| 3D / modelismo | ❌ | ✅ (idea) | three.js lazy |
| Hardware real | ❌ | ❌ | **puente de hardware** |
| React Android/iOS/Web | ❌ | ❌ | **shell Capacitor** |
| Ligero/sin conexión | ✅ | ✅ | presupuesto estricto |
| i18n / oscuro | ◐ | ◐ | completo |

Ver [[03-Propositions]].
`;export{e as default};