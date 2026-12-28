var e=`---
tags: [guide, en]
---
# Installation guide

Translation of [[Guide-Installation]].

Electro-Labor is an installable web app (PWA): one codebase for PC, Android and iPhone. For the Android (APK/AAB) and iOS (TestFlight) versions, see [[Guide-Publication-Stores]].

> App address: **to be filled in** (no public hosting exists yet, see part C).

## A. Installing it on a device

### Android (Chrome)
1. Open the app address in Chrome.
2. Menu ⋮ ▸ **Install app** (or **Add to Home screen**).
3. The icon appears on the home screen; the app opens without an address bar.

### iPhone / iPad (Safari only)
1. Open the address in **Safari** (not Chrome).
2. Share button ▸ **Add to Home Screen**.
3. Limits: no USB port from the browser; see D.

### PC (Chrome or Edge)
Install icon in the address bar, or menu ▸ **Install Electro-Labor**. Firefox and desktop Safari open the app but do not present it as an installed app.

## B. Offline use and updates
- After the first visit, the app works without a connection. MicroPython (emulation) and the chip catalogue are downloaded on first use, then kept.
- A new version is detected automatically; a banner offers to reload.
- **Light mode (⚡)**: no animation; the home page shows a flat ESP32 instead of the 3D scene. It turns on by itself if the device has 2 GB of memory or less, 2 cores or fewer, or if data saving is requested. The ⚡ button has the last word and its choice is remembered.
- **Plugins**: *Modules ▸ Import .empack* (no internet needed).

## C. Hosting the app (for whoever publishes it)
A PWA requires **HTTPS** (except on \`localhost\`) and static file hosting.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os required if your npm is configured with os=linux
npm run build                       # produces app/dist; fails if the initial load exceeds 300 KB gz
\`\`\`
Upload the contents of \`app/dist\` to the root of a static host (the build uses relative paths: a subfolder works too). The \`Drabo2019/Hardware-Tools\` repository is **private**: the public page has not been chosen yet.

Check after going live:
- \`manifest.webmanifest\` responds, with the 192, 512 and maskable icons;
- the "Install" prompt appears on Android;
- the app opens in airplane mode after a first visit.

## D. Hardware
| Device | Board over USB | Board over Bluetooth |
|---|---|---|
| PC Chrome / Edge | yes (Web Serial) | yes (Web Bluetooth, NUS service) |
| Android Chrome | yes, with a USB OTG cable | yes |
| iPhone / iPad | no | no from Safari (see [[Guide-Publication-Stores]]) |
| Firefox, desktop Safari | no | no |

- Cable: a "charge-only" cable carries no data (the number one cause of an undetected board).
- Windows drivers: CH340 or CP210x depending on the board.
- "Zugriff verweigert" / port busy: close any other tab or program connected to the board, and re-plug the USB if needed.

## E. Developing
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # development server
npm test         # all the logic (simulation, import/export, boards, emulation)
npm run build    # build + size budget
\`\`\`
Requirement: Node ≥ 20.

## F. Documentation (Obsidian)
Install Obsidian, **Open folder as vault** → \`Hardware-Tools/vault\`.
`;export{e as default};