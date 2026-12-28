var e=`---
tags: [guide, m6, en]
---
# Publishing guide: Android, iOS, PWA

Translation of [[Guide-Publication-Stores]].

> **Status on 12/12/2026: none of the following has been run end to end.** Only the PWA is ready ([[09-Roadmap]], "M6 status"). The Android SDK is not installed on the workstation, no Mac or Apple account is available, and no low-end device has been used for testing. The commands below must be validated on the first attempt; any differences will be recorded here.

## 1. Choosing the channel
| Channel | Hardware needed | USB / Bluetooth from the app | Cost |
|---|---|---|---|
| **PWA** (link) | none | yes on PC and Android Chrome | static hosting |
| **Android, Chrome wrapper (TWA)** | public HTTPS address | yes (Chrome is what runs) | $25 once (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **no, as far as we know**: the WebView does not expose Web Serial or Web Bluetooth, native plugins would be needed (to be confirmed on a device) | $25 once |
| **iOS** | Mac + Xcode, Apple account | no from the browser; a native BLE plugin must be planned | $99 per year |

Recommendation: **PWA first**, then **TWA** for Android. Capacitor is only justified if native features are wanted (BLE or USB plugins). The original [[Guide-Installation]] proposed Capacitor without mentioning this limit.

## 2. Common prerequisites
1. PWA hosted over HTTPS (see [[Guide-Installation]], part C).
2. \`npm run build\` passes (budget ≤ 300 KB gz) and \`npm test\` passes.
3. 192, 512 and maskable PNG icons present (done).
4. Application identifier: \`app.electronmouvement\` (to be confirmed, cannot be changed after publication).

## 3. Android, Chrome wrapper (TWA) with Bubblewrap
Requirements: Node ≥ 20, Java 17 or later (Java 24 is on the workstation), Android SDK (Bubblewrap can download it).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<address>/manifest.webmanifest
bubblewrap build        # produces app-release-bundle.aab and app-release-signed.apk
\`\`\`
1. Bubblewrap creates a **signing key**: back it up outside the repository (never commit it); losing it makes any update impossible.
2. Link the app to the site: publish \`/.well-known/assetlinks.json\` with the key's SHA-256 fingerprint (Bubblewrap displays it). Without this file, the Chrome address bar stays visible.
3. Test the signed \`.apk\` on a phone (part 6), then upload the \`.aab\` to Google Play.

## 4. Android, Capacitor (if native features are needed)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio: Build ▸ Generate Signed Bundle / APK
\`\`\`
- The app then runs in a WebView: **first check** whether the serial and Bluetooth bridge works. If not, add native plugins before publishing.
- Service worker: works in a WebView over \`https://\`; with the \`capacitor://\` scheme it must be validated.

## 5. iOS (TestFlight)
A Mac with Xcode and an Apple Developer account ($99 per year) are indispensable.
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode: Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight: add testers (up to 10,000) by e-mail or public link; the first version goes through an Apple review.
- Without a Mac: stay on the PWA ("Add to Home Screen"). Limit: no USB or Bluetooth access from Safari.
- Apple sometimes rejects apps that are only a packaged website: plan at least one native or documented offline feature.

## 6. Test on a low-end device (M6 validation criterion)
Target device: Android with 2 GB of memory or less.
- [ ] Installation from the link (PWA) or from the \`.apk\`, installation size noted.
- [ ] First launch on a weak 4G connection: time until the text and buttons are usable.
- [ ] **Light mode turns on by itself** (⚡ checked) and the home page shows the flat ESP32.
- [ ] Airplane mode after a first visit: the app opens and a simple circuit can be simulated.
- [ ] ESP32 board plugged in over OTG: detected, serial monitor and program upload.
- [ ] Open the schematic editor, drag a part, run a simulation: no visible freeze.
- [ ] Note: model, Android version, browser, measured times, any difference from this guide.

## 7. Publishing and updates
- **PWA**: redeploy \`app/dist\`; devices receive the new version at their next launch.
- **Google Play**: create the listing (title, description, screenshots, privacy policy), upload the \`.aab\`, go through an internal or closed test first.
- **App Store / TestFlight**: App Store Connect listing, build sent from Xcode.
- **Version**: raise the version number with each upload (the store refuses a number already used).
- **Licences**: the app's Licences page and \`licences.txt\` must accompany every release ([[01-Licences-et-droits]]).

## 8. Still to do
Validate the Android path (TWA), measure on a real low-end device, decide on a public hosting address, then evaluate iOS (Mac and Apple account required).
`;export{e as default};