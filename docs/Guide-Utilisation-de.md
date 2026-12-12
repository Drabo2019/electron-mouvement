---
tags: [guide, de]
---
# Benutzerhandbuch (Ziel)

Übersetzung von [[Guide-Utilisation]].

1. **Erstellen**: *Neu* ▸ eine Vorlage wählen (LED, 555, Arduino, Solar).
2. **Platzieren**: *Bauteile* ▸ ein Bauteil antippen ▸ das Raster antippen. Zum Zoomen zwei Finger auseinanderziehen.
3. **Verdrahten**: von einem Pin zum anderen ziehen. Rote Leitung = +, schwarze = Masse.
4. **Simulieren**: ▶; die LEDs leuchten, das virtuelle Multimeter zeigt V/A an. Die *Specs* ✓/✗ aktualisieren sich.
5. **Ansichten**: Steckbrett ⇄ Schaltplan ⇄ Platine ⇄ 3D (miteinander verknüpft).
6. **Hardware**: *Verbinden* ▸ Seriell / BLE / SCPI ▸ Gerät wählen ▸ *Messen* oder *Hochladen*.
7. **Exportieren**: `.em`, `.dez`, KiCad, Gerber, Stückliste (BOM), PDF.
8. **Teilen**: Datei, Bluetooth, QR-Code.
9. **Einstellungen**: Design, Sprache, Datensparmodus, IEC/ANSI-Symbole.

## Tastenkürzel
`Leertaste` simulieren · `R` drehen · `W` Leitung · `Entf` löschen · `Strg+Z/Y` rückgängig/wiederholen · `Strg+S` speichern.

## Fehlerbehebung
| Symptom | Wahrscheinliche Ursache | Lösung |
|---|---|---|
| Board wird nicht erkannt | reines Ladekabel / Treiber | anderes Kabel, CH340/CP210x installieren |
| iPhone sieht das Board nicht | kein Web-USB unter iOS | BLE-/WLAN-Brücke |
| App ist langsam | schwaches Smartphone | *Datensparmodus* aktivieren |
