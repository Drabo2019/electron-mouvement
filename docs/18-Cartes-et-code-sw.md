---
tags: [roadmap, microcontroleurs, ide, sw]
---
# Bodi zinazoprogramika na IDE (mwelekeo uliowekwa tarehe 9 Desemba 2026)

Tafsiri ya [[18-Cartes-et-code]].

## Ombi
Kuchochewa na Wokwi na zingine: aina nyingi za bodi (Arduino, ESP32, Raspberry Pi na Pico, STM32, PIC…), lugha za C/C++, Python, HTML/CSS, IDE inayosaidiwa na AI, hisia ya mazoezi halisi, faili zinazopakuliwa zinazooana na majukwaa mengine.

## Viwango viwili vya utekelezaji
- **Karakana** (bila mtandao, nyepesi): kivinjari hutafsiri programu na kuendesha pini katika kiigaji chetu. Hufanya kazi kwa bodi zote, lakini huelewa sehemu tu ya lugha na maktaba. Skrini lazima iseme hivyo.
- **Halisi**: kukusanya (compilation) kisha kuiga chipu, au kutuma kwenye bodi halisi. Inahitaji injini kwa kila familia na mara nyingi huduma ya kukusanya mtandaoni.

## Uwezekano kwa kila familia (utafiti wa wavuti wa 9/12/2026, kuhakikiwa upya kabla ya kuunganisha)
| Familia | Karakana | Halisi |
|---|---|---|
| Arduino AVR | ndiyo (C++ kiasi) | avr8js (MIT); kukusanya kutolewe |
| Raspberry Pi Pico | ndiyo (C++ kiasi, MicroPython) | rp2040js (MIT); MicroPython WebAssembly (MIT) |
| ESP32 | ndiyo (vivyo hivyo) | esp32sim (leseni ihakikiwe) au Velxio (AGPLv3, kwa sehemu upande wa seva); injini ya Wokwi inaonekana imefungwa |
| STM32 | ndiyo (API ya Arduino) | hakuna kitu chepesi kilichotambuliwa |
| PIC | kihariri na usafirishaji kwanza | hakuna kiigaji cha kivinjari kilichopatikana |
| Raspberry Pi (Linux) | Python kwenye pini tu | hakuna uigaji wa mfumo |

HTML/CSS: hakikisho, katika fremu iliyotengwa, la ukurasa ambao bodi ya Wi-Fi ingetoa.

## Hatua
1. **ESP32, Arduino Uno, Pico** kwenye mchoro; kichupo cha Msimbo; sketch `pinMode`, `digitalWrite`, `delay`, `Serial`; kifuatiliaji cha serial; kupakua `.ino` na `diagram.json` (muundo wa Wokwi).
2. Ingizo na PWM (`digitalRead`, `analogRead`, `analogWrite`), potentiometa, buzzer, servo; kazi za kupanga programu.
3. MicroPython (Pico, ESP32).
4. IDE: kuangaza sintaksia, makosa kwenye mstari, msaidizi wa AI (kuandika, kueleza, kuunganisha) kwa kuanzia na msaidizi aliyepo.
5. Uigaji halisi wa AVR na RP2040, kutuma kwenye bodi halisi.
6. STM32, kurasa za wavuti za ESP32, PIC.

