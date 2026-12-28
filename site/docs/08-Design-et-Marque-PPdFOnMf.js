var e=`---
tags: [design, marque]
---
# Design et marque

Nom : **Electro-Labor** (double sens : déplacement des électrons et mouvement collectif).

## Icône
\`brand/icon.svg\` : carré arrondi dégradé *Cuivre → Magenta*, puce électronique sur fond nuit, pistes turquoise en forme d'arbre (clin d'œil au baobab), éclair doré au centre. Lisible à 48 px, adaptable (Android adaptive icon, iOS 1024 px).

## Palette (tokens)
| Token | Clair | Sombre |
|---|---|---|
| \`--bg\` | #FFF8EF (sable) | #0B0F1A (nuit) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (cuivre) | #FF6B2C | #FF8A4C |
| \`--accent\` (turquoise) | #00B8A9 | #19E3D1 |
| \`--spark\` (or) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | idem éclairci |

Contraste texte ≥ 4,5:1 (AA). Mode sombre = automatique (\`prefers-color-scheme\`) + bascule manuelle.

## Langues (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2 : Hausa, Wolof, Yorùbá, Lingala, Amharique.
- Fichiers \`fr.json\`… ≈ 8 Ko chacun, chargés à la demande.
- Chaînes sans concaténation, pluriels via \`Intl.PluralRules\`, nombres/unités via \`Intl\`, dispositions logiques CSS (\`margin-inline\`) pour le RTL.

## Motion et ton
Micro-animations courtes (courant qui circule dans les fils, LED qui s'allume), désactivées par \`prefers-reduced-motion\` et mode économie de données.

## Symboles
CEI/IEC (rectangle pour la résistance) **par défaut**, norme des programmes francophones ; ANSI (zigzag) en option dans l'en-tête. Les composants et valeurs (E12/E24, 1N4148, 2N2222…) sont internationaux ; seuls les symboles diffèrent.
`;export{e as default};