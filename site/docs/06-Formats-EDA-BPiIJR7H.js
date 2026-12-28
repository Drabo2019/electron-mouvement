var e=`---
tags: [formats, eda]
---
# Compatibilité formats EDA

| Logiciel | Format | Accès | Plan |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (S-expressions texte, documentées) | Lecture + écriture | Import/export natif (priorité 1) |
| **EasyEDA** | JSON (std/pro) | Lecture + écriture | Import (priorité 1) ; pièces LCSC/JLCPCB |
| **Eagle** | \`.sch/.brd\` XML | Lecture | Import (priorité 2) ; KiCad sait déjà convertir |
| **Fritzing** | \`.fzz\` | Déjà lu par \`fritzing.cpp\` amont | Réutiliser la logique (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` binaires propriétaires | **Pas d'écriture** | Passer par formats ouverts : **Gerber/Excellon, ODB++, IPC-2581, netlist** |
| **SPICE** | \`.cir\`/\`.net\` | Lecture + écriture | Export (existe déjà amont) |
| **Gerber RS-274X + Excellon** | texte | Écriture | Priorité 1 (fab) |
| **STEP/glTF/STL** | 3D | Lecture | Modélisme, boîtiers |
| **BOM CSV** | texte | Écriture | Avec prix locaux |

Règle : le noyau garde un **modèle neutre** ; chaque format = un plugin import/export. On ne copie pas de code GPL (KiCad) : on lit la spécification du format.

Voir [[04-Architecture]].
`;export{e as default};