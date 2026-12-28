var e=`---
tags: [guide, m6]
---
# Guide de publication : Android, iOS, PWA

> **État au 12/12/2026 : rien de ce qui suit n'a été exécuté de bout en bout.** Seule la PWA est prête ([[09-Roadmap]], « État du M6 »). Le SDK Android n'est pas installé sur le poste de travail, aucun Mac ni compte Apple n'est disponible, et aucun appareil bas de gamme n'a servi de test. Les commandes ci-dessous sont à valider au premier essai ; les écarts seront notés ici.

## 1. Choisir le canal
| Canal | Matériel nécessaire | USB / Bluetooth depuis l'application | Coût |
|---|---|---|---|
| **PWA** (lien) | aucun | oui sur PC et Android Chrome | hébergement statique |
| **Android, enveloppe Chrome (TWA)** | adresse HTTPS publique | oui (c'est Chrome qui tourne) | 25 $ une fois (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **non, à notre connaissance** : la WebView n'expose pas Web Serial ni Web Bluetooth, il faudrait des plugins natifs (à confirmer sur appareil) | 25 $ une fois |
| **iOS** | Mac + Xcode, compte Apple | non depuis le navigateur ; plugin BLE natif à prévoir | 99 $ par an |

Recommandation : **PWA d'abord**, puis **TWA** pour Android. Capacitor n'est justifié que si l'on veut des fonctions natives (plugins BLE ou USB). Le [[Guide-Installation]] d'origine proposait Capacitor sans mentionner cette limite.

## 2. Prérequis communs
1. PWA hébergée en HTTPS (voir [[Guide-Installation]], partie C).
2. \`npm run build\` passe (budget ≤ 300 Ko gz) et \`npm test\` passe.
3. Icônes PNG 192, 512 et maskable présentes (faites).
4. Identifiant d'application : \`app.electronmouvement\` (à confirmer, inchangeable après publication).

## 3. Android, enveloppe Chrome (TWA) avec Bubblewrap
Prérequis : Node ≥ 20, Java 17 ou plus (Java 24 présent sur le poste), SDK Android (Bubblewrap peut le télécharger).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<adresse>/manifest.webmanifest
bubblewrap build        # produit app-release-bundle.aab et app-release-signed.apk
\`\`\`
1. Bubblewrap crée une **clé de signature** : la sauvegarder hors du dépôt (jamais commitée), la perdre empêche toute mise à jour.
2. Relier l'application au site : publier \`/.well-known/assetlinks.json\` avec l'empreinte SHA-256 de la clé (Bubblewrap l'affiche). Sans ce fichier, la barre d'adresse Chrome reste visible.
3. Tester l'\`.apk\` signé sur un téléphone (partie 6), puis envoyer l'\`.aab\` à Google Play.

## 4. Android, Capacitor (si fonctions natives nécessaires)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio : Build ▸ Generate Signed Bundle / APK
\`\`\`
- L'application est alors dans une WebView : **vérifier en premier** si le pont série et Bluetooth fonctionnent. Sinon, ajouter des plugins natifs avant de publier.
- Service worker : fonctionne en WebView sur \`https://\` ; avec le schéma \`capacitor://\` il faut le valider.

## 5. iOS (TestFlight)
Un Mac avec Xcode et un compte Apple Developer (99 $ par an) sont indispensables.
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode : Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight : ajouter des testeurs (jusqu'à 10 000) par e-mail ou lien public ; la première version passe une revue Apple.
- Sans Mac : rester sur la PWA (« Sur l'écran d'accueil »). Limite : aucun accès USB ni Bluetooth depuis Safari.
- Apple refuse parfois les applications qui ne sont qu'un site emballé : prévoir au moins une fonction native ou hors-ligne documentée.

## 6. Test sur appareil bas de gamme (critère de validation du M6)
Appareil visé : Android avec 2 Go de mémoire ou moins.
- [ ] Installation depuis le lien (PWA) ou depuis l'\`.apk\`, taille de l'installation notée.
- [ ] Premier lancement en 4G faible : temps avant que le texte et les boutons soient utilisables.
- [ ] Le **mode léger s'active seul** (⚡ coché) et l'accueil montre l'ESP32 plate.
- [ ] Mode avion après une première visite : l'application s'ouvre et un circuit simple se simule.
- [ ] Carte ESP32 branchée en OTG : détectée, moniteur série et envoi d'un programme.
- [ ] Ouvrir l'éditeur de schéma, glisser une pièce, lancer une simulation : pas de blocage visible.
- [ ] Noter : modèle, version d'Android, navigateur, temps mesurés, tout écart avec ce guide.

## 7. Publication et mises à jour
- **PWA** : redéployer \`app/dist\` ; les appareils reçoivent la nouvelle version au prochain lancement.
- **Google Play** : créer la fiche (titre, description, captures, politique de confidentialité), envoyer l'\`.aab\`, passer d'abord par un test interne ou fermé.
- **App Store / TestFlight** : fiche App Store Connect, build envoyé depuis Xcode.
- **Version** : augmenter le numéro de version à chaque envoi (le store refuse un numéro déjà utilisé).
- **Licences** : la page Licences de l'application et \`licences.txt\` doivent accompagner chaque publication ([[01-Licences-et-droits]]).

## 8. Reste à faire
Valider le chemin Android (TWA), mesurer sur un vrai appareil bas de gamme, décider d'une adresse d'hébergement publique, puis évaluer iOS (Mac et compte Apple requis).
`;export{e as default};