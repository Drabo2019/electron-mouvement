# Électron Mouvement

Atelier d'électronique léger, hors-ligne et multilingue : schémas (symboles CEI par défaut, ANSI en option),
simulation SPICE (DC, transitoire), pont matériel (USB-série, Bluetooth LE, WebSocket), assistant IA optionnel,
publication de projets pour la communauté. Pensé pour les connexions faibles : ~73 Ko gzip au premier chargement.

**Essayer** : https://drabo2019.github.io/electron-mouvement/ (installable sur téléphone, fonctionne hors-ligne)

```sh
npm install
npm run dev     # développement
npm test        # simulation, matériel, packs
npm run build   # build + budget de poids (≤ 300 Ko gzip au démarrage)
```

Guides et notes de conception : [docs/](docs/00-Index.md) (coffre Obsidian).
Basé sur le format de [designElectronics](https://github.com/rORrEtboLt/designElectronics) (MIT).
État : prototype (v0.1). Série, Bluetooth et WebSocket ne sont pas encore validés sur du matériel réel.

Licence : MIT — voir `LICENSE` et `THIRD_PARTY_NOTICES.md`.
