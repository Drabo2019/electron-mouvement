var e=`---
tags: [sprint, breadboard, ui, sw]
---
# Sprint 5: breadboard + ukurasa wa nyumbani wa 3D

Tafsiri ya [[15-Sprint5-Plaque-et-Accueil-3D]].

## Breadboard (mwonekano wa «Breadboard»)
Msimbo: \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, jaribio \`scripts/test-breadboard.ts\`.
- Bodi ya safu wima 30: mikanda a–e na f–j imeunganishwa kwa kila safu wima, reli 4 (+/−) zimeunganishwa kwa urefu wote. Vipuri vyenye miguu 2 huwekwa kwenye mashimo (mzunguko 0 = mlalo, 90 = wima), waya za kuruka kati ya mashimo.
- **Weka kiotomatiki** / **Unganisha kiotomatiki**: huweka vipuri na waya kutoka kwenye mchoro. **Hakiki / mchoro**: huorodhesha miunganisho inayokosekana na iliyozidi, vipuri vilivyo nje ya bodi au visivyowekwa.
- **Igiza** hutumia kile kilichounganishwa kwa kweli kwenye bodi (mitandao inayokisiwa kutoka mikanda na waya), si mchoro: hivyo unaweza kuona athari ya kosa la uunganishaji.
- Haikufanywa: reli zilizokatwa katikati (halisi kwenye baadhi ya bodi), betri nje ya bodi.
- **DIP-8 na kiunganishi cha pini 4**: DIP hukalia mfereji (safu e na f), «Zungusha» huifanya ipinduke nusu zamu; kugusa kielelezo chenye jina huonyesha mpangilio wa pini zake. Mzunguko hauigwi. Weka nF 100 kwenye bodi karibu na pini ya umeme (uwekaji otomatiki hauhakikishi hilo).

## Ukurasa wa nyumbani wa 3D
Msimbo: \`app/src/ui/Home.tsx\` + mitindo ya \`.home\`. Mpangilio: utangulizi upande wa kushoto, meza ya kazi yenye bodi upande wa kulia (hupangwa juu ya nyingine kwenye simu), njia za mkato chini; kipimo cha bodi hukokotolewa kutoka ukubwa wa onyesho ili isikatwe kamwe. **CSS 3D safi, bila maktaba** (≈KB 1.5 gz): bodi ya elektroniki inayozungushika (buruta, hali ya kuendelea, mzunguko otomatiki), mionekano 3/4 · Juu · Mbele, lebo, vijenzi vinavyoelea, mkondo wenye mwendo, ufikiaji wa haraka wa moduli.
- Msukumo wa mpangilio: ukurasa wa nyumbani wa Robotics Lab (hauna leseni, kwa hivyo hakuna msimbo, maandishi wala kielelezo kilichotumika tena). Onyesho, vijenzi na maandishi ni asili.
- Jepesi: hali ya «Kuokoa data» na \`prefers-reduced-motion\` huzima michoro yote; hakuna WebGL wala miundo ya 3D ya kupakua.
- Kikomo kinachokubaliwa: si kielelezo halisi cha 3D cha bodi (Arduino…) kama Robotics Lab; hiyo ingekuwa programu-jalizi nzito ya three.js (> KB 150), itengwe kwa moduli ya hiari.

## PCB
Chaguo la «Saketi iliyochapishwa» huonyeshwa «inakuja» na limezimwa. Litafuata breadboard; Gerber baadaye. Tazama [[09-Roadmap]].
`;export{e as default};