var e=`---
tags: [analyse, sw]
---
# Uchambuzi wa vyanzo

Tafsiri ya [[02-Analyse-sources]].

## 1. designElectronics (msingi wa kiufundi)
- **Ni nini**: kibunifu kilichounganishwa cha breadboard ↔ mchoro ↔ PCB, uigaji wa moja kwa moja (555, LED, mita), michoro ya Arduino/ESP32 inayotekelezwa mstari kwa mstari, kielekezi otomatiki, DRC, usafirishaji hadi Gerber/SVG/BOM/netlist/SPICE.
- **Teknolojia**: C++17 + SDL3 pekee (takriban MB 1.8 za vyanzo vya \`src/\`), Windows/macOS/Linux, Android/iOS (folda ya \`platform/\`), **wavuti kupitia WebAssembly** (\`docs/app\`).
- **Faili \`.dez\`**: JSON v3, vizio vya mils, **huweka ndani ufafanuzi wa vipuri** → kushiriki bila mtandao kwa USB/gumzo. Bora kwa Afrika.
- **Moduli zenye thamani kubwa**: \`sim.cpp\`, \`ngspice_backend\`, \`router.cpp\`, \`drc.cpp\`, \`export.cpp\`, \`fritzing.cpp\` (kuleta Fritzing), \`arduino.cpp\`, \`mcp.cpp\` (seva ya MCP: inaweza kuendeshwa na AI), \`partmodels\` (\`.dezpart\`), vigezo hai (\`check_specs\` na uvumilivu).
- **Nguvu**: MIT, simu, bila mtandao, tayari inaweza kupanuliwa (vipuri vya \`.txt\`, miundo ya vipuri).
- **Mipaka kwa hali yetu**: si React; kiolesura kinachorwa na SDL (hakuna DOM → ufikivu, i18n ya RTL, fonti za Kiafrika, IME ni vigumu); hakuna daraja la vifaa (serial/USB/BLE/SCPI); hakuna kuleta KiCad/EasyEDA/Eagle (Fritzing pekee); hakuna 3D; lugha chache.

## 2. Robotics Lab (msukumo wa kufundishia, **bila kutumia tena msimbo**)
- Bodi 8 (aina ya Uno…) katika **3D ya three.js**: kuzungusha, lebo, «tafuta kipuri», kutenganisha/kuchomelea kwa kuigwa, meza ya kazi yenye waya pini hadi pini, kazi zinazoongozwa, jaribio, jedwali la kulinganisha (bei, mantiki ya V 3.3/5).
- **Mawazo yaliyobaki**: «Meet the board», ukusanyaji unaoongozwa, kazi, ulinganisho wa bei/mantiki, tuli 100 % na nyepesi (three.js imejumuishwa).
- Njia za hash (\`#uno\`) → tunahifadhi **viungo vya moja kwa moja** kwa kila bodi/somo.

## 3. Video «Websites are Goldmines for Electronics Engineers»
Orodha ya tovuti muhimu (katalogi za vipuri, vigezo vya kuigiza, zana za PCB). Tunaitumia kama **orodha ya kazi za miunganisho** (utafutaji wa vijenzi, karatasi za data) baada ya kuhakiki masharti ya matumizi/API ya kila moja.

## Muhtasari
| Hitaji la mtumiaji | designElectronics | Robotics Lab | Cha kujenga |
|---|---|---|---|
| Uigaji wa saketi | ✅ | ◐ | kupanua |
| Mchoro/PCB | ✅ | ❌ | kuleta/kusafirisha EDA |
| 3D / kutengeneza mifano | ❌ | ✅ (wazo) | three.js inapohitajika |
| Vifaa halisi | ❌ | ❌ | **daraja la vifaa** |
| React Android/iOS/Wavuti | ❌ | ❌ | **kifuko cha Capacitor** |
| Nyepesi/bila mtandao | ✅ | ✅ | bajeti kali |
| i18n / giza | ◐ | ◐ | kamili |

Tazama [[03-Propositions]].
`;export{e as default};