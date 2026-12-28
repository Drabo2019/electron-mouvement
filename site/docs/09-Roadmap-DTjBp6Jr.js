var e=`---
tags: [roadmap]
---
# Roadmap (proposition C)

| Jalon | Contenu | Vérification |
|---|---|---|
| **M0 Fondations** | Repo, shell React+Vite, thèmes clair/sombre, i18n FR/EN, CI avec budget de poids, page Licences | Lighthouse PWA ≥ 90, ≤ 300 Ko |
| **M1 Schéma + SPICE** | Éditeur schéma SVG, pièces de base, ngspice WASM, lecture/écriture \`.dez\` | 10 circuits d'exemple simulés = valeurs de référence |
| **M2 Matériel** | Pont série Arduino/ESP32, moniteur, tracé temps réel, flash ESP/AVR | Test avec vraie carte |
| **M3 EDA** | Import KiCad/EasyEDA, export Gerber/BOM, DRC | Gerbers lus dans un visualiseur tiers |
| **M4 Instruments** | SCPI : oscillo, générateur, alim, multimètre ; jumeau numérique | Test sur un appareil réel |
| **M5 3D & formation** | Cartes 3D (modèles originaux), missions, mode formateur, packs \`.empack\` | Essai avec un groupe d'élèves |
| **M6 Stores** | Android (APK/AAB), iOS (TestFlight), site PWA ; guides complets | Installation sur appareil bas de gamme |

## État du M6 (12 décembre 2026)
- **PWA faite** (commit \`5af09b6\`) : icônes PNG 192, 512, maskable (fond plein cadre, motif à 80 %) et \`apple-touch-icon\` ; manifeste mis à jour ; meta description et \`robots.txt\`. Chargement initial 86,7 Ko gz sur 300.
- **Lighthouse mobile (4×)** : accessibilité 100, bonnes pratiques 100, performance ~67. La catégorie « PWA » n'existe plus dans Lighthouse 13 : le critère « ≥ 90 » du M0 ne se mesure plus tel quel. SEO (83) corrigé mais non remesuré.
- **Performance non résolue** : une tâche de 3,6 à 5 s hors script au chargement (~0,9 s sans ralentissement du processeur ; page vide sur la même machine : 99). Cause : les dégradés CSS de l'accueil (\`.hbench\`, \`.board\`, \`.b3 i.t\`), coût réparti, aucune règle seule. Pas en cause : animations, service worker, \`filter\`/\`box-shadow\`. Piste : simplifier l'accueil sur appareil léger (le mode \`lite\` existe).
- **Accueil allégé** (commit \`53b03eb\`) : mode léger = ESP32 DevKit en SVG plat (vue de dessus, sans animation) à la place de la scène 3D ; activé par défaut si économie de données, mémoire ≤ 2 Go ou ≤ 2 cœurs, le bouton ⚡ l'emporte (seul son clic est mémorisé). Mode standard : scène 3D inchangée, montée au repos après le premier affichage. Mesure Lighthouse mobile 4× en mode léger : blocage 4,0–4,6 s → 1,7 s, score ~69 ; mode standard trop variable (62 à 92) pour conclure. Reste une tâche de ~1,7 s non identifiée ; aucun test sur un vrai téléphone (mesures faites sur le PC, navigateur sans fenêtre). Testé sans effet sur la mesure : animations, ombres floues, \`filter\`, \`overflow:hidden\`, 3D aplatie, \`lite\` seul. **Plus tard** : scène 3D avec ESP32 et ses infos (broches, étiquettes).
- **Guides rédigés (12/12)** : [[Guide-Installation]] réécrit (installation PWA, hors-ligne, mode léger, matériel, hébergement, développement) et [[Guide-Publication-Stores]] créé (choix du canal, TWA, Capacitor, iOS, liste de test bas de gamme). Procédures Android/iOS **non exécutées**. Point d'attention : une WebView Capacitor n'exposerait pas Web Serial/Bluetooth (à confirmer) ; la TWA les conserve. Les deux guides sont traduits en en/de/pt/ar/sw.
- **Pas fait** : APK/AAB Android (Capacitor, SDK Android à installer ; Java 24 présent), iOS/TestFlight (Mac + compte Apple requis), adresse d'hébergement publique, test sur appareil bas de gamme (critère de validation du M6). Installation PWA non essayée sur un vrai téléphone.

## Risques
- iOS : pas de Web Serial/USB → BLE/Wi-Fi uniquement.
- Poids du WASM SPICE → compression + chargement conditionnel.
- Propriété intellectuelle : modèles 3D et leçons à créer nous-mêmes.
- Données de pièces locales : modèle communautaire à animer.

Lié : [[03-Propositions]].
`;export{e as default};