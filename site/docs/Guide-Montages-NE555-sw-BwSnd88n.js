var e=`---
tags: [guide, formation, ne555, cem, sw]
---
# Mizunguko miwili kwa NE555: kipepesi na kipima muda

Tafsiri ya [[Guide-Montages-NE555]].

Vifaa vya kujifunzia: umeme kutoka **betri ya V 9** pekee. Usiunganishe chochote na gridi ya umeme.

## 1. NE555 kwa ufupi

Saketi iliyounganishwa yenye pini 8, inayolishwa kuanzia V 4.5 hadi 16. Hulinganisha volti na vizingiti viwili na kubadilisha toleo lake.

| Pini | Jina | Kazi |
|---|---|---|
| 1 | GND | ardhi |
| 2 | TRIG | chini ya 1/3 ya umeme: toleo huwa juu |
| 3 | OUT | toleo |
| 4 | RST | kwenye ardhi: toleo hulazimishwa chini. Wakati wa mapumziko, unganisha na + |
| 5 | CTRL | kizingiti cha ndani; nF 10 kwenda ardhini |
| 6 | THR | juu ya 2/3: toleo hurudi chini |
| 7 | DIS | hutoa chaji ya kapasita toleo likiwa chini |
| 8 | VCC | umeme |

**Tambua pini 1:** kwa kishimo au nukta kwenye kifurushi. Kishimo kikiwa kushoto, pini 1 iko chini kushoto; kisha hesabu kinyume cha saa.

## 2. Mzunguko A: kipepesi (astable)

Kwenye programu: **Mfano wa NE555**, kisha **▶ Igiza**.

| Alama | Thamani | Kati ya | Alama |
|---|---|---|---|
| R2 | kΩ 10 | + na pini 7 | kahawia, nyeusi, machungwa |
| R3 | kΩ 47 | pini 7 na 6 | njano, zambarau, machungwa |
| C1 | µF 10 ya elektroliti | pini 6 (mguu +) na ardhi | mstari mwepesi = mguu − |
| C2 | nF 100 ya kauri | pini 8 na 1 | «104» |
| C3 | nF 10 ya kauri | pini 5 na ardhi | «103» |
| R1 | Ω 470 | pini 3 na anodi ya LED | njano, zambarau, kahawia |
| LED1 | nyekundu | katodi kwenye ardhi | mguu mrefu = anodi |

Unganisha pia: pini 2 na pini 6, pini 4 na +, pini 1 na ardhi.

**Jinsi inavyofanya kazi.** C1 huchajiwa kupitia R2 na R3. Kwenye 2/3 ya umeme, toleo hubadilika na pini 7 hutoa chaji ya C1 kupitia R3. Kwenye 1/3, kuchaji huanza tena.

- Kipindi: T = 0.693 × (R2 + 2 × R3) × C1 = **sekunde 0.72**
- LED imewaka: (R2 + R3) / (R2 + 2 × R3) = **55 %** ya muda

**Jaribu:** C1 = µF 100 hutoa takriban sekunde 7; C1 = µF 1, takriban mepesi 14 kwa sekunde.

## 3. Mzunguko B: kipima muda (monostable)

Kubonyeza kwa muda mfupi huwasha LED kwa muda usiobadilika. Hakuna mfano tayari: uunganishe kwenye mchoro.

| Alama | Thamani | Kati ya |
|---|---|---|
| Rt | kΩ 10 | + na pini 2 (huweka pini kwenye mapumziko) |
| SW1 | kitufe cha kubonyeza | pini 2 na ardhi |
| R | kΩ 100 (kahawia, nyeusi, njano) | + na pini 6 na 7 zilizounganishwa |
| C | µF 10 ya elektroliti | pini 6 (mguu +) na ardhi |
| R1 + LED | Ω 470 | pini 3 kwenda ardhini |

Pamoja na: pini 8 na 4 kwenda +, pini 1 kwenda ardhini, nF 100 kati ya 8 na 1, nF 10 kwenye pini 5.

Muda: t = 1.1 × R × C = **sekunde 1.1**. Kitufe kikishikiliwa kwa muda mrefu zaidi, LED hubaki imewaka hadi kiachiliwe.

## 4. Kwenye breadboard

1. Betri imeondolewa.
2. NE555 ikikalia mfereji wa kati, kishimo kushoto.
3. Umeme na ardhi kwanza, kisha C2 karibu iwezekanavyo na pini 8 na 1.
4. Vijenzi vingine, kwa waya fupi.
5. Hakiki kwa **Hakiki / mchoro**, kisha kwa macho: ncha chanya/hasi za C1 na LED.
6. Unganisha betri. Mzunguko au betri ikipata joto, ondoa mara moja.

## 5. Kutengeneza bodi

Bodi ya mfano ina ukubwa wa mm 53 × 41, ikiwa na njia pande zote mbili na ndege ya ardhi chini.

1. **Hakiki (DRC)** na **Hakiki EMC**.
2. Chapisha au fungua \`.kicad_pcb\` na uweke vijenzi halisi juu yake: si miguu, bali ukubwa wa vifurushi. Kapasita ya elektroliti ya µF 10 mara nyingi ina nafasi ya mm 2 hadi 2.5 kwa pedi zilizo mm 5.08 mbali: tenganisha miguu yake.
3. Agiza kwa mtengenezaji (**Safirisha Gerber**). Mwombe akague faili. Kuchonga nyumbani ni vigumu hapa: pande mbili, mashimo yasiyopakwa chuma.

**Ncha chanya/hasi.** Skrini ya hariri huweka «+» karibu na V1, C1 na LED1. Kwenye bodi ya mfano, ikionekana kutoka juu: + ya betri juu ya kizuizi cha vituo V1; + ya C1 kushoto; anodi ya LED1 kushoto.

### Kuchomelea
- Mpangilio: vipingamizi, soketi ya DIP-8, kapasita za kauri, ya elektroliti, LED, kizuizi cha vituo.
- Chomelea **soketi** kisha uchomeke NE555 baadaye: hakuna joto kupita kiasi, kubadilisha ni rahisi.
- Pasi ya joto 300-330 °C na risasi, 340-370 °C bila risasi. Pasha pedi na mguu pamoja sekunde 2 hadi 3, kisha ongeza solda.
- Pitisha hewa, nawa mikono, vaa miwani wakati wa kukata miguu.
- Kabla ya betri: ukaguzi kwa macho, kisha ohmmita kati ya + na ardhi (hakuna mzunguko mfupi).

## 6. EMC: kwa nini uchaguzi huu

| Uchaguzi | Sababu |
|---|---|
| nF 100 kwenye pini 8 na 1 | NE555 ya bipolar huvuta mruko mkubwa wa mkondo kila inapobadilika; kapasita huutoa papo hapo |
| nF 10 kwenye CTRL | Huchuja kizingiti cha ndani dhidi ya usumbufu |
| Ndege ya ardhi inayoendelea | Vitanzi vifupi vya kurudi |
| Vijenzi vya muda karibu na saketi | Pini 6 na pini 2 ni nyeti |
| Kapasita karibu na pembejeo ya kitufe | Kitufe kinachoguswa au kuwekewa kebo hunasa utoaji wa chaji na usumbufu |

Kwa kipima muda chenye kitufe cha mbali, ongeza nF 10 hadi 100 na kipingamizi cha mfululizo karibu na pini 2, kisha hakikisha kubonyeza bado kunaanzisha. Hakuna uchaguzi huu unaothibitisha kufuata EMC: tazama [[Guide-CEM-PCB]].

## 7. Hitilafu za kawaida

| Dalili | Cha kuangalia |
|---|---|
| LED imezimwa daima | LED kinyume; pini 4 hewani au ardhini; betri dhaifu |
| LED imewaka daima (kipepesi) | pini 2 haijaunganishwa na 6; C1 haipo; kupepesa kwa kasi mno kwa jicho (C1 ndogo mno) |
| Muda tofauti sana na hesabu | thamani ya kipingamizi imesomwa vibaya; uvumilivu wa kapasita ya elektroliti (mara nyingi ± 20 %) |
| Huanza yenyewe | Rt haipo; waya ndefu kwenye pini 2; hakuna decoupling |
| Mzunguko unapata joto | umewekwa kinyume; toleo limefupishwa. Ondoa |

## 8. Uigaji si mzunguko halisi

Kielelezo cha NE555 kimerahisishwa: volti ya toleo ni ya juu kuliko halisi (mkondo wa LED utakuwa mdogo), hakuna mirukio ya kitufe, hakuna usumbufu. Tazama [[11-Sprint1-Schema-SPICE]].
`;export{e as default};