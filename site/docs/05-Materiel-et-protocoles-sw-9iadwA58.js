var e=`---
tags: [materiel, hardware, sw]
---
# Kuunganisha na vifaa halisi

Tafsiri ya [[05-Materiel-et-protocoles]].

> Kanuni: **kiolesura kimoja cha \`Bridge\`**, njia kadhaa za usafirishaji. Mzunguko ulioigwa na mzunguko halisi hulinganishwa bega kwa bega.

## Njia za usafirishaji kwa jukwaa (zihakikiwe kwa mfano wa awali)
| Njia | Android (Chrome/Capacitor) | iOS | Wavuti ya kompyuta |
|---|---|---|---|
| Web Serial | kulingana na toleo la Chrome; vinginevyo programu-jalizi ya Capacitor ya USB-serial (OTG) | ❌ | ✅ Chrome/Edge |
| WebUSB | ✅ | ❌ | ✅ |
| Web Bluetooth / BLE (Capacitor BLE) | ✅ | ✅ kupitia programu-jalizi asilia | ✅ |
| Wi-Fi / WebSocket kwenda lango | ✅ | ✅ | ✅ |
| Faili (CSV/ufuatiliaji) | ✅ | ✅ | ✅ |

→ iOS: pendelea **BLE + Wi-Fi**; toa «lango» la ESP32 kwa takriban € 3 linalotafsiri USB/SCPI kuwa WebSocket.

## Vifaa
| Kifaa | Itifaki | Moduli |
|---|---|---|
| Arduino / ESP32 / STM32 / RP2040 | Serial 115200, Firmata, REPL ya MicroPython; kupakia: esptool-js (ESP), STK500 (AVR), UF2 (RP2040 = kunakili faili tu) | \`hw-mcu\` |
| Oscilloskopu (Rigol, Siglent, OWON, Hantek…) | **SCPI** kupitia USB-TMC / LAN (kupitia lango) | \`hw-scpi\` |
| Jenereta ya ishara | SCPI (\`SOUR:FREQ\`, \`SOUR:VOLT\`) | \`hw-scpi\` |
| Mita / ampermita | SCPI au BLE (k.m. mita za BLE), au ADC ya INA219/INA226 kwenye ESP32 | \`hw-meter\` |
| Chanzo cha umeme cha maabara | SCPI (\`VOLT\`, \`CURR\`, \`OUTP\`) | \`hw-scpi\` |
| Kichanganuzi cha mantiki | Sigrok/itifaki wazi kupitia lango | baadaye |
| **Simu kama kipimaji** | maikrofoni/ingizo la sauti = oscilloskopu ya masafa ya chini (< kHz 20), vihisi | \`hw-phone\` ✨ |

## Vipengele vya «mshangao»
- **Pacha wa kidijitali**: kuweka mkunjo ulioigwa na ulipimwa juu ya kila mmoja, tofauti ikionyeshwa (vigezo hai vya chanzo cha awali vinatumika tena).
- **Hali salama**: kila toleo (jenereta, GPIO) huomba uthibitisho na vikomo (volti/mkondo wa juu) kabla ya kuwashwa.
- **Kumbukumbu ya CSV** ya vipimo kwa mazoezi ya vitendo.

## Usalama
Hakuna udhibiti wa vifaa bila kitendo wazi cha mtumiaji; amri za SCPI zimeorodheshwa na kuwekewa kikomo; hakuna amri zinazopokelewa kutoka faili za mradi (\`.em\` haiwezi kuendesha kifaa peke yake).

Tazama [[04-Architecture]].
`;export{e as default};