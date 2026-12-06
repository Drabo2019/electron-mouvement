---
tags: [sprint, modules, formats]
---
# Sprint 4 : modules optionnels, EasyEDA, export KiCad, allemand

## Deux voies, selon l'accès (internet ou matériel)
- **Inclus par défaut** : import KiCad (`.kicad_sch`) et **export KiCad** (chargés à la demande, ~0 Ko au démarrage).
- **Optionnel** : **import EasyEDA** (JSON Standard), ~11 Ko. Deux façons de l'obtenir : *télécharger* (internet) ou *installer depuis un fichier* `.empack` reçu par USB, Bluetooth ou messagerie. Onglet **Modules**.
- Sécurité : le manifeste donne l'empreinte SHA-256 de chaque module ; un fichier dont l'empreinte ne correspond pas est refusé. Stockage : Cache Storage (`em-modules-v1`), chargement par `import()` d'un blob.
- Un module se **réexporte** pour être partagé hors ligne.

## Export KiCad
`app/src/export/kicad.ts` : écrit un `.kicad_sch` (format KiCad 8) avec ses propres symboles embarqués (bibliothèque « EM »), fils, jonctions, références. Vérifié : aller-retour export → import → même connectivité (`test-kicad-export.ts`) et chargement + ERC par `kicad-cli` 10 (0 erreur ; avertissement attendu : bibliothèque « EM » absente de la configuration, les symboles sont embarqués).

## Import EasyEDA
`app/src/modules/easyeda.ts` : chaînes `LIB~`, `W~`, `J~`, `F~`, `O~` ; pièces reconnues par préfixe SPICE / désignateur ; avertissements pour pièces ignorées, polarité supposée, étiquettes de réseau non lues. Validé sur un projet réel (4 pièces importées, 17 ignorées).

## Allemand
`de.ts` typé `typeof en` : une clé manquante casse la compilation.

## Non fait (honnêtement)
- **Gerber** : pas d'éditeur de circuit imprimé, donc rien à exporter ; reporté tant que le PCB n'existe pas. Voir [[09-Roadmap]].
- Export limité aux 6 types de pièces de la bibliothèque ; EasyEDA Pro et Eagle/Altium non lus.
- Les `.empack` ne sont pas signés (seulement hachés) : intégrité, pas authenticité.
