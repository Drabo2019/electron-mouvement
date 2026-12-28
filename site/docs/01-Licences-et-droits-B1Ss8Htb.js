var e=`---
tags: [legal]
---
# Licences et droits (vérifié le 2026-12-06 via l'API GitHub)

## designElectronics — rORrEtboLt/designElectronics
| Élément | Constat | Conséquence |
|---|---|---|
| Code | **MIT**, © 2026 Nesara Hippla (GitHub affiche « Other/NOASSERTION » car le fichier ajoute une phrase sur les polices, mais le texte est MIT standard) | Utiliser, modifier, fusionner, **publier, vendre**, y compris en closed-source. **Obligation : conserver la notice de copyright + texte MIT.** |
| Polices (Lato, Source Code Pro) | SIL OFL 1.1 | Redistribuables/embarquables ; ne pas les vendre seules ; pas de renommage « Reserved Font Name » |
| FreeType & libs tierces | Listées dans \`THIRD_PARTY_NOTICES.md\` | Reprendre les notices dans notre écran « Licences » |
| \`CLA.md\` | S'applique **uniquement si on contribue en amont** (cession de licence élargie au mainteneur, y compris propriétaire) | Un fork privé/public n'est pas concerné. Ne contribuer en amont que si on accepte ce CLA. |
| Marque/nom « designElectronics » | Pas de licence de marque | Renommer notre produit (Electro-Labor) et écrire « basé sur designElectronics » dans À propos |
| Dons/sponsor Treant Labs | Hors licence | Ne pas réutiliser leurs liens/logos |

**Verdict : OUI, on a le droit de l'adapter et l'améliorer** (MIT), avec attribution. Recommandé : demander un accord courtois à l'auteur si on veut un partenariat.

## Robotics Lab — robotics-lab-app.vercel.app
- Aucun dépôt ni \`LICENSE\` accessible (404). Pile : three.js (MIT) + JS vanilla, ~59 Ko d'\`app.js\`.
- **Aucune licence = tous droits réservés.** On s'inspire des *idées* (8 cartes 3D, démontage/assemblage, missions guidées, quiz, comparatif) mais **on ne copie ni code, ni modèles 3D, ni textes**. On recrée avec three.js (MIT) et nos propres modèles.
- Action : écrire à l'auteur pour demander une licence/partenariat.

## Vidéo YouTube f_xyAkqJ1gE
- « These Websites are Goldmines for Electronics Engineers » (chaîne ToP Projects Compilation). Seules les métadonnées étaient lisibles (pas de transcription). Sert de liste de sites ; chacun devra être vérifié séparément (licence/API).

## Règles internes
1. Toute brique tierce → ligne dans \`THIRD_PARTY_NOTICES\` d'Electro-Labor.
2. Préférer MIT/Apache/BSD/OFL. Éviter GPL dans le binaire distribué (KiCad = GPL : utiliser ses **formats**, pas son code ; ngspice est BSD-3 ✓.).
3. Les formats propriétaires (Altium) : n'utiliser que les exports documentés/ouverts.
`;export{e as default};