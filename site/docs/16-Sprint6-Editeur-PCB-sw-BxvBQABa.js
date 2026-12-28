var e=`---
tags: [sprint, pcb, fabrication, sw]
---
# Sprint 6: kihariri cha saketi iliyochapishwa

Tafsiri ya [[16-Sprint6-Editeur-PCB]].

Msimbo: \`app/src/core/pcb.ts\` (footprint, mitandao, ratsnest, uwekaji, uelekezaji wa A*, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, jaribio \`scripts/test-pcb.ts\`.

## Kinachofanywa na mwonekano wa «Saketi iliyochapishwa»
- Footprint za vipuri vya mashimo yanayopenya (kipingamizi, kapasita, LED, diode, betri/kiunganishi). Pedi mm 1.5, shimo mm 0.8, njia mm 0.4, nafasi mm 0.2.
- Mitandao hutoka kwenye mchoro: **ratsnest** (mistari ya manjano) inaonyesha kinachobaki kuunganishwa.
- **Weka kiotomatiki**, **Elekeza kiotomatiki** (A* kwenye gridi ya mm 0.635, safu ya juu kisha ya chini), **Chora** kwa mkono (gusa pedi / pointi, safu F au B), sogeza / zungusha, vipimo vya bodi.
- **DRC**: nafasi, mzunguko mfupi, vipuri nje ya bodi, miunganisho isiyoelekezwa.
- **Usafirishaji wa Gerber (.zip)**: shaba ya juu/chini, barakoa, mpaka, skrini ya hariri (mipaka ya miili bila maandishi) + uchimbaji wa Excellon. **Usafirishaji wa \`.kicad_pcb\`** wa kufungua kwenye KiCad.

## Imehakikiwa
- Jaribio la ndani: uwekaji + uelekezaji → miunganisho 0 iliyobaki, DRC safi; mzunguko mfupi wa makusudi hugunduliwa.
- **KiCad 10 (\`kicad-cli\`)**: DRC ya bodi iliyosafirishwa = makosa 0 ya nafasi, pedi 0 zisizounganishwa (maonyo pekee: maktaba ya footprint ya «EM» haipo, kwa kuwa zimewekwa ndani).
- **Gerber**: violezo vya matundu, kuratibu X na uchimbaji vinafanana na vile KiCad hutoa kwa bodi ile ile (asili ya Y pekee ndiyo hutofautiana).

## Mipaka ya kweli
- Hakuna ndege za ardhi, hakuna maandishi kwenye skrini ya hariri, pedi za mviringo pekee, vipuri vya pini 2.
- Kielekezaji hufanya pembe za mraba tu na kinaweza kushindwa kwenye bodi zilizojaa.
- **Mfanye mtengenezaji akague Gerber kabla ya agizo lolote** (ukaguzi na msomaji huru: tazama chini).

## Via (nyongeza)
- Via mm 0.8 / shimo mm 0.4. Kielekezaji kiotomatiki hutumia safu 2 na huweka via inapobidi (gharama kubwa: hupendelea kubaki kwenye safu moja). Kwa kuchora kwa mkono, kitufe cha **Via + badilisha safu** huweka via kwenye nukta ya mwisho na kubadilisha safu.
- DRC: via karibu mno na pedi, njia au via nyingine, via nje ya bodi, via inayounganisha mitandao miwili.
- Usafirishaji: via kwenye safu zote mbili za shaba, kichimbio cha pili cha Excellon (mm 0.406), \`(via …)\` kwenye \`.kicad_pcb\`. Barakoa ya solder: via hazifunguliwi (zimefunikwa).
- Imehakikiwa: kesi ya jaribio yenye vizuizi viwili (ukuta wa juu wima, ukuta wa chini mlalo) inayolazimisha via; DRC ya ndani safi na KiCad 10 bila kosa la nafasi wala pedi isiyounganishwa kwenye muunganisho ulioelekezwa (lawama pekee zinahusu «kuta» mbili bandia za jaribio).
- Kinachobaki: via zisizo na upenyo/zilizozikwa, ndege za ardhi, pembe za 45°.

## Vipuri vilivyopinduliwa (upande wa B)
Kitufe «⇋ Pindua»: \`views.pcb.flip\`. \`pads()\` hutumia kioo kwenye X kabla ya mzunguko; mwili huchorwa kwa rangi ya buluu yenye nukta.
- Gerber: mpaka wa mwili kwenye \`B_Silkscreen.gbo\` (faili huongezwa tu ikiwa kipuri kilichopinduliwa kipo).
- \`.kicad_pcb\`: footprint kwenye \`B.Cu\`, X ya pedi hasi, pembe \`(360-r)%360\`, Reference/Value kwenye \`B.SilkS\`/\`B.Fab\`. Mkataba umehakikiwa na DRC ya KiCad 10 kwa mizunguko 4 (pedi 0 zisizounganishwa).
- Majaribio: \`test-pcb-rotated.ts\` (bodi 48 zilizozungushwa au kupinduliwa, makosa 0 ya DRC); Gerber dhidi ya KiCad inafanana (miale, sehemu, uchimbaji); tovuti iliyochapishwa = hashi za ndani.
- Mipaka: vijenzi vya mashimo yanayopenya, kwa hivyo kupindua hubadilisha tu taswira ya kioo na skrini ya hariri; hakuna SMD.

## Maandishi ya skrini ya hariri
Kila kipuri hubeba jina lake (R1, LED2…) juu ya mwili wake, kwenye Gerber \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Fonti ya mistari iliyojengewa ndani (A–Z, 0–9, \`. - + /\`), urefu wa mils 50, mstari wa mils 7, maandishi daima mlalo; upande wa B maandishi yako katika kioo (yanasomeka bodi ikipinduliwa). Jaribio: maandishi ya B ni kioo kamili cha maandishi ya F.
Mipaka: hakuna maandishi huru wala nembo; hakuna ugunduzi wa mwingiliano na pedi za jirani; alama za lafudhi hazishughulikiwi (hupuuzwa); KiCad haisafirishi safu hii hapa, kwa hivyo ulinganisho wa kuona tu.

## Ndege ya ardhi
Menyu «Ndege ya ardhi» (—, F.Cu, B.Cu): hai ikiwa mchoro una alama ya ardhi. Ndege huunganisha pini zote za mtandao wa ardhi: hakuna tena miunganisho ya ardhi ya kuelekeza (ratsnest imepungua). Muunganisho kamili (bila thermals), pambizo la ukingo mm 0.5, nafasi ya mm 0.2 kuzunguka shaba ya mitandao mingine.
- Gerber: eneo la \`G36\` la mstatili, nafasi katika polariti safi (\`%LPC%\`), kisha shaba huchorwa upya juu yake.
- \`.kicad_pcb\`: eneo linalojazwa na KiCad (\`connect_pads yes\`, nafasi ya mm 0.2032).
- DRC: «Ardhi: X imetengwa na ndege» ikiwa pini ya ardhi imezungukwa na shaba ngeni (kujaza kwenye gridi ya mils 10); kielekezaji kisha huchora muunganisho kwenda kwenye ndege. Kielekezaji huepuka uso wa ndege (gharama +0.3).
- Imehakikiwa: DRC ya KiCad 10 na kujaza eneo = pedi 0 zisizounganishwa; shaba iliyopikselishwa (hatua ya mm 0.05) inafanana na ile ya Gerber za KiCad kwa tofauti ya 0.01–0.02 % kwenye bodi 3.
- Mipaka: eneo moja, upande mmoja, hakuna thermals (kuuzia kwa mkono ni ngumu zaidi), hakuna kuondoa visiwa vya shaba visivyo na maana ambavyo KiCad huondoa (hakuna kilichoonekana), matundu ya ndege hayajahakikiwa kwa via za ardhi zinazoelea.

## Skrini ya hariri: mahali pa majina, maandishi ya upande wa B kwenye KiCad
- \`labelPlacements()\` (gerber.ts): jina huwekwa juu ya mwili, vinginevyo chini, kulia, kushoto; nafasi ya kwanza isiyogusa pedi (pambizo mm 0.15) wala maandishi mengine ya upande ule ule na inayobaki ndani ya bodi huhifadhiwa. Kwenye bodi 32 za nasibu: mwingiliano 106 na uwekaji usiobadilika, 0 na uwekaji huu.
- \`.kicad_pcb\`: maandishi ya Reference/Value ya vipuri vya upande wa B hubeba \`(justify mirror)\`; DRC ya KiCad hairipoti tena «maandishi hayajaakisiwa upande wa B» (inabaki «lib_footprint_issues»: footprint za EM haziko kwenye maktaba ya KiCad).

## Via zinazoelea kwenye ndege ya ardhi
Via isiyogusa pini wala njia ni shaba iliyotengwa, hata ikiwekwa kwenye ndege: ndege hujiweka mbali nayo mm 0.2 (nafasi upande wa ndege, kama KiCad), kwa hivyo **si** via ya kushona ardhi. Via iliyowekwa juu ya pini au njia ya ardhi ni sehemu ya ndege.
Imehakikiwa (bodi ya vipuri 20 ambavyo 12 vimepinduliwa, via 8 zinazoelea): DRC ya EM bila makosa, DRC ya KiCad 10 na kujaza eneo = pedi 0 zisizounganishwa, shaba ya ndege inafanana na KiCad kwa tofauti ya 0.01 %, uchimbaji 49 pande zote mbili, tovuti iliyochapishwa = Gerber za ndani (footprint 8/8). Jaribio la kiotomatiki: \`scripts/test-pcb-plane.ts\`.
Kikomo: hakuna via ya kushona ya kiotomatiki.

## Via ya ardhi
Kitufe **⏚ Via ya ardhi** (hai ikiwa ndege imechaguliwa): kila mguso huweka via ya \`gnd\`, iliyounganishwa na ndege (hakuna nafasi kuizunguka, mtandao wa ardhi kwenye \`.kicad_pcb\`). Uwekaji hukataliwa juu ya pedi au via nyingine. DRC: «Ardhi: via N imetengwa na ndege ya ardhi» ikiwa imefungiwa nje ya ndege.
Imehakikiwa: \`test-pcb-plane.ts\`; bodi 3 (via 82 hadi 130 za ardhi) kwenye DRC ya KiCad 10 = vipengele 0 visivyounganishwa, hakuna makosa; jaribio kwenye kivinjari.
Kwenye upande mmoja, via hizi hazishoni chochote (KiCad huonya \`via_dangling\`): chagua ndege pande zote mbili.

## Ndege ya ardhi pande zote mbili
Menyu «Ndege ya ardhi»: **F.Cu + B.Cu**. Via za ardhi kisha hushona ndege mbili; kielekezaji hubakiza ishara kwa upendeleo kwenye F.Cu. Gerber huondoa visiwa vya shaba vinavyoelea (pia kwa ndege moja).
Imehakikiwa: bodi 30 zimeelekezwa bila makosa; bodi 4 kwenye DRC ya KiCad 10 = makosa 0, vipengele 0 visivyounganishwa; shaba ya Gerber ndani ya 0.5 % ya ile ya KiCad pande zote mbili; jaribio kwenye kivinjari.
Mipaka: hakuna kushona kiotomatiki; hakuna thermals (pedi ya ardhi sasa inagusa ndege pande zote mbili, kuuzia ni ngumu zaidi); kujaza kwenye gridi ya mils 10.

## Kushona kiotomatiki
Kitufe **⁙ Kushona kiotomatiki** (ndege ya **F.Cu + B.Cu** inahitajika): \`stitchVias()\` huweka via ya ardhi kila mm 5 (chini ya λ/20 hadi GHz 1 kwenye FR4), mbali na pedi, njia na via yoyote, kisha huondoa zile ambazo hazingefikia ndege. Kuiendesha tena hubadilisha kushona; kielekezaji kiotomatiki hukiondoa kisha hukiweka tena; kutoka kwenye ndege ya pande mbili hukifuta.
Imehakikiwa: \`test-pcb-plane.ts\`; bodi 3 (via 98 hadi 160) kwenye DRC ya KiCad 10 = makosa 0, vipengele 0 visivyounganishwa, hakuna \`via_dangling\`; jaribio kwenye kivinjari.
Mipaka: nafasi isiyobadilika, hakuna kuongeza msongamano kuzunguka saketi wala kando ya ukingo zaidi ya gridi; njia ya mkono kwenye via ya kushona huonyeshwa na DRC (endesha kushona tena).

## Vipunguza joto (thermals)
Kila pedi ya ardhi iliyounganishwa na ndege huunganishwa kwa **spoki 4** za mm 0.5 zilizotenganishwa na mwanya wa mm 0.25 (skrini, Gerber, \`.kicad_pcb\`); via za ardhi hubaki kamili. Kielekezaji huepuka kupita karibu na pedi hizi na DRC huonyesha kipunguza joto chenye spoki chini ya 2 upande mmoja (kanuni ya KiCad \`starved_thermal\`). Sehemu hii inachukua nafasi ya mipaka ya «hakuna thermals» hapo juu.
Imehakikiwa: bodi 36 (ndege F, B, F+B) kwenye DRC ya KiCad 10 = makosa 0 nje ya maktaba ya footprint; shaba ya Gerber ndani ya 0.5 % ya ile ya KiCad (safu 14 zimelinganishwa); \`test-pcb-plane.ts\`.
Mipaka: vipimo visivyobadilika, hakuna chaguo la muunganisho kamili; spoki huhesabiwa kwenye gridi ya mils 10.

## Kiunganishi cha pini 4 na DIP-8
Mchoro, saketi iliyochapishwa, Gerber, uchimbaji na usafirishaji wa KiCad. Ukanda wa pini wenye nafasi ya mm 2.54 uliochimbwa kwa **mm 1** (pedi zingine hubaki mm 0.8); DIP-8 yenye safu za mm 7.62; alama ya pini 1 kwenye skrini ya hariri. Sehemu hii inachukua nafasi ya kikomo cha «vipuri vya pini 2».
Usafirishaji wa \`.kicad_sch\`: mara tu saketi au kiunganishi kipo (au kipuri kimesogezwa baada ya kuunganishwa), miunganisho huandikwa kama **lebo** na si waya, ili kuepuka mizunguko mifupi na miunganisho iliyopotea.
Imehakikiwa: \`test-multi.ts\`; netlist iliyosomwa upya na KiCad 10 inafanana na mchoro; bodi 32 kwenye DRC ya KiCad 10 (tahadhari pekee: muunganisho usioelekezwa wa chini); shaba ya Gerber ndani ya 0.3 % ya ile ya KiCad; jaribio kwenye kivinjari.
Mipaka: saketi iliyounganishwa haiigwi (breadboard: tazama [[15-Sprint5-Plaque-et-Accueil-3D]]); mpangilio wa jumla wa pini 1 hadi 8 (hakuna majina ya pini wala ukubwa mwingine); kwenye skrini, waya wa mchoro unaweza kupita juu ya kifurushi; kielekezaji hakitendui njia iliyowekwa (muunganisho 1 usioelekezwa kwenye bodi 32 za majaribio, unaoonyeshwa na DRC).

## Ukaguzi wa EMC
Kitufe **Hakiki EMC** (\`core/cem.ts\`, jaribio \`scripts/test-cem.ts\`), tofauti na DRC. Tahadhari:
- hakuna ardhi au hakuna ndege ya ardhi;
- DIP-8: kutenganisha (nF 10 hadi µF 1 kwenda ardhini) hakupo au kuko zaidi ya mm 10; pini za umeme zinajulikana kwa kielelezo chenye jina; kwenye kielelezo cha jumla, hutambuliwa tu ikiwa betri imeunganishwa nazo, vinginevyo kutenganisha karibu na pini yoyote kunatosha;
- kiunganishi: hakuna pini ya ardhi, ishara bila kapasita au diode kwenda ardhini ndani ya mm 10;
- ndege pande zote mbili: hakuna via ya ardhi, au via ya ishara bila via ya ardhi ndani ya mm 3.8.

Mipaka: umbali hupimwa kwa mstari ulionyooka (si kando ya njia); diode ya kawaida huhesabiwa kama kinga (TVS haitofautishwi); wala urefu wa njia, wala vitanzi, wala mianya ya ndege. Haithibitishi kufuata kanuni.

## Vielelezo vya saketi za DIP-8
Menyu ya «Thamani» ya DIP-8: ya jumla, **NE555, LM358, LM741, ATtiny85** (\`ICS\` kwenye \`core/library.ts\`). Pini hupewa majina kwenye mchoro. Ukaguzi wa EMC huhakiki umeme, ardhi (555, ATtiny85) na kutenganisha; kwenye kikuza-uendeshaji chenye umeme maradufu, pia pini ya V−. Sehemu hii inachukua nafasi ya kikomo cha «bila majina ya pini».
Mipaka: saketi bado haiigwi; hakuna majina kwenye bodi wala kwenye alama ya KiCad iliyosafirishwa (thamani pekee); hakuna ukubwa mwingine wa kifurushi.

## Kitufe cha kubonyeza
Kitufe cha kubonyeza cha mm 6 × 6 (pini kwa mm 6.5 × 4.5, shimo mm 1.1), zilizounganishwa wawili wawili ndani ya kifurushi. Shikilia kidole au kipanya juu yake wakati wa uigaji (mchoro na breadboard). Kwenye breadboard hukalia mfereji; kwenye bodi, pedi mbili za kila kituo huelekezwa. Jaribio \`scripts/test-button.ts\`; mielekeo 8 kwenye DRC ya KiCad 10 = pedi 0 zisizounganishwa (notisi pekee: maktaba ya footprint).
Mipaka: hakuna uendeshaji kwa kibodi; hakuna swichi ya nafasi isiyobadilika; hakuna mdundo ulioigwa; «Chora» huuchukulia kuwa wazi; hakiki footprint na kitufe halisi kabla ya utengenezaji.
EMC: kitufe kilichounganishwa kwa kebo au kinachofikiwa kwa mkono hupokea utokaji na kelele: tarajia kipingamizi cha kuvuta na kapasita (nF 10 hadi 100) karibu na ingizo.

## Ukaguzi wa Gerber na msomaji huru (gerbonara 1.6.3)
Bodi: mfano wa NE555, mfano wa relei, na relei yenye ndege pande zote mbili, via 89 za kushona na kipuri kimoja kilichopinduliwa.
- Safu na uchimbaji hutambuliwa kutoka majina ya faili.
- Jaribio la umeme kutoka kwa Gerber na Excellon pekee: kukatika 0, mizunguko mifupi 0, hakuna pengo kati ya mitandao chini ya mm 0.15. Jaribio hugundua kweli kosa lililowekwa kwa makusudi.
- Ulinganisho na faili za KiCad 10: uchimbaji wote unalingana (24, 26, 115); shaba inafanana isipokuwa ncha ndogo za ndege (upana chini ya mm 0.15).
- Barakoa ya solder: tundu pana kuliko lile la KiCad (pambizo la mm 0.1 kila upande dhidi ya 0), chaguo la kawaida.
- Imerekebishwa: mpaka wa relei kwenye skrini ya hariri ulikuwa unaingia kwenye pedi COM.
- Msomaji huripoti «G90 baada ya mwisho wa kichwa» kwenye faili ya uchimbaji, kama kwenye ile ya KiCad: bila athari.
- Kinachobaki: hakuna bodi iliyotengenezwa kweli; hakikisho la mtengenezaji bado linahitaji kukaguliwa kabla ya agizo.

## Alama za ncha
\`polarity()\` (pcb.ts), kwenye skrini, kwenye Gerber na kwenye \`.kicad_pcb\`: mkanda maradufu upande wa katodi ya diode; «+» upande wa anodi ya LED na upande wa + wa betri; «+» kwenye kapasita ya angalau µF 1 ambayo pini moja tu iko ardhini (+ ni nyingine).
Mipaka: mchoro hauna kapasita yenye ncha: kapasita ya elektroliti kati ya pointi mbili zisizo za ardhi haitiwi alama, na kapasita isiyo na ncha ya µF 1 au zaidi kwenda ardhini hupata «+» isiyo na maana. Jaribio: \`test-polarity.ts\`.
`;export{e as default};