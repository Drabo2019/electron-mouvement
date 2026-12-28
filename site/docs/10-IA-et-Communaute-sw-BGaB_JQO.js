var e=`---
tags: [ia, communaute, sw]
---
# Msaada wa AI na uchapishaji wa jamii

Tafsiri ya [[10-IA-et-Communaute]].

Msimbo: \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, paneli kwenye \`app/src/ui/\`.

## Msaidizi wa AI (programu-jalizi ya hiari, ~KB 2 gz)
- **Hali 3**: bila mtandao (ukaguzi wa ndani, hakuna data inayotumwa), Anthropic (ufunguo wa mtumiaji), endpoint maalum inayooana (proksi ya shule, seva ya ndani).
- **Wakala anayetumia zana** (msamiati wa MCP ya baadaye): \`add_part\`, \`connect\`, \`review\`. Kitanzi kimewekewa kikomo cha raundi 8, vipuri 200 kwa upeo.
- **Muhimu bila mtandao**: \`review()\` hugundua LED zisizo na kipingamizi, vipuri visivyounganishwa, kukosekana kwa umeme; \`ledResistor()\` hukokotoa R.
- **Usalama**: ufunguo huhifadhiwa kwenye \`localStorage\` ya kifaa, kamwe si kwenye mradi wala kifurushi; onyo «AI inaweza kukosea»; maelekezo ya mfumo hukataa kusaidia kuunda saketi za gridi ya V 230 bila usimamizi.
- Mzunguko unaotumwa kwa kielelezo ni muhtasari (vipuri, thamani, waya), si faili kamili.
- Cha kupanga: proksi ya pamoja kwa shule (mgawo, hakuna ufunguo upande wa mwanafunzi); kielelezo chepesi cha ndani (WebLLM) kama programu-jalizi kubwa ya hiari.

## Uchapishaji wa jamii
- Mradi = faili moja la \`.emproject.json\`: metadata (kichwa, mwandishi, leseni, lugha, kiwango, maneno muhimu, **aiAssisted**), maelezo, mzunguko, **SHA-256** ya uadilifu.
- Leseni zinazotolewa: CC-BY-SA-4.0 (chaguo-msingi), CC-BY-4.0, CC0, MIT.
- Uthibitisho wazi kabla ya kuunda (kifurushi kina jina + mzunguko).
- **Kuleta kwa usalama**: hakuna kinachotekelezwa; maonyo ikiwa maudhui yamebadilishwa, yana programu iliyowekwa ndani (Arduino/ESP32) au yaliundwa kwa AI.
- Kushiriki: USB, Bluetooth, ujumbe. Baadaye: faharasa tuli ya jamii (hazina ya Git) na QR.
- Usimamizi wa kupanga kwa faharasa ya umma: mapitio ya binadamu, kuripoti, hakuna kifurushi chenye programu bila mapitio.

Tazama [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};