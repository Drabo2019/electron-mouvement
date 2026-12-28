var e=`---
tags: [ia, communaute, de]
---
# KI-Hilfe und Veröffentlichung durch die Community

Übersetzung von [[10-IA-et-Communaute]].

Code: \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, Bedienfelder in \`app/src/ui/\`.

## KI-Assistent (optionales Plugin, ~2 KB gz)
- **3 Modi**: offline (lokale Prüfungen, keine Daten werden gesendet), Anthropic (Schlüssel der Nutzenden), eigener kompatibler Endpunkt (Schul-Proxy, lokaler Server).
- **Agent mit Werkzeugen** (Vokabular des künftigen MCP): \`add_part\`, \`connect\`, \`review\`. Schleife auf 8 Runden begrenzt, höchstens 200 Bauteile.
- **Offline nützlich**: \`review()\` erkennt LEDs ohne Widerstand, nicht verbundene Bauteile, fehlende Versorgung; \`ledResistor()\` berechnet R.
- **Sicherheit**: Schlüssel im \`localStorage\` des Geräts, nie in einem Projekt oder Paket; Warnung „KI kann sich irren“; der System-Prompt lehnt es ab, beim Aufbau von 230-V-Netzschaltungen ohne Aufsicht zu helfen.
- Die an das Modell gesendete Schaltung ist eine Zusammenfassung (Bauteile, Werte, Leitungen), nicht die vollständige Datei.
- Geplant: ein gemeinsamer Proxy für Schulen (Kontingent, kein Schlüssel bei den Lernenden); ein leichtes lokales Modell (WebLLM) als großes optionales Plugin.

## Veröffentlichung durch die Community
- Ein Projekt = eine Datei \`.emproject.json\`: Metadaten (Titel, Autor, Lizenz, Sprache, Niveau, Schlüsselwörter, **aiAssisted**), Erklärung, Schaltung, **SHA-256** zur Integrität.
- Angebotene Lizenzen: CC-BY-SA-4.0 (Standard), CC-BY-4.0, CC0, MIT.
- Ausdrückliche Bestätigung vor der Erstellung (das Paket enthält Name + Schaltung).
- **Sicherer Import**: Nichts wird ausgeführt; Warnungen bei verändertem Inhalt, eingebettetem Programm (Arduino/ESP32) oder KI-Erstellung.
- Weitergabe: USB, Bluetooth, Messenger. Später: ein statischer Community-Index (Git-Repository) und QR.
- Für einen öffentlichen Index einzuplanen: Moderation, also menschliche Prüfung, Meldefunktion, kein Paket mit Programm ohne Durchsicht.

Siehe [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};