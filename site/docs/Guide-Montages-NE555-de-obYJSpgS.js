var e=`---
tags: [guide, formation, ne555, cem, de]
---
# Zwei Schaltungen mit dem NE555: Blinker und Zeitschalter

Übersetzung von [[Guide-Montages-NE555]].

Lernmaterial: Versorgung ausschließlich aus einer **9-V-Batterie**. Nichts ans Stromnetz anschließen.

## 1. Der NE555 in Kürze

Ein Baustein mit 8 Pins, versorgt mit 4,5 bis 16 V. Er vergleicht eine Spannung mit zwei Schwellen und lässt seinen Ausgang umkippen.

| Pin | Name | Aufgabe |
|---|---|---|
| 1 | GND | Masse |
| 2 | TRIG | unter 1/3 der Versorgung: Der Ausgang geht auf High |
| 3 | OUT | Ausgang |
| 4 | RST | an Masse: Ausgang auf Low gezwungen. In Ruhe an + legen |
| 5 | CTRL | interne Schwelle; 10 nF nach Masse |
| 6 | THR | über 2/3: Der Ausgang geht wieder auf Low |
| 7 | DIS | entlädt den Kondensator, wenn der Ausgang Low ist |
| 8 | VCC | Versorgung |

**Pin 1 finden:** Kerbe oder Punkt auf dem Gehäuse. Mit der Kerbe links liegt Pin 1 unten links; danach gegen den Uhrzeigersinn zählen.

## 2. Schaltung A: der Blinker (astabil)

In der Anwendung: **NE555-Beispiel**, dann **▶ Simulieren**.

| Bez. | Wert | Zwischen | Aufdruck |
|---|---|---|---|
| R2 | 10 kΩ | + und Pin 7 | braun, schwarz, orange |
| R3 | 47 kΩ | Pins 7 und 6 | gelb, violett, orange |
| C1 | 10 µF Elko | Pin 6 (+-Bein) und Masse | heller Streifen = −-Bein |
| C2 | 100 nF Keramik | Pins 8 und 1 | „104“ |
| C3 | 10 nF Keramik | Pin 5 und Masse | „103“ |
| R1 | 470 Ω | Pin 3 und Anode der LED | gelb, violett, braun |
| LED1 | rot | Kathode an Masse | langes Bein = Anode |

Außerdem verbinden: Pin 2 mit Pin 6, Pin 4 mit +, Pin 1 mit Masse.

**Funktionsweise.** C1 lädt sich über R2 und R3 auf. Bei 2/3 der Versorgung kippt der Ausgang, und Pin 7 entlädt C1 über R3. Bei 1/3 beginnt das Laden von vorn.

- Periode: T = 0,693 × (R2 + 2 × R3) × C1 = **0,72 s**
- LED an: (R2 + R3) / (R2 + 2 × R3) = **55 %** der Zeit

**Zum Ausprobieren:** C1 = 100 µF ergibt etwa 7 s; C1 = 1 µF etwa 14 Blinkzyklen pro Sekunde.

## 3. Schaltung B: der Zeitschalter (monostabil)

Ein kurzer Tastendruck lässt die LED für eine feste Zeit leuchten. Kein fertiges Beispiel: im Schaltplan selbst verdrahten.

| Bez. | Wert | Zwischen |
|---|---|---|
| Rt | 10 kΩ | + und Pin 2 (hält den Pin in Ruhe) |
| SW1 | Taster | Pin 2 und Masse |
| R | 100 kΩ (braun, schwarz, gelb) | + und die verbundenen Pins 6 und 7 |
| C | 10 µF Elko | Pin 6 (+-Bein) und Masse |
| R1 + LED | 470 Ω | Pin 3 nach Masse |

Dazu: Pins 8 und 4 an +, Pin 1 an Masse, 100 nF zwischen 8 und 1, 10 nF an Pin 5.

Dauer: t = 1,1 × R × C = **1,1 s**. Wird der Taster länger gehalten, bleibt die LED bis zum Loslassen an.

## 4. Auf dem Steckbrett

1. Batterie abgeklemmt.
2. NE555 über die Mittelrille setzen, Kerbe links.
3. Zuerst Versorgung und Masse, dann C2 so nah wie möglich an den Pins 8 und 1.
4. Die übrigen Bauteile mit kurzen Drähten.
5. Mit **Prüfen / Schaltplan** kontrollieren, dann mit dem Auge: Polarität von C1 und der LED.
6. Batterie anschließen. Wird die Schaltung oder die Batterie heiß, sofort abklemmen.

## 5. Die Platine fertigen

Die Beispielplatine misst 53 × 41 mm, mit Leiterbahnen auf beiden Seiten und einer Massefläche auf der Unterseite.

1. **Prüfen (DRC)** und **EMV prüfen**.
2. Die \`.kicad_pcb\` ausdrucken oder öffnen und die echten Bauteile darauflegen: nicht die Beine, sondern die Gehäusegröße. Ein 10-µF-Elko hat oft ein Rastermaß von 2 bis 2,5 mm bei Pads im Abstand von 5,08 mm: die Beine spreizen.
3. Bei einem Hersteller bestellen (**Gerber exportieren**). Die Dateien von ihm prüfen lassen. Selbst ätzen ist hier schwierig: zwei Seiten, nicht durchkontaktierte Löcher.

**Polaritäten.** Der Bestückungsdruck zeigt ein „+“ bei V1, C1 und LED1. Auf der Beispielplatine, von oben gesehen: Batterie-+ oben an der Klemmleiste V1; + von C1 links; Anode von LED1 links.

### Löten
- Reihenfolge: Widerstände, DIP-8-Fassung, Keramikkondensatoren, Elko, LED, Klemmleiste.
- Eine **Fassung** einlöten und den NE555 danach einsetzen: keine Überhitzung, leicht austauschbar.
- Lötkolben mit 300–330 °C bei bleihaltigem Lot, 340–370 °C bei bleifreiem. Pad und Bein zusammen 2 bis 3 s erhitzen, dann Lot zugeben.
- Lüften, Hände waschen, beim Abschneiden der Beine eine Brille tragen.
- Vor der Batterie: Sichtkontrolle, dann Ohmmeter zwischen + und Masse (kein Kurzschluss).

## 6. EMV: warum diese Entscheidungen

| Entscheidung | Grund |
|---|---|
| 100 nF an den Pins 8 und 1 | Der bipolare NE555 zieht bei jedem Kippen eine starke Stromspitze; der Kondensator liefert sie vor Ort |
| 10 nF an CTRL | Filtert die interne Schwelle gegen Störungen |
| Durchgehende Massefläche | Kurze Rückschleifen |
| Zeitbauteile nahe am Baustein | Pin 6 und Pin 2 sind empfindlich |
| Kondensator nahe an einem Tastereingang | Ein berührter oder verkabelter Taster fängt Entladungen und Störungen ein |

Beim Zeitschalter mit entferntem Taster 10 bis 100 nF und einen Vorwiderstand nahe an Pin 2 ergänzen und dann prüfen, dass der Tastendruck weiterhin auslöst. Keine dieser Maßnahmen beweist EMV-Konformität: siehe [[Guide-CEM-PCB]].

## 7. Häufige Fehler

| Symptom | Zu prüfen |
|---|---|
| LED immer aus | LED verkehrt herum; Pin 4 offen oder an Masse; schwache Batterie |
| LED immer an (Blinker) | Pin 2 nicht mit 6 verbunden; C1 fehlt; Blinken zu schnell fürs Auge (C1 zu klein) |
| Dauer weicht stark von der Rechnung ab | Widerstandswert falsch gelesen; Toleranz des Elkos (oft ± 20 %) |
| Löst von selbst aus | Rt fehlt; lange Drähte an Pin 2; keine Abblockung |
| Die Schaltung wird heiß | verkehrt herum eingebaut; Ausgang kurzgeschlossen. Abklemmen |

## 8. Die Simulation ist nicht die echte Schaltung

Das NE555-Modell ist vereinfacht: Ausgangsspannung höher als in Wirklichkeit (der LED-Strom wird kleiner sein), kein Tasterprellen, keine Störungen. Siehe [[11-Sprint1-Schema-SPICE]].
`;export{e as default};