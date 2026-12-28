var e=`---
tags: [sprint]
---
# L'établi (refonte de l'atelier)

Inspiré de deux sites, sans reprendre leur code ni leurs images :
- designElectronics (MIT, déjà crédité) : trois vues en onglets, tiroir de pièces avec recherche, inspecteur ;
- Robotics Lab (licence inconnue, idées seulement) : le montage guidé, une étape à la fois.

## Ce qui a changé
- Établi plein écran : barre d'outils, tiroir de pièces dessinées (recherche, catégories), dessin, panneau latéral.
- Carte « Prochaine étape » (\`core/steps.ts\`, test \`test-steps.ts\`) : dit quoi faire et le fait en un clic.
- Zoom (boutons, molette, pincement à deux doigts) et déplacement en faisant glisser le fond. Test : \`test-zoom.ts\`.
- Montage gardé sur l'appareil ; « Montage précédent » après l'ouverture d'un exemple ou d'un fichier.
- Titre et notes du montage ; « Nouveau montage ».
- Raccourcis : Suppr, Ctrl+Z, R.
- Téléphone : barres défilantes, dessin en premier, tiroir en bande.

## Missions guidées
Menu « Missions » : allumer une LED, la commander par un bouton, la monter sur la plaque, dessiner la carte, transistor en interrupteur, relais, clignotant NE555. Une question à la fin de chacune.
- \`core/missions.ts\` : chaque étape se vérifie sur le circuit (réseaux, simulation, plaque, DRC), quelle que soit la façon de s'y prendre. Test : \`test-missions.ts\`.
- Progression et « Montage précédent » gardés sur l'appareil.
- Textes des missions en français seulement.
- Les trois dernières enseignent aussi la CEM : résistance de tirage sur la base, diode de roue libre, découplage du 555 (déjà posé au départ).
- NE555 : réussi si la LED clignote à un rythme visible, quelles que soient les valeurs choisies.


## Pas encore fait (vu sur les sites de référence)
- Cartes Arduino / ESP32 sur l'établi, avec code exécuté dans le simulateur.
- Davantage de pièces (référence : 178).
- Noms de pièces et alertes encore en français quelle que soit la langue ; arabe et swahili reprennent l'anglais pour les nouveaux textes.
`;export{e as default};