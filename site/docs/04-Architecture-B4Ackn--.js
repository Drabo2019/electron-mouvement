var e=`---
tags: [architecture]
---
# Architecture (proposition C)

\`\`\`
┌─────────── Shell React (Vite + Capacitor + PWA) ───────────┐
│ Thèmes · i18n · Navigation · Stockage (IndexedDB/FS)       │
├──────────────── Noyau TS (≈ 60 Ko) ────────────────────────┤
│ Modèle Circuit(JSON) · Bus d'événements · Registre plugins │
├────────── Plugins chargés à la demande ────────────────────┤
│ sim-spice │ pcb │ 3d │ hw-bridge │ import/export │ flash   │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Contrat de plugin (extensibilité)
\`\`\`ts
interface EmPlugin {
  id: string; version: string; size: number;      // octets, affichés à l'utilisateur
  provides: ('view'|'sim'|'import'|'export'|'bridge'|'part-pack')[];
  load(): Promise<unknown>;                        // import() dynamique, jamais au démarrage
  license: string;                                 // SPDX, affichée dans « Licences »
}
\`\`\`
Un plugin = un dossier \`.empack\` (zip) installable depuis internet **ou** une clé USB / Bluetooth / QR.

## Données
- **Document** : \`.em\` = JSON, sur-ensemble de \`.dez\` v3 (mils, pièces embarquées) → ouvre les \`.dez\` existants, exporte vers \`.dez\`.
- Versions locales + export en un fichier pour envoi WhatsApp/Bluetooth. Ajout optionnel d'un QR pour petits circuits.
- Stockage : IndexedDB ; aucune API distante obligatoire.

## Moteurs
| Besoin | Brique | Licence |
|---|---|---|
| SPICE | ngspice → WASM (le dépôt amont possède déjà \`ngspice_backend\`) | BSD-3 |
| MCU | simulation AVR (avr8js) / ESP32 via émulation limitée ; vrai matériel via pont | MIT |
| 3D | three.js, modèles glTF compressés (Draco/meshopt) | MIT |
| Gerber | génération maison (format texte simple) | — |
| QR/zip | petites libs MIT | MIT |

## Qualité
- Auto-test headless inspiré de \`--selftest\` amont (pièces, aller-retour fichiers, connectivité, simulation, exports).
- Budgets CI : shell ≤ 300 Ko gz, plugin ≤ 1,5 Mo gz chacun.
- Intégration IA : serveur MCP optionnel, sur le modèle de \`docs/MCP.md\` de l'amont (\`add_part\`, \`connect\`, \`simulate\`, \`measure\`, \`export\`).

Voir [[05-Materiel-et-protocoles]], [[06-Formats-EDA]].
`;export{e as default};