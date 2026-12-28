var e=`---
tags: [formats, eda, pt]
---
# Compatibilidade de formatos EDA

Tradução de [[06-Formats-EDA]].

| Programa | Formato | Acesso | Plano |
|---|---|---|---|
| **KiCad** | \`.kicad_sch\`, \`.kicad_pcb\` (S-expressions em texto, documentadas) | Leitura + escrita | Importação/exportação nativa (prioridade 1) |
| **EasyEDA** | JSON (std/pro) | Leitura + escrita | Importação (prioridade 1); peças LCSC/JLCPCB |
| **Eagle** | \`.sch/.brd\` XML | Leitura | Importação (prioridade 2); o KiCad já sabe converter |
| **Fritzing** | \`.fzz\` | Já lido pelo \`fritzing.cpp\` do original | Reutilizar a lógica (MIT) |
| **Altium** | \`.SchDoc/.PcbDoc\` binários proprietários | **Sem escrita** | Passar por formatos abertos: **Gerber/Excellon, ODB++, IPC-2581, netlist** |
| **SPICE** | \`.cir\`/\`.net\` | Leitura + escrita | Exportação (já existe no original) |
| **Gerber RS-274X + Excellon** | texto | Escrita | Prioridade 1 (fabrico) |
| **STEP/glTF/STL** | 3D | Leitura | Maquetização, caixas |
| **BOM CSV** | texto | Escrita | Com preços locais |

Regra: o núcleo mantém um **modelo neutro**; cada formato = um plugin de importação/exportação. Não copiamos código GPL (KiCad): lemos a especificação do formato.

Ver [[04-Architecture]].
`;export{e as default};