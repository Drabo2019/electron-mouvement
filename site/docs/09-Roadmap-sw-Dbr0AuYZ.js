var e=`---
tags: [roadmap, sw]
---
# Ramani ya njia (pendekezo C)

Tafsiri ya [[09-Roadmap]].

| Hatua | Maudhui | Uhakiki |
|---|---|---|
| **M0 Misingi** | Hazina, kifuko cha React+Vite, mandhari ya nuru/giza, i18n FR/EN, CI yenye bajeti ya uzito, ukurasa wa Leseni | Lighthouse PWA ≥ 90, ≤ KB 300 |
| **M1 Mchoro + SPICE** | Kihariri cha michoro ya SVG, vipuri vya msingi, ngspice WASM, kusoma/kuandika \`.dez\` | Saketi 10 za mfano zimeigwa = thamani za rejeleo |
| **M2 Vifaa** | Daraja la serial la Arduino/ESP32, kifuatiliaji, grafu ya wakati halisi, kupakia ESP/AVR | Jaribio kwa bodi halisi |
| **M3 EDA** | Kuleta KiCad/EasyEDA, kusafirisha Gerber/BOM, DRC | Gerber zimesomwa kwenye kionyeshi cha mtu wa tatu |
| **M4 Ala** | SCPI: oscilloskopu, jenereta, chanzo cha umeme, mita; pacha wa kidijitali | Jaribio kwenye kifaa halisi |
| **M5 3D na mafunzo** | Bodi za 3D (miundo asili), kazi, hali ya mkufunzi, vifurushi vya \`.empack\` | Jaribio na kundi la wanafunzi |
| **M6 Maduka** | Android (APK/AAB), iOS (TestFlight), tovuti ya PWA; miongozo kamili | Usakinishaji kwenye kifaa cha daraja la chini |

## Hatari
- iOS: hakuna Web Serial/USB → BLE/Wi-Fi pekee.
- Uzito wa WASM ya SPICE → kubana + kupakia kwa masharti.
- Haki miliki: miundo ya 3D na masomo tuunde sisi wenyewe.
- Data ya vipuri vya ndani: kielelezo cha jamii kinahitaji kuchochewa.

Inahusiana: [[03-Propositions]].
`;export{e as default};