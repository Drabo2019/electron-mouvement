var e=`---
tags: [sprint, sw]
---
# Meza ya kazi (uboreshaji wa karakana)

Tafsiri ya [[17-Etabli]].

Imechochewa na tovuti mbili, bila kuchukua msimbo wala picha zao:
- designElectronics (MIT, imeshatajwa): mionekano mitatu kwenye vichupo, droo ya vipuri yenye utafutaji, mkaguzi;
- Robotics Lab (leseni haijulikani, mawazo tu): uunganishaji unaoongozwa, hatua moja kwa wakati.

## Kilichobadilika
- Meza ya kazi skrini nzima: upau wa zana, droo ya vipuri vilivyochorwa (utafutaji, kategoria), eneo la kuchora, paneli ya pembeni.
- Kadi ya «Hatua inayofuata» (\`core/steps.ts\`, jaribio \`test-steps.ts\`): inasema cha kufanya na kukifanya kwa kubofya mara moja.
- Kukuza (vitufe, gurudumu, kubana kwa vidole viwili) na kusogeza kwa kuburuta mandhari. Jaribio: \`test-zoom.ts\`.
- Uunganishaji huhifadhiwa kwenye kifaa; «Uunganishaji uliotangulia» baada ya kufungua mfano au faili.
- Kichwa na maelezo ya uunganishaji; «Uunganishaji mpya».
- Njia za mkato: Del, Ctrl+Z, R.
- Simu: pau zinazosogezeka, mchoro kwanza, droo kama ukanda.

## Kazi zinazoongozwa
Menyu ya «Kazi»: kuwasha LED, kuidhibiti kwa kitufe, kuiunda kwenye breadboard, kuchora bodi, transistor kama swichi, relei, kipepesi cha NE555. Swali mwishoni mwa kila moja.
- \`core/missions.ts\`: kila hatua hukaguliwa kwenye mzunguko (mitandao, uigaji, breadboard, DRC), vyovyote mtakavyofanya. Jaribio: \`test-missions.ts\`.
- Maendeleo na «Uunganishaji uliotangulia» huhifadhiwa kwenye kifaa.
- Maandishi ya kazi kwa Kifaransa pekee.
- Tatu za mwisho pia zinafundisha EMC: kipingamizi cha kuvuta kwenye besi, diode ya flyback, kutenganisha kwa 555 (tayari imewekwa mwanzoni).
- NE555: imefaulu ikiwa LED inapepesa kwa kasi inayoonekana, thamani zozote zilizochaguliwa.

## Bado haijafanywa (iliyoonekana kwenye tovuti za rejeleo)
- Bodi za Arduino / ESP32 kwenye meza ya kazi, pamoja na msimbo unaoendeshwa kwenye kiigaji.
- Vipuri zaidi (rejeleo: 178).
- Majina ya vipuri na maonyo bado kwa Kifaransa bila kujali lugha; Kiarabu na Kiswahili hurudi kwenye Kiingereza kwa maandishi mapya.
`;export{e as default};