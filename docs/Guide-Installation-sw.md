---
tags: [guide, sw]
---
# Mwongozo wa usakinishaji

Tafsiri ya [[Guide-Installation]].

> Msimbo wa Électron Mouvement bado haupo: mwongozo huu unaelezea usakinishaji unaokusudiwa (pendekezo C) na kinachowezekana leo.

## A. Leo: jaribu msingi
- Kivinjari: https://rorretbolt.github.io/designElectronics/app/ (hufanya kazi kwenye simu).
- Kompyuta: pakua zip ya Windows kutoka *Releases* za hazina ya rORrEtboLt/designElectronics, ifungue na uiendeshe; kwenye Windows: «Maelezo zaidi ▸ Endesha hata hivyo» (haijasainiwa).
- Obsidian: sakinisha Obsidian, **Fungua folda kama hazina** → `Hardware-Tools/vault`.

## B. Mazingira ya uundaji (Windows)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
Android: sakinisha Android Studio (SDK 34+), kisha `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS: inahitaji Mac + Xcode (`npx cap add ios`). Mbadala: PWA «Ongeza kwenye Skrini ya Kwanza» kwenye iPhone.

## C. Sakinisha kwenye simu (siku zijazo)
1. **Wavuti/PWA**: fungua kiungo → menyu ▸ *Sakinisha programu*. Baadaye hufanya kazi bila mtandao.
2. **APK ya Android**: faili ya `.apk` (≤ MB 8) inayoshirikiwa kwa USB/Bluetooth; ruhusu vyanzo visivyojulikana.
3. **Programu-jalizi**: *Mipangilio ▸ Moduli ▸ Leta .empack* (bila intaneti).

## D. Vifaa
- Arduino/ESP32: kebo ya USB OTG (Android); viendeshi vya CH340/CP210x kwenye Windows.
- iPhone: tumia daraja la BLE/Wi-Fi.
