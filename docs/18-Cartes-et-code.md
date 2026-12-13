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

## Étape 4 faite (9 décembre 2026)
- Coloration C++ et MicroPython (`core/highlight.ts`, sans dépendance) ; la ligne en erreur est surlignée, et un clic sur le message y mène.
- « Assistant du code » dans l'onglet Code : Écrire, Expliquer (sans outils, ne modifie rien), Câbler. Réglages partagés avec l'onglet Assistant IA ; ↶ annule.
- Assistant : nouvel outil `write_code` (programme compilé avant d'être enregistré), broches et types vérifiés, liaisons envoyées par nom de broche, règles CEM dans les consignes.
- Limites : non essayé avec une vraie clé API (réponses simulées) ; hors ligne, pas d'explication ; erreur d'exécution non située s'il y a plusieurs cartes ; messages de l'assistant en français.
- Test : `test-ide.ts`.

## Étape 5 faite (9 décembre 2026)
- Uno réel : import d'un `.hex` compilé (IDE Arduino), exécuté par avr8js. Pico réel : import d'un `.uf2`, ou vrai MicroPython 1.29.0, par rp2040js.
- Compilation : choix « fichier importé » ; aucun service en ligne.
- Envoi USB (Web Serial, Chrome/Edge bureau) : `.hex` vers l'Uno (STK500, signature vérifiée, relecture), `main.py` vers Pico et ESP32 sous MicroPython.
- Fichiers : `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Tests : `test-emu.ts`, `test-flash.ts` (faux bootloader pour l'Uno, MicroPython émulé pour main.py).
- Limites : **envoi main.py réussi sur un vrai ESP32 avec le code de l'application lancé depuis le PC (après ajout de nouvelles tentatives : ouvrir le port redémarre la carte) ; jamais réussi depuis le navigateur, cause inconnue ; envoi Uno jamais essayé sur matériel** ; `.uf2` C++ non essayé (pas de cœur Pico installé) ; le Pico émulé ne garde pas de fichiers ; I2C/SPI non reliés au circuit ; les missions vérifient toujours le texte avec l'interpréteur ; ESP32 en C++ : ni émulation ni envoi.

## Étape 6 faite (9 décembre 2026)
- STM32 Blue Pill : C++ Arduino (STM32duino) dans l'interpréteur, broches `PA0`…`PC13`, LED PC13 allumée à LOW, export Wokwi (`board-stm32-bluepill`).
- Page web ESP32 : éditeur HTML/CSS dans l'onglet Code, aperçu dans un cadre isolé (ni script ni requête externe), téléchargement d'un programme serveur (`page-web.ino` ou `main.py`) qui crée un réseau Wi-Fi.
- PIC16F877A : éditeur C (XC8) et téléchargement `main.c` ; programme ni vérifié ni simulé, et l'écran le dit.
- Test : `test-step6.ts`. Le `page-web.ino` généré se compile (cœur ESP32 3.3.10).
- Limites : programmes STM32 et PIC jamais compilés (ni cœur STM32 ni XC8 installés) ; projet Wokwi STM32 jamais ouvert, noms de broches déduits de projets publics ; page web jamais essayée sur une carte ; les boutons de la page ne commandent pas les broches ; STM32 et PIC absents de la plaque et du circuit imprimé ; pas d'envoi USB vers STM32 ni PIC.
- CEM : découplage, quartz au plus près, résistance sur MCLR, antenne Wi-Fi dégagée, expliqués à l'écran.

## Étape 7 en cours : essais réels (10 décembre 2026)
- ESP32 (CH340, COM4) : station météo sauvegardée et vérifiée (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 installé pour l'essai ; envoi `main.py` depuis le PC réussi.
- Corrigé : sans port choisi, l'application n'affichait rien ; elle dit maintenant que rien n'a été envoyé (FR, EN, DE).
- Page web (`main.py` de `pythonServer`) envoyée depuis le PC : la carte démarre le serveur et affiche `http://192.168.4.1`. Essai au téléphone sans résultat : la carte signale le point d'accès actif (canal 1) mais aucun appareil connecté. Visibilité du réseau non confirmée (le PC ne peut pas lister les réseaux sans les services de position). Côté carte : point d'accès non masqué, 19,5 dBm, et la radio reçoit bien (32 réseaux, meilleur -52 dBm).
- Toujours pas fait : envoi depuis Chrome (aucun n'a atteint la carte), STM32 et Wokwi.
- Pour remettre la station : `esptool.exe --port COM4 --baud 115200 write-flash 0 <sauvegarde>`.
- Fin de séance : station restaurée et vérifiée (température, humidité, Wi-Fi -63 dBm ; broker MQTT 192.168.0.99 injoignable, comme avant). La connexion au routeur montre que la radio émet.
- Seconde séance (10/12 au soir) : mêmes résultats. Aucun appareil connecté au point d'accès, aucun envoi depuis Chrome arrivé. Station restaurée (`station-meteo_2026-12-10_2130.bin`).
- Piège rencontré : arrêter une tâche d'écoute ne ferme pas ses processus ; ils gardaient COM4 occupé. Les arrêter avant un envoi.
- La page `192.168.4.1` avait été ouverte dans le Chrome du PC, qui n'était pas connecté au Wi-Fi de la carte.
- **Envoi depuis Chrome réussi** (10/12, 22 h 14) : `main.py` reçu et exécuté par l'ESP32 sous MicroPython, relu par le port série. Cause des échecs précédents non établie.
- **À reprendre (non validé) :** page web sur téléphone, STM32 et Wokwi.

## Étape 7 : page web ESP32, essai du 11 décembre 2026
- Image Arduino `page-web` (compilée le 9/12) flashée par esptool : point d'accès démarré (`192.168.4.1` affiché sur le port série), mais le réseau restait invisible sur le téléphone.
- Variante flashée : réseau ouvert, canal 6, `WiFi.mode(WIFI_AP)`, puissance 11 dBm, compteur de clients sur le port série. Le réseau apparaît alors sur le téléphone, mais `clients:0` : le téléphone ne s'associe pas.
- **Page validée depuis le PC** : connecté à « ESP32-Atelier » (profil Wi-Fi temporaire, supprimé après), `http://192.168.4.1` renvoie la page « Bonjour ! ». La carte et le programme fonctionnent.
- Le problème restant est côté téléphone (cause non établie). Pistes : oublier le réseau enregistré, couper le Wi-Fi intelligent, essayer un autre appareil. Variante ouverte non retenue pour un usage définitif : remettre un mot de passe.
- Piège : `192.168.4.1` n'est joignable que depuis un appareil connecté au Wi-Fi de la carte.
- Piège : une application Chrome connectée en série garde COM4 verrouillé (esptool : « Zugriff verweigert ») ; « Déconnecter » ne suffit pas toujours, il a fallu rebrancher l'USB.
- Fin d'essai : station météo restaurée (`station-meteo_2026-12-10_2158.bin`, hachage vérifié).
- **Mesures relues après restauration (12/12)** : démarrage normal (v2.0.0, appareil `drabo-s01`, DHT22 sur GPIO4, lecture toutes les 10 s), 21,5 puis 21,6 °C, 38,2 puis 38,1 % d'humidité, Wi-Fi −65 dBm (Vodafone-E60B). Broker MQTT `192.168.0.99` toujours injoignable (code −2, 0 publication), comme avant les essais. Deux relevés sur 25 s seulement. Les accents s'affichent abîmés dans le terminal (encodage), pas dans le programme.
- **STM32 compilé (11/12)** : cœur `STMicroelectronics:stm32` 3.1.0 installé (index `package_stmicroelectronics_index.json`, ~1 h de téléchargement). Cible `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Les deux programmes se compilent sans erreur : clignotement PC13 (12 636 o, 19 % de la flash, 6 % de RAM) et PA0/PA1/PB12 avec `analogWrite` et `analogRead` (19 252 o, 29 %, 6 %). Jamais envoyés sur une vraie carte.
- **Export Wokwi STM32 validé (12/12)** : le `diagram.json` et le sketch générés par l'application (STM32 + résistance + LED sur PA1, PA0 relié à 3V3) ont été chargés dans l'éditeur de wokwi.com (copie locale, rien d'enregistré) et simulés. Le sketch compile chez Wokwi, la LED s'allume et le moniteur série affiche `1023`, comme dans notre émulateur. Noms de broches confirmés par l'exemple officiel « STM32 Blue Pill analogRead() » (`A0`, `A9`/`A10` pour le série, `GND.x`, `3V3.x`). `C13` et `B12` testés aussi (12/12) : une LED reliée à C13 (cathode) s'allume avec `digitalWrite(PC13, LOW)`, une LED sur B12 s'allume avec `analogWrite(PB12, 200)` ; les deux noms de broches sont acceptés. Le rapport cyclique PWM n'a pas été mesuré (LED allumée seulement).
- **Pico C++ compilé (12/12)** : cœur `rp2040:rp2040` 6.5.0 installé (index earlephilhower/arduino-pico), cible `rp2040:rp2040:rpipico`. Un clignotement `LED_BUILTIN` + `Serial` compile (54 440 o, 2 % de la flash) et produit un `.uf2` qui s'exécute dans l'émulateur de l'application : LED 25 alternée, série « allumé / éteint ». Jamais envoyé sur un vrai Pico. Le premier message série peut manquer avant la connexion USB émulée. Le RP2040 émet un avertissement « Write to invalid SIO address: 50 » (registre non émulé par rp2040js), sans effet visible.
- **Page web validée sur PC avec mot de passe (12/12)** : variante WPA2 (`atelier1234`), canal 6, 11 dBm (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). Le PC s'y connecte (profil WPA2PSK/AES) et reçoit la page ; le compteur de clients de la carte passe à 1 puis retombe à 0 à la déconnexion, donc il est fiable.
- Téléphone : toujours non validé. Il se dit connecté et affiche la page, mais la carte compte 0 client ; hypothèses : cache du navigateur ou connexion à un autre réseau du même nom. À vérifier : adresse IP du téléphone (`192.168.4.x` attendue) et `http://192.168.4.1/test`. Mot de passe remis par la variante WPA2 (point réglé).
- Fin d'essai (12/12) : station météo restaurée depuis `station-meteo_2026-12-10_2158.bin` (hachage vérifié) ; relevé après redémarrage : 21,4 °C, Wi-Fi −62 dBm.
- **Uno compilé (12/12)** : cœur `arduino:avr` 1.8.8, cible `arduino:avr:uno`. Le clignotement d'exemple de l'application (`LED_BUILTIN` + `Serial`) compile (1 994 o, 6 % de la flash, 204 o de RAM) et son `.hex` tourne dans l'émulateur : LED 13 alternée, série « allumé / éteint ». Le sketch `scripts/fixtures/avr-test` compile aussi (2 680 o, 8 %). Envoi sur un vrai Uno toujours jamais essayé.
- Toujours à faire : page web sur téléphone. L'envoi sur une vraie Blue Pill est abandonné faute de carte (l'utilisateur n'en possède pas) : STM32 reste validé par compilation et par Wokwi seulement.

- **Essai téléphone préparé (12/12, soir)** : croquis de diagnostic Arduino flashé (WPA2 `atelier1234`, canal 6, 11 dBm) qui affiche sur le port série l'association (MAC), l'IP attribuée et les requêtes, avec une route `http://192.168.4.1/test` (nombre de clients et IP vue par la carte). Carte démarrée correctement, `clients:0` pendant 4 min d'enregistrement, mais le téléphone n'a pas été essayé : **résultat non obtenu**, page sur téléphone toujours non validée. Au prochain essai : oublier le réseau sur le téléphone, se reconnecter, ouvrir `/test`, relever l'IP du téléphone.
- Piège : lecture série avec l'outil Arduino MCP : le paramètre est `baudRate` (sinon 9600 par défaut, aucune sortie). Une sauvegarde de flash à 460 800 bauds a échoué (« Corrupt data ») ; à 115 200 elle réussit (~6 min).
- Fin d'essai (12/12) : station restaurée depuis `station-meteo_2026-12-12_2007.bin` (hachage vérifié) ; relevé : 21,2 °C, 38,3 %, Wi-Fi −52 dBm, MQTT toujours hors ligne (`192.168.0.99`, code −2).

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