## Hatua ya 1 imefanywa (9 Desemba 2026)
- Bodi za ESP32 DevKit, Arduino Uno, Raspberry Pi Pico kwenye mchoro; mfano wa «ESP32» (LED mbili zinazopishana).
- Kichupo cha msimbo badala ya droo (kitufe «＋ vipuri» cha kurudi), makosa kwenye mstari, kifuatiliaji cha serial, LED iliyojengewa ndani.
- `core/sketch.ts` (mkalimani, bila `eval`), `core/mcu.ts` (pini ↔ kiigaji), `core/boards.ts`, `core/wokwi.ts`. Majaribio: `test-sketch.ts`, `test-boards.ts`.
- Inaeleweka: vigeu, safu, kazi, `if`/`for`/`while`/`do`, `#define` rahisi, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, `Serial.print`.
- Bado: maktaba, `analogRead`/`analogWrite`, `switch`, `struct`, vitu, vielekezi.
- Mipaka: bodi hazipo kwenye breadboard na saketi iliyochapishwa; kapasita na NE555 hazichangamshwi bodi ikiwepo; `unsigned long` hushughulikiwa kama yenye alama; kumbukumbu ya Wokwi bado haijafunguliwa ndani ya Wokwi.

## Hatua ya 2 imefanywa (9 Desemba 2026)
- `analogRead` (Uno biti 10, ESP32 biti 12, Pico biti 10 kwenye GP26 hadi GP28, zimeongezwa kwenye mchoro), `analogWrite`, `tone`/`noTone`, maktaba ya `Servo` (`attach`, `write`, `read`, `detach`).
- PWM: uigaji hutatua kila muda kisha huchukua wastani, mkondo wa LED hubaki sahihi.
- Vipuri: potentiometa (kiteuzi kinachorekebishika wakati wa uigaji), buzzer ya piezo tulivu (sauti halisi), injini ya servo. Vipo kwenye mchoro, breadboard, saketi iliyochapishwa, usafirishaji wa KiCad na Wokwi (`libraries.txt` ikiwa Servo).
- Kazi 8 hadi 11: programu ya kwanza, kengele ya mlango, kidhibiti mwanga, injini ya servo. Huendesha programu ili kuihakiki. EMC: kipingamizi cha kuvuta, kingo za PWM, kapasita ya µF 100 kwenye servo.
- Jaribio: `test-inputs.ts`.
- Mipaka: noti moja tu ya buzzer husikika kwa wakati mmoja; mkondo wa servo inaposogea haujaigwa; bado hakuna `analogReadResolution` wala visumbufu (interrupts); mradi wa Wokwi bado haujafunguliwa ndani ya Wokwi; footprint za potentiometa na buzzer zilinganishwe na vipuri vilivyonunuliwa kabla ya utengenezaji.

## Hatua ya 3 imefanywa (9 Desemba 2026)
- MicroPython kwenye ESP32 na Pico: chaguo la «C++ (Arduino) / MicroPython» kwenye kichupo cha Msimbo; kila lugha huhifadhi programu yake.
- `core/python.ts`: mkalimani maalum, bila `eval`, bila mtandao. Injini halisi ya MicroPython (WebAssembly) inabaki kwa hatua ya 5.
- Inaeleweka: vigeu, orodha, tuple, f-strings, `if`/`while`/`for`, kazi, `global`; `machine` (`Pin`, `PWM`, `ADC`), `time`, `random`.
- PWM: LED (mkondo wastani), buzzer (masafa), injini ya servo (Hz 50, `duty_u16` au `duty_ns`).
- Kupakua `main.py` na mradi wa Wokwi (`main.py` + `diagram.json`).
- Bado: madarasa, kamusi, comprehensions, vipande (slices), `try` kamili (`KeyboardInterrupt` pekee), visumbufu, I2C/SPI/UART, `network`.
- Mipaka: pini zile zile zilizochorwa (hakuna GP10 hadi GP15 kwenye Pico); sifa ya `env` ya MicroPython ya `diagram.json` haijathibitishwa na nyaraka za Wokwi na mradi haujafunguliwa ndani ya Wokwi.
- Jaribio: `test-python.ts`.

