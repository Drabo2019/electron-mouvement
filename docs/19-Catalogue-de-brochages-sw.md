---
tags: [catalogue, designElectronics, licences, sw]
---
# Katalogi ya mpangilio wa pini (tarehe 12 Desemba 2026)

Tafsiri ya [[19-Catalogue-de-brochages]].

## Yaliyofanywa
- **Mpangilio wa pini 288** (chipu, bodi, vihisi, skrini) zilizoletwa kutoka designElectronics (MIT, © 2026 Nesara Hippla), zimetajwa kwenye `public/licences.txt`.
- Chanzo: `parts/*.txt` (vizuizi 218: mantiki 74xx/4000/little, vikuza-uendeshaji, STM32F405 na vihisi) na miito ya `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` ya `src/catalog.cpp` (70 zaidi). Kibadilishaji: `app/scripts/build-catalog.mjs <folda ya parts>` → `app/public/catalog/parts.json` (KB 84, KB 17 ikibanwa).
- Majina mbadala (alias) yanatafutika: «LM2904» hupata LM358.
- Hupakiwa kwa mbofyo wa kwanza kwenye «Katalogi» ya mchoro (kamwe wakati wa kuanza: KB 84.6, bajeti 300). Huhifadhiwa kwenye akiba kwa matumizi bila mtandao baada ya kufungua mara ya kwanza (`vite.config.ts`).
- Msimbo: `core/catalog.ts`, `ui/CatalogPicker.tsx`, aina ya kipuri `kind 'P'` (mpangilio wa pini pekee). Jaribio: `scripts/test-catalog.ts`.
- Ufafanuzi wa kipuri (namba na majina ya pini) huandikwa kwenye `.dez`: faili hufunguka tena bila katalogi.

## Mipaka
- **Haziigwi**: uigaji huonyesha hilo («kipuri cha katalogi, hakiigwi»). Vielelezo vya uigaji vya designElectronics havitumiki (`sim`/`simParams` hupuuzwa: kitatuzi chetu ni tofauti).
- **Mchoro pekee**: si kwenye breadboard, si kwenye saketi iliyochapishwa (hakuna footprint), hazipo kwenye usafirishaji wa KiCad (huhesabiwa «nje ya maktaba»).
- Mchoro wa jumla: kifurushi cha safu wima mbili, pini zilizohesabiwa kwa mpangilio; hakuna alama maalum kwa kila kipuri.
- Havikuchukuliwa: Uno, Nano, Mega, Raspberry Pi (huchorwa kwa msimbo maalum kwao), vifurushi vya BGA, vipuri ~25 vya msingi (`builtin.txt`).
- Maelezo ni kwa Kiingereza (chanzo); nyuzi 3 pekee za kiolesura zimetafsiriwa (fr, en, de; pt/ar/sw hurudi kwenye Kiingereza).
- Mpangilio wa pini umenakiliwa kama ulivyo kutoka chanzo: ulinganishe na karatasi za data kabla ya kutengeneza saketi.

## Hatua zinazowezekana
Footprint za PCB na uwekaji kwenye breadboard kwa DIP, alama kwa kila aina (kikuza-uendeshaji, lango la mantiki), vielelezo vya uigaji kwa malango ya 74xx.

Inahusiana: [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
