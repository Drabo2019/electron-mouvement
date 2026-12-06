---
tags: [guide]
---
# Guide d'installation

> Le code d'Électron Mouvement n'existe pas encore : ce guide décrit l'installation visée (proposition C) et ce qui est faisable dès aujourd'hui.

## A. Aujourd'hui : essayer la base
- Navigateur : https://rorretbolt.github.io/designElectronics/app/ (marche sur téléphone).
- Bureau : télécharger le zip Windows depuis les *Releases* du dépôt rORrEtboLt/designElectronics, décompresser, lancer ; Windows : « Informations complémentaires ▸ Exécuter quand même » (non signé).
- Obsidian : installer Obsidian, **Ouvrir un dossier comme coffre** → `Hardware-Tools/vault`.

## B. Environnement de développement (Windows)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
Android : installer Android Studio (SDK 34+), puis `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS : nécessite un Mac + Xcode (`npx cap add ios`). Alternative : PWA « Ajouter à l'écran d'accueil » sur iPhone.

## C. Installer sur le téléphone (futur)
1. **Web/PWA** : ouvrir le lien → menu ▸ *Installer l'application*. Fonctionne ensuite hors-ligne.
2. **Android APK** : fichier `.apk` (≤ 8 Mo) partagé par USB/Bluetooth ; autoriser les sources inconnues.
3. **Plugins** : *Paramètres ▸ Modules ▸ Importer .empack* (sans internet).

## D. Matériel
- Arduino/ESP32 : câble USB OTG (Android) ; pilotes CH340/CP210x sur Windows.
- iPhone : utiliser la passerelle BLE/Wi-Fi.
