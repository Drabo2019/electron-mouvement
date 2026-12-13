---
tags: [catalogue, designElectronics, licences, es]
---
# Catálogo de patillajes (12 de diciembre de 2026)

Traducción de [[19-Catalogue-de-brochages]].

## Hecho
- **288 patillajes** (chips, placas, sensores, pantallas) importados de designElectronics (MIT, © 2026 Nesara Hippla), acreditados en `public/licences.txt`.
- Origen: `parts/*.txt` (218 bloques: lógica 74xx/4000/little, amplificadores operacionales, STM32F405 y sensores) y llamadas `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` de `src/catalog.cpp` (70 más). Conversor: `app/scripts/build-catalog.mjs <carpeta parts>` → `app/public/catalog/parts.json` (84 KB, 17 KB comprimido).
- Los nombres alternativos (alias) se pueden buscar: «LM2904» encuentra el LM358.
- Se carga al primer clic en «Catálogo» del esquema (nunca al arrancar: 84,6 KB, presupuesto 300). Se guarda en caché para uso sin conexión tras la primera apertura (`vite.config.ts`).
- Código: `core/catalog.ts`, `ui/CatalogPicker.tsx`, tipo de pieza `kind 'P'` (solo patillaje). Test: `scripts/test-catalog.ts`.
- La definición de la pieza (número y nombres de pines) se escribe en el `.dez`: el archivo se reabre sin el catálogo.

## Límites
- **No simuladas**: la simulación lo señala («pieza del catálogo, no simulada»). Los modelos de simulación de designElectronics no se reutilizan (`sim`/`simParams` ignorados: nuestro solucionador es distinto).
- **Solo esquema**: no en la placa de pruebas, no en el circuito impreso (sin huella), ausentes de la exportación a KiCad (contadas como «fuera de la biblioteca»).
- Dibujo genérico: encapsulado de dos columnas, pines numerados en orden; sin símbolo específico por pieza.
- No reutilizados: Uno, Nano, Mega, Raspberry Pi (dibujados con código específico en el origen), encapsulados BGA, las ~25 piezas básicas (`builtin.txt`).
- Las descripciones están en inglés (origen); solo se traducen las 3 cadenas de la interfaz (fr, en, de; pt/ar/sw recurren al inglés).
- Patillajes copiados tal cual del origen: hay que contrastarlos con las hojas de datos antes de fabricar un circuito.

## Posible continuación
Huellas de PCB y colocación en la placa para los DIP, símbolos por tipo (amplificador operacional, puerta lógica), modelos de simulación para las puertas 74xx.

Relacionado: [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
