var e=`---
tags: [design, marque, de]
---
# Design und Marke

Übersetzung von [[08-Design-et-Marque]].

Name: **Electro-Labor** (doppelte Bedeutung: Bewegung der Elektronen und gemeinsame Bewegung).

## Symbol
\`brand/icon.svg\`: abgerundetes Quadrat mit Verlauf *Kupfer → Magenta*, ein Elektronikchip auf nachtblauem Grund, türkisfarbene Leiterbahnen in Baumform (ein Seitenhieb auf den Baobab), ein goldener Blitz in der Mitte. Bei 48 px lesbar, anpassbar (Android Adaptive Icon, iOS 1024 px).

## Palette (Tokens)
| Token | Hell | Dunkel |
|---|---|---|
| \`--bg\` | #FFF8EF (Sand) | #0B0F1A (Nacht) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (Kupfer) | #FF6B2C | #FF8A4C |
| \`--accent\` (Türkis) | #00B8A9 | #19E3D1 |
| \`--spark\` (Gold) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | gleich, aufgehellt |

Textkontrast ≥ 4,5:1 (AA). Dunkelmodus = automatisch (\`prefers-color-scheme\`) + manueller Schalter.

## Sprachen (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2: Hausa, Wolof, Yorùbá, Lingala, Amharisch.
- Dateien \`fr.json\` … ≈ 8 KB je Stück, bei Bedarf geladen.
- Zeichenketten ohne Verkettung, Plurale über \`Intl.PluralRules\`, Zahlen/Einheiten über \`Intl\`, logische CSS-Layouts (\`margin-inline\`) für RTL.

## Bewegung und Ton
Kurze Mikro-Animationen (Strom, der in den Leitungen fließt, eine LED, die aufleuchtet), abgeschaltet durch \`prefers-reduced-motion\` und den Datensparmodus.

## Symbole
IEC (Rechteck für den Widerstand) **als Standard**, die Norm der französischsprachigen Lehrpläne; ANSI (Zickzack) als Option in der Kopfzeile. Bauteile und Werte (E12/E24, 1N4148, 2N2222 …) sind international; nur die Symbole unterscheiden sich.
`;export{e as default};