---
tags: [guide, en]
---
# Installation guide

Translation of [[Guide-Installation]].

> Électron Mouvement's code does not exist yet: this guide describes the intended installation (proposal C) and what can be done today.

## A. Today: try the base
- Browser: https://rorretbolt.github.io/designElectronics/app/ (works on a phone).
- Desktop: download the Windows zip from the *Releases* of the rORrEtboLt/designElectronics repository, unzip, run; Windows: "More info ▸ Run anyway" (unsigned).
- Obsidian: install Obsidian, **Open folder as vault** → `Hardware-Tools/vault`.

## B. Development environment (Windows)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
Android: install Android Studio (SDK 34+), then `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS: needs a Mac + Xcode (`npx cap add ios`). Alternative: PWA "Add to Home Screen" on iPhone.

## C. Install on a phone (future)
1. **Web/PWA**: open the link → menu ▸ *Install app*. It then works offline.
2. **Android APK**: an `.apk` file (≤ 8 MB) shared by USB/Bluetooth; allow unknown sources.
3. **Plugins**: *Settings ▸ Modules ▸ Import .empack* (no internet).

## D. Hardware
- Arduino/ESP32: USB OTG cable (Android); CH340/CP210x drivers on Windows.
- iPhone: use the BLE/Wi-Fi bridge.