## Hatua ya 4 imefanywa (9 Desemba 2026)
- Kuangaza C++ na MicroPython (`core/highlight.ts`, bila utegemezi); mstari wenye kosa huangaziwa, na kubofya ujumbe huelekea huko.
- «Msaidizi wa msimbo» kwenye kichupo cha Msimbo: Andika, Eleza (bila zana, haibadilishi chochote), Unganisha. Mipangilio inashirikiwa na kichupo cha Msaidizi wa AI; ↶ hutendua.
- Msaidizi: zana mpya `write_code` (programu hukusanywa kabla ya kuhifadhiwa), pini na aina hukaguliwa, miunganisho hutumwa kwa jina la pini, kanuni za EMC kwenye maelekezo.
- Mipaka: haijajaribiwa kwa ufunguo halisi wa API (majibu ya kuigwa); bila mtandao, hakuna maelezo; kosa la wakati wa utekelezaji halibainishwi mahali pake ikiwa kuna bodi kadhaa; ujumbe wa msaidizi kwa Kifaransa.
- Jaribio: `test-ide.ts`.

## Hatua ya 5 imefanywa (9 Desemba 2026)
- Uno halisi: kuleta `.hex` iliyokusanywa (IDE ya Arduino), inayoendeshwa na avr8js. Pico halisi: kuleta `.uf2`, au MicroPython halisi 1.29.0, na rp2040js.
- Kukusanya: chaguo la «faili iliyoletwa»; hakuna huduma ya mtandaoni.
- Kutuma kwa USB (Web Serial, Chrome/Edge ya kompyuta): `.hex` kwenda Uno (STK500, sahihi imehakikiwa, kusoma upya), `main.py` kwenda Pico na ESP32 chini ya MicroPython.
- Faili: `core/avr.ts`, `core/rp2040.ts`, `core/chip.ts`, `core/engines.ts`, `core/firmware.ts`, `hw/flash.ts`, `ui/RealChip.tsx`, `public/licences.txt`.
- Majaribio: `test-emu.ts`, `test-flash.ts` (bootloader bandia ya Uno, MicroPython iliyoigwa kwa main.py).
- Mipaka: **kutuma main.py kulifaulu kwenye ESP32 halisi kwa msimbo wa programu ulioanzishwa kutoka kwenye PC (baada ya kuongeza majaribio ya kurudia: kufungua mlango huwasha upya bodi); hakujawahi kufaulu kutoka kwenye kivinjari, sababu haijulikani; kutuma kwenye Uno hakujawahi kujaribiwa kwenye vifaa**; `.uf2` ya C++ haijajaribiwa (hakuna kiini cha Pico kilichosakinishwa); Pico iliyoigwa haihifadhi faili; I2C/SPI hazijaunganishwa na mzunguko; kazi bado hukagua maandishi kwa mkalimani; ESP32 kwa C++: hakuna uigaji wala kutuma.

## Hatua ya 6 imefanywa (9 Desemba 2026)
- STM32 Blue Pill: C++ ya Arduino (STM32duino) kwenye mkalimani, pini `PA0`…`PC13`, LED ya PC13 huwaka kwa LOW, usafirishaji wa Wokwi (`board-stm32-bluepill`).
- Ukurasa wa wavuti wa ESP32: kihariri cha HTML/CSS kwenye kichupo cha Msimbo, hakikisho kwenye fremu iliyotengwa (hakuna hati wala ombi la nje), kupakua programu ya seva (`page-web.ino` au `main.py`) inayounda mtandao wa Wi-Fi.
- PIC16F877A: kihariri cha C (XC8) na kupakua `main.c`; programu haikaguliwi wala kuigwa, na skrini inasema hivyo.
- Jaribio: `test-step6.ts`. `page-web.ino` iliyozalishwa inakusanywa (kiini cha ESP32 3.3.10).
- Mipaka: programu za STM32 na PIC hazijawahi kukusanywa (hakuna kiini cha STM32 wala XC8 kilichosakinishwa); mradi wa Wokwi wa STM32 haujawahi kufunguliwa, majina ya pini yamekisiwa kutoka miradi ya umma; ukurasa wa wavuti haujawahi kujaribiwa kwenye bodi; vitufe vya ukurasa havidhibiti pini; STM32 na PIC hazipo kwenye breadboard na saketi iliyochapishwa; hakuna kutuma kwa USB kwenda STM32 wala PIC.
- EMC: kutenganisha, kioo cha quartz karibu iwezekanavyo, kipingamizi kwenye MCLR, antena ya Wi-Fi iliyo wazi, kunaelezwa kwenye skrini.

