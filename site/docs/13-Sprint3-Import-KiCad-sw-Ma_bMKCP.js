var e=`---
tags: [sprint, formats, kicad, sw]
---
# Sprint 3: kuleta KiCad

Tafsiri ya [[13-Sprint3-Import-KiCad]].

Msimbo: \`app/src/import/\` (sexpr.ts, kicad.ts). Programu-jalizi \`import-kicad\` ≈ KB 3.3 gz, hupakiwa \`.kicad_sch\` inapofunguliwa.

## Kinachosomwa (KiCad 6, 7, 8)
Alama (nafasi, mzunguko, kioo, kitengo), jiometri ya pini kutoka \`lib_symbols\`, waya, makutano, lebo za ndani/za jumla/za kihierarkia, alama za umeme.
**Muunganiko**: hesabu ya kijiometri (ncha za waya, pini au makutano kwenye waya, majina ya lebo), kisha minyororo ya waya pini hadi pini.

## Ulinganifu
R, C/CP, LED, D (Schottky, Zener kwa makadirio), Battery/VDC → vipuri vinavyoweza kuigwa. \`GND\` → ardhi. Reli \`+5V\`, \`+3V3\`, \`+12V\`… → chanzo cha volti huongezwa (VCC = V 5, VDD = V 3.3 hudhaniwa, kwa onyo). \`PWR_FLAG\` hupuuzwa. Nukuu \`4k7\` husomwa.
Mzunguko huchaguliwa ili pini zitue mahali pale pale kama kwenye KiCad.

## Uaminifu
Vijenzi visivyoungwa mkono (saketi zilizounganishwa, vikuza-uendeshaji, vyanzo vya sine, viunganishi) **hupuuzwa kwa onyo**: mzunguko ulioletwa kwa hivyo unaweza kuwa pungufu au usioigika.
Karatasi za kihierarkia hupuuzwa; \`.sch\` za KiCad 5 hazisomwi; hakuna kuleta PCB; bado hakuna usafirishaji wa KiCad.

## Imehakikiwa
Faili bandia (LED mA 14.9, reli ya +5V, lebo, kipuri kisichojulikana, ingizo la uhasama, kina 20,000), na kuleta bila makosa michoro miwili halisi kutoka maonyesho ya KiCad (kirekebishaji, Sallen-Key): sehemu zinazoigika zimeletwa, zingine zimeonyeshwa.
Haikufanywa: jaribio la mkono la kitufe cha kufungua kwenye kivinjari; EasyEDA, Eagle.

Tazama [[06-Formats-EDA]].
`;export{e as default};