---
tags: [sprint, modules, formats, sw]
---
# Sprint 4: moduli za hiari, EasyEDA, usafirishaji wa KiCad, Kijerumani

Tafsiri ya [[14-Sprint4-Modules-Export]].

## Njia mbili, kulingana na ufikiaji (intaneti au vifaa)
- **Imejumuishwa kwa chaguo-msingi**: kuleta KiCad (`.kicad_sch`) na **usafirishaji wa KiCad** (hupakiwa inapohitajika, ~KB 0 wakati wa kuanza).
- **Hiari**: **kuleta EasyEDA** (JSON ya Standard), ~KB 11. Njia mbili za kuipata: *kupakua* (intaneti) au *kusakinisha kutoka faili* la `.empack` lililopokelewa kwa USB, Bluetooth au ujumbe. Kichupo cha **Moduli**.
- Usalama: manifest hutoa alama ya vidole ya SHA-256 ya kila moduli; faili ambalo alama yake hailingani hukataliwa. Hifadhi: Cache Storage (`em-modules-v1`), kupakia kwa `import()` ya blob.
- Moduli inaweza **kusafirishwa upya** ili ishirikiwe bila mtandao.

## Usafirishaji wa KiCad
`app/src/export/kicad.ts`: huandika `.kicad_sch` (muundo wa KiCad 8) pamoja na alama zake zilizowekwa ndani (maktaba ya «EM»), waya, makutano, marejeo. Imehakikiwa: kwenda na kurudi usafirishaji → kuleta → muunganiko ule ule (`test-kicad-export.ts`) na kupakia + ERC na `kicad-cli` 10 (makosa 0; onyo linalotarajiwa: maktaba ya «EM» haipo kwenye usanidi, alama zimewekwa ndani).

## Kuleta EasyEDA
`app/src/modules/easyeda.ts`: nyuzi `LIB~`, `W~`, `J~`, `F~`, `O~`; vipuri hutambuliwa kwa kiambishi awali cha SPICE / kitambulisho; maonyo kwa vipuri vilivyopuuzwa, ncha zilizodhaniwa, lebo za mtandao zisizosomwa. Imethibitishwa kwenye mradi halisi (vipuri 4 vimeletwa, 17 vimepuuzwa).

## Kijerumani
`de.ts` imeandikwa kwa aina `typeof en`: ufunguo unaokosekana huvunja ukusanyaji.

## Haikufanywa (kwa uaminifu)
- **Gerber**: hakuna kihariri cha saketi iliyochapishwa, kwa hivyo hakuna cha kusafirisha; imeahirishwa hadi PCB iwepo. Tazama [[09-Roadmap]].
- Usafirishaji umewekewa aina 6 za vipuri vya maktaba; EasyEDA Pro na Eagle/Altium hazisomwi.
- Faili za `.empack` hazijasainiwa (zimewekewa hash tu): uadilifu, si uhalisi.
