var e=`---
tags: [formats, eda, de]
---
# Kompatibilität der EDA-Formate

Übersetzung von [[06-Formats-EDA]].

| Software | Format | Zugriff | Plan |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (Text-S-Expressions, dokumentiert) | Lesen + Schreiben | Nativer Import/Export (Priorität 1) |
| **EasyEDA** | JSON (std/pro) | Lesen + Schreiben | Import (Priorität 1); LCSC/JLCPCB-Bauteile |
| **Eagle** | \`.sch/.brd\` XML | Lesen | Import (Priorität 2); KiCad kann bereits konvertieren |
| **Fritzing** | \`.fzz\` | Bereits von \`fritzing.cpp\` im Upstream gelesen | Die Logik wiederverwenden (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` proprietäre Binärformate | **Kein Schreiben** | Über offene Formate gehen: **Gerber/Excellon, ODB++, IPC-2581, Netzliste** |
| **SPICE** | \`.cir\`/\`.net\` | Lesen + Schreiben | Export (gibt es im Upstream schon) |
| **Gerber RS-274X + Excellon** | Text | Schreiben | Priorität 1 (Fertigung) |
| **STEP/glTF/STL** | 3D | Lesen | Modellbau, Gehäuse |
| **BOM CSV** | Text | Schreiben | Mit lokalen Preisen |

Regel: Der Kern behält ein **neutrales Modell**; jedes Format = ein Import-/Export-Plugin. GPL-Code (KiCad) wird nicht kopiert: Wir lesen die Formatspezifikation.

Siehe [[04-Architecture]].
`;export{e as default};