var e=`---
tags: [guide, formation, transistor, relais, cem]
---
# Commander un relais avec un bouton et un transistor

Matériel d'apprentissage : alimentation par **pile 9 V** uniquement. **Jamais le secteur sur les contacts du relais** : 24 V au plus.

Dans l'application : **Exemple relais**, puis **▶ Simuler** et maintenir le bouton.

## 1. Pourquoi un transistor

La bobine du relais demande environ 40 mA. Un bouton pourrait la couper seul, mais une sortie de capteur ou de microcontrôleur ne le peut pas. Le transistor laisse un petit courant (3,8 mA ici) en commander un grand : le montage apprend ce principe, avec un bouton à la place de la sortie.

## 2. Composants

| Repère | Composant | Entre | Marquage ou repère |
|---|---|---|---|
| V1 | pile 9 V | + et masse | |
| SW1 | bouton poussoir 6 × 6 mm | + et R1 | |
| R1 | 2,2 kΩ | bouton et base de Q1 | rouge, rouge, rouge |
| R2 | 100 kΩ | base et masse | marron, noir, jaune |
| Q1 | BC547 | collecteur à la bobine, émetteur à la masse | face plate vers soi : C, B, E |
| K1 | relais SRD, **bobine 9 V** (SRD-09VDC) | + et collecteur | « 09VDC » sur le boîtier |
| D1 | diode 1N4007 | aux bornes de la bobine, **bande côté +** | bande = cathode |
| C1 | 100 nF céramique | + et masse | « 104 » |
| R3 | 1 kΩ | contact NO et LED | marron, noir, rouge |
| LED1 | verte | cathode à la masse | patte longue = anode |

Le contact **COM** est relié au +. Au repos, COM touche **NC** (laissé libre ici). Relais collé, COM touche **NO** : la LED s'allume.

**Repérer les pattes du relais à l'ohmmètre,** pile débranchée : les deux pattes qui donnent environ 225 Ω sont la bobine (sans polarité) ; des trois autres, les deux en continuité au repos sont COM et NC. Pour les départager, alimenter la bobine : COM est celle qui passe alors sur NO.

## 3. Les calculs

- Bobine : 9 V / 225 Ω = **40 mA**, bien sous les 100 mA du BC547.
- Courant de base : (9 − 0,75) / 2200 = **3,8 mA**. Soit environ 1/10 du courant de la bobine : le transistor est franchement saturé, quel que soit son gain exact.
- LED : (9 − 2) / 1000 = **7 mA**.
- La pile fournit environ 50 mA relais collé : elle se vide en quelques heures d'appui.

## 4. Sur la plaque d'essai

1. Pile débranchée.
2. Les pattes du relais n'entrent pas dans la plaque : y souder cinq fils, ou prendre un support à fils. L'application le dessine raccordé par fils.
3. Transistor d'abord, face plate repérée, puis R1, R2 et le bouton.
4. D1 **au plus près des fils de la bobine**, bande vers le +. À l'envers, elle court-circuite la pile dès l'appui.
5. R3, la LED, C1. Vérifier avec **Vérifier / schéma**, puis à l'œil : D1, LED, transistor.
6. Brancher la pile. Si la diode ou la pile chauffe, débrancher tout de suite.

## 5. Fabriquer la carte

La carte de l'exemple mesure 53 × 48 mm, avec un plan de masse dessous.

1. **Vérifier (DRC)** et **Vérifier CEM**.
2. Poser les vrais composants sur une impression à l'échelle 1:1 : le relais surtout, car il existe d'autres boîtiers.
3. **Export Gerber** et faire vérifier les fichiers par le fabricant.

**Polarités.** La sérigraphie marque un « + » près de V1 et de LED1, une double bande côté cathode de D1 et le côté plat de Q1. Carte vue de dessus, comme à l'écran :
- V1 : + sur la pastille du haut ;
- D1 : bande vers le bas ;
- LED1 : anode à gauche ;
- Q1 (BC547) : face plate vers le bas, soit C, B, E de gauche à droite.

### Soudure
- Ordre : résistances, diode, bouton, transistor, condensateur, LED, relais, bornier.
- Transistor, diode et LED : 2 à 3 s par patte, pas plus.
- Relais : ses pattes sont grosses, chauffer un peu plus longtemps jusqu'à ce que l'étain mouille toute la pastille.
- Avant la pile : contrôle visuel, puis ohmmètre entre + et masse (pas de court-circuit).

## 6. CEM : pourquoi ces choix

| Choix | Raison |
|---|---|
| D1 contre la bobine | À la coupure, la bobine produit une surtension de plusieurs dizaines de volts, ou plus, qui détruit le transistor. La diode la referme sur place |
| Boucle D1-bobine courte | Cette boucle rayonne à chaque coupure : petite surface, peu de parasites |
| R2 base-masse | Bouton relâché, la base n'est pas en l'air : pas de collage sur un parasite |
| C1 sur l'alimentation | Fournit les à-coups de courant près du montage |
| Plan de masse continu | Retours courts |
| Pistes des contacts à part | Ce qu'on commute au contact ne doit pas longer la piste de base |

Si le bouton est au bout d'un câble, ajouter 10 à 100 nF entre base et masse près du transistor. Aucun de ces choix ne prouve la conformité : voir [[Guide-CEM-PCB]].

## 7. Pannes fréquentes

| Symptôme | Causes à vérifier |
|---|---|
| Pas de « clic » | bobine d'une autre tension ; transistor à l'envers ou autre brochage ; pile faible |
| Clic mais LED éteinte | LED à l'envers ; R3 sur NC au lieu de NO |
| LED allumée sans appuyer | R3 sur NC ; transistor en court-circuit ; bouton monté d'un quart de tour |
| La diode ou la pile chauffe | D1 à l'envers. Débrancher |
| Le transistor meurt après quelques appuis | D1 absente ou coupée |
| Le relais bourdonne | tension de bobine trop faible |

## 8. Piloter un moteur ensuite

Ne pas alimenter un moteur avec la petite pile 9 V du montage. Le faire commuter par les contacts COM et NO, avec sa propre alimentation (24 V au plus), une diode à ses bornes (bande côté +) et 100 nF contre les pattes du moteur.

## 9. La simulation n'est pas le montage réel

La surtension à la coupure, les rebonds du bouton et des contacts et le temps de collage (environ 10 ms) ne sont pas simulés. Ce montage n'a pas encore été essayé en vrai. Voir [[11-Sprint1-Schema-SPICE]].
`;export{e as default};