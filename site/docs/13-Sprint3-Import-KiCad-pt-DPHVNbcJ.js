var e=`---
tags: [sprint, formats, kicad, pt]
---
# Sprint 3: importação KiCad

Tradução de [[13-Sprint3-Import-KiCad]].

Código: \`app/src/import/\` (sexpr.ts, kicad.ts). Plugin \`import-kicad\` ≈ 3,3 KB gz, carregado ao abrir um \`.kicad_sch\`.

## O que é lido (KiCad 6, 7, 8)
Símbolos (posição, rotação, espelho, unidade), geometria dos pinos a partir de \`lib_symbols\`, fios, junções, etiquetas locais/globais/hierárquicas, símbolos de alimentação.
**Conectividade**: cálculo geométrico (extremidades de fios, pino ou junção sobre um fio, nomes de etiquetas), depois cadeias de fios pino a pino.

## Correspondências
R, C/CP, LED, D (Schottky, Zener aproximado), Battery/VDC → peças simuláveis. \`GND\` → massa. Carris \`+5V\`, \`+3V3\`, \`+12V\`… → é acrescentada uma fonte de tensão (VCC = 5 V, VDD = 3,3 V assumidos, com aviso). \`PWR_FLAG\` ignorado. Notação \`4k7\` lida.
A rotação é escolhida para que os pinos caiam no mesmo sítio que no KiCad.

## Honestidade
Os componentes não suportados (circuitos integrados, amplificadores operacionais, fontes sinusoidais, conectores) são **ignorados com um aviso**: o circuito importado pode portanto estar incompleto ou não ser simulável.
Folhas hierárquicas ignoradas; \`.sch\` do KiCad 5 não lidos; sem importação de PCB; ainda sem exportação KiCad.

## Verificado
Ficheiro sintético (LED 14,9 mA, carril +5V, etiqueta, peça desconhecida, entradas hostis, profundidade 20 000), e importação sem erros de dois esquemas reais das demonstrações do KiCad (retificador, Sallen-Key): partes simuláveis importadas, as outras assinaladas.
Não feito: ensaio manual do botão de abertura no navegador; EasyEDA, Eagle.

Ver [[06-Formats-EDA]].
`;export{e as default};