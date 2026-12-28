var e=`---
tags: [guide, de]
---
# Benutzerhandbuch

Übersetzung von [[Guide-Utilisation]].

1. **Erstellen**: *Beispiele* ▸ LED, NE555, Relais, ESP32, OPV-Schaltungen, oder *Neue Schaltung*.
2. **Platzieren**: Bauteilfach öffnen ▸ Bauteil wählen. Zoom: Mausrad, Tasten oder mit zwei Fingern.
3. **Verdrahten**: zwei Pins in der Zeichnung verbinden.
4. **Simulieren**: ▶; die LEDs leuchten. **🧪 Schaltung testen** prüft Verbindungen, Grenzwerte und das erwartete Verhalten.
5. **Ansichten**: Steckbrett ⇄ Schaltplan ⇄ Leiterplatte ⇄ Gehäuse (synchronisiert).
6. **Hardware**: Reiter *Hardware* ▸ Demo / USB-Seriell / Bluetooth LE / WebSocket ▸ *Verbinden*. Empfangene Messwerte werden gezeichnet und lassen sich als CSV exportieren.
7. **Exportieren**: *Speichern* (\`.dez\`), KiCad, SPICE, Gerber und Stückliste.
8. **Teilen**: Reiter *Community* ▸ Projekt veröffentlichen (Datei \`.emproject.json\`) und per USB-Stick oder Messenger weitergeben. Oder die Schaltfläche *📤 Teilen* in der Werkstatt: Link und QR-Code.
9. **Einstellungen**: Design, Sprache, ⚡ Datensparmodus, IEC/ANSI-Symbole.

## Tastenkürzel
\`R\` drehen · \`Entf\` löschen · \`Strg+Z\` rückgängig · \`Strg+Y\` wiederholen.

## Fehlerbehebung
| Symptom | Wahrscheinliche Ursache | Lösung |
|---|---|---|
| Board wird nicht erkannt | reines Ladekabel / Treiber | anderes Kabel, CH340/CP210x installieren |
| iPhone sieht das Board nicht | kein Web-USB unter iOS | Bluetooth LE oder WebSocket |
| App ist langsam | schwaches Smartphone | *Datensparmodus* aktivieren |
`;export{e as default};