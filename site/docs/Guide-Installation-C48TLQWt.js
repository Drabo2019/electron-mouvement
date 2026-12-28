var e=`---
tags: [guide]
---
# Guide d'installation

Electro-Labor est une application web installable (PWA) : un seul code pour PC, Android et iPhone. Pour les versions Android (APK/AAB) et iOS (TestFlight), voir [[Guide-Publication-Stores]].

> Adresse de l'application : **à renseigner** (aucun hébergement public n'existe encore, voir la partie C).

## A. L'installer sur un appareil

### Android (Chrome)
1. Ouvrir l'adresse de l'application dans Chrome.
2. Menu ⋮ ▸ **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
3. L'icône apparaît sur l'écran d'accueil ; l'application s'ouvre sans barre d'adresse.

### iPhone / iPad (Safari uniquement)
1. Ouvrir l'adresse dans **Safari** (pas Chrome).
2. Bouton Partager ▸ **Sur l'écran d'accueil**.
3. Limites : pas de port USB depuis le navigateur ; voir D.

### PC (Chrome ou Edge)
Icône d'installation dans la barre d'adresse, ou menu ▸ **Installer Electro-Labor**. Firefox et Safari bureau ouvrent l'application mais ne la présentent pas comme une application installée.

## B. Hors-ligne et mises à jour
- Après la première visite, l'application fonctionne sans connexion. MicroPython (émulation) et le catalogue de puces sont téléchargés au premier usage, puis gardés.
- Une nouvelle version est détectée automatiquement ; un bandeau propose de recharger.
- **Mode léger (⚡)** : sans animation ; l'accueil montre une ESP32 plate à la place de la scène 3D. Il s'active tout seul si l'appareil a 2 Go de mémoire ou moins, 2 cœurs ou moins, ou si l'économie de données est demandée. Le bouton ⚡ donne le dernier mot et son choix est mémorisé.
- **Plugins** : *Modules ▸ Importer .empack* (sans internet).

## C. Héberger l'application (pour qui la publie)
Une PWA exige du **HTTPS** (sauf \`localhost\`) et un hébergement de fichiers statiques.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os requis si votre npm est configuré avec os=linux
npm run build                       # produit app/dist ; échoue si le chargement initial dépasse 300 Ko gz
\`\`\`
Déposer le contenu de \`app/dist\` à la racine d'un hébergeur statique (le build utilise des chemins relatifs : un sous-dossier convient aussi). Le dépôt \`Drabo2019/Hardware-Tools\` est **privé** : la page publique n'est pas encore choisie.

Vérifier après mise en ligne :
- \`manifest.webmanifest\` répond, avec les icônes 192, 512 et maskable ;
- l'invite « Installer » apparaît sur Android ;
- l'application s'ouvre en mode avion après une première visite.

## D. Matériel
| Appareil | Carte en USB | Carte en Bluetooth |
|---|---|---|
| PC Chrome / Edge | oui (Web Serial) | oui (Web Bluetooth, service NUS) |
| Android Chrome | oui, avec câble USB OTG | oui |
| iPhone / iPad | non | non depuis Safari (voir [[Guide-Publication-Stores]]) |
| Firefox, Safari bureau | non | non |

- Câble : un câble « charge seule » ne transmet pas de données (cause n°1 de carte non détectée).
- Pilotes Windows : CH340 ou CP210x selon la carte.
- Le blocage « Zugriff verweigert » / port occupé : fermer tout autre onglet ou programme connecté à la carte, au besoin rebrancher l'USB.

## E. Développer
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # serveur de développement
npm test         # toute la logique (simulation, import/export, cartes, émulation)
npm run build    # build + budget de poids
\`\`\`
Prérequis : Node ≥ 20.

## F. Documentation (Obsidian)
Installer Obsidian, **Ouvrir un dossier comme coffre** → \`Hardware-Tools/vault\`.
`;export{e as default};