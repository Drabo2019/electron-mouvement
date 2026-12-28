var e=`---
tags: [sprint, materiel]
---
# Sprint 2 : pont matériel

Code : \`app/src/hw/\` (bridge, session, transports), \`app/src/ui/HardwarePanel.tsx\`. Plugin \`hw-bridge\` ≈ 3 Ko gz.

## Architecture
Interface \`Bridge\` unique (\`open/close/write/onData\`), 4 transports : **USB-série** (Web Serial), **Bluetooth LE** (UART Nordic), **WebSocket** (passerelle ESP32 Wi-Fi, pour iPhone), **Démo simulée** (sans matériel).
\`Session\` : découpe en lignes, analyse (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), tampons plafonnés (500 lignes, 5000 échantillons), CSV, envoi cadencé.

## Sécurité
Rien d'envoyé sans action explicite ; un projet ne peut pas piloter un appareil ; ligne max 4096 octets ; mémoire bornée ; WebSocket limité à ws/wss ; texte reçu affiché par React (jamais interprété).

## Jumeau numérique
Choisir une voie mesurée et une broche simulée : écart absolu/relatif, ✓ si dans ±10 % (+ 50 mV).

## Non fait / à tester sur vrai matériel
Série, BLE et WebSocket ne sont validés que par code et par la démo ; pas de téléversement de programme (esptool, UF2, AVR) ; pas de SCPI (oscillo/générateur : USB-TMC non disponible dans le navigateur, passerelle LAN à prévoir) ; une seule échelle verticale pour toutes les voies.

Voir [[05-Materiel-et-protocoles]].
`;export{e as default};