var e=`---
tags: [design, marque, pt]
---
# Design e marca

Tradução de [[08-Design-et-Marque]].

Nome: **Electro-Labor** (duplo sentido: o movimento dos eletrões e o movimento coletivo).

## Ícone
\`brand/icon.svg\`: quadrado arredondado com gradiente *Cobre → Magenta*, um chip eletrónico sobre fundo noite, pistas turquesa em forma de árvore (uma piscadela ao embondeiro), um raio dourado ao centro. Legível a 48 px, adaptável (ícone adaptável do Android, iOS 1024 px).

## Paleta (tokens)
| Token | Claro | Escuro |
|---|---|---|
| \`--bg\` | #FFF8EF (areia) | #0B0F1A (noite) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (cobre) | #FF6B2C | #FF8A4C |
| \`--accent\` (turquesa) | #00B8A9 | #19E3D1 |
| \`--spark\` (ouro) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | idem, aclarado |

Contraste do texto ≥ 4,5:1 (AA). Modo escuro = automático (\`prefers-color-scheme\`) + alternância manual.

## Idiomas (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2: Hausa, Wolof, Yorùbá, Lingala, Amárico.
- Ficheiros \`fr.json\`… ≈ 8 KB cada, carregados sob pedido.
- Cadeias sem concatenação, plurais via \`Intl.PluralRules\`, números/unidades via \`Intl\`, disposições lógicas em CSS (\`margin-inline\`) para o RTL.

## Movimento e tom
Microanimações curtas (corrente a circular nos fios, um LED que se acende), desativadas por \`prefers-reduced-motion\` e pelo modo de poupança de dados.

## Símbolos
IEC (retângulo para a resistência) **por defeito**, norma dos programas francófonos; ANSI (ziguezague) como opção no cabeçalho. Os componentes e valores (E12/E24, 1N4148, 2N2222…) são internacionais; só os símbolos diferem.
`;export{e as default};