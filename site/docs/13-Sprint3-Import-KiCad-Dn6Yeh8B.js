var e=`---
tags: [sprint, formats, kicad]
---
# Sprint 3 : import KiCad

Code : \`app/src/import/\` (sexpr.ts, kicad.ts). Plugin \`import-kicad\` ≈ 3,3 Ko gz, chargé à l'ouverture d'un \`.kicad_sch\`.

## Ce qui est lu (KiCad 6, 7, 8)
Symboles (position, rotation, miroir, unité), géométrie des broches depuis \`lib_symbols\`, fils, jonctions, étiquettes locales/globales/hiérarchiques, symboles d'alimentation.
**Connectivité** : calcul géométrique (extrémités de fils, broche ou jonction sur un fil, noms d'étiquettes), puis chaînes de fils broche à broche.

## Correspondances
R, C/CP, LED, D (Schottky, Zener approximée), Battery/VDC → pièces simulables. \`GND\` → masse. Rails \`+5V\`, \`+3V3\`, \`+12V\`… → source de tension ajoutée (VCC = 5 V, VDD = 3,3 V supposés, avec avertissement). \`PWR_FLAG\` ignoré. Notation \`4k7\` lue.
La rotation est choisie pour que les broches retombent au même endroit que dans KiCad.

## Honnêteté
Les composants non pris en charge (circuits intégrés, ampli-op, sources sinusoïdales, connecteurs) sont **ignorés avec un avertissement** : le circuit importé peut donc être incomplet ou non simulable.
Feuilles hiérarchiques ignorées ; \`.sch\` de KiCad 5 non lus ; pas d'import PCB ; pas encore d'export KiCad.

## Vérifié
Fichier synthétique (LED 14,9 mA, rail +5V, étiquette, pièce inconnue, entrées hostiles, profondeur 20 000), et import sans erreur de deux schémas réels des démos KiCad (redresseur, Sallen-Key) : parties simulables importées, les autres signalées.
Non fait : essai manuel du bouton d'ouverture dans le navigateur ; EasyEDA, Eagle.

Voir [[06-Formats-EDA]].
`;export{e as default};