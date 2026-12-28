var e=`---
tags: [guide, formation, pcb, cem]
---
# Guide CEM et fabrication de circuits imprimés

La **CEM** (compatibilité électromagnétique) : la carte ne doit pas perturber les autres appareils (**émission**) ni être perturbée par eux (**immunité**).

> Appliquer ces règles réduit les risques, mais ne prouve pas la conformité. Un DRC sans erreur non plus. Seuls des essais le montrent.

Les valeurs chiffrées sont des points de départ. La fiche technique du composant et les règles du fabricant passent avant.

## 1. Le processus, étape par étape

| Étape | Ce qu'on fait | Question CEM à se poser |
|---|---|---|
| 1. Cahier des charges | Tensions, courants, fréquences, environnement, normes | Quelles sources et quelles victimes ? |
| 2. Schéma | Composants, découplage, protections | Chaque entrée/sortie est-elle protégée et filtrée ? |
| 3. Empilage | Nombre de couches, plans | Chaque signal a-t-il un plan de référence voisin ? |
| 4. Placement | Position des pièces | Les boucles critiques sont-elles courtes ? |
| 5. Routage | Pistes, plans, vias | Le courant de retour a-t-il un chemin continu ? |
| 6. Vérification | ERC, DRC, relecture | La liste de la section 6 est-elle cochée ? |
| 7. Fichiers | Gerber, perçage, nomenclature | Relus dans un visualiseur Gerber ? |
| 8. Fabrication et assemblage | Gravure, soudure | Contrôle visuel et continuité faits ? |
| 9. Essais | Mise sous tension limitée en courant, mesures, CEM | Mesuré, pas supposé |

## 2. Les règles CEM

### L'idée de base : tout courant fait une boucle
Le courant part par la piste et **revient**. En haute fréquence, il revient juste sous la piste, dans le plan de masse. Plus la boucle est grande, plus elle rayonne et capte.

### Plans de masse
- Un plan **continu**, sans fente ni découpe sous les signaux.
- Sur 2 couches : une face surtout réservée à la masse.
- À partir de signaux rapides (USB, horloges de dizaines de MHz, radio) : préférer 4 couches, par exemple signal / masse / alimentation / signal.
- Ne pas séparer masse analogique et numérique par réflexe : séparer plutôt les **zones de placement** sur un plan commun.

### Vias de masse
- Un via à côté de chaque pastille de masse, avec une liaison courte.
- Quand un signal change de couche, un via de masse près de son via.
- **Couture** entre plans : écart inférieur à λ/20. Sur FR4, environ 7 cm à 100 MHz et 7 mm à 1 GHz.
- Un via qui n'est relié à aucun plan ni à aucune piste ne sert à rien.

### Découplage
- 100 nF céramique par broche d'alimentation, au plus près, avec des liaisons courtes vers le plan.
- Un réservoir (par exemple 10 µF) par zone ou à l'entrée de la carte.
- Le courant doit passer par le condensateur avant d'atteindre la broche.

### Signaux rapides et horloges
- Pistes courtes, loin des bords et des connecteurs.
- Écart entre pistes sensibles d'au moins 3 fois la largeur de piste (règle « 3W »).
- Résistance série (22 à 47 Ω) près de la sortie pour adoucir les fronts.
- Paires différentielles : côte à côte, même longueur, impédance demandée par le bus.
- Quartz collé au microcontrôleur, rien ne passe dessous.

### Alimentations à découpage
- La boucle qui commute (interrupteur, diode, condensateur d'entrée) doit être la plus petite possible.
- Nœud de commutation compact ; piste de contre-réaction éloignée de l'inductance.
- Suivre le routage proposé dans la fiche technique.

### Connecteurs, câbles et protections
Les câbles sont souvent les principales antennes.
- Protection ESD (diode TVS) **au connecteur**, avant tout autre composant, avec une masse très courte.
- Filtrage à l'entrée : RC, ferrite, self de mode commun selon le signal.
- Regrouper les connecteurs sur un même côté de la carte.
- Prévoir des broches de masse dans les nappes, intercalées entre les signaux.
- Charges inductives (relais, moteur) : diode de roue libre au plus près.

### Blindage
En dernier recours, après le placement et les plans. Un blindage mal relié à la masse peut aggraver la situation.

## 3. Erreurs à éviter

| Erreur | Conséquence | Correction |
|---|---|---|
| Piste qui traverse une fente du plan | Grande boucle, rayonnement | Contourner la fente ou la combler |
| Condensateur de découplage éloigné | Découplage inefficace | Le coller à la broche |
| Cuivre flottant | Capte et réémet | Le relier à la masse ou le retirer |
| TVS placée loin du connecteur | La décharge atteint le circuit | TVS au connecteur |
| Horloge le long du bord | Rayonnement | Rentrer la piste, plan dessous |
| Masse « en guirlande » par une piste fine | Bruit commun entre circuits | Plan de masse |
| Entrée de microcontrôleur en l'air | Déclenchements aléatoires | Résistance de tirage |
| Piste de puissance trop fine | Échauffement, chute de tension | 1 A : environ 0,3 mm (cuivre 35 µm externe, +10 °C, IPC-2221) |
| Pas de points de test | Dépannage difficile | En prévoir sur les alimentations et signaux clés |
| Empreinte non vérifiée | Composant impossible à souder | Comparer à la fiche, imprimer à l'échelle 1:1 |

## 4. Techniques de confection

| Méthode | Pour quoi | Atouts | Limites |
|---|---|---|---|
| Plaque d'essai (breadboard) | Valider une idée | Sans soudure | Mauvaise en haute fréquence |
| Plaque à pastilles | Prototype unique, basse fréquence | Immédiat | Pas de plan de masse |
| Transfert de toner | 1 à 2 faces à l'atelier | Peu coûteux | Pistes fines difficiles |
| Insolation UV (résine photosensible) | 1 à 2 faces plus fines | Reproductible | Matériel et produits chimiques |
| Fraisage CNC | Prototype sans chimie | Rapide | Isolements plus larges, poussière |
| Fabricant industriel | Séries, 4 couches et plus | Vias métallisés, vernis, sérigraphie | Délai et frais d'envoi |

### Gravure artisanale
1. Imprimer le typon en vérifiant l'échelle et le sens (miroir selon la méthode).
2. Nettoyer et dégraisser le cuivre.
3. Transférer ou insoler, puis révéler.
4. Graver (persulfate de sodium ou perchlorure de fer).
5. Rincer, retirer le masque, percer.
6. Vérifier la continuité et l'absence de court-circuit.

**Sécurité :** gants, lunettes, local aéré. Ne jamais jeter les bains à l'évier : les porter en déchetterie.

**Vias à la maison :** les trous ne sont pas métallisés. Passer un fil et le souder des deux côtés.

### Soudure et assemblage
- Ordre : des composants les plus bas aux plus hauts.
- Fer à environ 300-330 °C avec plomb, 340-370 °C sans plomb. Aspirer les fumées.
- Une bonne soudure mouille la pastille et la patte, sans boule.
- Composants sensibles : bracelet antistatique.
- Une pastille noyée dans un plan sans **frein thermique** est difficile à souder.

**Secteur (230 V) :** ne pas fabriquer de carte reliée au secteur sans formation ; les distances d'isolement sont réglementées.

## 5. Normes et essais

Dans l'Union européenne, la CEM relève de la directive 2014/30/UE. Ailleurs, vérifier la réglementation du pays. La norme applicable dépend du produit.

| Référence | Sujet |
|---|---|
| EN 55032 / CISPR 32 | Émissions (appareils multimédia) |
| EN 55035 | Immunité (appareils multimédia) |
| IEC 61000-4-2 | Décharges électrostatiques |
| IEC 61000-4-3 | Immunité aux champs rayonnés |
| IEC 61000-4-4 | Transitoires rapides en salves |
| IEC 61000-4-5 | Ondes de choc |
| IEC 61000-4-6 | Perturbations conduites |

À l'atelier, des sondes de champ proche et un analyseur de spectre permettent de repérer les sources. C'est un pré-diagnostic, pas une certification.

## 6. Liste de contrôle avant fabrication
- [ ] Plan de référence continu sous les signaux
- [ ] 100 nF au plus près de chaque broche d'alimentation
- [ ] Protection et filtrage à chaque connecteur externe
- [ ] Boucles de découpage réduites
- [ ] Horloges et signaux rapides courts, loin des bords
- [ ] Vias de masse près des pastilles et des changements de couche
- [ ] Aucun cuivre flottant
- [ ] Largeurs de piste adaptées au courant
- [ ] Zones remplies, ERC et DRC sans erreur
- [ ] Gerber et perçage relus

## 7. Avec l'éditeur PCB de l'application
D'après [[16-Sprint6-Editeur-PCB]], il ne permet pas encore d'appliquer tout ce guide :
- des vias de masse reliés au plan (bouton « Via de masse »), un plan sur une ou deux faces et la couture automatique au pas de 5 mm (bouton « Couture auto », plan sur les deux faces). La couture ne remplace pas le via à placer près de chaque pastille de masse et de chaque changement de couche ;
- freins thermiques automatiques sur les pastilles de masse (4 rayons de 0,5 mm, fente de 0,25 mm ; les vias restent pleins), non réglables : pour un fort courant ou une liaison haute fréquence, une connexion pleine se règle dans KiCad ;
- composants traversants seulement : 2 broches, connecteur 4 broches et DIP-8. Le bouton « Vérifier CEM » signale un découplage ou une protection absents ou à plus de 10 mm, un plan de masse absent et un via de signal sans via de masse voisin. Il ne vérifie ni la longueur des pistes, ni les fentes du plan.

Pour une carte avec exigences CEM, exporter en \`.kicad_pcb\` et finir dans KiCad.

Voir aussi [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};