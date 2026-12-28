var e=`---
tags: [sprint, de]
---
# Die Werkbank (Überarbeitung der Werkstatt)

Übersetzung von [[17-Etabli]].

Inspiriert von zwei Websites, ohne deren Code oder Bilder zu übernehmen:
- designElectronics (MIT, bereits genannt): drei Ansichten als Reiter, Bauteilschublade mit Suche, Inspektor;
- Robotics Lab (Lizenz unbekannt, nur Ideen): geführter Aufbau, ein Schritt nach dem anderen.

## Was sich geändert hat
- Werkbank im Vollbild: Werkzeugleiste, Schublade mit gezeichneten Bauteilen (Suche, Kategorien), Zeichenfläche, Seitenleiste.
- Karte „Nächster Schritt“ (\`core/steps.ts\`, Test \`test-steps.ts\`): sagt, was zu tun ist, und erledigt es mit einem Klick.
- Zoom (Schaltflächen, Mausrad, Zwei-Finger-Zoom) und Verschieben durch Ziehen des Hintergrunds. Test: \`test-zoom.ts\`.
- Aufbau wird auf dem Gerät gespeichert; „Vorheriger Aufbau“ nach dem Öffnen eines Beispiels oder einer Datei.
- Titel und Notizen des Aufbaus; „Neuer Aufbau“.
- Tastenkürzel: Entf, Strg+Z, R.
- Handy: scrollbare Leisten, Zeichnung zuerst, Schublade als Leiste.

## Geführte Missionen
Menü „Missionen“: eine LED zum Leuchten bringen, mit einem Taster steuern, auf dem Steckbrett aufbauen, die Platine zeichnen, Transistor als Schalter, Relais, NE555-Blinker. Am Ende jeder Mission eine Frage.
- \`core/missions.ts\`: Jeder Schritt wird an der Schaltung geprüft (Netze, Simulation, Steckbrett, DRC), egal wie man vorgeht. Test: \`test-missions.ts\`.
- Fortschritt und „Vorheriger Aufbau“ werden auf dem Gerät gespeichert.
- Missionstexte nur auf Französisch.
- Die letzten drei lehren auch EMV: Pull-Widerstand an der Basis, Freilaufdiode, Entkopplung des 555 (schon zu Beginn gesetzt).
- NE555: erfolgreich, wenn die LED in sichtbarem Takt blinkt, unabhängig von den gewählten Werten.

## Noch nicht erledigt (auf den Referenzseiten gesehen)
- Arduino-/ESP32-Platinen auf der Werkbank, mit im Simulator ausgeführtem Code.
- Mehr Bauteile (Referenz: 178).
- Bauteilnamen und Warnungen noch auf Französisch, unabhängig von der Sprache; Arabisch und Suaheli fallen bei den neuen Texten auf Englisch zurück.
`;export{e as default};