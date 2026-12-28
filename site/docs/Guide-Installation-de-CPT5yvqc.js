var e=`---
tags: [guide, de]
---
# Installationsanleitung

Übersetzung von [[Guide-Installation]].

Electro-Labor ist eine installierbare Web-App (PWA): ein Code für PC, Android und iPhone. Für die Android-Version (APK/AAB) und iOS (TestFlight) siehe [[Guide-Publication-Stores]].

> Adresse der App: **noch einzutragen** (es gibt noch kein öffentliches Hosting, siehe Teil C).

## A. Auf einem Gerät installieren

### Android (Chrome)
1. Die Adresse der App in Chrome öffnen.
2. Menü ⋮ ▸ **App installieren** (oder **Zum Startbildschirm hinzufügen**).
3. Das Symbol erscheint auf dem Startbildschirm; die App öffnet sich ohne Adressleiste.

### iPhone / iPad (nur Safari)
1. Die Adresse in **Safari** öffnen (nicht in Chrome).
2. Teilen-Schaltfläche ▸ **Zum Home-Bildschirm**.
3. Grenzen: kein USB-Anschluss aus dem Browser; siehe D.

### PC (Chrome oder Edge)
Installationssymbol in der Adressleiste oder Menü ▸ **Electro-Labor installieren**. Firefox und Safari am Desktop öffnen die App, zeigen sie aber nicht als installierte App an.

## B. Offline-Betrieb und Updates
- Nach dem ersten Besuch funktioniert die App ohne Verbindung. MicroPython (Emulation) und der Chipkatalog werden bei der ersten Nutzung geladen und dann behalten.
- Eine neue Version wird automatisch erkannt; ein Banner bietet das Neuladen an.
- **Leichtmodus (⚡)**: ohne Animationen; die Startseite zeigt einen flachen ESP32 statt der 3D-Szene. Er schaltet sich selbst ein, wenn das Gerät höchstens 2 GB Speicher oder höchstens 2 Kerne hat oder Datensparen angefordert ist. Die ⚡-Taste hat das letzte Wort, ihre Wahl wird gespeichert.
- **Plugins**: *Module ▸ .empack importieren* (ohne Internet).

## C. Die App hosten (für Veröffentlichende)
Eine PWA verlangt **HTTPS** (außer auf \`localhost\`) und Hosting für statische Dateien.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os nötig, wenn npm mit os=linux konfiguriert ist
npm run build                       # erzeugt app/dist; scheitert, wenn das Erstladen 300 KB gz übersteigt
\`\`\`
Den Inhalt von \`app/dist\` in das Stammverzeichnis eines statischen Hosts legen (der Build nutzt relative Pfade: ein Unterordner genügt auch). Das Repository \`Drabo2019/Hardware-Tools\` ist **privat**: die öffentliche Seite ist noch nicht gewählt.

Nach dem Veröffentlichen prüfen:
- \`manifest.webmanifest\` antwortet, mit den Symbolen 192, 512 und maskable;
- die Aufforderung „Installieren“ erscheint auf Android;
- die App öffnet sich nach einem ersten Besuch im Flugmodus.

## D. Hardware
| Gerät | Board per USB | Board per Bluetooth |
|---|---|---|
| PC Chrome / Edge | ja (Web Serial) | ja (Web Bluetooth, NUS-Dienst) |
| Android Chrome | ja, mit USB-OTG-Kabel | ja |
| iPhone / iPad | nein | nein aus Safari (siehe [[Guide-Publication-Stores]]) |
| Firefox, Safari am Desktop | nein | nein |

- Kabel: Ein reines Ladekabel überträgt keine Daten (Ursache Nr. 1 für ein nicht erkanntes Board).
- Windows-Treiber: CH340 oder CP210x je nach Board.
- „Zugriff verweigert“ / Port belegt: jeden anderen Tab oder jedes andere Programm schließen, das mit dem Board verbunden ist, notfalls USB neu einstecken.

## E. Entwickeln
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # Entwicklungsserver
npm test         # gesamte Logik (Simulation, Import/Export, Boards, Emulation)
npm run build    # Build + Größenbudget
\`\`\`
Voraussetzung: Node ≥ 20.

## F. Dokumentation (Obsidian)
Obsidian installieren, **Ordner als Tresor öffnen** → \`Hardware-Tools/vault\`.
`;export{e as default};