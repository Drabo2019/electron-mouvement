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
