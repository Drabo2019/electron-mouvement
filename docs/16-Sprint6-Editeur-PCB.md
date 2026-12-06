---
tags: [sprint, pcb, fabrication]
---
# Sprint 6 : éditeur de circuit imprimé

Code : `app/src/core/pcb.ts` (empreintes, réseaux, chevelu, placement, routage A*, DRC), `app/src/ui/Pcb.tsx`, `app/src/export/gerber.ts`, `app/src/export/kicadpcb.ts`, test `scripts/test-pcb.ts`.

## Ce que fait la vue « Circuit imprimé »
- Empreintes à trous traversants (résistance, condensateur, LED, diode, pile/bornier). Pastille 1,5 mm, perçage 0,8 mm, piste 0,4 mm, isolement 0,2 mm.
- Les réseaux viennent du schéma : le **chevelu** (traits jaunes) montre ce qui reste à relier.
- **Placer auto**, **Router auto** (A* sur grille 0,635 mm, couche dessus puis dessous), **Tracer** à la main (touchez pastille / points, couche F ou B), déplacer / pivoter, dimensions de la carte.
- **DRC** : isolement, court-circuits, pièces hors carte, liaisons non routées.
- **Export Gerber (.zip)** : cuivre dessus/dessous, masque, contour, sérigraphie (contours des corps, sans texte) + perçage Excellon. **Export `.kicad_pcb`** pour ouvrir dans KiCad.

## Vérifié
- Test interne : placement + routage → 0 liaison restante, DRC propre ; un court-circuit volontaire est détecté.
- **KiCad 10 (`kicad-cli`)** : DRC de la carte exportée = 0 erreur d'isolement, 0 pastille non connectée (seuls avertissements : bibliothèque d'empreintes « EM » absente, car embarquées).
- **Gerber** : les gabarits d'ouvertures, les coordonnées X et les perçages sont identiques à ceux que KiCad produit pour la même carte (seule l'origine Y diffère).

## Limites honnêtes
- Pas de plans de masse, pas de texte en sérigraphie, pastilles rondes seulement, pièces à 2 broches.
- Le routeur ne fait que des angles droits et peut échouer sur des cartes denses.
- **Faire vérifier les Gerber par le fabricant avant toute commande** : aucun visualiseur Gerber indépendant n'a été utilisé ici.

## Vias (ajout)
- Via 0,8 mm / perçage 0,4 mm. Le routeur auto passe sur 2 couches et pose un via quand il le faut (coût élevé : il préfère rester sur une couche). En tracé manuel, le bouton **Via + changer de couche** pose un via au dernier point et bascule la couche.
- DRC : via trop près d'une pastille, d'une piste ou d'un autre via, via hors carte, via reliant deux réseaux.
- Exports : vias sur les deux couches de cuivre, second foret Excellon (0,406 mm), `(via …)` dans le `.kicad_pcb`. Masque de soudure : vias non ouverts (recouverts).
- Vérifié : cas test à deux obstacles (mur dessus vertical, mur dessous horizontal) qui impose un via ; DRC interne propre et KiCad 10 sans erreur d'isolement ni pastille non connectée sur la liaison routée (les seuls reproches concernent les deux « murs » factices du test).
- Reste : vias borgnes/enterrés, plans de masse, angles à 45°.
