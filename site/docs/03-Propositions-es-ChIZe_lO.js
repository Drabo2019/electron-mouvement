var e=`---
tags: [propositions, decision, es]
---
# Tres propuestas

Traducción de [[03-Propositions]].

## A — «Carcasa React alrededor del motor existente» (rápida)
Fork de designElectronics compilado a **WASM**, incorporado en una app **React + Capacitor** (Android/iOS/PWA). React gestiona menús, idiomas, temas, puente de hardware; el motor dibuja en un \`<canvas>\`.
- ✅ MVP en semanas, simulación/PCB/Gerber ya disponibles, MIT.
- ❌ Interfaz del canvas no traducible/accesible, binario WASM pesado (varios MB), difícil añadir 3D/EDA, dependencia del ritmo del origen.
- Peso estimado: 3–6 MB (WASM) → **límite** para África.

## B — «SDL3 nativo enriquecido» (fiel al origen)
Seguir en C++/SDL3, añadir puente serie/BLE, importadores, idiomas.
- ✅ Rendimiento máximo, base ya móvil.
- ❌ No es React (contrario a tu petición), conocimientos de C++ poco comunes entre tus alumnos, i18n de la interfaz penosa.

## C — «Híbrido modular» ⭐ recomendado
**Núcleo TypeScript ligero + shell React + motores WASM cargados bajo demanda (plugins).**
- Shell: React + Vite + Capacitor (Android/iOS) + PWA (Web). Primera carga **< 300 KB gzip**.
- Núcleo: modelo de circuito (netlist) en JSON, compatible con \`.dez\` (lectura/escritura), vistas Esquema/Placa de pruebas en SVG/Canvas.
- Plugins lazy: \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (motor designElectronics WASM, opcional), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Cada plugin = un manifiesto + un bundle; **descargable una vez (cibercafé) y luego sin conexión**, compartible por USB/Bluetooth.
- ✅ Ligero, traducible, extensible, React nativo, evolución independiente, reutiliza el origen por capas.
- ❌ Más arquitectura al principio; motor de PCB por reconectar (paso 2).

## Tabla
| Criterio | A | B | **C** |
|---|---|---|---|
| Plazo del MVP | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Peso inicial | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / a11y | ⭐ | ⭐ | ⭐⭐⭐ |
| Extensibilidad | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Hardware real | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Formatos EDA | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / modelismo | ⭐ | ⭐ | ⭐⭐⭐ |

## Camino aconsejado
1. **Sprint 0** (C): shell + temas + idiomas + cargar un \`.dez\` en solo lectura.
2. **Sprint 1**: esquema SVG + simulación SPICE ligera (RC, diodo, LED).
3. **Sprint 2**: puente serie (Arduino/ESP32) + monitor + cargar programa.
4. **Sprint 3**: importación de KiCad/EasyEDA + exportación Gerber.
5. **Sprint 4**: placas 3D + modo formador.
Opción «A» como **plan de reserva**: plugin \`engine-dez\` si el núcleo TS se retrasa.

Continuación: [[04-Architecture]].
`;export{e as default};