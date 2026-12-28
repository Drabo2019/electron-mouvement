var e=`---
tags: [design, marque, en]
---
# Design and brand

Translation of [[08-Design-et-Marque]].

Name: **Electro-Labor** (double meaning: the movement of electrons and collective movement).

## Icon
\`brand/icon.svg\`: rounded square with a *Copper → Magenta* gradient, an electronic chip on a night background, turquoise tracks shaped like a tree (a nod to the baobab), a golden lightning bolt in the centre. Readable at 48 px, adaptable (Android adaptive icon, iOS 1024 px).

## Palette (tokens)
| Token | Light | Dark |
|---|---|---|
| \`--bg\` | #FFF8EF (sand) | #0B0F1A (night) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (copper) | #FF6B2C | #FF8A4C |
| \`--accent\` (turquoise) | #00B8A9 | #19E3D1 |
| \`--spark\` (gold) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | same, lightened |

Text contrast ≥ 4.5:1 (AA). Dark mode = automatic (\`prefers-color-scheme\`) + manual toggle.

## Languages (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2: Hausa, Wolof, Yorùbá, Lingala, Amharic.
- \`fr.json\`… files ≈ 8 KB each, loaded on demand.
- Strings without concatenation, plurals via \`Intl.PluralRules\`, numbers/units via \`Intl\`, CSS logical layouts (\`margin-inline\`) for RTL.

## Motion and tone
Short micro-animations (current flowing in the wires, an LED lighting up), disabled by \`prefers-reduced-motion\` and data-saver mode.

## Symbols
IEC (rectangle for the resistor) **by default**, the standard of French-speaking curricula; ANSI (zigzag) as an option in the header. Components and values (E12/E24, 1N4148, 2N2222…) are international; only the symbols differ.
`;export{e as default};