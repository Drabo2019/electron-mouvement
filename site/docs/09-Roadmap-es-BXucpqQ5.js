var e=`---
tags: [roadmap, es]
---
# Hoja de ruta (propuesta C)

Traducción de [[09-Roadmap]].

| Hito | Contenido | Verificación |
|---|---|---|
| **M0 Cimientos** | Repositorio, shell React+Vite, temas claro/oscuro, i18n FR/EN, CI con presupuesto de peso, página de Licencias | Lighthouse PWA ≥ 90, ≤ 300 KB |
| **M1 Esquema + SPICE** | Editor de esquemas SVG, piezas básicas, ngspice WASM, lectura/escritura de \`.dez\` | 10 circuitos de ejemplo simulados = valores de referencia |
| **M2 Hardware** | Puente serie Arduino/ESP32, monitor, trazado en tiempo real, carga ESP/AVR | Prueba con una placa real |
| **M3 EDA** | Importación KiCad/EasyEDA, exportación Gerber/BOM, DRC | Gerbers leídos en un visor de terceros |
| **M4 Instrumentos** | SCPI: osciloscopio, generador, fuente, multímetro; gemelo digital | Prueba en un aparato real |
| **M5 3D y formación** | Placas 3D (modelos originales), misiones, modo formador, paquetes \`.empack\` | Prueba con un grupo de alumnos |
| **M6 Tiendas** | Android (APK/AAB), iOS (TestFlight), sitio PWA; guías completas | Instalación en un dispositivo de gama baja |

## Estado del M6 (12 de diciembre de 2026)
- **PWA hecha** (commit \`5af09b6\`): iconos PNG 192, 512, maskable (fondo a sangre, motivo al 80 %) y \`apple-touch-icon\`; manifiesto actualizado; meta description y \`robots.txt\`. Carga inicial de 86,7 KB gz sobre 300.
- **Lighthouse móvil (4×)**: accesibilidad 100, buenas prácticas 100, rendimiento ~67. La categoría «PWA» ya no existe en Lighthouse 13: el criterio «≥ 90» del M0 ya no se mide tal cual. SEO (83) corregido pero sin volver a medir.
- **Rendimiento sin resolver**: una tarea de 3,6 a 5 s fuera de script durante la carga (~0,9 s sin ralentizar el procesador; página vacía en la misma máquina: 99). Causa: los degradados CSS del inicio (\`.hbench\`, \`.board\`, \`.b3 i.t\`), coste repartido, ninguna regla aislada. No son la causa: animaciones, service worker, \`filter\`/\`box-shadow\`. Pista: simplificar el inicio en dispositivos ligeros (el modo \`lite\` existe).
- **Inicio aligerado** (commit \`53b03eb\`): el modo ligero = ESP32 DevKit en SVG plano (vista superior, sin animación) en lugar de la escena 3D; se activa por defecto con ahorro de datos, memoria ≤ 2 GB o ≤ 2 núcleos, y el botón ⚡ prevalece (solo se recuerda su clic). Modo estándar: escena 3D sin cambios, montada en reposo tras la primera visualización. Medida Lighthouse móvil 4× en modo ligero: bloqueo 4,0–4,6 s → 1,7 s, puntuación ~69; el modo estándar es demasiado variable (62 a 92) para concluir. Queda una tarea de ~1,7 s sin identificar; ninguna prueba en un teléfono real (mediciones hechas en el PC, navegador sin ventana). Probado sin efecto en la medida: animaciones, sombras difuminadas, \`filter\`, \`overflow:hidden\`, 3D aplanada, \`lite\` solo. **Más adelante**: escena 3D con el ESP32 y su información (pines, etiquetas).
- **Guías redactadas (12/12)**: [[Guide-Installation]] reescrita (instalación PWA, sin conexión, modo ligero, hardware, alojamiento, desarrollo) y [[Guide-Publication-Stores]] creada (elección del canal, TWA, Capacitor, iOS, lista de pruebas en gama baja). Procedimientos Android/iOS **no ejecutados**. Punto de atención: un WebView de Capacitor no expondría Web Serial/Bluetooth (por confirmar); la TWA los conserva. Las dos guías están traducidas a en/de/pt/ar/sw/es.
- **No hecho**: APK/AAB de Android (Capacitor, hay que instalar el SDK de Android; Java 24 presente), iOS/TestFlight (hacen falta un Mac y una cuenta de Apple), dirección de alojamiento pública, prueba en un dispositivo de gama baja (criterio de validación del M6). Instalación de la PWA no probada en un teléfono real.

## Riesgos
- iOS: sin Web Serial/USB → solo BLE/Wi-Fi.
- Peso del WASM de SPICE → compresión + carga condicional.
- Propiedad intelectual: modelos 3D y lecciones que hay que crear nosotros mismos.
- Datos de piezas locales: modelo comunitario por dinamizar.

Relacionado: [[03-Propositions]].
`;export{e as default};