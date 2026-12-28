var e=`---
tags: [sprint, formats, kicad, de]
---
# Sprint 3: KiCad-Import

Übersetzung von [[13-Sprint3-Import-KiCad]].

Code: \`app/src/import/\` (sexpr.ts, kicad.ts). Plugin \`import-kicad\` ≈ 3,3 KB gz, geladen beim Öffnen einer \`.kicad_sch\`.

## Was gelesen wird (KiCad 6, 7, 8)
Symbole (Position, Drehung, Spiegelung, Einheit), Pin-Geometrie aus \`lib_symbols\`, Leitungen, Verbindungspunkte, lokale/globale/hierarchische Labels, Versorgungssymbole.
**Konnektivität**: geometrische Berechnung (Leitungsenden, Pin oder Verbindungspunkt auf einer Leitung, Labelnamen), dann Leitungsketten von Pin zu Pin.

## Zuordnungen
R, C/CP, LED, D (Schottky, Zener angenähert), Battery/VDC → simulierbare Bauteile. \`GND\` → Masse. Schienen \`+5V\`, \`+3V3\`, \`+12V\` … → eine Spannungsquelle wird ergänzt (VCC = 5 V, VDD = 3,3 V angenommen, mit Warnung). \`PWR_FLAG\` ignoriert. Schreibweise \`4k7\` wird gelesen.
Die Drehung wird so gewählt, dass die Pins an derselben Stelle landen wie in KiCad.

## Ehrlichkeit
Nicht unterstützte Bauteile (integrierte Schaltungen, Operationsverstärker, Sinusquellen, Steckverbinder) werden **mit einer Warnung ignoriert**: Die importierte Schaltung kann daher unvollständig oder nicht simulierbar sein.
Hierarchische Blätter ignoriert; \`.sch\` von KiCad 5 nicht gelesen; kein Platinenimport; noch kein KiCad-Export.

## Geprüft
Synthetische Datei (LED 14,9 mA, +5V-Schiene, Label, unbekanntes Bauteil, feindliche Eingaben, Tiefe 20 000) sowie fehlerfreier Import von zwei echten Schaltplänen aus den KiCad-Demos (Gleichrichter, Sallen-Key): simulierbare Teile importiert, die übrigen gemeldet.
Nicht erledigt: manueller Test der Öffnen-Schaltfläche im Browser; EasyEDA, Eagle.

Siehe [[06-Formats-EDA]].
`;export{e as default};