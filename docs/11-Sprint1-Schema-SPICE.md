---
tags: [sprint, simulation]
---
# Sprint 1 : schéma + simulation

Code : `app/src/sim/` (netlist, solveur, export), `app/src/core/library.ts`, `app/src/ui/Editor.tsx`.

## Choix technique : solveur maison plutôt que ngspice WASM
- ~150 lignes TypeScript, ~2 Ko gz, hors-ligne, instantané. ngspice WASM (>1 Mo) reste un plugin ultérieur pour les cas avancés (transistors, AC).
- **Méthode** : analyse nodale modifiée (MNA), élimination de Gauss, Newton avec limitation de tension pour LED/diodes, Euler arrière pour les condensateurs.
- **Pièces** : résistance, condensateur, LED (couleur → Vf), diode, source DC, masse.
- **Export `.cir`** : lisible par ngspice, LTspice, KiCad.

## Vérifié (scripts/test-sim.ts)
Diviseur 9 V (6 V), LED + 470 Ω (14,9 mA, Vf ≈ 2 V), diode inverse (≈ 0 A), RC transitoire (63 % à τ), LED sans résistance (avertissement), export SPICE, alias de broches venant d'autres fichiers.

## Éditeur
Placer, déplacer (grille 100 mils), pivoter, supprimer, annuler (50 niveaux), tracer des fils broche à broche, modifier valeurs, simulation en direct (tensions sur les broches, LED qui s'allume, courants, avertissements), courbe transitoire avec sonde.

## Limites connues
Pas de transistor/ampli-op/inductance/AC ; sources DC seulement ; pas de zoom/pan ; sur `.dez` externes seules les pièces de la bibliothèque sont simulées ; précision Euler arrière ~1 %.

Suite : [[05-Materiel-et-protocoles]] (sprint 2).

## NE555 simulé (modèle simplifié)
Un DIP-8 de modèle **NE555** est simulé ; le LED clignote avec **▶ Simuler** (schéma et plaque d'essai), en temps réel, par pas de 1 ms.
Modèle : diviseur 3 × 5 kΩ (CTRL à 2/3), bascule TRIG < 1/3, THR > 2/3, RESET < 0,7 V ; sortie = 100 Ω vers VCC ou 10 Ω vers la masse ; décharge = 10 Ω.
Exemple astable : R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–masse), RST à VCC → période 0,72 s.
Limites : sortie haute plus optimiste que le composant réel, pas de consommation propre ni de temps de commutation, pas d'export SPICE du 555 ; au-delà d'environ 50 Hz l'animation n'est pas fiable (utiliser « Tracer » avec une durée adaptée). RST en l'air est considéré inactif (à relier à VCC en vrai). CEM : 100 nF entre VCC et masse au plus près, 10 nF sur CTRL.

## Exemple « clignotant NE555 »
Bouton **Exemple NE555** (`core/sample555.ts`, test `scripts/test-sample555.ts`) : schéma, plaque d'essai et circuit imprimé (53 × 41 mm, plan de masse B.Cu) déjà prêts. C2 100 nF au plus près des alimentations, C3 10 nF sur CTRL. Le test vérifie le clignotement (schéma et plaque), la plaque conforme, DRC et CEM sans alerte.
Le schéma garde désormais les coudes enregistrés des fils tant que les pièces n'ont pas bougé.
