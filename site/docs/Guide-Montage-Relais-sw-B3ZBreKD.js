var e=`---
tags: [guide, formation, transistor, relais, cem, sw]
---
# Kuendesha relei kwa kitufe na transistor

Tafsiri ya [[Guide-Montage-Relais]].

Vifaa vya kujifunzia: umeme kutoka **betri ya V 9** pekee. **Usiunganishe kamwe umeme wa gridi na viungio vya relei**: V 24 kwa upeo.

Kwenye programu: **Mfano wa relei**, kisha **▶ Igiza** na ushikilie kitufe.

## 1. Kwa nini transistor

Koili ya relei inahitaji takriban mA 40. Kitufe kinaweza kuikata peke yake, lakini toleo la kihisi au la kidhibiti kidogo haliwezi. Transistor huruhusu mkondo mdogo (mA 3.8 hapa) kudhibiti mkubwa: mzunguko huu hufundisha kanuni hiyo, kwa kitufe badala ya toleo.

## 2. Vijenzi

| Alama | Kijenzi | Kati ya | Alama au kitambulisho |
|---|---|---|---|
| V1 | betri ya V 9 | + na ardhi | |
| SW1 | kitufe cha kubonyeza 6 × 6 mm | + na R1 | |
| R1 | kΩ 2.2 | kitufe na besi ya Q1 | nyekundu, nyekundu, nyekundu |
| R2 | kΩ 100 | besi na ardhi | kahawia, nyeusi, njano |
| Q1 | BC547 | kikusanyaji kwenye koili, kitoaji kwenye ardhi | uso bapa kukuelekea: C, B, E |
| K1 | relei ya SRD, **koili ya V 9** (SRD-09VDC) | + na kikusanyaji | «09VDC» kwenye kasha |
| D1 | diode 1N4007 | kwenye ncha za koili, **mstari upande wa +** | mstari = katodi |
| C1 | nF 100 ya kauri | + na ardhi | «104» |
| R3 | kΩ 1 | kiungio NO na LED | kahawia, nyeusi, nyekundu |
| LED1 | kijani | katodi kwenye ardhi | mguu mrefu = anodi |

Kiungio **COM** kimeunganishwa na +. Kwenye mapumziko, COM hugusa **NC** (kimeachwa huru hapa). Relei ikivutwa, COM hugusa **NO**: LED huwaka.

**Tambua miguu ya relei kwa ohmmita,** betri ikiwa imeondolewa: miguu miwili inayotoa takriban Ω 225 ni koili (haina ncha chanya/hasi); kati ya mitatu iliyobaki, miwili yenye mwendelezo wakati wa mapumziko ni COM na NC. Ili kuzitofautisha, lisha koili: COM ndiyo inayohamia NO.

## 3. Hesabu

- Koili: V 9 / Ω 225 = **mA 40**, chini kabisa ya mA 100 za BC547.
- Mkondo wa besi: (9 − 0.75) / 2200 = **mA 3.8**. Hiyo ni takriban 1/10 ya mkondo wa koili: transistor inajaa kabisa, bila kujali faida yake kamili.
- LED: (9 − 2) / 1000 = **mA 7**.
- Betri hutoa takriban mA 50 relei ikivutwa: huisha baada ya saa chache za kubonyeza.

## 4. Kwenye breadboard

1. Betri imeondolewa.
2. Miguu ya relei haiingii kwenye breadboard: chomelea waya tano, au tumia soketi yenye waya. Programu huichora ikiwa imeunganishwa kwa waya.
3. Transistor kwanza, uso bapa ukitambuliwa, kisha R1, R2 na kitufe.
4. D1 **karibu iwezekanavyo na waya za koili**, mstari ukielekea +. Ikiwa kinyume, huunganisha betri kwa mzunguko mfupi mara tu unapobonyeza.
5. R3, LED, C1. Hakiki kwa **Hakiki / mchoro**, kisha kwa macho: D1, LED, transistor.
6. Unganisha betri. Diode au betri ikipata joto, ondoa mara moja.

## 5. Kutengeneza bodi

Bodi ya mfano ina ukubwa wa mm 53 × 48, ikiwa na ndege ya ardhi chini.

1. **Hakiki (DRC)** na **Hakiki EMC**.
2. Weka vijenzi halisi kwenye chapa ya kipimo 1:1: hasa relei, kwa sababu kuna vifurushi vingine.
3. **Safirisha Gerber** na mtengenezaji akague faili.

**Ncha chanya/hasi.** Skrini ya hariri huweka «+» karibu na V1 na LED1, mstari maradufu upande wa katodi wa D1 na upande bapa wa Q1. Bodi ikionekana kutoka juu, kama kwenye skrini:
- V1: + kwenye pedi ya juu;
- D1: mstari ukielekea chini;
- LED1: anodi upande wa kushoto;
- Q1 (BC547): uso bapa ukielekea chini, yaani C, B, E kutoka kushoto kwenda kulia.

### Kuchomelea
- Mpangilio: vipingamizi, diode, kitufe, transistor, kapasita, LED, relei, kizuizi cha vituo.
- Transistor, diode na LED: sekunde 2 hadi 3 kwa kila mguu, si zaidi.
- Relei: miguu yake ni minene, pasha joto kidogo zaidi hadi solda inalowesha pedi yote.
- Kabla ya betri: ukaguzi kwa macho, kisha ohmmita kati ya + na ardhi (hakuna mzunguko mfupi).

## 6. EMC: kwa nini uchaguzi huu

| Uchaguzi | Sababu |
|---|---|
| D1 kwenye koili | Wakati wa kukata, koili hutoa volti ya ziada ya makumi kadhaa ya volti, au zaidi, inayoharibu transistor. Diode huifunga papo hapo |
| Kitanzi cha D1-koili kifupi | Kitanzi hiki hutoa mionzi kila wakati wa kukata: eneo dogo, usumbufu mdogo |
| R2 besi-ardhi | Kitufe kikiachwa, besi haining'inii hewani: hakuna kuvutwa na usumbufu |
| C1 kwenye umeme | Hutoa miruko ya mkondo karibu na mzunguko |
| Ndege ya ardhi inayoendelea | Njia fupi za kurudi |
| Njia za viungio zikiwa kando | Kinachobadilishwa kwenye kiungio kisiambatane na njia ya besi |

Kitufe kikiwa mwishoni mwa kebo, ongeza nF 10 hadi 100 kati ya besi na ardhi karibu na transistor. Hakuna uchaguzi huu unaothibitisha kufuata sheria: tazama [[Guide-CEM-PCB]].

## 7. Hitilafu za kawaida

| Dalili | Cha kuangalia |
|---|---|
| Hakuna «klik» | koili ya volti nyingine; transistor kinyume au mpangilio mwingine wa miguu; betri dhaifu |
| Klik lakini LED imezimwa | LED kinyume; R3 kwenye NC badala ya NO |
| LED imewaka bila kubonyeza | R3 kwenye NC; transistor imefupishwa; kitufe kimewekwa kwa robo zamu |
| Diode au betri inapata joto | D1 kinyume. Ondoa |
| Transistor huharibika baada ya mibonyezo michache | D1 haipo au imekatika |
| Relei inavuma | volti ya koili ni ndogo mno |

## 8. Kuendesha injini baadaye

Usilishe injini kwa betri ndogo ya V 9 ya mzunguko. Ibadilishwe na viungio COM na NO, ikiwa na chanzo chake cha umeme (V 24 kwa upeo), diode kwenye ncha zake (mstari upande wa +) na nF 100 kwenye vituo vya injini.

## 9. Uigaji si mzunguko halisi

Volti ya ziada wakati wa kukata, mirukio ya kitufe na viungio na muda wa kuvutwa (takriban ms 10) hazigizwi. Mzunguko huu bado haujajaribiwa kwa uhalisia. Tazama [[11-Sprint1-Schema-SPICE]].
`;export{e as default};