var e=`---
tags: [sprint, simulation]
---
# Sprint 1 : schéma + simulation

Code : \`app/src/sim/\` (netlist, solveur, export), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Choix technique : solveur maison plutôt que ngspice WASM
- ~150 lignes TypeScript, ~2 Ko gz, hors-ligne, instantané. ngspice WASM (>1 Mo) reste un plugin ultérieur pour les cas avancés (transistors, AC).
- **Méthode** : analyse nodale modifiée (MNA), élimination de Gauss, Newton avec limitation de tension pour LED/diodes, Euler arrière pour les condensateurs.
- **Pièces** : résistance, condensateur, LED (couleur → Vf), diode, source DC, masse.
- **Export \`.cir\`** : lisible par ngspice, LTspice, KiCad.

## Vérifié (scripts/test-sim.ts)
Diviseur 9 V (6 V), LED + 470 Ω (14,9 mA, Vf ≈ 2 V), diode inverse (≈ 0 A), RC transitoire (63 % à τ), LED sans résistance (avertissement), export SPICE, alias de broches venant d'autres fichiers.

## Éditeur
Placer, déplacer (grille 100 mils), pivoter, supprimer, annuler (50 niveaux), tracer des fils broche à broche, modifier valeurs, simulation en direct (tensions sur les broches, LED qui s'allume, courants, avertissements), courbe transitoire avec sonde.

## Limites connues
Pas de transistor (sauf NPN, voir plus bas)/ampli-op/inductance/AC ; sources DC seulement ; pas de zoom/pan ; sur \`.dez\` externes seules les pièces de la bibliothèque sont simulées ; précision Euler arrière ~1 %.

Suite : [[05-Materiel-et-protocoles]] (sprint 2).

## NE555 simulé (modèle simplifié)
Un DIP-8 de modèle **NE555** est simulé ; le LED clignote avec **▶ Simuler** (schéma et plaque d'essai), en temps réel, par pas de 1 ms.
Modèle : diviseur 3 × 5 kΩ (CTRL à 2/3), bascule TRIG < 1/3, THR > 2/3, RESET < 0,7 V ; sortie = 100 Ω vers VCC ou 10 Ω vers la masse ; décharge = 10 Ω.
Exemple astable : R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–masse), RST à VCC → période 0,72 s.
Limites : sortie haute plus optimiste que le composant réel, pas de consommation propre ni de temps de commutation, pas d'export SPICE du 555 ; au-delà d'environ 50 Hz l'animation n'est pas fiable (utiliser « Tracer » avec une durée adaptée). RST en l'air est considéré inactif (à relier à VCC en vrai). CEM : 100 nF entre VCC et masse au plus près, 10 nF sur CTRL.

## Exemple « clignotant NE555 »
Bouton **Exemple NE555** (\`core/sample555.ts\`, test \`scripts/test-sample555.ts\`) : schéma, plaque d'essai et circuit imprimé (53 × 41 mm, plan de masse B.Cu) déjà prêts. C2 100 nF au plus près des alimentations, C3 10 nF sur CTRL. Le test vérifie le clignotement (schéma et plaque), la plaque conforme, DRC et CEM sans alerte.
Le schéma garde désormais les coudes enregistrés des fils tant que les pièces n'ont pas bougé.

## Transistor NPN
Pièce **Transistor NPN** (BC547, 2N3904, PN2222A) : schéma, simulation, plaque d'essai, circuit imprimé, Gerber, exports SPICE et KiCad, import KiCad. Cette section remplace la limite « pas de transistor » ci-dessus.
- **Brochage** (face plate vers soi, pattes 1 à 3) : BC547 = C B E ; 2N3904 et PN2222A = E B C. Une erreur de modèle inverse collecteur et émetteur : lire le marquage du composant. Le **P2N2222A** est en C B E : choisir BC547 pour le brochage.
- **Modèle** : Ebers-Moll, gain 200 pour les trois. Le gain réel varie d'un exemplaire à l'autre (environ 100 à 600) : en commutation, calculer la résistance de base avec un gain de 10.
- Avertissements : plus de 20 mA dans la base, ou collecteur au-delà du maximum (100 / 200 / 600 mA).
- Empreinte TO-92 aux pattes écartées à 2,54 mm ; le trait de sérigraphie est le côté plat.
- **CEM et protection** : résistance de base près du transistor ; résistance base-émetteur (100 kΩ) pour qu'il reste bloqué quand l'entrée est en l'air ; pour un relais ou un moteur, diode en roue libre aux bornes de la charge, au plus près, et boucle de courant courte vers la masse.
- Vérifié : \`test-npn.ts\` ; KiCad 10 sur 24 cartes (3 modèles, 8 orientations) : netlists schéma et carte identiques, DRC sans autre avis que la bibliothèque d'empreintes ; essai dans le navigateur.
- Limites : pas de PNP ni de MOSFET ; pas de capacités internes ni de temps de commutation ; pas de montage réel essayé ; l'import EasyEDA ignore les transistors ; le contrôle CEM ne vérifie pas la diode de roue libre.

## Moteur et relais
Pièces **Moteur CC** (résistance d'enroulement, 100 Ω par défaut) et **Relais** (SRD à un inverseur, bobine 5, 9 ou 12 V : 70, 225, 400 Ω).
- Relais simulé : colle à 75 % de la tension nominale, retombe sous 10 % ; avertissement si la bobine est sous-alimentée ou surchargée.
- Carte : empreinte du relais aux cotes de la bibliothèque KiCad (pastilles de 2,5 mm, perçage 1,3 mm) ; le moteur reste hors carte, deux bornes au pas de 5,08 mm percées à 1 mm.
- Plaque d'essai : les pattes du relais ne sont pas au pas de 2,54 mm, il est dessiné raccordé par 5 fils.
- **Vérifier CEM** : diode de roue libre absente, à l'envers ou à plus de 10 mm de la bobine ou du moteur ; condensateur de 100 nF absent des bornes du moteur.
- **Sécurité** : contacts du relais en très basse tension (24 V au plus). Les isolements de la carte (0,2 mm) ne permettent pas le secteur.
- Vérifié : \`test-loads.ts\` ; KiCad 10 sur 10 cartes (avec et sans plans, remplissage des zones) : netlists identiques, aucune erreur ; essai dans le navigateur.
- Limites : ni inductance (la surtension à la coupure n'est pas simulée), ni courant de démarrage ou de blocage du moteur ; un relais auto-maintenu n'est pas simulé en continu ; contacts non exportés en SPICE ; la polarité de la diode n'est pas jugée si le côté + ne peut pas être déduit ; aucun montage réel essayé.

## Exemple « relais »
Bouton **Exemple relais** (\`core/sampleRelay.ts\`, test \`scripts/test-sample-relay.ts\`) : bouton, BC547, relais 9 V, diode de roue libre et LED sur le contact NO ; carte 53 × 48 mm, plan B.Cu. Guide : [[Guide-Montage-Relais]].
`;export{e as default};