var e=`---
tags: [propositions, decision]
---
# Trois propositions

## A — « Coque React autour du moteur existant » (rapide)
Fork de designElectronics compilé en **WASM**, embarqué dans une app **React + Capacitor** (Android/iOS/PWA). React gère menus, langues, thèmes, pont matériel ; le moteur dessine dans un \`<canvas>\`.
- ✅ MVP en semaines, simulation/PCB/Gerber déjà là, MIT.
- ❌ UI du canvas non traduisible/accessible, binaire WASM lourd (plusieurs Mo), difficile d'ajouter la 3D/EDA, dépendance au rythme de l'amont.
- Poids estimé : 3–6 Mo (WASM) → **limite** pour l'Afrique.

## B — « Natif SDL3 enrichi » (fidèle à l'amont)
Continuer en C++/SDL3, ajouter pont série/BLE, importeurs, langues.
- ✅ Perf maximale, base déjà mobile.
- ❌ Pas React (contraire à ta demande), compétences C++ rares pour tes élèves, UI i18n pénible.

## C — « Hybride modulaire » ⭐ recommandé
**Noyau TypeScript léger + shell React + moteurs WASM chargés à la demande (plugins).**
- Shell : React + Vite + Capacitor (Android/iOS) + PWA (Web). Premier chargement **< 300 Ko gzip**.
- Noyau : modèle de circuit (netlist) en JSON, compatible \`.dez\` (lecture/écriture), vues Schéma/Breadboard en SVG/Canvas.
- Plugins lazy : \`sim-spice\` (ngspice WASM, BSD), \`engine-dez\` (moteur designElectronics WASM, optionnel), \`pcb\`, \`3d\` (three.js), \`hw-bridge\`, \`import-kicad/easyeda/eagle/fritzing\`, \`mcu-flash\` (esptool-js / avrdude).
- Chaque plugin = un manifeste + un bundle ; **téléchargeable une fois (cybercafé) puis hors-ligne**, partageable par USB/Bluetooth.
- ✅ Léger, traduisible, extensible, React natif, évolution indépendante, réutilise l'amont par couches.
- ❌ Plus d'architecture au départ ; moteur PCB à rebrancher (étape 2).

## Tableau
| Critère | A | B | **C** |
|---|---|---|---|
| Délai MVP | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Poids initial | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| i18n / RTL / a11y | ⭐ | ⭐ | ⭐⭐⭐ |
| Extensibilité | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Matériel réel | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Formats EDA | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| 3D / modélisme | ⭐ | ⭐ | ⭐⭐⭐ |

## Chemin conseillé
1. **Sprint 0** (C) : shell + thèmes + langues + charger un \`.dez\` en lecture seule.
2. **Sprint 1** : schéma SVG + simulation SPICE légère (RC, diode, LED).
3. **Sprint 2** : pont série (Arduino/ESP32) + moniteur + téléverser.
4. **Sprint 3** : import KiCad/EasyEDA + export Gerber.
5. **Sprint 4** : 3D cartes + mode formateur.
Option « A » comme **plan de secours** : plugin \`engine-dez\` si le noyau TS prend du retard.

Suite : [[04-Architecture]].
`;export{e as default};