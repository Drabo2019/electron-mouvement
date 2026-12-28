var e=`---
tags: [formats, eda, sw]
---
# Upatanifu wa miundo ya EDA

Tafsiri ya [[06-Formats-EDA]].

| Programu | Muundo | Ufikiaji | Mpango |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (S-expressions za maandishi, zilizoandikwa) | Kusoma + kuandika | Kuleta/kusafirisha kwa asili (kipaumbele 1) |
| **EasyEDA** | JSON (std/pro) | Kusoma + kuandika | Kuleta (kipaumbele 1); vipuri vya LCSC/JLCPCB |
| **Eagle** | \`.sch/.brd\` XML | Kusoma | Kuleta (kipaumbele 2); KiCad tayari inaweza kubadilisha |
| **Fritzing** | \`.fzz\` | Tayari inasomwa na \`fritzing.cpp\` ya chanzo cha awali | Tumia tena mantiki (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` binari za umiliki | **Hakuna kuandika** | Pitia miundo wazi: **Gerber/Excellon, ODB++, IPC-2581, netlist** |
| **SPICE** | \`.cir\`/\`.net\` | Kusoma + kuandika | Kusafirisha (tayari ipo kwenye chanzo cha awali) |
| **Gerber RS-274X + Excellon** | maandishi | Kuandika | Kipaumbele 1 (utengenezaji) |
| **STEP/glTF/STL** | 3D | Kusoma | Kutengeneza mifano, makasha |
| **BOM CSV** | maandishi | Kuandika | Pamoja na bei za ndani |

Kanuni: kiini huhifadhi **kielelezo kisichoegemea upande**; kila muundo = programu-jalizi ya kuleta/kusafirisha. Hatunakili msimbo wa GPL (KiCad): tunasoma vipimo vya muundo.

Tazama [[04-Architecture]].
`;export{e as default};