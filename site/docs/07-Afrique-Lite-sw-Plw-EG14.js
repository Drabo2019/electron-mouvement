var e=`---
tags: [afrique, performance, formation, sw]
---
# Afrika-Nyepesi: usanifu kwa miunganisho dhaifu

Tafsiri ya [[07-Afrique-Lite]].

## Bajeti (hupimwa kwenye CI)
| Kipengele | Bajeti |
|---|---|
| Upakiaji wa kwanza (HTML+JS+CSS, gzip/brotli) | **≤ KB 300** |
| Kila programu-jalizi | ≤ MB 1.5 |
| Kifurushi cha vipuri vya msingi (vipingamizi, LED, 555, Arduino…) | ≤ KB 200 |
| APK ya Android (kifuko pekee) | ≤ MB 8 |
| Kumbukumbu | inaendeshwa kwenye Android 8 / RAM ya GB 2 |

## Mbinu
1. **PWA bila mtandao**: service worker, kila kitu hufanya kazi bila mtandao baada ya ziara ya 1.
2. **Hakuna CDN, hakuna fonti za wavuti za mbali**: fonti za mfumo + sehemu ndogo za OFL zilizowekwa ndani (Kilatini, Kiarabu).
3. **Hali ya kuokoa data**: huzima 3D, video, michoro inayosonga; ikoni za SVG; picha za WebP/AVIF.
4. **Usambazaji bila intaneti**: programu-jalizi/masomo/vifurushi vya \`.empack\` hushirikiwa kwa USB, Bluetooth, Nearby Share, au **QR** kwa saketi ndogo.
5. **Usawazishaji wa fursa**: foleni, upakuaji unaoendelezwa kwa vipande.
6. **Matumizi ya betri**: michoro ya fremu 30/sekunde, hakuna vitanzi visivyo na maana, mandhari ya giza halisi ya OLED (#000).
7. **Bei za ndani**: BOM kwa XOF/NGN/KES/GHS/MAD…, katalogi ya vipuri *vinavyopatikana kwenye masoko ya ndani* (huingizwa/kuhaririwa na jamii).

## Ufundishaji (mafunzo)
- **Hali ya mkufunzi**: mradi wa «mfano» + ukaguzi wa kiotomatiki (vigezo hai); mwanafunzi huona ✓/✗ moja kwa moja.
- **Njia**: LED → vipingamizi → 555 → Arduino → vihisi → jua → IoT.
- **Vifaa vya Afrika**: chaja ya jua, taa ya LED, kigunduzi cha unyevu wa udongo, kengele, mita ya nishati, relei ya GSM.
- **Hali ya darasa**: usafirishaji wa mazoezi kama PDF, majaribio bila mtandao, alama za ndani.
- **Lugha**: tazama [[08-Design-et-Marque]].
- Maudhui ya masomo chini ya leseni wazi (CC BY-SA) ili wakufunzi wengine wayarekebishe.

Tazama [[09-Roadmap]].
`;export{e as default};