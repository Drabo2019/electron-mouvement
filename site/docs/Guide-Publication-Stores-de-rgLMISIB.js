var e=`---
tags: [guide, m6, de]
---
# Veröffentlichungsanleitung: Android, iOS, PWA

Übersetzung von [[Guide-Publication-Stores]].

> **Stand 12.12.2026: nichts davon wurde von Anfang bis Ende ausgeführt.** Nur die PWA ist bereit ([[09-Roadmap]], „Stand M6“). Das Android-SDK ist auf dem Arbeitsplatz nicht installiert, es gibt weder einen Mac noch ein Apple-Konto, und es wurde kein Einsteigergerät zum Testen verwendet. Die Befehle unten sind beim ersten Versuch zu prüfen; Abweichungen werden hier festgehalten.

## 1. Den Kanal wählen
| Kanal | Nötige Hardware | USB / Bluetooth aus der App | Kosten |
|---|---|---|---|
| **PWA** (Link) | keine | ja auf PC und Android Chrome | statisches Hosting |
| **Android, Chrome-Hülle (TWA)** | öffentliche HTTPS-Adresse | ja (es läuft Chrome) | 25 $ einmalig (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **nein, soweit wir wissen**: die WebView bietet weder Web Serial noch Web Bluetooth, native Plugins wären nötig (auf einem Gerät zu bestätigen) | 25 $ einmalig |
| **iOS** | Mac + Xcode, Apple-Konto | nein aus dem Browser; ein natives BLE-Plugin ist einzuplanen | 99 $ pro Jahr |

Empfehlung: **zuerst die PWA**, dann **TWA** für Android. Capacitor ist nur gerechtfertigt, wenn native Funktionen gewünscht sind (BLE- oder USB-Plugins). Die ursprüngliche [[Guide-Installation]] schlug Capacitor vor, ohne diese Grenze zu erwähnen.

## 2. Gemeinsame Voraussetzungen
1. PWA über HTTPS gehostet (siehe [[Guide-Installation]], Teil C).
2. \`npm run build\` läuft durch (Budget ≤ 300 KB gz) und \`npm test\` läuft durch.
3. PNG-Symbole 192, 512 und maskable vorhanden (erledigt).
4. Anwendungskennung: \`app.electronmouvement\` (zu bestätigen, nach der Veröffentlichung nicht mehr änderbar).

## 3. Android, Chrome-Hülle (TWA) mit Bubblewrap
Voraussetzungen: Node ≥ 20, Java 17 oder neuer (Java 24 ist auf dem Arbeitsplatz vorhanden), Android-SDK (Bubblewrap kann es herunterladen).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<Adresse>/manifest.webmanifest
bubblewrap build        # erzeugt app-release-bundle.aab und app-release-signed.apk
\`\`\`
1. Bubblewrap erstellt einen **Signaturschlüssel**: außerhalb des Repositorys sichern (nie committen); geht er verloren, sind keine Updates mehr möglich.
2. Die App mit der Website verknüpfen: \`/.well-known/assetlinks.json\` mit dem SHA-256-Fingerabdruck des Schlüssels veröffentlichen (Bubblewrap zeigt ihn an). Ohne diese Datei bleibt die Chrome-Adressleiste sichtbar.
3. Die signierte \`.apk\` auf einem Telefon testen (Teil 6), dann die \`.aab\` an Google Play senden.

## 4. Android, Capacitor (wenn native Funktionen nötig sind)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio: Build ▸ Generate Signed Bundle / APK
\`\`\`
- Die App läuft dann in einer WebView: **zuerst prüfen**, ob die serielle und die Bluetooth-Brücke funktionieren. Wenn nicht, vor der Veröffentlichung native Plugins hinzufügen.
- Service Worker: funktioniert in einer WebView über \`https://\`; beim Schema \`capacitor://\` muss er geprüft werden.

## 5. iOS (TestFlight)
Ein Mac mit Xcode und ein Apple-Developer-Konto (99 $ pro Jahr) sind unverzichtbar.
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode: Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight: Tester (bis zu 10 000) per E-Mail oder öffentlichem Link hinzufügen; die erste Version durchläuft eine Prüfung durch Apple.
- Ohne Mac: bei der PWA bleiben („Zum Home-Bildschirm“). Grenze: kein USB- oder Bluetooth-Zugriff aus Safari.
- Apple lehnt manchmal Apps ab, die nur eine verpackte Website sind: mindestens eine native oder dokumentierte Offline-Funktion einplanen.

## 6. Test auf einem Einsteigergerät (Validierungskriterium des M6)
Zielgerät: Android mit höchstens 2 GB Speicher.
- [ ] Installation über den Link (PWA) oder die \`.apk\`, Installationsgröße notiert.
- [ ] Erster Start mit schwachem 4G: Zeit, bis Text und Schaltflächen nutzbar sind.
- [ ] Der **Leichtmodus schaltet sich selbst ein** (⚡ angehakt) und die Startseite zeigt den flachen ESP32.
- [ ] Flugmodus nach einem ersten Besuch: die App öffnet sich und ein einfacher Schaltkreis lässt sich simulieren.
- [ ] ESP32-Board per OTG angeschlossen: erkannt, serieller Monitor und Programm senden.
- [ ] Schaltplan-Editor öffnen, ein Bauteil ziehen, eine Simulation starten: kein sichtbares Hängen.
- [ ] Notieren: Modell, Android-Version, Browser, gemessene Zeiten, jede Abweichung von dieser Anleitung.

## 7. Veröffentlichung und Updates
- **PWA**: \`app/dist\` neu bereitstellen; die Geräte erhalten die neue Version beim nächsten Start.
- **Google Play**: Eintrag anlegen (Titel, Beschreibung, Screenshots, Datenschutzerklärung), die \`.aab\` senden, zuerst einen internen oder geschlossenen Test durchlaufen.
- **App Store / TestFlight**: Eintrag in App Store Connect, Build aus Xcode gesendet.
- **Version**: bei jedem Upload die Versionsnummer erhöhen (der Store lehnt eine bereits verwendete Nummer ab).
- **Lizenzen**: die Lizenzseite der App und \`licences.txt\` müssen jede Veröffentlichung begleiten ([[01-Licences-et-droits]]).

## 8. Noch zu tun
Den Android-Weg (TWA) validieren, auf einem echten Einsteigergerät messen, eine öffentliche Hosting-Adresse festlegen, dann iOS bewerten (Mac und Apple-Konto nötig).
`;export{e as default};