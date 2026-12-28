var e=`---
tags: [guide, formation, transistor, relais, cem, de]
---
# Ein Relais mit Taster und Transistor ansteuern

Übersetzung von [[Guide-Montage-Relais]].

Lernmaterial: Versorgung ausschließlich aus einer **9-V-Batterie**. **Niemals Netzspannung an die Relaiskontakte legen**: höchstens 24 V.

In der Anwendung: **Relais-Beispiel**, dann **▶ Simulieren** und den Taster gedrückt halten.

## 1. Warum ein Transistor

Die Relaisspule braucht etwa 40 mA. Ein Taster könnte sie allein schalten, ein Sensor- oder Mikrocontroller-Ausgang aber nicht. Der Transistor lässt einen kleinen Strom (hier 3,8 mA) einen großen steuern: Die Schaltung vermittelt dieses Prinzip, mit einem Taster anstelle des Ausgangs.

## 2. Bauteile

| Bez. | Bauteil | Zwischen | Aufdruck oder Kennzeichnung |
|---|---|---|---|
| V1 | 9-V-Batterie | + und Masse | |
| SW1 | Taster 6 × 6 mm | + und R1 | |
| R1 | 2,2 kΩ | Taster und Basis von Q1 | rot, rot, rot |
| R2 | 100 kΩ | Basis und Masse | braun, schwarz, gelb |
| Q1 | BC547 | Kollektor an die Spule, Emitter an Masse | flache Seite zu sich: C, B, E |
| K1 | SRD-Relais, **9-V-Spule** (SRD-09VDC) | + und Kollektor | „09VDC“ auf dem Gehäuse |
| D1 | Diode 1N4007 | an den Spulenanschlüssen, **Ring auf der +-Seite** | Ring = Kathode |
| C1 | 100 nF Keramik | + und Masse | „104“ |
| R3 | 1 kΩ | Schließer (NO) und LED | braun, schwarz, rot |
| LED1 | grün | Kathode an Masse | langes Bein = Anode |

Der Kontakt **COM** liegt an +. In Ruhe berührt COM **NC** (hier offen gelassen). Bei angezogenem Relais berührt COM **NO**: Die LED leuchtet.

**Die Relaisanschlüsse mit dem Ohmmeter bestimmen,** Batterie abgeklemmt: Die beiden Anschlüsse mit etwa 225 Ω sind die Spule (ohne Polarität); von den drei übrigen haben die zwei, die in Ruhe Durchgang haben, COM und NC. Zur Unterscheidung die Spule speisen: COM ist dann der Anschluss, der auf NO umschaltet.

## 3. Die Berechnungen

- Spule: 9 V / 225 Ω = **40 mA**, weit unter den 100 mA des BC547.
- Basisstrom: (9 − 0,75) / 2200 = **3,8 mA**. Das ist etwa 1/10 des Spulenstroms: Der Transistor ist klar gesättigt, unabhängig von seiner genauen Verstärkung.
- LED: (9 − 2) / 1000 = **7 mA**.
- Die Batterie liefert bei angezogenem Relais etwa 50 mA: Sie ist nach wenigen Stunden Dauerdruck leer.

## 4. Auf dem Steckbrett

1. Batterie abgeklemmt.
2. Die Relaisanschlüsse passen nicht ins Steckbrett: fünf Drähte anlöten oder eine Fassung mit Drähten nehmen. Die Anwendung zeichnet es mit Drähten angeschlossen.
3. Zuerst der Transistor, flache Seite beachten, dann R1, R2 und der Taster.
4. D1 **so nah wie möglich an den Spulendrähten**, Ring zum +. Falsch herum schließt sie die Batterie beim Drücken sofort kurz.
5. R3, die LED, C1. Mit **Prüfen / Schaltplan** kontrollieren, dann mit dem Auge: D1, LED, Transistor.
6. Batterie anschließen. Wird die Diode oder die Batterie heiß, sofort abklemmen.

## 5. Die Platine fertigen

Die Beispielplatine misst 53 × 48 mm, mit einer Massefläche auf der Unterseite.

1. **Prüfen (DRC)** und **EMV prüfen**.
2. Die echten Bauteile auf einen Ausdruck im Maßstab 1:1 legen: vor allem das Relais, denn es gibt andere Gehäuse.
3. **Gerber exportieren** und die Dateien vom Hersteller prüfen lassen.

**Polaritäten.** Der Bestückungsdruck zeigt ein „+“ bei V1 und LED1, einen Doppelring auf der Kathodenseite von D1 und die flache Seite von Q1. Platine von oben gesehen, wie auf dem Bildschirm:
- V1: + am oberen Pad;
- D1: Ring nach unten;
- LED1: Anode links;
- Q1 (BC547): flache Seite nach unten, also C, B, E von links nach rechts.

### Löten
- Reihenfolge: Widerstände, Diode, Taster, Transistor, Kondensator, LED, Relais, Klemmleiste.
- Transistor, Diode und LED: 2 bis 3 s pro Anschluss, nicht länger.
- Relais: Die Anschlüsse sind dick, etwas länger erhitzen, bis das Lot das ganze Pad benetzt.
- Vor der Batterie: Sichtkontrolle, dann Ohmmeter zwischen + und Masse (kein Kurzschluss).

## 6. EMV: warum diese Entscheidungen

| Entscheidung | Grund |
|---|---|
| D1 an der Spule | Beim Abschalten erzeugt die Spule eine Überspannung von mehreren zehn Volt oder mehr, die den Transistor zerstört. Die Diode schließt sie vor Ort kurz |
| Kurze Schleife D1–Spule | Diese Schleife strahlt bei jedem Abschalten ab: kleine Fläche, wenig Störungen |
| R2 Basis–Masse | Bei losgelassenem Taster hängt die Basis nicht in der Luft: kein Anziehen durch Störungen |
| C1 an der Versorgung | Liefert Stromspitzen nahe an der Schaltung |
| Durchgehende Massefläche | Kurze Rückwege |
| Kontaktleiterbahnen getrennt | Was am Kontakt geschaltet wird, darf nicht an der Basisleiterbahn entlanglaufen |

Liegt der Taster am Ende eines Kabels, 10 bis 100 nF zwischen Basis und Masse nahe am Transistor ergänzen. Keine dieser Maßnahmen beweist Konformität: siehe [[Guide-CEM-PCB]].

## 7. Häufige Fehler

| Symptom | Zu prüfen |
|---|---|
| Kein „Klick“ | Spule mit anderer Spannung; Transistor verkehrt herum oder andere Anschlussbelegung; schwache Batterie |
| Klick, aber LED aus | LED verkehrt herum; R3 an NC statt NO |
| LED leuchtet ohne Drücken | R3 an NC; Transistor kurzgeschlossen; Taster um eine Vierteldrehung versetzt eingebaut |
| Diode oder Batterie wird heiß | D1 verkehrt herum. Abklemmen |
| Der Transistor stirbt nach wenigen Betätigungen | D1 fehlt oder ist unterbrochen |
| Das Relais brummt | Spulenspannung zu niedrig |

## 8. Danach einen Motor ansteuern

Einen Motor nicht aus der kleinen 9-V-Batterie der Schaltung speisen. Ihn über die Kontakte COM und NO schalten lassen, mit eigener Versorgung (höchstens 24 V), einer Diode an seinen Anschlüssen (Ring auf der +-Seite) und 100 nF an den Motoranschlüssen.

## 9. Die Simulation ist nicht die echte Schaltung

Die Überspannung beim Abschalten, das Prellen von Taster und Kontakten sowie die Anzugszeit (etwa 10 ms) werden nicht simuliert. Diese Schaltung wurde noch nicht real erprobt. Siehe [[11-Sprint1-Schema-SPICE]].
`;export{e as default};