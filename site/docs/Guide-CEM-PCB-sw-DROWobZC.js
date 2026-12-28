var e=`---
tags: [guide, formation, pcb, cem, sw]
---
# Mwongozo wa EMC na utengenezaji wa saketi zilizochapishwa

Tafsiri ya [[Guide-CEM-PCB]]. (Kwa Kifaransa EMC huitwa **CEM**.)

**EMC** (upatanifu wa sumakuumeme): bodi isisumbue vifaa vingine (**utoaji**) wala isisumbuliwe navyo (**kinga**).

> Kutumia kanuni hizi hupunguza hatari, lakini hakuthibitishi kufuata sheria. DRC isiyo na makosa pia haithibitishi. Majaribio pekee ndiyo huonyesha.

Thamani za namba ni pointi za kuanzia. Karatasi ya data ya kijenzi na kanuni za mtengenezaji hutangulia.

## 1. Mchakato, hatua kwa hatua

| Hatua | Tunachofanya | Swali la EMC la kujiuliza |
|---|---|---|
| 1. Mahitaji | Volti, mikondo, masafa, mazingira, viwango | Vyanzo gani na waathirika gani? |
| 2. Mchoro | Vijenzi, decoupling, kinga | Je, kila pembejeo/toleo limelindwa na kuchujwa? |
| 3. Mpangilio wa tabaka | Idadi ya tabaka, ndege | Je, kila ishara ina ndege ya rejeleo jirani? |
| 4. Uwekaji | Mahali pa vipuri | Je, vitanzi muhimu ni vifupi? |
| 5. Uelekezaji (Routing) | Njia, ndege, vias | Je, mkondo wa kurudi una njia inayoendelea? |
| 6. Ukaguzi | ERC, DRC, mapitio | Je, orodha ya sehemu ya 6 imetiwa tiki? |
| 7. Faili | Gerber, uchimbaji, orodha ya vifaa | Zimepitiwa kwenye kionyeshi cha Gerber? |
| 8. Utengenezaji na ukusanyaji | Kuchonga, kuchomelea | Ukaguzi wa macho na wa mwendelezo umefanywa? |
| 9. Majaribio | Kuwasha kwa mkondo uliopunguzwa, vipimo, EMC | Kimepimwa, si kudhaniwa |

## 2. Kanuni za EMC

### Wazo la msingi: kila mkondo hutengeneza kitanzi
Mkondo huondoka kupitia njia na **hurudi**. Kwenye masafa ya juu, hurudi chini kabisa ya njia, kwenye ndege ya ardhi. Kadiri kitanzi kinavyokuwa kikubwa, ndivyo kinavyotoa mionzi na kunasa zaidi.

### Ndege za ardhi
- Ndege **inayoendelea**, bila mwanya wala kukatwa chini ya ishara.
- Kwenye tabaka 2: weka upande mmoja zaidi kwa ardhi.
- Kuanzia ishara za haraka (USB, saa za makumi ya MHz, redio): pendelea tabaka 4, kwa mfano ishara / ardhi / umeme / ishara.
- Usitenganishe ardhi ya analogi na dijitali kwa mazoea: tenganisha badala yake **kanda za uwekaji** kwenye ndege moja ya pamoja.

### Vias za ardhi
- Via karibu na kila pedi ya ardhi, kwa muunganisho mfupi.
- Ishara inapobadilisha tabaka, via ya ardhi karibu na via yake.
- **Kushona** kati ya ndege: nafasi chini ya λ/20. Kwenye FR4, takriban sm 7 kwa MHz 100 na mm 7 kwa GHz 1.
- Via isiyounganishwa na ndege yoyote wala njia yoyote haina faida.

### Decoupling
- nF 100 ya kauri kwa kila pini ya umeme, karibu iwezekanavyo, kwa miunganisho mifupi kwenda ndegeni.
- Hifadhi (kwa mfano µF 10) kwa kila kanda au kwenye mlango wa bodi.
- Mkondo lazima upite kwenye kapasita kabla ya kufika kwenye pini.

### Ishara za haraka na saa
- Njia fupi, mbali na kingo na viunganishi.
- Nafasi kati ya njia nyeti ya angalau mara 3 ya upana wa njia (kanuni ya «3W»).
- Kipingamizi cha mfululizo (Ω 22 hadi 47) karibu na toleo ili kulainisha kingo.
- Jozi tofauti: bega kwa bega, urefu sawa, impedansi inayotakiwa na basi.
- Kioo (crystal) kikiwa kimeshikana na kidhibiti kidogo, hakuna kinachopita chini yake.

### Vyanzo vya umeme vya kubadili (switching)
- Kitanzi kinachobadilisha (swichi, diode, kapasita ya pembejeo) kiwe kidogo iwezekanavyo.
- Nodi ya kubadili iliyoshikamana; njia ya mrejesho mbali na koili.
- Fuata uelekezaji unaopendekezwa kwenye karatasi ya data.

### Viunganishi, nyaya na kinga
Nyaya mara nyingi ndizo antena kuu.
- Kinga ya ESD (diode ya TVS) **kwenye kiunganishi**, kabla ya kijenzi kingine chochote, kwa ardhi fupi sana.
- Uchujaji kwenye pembejeo: RC, feri, koili ya hali ya pamoja kulingana na ishara.
- Kusanya viunganishi upande mmoja wa bodi.
- Weka pini za ardhi kwenye nyaya bapa, zikiwa kati ya ishara.
- Mizigo ya kiinduktivu (relei, injini): diode ya kuzuia mkondo wa kurudi (flyback) karibu iwezekanavyo.

### Kinga ya kufunika (shielding)
Njia ya mwisho, baada ya uwekaji na ndege. Kifuniko kilichounganishwa vibaya na ardhi kinaweza kuzidisha hali.

## 3. Makosa ya kuepuka

| Kosa | Matokeo | Marekebisho |
|---|---|---|
| Njia inayovuka mwanya wa ndege | Kitanzi kikubwa, mionzi | Zunguka mwanya au uujaze |
| Kapasita ya decoupling iko mbali | Decoupling haifanyi kazi | Iweke kando ya pini |
| Shaba inayoelea | Hunasa na kutoa tena | Iunganishe na ardhi au iondoe |
| TVS iliyo mbali na kiunganishi | Utoaji wa chaji hufika kwenye mzunguko | TVS kwenye kiunganishi |
| Saa kando ya ukingo | Mionzi | Ingiza njia ndani, ndege chini yake |
| Ardhi «ya mnyororo» kupitia njia nyembamba | Kelele ya pamoja kati ya saketi | Ndege ya ardhi |
| Pembejeo ya kidhibiti kidogo inaelea | Kuanzishwa kwa bahati nasibu | Kipingamizi cha pull |
| Njia ya nguvu nyembamba mno | Joto, kushuka kwa volti | A 1: takriban mm 0.3 (shaba ya nje µm 35, +10 °C, IPC-2221) |
| Hakuna pointi za majaribio | Utatuzi mgumu | Weka baadhi kwenye umeme na ishara muhimu |
| Footprint haijakaguliwa | Kijenzi hakiwezi kuchomelewa | Linganisha na karatasi ya data, chapisha kwa kipimo 1:1 |

## 4. Mbinu za utengenezaji

| Njia | Kwa nini | Nguvu | Mipaka |
|---|---|---|---|
| Breadboard | Kuthibitisha wazo | Bila kuchomelea | Mbaya kwenye masafa ya juu |
| Bodi ya pedi | Mfano mmoja, masafa ya chini | Papo hapo | Hakuna ndege ya ardhi |
| Kuhamisha toner | Upande 1 hadi 2 karakana | Gharama ndogo | Njia nyembamba ni ngumu |
| Mwangaza wa UV (resini nyeti kwa mwanga) | Upande 1 hadi 2 laini zaidi | Inarudiwa | Vifaa na kemikali |
| Kusaga kwa CNC | Mfano bila kemia | Haraka | Mapengo mapana ya kuhami, vumbi |
| Mtengenezaji wa viwandani | Mfululizo, tabaka 4 na zaidi | Vias zilizopakwa chuma, vanishi, skrini ya hariri | Muda wa kusubiri na gharama za usafirishaji |

### Kuchonga kwa mikono
1. Chapisha mchoro ukihakiki kipimo na mwelekeo (kioo kulingana na njia).
2. Safisha na uondoe mafuta kwenye shaba.
3. Hamisha au ng'arisha kwa mwanga, kisha tengeneza (develop).
4. Chonga (sodiamu persulfate au feri klorodi).
5. Suuza, ondoa barakoa, toboa.
6. Hakikisha mwendelezo na kutokuwepo kwa mizunguko mifupi.

**Usalama:** glavu, miwani, chumba chenye hewa. Usimimine kamwe miyeyusho kwenye sinki: ipeleke kwenye kituo cha taka hatari.

**Vias nyumbani:** mashimo hayajapakwa chuma. Pitisha waya na uuchomelee pande zote mbili.

### Kuchomelea na kukusanya
- Mpangilio: kutoka vijenzi vya chini zaidi hadi vya juu zaidi.
- Pasi ya joto takriban 300-330 °C na risasi, 340-370 °C bila risasi. Vuta moshi.
- Uchomeleaji mzuri hulowesha pedi na mguu, bila mpira wa solda.
- Vijenzi nyeti: bangili ya kuzuia umeme tuli.
- Pedi iliyozama kwenye ndege bila **kizuizi cha joto** ni ngumu kuchomelea.

**Umeme wa gridi (V 230):** usitengeneze bodi iliyounganishwa na gridi bila mafunzo; umbali wa kuhami umedhibitiwa na sheria.

## 5. Viwango na majaribio

Katika Umoja wa Ulaya, EMC iko chini ya maelekezo ya 2014/30/EU. Kwingineko, hakiki kanuni za nchi. Kiwango kinachotumika hutegemea bidhaa.

| Rejeleo | Mada |
|---|---|
| EN 55032 / CISPR 32 | Utoaji (vifaa vya multimedia) |
| EN 55035 | Kinga (vifaa vya multimedia) |
| IEC 61000-4-2 | Utoaji wa umeme tuli |
| IEC 61000-4-3 | Kinga dhidi ya nyanja zinazotolewa kama mionzi |
| IEC 61000-4-4 | Mikengeuko ya haraka ya muda mfupi kwa mfululizo |
| IEC 61000-4-5 | Mawimbi ya mshtuko |
| IEC 61000-4-6 | Usumbufu unaopitia nyaya |

Karakana, vipimaji vya uwanja wa karibu na kichanganuzi cha wigo husaidia kutambua vyanzo. Hii ni utambuzi wa awali, si uthibitisho rasmi.

## 6. Orodha ya ukaguzi kabla ya utengenezaji
- [ ] Ndege ya rejeleo inayoendelea chini ya ishara
- [ ] nF 100 karibu iwezekanavyo na kila pini ya umeme
- [ ] Kinga na uchujaji kwenye kila kiunganishi cha nje
- [ ] Vitanzi vya kubadili vimepunguzwa
- [ ] Saa na ishara za haraka fupi, mbali na kingo
- [ ] Vias za ardhi karibu na pedi na mabadiliko ya tabaka
- [ ] Hakuna shaba inayoelea
- [ ] Upana wa njia unaofaa mkondo
- [ ] Kanda zilizojazwa, ERC na DRC bila makosa
- [ ] Gerber na faili za uchimbaji zimepitiwa

## 7. Na kihariri cha PCB cha programu
Kulingana na [[16-Sprint6-Editeur-PCB]], bado hakiruhusu kutumia kila kitu katika mwongozo huu:
- vias za ardhi zilizounganishwa na ndege (kitufe cha «Via ya ardhi»), ndege upande mmoja au pande mbili na kushona kiotomatiki kwa nafasi ya mm 5 (kitufe cha «Kushona kiotomatiki», ndege pande zote mbili). Kushona hakuchukui nafasi ya via inayowekwa karibu na kila pedi ya ardhi na kila mabadiliko ya tabaka;
- vizuizi vya joto otomatiki kwenye pedi za ardhi (spoki 4 za mm 0.5, pengo la mm 0.25; vias hubaki kamili), visivyorekebishika: kwa mkondo mkubwa au muunganisho wa masafa ya juu, muunganisho kamili huwekwa kwenye KiCad;
- vijenzi vya kupitisha mashimo tu: pini 2, kiunganishi cha pini 4 na DIP-8. Kitufe cha «Hakiki EMC» huonyesha decoupling au kinga isiyokuwepo au iliyo mbali zaidi ya mm 10, ndege ya ardhi isiyokuwepo na via ya ishara isiyo na via ya ardhi jirani. Hakikagui urefu wa njia wala mianya ya ndege.

Kwa bodi yenye mahitaji ya EMC, safirisha kama \`.kicad_pcb\` na ukamilishe kwenye KiCad.

Tazama pia [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};