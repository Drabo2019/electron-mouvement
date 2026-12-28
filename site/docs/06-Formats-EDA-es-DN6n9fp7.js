var e=`---
tags: [formats, eda, es]
---
# Compatibilidad de formatos EDA

Traducción de [[06-Formats-EDA]].

| Programa | Formato | Acceso | Plan |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (S-expresiones de texto, documentadas) | Lectura + escritura | Importación/exportación nativa (prioridad 1) |
| **EasyEDA** | JSON (std/pro) | Lectura + escritura | Importación (prioridad 1); piezas LCSC/JLCPCB |
| **Eagle** | \`.sch/.brd\` XML | Lectura | Importación (prioridad 2); KiCad ya sabe convertir |
| **Fritzing** | \`.fzz\` | Ya lo lee \`fritzing.cpp\` de origen | Reutilizar la lógica (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` binarios propietarios | **Sin escritura** | Pasar por formatos abiertos: **Gerber/Excellon, ODB++, IPC-2581, netlist** |
| **SPICE** | \`.cir\`/\`.net\` | Lectura + escritura | Exportación (ya existe en origen) |
| **Gerber RS-274X + Excellon** | texto | Escritura | Prioridad 1 (fabricación) |
| **STEP/glTF/STL** | 3D | Lectura | Modelismo, cajas |
| **BOM CSV** | texto | Escritura | Con precios locales |

Regla: el núcleo mantiene un **modelo neutro**; cada formato = un plugin de importación/exportación. No se copia código GPL (KiCad): se lee la especificación del formato.

Ver [[04-Architecture]].
`;export{e as default};