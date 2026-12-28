var e=`---
tags: [formats, eda, en]
---
# EDA format compatibility

Translation of [[06-Formats-EDA]].

| Software | Format | Access | Plan |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (text S-expressions, documented) | Read + write | Native import/export (priority 1) |
| **EasyEDA** | JSON (std/pro) | Read + write | Import (priority 1); LCSC/JLCPCB parts |
| **Eagle** | \`.sch/.brd\` XML | Read | Import (priority 2); KiCad can already convert |
| **Fritzing** | \`.fzz\` | Already read by upstream's \`fritzing.cpp\` | Reuse the logic (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` proprietary binaries | **No writing** | Go through open formats: **Gerber/Excellon, ODB++, IPC-2581, netlist** |
| **SPICE** | \`.cir\`/\`.net\` | Read + write | Export (already exists upstream) |
| **Gerber RS-274X + Excellon** | text | Write | Priority 1 (fab) |
| **STEP/glTF/STL** | 3D | Read | Modelling, enclosures |
| **BOM CSV** | text | Write | With local prices |

Rule: the core keeps a **neutral model**; each format = an import/export plugin. We do not copy GPL code (KiCad): we read the format specification.

See [[04-Architecture]].
`;export{e as default};