var e=`---
tags: [propositions, decision, sw]
---
# Mapendekezo matatu

Tafsiri ya [[03-Propositions]].

## A — «Kifuko cha React kuzunguka injini iliyopo» (haraka)
Fork ya designElectronics iliyokusanywa kuwa **WASM**, iliyowekwa ndani ya programu ya **React + Capacitor** (Android/iOS/PWA). React hushughulikia menyu, lugha, mandhari, daraja la vifaa; injini huchora ndani ya \`<canvas>\`.
- ✅ MVP ndani ya wiki, uigaji/PCB/Gerber tayari vipo, MIT.
- ❌ Kiolesura cha canvas hakitafsiriki wala hakifikiki, faili nzito ya WASM (MB kadhaa), ni vigumu kuongeza 3D/EDA, kutegemea kasi ya chanzo cha awali.
- Uzito unaokadiriwa: MB 3–6 (WASM) → **kikomo** kwa Afrika.

## B — «SDL3 asilia iliyoboreshwa» (mwaminifu kwa chanzo cha awali)
Kuendelea kwa C++/SDL3, kuongeza daraja la serial/BLE, vyombo vya kuleta, lugha.
- ✅ Utendaji wa juu kabisa, msingi tayari wa simu.
- ❌ Si React (kinyume na ombi lako), ujuzi wa C++ ni adimu kwa wanafunzi wako, kiolesura cha i18n kina usumbufu.

## C — «Mseto wa moduli» ⭐ inapendekezwa
**Kiini chepesi cha TypeScript + kifuko cha React + injini za WASM zinazopakiwa inapohitajika (programu-jalizi).**
- Kifuko: React + Vite + Capacitor (Android/iOS) + PWA (Wavuti). Upakiaji wa kwanza **chini ya KB 300 gzip**.
- Kiini: kielelezo cha mzunguko (netlist) kwa JSON, kinachooana na \`.dez\` (kusoma/kuandika), mionekano ya Mchoro/Breadboard kwa SVG/Canvas.
- Programu-jalizi zinazopakiwa inapohitajika: \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (injini ya designElectronics WASM, hiari), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Kila programu-jalizi = faili la maelezo (manifest) + kifurushi; **hupakuliwa mara moja (kibanda cha intaneti) kisha hufanya kazi bila mtandao**, hushirikiwa kwa USB/Bluetooth.
- ✅ Nyepesi, inatafsirika, inapanuka, React asilia, mageuzi huru, inatumia tena chanzo cha awali kwa tabaka.
- ❌ Usanifu zaidi mwanzoni; injini ya PCB inahitaji kuunganishwa upya (hatua ya 2).

## Jedwali
| Kigezo | A | B | **C** |
|---|---|---|---|
| Muda wa MVP | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Uzito wa awali | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / ufikivu | ⭐ | ⭐ | ⭐⭐⭐ |
| Uwezo wa kupanuka | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Vifaa halisi | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Miundo ya EDA | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / kutengeneza mifano | ⭐ | ⭐ | ⭐⭐⭐ |

## Njia inayoshauriwa
1. **Sprint 0** (C): kifuko + mandhari + lugha + kupakia \`.dez\` kwa kusoma tu.
2. **Sprint 1**: mchoro wa SVG + uigaji mwepesi wa SPICE (RC, diode, LED).
3. **Sprint 2**: daraja la serial (Arduino/ESP32) + kifuatiliaji + kupakia.
4. **Sprint 3**: kuleta KiCad/EasyEDA + kusafirisha Gerber.
5. **Sprint 4**: bodi za 3D + hali ya mkufunzi.
Chaguo «A» kama **mpango mbadala**: programu-jalizi \`engine-dez\` ikiwa kiini cha TS kitachelewa.

Inayofuata: [[04-Architecture]].
`;export{e as default};