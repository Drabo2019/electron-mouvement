var e=`---
tags: [sprint, breadboard, ui, de]
---
# Sprint 5: Steckbrett + 3D-Startseite

Übersetzung von [[15-Sprint5-Plaque-et-Accueil-3D]].

## Steckbrett (Ansicht „Steckbrett“)
Code: \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, Test \`scripts/test-breadboard.ts\`.
- Steckbrett mit 30 Spalten: Streifen a–e und f–j je Spalte verbunden, 4 Schienen (+/−) über die ganze Länge verbunden. Bauteile mit 2 Beinen auf die Löcher gesetzt (Rot. 0 = waagerecht, 90 = senkrecht), Brückendrähte zwischen Löchern.
- **Auto-Platzieren** / **Auto-Verdrahten**: setzen Bauteile und Drähte nach dem Schaltplan. **Prüfen / Schaltplan**: listet fehlende und überzählige Verbindungen, Bauteile außerhalb des Bretts oder nicht platzierte auf.
- **Simulieren** verwendet, was tatsächlich auf dem Brett verdrahtet ist (aus Streifen und Drähten abgeleitete Netze), nicht den Schaltplan: So lässt sich die Wirkung eines Verdrahtungsfehlers sehen.
- Nicht erledigt: in der Mitte unterbrochene Schienen (bei manchen Brettern real), Batterie außerhalb des Bretts.
- **DIP-8 und 4-poliger Steckverbinder**: Das DIP sitzt rittlings auf der Rille (Reihen e und f), „Drehen“ dreht es um eine halbe Umdrehung; das Antippen eines benannten Modells zeigt dessen Anschlussbelegung. Die Schaltung wird nicht simuliert. Den 100-nF-Kondensator auf dem Brett nahe dem Versorgungspin platzieren (die automatische Platzierung garantiert das nicht).

## 3D-Startseite
Code: \`app/src/ui/Home.tsx\` + Stile \`.home\`. Layout: Vorstellung links, Werkbank mit der Platine rechts (auf dem Handy gestapelt), Schnellzugriffe darunter; der Maßstab der Platine wird aus der Größe der Szene berechnet, damit sie nie abgeschnitten wird. **Reines 3D-CSS, ohne Bibliothek** (≈1,5 KB gz): umlaufbare Elektronikplatine (ziehen, Trägheit, automatische Drehung), Ansichten 3/4 · Oben · Vorne, Beschriftungen, schwebende Bauteile, animierter Strom, Schnellzugriff auf die Module.
- Anregung für das Layout: die Startseite von Robotics Lab (ohne Lizenz, daher wurde kein Code, Text oder Modell übernommen). Szene, Bauteile und Texte sind original.
- Leicht: Der Modus „Datensparen“ und \`prefers-reduced-motion\` schalten alle Animationen ab; kein WebGL und keine 3D-Modelle zum Herunterladen.
- Bewusste Grenze: Es ist kein echtes 3D-Modell von Platinen (Arduino …) wie bei Robotics Lab; das wäre ein schweres three.js-Plugin (> 150 KB), das einem optionalen Modul vorbehalten bleibt.

## Leiterplatte
Die Auswahl „Leiterplatte“ wird als „demnächst“ angezeigt und ist deaktiviert. Sie folgt auf das Steckbrett; Gerber danach. Siehe [[09-Roadmap]].
`;export{e as default};