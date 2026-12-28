var e=`---
tags: [guide, formation, pcb, cem, de]
---
# Leitfaden zu EMV und zur Fertigung von Leiterplatten

Übersetzung von [[Guide-CEM-PCB]]. (EMV heißt auf Französisch **CEM**.)

**EMV** (elektromagnetische Verträglichkeit): Die Platine darf andere Geräte nicht stören (**Emission**) und nicht von ihnen gestört werden (**Störfestigkeit**).

> Die Anwendung dieser Regeln verringert die Risiken, beweist aber keine Konformität. Ein DRC ohne Fehler ebenso wenig. Nur Prüfungen zeigen es.

Die Zahlenwerte sind Ausgangspunkte. Das Datenblatt des Bauteils und die Regeln des Herstellers haben Vorrang.

## 1. Der Ablauf, Schritt für Schritt

| Schritt | Was man tut | EMV-Frage |
|---|---|---|
| 1. Lastenheft | Spannungen, Ströme, Frequenzen, Umgebung, Normen | Welche Quellen und welche Opfer? |
| 2. Schaltplan | Bauteile, Abblockung, Schutz | Ist jeder Ein-/Ausgang geschützt und gefiltert? |
| 3. Lagenaufbau | Anzahl der Lagen, Flächen | Hat jedes Signal eine benachbarte Bezugsfläche? |
| 4. Platzierung | Position der Bauteile | Sind die kritischen Schleifen kurz? |
| 5. Routing | Leiterbahnen, Flächen, Vias | Hat der Rückstrom einen durchgehenden Weg? |
| 6. Prüfung | ERC, DRC, Durchsicht | Ist die Liste in Abschnitt 6 abgehakt? |
| 7. Dateien | Gerber, Bohrdaten, Stückliste | In einem Gerber-Viewer geprüft? |
| 8. Fertigung und Bestückung | Ätzen, Löten | Sicht- und Durchgangsprüfung erledigt? |
| 9. Tests | Einschalten mit Strombegrenzung, Messungen, EMV | Gemessen, nicht angenommen |

## 2. Die EMV-Regeln

### Der Grundgedanke: Jeder Strom bildet eine Schleife
Der Strom geht über die Leiterbahn hinaus und **kommt zurück**. Bei hohen Frequenzen fließt er direkt unter der Leiterbahn in der Massefläche zurück. Je größer die Schleife, desto stärker strahlt und empfängt sie.

### Masseflächen
- Eine **durchgehende** Fläche, ohne Schlitz oder Aussparung unter Signalen.
- Bei 2 Lagen: eine Seite überwiegend der Masse vorbehalten.
- Ab schnellen Signalen (USB, Takte von mehreren zehn MHz, Funk): 4 Lagen bevorzugen, zum Beispiel Signal / Masse / Versorgung / Signal.
- Analoge und digitale Masse nicht reflexartig trennen: lieber die **Platzierungszonen** auf einer gemeinsamen Fläche trennen.

### Masse-Vias
- Ein Via neben jedem Masse-Pad, mit kurzer Verbindung.
- Wechselt ein Signal die Lage, ein Masse-Via nahe an seinem Via.
- **Vernähen** zwischen Flächen: Abstand unter λ/20. Auf FR4 etwa 7 cm bei 100 MHz und 7 mm bei 1 GHz.
- Ein Via, das mit keiner Fläche und keiner Leiterbahn verbunden ist, nützt nichts.

### Abblockung
- 100 nF Keramik je Versorgungspin, so nah wie möglich, mit kurzen Verbindungen zur Fläche.
- Ein Puffer (zum Beispiel 10 µF) je Zone oder am Platineneingang.
- Der Strom muss durch den Kondensator fließen, bevor er den Pin erreicht.

### Schnelle Signale und Takte
- Kurze Leiterbahnen, fern von Rändern und Steckverbindern.
- Abstand zwischen empfindlichen Leiterbahnen von mindestens dem Dreifachen der Leiterbahnbreite („3W“-Regel).
- Vorwiderstand (22 bis 47 Ω) nahe am Ausgang, um die Flanken zu glätten.
- Differenzielle Paare: nebeneinander, gleich lang, mit der vom Bus verlangten Impedanz.
- Quarz direkt am Mikrocontroller, nichts darunter verlegen.

### Schaltnetzteile
- Die Schaltschleife (Schalter, Diode, Eingangskondensator) muss so klein wie möglich sein.
- Kompakter Schaltknoten; Rückkopplungsleiterbahn fern von der Spule.
- Dem im Datenblatt vorgeschlagenen Routing folgen.

### Steckverbinder, Kabel und Schutz
Kabel sind oft die wichtigsten Antennen.
- ESD-Schutz (TVS-Diode) **am Steckverbinder**, vor jedem anderen Bauteil, mit sehr kurzer Masseverbindung.
- Filterung am Eingang: RC, Ferrit, Gleichtaktdrossel je nach Signal.
- Steckverbinder auf einer Seite der Platine bündeln.
- In Flachbandkabeln Massepins vorsehen, zwischen die Signale eingestreut.
- Induktive Lasten (Relais, Motor): Freilaufdiode so nah wie möglich.

### Abschirmung
Letzte Möglichkeit, nach Platzierung und Flächen. Eine schlecht mit Masse verbundene Abschirmung kann die Lage verschlimmern.

## 3. Zu vermeidende Fehler

| Fehler | Folge | Abhilfe |
|---|---|---|
| Leiterbahn quert einen Schlitz der Fläche | Große Schleife, Abstrahlung | Den Schlitz umgehen oder füllen |
| Abblockkondensator weit entfernt | Unwirksame Abblockung | Direkt an den Pin setzen |
| Schwimmendes Kupfer | Fängt ein und strahlt wieder ab | Mit Masse verbinden oder entfernen |
| TVS weit vom Steckverbinder | Die Entladung erreicht die Schaltung | TVS am Steckverbinder |
| Takt am Platinenrand | Abstrahlung | Leiterbahn nach innen, Fläche darunter |
| Masse „in Kettenschaltung“ über eine dünne Leiterbahn | Gemeinsames Rauschen zwischen Schaltungen | Massefläche |
| Offener Mikrocontroller-Eingang | Zufälliges Auslösen | Pull-Widerstand |
| Zu dünne Leistungsleiterbahn | Erwärmung, Spannungsabfall | 1 A: etwa 0,3 mm (35 µm Außenkupfer, +10 °C, IPC-2221) |
| Keine Testpunkte | Schwierige Fehlersuche | Welche an Versorgungen und wichtigen Signalen vorsehen |
| Footprint nicht geprüft | Bauteil nicht lötbar | Mit dem Datenblatt vergleichen, im Maßstab 1:1 ausdrucken |

## 4. Fertigungstechniken

| Methode | Wofür | Stärken | Grenzen |
|---|---|---|---|
| Steckbrett | Eine Idee prüfen | Ohne Löten | Schlecht bei hohen Frequenzen |
| Lochrasterplatine | Einzelner Prototyp, niedrige Frequenz | Sofort | Keine Massefläche |
| Tonertransfer | 1 bis 2 Seiten in der Werkstatt | Preiswert | Feine Bahnen schwierig |
| UV-Belichtung (Fotolack) | 1 bis 2 feinere Seiten | Reproduzierbar | Geräte und Chemikalien |
| CNC-Fräsen | Prototyp ohne Chemie | Schnell | Breitere Isolationsabstände, Staub |
| Industrieller Hersteller | Serien, 4 Lagen und mehr | Durchkontaktierte Vias, Lötstopplack, Bestückungsdruck | Lieferzeit und Versandkosten |

### Selbst ätzen
1. Die Vorlage ausdrucken und dabei Maßstab und Richtung prüfen (je nach Methode gespiegelt).
2. Das Kupfer reinigen und entfetten.
3. Übertragen oder belichten, dann entwickeln.
4. Ätzen (Natriumpersulfat oder Eisen(III)-chlorid).
5. Spülen, die Maske entfernen, bohren.
6. Durchgang und das Fehlen von Kurzschlüssen prüfen.

**Sicherheit:** Handschuhe, Brille, gut belüfteter Raum. Die Bäder niemals in den Ausguss schütten: zur Schadstoffsammelstelle bringen.

**Vias zu Hause:** Die Löcher sind nicht durchkontaktiert. Einen Draht durchstecken und beidseitig verlöten.

### Löten und Bestücken
- Reihenfolge: von den niedrigsten zu den höchsten Bauteilen.
- Lötkolben mit etwa 300–330 °C bei bleihaltigem Lot, 340–370 °C bei bleifreiem. Die Dämpfe absaugen.
- Eine gute Lötstelle benetzt Pad und Bein, ohne Kugel.
- Empfindliche Bauteile: Antistatik-Armband.
- Ein Pad, das ohne **Wärmefalle** in eine Fläche eingebettet ist, lässt sich schwer löten.

**Netzspannung (230 V):** Ohne Ausbildung keine Platine bauen, die am Netz hängt; Luft- und Kriechstrecken sind gesetzlich geregelt.

## 5. Normen und Prüfungen

In der Europäischen Union fällt die EMV unter die Richtlinie 2014/30/EU. Anderswo die Vorschriften des Landes prüfen. Die anzuwendende Norm hängt vom Produkt ab.

| Referenz | Thema |
|---|---|
| EN 55032 / CISPR 32 | Emissionen (Multimedia-Geräte) |
| EN 55035 | Störfestigkeit (Multimedia-Geräte) |
| IEC 61000-4-2 | Elektrostatische Entladungen |
| IEC 61000-4-3 | Störfestigkeit gegen gestrahlte Felder |
| IEC 61000-4-4 | Schnelle transiente Störgrößen (Burst) |
| IEC 61000-4-5 | Stoßspannungen (Surge) |
| IEC 61000-4-6 | Leitungsgeführte Störgrößen |

In der Werkstatt helfen Nahfeldsonden und ein Spektrumanalysator, die Quellen aufzuspüren. Das ist eine Vordiagnose, keine Zertifizierung.

## 6. Checkliste vor der Fertigung
- [ ] Durchgehende Bezugsfläche unter den Signalen
- [ ] 100 nF so nah wie möglich an jedem Versorgungspin
- [ ] Schutz und Filterung an jedem externen Steckverbinder
- [ ] Schaltschleifen verkleinert
- [ ] Takte und schnelle Signale kurz, fern von Rändern
- [ ] Masse-Vias nahe an Pads und Lagenwechseln
- [ ] Kein schwimmendes Kupfer
- [ ] Leiterbahnbreiten passend zum Strom
- [ ] Gefüllte Flächen, ERC und DRC ohne Fehler
- [ ] Gerber- und Bohrdaten geprüft

## 7. Mit dem Platineneditor der Anwendung
Laut [[16-Sprint6-Editeur-PCB]] lässt sich damit noch nicht alles aus diesem Leitfaden umsetzen:
- Masse-Vias, die mit der Fläche verbunden sind (Schaltfläche „Masse-Via“), eine Fläche auf einer oder zwei Seiten und automatisches Vernähen im Raster von 5 mm (Schaltfläche „Auto-Vernähen“, Fläche auf beiden Seiten). Das Vernähen ersetzt nicht das Via, das nahe an jedem Masse-Pad und jedem Lagenwechsel zu setzen ist;
- automatische Wärmefallen an Masse-Pads (4 Speichen von 0,5 mm, Spalt 0,25 mm; Vias bleiben voll), nicht einstellbar: Für hohen Strom oder eine Hochfrequenzverbindung wird eine volle Verbindung in KiCad eingestellt;
- nur bedrahtete Bauteile: 2 Pins, 4-poliger Steckverbinder und DIP-8. Die Schaltfläche „EMV prüfen“ meldet eine fehlende oder mehr als 10 mm entfernte Abblockung oder einen solchen Schutz, eine fehlende Massefläche und ein Signal-Via ohne benachbartes Masse-Via. Weder die Länge der Leiterbahnen noch Schlitze in der Fläche werden geprüft.

Bei einer Platine mit EMV-Anforderungen als \`.kicad_pcb\` exportieren und in KiCad fertigstellen.

Siehe auch [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};