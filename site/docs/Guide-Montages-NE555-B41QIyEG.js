var e=`---
tags: [guide, formation, ne555, cem]
---
# Deux montages avec le NE555 : clignotant et temporisation

Matériel d'apprentissage : alimentation par **pile 9 V** uniquement. Ne rien relier au secteur.

## 1. Le NE555 en bref

Un circuit à 8 broches, alimenté de 4,5 à 16 V. Il compare une tension à deux seuils et fait basculer sa sortie.

| Broche | Nom | Rôle |
|---|---|---|
| 1 | GND | masse |
| 2 | TRIG | sous 1/3 de l'alimentation : la sortie passe à l'état haut |
| 3 | OUT | sortie |
| 4 | RST | à la masse : sortie forcée à l'état bas. Au repos, relier au + |
| 5 | CTRL | seuil interne ; 10 nF vers la masse |
| 6 | THR | au-dessus de 2/3 : la sortie repasse à l'état bas |
| 7 | DIS | décharge le condensateur quand la sortie est basse |
| 8 | VCC | alimentation |

**Repérer la broche 1 :** encoche ou point sur le boîtier. Encoche à gauche, la broche 1 est en bas à gauche ; on compte ensuite dans le sens inverse des aiguilles d'une montre.

## 2. Montage A : le clignotant (astable)

Dans l'application : **Exemple NE555**, puis **▶ Simuler**.

| Repère | Valeur | Entre | Marquage |
|---|---|---|---|
| R2 | 10 kΩ | + et broche 7 | marron, noir, orange |
| R3 | 47 kΩ | broches 7 et 6 | jaune, violet, orange |
| C1 | 10 µF chimique | broche 6 (patte +) et masse | bande claire = patte − |
| C2 | 100 nF céramique | broches 8 et 1 | « 104 » |
| C3 | 10 nF céramique | broche 5 et masse | « 103 » |
| R1 | 470 Ω | broche 3 et anode de la LED | jaune, violet, marron |
| LED1 | rouge | cathode à la masse | patte longue = anode |

À relier aussi : broche 2 à broche 6, broche 4 au +, broche 1 à la masse.

**Fonctionnement.** C1 se charge à travers R2 et R3. À 2/3 de l'alimentation, la sortie bascule et la broche 7 décharge C1 à travers R3. À 1/3, la charge recommence.

- Période : T = 0,693 × (R2 + 2 × R3) × C1 = **0,72 s**
- LED allumée : (R2 + R3) / (R2 + 2 × R3) = **55 %** du temps

**À essayer :** C1 = 100 µF donne environ 7 s ; C1 = 1 µF, environ 14 clignotements par seconde.

## 3. Montage B : la temporisation (monostable)

Un appui bref allume la LED pendant une durée fixe. Pas d'exemple tout prêt : câblez-le dans le schéma.

| Repère | Valeur | Entre |
|---|---|---|
| Rt | 10 kΩ | + et broche 2 (maintient la broche au repos) |
| SW1 | bouton poussoir | broche 2 et masse |
| R | 100 kΩ (marron, noir, jaune) | + et broches 6 et 7 reliées |
| C | 10 µF chimique | broche 6 (patte +) et masse |
| R1 + LED | 470 Ω | broche 3 vers la masse |

Plus : broches 8 et 4 au +, broche 1 à la masse, 100 nF entre 8 et 1, 10 nF sur la broche 5.

Durée : t = 1,1 × R × C = **1,1 s**. Si le bouton reste enfoncé plus longtemps, la LED reste allumée jusqu'au relâchement.

## 4. Sur la plaque d'essai

1. Pile débranchée.
2. NE555 à cheval sur la rainure, encoche à gauche.
3. Alimentation et masse d'abord, puis C2 au plus près des broches 8 et 1.
4. Les autres composants, avec des fils courts.
5. Vérifier avec **Vérifier / schéma**, puis à l'œil : polarité de C1 et de la LED.
6. Brancher la pile. Si le circuit ou la pile chauffe, débrancher tout de suite.

## 5. Fabriquer la carte

La carte de l'exemple mesure 53 × 41 mm, avec des pistes sur les deux faces et un plan de masse dessous.

1. **Vérifier (DRC)** et **Vérifier CEM**.
2. Imprimer ou ouvrir le \`.kicad_pcb\` et poser les vrais composants dessus : pas des pattes, taille des boîtiers. Un chimique de 10 µF a souvent un pas de 2 à 2,5 mm pour des pastilles à 5,08 mm : écarter ses pattes.
3. Commander chez un fabricant (**Export Gerber**). Faites-lui vérifier les fichiers. La gravure maison est difficile ici : deux faces, trous non métallisés.

**Polarités.** La sérigraphie marque un « + » près de V1, de C1 et de LED1. Sur la carte de l'exemple, vue de dessus : + de la pile en haut du bornier V1 ; + de C1 à gauche ; anode de LED1 à gauche.

### Soudure
- Ordre : résistances, support DIP-8, condensateurs céramiques, chimique, LED, bornier.
- Souder un **support** et enficher le NE555 ensuite : pas de surchauffe, remplacement facile.
- Fer à 300-330 °C avec plomb, 340-370 °C sans plomb. Chauffer pastille et patte ensemble 2 à 3 s, puis apporter l'étain.
- Aérer, se laver les mains, porter des lunettes pour couper les pattes.
- Avant la pile : contrôle visuel, puis ohmmètre entre + et masse (pas de court-circuit).

## 6. CEM : pourquoi ces choix

| Choix | Raison |
|---|---|
| 100 nF contre les broches 8 et 1 | Le NE555 bipolaire tire une forte pointe de courant à chaque bascule ; le condensateur la fournit sur place |
| 10 nF sur CTRL | Filtre le seuil interne contre les parasites |
| Plan de masse continu | Boucles de retour courtes |
| Composants de temporisation près du circuit | La broche 6 et la broche 2 sont sensibles |
| Condensateur près d'une entrée à bouton | Un bouton touché ou câblé capte décharges et parasites |

Pour la temporisation avec un bouton éloigné, ajouter 10 à 100 nF et une résistance série près de la broche 2, puis vérifier que l'appui déclenche toujours. Aucun de ces choix ne prouve la conformité CEM : voir [[Guide-CEM-PCB]].

## 7. Pannes fréquentes

| Symptôme | Causes à vérifier |
|---|---|
| LED toujours éteinte | LED à l'envers ; broche 4 en l'air ou à la masse ; pile faible |
| LED toujours allumée (clignotant) | broche 2 non reliée à la 6 ; C1 absent ; clignotement trop rapide pour l'œil (C1 trop petit) |
| Durée très différente du calcul | valeur de résistance mal lue ; tolérance du chimique (souvent ± 20 %) |
| Déclenchements tout seuls | Rt absente ; fils longs sur la broche 2 ; découplage absent |
| Le circuit chauffe | monté à l'envers ; sortie en court-circuit. Débrancher |

## 8. La simulation n'est pas le montage réel

Le modèle du NE555 est simplifié : tension de sortie plus haute qu'en vrai (le courant dans la LED sera plus faible), pas de rebonds du bouton, pas de parasites. Voir [[11-Sprint1-Schema-SPICE]].
`;export{e as default};