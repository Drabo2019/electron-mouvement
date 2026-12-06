---
tags: [analyse]
---
# Analyse des sources

## 1. designElectronics (base technique)
- **Quoi** : concepteur breadboard ↔ schéma ↔ PCB liés, simulation live (555, LED, multimètre), sketches Arduino/ESP32 exécutés ligne par ligne, autorouteur, DRC, export Gerber/SVG/BOM/netlist/SPICE.
- **Pile** : C++17 + SDL3 seul (~1,8 Mo de sources `src/`), Windows/macOS/Linux, Android/iOS (dossier `platform/`), **web via WebAssembly** (`docs/app`).
- **Fichier `.dez`** : JSON v3, unités en mils, **embarque les définitions de pièces** → partage hors-ligne par USB/chat. Parfait pour l'Afrique.
- **Modules à fort intérêt** : `sim.cpp`, `ngspice_backend`, `router.cpp`, `drc.cpp`, `export.cpp`, `fritzing.cpp` (import Fritzing), `arduino.cpp`, `mcp.cpp` (serveur MCP : pilotable par IA), `partmodels` (`.dezpart`), specs vivantes (`check_specs` avec tolérances).
- **Atouts** : MIT, mobile, hors-ligne, déjà extensible (parts `.txt`, modèles de pièces).
- **Limites pour notre cas** : pas React ; UI dessinée par SDL (pas de DOM → accessibilité, i18n RTL, polices africaines, IME difficiles) ; pas de pont matériel (série/USB/BLE/SCPI) ; pas d'import KiCad/EasyEDA/Eagle (seul Fritzing) ; pas de 3D ; langues limitées.

## 2. Robotics Lab (inspiration pédagogique, **pas de réutilisation de code**)
- 8 cartes (type Uno…) en **3D three.js** : rotation, étiquettes, « trouve la pièce », démontage/soudure virtuelle, établi avec fils pin-à-pin, missions guidées, quiz, tableau comparatif (prix, logique 3,3/5 V).
- **Idées retenues** : « Meet the board », assemblage guidé, missions, comparatif prix/logique, 100 % statique et léger (vendored three.js).
- Hash-routes (`#uno`) → on garde des **liens profonds** par carte/leçon.

## 3. Vidéo « Websites are Goldmines for Electronics Engineers »
Liste de sites utiles (catalogues de pièces, simulateurs, outils PCB). On s'en sert comme **backlog d'intégrations** (recherche de composants, datasheets) après vérification des conditions d'usage/API de chacun.

## Synthèse
| Besoin utilisateur | designElectronics | Robotics Lab | À construire |
|---|---|---|---|
| Simulation circuits | ✅ | ◐ | étendre |
| Schéma/PCB | ✅ | ❌ | import/export EDA |
| 3D / modelisme | ❌ | ✅ (idée) | three.js lazy |
| Matériel réel | ❌ | ❌ | **pont matériel** |
| React Android/iOS/Web | ❌ | ❌ | **shell Capacitor** |
| Léger/offline | ✅ | ✅ | budget strict |
| i18n / sombre | ◐ | ◐ | complet |

Voir [[03-Propositions]].
