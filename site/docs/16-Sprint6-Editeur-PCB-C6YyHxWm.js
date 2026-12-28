var e=`---
tags: [sprint, pcb, fabrication]
---
# Sprint 6 : éditeur de circuit imprimé

Code : \`app/src/core/pcb.ts\` (empreintes, réseaux, chevelu, placement, routage A*, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, test \`scripts/test-pcb.ts\`.

## Ce que fait la vue « Circuit imprimé »
- Empreintes à trous traversants (résistance, condensateur, LED, diode, pile/bornier). Pastille 1,5 mm, perçage 0,8 mm, piste 0,4 mm, isolement 0,2 mm.
- Les réseaux viennent du schéma : le **chevelu** (traits jaunes) montre ce qui reste à relier.
- **Placer auto**, **Router auto** (A* sur grille 0,635 mm, couche dessus puis dessous), **Tracer** à la main (touchez pastille / points, couche F ou B), déplacer / pivoter, dimensions de la carte.
- **DRC** : isolement, court-circuits, pièces hors carte, liaisons non routées.
- **Export Gerber (.zip)** : cuivre dessus/dessous, masque, contour, sérigraphie (contours des corps, sans texte) + perçage Excellon. **Export \`.kicad_pcb\`** pour ouvrir dans KiCad.

## Vérifié
- Test interne : placement + routage → 0 liaison restante, DRC propre ; un court-circuit volontaire est détecté.
- **KiCad 10 (\`kicad-cli\`)** : DRC de la carte exportée = 0 erreur d'isolement, 0 pastille non connectée (seuls avertissements : bibliothèque d'empreintes « EM » absente, car embarquées).
- **Gerber** : les gabarits d'ouvertures, les coordonnées X et les perçages sont identiques à ceux que KiCad produit pour la même carte (seule l'origine Y diffère).

## Limites honnêtes
- Pas de plans de masse, pas de texte en sérigraphie, pastilles rondes seulement, pièces à 2 broches.
- Le routeur ne fait que des angles droits et peut échouer sur des cartes denses.
- **Faire vérifier les Gerber par le fabricant avant toute commande** (contrôle par un lecteur indépendant : voir plus bas).

## Vias (ajout)
- Via 0,8 mm / perçage 0,4 mm. Le routeur auto passe sur 2 couches et pose un via quand il le faut (coût élevé : il préfère rester sur une couche). En tracé manuel, le bouton **Via + changer de couche** pose un via au dernier point et bascule la couche.
- DRC : via trop près d'une pastille, d'une piste ou d'un autre via, via hors carte, via reliant deux réseaux.
- Exports : vias sur les deux couches de cuivre, second foret Excellon (0,406 mm), \`(via …)\` dans le \`.kicad_pcb\`. Masque de soudure : vias non ouverts (recouverts).
- Vérifié : cas test à deux obstacles (mur dessus vertical, mur dessous horizontal) qui impose un via ; DRC interne propre et KiCad 10 sans erreur d'isolement ni pastille non connectée sur la liaison routée (les seuls reproches concernent les deux « murs » factices du test).
- Reste : vias borgnes/enterrés, plans de masse, angles à 45°.

## Pièces retournées (face B)
Bouton « ⇋ Retourner » : \`views.pcb.flip\`. \`pads()\` applique le miroir en X avant la rotation ; le corps est dessiné en bleu pointillé.
- Gerber : contour du corps sur \`B_Silkscreen.gbo\` (fichier ajouté seulement s'il existe une pièce retournée).
- \`.kicad_pcb\` : footprint en \`B.Cu\`, X des pastilles négatif, angle \`(360-r)%360\`, Reference/Value sur \`B.SilkS\`/\`B.Fab\`. Convention vérifiée par DRC KiCad 10 sur 4 rotations (0 pastille non connectée).
- Tests : \`test-pcb-rotated.ts\` (48 cartes pivotées ou retournées, 0 erreur DRC) ; Gerber vs KiCad identique (flashs, segments, perçages) ; site publié = hashes locaux.
- Limites : composants traversants, donc le retournement ne change que l'image miroir et la sérigraphie ; pas de CMS.

## Textes de sérigraphie
Chaque pièce porte son nom (R1, LED2…) au-dessus de son corps, dans les Gerbers \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Police à traits intégrée (A–Z, 0–9, \`. - + /\`), 50 mils de haut, trait 7 mils, texte toujours horizontal ; en face B le texte est en miroir (lisible carte retournée). Test : le texte B est le miroir exact du texte F.
Limites : pas de texte libre ni de logo ; pas de détection de chevauchement avec pastilles voisines ; accents non gérés (ignorés) ; KiCad n'exporte pas cette couche ici, donc comparaison visuelle seulement.

## Plan de masse
Menu « Plan de masse » (—, F.Cu, B.Cu) : actif si le schéma contient un symbole de masse. Le plan relie toutes les broches du réseau de masse : plus aucune liaison de masse à router (chevelu réduit). Connexion pleine (pas de thermiques), marge au bord 0,5 mm, dégagement 0,2 mm autour du cuivre des autres réseaux.
- Gerber : région \`G36\` du rectangle, dégagements en polarité claire (\`%LPC%\`), puis cuivre redessiné par-dessus.
- \`.kicad_pcb\` : zone remplie par KiCad (\`connect_pads yes\`, dégagement 0,2032 mm).
- DRC : « Masse : X isolée du plan » si une broche de masse est entourée de cuivre étranger (remplissage sur grille de 10 mils) ; le routeur trace alors une liaison vers le plan. Le routeur évite la face du plan (coût +0,3).
- Vérifié : KiCad 10 DRC avec remplissage de zone = 0 pastille non connectée ; cuivre rastérisé (pas 0,05 mm) identique à celui des Gerbers KiCad à 0,01–0,02 % près sur 3 cartes.
- Limites : une seule zone, une seule face, pas de thermiques (soudure manuelle plus difficile), pas de suppression des îlots de cuivre inutiles que KiCad retire (aucun observé), maillage du plan non vérifié pour des vias de masse flottants.

## Sérigraphie : emplacement des noms, textes face B dans KiCad
- \`labelPlacements()\` (gerber.ts) : le nom va au-dessus du corps, sinon dessous, à droite, à gauche ; on garde le premier emplacement qui ne touche ni pastille (marge 0,15 mm), ni autre texte de la même face, et reste dans la carte. Sur 32 cartes aléatoires : 106 chevauchements avec le placement fixe, 0 avec ce placement.
- \`.kicad_pcb\` : les textes Reference/Value des pièces face B portent \`(justify mirror)\` ; le DRC KiCad ne signale plus « texte non miroité en face B » (il reste « lib_footprint_issues » : les empreintes EM ne sont pas dans une bibliothèque KiCad).

## Vias flottants dans le plan de masse
Un via qui ne touche aucune broche ni piste est du cuivre isolé, même posé dans le plan : le plan s'en écarte de 0,2 mm (dégagement sur la face du plan, comme KiCad), il n'est donc **pas** un via de couture de masse. Un via posé sur une broche ou une piste de masse fait partie du plan.
Vérifié (carte de 20 pièces dont 12 retournées, 8 vias flottants) : DRC EM sans erreur, DRC KiCad 10 avec remplissage de zone = 0 pastille non connectée, cuivre des plans identique à KiCad à 0,01 % près, 49 perçages des deux côtés, site publié = Gerbers locaux (8/8 empreintes). Test automatique : \`scripts/test-pcb-plane.ts\`.
Limite : pas de via de couture automatique.

## Via de masse
Bouton **⏚ Via de masse** (actif si un plan est choisi) : chaque toucher pose un via \`gnd\`, relié au plan (aucun dégagement autour de lui, réseau de masse dans le \`.kicad_pcb\`). Pose refusée sur une pastille ou un autre via. DRC : « Masse : via N isolé du plan de masse » s'il est enfermé hors du plan.
Vérifié : \`test-pcb-plane.ts\` ; 3 cartes (82 à 130 vias de masse) au DRC KiCad 10 = 0 élément non connecté, aucune erreur ; essai dans le navigateur.
Sur une seule face, ces vias ne cousent rien (KiCad avertit \`via_dangling\`) : choisir le plan sur les deux faces.

## Plan de masse sur les deux faces
Menu « Plan de masse » : **F.Cu + B.Cu**. Les vias de masse cousent alors les deux plans ; le routeur garde les signaux de préférence sur F.Cu. Le Gerber retire les îlots de cuivre flottants (aussi pour un plan simple).
Vérifié : 30 cartes routées sans erreur ; 4 cartes au DRC KiCad 10 = 0 erreur, 0 élément non connecté ; cuivre des Gerbers à moins de 0,5 % de celui de KiCad sur les deux faces ; essai dans le navigateur.
Limites : pas de couture automatique ; pas de freins thermiques (une pastille de masse touche maintenant le plan des deux côtés, soudure plus difficile) ; remplissage sur grille de 10 mils.

## Couture automatique
Bouton **⁙ Couture auto** (plan **F.Cu + B.Cu** requis) : \`stitchVias()\` pose un via de masse tous les 5 mm (sous λ/20 jusqu'à 1 GHz sur FR4), à distance de toute pastille, piste et via, puis retire ceux qui ne rejoindraient pas le plan. Relancer remplace la couture ; le routeur auto la retire puis la repose ; quitter le plan double face la supprime.
Vérifié : \`test-pcb-plane.ts\` ; 3 cartes (98 à 160 vias) au DRC KiCad 10 = 0 erreur, 0 élément non connecté, aucun \`via_dangling\` ; essai dans le navigateur.
Limites : pas fixe, pas de densification autour des circuits ni le long du bord au-delà de la grille ; un tracé manuel sur un via de couture est signalé par le DRC (relancer la couture).

## Freins thermiques
Toute pastille de masse reliée à un plan l'est par **4 rayons** de 0,5 mm séparés par une fente de 0,25 mm (écran, Gerber, \`.kicad_pcb\`) ; les vias de masse restent pleins. Le routeur évite de passer près de ces pastilles et le DRC signale un frein à moins de 2 rayons sur une face (règle \`starved_thermal\` de KiCad). Cette section remplace les limites « pas de freins thermiques » ci-dessus.
Vérifié : 36 cartes (plan F, B, F+B) au DRC KiCad 10 = 0 erreur hors bibliothèque d'empreintes ; cuivre des Gerbers à moins de 0,5 % de celui de KiCad (14 couches comparées) ; \`test-pcb-plane.ts\`.
Limites : dimensions fixes, pas de connexion pleine au choix ; le comptage des rayons se fait sur une grille de 10 mils.

## Connecteur 4 broches et DIP-8
Schéma, circuit imprimé, Gerber, perçage et exports KiCad. Barrette au pas de 2,54 mm percée à **1 mm** (les autres pastilles restent à 0,8 mm) ; DIP-8 à rangées de 7,62 mm ; repère de la broche 1 en sérigraphie. Cette section remplace la limite « pièces à 2 broches ».
Export \`.kicad_sch\` : dès qu'un circuit ou un connecteur est présent (ou qu'une pièce a été déplacée après câblage), les liaisons sont écrites en **étiquettes** et non en fils, pour éviter courts-circuits et liaisons perdues.
Vérifié : \`test-multi.ts\` ; netlist relue par KiCad 10 identique au schéma ; 32 cartes au DRC KiCad 10 (seule alerte : la liaison non routée ci-dessous) ; cuivre des Gerbers à moins de 0,3 % de celui de KiCad ; essai dans le navigateur.
Limites : le circuit intégré n'est pas simulé (plaque d'essai : voir [[15-Sprint5-Plaque-et-Accueil-3D]]) ; brochage générique 1 à 8 (pas de noms de broches ni d'autres tailles) ; à l'écran, un fil du schéma peut passer par-dessus un boîtier ; le routeur ne défait pas une piste posée (1 liaison non routée sur 32 cartes d'essai, signalée par le DRC).

## Contrôles CEM
Bouton **Vérifier CEM** (\`core/cem.ts\`, test \`scripts/test-cem.ts\`), séparé du DRC. Alertes :
- pas de masse ou pas de plan de masse ;
- DIP-8 : découplage (10 nF à 1 µF vers la masse) absent ou à plus de 10 mm ; broches d'alimentation connues pour les modèles nommés ; en modèle générique, identifiées seulement si une pile y est reliée, sinon un découplage près d'une broche quelconque suffit ;
- connecteur : pas de broche de masse, signal sans condensateur ni diode vers la masse à moins de 10 mm ;
- plans sur les deux faces : aucun via de masse, ou via de signal sans via de masse à moins de 3,8 mm.

Limites : distances mesurées en ligne droite (pas le long des pistes) ; une diode ordinaire compte comme protection (une TVS n'est pas distinguée) ; ni longueur de piste, ni boucles, ni fentes du plan. Ne prouve pas la conformité.

## Modèles de circuits DIP-8
Menu « Valeur » du DIP-8 : générique, **NE555, LM358, LM741, ATtiny85** (\`ICS\` dans \`core/library.ts\`). Les broches sont nommées sur le schéma. Le contrôle CEM vérifie l'alimentation, la masse (555, ATtiny85) et le découplage ; sur un ampli-op à double alimentation, aussi la broche V−. Cette section remplace la limite « sans noms de broches ».
Limites : le circuit n'est toujours pas simulé ; pas de noms sur la carte ni dans le symbole KiCad exporté (seule la valeur) ; pas d'autres tailles de boîtier.

## Bouton poussoir
Poussoir 6 × 6 mm (broches à 6,5 × 4,5 mm, perçage 1,1 mm), reliées deux à deux dans le boîtier. Maintenir le doigt ou la souris dessus pendant la simulation (schéma et plaque d'essai). Sur la plaque, il est à cheval sur la rainure ; sur la carte, les deux pastilles de chaque borne sont routées. Test \`scripts/test-button.ts\` ; 8 orientations au DRC KiCad 10 = 0 pastille non connectée (seul avis : bibliothèque d'empreintes).
Limites : pas d'actionnement au clavier ; pas d'interrupteur à position fixe ; pas de rebonds simulés ; « Tracer » le considère ouvert ; vérifier l'empreinte avec le bouton réel avant fabrication.
CEM : un bouton relié par un câble ou accessible à la main reçoit des décharges et des parasites : prévoir une résistance de tirage et un condensateur (10 à 100 nF) près de l'entrée.

## Contrôle des Gerber par un lecteur indépendant (gerbonara 1.6.3)
Cartes : exemple NE555, exemple relais, et relais avec plans sur les deux faces, 89 vias de couture et une pièce retournée.
- Couches et perçages reconnus d'après les noms de fichiers.
- Test électrique depuis les seuls Gerber et Excellon : 0 coupure, 0 court-circuit, aucun écart entre réseaux sous 0,15 mm. Le test détecte bien une faute introduite exprès.
- Comparaison avec les fichiers de KiCad 10 : tous les perçages concordent (24, 26, 115) ; cuivre identique hors minuscules pointes des plans (moins de 0,15 mm de large).
- Masque de soudure : ouverture plus large que celle de KiCad (0,1 mm de marge par côté contre 0), choix normal.
- Corrigé : le contour du relais en sérigraphie mordait sur la pastille COM.
- Le lecteur signale « G90 après la fin d'en-tête » dans le fichier de perçage, comme dans celui de KiCad : sans effet.
- Restent : aucune carte réellement fabriquée ; l'aperçu du fabricant reste à vérifier avant commande.

## Marques de polarité
\`polarity()\` (pcb.ts), à l'écran, dans les Gerber et dans le \`.kicad_pcb\` : double bande côté cathode de la diode ; « + » côté anode de la LED et côté + de la pile ; « + » sur un condensateur d'au moins 1 µF dont exactement une broche est à la masse (le + est l'autre).
Limites : le schéma n'a pas de condensateur polarisé : un chimique entre deux points hors masse n'est pas marqué, et un condensateur non polarisé de 1 µF ou plus vers la masse reçoit un « + » sans objet. Test : \`test-polarity.ts\`.
`;export{e as default};