---
tags: [sprint]
---
# L'établi (refonte de l'atelier)

Inspiré de deux sites, sans reprendre leur code ni leurs images :
- designElectronics (MIT, déjà crédité) : trois vues en onglets, tiroir de pièces avec recherche, inspecteur ;
- Robotics Lab (licence inconnue, idées seulement) : le montage guidé, une étape à la fois.

## Ce qui a changé
- Établi plein écran : barre d'outils, tiroir de pièces dessinées (recherche, catégories), dessin, panneau latéral.
- Carte « Prochaine étape » (`core/steps.ts`, test `test-steps.ts`) : dit quoi faire et le fait en un clic.
- Zoom (boutons, molette) et déplacement en faisant glisser le fond.
- Montage gardé sur l'appareil ; « Montage précédent » après l'ouverture d'un exemple ou d'un fichier.
- Titre et notes du montage ; « Nouveau montage ».
- Raccourcis : Suppr, Ctrl+Z, R.
- Téléphone : barres défilantes, dessin en premier, tiroir en bande.

## Missions guidées
Menu « Missions » : allumer une LED, la commander par un bouton, la monter sur la plaque, dessiner la carte. Une question à la fin de chacune.
- `core/missions.ts` : chaque étape se vérifie sur le circuit (réseaux, simulation, plaque, DRC), quelle que soit la façon de s'y prendre. Test : `test-missions.ts`.
- Progression et « Montage précédent » gardés sur l'appareil.
- Textes des missions en français seulement.


## Pas encore fait (vu sur les sites de référence)
- Davantage de missions (transistor, relais, NE555).
- Cartes Arduino / ESP32 sur l'établi, avec code exécuté dans le simulateur.
- Davantage de pièces (référence : 178).
- Noms de pièces et alertes encore en français quelle que soit la langue ; arabe et swahili reprennent l'anglais pour les nouveaux textes.
- Pincer pour zoomer sur téléphone (utiliser les boutons).
