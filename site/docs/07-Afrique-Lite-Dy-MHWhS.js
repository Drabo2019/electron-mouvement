var e=`---
tags: [afrique, performance, formation]
---
# Afrique-Lite : conception pour connexions faibles

## Budgets (mesurés en CI)
| Élément | Budget |
|---|---|
| Premier chargement (HTML+JS+CSS, gzip/brotli) | **≤ 300 Ko** |
| Chaque plugin | ≤ 1,5 Mo |
| Pack de pièces de base (résistances, LED, 555, Arduino…) | ≤ 200 Ko |
| APK Android (shell seul) | ≤ 8 Mo |
| Mémoire | tourne sur Android 8 / 2 Go RAM |

## Tactiques
1. **PWA hors-ligne** : service worker, tout fonctionne sans réseau après la 1re visite.
2. **Zéro CDN, zéro police web distante** : polices système + sous-ensembles OFL (Latin, Arabe) embarqués.
3. **Mode économie de données** : désactive 3D, vidéos, animations ; icônes SVG ; images WebP/AVIF.
4. **Distribution sans internet** : plugins/leçons/packs \`.empack\` partagés par USB, Bluetooth, Nearby Share, ou **QR** pour petits circuits.
5. **Sync opportuniste** : file d'attente, reprise des téléchargements par morceaux.
6. **Consommation batterie** : animation 30 fps, pas de boucle inutile, thème sombre OLED réel (#000).
7. **Prix locaux** : BOM en XOF/NGN/KES/GHS/MAD…, catalogue de pièces *disponibles sur les marchés locaux* (saisi/édité par la communauté).

## Pédagogie (formations)
- **Mode formateur** : un projet « modèle » + vérifications automatiques (specs vivantes) ; l'élève voit ✓/✗ en direct.
- **Parcours** : LED → résistances → 555 → Arduino → capteurs → solaire → IoT.
- **Kits Afrique** : chargeur solaire, lampe LED, détecteur d'humidité du sol, alarme, compteur d'énergie, relais GSM.
- **Mode classe** : exports PDF des TP, QCM hors-ligne, scores locaux.
- **Langues** : voir [[08-Design-et-Marque]].
- Contenu des leçons sous licence ouverte (CC BY-SA) pour que d'autres formateurs adaptent.

Voir [[09-Roadmap]].
`;export{e as default};