---
tags: [roadmap]
---
# Roadmap (proposition C)

| Jalon | Contenu | Vérification |
|---|---|---|
| **M0 Fondations** | Repo, shell React+Vite, thèmes clair/sombre, i18n FR/EN, CI avec budget de poids, page Licences | Lighthouse PWA ≥ 90, ≤ 300 Ko |
| **M1 Schéma + SPICE** | Éditeur schéma SVG, pièces de base, ngspice WASM, lecture/écriture `.dez` | 10 circuits d'exemple simulés = valeurs de référence |
| **M2 Matériel** | Pont série Arduino/ESP32, moniteur, tracé temps réel, flash ESP/AVR | Test avec vraie carte |
| **M3 EDA** | Import KiCad/EasyEDA, export Gerber/BOM, DRC | Gerbers lus dans un visualiseur tiers |
| **M4 Instruments** | SCPI : oscillo, générateur, alim, multimètre ; jumeau numérique | Test sur un appareil réel |
| **M5 3D & formation** | Cartes 3D (modèles originaux), missions, mode formateur, packs `.empack` | Essai avec un groupe d'élèves |
| **M6 Stores** | Android (APK/AAB), iOS (TestFlight), site PWA ; guides complets | Installation sur appareil bas de gamme |

## Risques
- iOS : pas de Web Serial/USB → BLE/Wi-Fi uniquement.
- Poids du WASM SPICE → compression + chargement conditionnel.
- Propriété intellectuelle : modèles 3D et leçons à créer nous-mêmes.
- Données de pièces locales : modèle communautaire à animer.

Lié : [[03-Propositions]].