## Hatua ya 7 inaendelea: majaribio halisi (10 Desemba 2026)
- ESP32 (CH340, COM4): kituo cha hali ya hewa kimehifadhiwa nakala na kuhakikiwa (`Documents\ESP32-sauvegardes\station-meteo_2026-12-10.bin`), MicroPython 1.29.0 imesakinishwa kwa jaribio; kutuma `main.py` kutoka kwenye PC kulifaulu.
- Imerekebishwa: bila mlango uliochaguliwa, programu haikuonyesha kitu; sasa inasema hakuna kilichotumwa (FR, EN, DE).
- Ukurasa wa wavuti (`main.py` ya `pythonServer`) ulitumwa kutoka kwenye PC: bodi huanzisha seva na kuonyesha `http://192.168.4.1`. Jaribio la simu bila matokeo: bodi inaripoti sehemu ya kufikia ikiwa hai (chaneli 1) lakini hakuna kifaa kilichounganishwa. Kuonekana kwa mtandao hakujathibitishwa (PC haiwezi kuorodhesha mitandao bila huduma za eneo). Upande wa bodi: sehemu ya kufikia haijafichwa, dBm 19.5, na redio inapokea vizuri (mitandao 32, bora zaidi -52 dBm).
- Bado haijafanywa: kutuma kutoka Chrome (hakuna kilichofika kwenye bodi), STM32 na Wokwi.
- Kurejesha kituo: `esptool.exe --port COM4 --baud 115200 write-flash 0 <nakala>`.
- Mwisho wa kikao: kituo kimerejeshwa na kuhakikiwa (joto, unyevu, Wi-Fi -63 dBm; broker ya MQTT 192.168.0.99 haipatikani, kama awali). Muunganisho kwenye kipanga njia unaonyesha redio inatuma.
- Kikao cha pili (10/12 jioni): matokeo yale yale. Hakuna kifaa kilichounganishwa kwenye sehemu ya kufikia, hakuna kutuma kutoka Chrome kulikofika. Kituo kimerejeshwa (`station-meteo_2026-12-10_2130.bin`).
- Mtego uliokumbwa: kusimamisha kazi ya kusikiliza hakufungi michakato yake; ilishikilia COM4 ikiwa na shughuli. Isimamishe kabla ya kutuma.
- Ukurasa `192.168.4.1` ulikuwa umefunguliwa kwenye Chrome ya PC, ambayo haikuunganishwa na Wi-Fi ya bodi.
- **Kutuma kutoka Chrome kulifaulu** (10/12, saa 4:14 usiku): `main.py` ilipokelewa na kuendeshwa na ESP32 chini ya MicroPython, ikasomwa upya kupitia mlango wa serial. Sababu ya kushindwa kwa awali haijabainishwa.
- **Kuendelea (haijathibitishwa):** ukurasa wa wavuti kwenye simu, STM32 na Wokwi.

