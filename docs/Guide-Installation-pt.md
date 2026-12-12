---
tags: [guide, pt]
---
# Guia de instalação

Tradução de [[Guide-Installation]].

> O código do Électron Mouvement ainda não existe: este guia descreve a instalação pretendida (proposta C) e o que já é possível hoje.

## A. Hoje: experimentar a base
- Navegador: https://rorretbolt.github.io/designElectronics/app/ (funciona no telemóvel).
- Computador: descarregar o zip para Windows nas *Releases* do repositório rORrEtboLt/designElectronics, descompactar e executar; no Windows: «Mais informações ▸ Executar mesmo assim» (não assinado).
- Obsidian: instalar o Obsidian, **Abrir pasta como cofre** → `Hardware-Tools/vault`.

## B. Ambiente de desenvolvimento (Windows)
```powershell
node -v        # ≥ 20
npm create vite@latest electronmouvement -- --template react-ts
cd electronmouvement ; npm i
npm i @capacitor/core @capacitor/cli ; npx cap init "Électron Mouvement" app.electronmouvement
npm run dev
```
Android: instalar o Android Studio (SDK 34+), depois `npx cap add android ; npm run build ; npx cap sync ; npx cap open android`.
iOS: requer um Mac + Xcode (`npx cap add ios`). Alternativa: PWA «Adicionar ao ecrã principal» no iPhone.

## C. Instalar no telemóvel (futuro)
1. **Web/PWA**: abrir a ligação → menu ▸ *Instalar aplicação*. Funciona depois sem ligação.
2. **APK Android**: ficheiro `.apk` (≤ 8 MB) partilhado por USB/Bluetooth; autorizar fontes desconhecidas.
3. **Plugins**: *Definições ▸ Módulos ▸ Importar .empack* (sem internet).

## D. Hardware
- Arduino/ESP32: cabo USB OTG (Android); drivers CH340/CP210x no Windows.
- iPhone: usar a ponte BLE/Wi-Fi.
