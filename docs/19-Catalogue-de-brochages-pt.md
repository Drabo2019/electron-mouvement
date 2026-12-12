---
tags: [catalogue, designElectronics, licences, pt]
---
# Catálogo de disposições de pinos (12 de dezembro de 2026)

Tradução de [[19-Catalogue-de-brochages]].

## Feito
- **288 disposições de pinos** (chips, placas, sensores, ecrãs) importadas do designElectronics (MIT, © 2026 Nesara Hippla), creditadas em `public/licences.txt`.
- Fonte: `parts/*.txt` (218 blocos: lógica 74xx/4000/little, amplificadores operacionais, STM32F405 e sensores) e as chamadas `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` de `src/catalog.cpp` (mais 70). Conversor: `app/scripts/build-catalog.mjs <pasta parts>` → `app/public/catalog/parts.json` (84 KB, 17 KB comprimido).
- Os nomes alternativos (alias) são pesquisáveis: «LM2904» encontra o LM358.
- Carregado no primeiro clique em «Catálogo» do esquema (nunca no arranque: 84,6 KB, orçamento 300). Guardado em cache para uso sem ligação depois da primeira abertura (`vite.config.ts`).
- Código: `core/catalog.ts`, `ui/CatalogPicker.tsx`, tipo de peça `kind 'P'` (só disposição de pinos). Teste: `scripts/test-catalog.ts`.
- A definição da peça (número e nomes dos pinos) é escrita no `.dez`: o ficheiro reabre-se sem o catálogo.

## Limites
- **Não simuladas**: a simulação assinala-o («peça do catálogo, não simulada»). Os modelos de simulação do designElectronics não são reutilizados (`sim`/`simParams` ignorados: o nosso solucionador é diferente).
- **Só esquema**: não na breadboard, não no circuito impresso (sem pegada), ausentes da exportação KiCad (contadas como «fora da biblioteca»).
- Desenho genérico: encapsulamento de duas colunas, pinos numerados por ordem; sem símbolo específico por peça.
- Não reutilizados: Uno, Nano, Mega, Raspberry Pi (desenhados por código específico no projeto deles), encapsulamentos BGA, as ~25 peças de base (`builtin.txt`).
- As descrições estão em inglês (fonte); apenas as 3 cadeias da interface estão traduzidas (fr, en, de; pt/ar/sw recorrem ao inglês).
- Disposições de pinos copiadas tal e qual da fonte: confrontar com as folhas de dados antes de fabricar um circuito.

## Seguimento possível
Pegadas PCB e colocação na breadboard para os DIP, símbolos por tipo (amplificador operacional, porta lógica), modelos de simulação para as portas 74xx.

Relacionado: [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
