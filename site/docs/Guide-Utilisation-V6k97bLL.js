var e=`---
tags: [guide]
---
# Guide d'utilisation

1. **Créer** : *Exemples* ▸ LED, NE555, relais, ESP32, amplificateurs opérationnels, ou *Nouveau montage*.
2. **Placer** : ouvrir le tiroir des pièces ▸ choisir une pièce. Zoom : molette, boutons ou pincement à deux doigts.
3. **Câbler** : relier deux broches sur le dessin.
4. **Simuler** : ▶ *Simuler* ; les LED s'allument. **🧪 Tester mon circuit** vérifie les connexions, les limites et le fonctionnement attendu.
5. **Vues** : Plaque d'essai ⇄ Schéma ⇄ Circuit imprimé ⇄ Boîtier (synchronisées).
6. **Matériel** : onglet *Matériel* ▸ Démo / USB-Série / Bluetooth LE / WebSocket ▸ *Connecter*. Les mesures reçues sont tracées et exportables en CSV.
7. **Exporter** : *Enregistrer* (\`.dez\`), KiCad, SPICE, Gerber et liste de pièces.
8. **Partager** : onglet *Communauté* ▸ publier un projet (fichier \`.emproject.json\`) à transmettre par clé USB ou messagerie. Ou bouton *📤 Partager* de l'atelier : lien et QR code.
9. **Réglages** : thème, langue, ⚡ économie de données, symboles CEI/ANSI.

## Raccourcis
\`R\` pivoter · \`Suppr\` effacer · \`Ctrl+Z\` annuler · \`Ctrl+Y\` rétablir.

## Dépannage
| Symptôme | Cause probable | Solution |
|---|---|---|
| Carte non détectée | câble charge-seule / pilote | autre câble, installer CH340/CP210x |
| iPhone ne voit pas la carte | pas d'USB web sur iOS | Bluetooth LE ou WebSocket |
| App lente | téléphone modeste | activer *Économie de données* |
`;export{e as default};