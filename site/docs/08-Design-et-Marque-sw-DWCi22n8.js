var e=`---
tags: [design, marque, sw]
---
# Muundo na chapa

Tafsiri ya [[08-Design-et-Marque]].

Jina: **Electro-Labor** (maana mbili: mwendo wa elektroni na harakati ya pamoja).

## Ikoni
\`brand/icon.svg\`: mraba wenye pembe za mviringo wenye mchanganyiko wa rangi *Shaba → Magenta*, chipu ya elektroniki juu ya mandhari ya usiku, njia za turquoise zenye umbo la mti (heshima kwa mbuyu), radi ya dhahabu katikati. Inasomeka kwa px 48, inayoweza kurekebishwa (ikoni inayojirekebisha ya Android, iOS px 1024).

## Palette (tokens)
| Tokeni | Nuru | Giza |
|---|---|---|
| \`--bg\` | #FFF8EF (mchanga) | #0B0F1A (usiku) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (shaba) | #FF6B2C | #FF8A4C |
| \`--accent\` (turquoise) | #00B8A9 | #19E3D1 |
| \`--spark\` (dhahabu) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | sawa, zilizong'arishwa |

Utofautishaji wa maandishi ≥ 4.5:1 (AA). Hali ya giza = otomatiki (\`prefers-color-scheme\`) + kibadilishaji cha mkono.

## Lugha (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2: Kihausa, Kiwolof, Kiyoruba, Kilingala, Kiamhari.
- Faili \`fr.json\`… ≈ KB 8 kila moja, hupakiwa inapohitajika.
- Maandishi bila kuunganisha, wingi kupitia \`Intl.PluralRules\`, namba/vizio kupitia \`Intl\`, mipangilio ya kimantiki ya CSS (\`margin-inline\`) kwa RTL.

## Mwendo na sauti
Michoro midogo mifupi (mkondo unaotiririka kwenye waya, LED inayowaka), huzimwa na \`prefers-reduced-motion\` na hali ya kuokoa data.

## Alama
IEC (mstatili kwa kipingamizi) **kwa chaguo-msingi**, kiwango cha mitaala ya nchi zinazozungumza Kifaransa; ANSI (zigzagi) kama chaguo kwenye kichwa. Vijenzi na thamani (E12/E24, 1N4148, 2N2222…) ni vya kimataifa; alama pekee ndizo hutofautiana.
`;export{e as default};