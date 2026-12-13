---
tags: [sprint, modules, formats, es]
---
# Sprint 4: módulos opcionales, EasyEDA, exportación a KiCad, alemán

Traducción de [[14-Sprint4-Modules-Export]].

## Dos vías, según el acceso (internet o hardware)
- **Incluido por defecto**: importación de KiCad (`.kicad_sch`) y **exportación a KiCad** (cargadas bajo demanda, ~0 KB al arrancar).
- **Opcional**: **importación de EasyEDA** (JSON Standard), ~11 KB. Dos maneras de obtenerlo: *descargar* (internet) o *instalar desde un archivo* `.empack` recibido por USB, Bluetooth o mensajería. Pestaña **Módulos**.
- Seguridad: el manifiesto da la huella SHA-256 de cada módulo; se rechaza un archivo cuya huella no coincide. Almacenamiento: Cache Storage (`em-modules-v1`), carga mediante `import()` de un blob.
- Un módulo se **reexporta** para compartirlo sin conexión.

## Exportación a KiCad
`app/src/export/kicad.ts`: escribe un `.kicad_sch` (formato KiCad 8) con sus propios símbolos incorporados (biblioteca «EM»), cables, uniones, referencias. Verificado: ida y vuelta exportación → importación → misma conectividad (`test-kicad-export.ts`) y carga + ERC con `kicad-cli` 10 (0 errores; aviso esperado: biblioteca «EM» ausente de la configuración, los símbolos están incorporados).

## Importación de EasyEDA
`app/src/modules/easyeda.ts`: cadenas `LIB~`, `W~`, `J~`, `F~`, `O~`; piezas reconocidas por prefijo SPICE / designador; avisos por piezas ignoradas, polaridad supuesta, etiquetas de red no leídas. Validado con un proyecto real (4 piezas importadas, 17 ignoradas).

## Alemán
`de.ts` tipado como `typeof en`: una clave que falte rompe la compilación.

## No hecho (con honestidad)
- **Gerber**: sin editor de circuito impreso no hay nada que exportar; aplazado mientras no exista el PCB. Ver [[09-Roadmap]].
- Exportación limitada a los 6 tipos de piezas de la biblioteca; EasyEDA Pro y Eagle/Altium no se leen.
- Los `.empack` no están firmados (solo con hash): integridad, no autenticidad.
