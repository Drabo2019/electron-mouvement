---
tags: [catalogue, designElectronics, licences]
---
# Catalogue de brochages (12 décembre 2026)

## Fait
- **288 brochages** (puces, cartes, capteurs, afficheurs) importés de designElectronics (MIT, © 2026 Nesara Hippla), crédités dans `public/licences.txt`.
- Source : `parts/*.txt` (218 blocs : logique 74xx/4000/little, ampli-op, STM32F405 et capteurs) et appels `board(...)`, `sensor(...)`, `display(...)`, `chip(...)` de `src/catalog.cpp` (70 de plus). Convertisseur : `app/scripts/build-catalog.mjs <dossier parts>` → `app/public/catalog/parts.json` (84 Ko, 17 Ko compressé).
- Les noms alternatifs (alias) sont cherchables : « LM2904 » trouve le LM358.
- Chargé au premier clic sur « Catalogue » du schéma (jamais au démarrage : 84,6 Ko, budget 300). Mis en cache pour le hors-ligne après la première ouverture (`vite.config.ts`).
- Code : `core/catalog.ts`, `ui/CatalogPicker.tsx`, type de pièce `kind 'P'` (brochage seulement). Test : `scripts/test-catalog.ts`.
- La définition de la pièce (numéro et noms de broches) est écrite dans le `.dez` : le fichier se rouvre sans le catalogue.

## Limites
- **Non simulées** : la simulation le signale (« pièce du catalogue, non simulée »). Les modèles de simulation de designElectronics ne sont pas repris (`sim`/`simParams` ignorés : notre solveur est différent).
- **Schéma seulement** : pas sur la plaque d'essai, pas sur le circuit imprimé (pas d'empreinte), absentes de l'export KiCad (comptées comme « hors bibliothèque »).
- Dessin générique : boîtier à deux colonnes, broches numérotées dans l'ordre ; pas de symbole spécifique par pièce.
- Non repris : Uno, Nano, Mega, Raspberry Pi (dessinés par du code spécifique chez eux), boîtiers BGA, les ~25 pièces de base (`builtin.txt`).
- Les descriptions sont en anglais (source) ; seules les 3 chaînes de l'interface sont traduites (fr, en, de ; pt/ar/sw retombent sur l'anglais).
- Brochages recopiés tels quels de la source : à recouper avec les fiches techniques avant fabrication d'un circuit.

## Suite possible
Empreintes PCB et placement sur la plaque pour les DIP, symboles par type (ampli-op, porte logique), modèles de simulation pour les portes 74xx.

Lié : [[02-Analyse-sources]], [[01-Licences-et-droits]], [[18-Cartes-et-code]].
