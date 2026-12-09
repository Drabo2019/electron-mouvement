---
tags: [roadmap, microcontroleurs, ide]
---
# Cartes programmables et IDE (cap fixé le 9 décembre 2026)

## Demande
S'inspirer de Wokwi et d'autres : large gamme de cartes (Arduino, ESP32, Raspberry Pi et Pico, STM32, PIC…), langages C/C++, Python, HTML/CSS, IDE assisté par IA, sensation de pratique réelle, fichiers téléchargeables compatibles avec les autres plateformes.

## Deux niveaux d'exécution
- **Atelier** (hors ligne, léger) : le navigateur interprète le programme et pilote les broches dans notre simulateur. Marche pour toutes les cartes, mais ne comprend qu'une partie du langage et des bibliothèques. L'écran doit le dire.
- **Réel** : compilation puis émulation de la puce, ou envoi sur une vraie carte. Demande des moteurs par famille et souvent un service de compilation en ligne.

## Faisabilité par famille (recherche web du 9/12/2026, à revérifier avant d'intégrer)
| Famille | Atelier | Réel |
|---|---|---|
| Arduino AVR | oui (C++ partiel) | avr8js (MIT) ; compilation à fournir |
| Raspberry Pi Pico | oui (C++ partiel, MicroPython) | rp2040js (MIT) ; MicroPython WebAssembly (MIT) |
| ESP32 | oui (idem) | esp32sim (licence à vérifier) ou Velxio (AGPLv3, en partie côté serveur) ; moteur de Wokwi apparemment fermé |
| STM32 | oui (API Arduino) | rien de léger identifié |
| PIC | éditeur et export d'abord | aucun émulateur navigateur trouvé |
| Raspberry Pi (Linux) | Python sur les broches seulement | pas d'émulation du système |

HTML/CSS : aperçu, dans un cadre isolé, de la page qu'une carte Wi-Fi servirait.

## Étapes
1. **ESP32, Arduino Uno, Pico** sur le schéma ; onglet Code ; sketch `pinMode`, `digitalWrite`, `delay`, `Serial` ; moniteur série ; téléchargement `.ino` et `diagram.json` (format Wokwi).
2. Entrées et PWM (`digitalRead`, `analogRead`, `analogWrite`), potentiomètre, buzzer, servo ; missions de programmation.
3. MicroPython (Pico, ESP32).
4. IDE : coloration, erreurs à la ligne, assistant IA (écrire, expliquer, câbler) à partir de l'assistant existant.
5. Émulation réelle AVR et RP2040, envoi sur vraie carte.
6. STM32, pages web ESP32, PIC.

## Étape 1 faite (9 décembre 2026)
- Cartes ESP32 DevKit, Arduino Uno, Raspberry Pi Pico sur le schéma ; exemple « ESP32 » (deux LED en alternance).
- Onglet code à la place du tiroir (bouton « ＋ pièces » pour revenir), erreurs à la ligne, moniteur série, LED intégrée.
- `core/sketch.ts` (interprète, sans `eval`), `core/mcu.ts` (broches ↔ simulateur), `core/boards.ts`, `core/wokwi.ts`. Tests : `test-sketch.ts`, `test-boards.ts`.
- Compris : variables, tableaux, fonctions, `if`/`for`/`while`/`do`, `#define` simple, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Pas encore : bibliothèques, `analogRead`/`analogWrite`, `switch`, `struct`, objets, pointeurs.
- Limites : cartes absentes de la plaque et du circuit imprimé ; condensateurs et NE555 non animés quand une carte est présente ; `unsigned long` traité comme signé ; archive Wokwi pas encore ouverte dans Wokwi.

## Étape 2 faite (9 décembre 2026)
- `analogRead` (Uno 10 bits, ESP32 12 bits, Pico 10 bits sur GP26 à GP28, ajoutées au dessin), `analogWrite`, `tone`/`noTone`, bibliothèque `Servo` (`attach`, `write`, `read`, `detach`).
- PWM : la simulation résout chaque intervalle puis fait la moyenne, le courant d'une LED reste juste.
- Pièces : potentiomètre (curseur réglable pendant la simulation), buzzer piézo passif (son réel), servomoteur. Présentes sur schéma, plaque, circuit imprimé, exports KiCad et Wokwi (`libraries.txt` si Servo).
- Missions 8 à 11 : premier programme, sonnette, variateur, servomoteur. Elles exécutent le programme pour le vérifier. CEM : résistance de tirage, fronts PWM, condensateur de 100 µF au servo.
- Test : `test-inputs.ts`.
- Limites : une seule note de buzzer audible à la fois ; courant du servo en mouvement non simulé ; pas encore de `analogReadResolution` ni d'interruptions ; projet Wokwi toujours pas ouvert dans Wokwi ; empreintes du potentiomètre et du buzzer à comparer aux pièces achetées avant fabrication.

## Étape 3 faite (9 décembre 2026)
- MicroPython sur ESP32 et Pico : choix « C++ (Arduino) / MicroPython » dans l'onglet Code ; chaque langage garde son programme.
- `core/python.ts` : interprète dédié, sans `eval`, hors ligne. Le vrai moteur MicroPython (WebAssembly) reste pour l'étape 5.
- Compris : variables, listes, tuples, f-strings, `if`/`while`/`for`, fonctions, `global` ; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM : LED (courant moyen), buzzer (fréquence), servomoteur (50 Hz, `duty_u16` ou `duty_ns`).
- Téléchargement `main.py` et projet Wokwi (`main.py` + `diagram.json`).
- Pas encore : classes, dictionnaires, compréhensions, tranches, `try` complet (seulement `KeyboardInterrupt`), interruptions, I2C/SPI/UART, `network`.
- Limites : mêmes broches que celles dessinées (pas de GP10 à GP15 sur le Pico) ; l'attribut `env` MicroPython du `diagram.json` n'est pas confirmé par la doc Wokwi et le projet n'a pas été ouvert dans Wokwi.
- Test : `test-python.ts`.

## Règles
- Premier chargement ≤ 300 Ko : éditeur et moteurs chargés à la demande.
- Un programme importé ne doit jamais pouvoir exécuter du JavaScript : interpréteur dédié, pas d'`eval`.
- Dessins de cartes originaux ; tout code réutilisé est crédité dans la page Licences.
- CEM : découplage, résistances de tirage et protections expliqués dans les missions, comme dans [[Guide-CEM-PCB]].

## Sources
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Lié : [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
