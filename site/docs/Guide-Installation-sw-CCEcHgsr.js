var e=`---
tags: [guide, sw]
---
# Mwongozo wa usakinishaji

Tafsiri ya [[Guide-Installation]].

Electro-Labor ni programu ya wavuti inayoweza kusakinishwa (PWA): msimbo mmoja kwa kompyuta, Android na iPhone. Kwa toleo la Android (APK/AAB) na iOS (TestFlight), tazama [[Guide-Publication-Stores]].

> Anwani ya programu: **itajazwa baadaye** (bado hakuna mwenyeji wa umma, tazama sehemu C).

## A. Kuisakinisha kwenye kifaa

### Android (Chrome)
1. Fungua anwani ya programu kwenye Chrome.
2. Menyu ⋮ ▸ **Sakinisha programu** (au **Ongeza kwenye skrini ya kwanza**).
3. Ikoni inaonekana kwenye skrini ya kwanza; programu hufunguka bila upau wa anwani.

### iPhone / iPad (Safari pekee)
1. Fungua anwani kwenye **Safari** (si Chrome).
2. Kitufe cha Shiriki ▸ **Ongeza kwenye Skrini ya Kwanza**.
3. Mipaka: hakuna mlango wa USB kutoka kwenye kivinjari; tazama D.

### Kompyuta (Chrome au Edge)
Ikoni ya usakinishaji kwenye upau wa anwani, au menyu ▸ **Sakinisha Electro-Labor**. Firefox na Safari ya kompyuta hufungua programu lakini haiwasilishi kama imesakinishwa.

## B. Matumizi bila mtandao na masasisho
- Baada ya ziara ya kwanza, programu hufanya kazi bila muunganisho. MicroPython (uigaji) na orodha ya chipu hupakuliwa matumizi ya kwanza, kisha hubaki.
- Toleo jipya hugunduliwa kiotomatiki; bango hupendekeza kupakia upya.
- **Hali nyepesi (⚡)**: bila michoro inayosogea; ukurasa wa mwanzo unaonyesha ESP32 bapa badala ya mandhari ya 3D. Huwaka yenyewe kama kifaa kina GB 2 za kumbukumbu au chini, viini 2 au chini, au kama uokoaji wa data umeombwa. Kitufe cha ⚡ kina neno la mwisho na chaguo lake hukumbukwa.
- **Programu-jalizi**: *Moduli ▸ Leta .empack* (bila intaneti).

## C. Kuhifadhi programu mtandaoni (kwa anayeichapisha)
PWA inahitaji **HTTPS** (isipokuwa kwenye \`localhost\`) na mwenyeji wa faili tuli.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os inahitajika kama npm yako imewekwa os=linux
npm run build                       # huzalisha app/dist; hushindwa kama upakiaji wa kwanza unazidi KB 300 gz
\`\`\`
Weka yaliyomo ya \`app/dist\` kwenye mzizi wa mwenyeji wa faili tuli (build hutumia njia za kiasi: kijisanduku pia kinafaa). Hazina \`Drabo2019/Hardware-Tools\` ni **ya faragha**: ukurasa wa umma bado haujachaguliwa.

Kagua baada ya kuchapisha:
- \`manifest.webmanifest\` inajibu, ikiwa na ikoni za 192, 512 na maskable;
- ombi la «Sakinisha» linaonekana kwenye Android;
- programu inafunguka katika hali ya ndege baada ya ziara ya kwanza.

## D. Vifaa
| Kifaa | Bodi kwa USB | Bodi kwa Bluetooth |
|---|---|---|
| Kompyuta Chrome / Edge | ndiyo (Web Serial) | ndiyo (Web Bluetooth, huduma ya NUS) |
| Android Chrome | ndiyo, kwa kebo ya USB OTG | ndiyo |
| iPhone / iPad | hapana | hapana kutoka Safari (tazama [[Guide-Publication-Stores]]) |
| Firefox, Safari ya kompyuta | hapana | hapana |

- Kebo: kebo ya «kuchaji tu» haisafirishi data (sababu ya kwanza ya bodi kutotambuliwa).
- Viendeshi vya Windows: CH340 au CP210x kulingana na bodi.
- «Zugriff verweigert» / mlango unatumika: funga kichupo au programu nyingine iliyounganishwa na bodi, na ikibidi chomeka USB upya.

## E. Kuendeleza
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # seva ya maendeleo
npm test         # mantiki yote (uigaji, kuleta/kusafirisha, bodi, uigaji wa vifaa)
npm run build    # build + bajeti ya uzito
\`\`\`
Mahitaji: Node ≥ 20.

## F. Nyaraka (Obsidian)
Sakinisha Obsidian, **Fungua folda kama hazina** → \`Hardware-Tools/vault\`.
`;export{e as default};