var e=`---
tags: [sprint, pcb, fabrication, de]
---
# Sprint 6: Leiterplatteneditor

Übersetzung von [[16-Sprint6-Editeur-PCB]].

Code: \`app/src/core/pcb.ts\` (Footprints, Netze, Luftlinien, Platzierung, A*-Routing, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, Test \`scripts/test-pcb.ts\`.

## Was die Ansicht „Leiterplatte“ leistet
- Footprints für bedrahtete Bauteile (Widerstand, Kondensator, LED, Diode, Batterie/Klemmleiste). Pad 1,5 mm, Bohrung 0,8 mm, Leiterbahn 0,4 mm, Abstand 0,2 mm.
- Die Netze kommen aus dem Schaltplan: Die **Luftlinien** (gelbe Striche) zeigen, was noch zu verbinden ist.
- **Auto-Platzieren**, **Auto-Routen** (A* auf einem 0,635-mm-Raster, erst Oberseite, dann Unterseite), **Zeichnen** von Hand (Pad / Punkte antippen, Lage F oder B), verschieben / drehen, Abmessungen der Platine.
- **DRC**: Abstand, Kurzschlüsse, Bauteile außerhalb der Platine, nicht geroutete Verbindungen.
- **Gerber-Export (.zip)**: Kupfer oben/unten, Lötstopplack, Umriss, Bestückungsdruck (Körperumrisse, ohne Text) + Excellon-Bohrdatei. **Export \`.kicad_pcb\`** zum Öffnen in KiCad.

## Geprüft
- Interner Test: Platzierung + Routing → 0 verbleibende Verbindungen, sauberer DRC; ein absichtlicher Kurzschluss wird erkannt.
- **KiCad 10 (\`kicad-cli\`)**: DRC der exportierten Platine = 0 Abstandsfehler, 0 nicht verbundene Pads (einzige Warnungen: Footprint-Bibliothek „EM“ fehlt, da eingebettet).
- **Gerber**: Blendenvorlagen, X-Koordinaten und Bohrungen sind identisch mit denen, die KiCad für dieselbe Platine erzeugt (nur der Y-Ursprung weicht ab).

## Ehrliche Grenzen
- Keine Masseflächen, kein Text im Bestückungsdruck, nur runde Pads, Bauteile mit 2 Anschlüssen.
- Der Router macht nur rechte Winkel und kann bei dichten Platinen scheitern.
- **Die Gerber vor jeder Bestellung vom Hersteller prüfen lassen** (Prüfung durch einen unabhängigen Leser: siehe unten).

## Vias (Ergänzung)
- Via 0,8 mm / Bohrung 0,4 mm. Der Auto-Router nutzt 2 Lagen und setzt einen Via, wenn nötig (hohe Kosten: Er bleibt lieber auf einer Lage). Beim manuellen Zeichnen setzt die Schaltfläche **Via + Lage wechseln** einen Via am letzten Punkt und wechselt die Lage.
- DRC: Via zu nah an einem Pad, einer Leiterbahn oder einem anderen Via, Via außerhalb der Platine, Via verbindet zwei Netze.
- Exporte: Vias auf beiden Kupferlagen, zweiter Excellon-Bohrer (0,406 mm), \`(via …)\` in der \`.kicad_pcb\`. Lötstopplack: Vias nicht geöffnet (abgedeckt).
- Geprüft: Testfall mit zwei Hindernissen (senkrechte Wand oben, waagerechte Wand unten), der einen Via erzwingt; interner DRC sauber und KiCad 10 ohne Abstandsfehler oder nicht verbundenes Pad auf der gerouteten Verbindung (die einzigen Beanstandungen betreffen die beiden künstlichen „Wände“ des Tests).
- Offen: Blind-/Buried-Vias, Masseflächen, 45°-Winkel.

## Umgedrehte Bauteile (Seite B)
Schaltfläche „⇋ Umdrehen“: \`views.pcb.flip\`. \`pads()\` wendet die Spiegelung in X vor der Drehung an; der Körper wird blau gepunktet gezeichnet.
- Gerber: Körperumriss auf \`B_Silkscreen.gbo\` (Datei nur hinzugefügt, wenn ein umgedrehtes Bauteil existiert).
- \`.kicad_pcb\`: Footprint auf \`B.Cu\`, Pad-X negativ, Winkel \`(360-r)%360\`, Reference/Value auf \`B.SilkS\`/\`B.Fab\`. Konvention durch KiCad-10-DRC über 4 Drehungen geprüft (0 nicht verbundene Pads).
- Tests: \`test-pcb-rotated.ts\` (48 gedrehte oder umgedrehte Platinen, 0 DRC-Fehler); Gerber gegenüber KiCad identisch (Flashes, Segmente, Bohrungen); veröffentlichte Seite = lokale Hashes.
- Grenzen: bedrahtete Bauteile, das Umdrehen ändert also nur das Spiegelbild und den Bestückungsdruck; kein SMD.

## Texte im Bestückungsdruck
Jedes Bauteil trägt seinen Namen (R1, LED2 …) über seinem Körper, in den Gerbern \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Eingebaute Strichschrift (A–Z, 0–9, \`. - + /\`), 50 mil hoch, Strich 7 mil, Text immer waagerecht; auf Seite B ist der Text gespiegelt (lesbar bei umgedrehter Platine). Test: Der B-Text ist das exakte Spiegelbild des F-Textes.
Grenzen: kein freier Text und kein Logo; keine Überlappungserkennung mit benachbarten Pads; Akzente nicht unterstützt (ignoriert); KiCad exportiert diese Lage hier nicht, daher nur visueller Vergleich.

## Massefläche
Menü „Massefläche“ (—, F.Cu, B.Cu): aktiv, wenn der Schaltplan ein Massesymbol enthält. Die Fläche verbindet alle Pins des Massenetzes: Keine Masseverbindung muss mehr geroutet werden (verkleinerte Luftlinien). Vollverbindung (keine Thermals), Randabstand 0,5 mm, Freistellung 0,2 mm um das Kupfer anderer Netze.
- Gerber: \`G36\`-Region des Rechtecks, Freistellungen in heller Polarität (\`%LPC%\`), dann Kupfer darüber neu gezeichnet.
- \`.kicad_pcb\`: von KiCad gefüllte Zone (\`connect_pads yes\`, Freistellung 0,2032 mm).
- DRC: „Masse: X von der Fläche isoliert“, wenn ein Massepin von fremdem Kupfer umgeben ist (Füllung auf einem 10-mil-Raster); der Router zieht dann eine Verbindung zur Fläche. Der Router meidet die Seite der Fläche (Kosten +0,3).
- Geprüft: KiCad-10-DRC mit Zonenfüllung = 0 nicht verbundene Pads; gerastertes Kupfer (Schritt 0,05 mm) identisch mit dem der KiCad-Gerber auf 0,01–0,02 % genau bei 3 Platinen.
- Grenzen: nur eine Zone, nur eine Seite, keine Thermals (Handlöten schwieriger), keine Entfernung nutzloser Kupferinseln, die KiCad entfernt (keine beobachtet), Vermaschung der Fläche bei freien Masse-Vias nicht geprüft.

## Bestückungsdruck: Platzierung der Namen, B-Seiten-Texte in KiCad
- \`labelPlacements()\` (gerber.ts): Der Name steht über dem Körper, sonst darunter, rechts, links; behalten wird die erste Position, die weder ein Pad (Abstand 0,15 mm) noch einen anderen Text derselben Seite berührt und innerhalb der Platine bleibt. Bei 32 Zufallsplatinen: 106 Überlappungen bei fester Platzierung, 0 bei dieser Platzierung.
- \`.kicad_pcb\`: Die Reference/Value-Texte von Bauteilen auf Seite B tragen \`(justify mirror)\`; der KiCad-DRC meldet „Text auf Seite B nicht gespiegelt“ nicht mehr („lib_footprint_issues“ bleibt: Die EM-Footprints liegen nicht in einer KiCad-Bibliothek).

## Freie Vias in der Massefläche
Ein Via, der weder einen Pin noch eine Leiterbahn berührt, ist isoliertes Kupfer, auch wenn er in der Fläche liegt: Die Fläche hält 0,2 mm Abstand (Freistellung auf der Seite der Fläche, wie KiCad), er ist also **kein** Masse-Stitching-Via. Ein Via auf einem Massepin oder einer Masse-Leiterbahn gehört zur Fläche.
Geprüft (Platine mit 20 Bauteilen, davon 12 umgedreht, 8 freie Vias): EM-DRC ohne Fehler, KiCad-10-DRC mit Zonenfüllung = 0 nicht verbundene Pads, Kupfer der Flächen identisch mit KiCad auf 0,01 % genau, 49 Bohrungen auf beiden Seiten, veröffentlichte Seite = lokale Gerber (8/8 Footprints). Automatischer Test: \`scripts/test-pcb-plane.ts\`.
Grenze: kein automatischer Stitching-Via.

## Masse-Via
Schaltfläche **⏚ Masse-Via** (aktiv, wenn eine Fläche gewählt ist): Jede Berührung setzt einen \`gnd\`-Via, mit der Fläche verbunden (keine Freistellung um ihn, Massenetz in der \`.kicad_pcb\`). Platzieren auf einem Pad oder einem anderen Via wird abgelehnt. DRC: „Masse: Via N von der Massefläche isoliert“, wenn er außerhalb der Fläche eingeschlossen ist.
Geprüft: \`test-pcb-plane.ts\`; 3 Platinen (82 bis 130 Masse-Vias) im KiCad-10-DRC = 0 nicht verbundene Elemente, keine Fehler; Test im Browser.
Auf nur einer Seite vernähen diese Vias nichts (KiCad warnt \`via_dangling\`): die Fläche auf beiden Seiten wählen.

## Massefläche auf beiden Seiten
Menü „Massefläche“: **F.Cu + B.Cu**. Die Masse-Vias vernähen dann beide Flächen; der Router hält Signale bevorzugt auf F.Cu. Der Gerber entfernt freie Kupferinseln (auch bei einer einfachen Fläche).
Geprüft: 30 Platinen fehlerfrei geroutet; 4 Platinen im KiCad-10-DRC = 0 Fehler, 0 nicht verbundene Elemente; Kupfer der Gerber auf beiden Seiten innerhalb von 0,5 % von dem von KiCad; Test im Browser.
Grenzen: keine automatische Vernähung; keine Thermals (ein Massepad berührt die Fläche jetzt auf beiden Seiten, Löten schwieriger); Füllung auf einem 10-mil-Raster.

## Automatische Vernähung
Schaltfläche **⁙ Auto-Vernähen** (Fläche **F.Cu + B.Cu** erforderlich): \`stitchVias()\` setzt alle 5 mm einen Masse-Via (unter λ/20 bis 1 GHz auf FR4), mit Abstand zu jedem Pad, jeder Leiterbahn und jedem Via, und entfernt dann diejenigen, die die Fläche nicht erreichen würden. Erneutes Ausführen ersetzt die Vernähung; der Auto-Router entfernt sie und setzt sie neu; das Verlassen der doppelseitigen Fläche löscht sie.
Geprüft: \`test-pcb-plane.ts\`; 3 Platinen (98 bis 160 Vias) im KiCad-10-DRC = 0 Fehler, 0 nicht verbundene Elemente, kein \`via_dangling\`; Test im Browser.
Grenzen: fester Abstand, keine Verdichtung um Schaltungen oder entlang des Randes über das Raster hinaus; eine manuelle Leiterbahn auf einem Vernähungs-Via wird vom DRC gemeldet (Vernähung neu starten).

## Thermals
Jedes mit einer Fläche verbundene Massepad ist über **4 Speichen** von 0,5 mm angebunden, getrennt durch einen Schlitz von 0,25 mm (Bildschirm, Gerber, \`.kicad_pcb\`); Masse-Vias bleiben voll. Der Router meidet die Nähe dieser Pads, und der DRC meldet eine Anbindung mit weniger als 2 Speichen auf einer Seite (Regel \`starved_thermal\` von KiCad). Dieser Abschnitt ersetzt die obigen Grenzen „keine Thermals“.
Geprüft: 36 Platinen (Fläche F, B, F+B) im KiCad-10-DRC = 0 Fehler außerhalb der Footprint-Bibliothek; Kupfer der Gerber innerhalb von 0,5 % von dem von KiCad (14 Lagen verglichen); \`test-pcb-plane.ts\`.
Grenzen: feste Maße, keine Wahl der Vollverbindung; die Speichen werden auf einem 10-mil-Raster gezählt.

## 4-poliger Steckverbinder und DIP-8
Schaltplan, Leiterplatte, Gerber, Bohrung und KiCad-Exporte. Stiftleiste im Raster 2,54 mm, mit **1 mm** gebohrt (die übrigen Pads bleiben bei 0,8 mm); DIP-8 mit Reihen von 7,62 mm; Markierung von Pin 1 im Bestückungsdruck. Dieser Abschnitt ersetzt die Grenze „Bauteile mit 2 Anschlüssen“.
Export \`.kicad_sch\`: Sobald eine Schaltung oder ein Steckverbinder vorhanden ist (oder ein Bauteil nach der Verdrahtung verschoben wurde), werden die Verbindungen als **Labels** und nicht als Leitungen geschrieben, um Kurzschlüsse und verlorene Verbindungen zu vermeiden.
Geprüft: \`test-multi.ts\`; von KiCad 10 neu eingelesene Netzliste identisch mit dem Schaltplan; 32 Platinen im KiCad-10-DRC (einzige Meldung: die unten genannte nicht geroutete Verbindung); Kupfer der Gerber innerhalb von 0,3 % von dem von KiCad; Test im Browser.
Grenzen: Die integrierte Schaltung wird nicht simuliert (Steckbrett: siehe [[15-Sprint5-Plaque-et-Accueil-3D]]); generische Belegung 1 bis 8 (keine Pinnamen und keine anderen Größen); auf dem Bildschirm kann eine Schaltplanleitung über einem Gehäuse verlaufen; der Router macht eine gesetzte Leiterbahn nicht rückgängig (1 nicht geroutete Verbindung bei 32 Testplatinen, vom DRC gemeldet).

## EMV-Prüfungen
Schaltfläche **EMV prüfen** (\`core/cem.ts\`, Test \`scripts/test-cem.ts\`), getrennt vom DRC. Warnungen:
- keine Masse oder keine Massefläche;
- DIP-8: Entkopplung (10 nF bis 1 µF gegen Masse) fehlt oder ist mehr als 10 mm entfernt; Versorgungspins bei benannten Modellen bekannt; beim generischen Modell nur erkannt, wenn eine Batterie daran liegt, sonst genügt eine Entkopplung nahe irgendeinem Pin;
- Steckverbinder: kein Massepin, Signal ohne Kondensator oder Diode nach Masse innerhalb von 10 mm;
- Flächen auf beiden Seiten: kein Masse-Via, oder ein Signal-Via ohne Masse-Via innerhalb von 3,8 mm.

Grenzen: Abstände in gerader Linie gemessen (nicht entlang der Leiterbahnen); eine gewöhnliche Diode zählt als Schutz (eine TVS wird nicht unterschieden); weder Leiterbahnlänge noch Schleifen noch Schlitze der Fläche. Beweist keine Konformität.

## DIP-8-Schaltungsmodelle
Menü „Wert“ des DIP-8: generisch, **NE555, LM358, LM741, ATtiny85** (\`ICS\` in \`core/library.ts\`). Die Pins sind im Schaltplan benannt. Die EMV-Prüfung kontrolliert Versorgung, Masse (555, ATtiny85) und Entkopplung; bei einem Operationsverstärker mit doppelter Versorgung auch den Pin V−. Dieser Abschnitt ersetzt die Grenze „ohne Pinnamen“.
Grenzen: Die Schaltung wird weiterhin nicht simuliert; keine Namen auf der Platine oder im exportierten KiCad-Symbol (nur der Wert); keine anderen Gehäusegrößen.

## Taster
Taster 6 × 6 mm (Pins bei 6,5 × 4,5 mm, Bohrung 1,1 mm), im Gehäuse paarweise verbunden. Während der Simulation den Finger oder die Maus darauf halten (Schaltplan und Steckbrett). Auf dem Steckbrett sitzt er rittlings auf der Rille; auf der Platine werden die beiden Pads jeder Klemme geroutet. Test \`scripts/test-button.ts\`; 8 Ausrichtungen im KiCad-10-DRC = 0 nicht verbundene Pads (einziger Hinweis: Footprint-Bibliothek).
Grenzen: keine Bedienung per Tastatur; kein Schalter mit fester Stellung; kein Prellen simuliert; „Aufzeichnen“ betrachtet ihn als offen; den Footprint vor der Fertigung am echten Taster prüfen.
EMV: Ein Taster, der über ein Kabel angeschlossen oder von Hand erreichbar ist, erhält Entladungen und Störungen: Einen Pull-Widerstand und einen Kondensator (10 bis 100 nF) nahe dem Eingang vorsehen.

## Prüfung der Gerber durch einen unabhängigen Leser (gerbonara 1.6.3)
Platinen: NE555-Beispiel, Relais-Beispiel und Relais mit Flächen auf beiden Seiten, 89 Vernähungs-Vias und einem umgedrehten Bauteil.
- Lagen und Bohrungen anhand der Dateinamen erkannt.
- Elektrischer Test allein aus Gerber und Excellon: 0 Unterbrechungen, 0 Kurzschlüsse, kein Abstand zwischen Netzen unter 0,15 mm. Der Test erkennt einen absichtlich eingebauten Fehler tatsächlich.
- Vergleich mit den KiCad-10-Dateien: Alle Bohrungen stimmen überein (24, 26, 115); Kupfer identisch bis auf winzige Spitzen der Flächen (unter 0,15 mm breit).
- Lötstopplack: Öffnung größer als die von KiCad (0,1 mm Zugabe je Seite gegen 0), eine normale Wahl.
- Korrigiert: Der Bestückungsdruck-Umriss des Relais griff auf das Pad COM über.
- Der Leser meldet „G90 nach Ende des Headers“ in der Bohrdatei, wie bei der von KiCad: ohne Wirkung.
- Offen: Keine Platine wurde tatsächlich gefertigt; die Vorschau des Herstellers muss vor der Bestellung noch geprüft werden.

## Polaritätsmarkierungen
\`polarity()\` (pcb.ts), auf dem Bildschirm, in den Gerbern und in der \`.kicad_pcb\`: Doppelband auf der Kathodenseite der Diode; „+“ auf der Anodenseite der LED und auf der +-Seite der Batterie; „+“ auf einem Kondensator ab 1 µF, von dem genau ein Pin an Masse liegt (das + ist der andere).
Grenzen: Der Schaltplan kennt keinen gepolten Kondensator: Ein Elko zwischen zwei Punkten außer Masse wird nicht markiert, und ein ungepolter Kondensator ab 1 µF gegen Masse erhält ein sinnloses „+“. Test: \`test-polarity.ts\`.
`;export{e as default};