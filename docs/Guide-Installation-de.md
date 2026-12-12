---
tags: [guide, de]
---
# Installationsanleitung

Übersetzung von [[Guide-Installation]].

> Den Code von Électron Mouvement gibt es noch nicht: Diese Anleitung beschreibt die angestrebte Installation (Vorschlag C) und das, was schon heute möglich ist.

## A. Heute: die Basis ausprobieren
- Browser: https://rorretbolt.github.io/designElectronics/app/ (läuft auch auf dem Smartphone).
- Desktop: das Windows-ZIP aus den *Releases* des Repositorys rORrEtboLt/designElectronics herunterladen, entpacken, starten; unter Windows: „Weitere Informationen ▸ Trotzdem ausführen“ (nicht signiert).
- Obsidian: Obsidian installieren, **Ordner als Tresor öffnen** → `Hardware-Tools/vault`.

## B. Entwicklungsumgebung (Windows)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
Android: Android Studio installieren (SDK 34+), dann `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS: benötigt einen Mac + Xcode (`npx cap add ios`). Alternative: PWA, „Zum Home-Bildschirm“ auf dem iPhone.

## C. Auf dem Smartphone installieren (zukünftig)
1. **Web/PWA**: den Link öffnen → Menü ▸ *App installieren*. Danach läuft sie offline.
2. **Android-APK**: eine `.apk`-Datei (≤ 8 MB), per USB/Bluetooth weitergegeben; unbekannte Quellen zulassen.
3. **Plugins**: *Einstellungen ▸ Module ▸ .empack importieren* (ohne Internet).

## D. Hardware
- Arduino/ESP32: USB-OTG-Kabel (Android); CH340/CP210x-Treiber unter Windows.
- iPhone: die BLE-/WLAN-Brücke verwenden.
