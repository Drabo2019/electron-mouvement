var e=`---
tags: [materiel, hardware]
---
# Connexion au vrai matériel

> Principe : **une interface \`Bridge\` unique**, plusieurs transports. Le circuit simulé et le circuit réel se comparent côte à côte.

## Transports par plateforme (à valider par prototype)
| Transport | Android (Chrome/Capacitor) | iOS | Web bureau |
|---|---|---|---|
| Web Serial | selon version Chrome ; sinon plugin Capacitor USB-série (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ via plugin natif | ✅ |
| Wi-Fi / WebSocket vers passerelle | ✅ | ✅ | ✅ |
| Fichier (CSV/trace) | ✅ | ✅ | ✅ |

→ iOS : privilégier **BLE + Wi-Fi** ; propose une « passerelle » ESP32 à ~3 € qui traduit USB/SCPI en WebSocket.

## Appareils
| Appareil | Protocole | Module |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Série 115200, Firmata, REPL MicroPython ; flash : esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = simple copie de fichier) | \`hw-mcu\` |
| Oscilloscope (Rigol, Siglent, OWON, Hantek…) | **SCPI** sur USB-TMC / LAN (via passerelle) | \`hw-scpi\` |
| Générateur de signaux | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Multimètre / ampèremètre | SCPI ou BLE (ex. multimètres BLE), ou ADC INA219/INA226 sur ESP32 | \`hw-meter\` |
| Alimentation de labo | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Analyseur logique | Sigrok/protocoles ouverts via passerelle | plus tard |
| **Téléphone comme sonde** | micro/entrée audio = oscillo basse fréquence (< 20 kHz), capteurs | \`hw-phone\` ✨ |

## Fonctions « surprise »
- **Jumeau numérique** : superposer courbe simulée et courbe mesurée, écart signalé (specs vivantes de l'amont réutilisées).
- **Mode sûr** : toute sortie (générateur, GPIO) demande confirmation et limites (tension/courant max) avant d'être activée.
- **Journal CSV** de mesures pour les TP.

## Sécurité
Aucun contrôle de matériel sans action explicite de l'utilisateur ; les commandes SCPI sont listées et plafonnées ; pas de commandes reçues depuis des fichiers de projet (un \`.em\` ne peut pas piloter un appareil seul).

Voir [[04-Architecture]].
`;export{e as default};