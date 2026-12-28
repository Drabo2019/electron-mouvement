var e=`---
tags: [sprint, formats, kicad, es]
---
# Sprint 3: importación de KiCad

Traducción de [[13-Sprint3-Import-KiCad]].

Código: \`app/src/import/\` (sexpr.ts, kicad.ts). Plugin \`import-kicad\` ≈ 3,3 KB gz, que se carga al abrir un \`.kicad_sch\`.

## Qué se lee (KiCad 6, 7, 8)
Símbolos (posición, rotación, espejo, unidad), geometría de los pines a partir de \`lib_symbols\`, cables, uniones, etiquetas locales/globales/jerárquicas, símbolos de alimentación.
**Conectividad**: cálculo geométrico (extremos de cable, pin o unión sobre un cable, nombres de etiquetas) y luego cadenas de cables de pin a pin.

## Correspondencias
R, C/CP, LED, D (Schottky, Zener aproximado), Battery/VDC → piezas simulables. \`GND\` → masa. Carriles \`+5V\`, \`+3V3\`, \`+12V\`… → se añade una fuente de tensión (se suponen VCC = 5 V, VDD = 3,3 V, con aviso). \`PWR_FLAG\` se ignora. Se lee la notación \`4k7\`.
La rotación se elige para que los pines caigan en el mismo sitio que en KiCad.

## Honestidad
Los componentes no admitidos (circuitos integrados, amplificadores operacionales, fuentes senoidales, conectores) se **ignoran con un aviso**: el circuito importado puede estar, pues, incompleto o no ser simulable.
Hojas jerárquicas ignoradas; los \`.sch\` de KiCad 5 no se leen; sin importación de PCB; todavía sin exportación a KiCad.

## Verificado
Archivo sintético (LED 14,9 mA, carril +5V, etiqueta, pieza desconocida, entradas hostiles, profundidad 20 000) e importación sin errores de dos esquemas reales de las demos de KiCad (rectificador, Sallen-Key): partes simulables importadas, las demás señaladas.
No hecho: prueba manual del botón de apertura en el navegador; EasyEDA, Eagle.

Ver [[06-Formats-EDA]].
`;export{e as default};