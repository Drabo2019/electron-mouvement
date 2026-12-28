var e=`---
tags: [afrique, performance, formation, en]
---
# Africa-Lite: design for weak connections

Translation of [[07-Afrique-Lite]].

## Budgets (measured in CI)
| Item | Budget |
|---|---|
| First load (HTML+JS+CSS, gzip/brotli) | **≤ 300 KB** |
| Each plugin | ≤ 1.5 MB |
| Base parts pack (resistors, LEDs, 555, Arduino…) | ≤ 200 KB |
| Android APK (shell only) | ≤ 8 MB |
| Memory | runs on Android 8 / 2 GB RAM |

## Tactics
1. **Offline PWA**: service worker, everything works without a network after the 1st visit.
2. **Zero CDN, zero remote web fonts**: system fonts + embedded OFL subsets (Latin, Arabic).
3. **Data-saver mode**: turns off 3D, videos, animations; SVG icons; WebP/AVIF images.
4. **Distribution without internet**: \`.empack\` plugins/lessons/packs shared by USB, Bluetooth, Nearby Share, or **QR** for small circuits.
5. **Opportunistic sync**: queue, downloads resumed in chunks.
6. **Battery use**: 30 fps animation, no pointless loops, true OLED dark theme (#000).
7. **Local prices**: BOM in XOF/NGN/KES/GHS/MAD…, a catalogue of parts *available in local markets* (entered/edited by the community).

## Teaching (training courses)
- **Trainer mode**: a "model" project + automatic checks (live specs); the student sees ✓/✗ live.
- **Path**: LED → resistors → 555 → Arduino → sensors → solar → IoT.
- **Africa kits**: solar charger, LED lamp, soil-moisture detector, alarm, energy meter, GSM relay.
- **Class mode**: PDF exports of labs, offline quizzes, local scores.
- **Languages**: see [[08-Design-et-Marque]].
- Lesson content under an open licence (CC BY-SA) so other trainers can adapt it.

See [[09-Roadmap]].
`;export{e as default};