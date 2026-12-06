---
tags: [guide]
---
# Guide d'utilisation (cible)

1. **Créer** : *Nouveau* ▸ choisir un modèle (LED, 555, Arduino, solaire).
2. **Placer** : *Pièces* ▸ toucher une pièce ▸ toucher la grille. Pincer pour zoomer.
3. **Câbler** : glisser d'une broche à une autre. Fils rouge = +, noir = masse.
4. **Simuler** : ▶ ; les LED s'allument, le multimètre virtuel affiche V/A. Les *specs* ✓/✗ se mettent à jour.
5. **Vues** : Breadboard ⇄ Schéma ⇄ PCB ⇄ 3D (liées).
6. **Matériel** : *Connecter* ▸ Série / BLE / SCPI ▸ choisir l'appareil ▸ *Mesurer* ou *Téléverser*.
7. **Exporter** : `.em`, `.dez`, KiCad, Gerber, BOM, PDF.
8. **Partager** : fichier, Bluetooth, QR.
9. **Réglages** : thème, langue, mode économie de données, unités IEC/ANSI.

## Raccourcis
`Espace` simuler · `R` pivoter · `W` fil · `Suppr` effacer · `Ctrl+Z/Y` annuler/rétablir · `Ctrl+S` enregistrer.

## Dépannage
| Symptôme | Cause probable | Solution |
|---|---|---|
| Carte non détectée | câble charge-seule / pilote | autre câble, installer CH340/CP210x |
| iPhone ne voit pas la carte | pas d'USB web sur iOS | passerelle BLE/Wi-Fi |
| App lente | téléphone modeste | activer *Économie de données* |
