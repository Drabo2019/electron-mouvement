var e=`---
tags: [sprint, simulation, de]
---
# Sprint 1: Schaltplan + Simulation

Übersetzung von [[11-Sprint1-Schema-SPICE]].

Code: \`app/src/sim/\` (Netzliste, Solver, Export), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Technische Entscheidung: eigener Solver statt ngspice WASM
- ~150 Zeilen TypeScript, ~2 KB gz, offline, sofort. ngspice WASM (>1 MB) bleibt ein späteres Plugin für anspruchsvolle Fälle (Transistoren, AC).
- **Methode**: modifizierte Knotenanalyse (MNA), Gauß-Elimination, Newton mit Spannungsbegrenzung für LEDs/Dioden, implizites Euler-Verfahren für Kondensatoren.
- **Bauteile**: Widerstand, Kondensator, LED (Farbe → Vf), Diode, Gleichspannungsquelle, Masse.
- **Export \`.cir\`**: lesbar von ngspice, LTspice, KiCad.

## Geprüft (scripts/test-sim.ts)
9-V-Teiler (6 V), LED + 470 Ω (14,9 mA, Vf ≈ 2 V), Diode in Sperrrichtung (≈ 0 A), transienter RC (63 % bei τ), LED ohne Widerstand (Warnung), SPICE-Export, Pin-Aliase aus anderen Dateien.

## Editor
Platzieren, verschieben (100-Mil-Raster), drehen, löschen, rückgängig (50 Stufen), Pin-zu-Pin-Leitungen ziehen, Werte ändern, Live-Simulation (Spannungen an den Pins, leuchtende LED, Ströme, Warnungen), transiente Kurve mit Tastkopf.

## Bekannte Grenzen
Kein Transistor (außer NPN, siehe unten)/Operationsverstärker/Spule/AC; nur Gleichspannungsquellen; kein Zoom/Verschieben; bei externen \`.dez\` werden nur die Bauteile der Bibliothek simuliert; Genauigkeit des impliziten Euler-Verfahrens ~1 %.

Weiter: [[05-Materiel-et-protocoles]] (Sprint 2).

## Simulierter NE555 (vereinfachtes Modell)
Ein DIP-8 vom Modell **NE555** wird simuliert; die LED blinkt mit **▶ Simulieren** (Schaltplan und Steckbrett), in Echtzeit, in 1-ms-Schritten.
Modell: Teiler 3 × 5 kΩ (CTRL bei 2/3), Kippstufe TRIG < 1/3, THR > 2/3, RESET < 0,7 V; Ausgang = 100 Ω nach VCC oder 10 Ω nach Masse; Entladung = 10 Ω.
Astabiles Beispiel: R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–Masse), RST an VCC → Periode 0,72 s.
Grenzen: hoher Ausgangspegel optimistischer als beim echten Baustein, kein Eigenverbrauch und keine Schaltzeit, kein SPICE-Export des 555; oberhalb von etwa 50 Hz ist die Animation nicht zuverlässig („Aufzeichnen“ mit passender Dauer verwenden). Ein offener RST gilt als inaktiv (in der Realität an VCC legen). EMV: 100 nF zwischen VCC und Masse so nah wie möglich, 10 nF an CTRL.

## Beispiel „NE555-Blinker“
Schaltfläche **NE555-Beispiel** (\`core/sample555.ts\`, Test \`scripts/test-sample555.ts\`): Schaltplan, Steckbrett und Leiterplatte (53 × 41 mm, Massefläche B.Cu) bereits fertig. C2 100 nF so nah wie möglich an den Versorgungen, C3 10 nF an CTRL. Der Test prüft das Blinken (Schaltplan und Steckbrett), das konforme Steckbrett, DRC und EMV ohne Warnung.
Der Schaltplan behält nun die gespeicherten Knicke der Leitungen, solange sich die Bauteile nicht bewegt haben.

## NPN-Transistor
Bauteil **NPN-Transistor** (BC547, 2N3904, PN2222A): Schaltplan, Simulation, Steckbrett, Leiterplatte, Gerber, SPICE- und KiCad-Export, KiCad-Import. Dieser Abschnitt ersetzt die obige Grenze „kein Transistor“.
- **Anschlussbelegung** (flache Seite zu sich, Beine 1 bis 3): BC547 = C B E; 2N3904 und PN2222A = E B C. Ein Modellfehler vertauscht Kollektor und Emitter: die Aufschrift des Bauteils lesen. Der **P2N2222A** ist C B E: für diese Belegung BC547 wählen.
- **Modell**: Ebers-Moll, Verstärkung 200 für alle drei. Die echte Verstärkung schwankt von Exemplar zu Exemplar (etwa 100 bis 600): Beim Schalten den Basiswiderstand mit einer Verstärkung von 10 berechnen.
- Warnungen: mehr als 20 mA in der Basis oder Kollektor über dem Maximum (100 / 200 / 600 mA).
- TO-92-Footprint mit Beinen im Abstand von 2,54 mm; die Linie im Bestückungsdruck ist die flache Seite.
- **EMV und Schutz**: Basiswiderstand nahe am Transistor; Basis-Emitter-Widerstand (100 kΩ), damit er gesperrt bleibt, wenn der Eingang offen ist; bei Relais oder Motor Freilaufdiode an der Last, so nah wie möglich, und eine kurze Stromschleife nach Masse.
- Geprüft: \`test-npn.ts\`; KiCad 10 an 24 Platinen (3 Modelle, 8 Ausrichtungen): Netzlisten von Schaltplan und Platine identisch, DRC ohne weitere Hinweise außer der Footprint-Bibliothek; Test im Browser.
- Grenzen: kein PNP oder MOSFET; keine inneren Kapazitäten oder Schaltzeiten; keine reale Schaltung erprobt; der EasyEDA-Import ignoriert Transistoren; die EMV-Prüfung kontrolliert die Freilaufdiode nicht.

## Motor und Relais
Bauteile **Gleichstrommotor** (Wicklungswiderstand, standardmäßig 100 Ω) und **Relais** (SRD mit einem Wechsler, Spule 5, 9 oder 12 V: 70, 225, 400 Ω).
- Simuliertes Relais: zieht bei 75 % der Nennspannung an, fällt unter 10 % ab; Warnung, wenn die Spule unter- oder überversorgt ist.
- Platine: Relais-Footprint nach den Maßen der KiCad-Bibliothek (Pads 2,5 mm, Bohrung 1,3 mm); der Motor bleibt außerhalb der Platine, zwei Klemmen im Raster 5,08 mm, mit 1 mm gebohrt.
- Steckbrett: Die Relaisanschlüsse liegen nicht im 2,54-mm-Raster, es wird mit 5 Drähten angeschlossen gezeichnet.
- **EMV prüfen**: Freilaufdiode fehlt, verkehrt herum oder mehr als 10 mm von Spule oder Motor entfernt; 100-nF-Kondensator an den Motoranschlüssen fehlt.
- **Sicherheit**: Relaiskontakte im Kleinspannungsbereich (höchstens 24 V). Die Isolationsabstände der Platine (0,2 mm) erlauben keine Netzspannung.
- Geprüft: \`test-loads.ts\`; KiCad 10 an 10 Platinen (mit und ohne Flächen, Füllen der Zonen): identische Netzlisten, keine Fehler; Test im Browser.
- Grenzen: keine Induktivität (die Überspannung beim Abschalten wird nicht simuliert), auch kein Anlauf- oder Blockierstrom des Motors; ein selbsthaltendes Relais wird nicht fortlaufend simuliert; Kontakte nicht nach SPICE exportiert; die Polarität der Diode wird nicht beurteilt, wenn die +-Seite nicht abgeleitet werden kann; keine reale Schaltung erprobt.

## Beispiel „Relais“
Schaltfläche **Relais-Beispiel** (\`core/sampleRelay.ts\`, Test \`scripts/test-sample-relay.ts\`): Taster, BC547, 9-V-Relais, Freilaufdiode und LED am Schließer NO; Platine 53 × 48 mm, Fläche B.Cu. Anleitung: [[Guide-Montage-Relais]].
`;export{e as default};