## Hatua ya 7: ukurasa wa wavuti wa ESP32, jaribio la 11 Desemba 2026
- Picha ya Arduino `page-web` (iliyokusanywa 9/12) ilipakiwa na esptool: sehemu ya kufikia ilianza (`192.168.4.1` ilionyeshwa kwenye mlango wa serial), lakini mtandao ulibaki haonekani kwenye simu.
- Toleo lililopakiwa: mtandao wazi, chaneli 6, `WiFi.mode(WIFI_AP)`, nguvu dBm 11, kihesabu cha wateja kwenye mlango wa serial. Mtandao kisha huonekana kwenye simu, lakini `clients:0`: simu haiungani.
- **Ukurasa umethibitishwa kutoka kwenye PC**: ikiwa imeunganishwa na «ESP32-Atelier» (wasifu wa Wi-Fi wa muda, ulifutwa baadaye), `http://192.168.4.1` hurudisha ukurasa wa «Bonjour !». Bodi na programu zinafanya kazi.
- Tatizo linalobaki liko upande wa simu (sababu haijabainishwa). Njia za kuchunguza: kusahau mtandao uliohifadhiwa, kuzima Wi-Fi mahiri, kujaribu kifaa kingine. Toleo wazi halijabakizwa kwa matumizi ya mwisho: rudisha nenosiri.
- Mtego: `192.168.4.1` hufikika kutoka kifaa kilichounganishwa na Wi-Fi ya bodi pekee.
- Mtego: programu ya Chrome iliyounganishwa kwa serial hushikilia COM4 imefungwa (esptool: «Zugriff verweigert»); «Tenganisha» haitoshi kila mara, ilibidi kuchomoa na kuchomeka USB tena.
- Mwisho wa jaribio: kituo cha hali ya hewa kimerejeshwa (`station-meteo_2026-12-10_2158.bin`, hash imehakikiwa).
- **Vipimo vilivyosomwa upya baada ya kurejesha (12/12)**: kuanza kwa kawaida (v2.0.0, kifaa `drabo-s01`, DHT22 kwenye GPIO4, kusoma kila sekunde 10), 21.5 kisha 21.6 °C, unyevu 38.2 kisha 38.1 %, Wi-Fi −65 dBm (Vodafone-E60B). Broker ya MQTT `192.168.0.99` bado haipatikani (msimbo −2, uchapishaji 0), kama kabla ya majaribio. Usomaji mbili tu ndani ya sekunde 25. Alama za lafudhi huonekana zimeharibika kwenye terminal (usimbaji), si kwenye programu.
- **STM32 imekusanywa (11/12)**: kiini cha `STMicroelectronics:stm32` 3.1.0 kimesakinishwa (faharasa `package_stmicroelectronics_index.json`, ~saa 1 ya kupakua). Lengo `STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8`. Programu zote mbili hukusanywa bila kosa: kupepesa PC13 (baiti 12,636, 19 % ya flash, 6 % ya RAM) na PA0/PA1/PB12 kwa `analogWrite` na `analogRead` (baiti 19,252, 29 %, 6 %). Hazijawahi kutumwa kwenye bodi halisi.
- **Usafirishaji wa Wokwi wa STM32 umethibitishwa (12/12)**: `diagram.json` na sketch zilizozalishwa na programu (STM32 + kipingamizi + LED kwenye PA1, PA0 imeunganishwa na 3V3) zilipakiwa kwenye kihariri cha wokwi.com (nakala ya ndani, hakuna kilichohifadhiwa) na kuigwa. Sketch inakusanywa kwenye Wokwi, LED inawaka na kifuatiliaji cha serial kinaonyesha `1023`, kama kwenye kiigaji chetu. Majina ya pini yamethibitishwa na mfano rasmi «STM32 Blue Pill analogRead()» (`A0`, `A9`/`A10` kwa serial, `GND.x`, `3V3.x`). `C13` na `B12` pia zimejaribiwa (12/12): LED iliyounganishwa na C13 (katodi) huwaka kwa `digitalWrite(PC13, LOW)`, LED kwenye B12 huwaka kwa `analogWrite(PB12, 200)`; majina yote mawili ya pini yanakubaliwa. Mzunguko wa kazi wa PWM haukupimwa (LED kuwaka tu).
- **Pico C++ imekusanywa (12/12)**: kiini cha `rp2040:rp2040` 6.5.0 kimesakinishwa (faharasa ya earlephilhower/arduino-pico), lengo `rp2040:rp2040:rpipico`. Kupepesa kwa `LED_BUILTIN` + `Serial` hukusanywa (baiti 54,440, 2 % ya flash) na hutoa `.uf2` inayoendeshwa kwenye kiigaji cha programu: LED 25 inapishana, serial «imewaka / imezimwa». Haijawahi kutumwa kwenye Pico halisi. Ujumbe wa kwanza wa serial unaweza kukosekana kabla ya muunganisho wa USB ulioigwa. RP2040 hutoa onyo «Write to invalid SIO address: 50» (rejista isiyoigwa na rp2040js), bila athari inayoonekana.
- **Ukurasa wa wavuti umethibitishwa kwenye PC kwa nenosiri (12/12)**: toleo la WPA2 (`atelier1234`), chaneli 6, dBm 11 (`softAP("ESP32-Atelier", "atelier1234", 6, 0, 4)` + `setTxPower(WIFI_POWER_11dBm)`). PC huunganika nayo (wasifu wa WPA2PSK/AES) na kupokea ukurasa; kihesabu cha wateja cha bodi hupanda hadi 1 kisha hurudi 0 wakati wa kutengana, kwa hivyo kinaaminika.
- Simu: bado haijathibitishwa. Inasema imeunganishwa na kuonyesha ukurasa, lakini bodi inahesabu wateja 0; dhana: akiba ya kivinjari au muunganisho na mtandao mwingine wenye jina lile lile. Cha kuhakiki: anwani ya IP ya simu (`192.168.4.x` inatarajiwa) na `http://192.168.4.1/test`. Nenosiri limerudishwa na toleo la WPA2 (hoja imetatuliwa).
- Mwisho wa jaribio (12/12): kituo cha hali ya hewa kimerejeshwa kutoka `station-meteo_2026-12-10_2158.bin` (hash imehakikiwa); usomaji baada ya kuanza upya: 21.4 °C, Wi-Fi −62 dBm.
- **Uno imekusanywa (12/12)**: kiini cha `arduino:avr` 1.8.8, lengo `arduino:avr:uno`. Kupepesa kwa mfano wa programu (`LED_BUILTIN` + `Serial`) hukusanywa (baiti 1,994, 6 % ya flash, baiti 204 za RAM) na `.hex` yake inaendeshwa kwenye kiigaji: LED 13 inapishana, serial «imewaka / imezimwa». Sketch `scripts/fixtures/avr-test` pia hukusanywa (baiti 2,680, 8 %). Kutuma kwenye Uno halisi bado hakujawahi kujaribiwa.
- Bado kufanywa: ukurasa wa wavuti kwenye simu. Kutuma kwenye Blue Pill halisi kumeachwa kwa kukosa bodi (mtumiaji hana): STM32 inabaki imethibitishwa kwa kukusanya na kwa Wokwi pekee.

## Kanuni
- Upakiaji wa kwanza ≤ KB 300: kihariri na injini hupakiwa inapohitajika.
- Programu iliyoletwa isiweze kamwe kuendesha JavaScript: mkalimani maalum, hakuna `eval`.
- Michoro ya bodi ni asili; msimbo wowote uliotumika tena hutajwa kwenye ukurasa wa Leseni.
- EMC: kutenganisha, vipingamizi vya kuvuta na kinga huelezwa kwenye kazi, kama kwenye [[Guide-CEM-PCB]].

## Vyanzo
- https://github.com/wokwi/rp2040js · https://github.com/wokwi/avr8js
- https://docs.wokwi.com/diagram-format
- https://www.npmjs.com/package/@micropython/micropython-webassembly-pyscript
- https://developer.espressif.com/blog/2026/07/velxio-browser-based-esp32-simulation/
- https://github.com/msia3dev/esp32sim

Inahusiana: [[09-Roadmap]], [[05-Materiel-et-protocoles]], [[10-IA-et-Communaute]].
