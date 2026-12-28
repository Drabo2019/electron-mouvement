var e=`---
tags: [sprint, breadboard, ui]
---
# Sprint 5 : plaque d'essai + accueil 3D

## Plaque d'essai (vue « Plaque d'essai »)
Code : \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, test \`scripts/test-breadboard.ts\`.
- Plaque 30 colonnes : bandes a–e et f–j reliées par colonne, 4 rails (+/−) reliés sur toute la longueur. Pièces à 2 pattes posées sur les trous (rot. 0 = horizontale, 90 = verticale), fils volants entre trous.
- **Placer auto** / **Câbler auto** : posent les pièces et les fils d'après le schéma. **Vérifier / schéma** : liste les liaisons manquantes, en trop, les pièces hors plaque ou non placées.
- **Simuler** utilise ce qui est réellement câblé sur la plaque (réseaux déduits des bandes et des fils), pas le schéma : on peut donc voir l'effet d'une erreur de câblage.
- Non fait : rails coupés au milieu (réel sur certaines plaques), pile hors plaque.
- **DIP-8 et connecteur 4 broches** : le DIP est à cheval sur la rainure (rangées e et f), « Pivoter » lui fait faire un demi-tour ; toucher un modèle nommé affiche son brochage. Le circuit n'est pas simulé. Placez sur la plaque le 100 nF près de la broche d'alimentation (le placement auto ne le garantit pas).

## Accueil 3D
Code : \`app/src/ui/Home.tsx\` + styles \`.home\`. Mise en page : présentation à gauche, établi avec la carte à droite (empilés sur mobile), accès rapides dessous ; l'échelle de la carte est calculée d'après la taille de la scène pour qu'elle ne soit jamais coupée. **CSS 3D pur, sans bibliothèque** (≈1,5 Ko gz) : carte électronique orbitable (glisser, inertie, rotation automatique), vues 3/4 · Dessus · Face, étiquettes, composants flottants, courant animé, accès rapide aux modules.
- Inspiration de mise en page : l'accueil de Robotics Lab (sans licence, donc aucun code, texte ni modèle repris). Scène, composants et textes sont originaux.
- Léger : mode « Économie de données » et \`prefers-reduced-motion\` coupent toutes les animations ; pas de WebGL ni de modèles 3D à télécharger.
- Limite assumée : ce n'est pas un modèle 3D réel de cartes (Arduino…) comme chez Robotics Lab ; ce serait un plugin three.js lourd (> 150 Ko), à réserver à un module optionnel.

## PCB
Le choix « Circuit imprimé » est affiché « à venir » et désactivé. Il suivra la plaque d'essai ; Gerber ensuite. Voir [[09-Roadmap]].
`;export{e as default};