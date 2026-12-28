var e=`---
tags: [legal, de]
---
# Lizenzen und Rechte (geprüft am 2026-12-06 über die GitHub-API)

Übersetzung von [[01-Licences-et-droits]].

## designElectronics — rORrEtboLt/designElectronics
| Element | Befund | Folge |
|---|---|---|
| Code | **MIT**, © 2026 Nesara Hippla (GitHub zeigt „Other/NOASSERTION“, weil die Datei einen Satz zu Schriften ergänzt, der Text ist aber Standard-MIT) | Nutzen, ändern, zusammenführen, **veröffentlichen, verkaufen**, auch als Closed Source. **Pflicht: Copyright-Hinweis + MIT-Text beibehalten.** |
| Schriften (Lato, Source Code Pro) | SIL OFL 1.1 | Weitergabe/Einbettung erlaubt; nicht einzeln verkaufen; keine Umbenennung unter „Reserved Font Name“ |
| FreeType und Fremdbibliotheken | Aufgeführt in \`THIRD_PARTY_NOTICES.md\` | Die Hinweise in unseren Bildschirm „Lizenzen“ übernehmen |
| \`CLA.md\` | Gilt **nur, wenn wir upstream beitragen** (erweiterte Lizenzeinräumung an den Maintainer, auch proprietär) | Ein privater/öffentlicher Fork ist nicht betroffen. Nur upstream beitragen, wenn wir dieses CLA akzeptieren. |
| Marke/Name „designElectronics“ | Keine Markenlizenz | Unser Produkt umbenennen (Electro-Labor) und in „Über“ „basierend auf designElectronics“ schreiben |
| Spenden/Sponsor Treant Labs | Außerhalb der Lizenz | Deren Links/Logos nicht übernehmen |

**Urteil: JA, wir dürfen es anpassen und verbessern** (MIT), mit Namensnennung. Empfohlen: den Autor höflich um eine Vereinbarung bitten, falls wir eine Partnerschaft wollen.

## Robotics Lab — robotics-lab-app.vercel.app
- Kein Repository und keine erreichbare \`LICENSE\` (404). Stack: three.js (MIT) + Vanilla-JS, ~59 KB \`app.js\`.
- **Keine Lizenz = alle Rechte vorbehalten.** Wir lassen uns von den *Ideen* inspirieren (8 3D-Boards, Zerlegen/Zusammenbauen, geführte Missionen, Quiz, Vergleich), **kopieren aber weder Code noch 3D-Modelle noch Texte**. Wir bauen es mit three.js (MIT) und eigenen Modellen nach.
- Maßnahme: dem Autor schreiben und um eine Lizenz/Partnerschaft bitten.

## YouTube-Video f_xyAkqJ1gE
- „These Websites are Goldmines for Electronics Engineers“ (Kanal ToP Projects Compilation). Nur die Metadaten waren lesbar (kein Transkript). Dient als Liste von Websites; jede muss einzeln geprüft werden (Lizenz/API).

## Interne Regeln
1. Jeder Fremdbaustein → eine Zeile in den \`THIRD_PARTY_NOTICES\` von Electro-Labor.
2. MIT/Apache/BSD/OFL bevorzugen. GPL im ausgelieferten Binary vermeiden (KiCad = GPL: seine **Formate** nutzen, nicht seinen Code; ngspice ist BSD-3 ✓.).
3. Proprietäre Formate (Altium): nur dokumentierte/offene Exporte verwenden.
`;export{e as default};