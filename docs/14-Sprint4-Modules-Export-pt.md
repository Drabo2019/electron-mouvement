---
tags: [sprint, modules, formats, pt]
---
# Sprint 4: módulos opcionais, EasyEDA, exportação KiCad, alemão

Tradução de [[14-Sprint4-Modules-Export]].

## Dois caminhos, consoante o acesso (internet ou hardware)
- **Incluídos por defeito**: importação KiCad (`.kicad_sch`) e **exportação KiCad** (carregadas sob pedido, ~0 KB no arranque).
- **Opcional**: **importação EasyEDA** (JSON Standard), ~11 KB. Duas formas de a obter: *descarregar* (internet) ou *instalar a partir de um ficheiro* `.empack` recebido por USB, Bluetooth ou mensagens. Separador **Módulos**.
- Segurança: o manifesto indica a impressão digital SHA-256 de cada módulo; um ficheiro cuja impressão não corresponda é recusado. Armazenamento: Cache Storage (`em-modules-v1`), carregamento por `import()` de um blob.
- Um módulo pode ser **reexportado** para ser partilhado sem ligação.

## Exportação KiCad
`app/src/export/kicad.ts`: escreve um `.kicad_sch` (formato KiCad 8) com os seus próprios símbolos incorporados (biblioteca «EM»), fios, junções, referências. Verificado: ida e volta exportação → importação → mesma conectividade (`test-kicad-export.ts`) e carregamento + ERC pelo `kicad-cli` 10 (0 erros; aviso esperado: biblioteca «EM» ausente da configuração, os símbolos estão incorporados).

## Importação EasyEDA
`app/src/modules/easyeda.ts`: cadeias `LIB~`, `W~`, `J~`, `F~`, `O~`; peças reconhecidas por prefixo SPICE / designador; avisos para peças ignoradas, polaridade assumida, etiquetas de rede não lidas. Validado num projeto real (4 peças importadas, 17 ignoradas).

## Alemão
`de.ts` tipado como `typeof en`: uma chave em falta quebra a compilação.

## Não feito (com honestidade)
- **Gerber**: sem editor de circuito impresso, logo nada a exportar; adiado enquanto a PCB não existir. Ver [[09-Roadmap]].
- Exportação limitada aos 6 tipos de peças da biblioteca; EasyEDA Pro e Eagle/Altium não lidos.
- Os `.empack` não são assinados (apenas com hash): integridade, não autenticidade.
