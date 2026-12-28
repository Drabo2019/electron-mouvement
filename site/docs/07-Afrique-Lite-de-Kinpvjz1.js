var e=`---
tags: [afrique, performance, formation, de]
---
# Afrika-Lite: Gestaltung für schwache Verbindungen

Übersetzung von [[07-Afrique-Lite]].

## Budgets (in der CI gemessen)
| Element | Budget |
|---|---|
| Erstes Laden (HTML+JS+CSS, gzip/brotli) | **≤ 300 KB** |
| Jedes Plugin | ≤ 1,5 MB |
| Basis-Bauteilpaket (Widerstände, LEDs, 555, Arduino …) | ≤ 200 KB |
| Android-APK (nur Hülle) | ≤ 8 MB |
| Speicher | läuft auf Android 8 / 2 GB RAM |

## Taktiken
1. **Offline-PWA**: Service Worker, nach dem ersten Besuch funktioniert alles ohne Netz.
2. **Kein CDN, keine entfernten Web-Schriften**: Systemschriften + eingebettete OFL-Teilmengen (Lateinisch, Arabisch).
3. **Datensparmodus**: schaltet 3D, Videos, Animationen ab; SVG-Symbole; WebP/AVIF-Bilder.
4. **Verteilung ohne Internet**: \`.empack\`-Plugins/-Lektionen/-Pakete per USB, Bluetooth, Nearby Share oder **QR** für kleine Schaltungen.
5. **Opportunistische Synchronisierung**: Warteschlange, Downloads stückweise fortgesetzt.
6. **Akkuverbrauch**: Animation mit 30 fps, keine unnötigen Schleifen, echtes OLED-Dunkeldesign (#000).
7. **Lokale Preise**: BOM in XOF/NGN/KES/GHS/MAD …, ein Katalog von Bauteilen, die *auf lokalen Märkten erhältlich sind* (von der Community erfasst/bearbeitet).

## Didaktik (Schulungen)
- **Ausbildermodus**: ein „Muster“-Projekt + automatische Prüfungen (lebendige Specs); die Lernenden sehen ✓/✗ live.
- **Lernpfad**: LED → Widerstände → 555 → Arduino → Sensoren → Solar → IoT.
- **Afrika-Kits**: Solarladegerät, LED-Lampe, Bodenfeuchtedetektor, Alarm, Energiezähler, GSM-Relais.
- **Klassenmodus**: PDF-Exporte der Übungen, Offline-Quiz, lokale Punktestände.
- **Sprachen**: siehe [[08-Design-et-Marque]].
- Lektionsinhalte unter offener Lizenz (CC BY-SA), damit andere Ausbilder sie anpassen können.

Siehe [[09-Roadmap]].
`;export{e as default};