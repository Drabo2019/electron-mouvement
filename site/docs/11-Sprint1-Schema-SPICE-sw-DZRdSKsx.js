var e=`---
tags: [sprint, simulation, sw]
---
# Sprint 1: mchoro + uigaji

Tafsiri ya [[11-Sprint1-Schema-SPICE]].

Msimbo: \`app/src/sim/\` (netlist, kitatuzi, usafirishaji), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Uchaguzi wa kiufundi: kitatuzi cha ndani badala ya ngspice WASM
- takriban mistari 150 ya TypeScript, ~KB 2 gz, bila mtandao, papo hapo. ngspice WASM (>MB 1) inabaki programu-jalizi ya baadaye kwa kesi za hali ya juu (transistor, AC).
- **Njia**: uchambuzi wa nodi uliorekebishwa (MNA), kuondoa kwa Gauss, Newton na kikomo cha volti kwa LED/diode, Euler ya nyuma kwa kapasita.
- **Vipuri**: kipingamizi, kapasita, LED (rangi → Vf), diode, chanzo cha DC, ardhi.
- **Usafirishaji wa \`.cir\`**: unasomeka na ngspice, LTspice, KiCad.

## Imehakikiwa (scripts/test-sim.ts)
Kigawanyaji cha V 9 (V 6), LED + Ω 470 (mA 14.9, Vf ≈ V 2), diode kinyume (≈ A 0), RC ya muda mfupi (63 % kwa τ), LED bila kipingamizi (onyo), usafirishaji wa SPICE, majina mbadala ya pini yanayotoka kwenye faili zingine.

## Kihariri
Kuweka, kusogeza (gridi ya mils 100), kuzungusha, kufuta, kutendua (viwango 50), kuchora waya pini hadi pini, kubadilisha thamani, uigaji wa moja kwa moja (volti kwenye pini, LED inayowaka, mikondo, maonyo), mkunjo wa muda mfupi na kipimaji.

## Mipaka inayojulikana
Hakuna transistor (isipokuwa NPN, tazama chini)/kikuza-uendeshaji/koili/AC; vyanzo vya DC pekee; hakuna kukuza/kusogeza; kwenye \`.dez\` za nje vipuri vya maktaba pekee ndivyo huigwa; usahihi wa Euler ya nyuma ~1 %.

Inayofuata: [[05-Materiel-et-protocoles]] (sprint 2).

## NE555 iliyoigwa (kielelezo kilichorahisishwa)
DIP-8 ya kielelezo cha **NE555** huigwa; LED hupepesa kwa **▶ Igiza** (mchoro na breadboard), kwa wakati halisi, kwa hatua za ms 1.
Kielelezo: kigawanyaji 3 × kΩ 5 (CTRL kwenye 2/3), flip-flop TRIG < 1/3, THR > 2/3, RESET < V 0.7; toleo = Ω 100 kwenda VCC au Ω 10 kwenda ardhini; utoaji chaji = Ω 10.
Mfano wa astable: R2 kΩ 10 (VCC–DIS), R3 kΩ 47 (DIS–THR/TRIG), C µF 10 (THR–ardhi), RST kwenda VCC → kipindi sekunde 0.72.
Mipaka: toleo la juu lina matumaini zaidi kuliko kijenzi halisi, hakuna matumizi yake yenyewe wala muda wa kubadili, hakuna usafirishaji wa SPICE wa 555; zaidi ya takriban Hz 50 michoro haiaminiki (tumia «Chora» kwa muda unaofaa). RST inayoelea huchukuliwa kuwa haifanyi kazi (iunganishe na VCC katika uhalisia). EMC: nF 100 kati ya VCC na ardhi karibu iwezekanavyo, nF 10 kwenye CTRL.

## Mfano «kipepesi cha NE555»
Kitufe cha **Mfano wa NE555** (\`core/sample555.ts\`, jaribio \`scripts/test-sample555.ts\`): mchoro, breadboard na saketi iliyochapishwa (mm 53 × 41, ndege ya ardhi B.Cu) tayari. C2 nF 100 karibu iwezekanavyo na umeme, C3 nF 10 kwenye CTRL. Jaribio huhakiki kupepesa (mchoro na breadboard), breadboard inayofuata kanuni, DRC na EMC bila tahadhari.
Mchoro sasa huhifadhi mikunjo iliyohifadhiwa ya waya mradi vipuri havijasogezwa.

## Transistor ya NPN
Kipuri **Transistor ya NPN** (BC547, 2N3904, PN2222A): mchoro, uigaji, breadboard, saketi iliyochapishwa, Gerber, usafirishaji wa SPICE na KiCad, kuleta KiCad. Sehemu hii inachukua nafasi ya kikomo cha «hakuna transistor» hapo juu.
- **Mpangilio wa miguu** (uso bapa ukikuelekea, miguu 1 hadi 3): BC547 = C B E; 2N3904 na PN2222A = E B C. Kosa la kielelezo hubadilisha kikusanyaji na kitoaji: soma alama kwenye kijenzi. **P2N2222A** ni C B E: chagua BC547 kwa mpangilio huo.
- **Kielelezo**: Ebers-Moll, faida 200 kwa zote tatu. Faida halisi hutofautiana kati ya kipande na kipande (takriban 100 hadi 600): wakati wa kubadili, kokotoa kipingamizi cha besi kwa faida ya 10.
- Maonyo: zaidi ya mA 20 kwenye besi, au kikusanyaji kupita kiwango cha juu (mA 100 / 200 / 600).
- Footprint ya TO-92 yenye miguu iliyotengana mm 2.54; mstari wa skrini ya hariri ni upande bapa.
- **EMC na ulinzi**: kipingamizi cha besi karibu na transistor; kipingamizi besi-kitoaji (kΩ 100) ili ibaki imezimwa ingizo likielea; kwa relei au injini, diode ya flyback kwenye mzigo, karibu iwezekanavyo, na kitanzi kifupi cha mkondo kwenda ardhini.
- Imehakikiwa: \`test-npn.ts\`; KiCad 10 kwenye bodi 24 (miundo 3, mielekeo 8): netlist za mchoro na bodi zinafanana, DRC bila notisi nyingine zaidi ya maktaba ya footprint; jaribio kwenye kivinjari.
- Mipaka: hakuna PNP wala MOSFET; hakuna kapasitansi za ndani wala nyakati za kubadili; hakuna mzunguko halisi uliojaribiwa; kuleta EasyEDA hupuuza transistor; ukaguzi wa EMC haukagui diode ya flyback.

## Injini na relei
Vipuri **Injini ya DC** (upinzani wa koili, Ω 100 kwa chaguo-msingi) na **Relei** (SRD yenye kibadilishaji kimoja, koili ya V 5, 9 au 12: Ω 70, 225, 400).
- Relei iliyoigwa: huvutwa kwa 75 % ya volti iliyokadiriwa, huachia chini ya 10 %; onyo ikiwa koili inalishwa pungufu au kupita kiasi.
- Bodi: footprint ya relei kwa vipimo vya maktaba ya KiCad (pedi mm 2.5, shimo mm 1.3); injini hubaki nje ya bodi, vituo viwili vya nafasi ya mm 5.08 vilivyotobolewa kwa mm 1.
- Breadboard: miguu ya relei haiko kwenye nafasi ya mm 2.54, huchorwa ikiwa imeunganishwa kwa waya 5.
- **Hakiki EMC**: diode ya flyback haipo, iko kinyume au iko mbali zaidi ya mm 10 kutoka koili au injini; kapasita ya nF 100 haipo kwenye vituo vya injini.
- **Usalama**: viungio vya relei kwa volti ya chini sana (V 24 kwa upeo). Umbali wa kuhami wa bodi (mm 0.2) hauruhusu umeme wa gridi.
- Imehakikiwa: \`test-loads.ts\`; KiCad 10 kwenye bodi 10 (zenye na zisizo na ndege, kujaza kanda): netlist zinafanana, hakuna makosa; jaribio kwenye kivinjari.
- Mipaka: hakuna uinduktansi (volti ya ziada wakati wa kukata haiigwi), wala mkondo wa kuanza au kukwama wa injini; relei yenye kujishikilia haiigwi kwa mfululizo; viungio havisafirishwi kwa SPICE; ncha ya diode haihukumiwi ikiwa upande wa + hauwezi kukisiwa; hakuna mzunguko halisi uliojaribiwa.

## Mfano «relei»
Kitufe cha **Mfano wa relei** (\`core/sampleRelay.ts\`, jaribio \`scripts/test-sample-relay.ts\`): kitufe, BC547, relei ya V 9, diode ya flyback na LED kwenye kiungio cha NO; bodi ya mm 53 × 48, ndege B.Cu. Mwongozo: [[Guide-Montage-Relais]].
`;export{e as default};