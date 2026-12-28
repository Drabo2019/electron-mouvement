var e=`---
tags: [sprint, materiel, sw]
---
# Sprint 2: daraja la vifaa

Tafsiri ya [[12-Sprint2-Pont-materiel]].

Msimbo: \`app/src/hw/\` (bridge, session, njia za usafirishaji), \`app/src/ui/HardwarePanel.tsx\`. Programu-jalizi \`hw-bridge\` ≈ KB 3 gz.

## Usanifu
Kiolesura kimoja cha \`Bridge\` (\`open/close/write/onData\`), njia 4 za usafirishaji: **USB-serial** (Web Serial), **Bluetooth LE** (UART ya Nordic), **WebSocket** (lango la ESP32 la Wi-Fi, kwa iPhone), **Onyesho la kuigwa** (bila vifaa).
\`Session\`: hugawanya kwa mistari, huchambua (\`V=3.3\`, \`t:1,v:2\`, \`1.2,3.4\`), vihifadhi vyenye kikomo (mistari 500, sampuli 5000), CSV, kutuma kwa kasi iliyopangwa.

## Usalama
Hakuna kinachotumwa bila kitendo wazi; mradi hauwezi kuendesha kifaa; mstari wa juu baiti 4096; kumbukumbu yenye mipaka; WebSocket imewekewa ws/wss; maandishi yaliyopokelewa huonyeshwa na React (hayatafsiriwi kamwe).

## Pacha wa kidijitali
Chagua njia iliyopimwa na pini iliyoigwa: tofauti kamili/linganishi, ✓ ikiwa ndani ya ±10 % (+ mV 50).

## Haikufanywa / ya kujaribiwa kwenye vifaa halisi
Serial, BLE na WebSocket zimehakikiwa kwa msimbo na onyesho pekee; hakuna kupakia programu (esptool, UF2, AVR); hakuna SCPI (oscilloskopu/jenereta: USB-TMC haipatikani kwenye kivinjari, lango la LAN lipangwe); kipimo kimoja cha wima kwa njia zote.

Tazama [[05-Materiel-et-protocoles]].
`;export{e as default};