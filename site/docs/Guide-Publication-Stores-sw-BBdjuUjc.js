var e=`---
tags: [guide, m6, sw]
---
# Mwongozo wa uchapishaji: Android, iOS, PWA

Tafsiri ya [[Guide-Publication-Stores]].

> **Hali ya tarehe 12/12/2026: hakuna kati ya yafuatayo lililotekelezwa kuanzia mwanzo hadi mwisho.** PWA pekee iko tayari ([[09-Roadmap]], «Hali ya M6»). SDK ya Android haijasakinishwa kwenye kituo cha kazi, hakuna Mac wala akaunti ya Apple, na hakuna kifaa cha daraja la chini kilichotumika kujaribu. Amri zilizo hapa chini zinapaswa kuthibitishwa kwenye jaribio la kwanza; tofauti zitaandikwa hapa.

## 1. Kuchagua njia
| Njia | Vifaa vinavyohitajika | USB / Bluetooth kutoka kwenye programu | Gharama |
|---|---|---|---|
| **PWA** (kiungo) | hakuna | ndiyo kwenye kompyuta na Android Chrome | mwenyeji wa faili tuli |
| **Android, kifuniko cha Chrome (TWA)** | anwani ya HTTPS ya umma | ndiyo (Chrome ndiyo inayoendesha) | $25 mara moja (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **hapana, kwa tunavyojua**: WebView haitoi Web Serial wala Web Bluetooth, programu-jalizi asilia zingehitajika (kuthibitishwa kwenye kifaa) | $25 mara moja |
| **iOS** | Mac + Xcode, akaunti ya Apple | hapana kutoka kwenye kivinjari; programu-jalizi asilia ya BLE inapaswa kupangwa | $99 kwa mwaka |

Pendekezo: **PWA kwanza**, kisha **TWA** kwa Android. Capacitor inafaa tu kama kazi asilia zinahitajika (programu-jalizi za BLE au USB). [[Guide-Installation]] ya awali ilipendekeza Capacitor bila kutaja kikomo hiki.

## 2. Mahitaji ya pamoja
1. PWA imehifadhiwa kwenye HTTPS (tazama [[Guide-Installation]], sehemu C).
2. \`npm run build\` inapita (bajeti ≤ KB 300 gz) na \`npm test\` inapita.
3. Ikoni za PNG 192, 512 na maskable zipo (imekamilika).
4. Kitambulisho cha programu: \`app.electronmouvement\` (kuthibitishwa, hakiwezi kubadilishwa baada ya kuchapisha).

## 3. Android, kifuniko cha Chrome (TWA) kwa Bubblewrap
Mahitaji: Node ≥ 20, Java 17 au zaidi (Java 24 ipo kwenye kituo cha kazi), SDK ya Android (Bubblewrap inaweza kuipakua).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<anwani>/manifest.webmanifest
bubblewrap build        # huzalisha app-release-bundle.aab na app-release-signed.apk
\`\`\`
1. Bubblewrap huunda **ufunguo wa kusaini**: uhifadhi nje ya hazina (usiutume kamwe kwa commit); ukiupoteza hakuna sasisho litakalowezekana.
2. Unganisha programu na tovuti: chapisha \`/.well-known/assetlinks.json\` yenye alama ya vidole ya SHA-256 ya ufunguo (Bubblewrap huionyesha). Bila faili hii, upau wa anwani wa Chrome unabaki kuonekana.
3. Jaribu \`.apk\` iliyosainiwa kwenye simu (sehemu ya 6), kisha tuma \`.aab\` kwa Google Play.

## 4. Android, Capacitor (kama kazi asilia zinahitajika)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio: Build ▸ Generate Signed Bundle / APK
\`\`\`
- Programu inakuwa ndani ya WebView: **kagua kwanza** kama daraja la serial na Bluetooth linafanya kazi. Kama halifanyi, ongeza programu-jalizi asilia kabla ya kuchapisha.
- Service worker: hufanya kazi kwenye WebView kupitia \`https://\`; kwa mpangilio wa \`capacitor://\` inapaswa kuthibitishwa.

## 5. iOS (TestFlight)
Mac yenye Xcode na akaunti ya Apple Developer ($99 kwa mwaka) ni lazima.
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode: Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight: ongeza wajaribu (hadi 10,000) kwa barua pepe au kiungo cha umma; toleo la kwanza hupitia ukaguzi wa Apple.
- Bila Mac: baki kwenye PWA («Ongeza kwenye Skrini ya Kwanza»). Kikomo: hakuna ufikiaji wa USB wala Bluetooth kutoka Safari.
- Apple wakati mwingine hukataa programu ambazo ni tovuti iliyofungashwa tu: panga angalau kazi moja asilia au ya bila mtandao iliyoandikwa.

## 6. Jaribio kwenye kifaa cha daraja la chini (kigezo cha uthibitisho wa M6)
Kifaa kinacholengwa: Android yenye GB 2 za kumbukumbu au chini.
- [ ] Usakinishaji kutoka kwenye kiungo (PWA) au kutoka \`.apk\`, ukubwa wa usakinishaji umeandikwa.
- [ ] Kuwasha kwa mara ya kwanza kwenye 4G dhaifu: muda hadi maandishi na vitufe vitumike.
- [ ] **Hali nyepesi huwaka yenyewe** (⚡ imetiwa alama) na ukurasa wa mwanzo unaonyesha ESP32 bapa.
- [ ] Hali ya ndege baada ya ziara ya kwanza: programu inafunguka na mzunguko rahisi unaweza kuigwa.
- [ ] Bodi ya ESP32 imeunganishwa kwa OTG: imetambuliwa, kifuatiliaji cha serial na kutuma programu.
- [ ] Fungua kihariri cha michoro ya saketi, buruta kipengele, anzisha uigaji: hakuna kukwama kunakoonekana.
- [ ] Andika: modeli, toleo la Android, kivinjari, nyakati zilizopimwa, tofauti yoyote na mwongozo huu.

## 7. Uchapishaji na masasisho
- **PWA**: weka tena \`app/dist\`; vifaa hupokea toleo jipya vinapowashwa tena.
- **Google Play**: tengeneza ukurasa wa programu (kichwa, maelezo, picha za skrini, sera ya faragha), tuma \`.aab\`, anza na jaribio la ndani au la kufungwa.
- **App Store / TestFlight**: ukurasa wa App Store Connect, build ikitumwa kutoka Xcode.
- **Toleo**: ongeza namba ya toleo kila unapotuma (duka hukataa namba iliyokwisha kutumika).
- **Leseni**: ukurasa wa Leseni wa programu na \`licences.txt\` lazima viambatane na kila uchapishaji ([[01-Licences-et-droits]]).

## 8. Yaliyobaki
Kuthibitisha njia ya Android (TWA), kupima kwenye kifaa halisi cha daraja la chini, kuamua anwani ya mwenyeji wa umma, kisha kutathmini iOS (Mac na akaunti ya Apple vinahitajika).
`;export{e as default};