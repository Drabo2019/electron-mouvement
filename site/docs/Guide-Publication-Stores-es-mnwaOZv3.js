var e=`---
tags: [guide, m6, es]
---
# Guía de publicación: Android, iOS, PWA

Traducción de [[Guide-Publication-Stores]].

> **Estado a 12/12/2026: nada de lo que sigue se ha ejecutado de principio a fin.** Solo la PWA está lista ([[09-Roadmap]], «Estado del M6»). El SDK de Android no está instalado en el puesto de trabajo, no hay ningún Mac ni cuenta de Apple disponibles, y ningún dispositivo de gama baja ha servido de prueba. Los comandos de abajo hay que validarlos en el primer intento; las diferencias se anotarán aquí.

## 1. Elegir el canal
| Canal | Hardware necesario | USB / Bluetooth desde la aplicación | Coste |
|---|---|---|---|
| **PWA** (enlace) | ninguno | sí en PC y Android Chrome | alojamiento estático |
| **Android, envoltorio de Chrome (TWA)** | dirección HTTPS pública | sí (es Chrome el que funciona) | 25 $ una vez (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **no, que sepamos**: la WebView no expone Web Serial ni Web Bluetooth, harían falta plugins nativos (por confirmar en un dispositivo) | 25 $ una vez |
| **iOS** | Mac + Xcode, cuenta de Apple | no desde el navegador; hay que prever un plugin BLE nativo | 99 $ al año |

Recomendación: **primero PWA**, luego **TWA** para Android. Capacitor solo se justifica si se quieren funciones nativas (plugins BLE o USB). La [[Guide-Installation]] original proponía Capacitor sin mencionar este límite.

## 2. Requisitos comunes
1. PWA alojada en HTTPS (ver [[Guide-Installation]], parte C).
2. \`npm run build\` pasa (presupuesto ≤ 300 KB gz) y \`npm test\` pasa.
3. Iconos PNG 192, 512 y maskable presentes (hechos).
4. Identificador de la aplicación: \`app.electronmouvement\` (por confirmar, no se puede cambiar tras la publicación).

## 3. Android, envoltorio de Chrome (TWA) con Bubblewrap
Requisitos: Node ≥ 20, Java 17 o superior (Java 24 presente en el puesto), SDK de Android (Bubblewrap puede descargarlo).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<dirección>/manifest.webmanifest
bubblewrap build        # produce app-release-bundle.aab y app-release-signed.apk
\`\`\`
1. Bubblewrap crea una **clave de firma**: guardarla fuera del repositorio (nunca con commit); perderla impide cualquier actualización.
2. Vincular la aplicación al sitio: publicar \`/.well-known/assetlinks.json\` con la huella SHA-256 de la clave (Bubblewrap la muestra). Sin este archivo, la barra de direcciones de Chrome sigue visible.
3. Probar el \`.apk\` firmado en un teléfono (parte 6) y luego enviar el \`.aab\` a Google Play.

## 4. Android, Capacitor (si hacen falta funciones nativas)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio: Build ▸ Generate Signed Bundle / APK
\`\`\`
- La aplicación queda entonces en una WebView: **comprobar primero** si el puente serie y Bluetooth funcionan. Si no, añadir plugins nativos antes de publicar.
- Service worker: funciona en WebView sobre \`https://\`; con el esquema \`capacitor://\` hay que validarlo.

## 5. iOS (TestFlight)
Son imprescindibles un Mac con Xcode y una cuenta de Apple Developer (99 $ al año).
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode: Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight: añadir probadores (hasta 10 000) por correo o enlace público; la primera versión pasa una revisión de Apple.
- Sin Mac: quedarse en la PWA («Añadir a pantalla de inicio»). Límite: ningún acceso USB ni Bluetooth desde Safari.
- Apple rechaza a veces las aplicaciones que son solo un sitio empaquetado: prever al menos una función nativa o sin conexión documentada.

## 6. Prueba en un dispositivo de gama baja (criterio de validación del M6)
Dispositivo objetivo: Android con 2 GB de memoria o menos.
- [ ] Instalación desde el enlace (PWA) o desde el \`.apk\`, anotado el tamaño de la instalación.
- [ ] Primer arranque con 4G débil: tiempo hasta que el texto y los botones son utilizables.
- [ ] El **modo ligero se activa solo** (⚡ marcado) y el inicio muestra el ESP32 plano.
- [ ] Modo avión tras una primera visita: la aplicación se abre y se simula un circuito sencillo.
- [ ] Placa ESP32 conectada por OTG: detectada, monitor serie y envío de un programa.
- [ ] Abrir el editor de esquemas, arrastrar una pieza, lanzar una simulación: sin bloqueos visibles.
- [ ] Anotar: modelo, versión de Android, navegador, tiempos medidos, cualquier diferencia con esta guía.

## 7. Publicación y actualizaciones
- **PWA**: volver a desplegar \`app/dist\`; los dispositivos reciben la nueva versión en el siguiente arranque.
- **Google Play**: crear la ficha (título, descripción, capturas, política de privacidad), enviar el \`.aab\`, pasando primero por una prueba interna o cerrada.
- **App Store / TestFlight**: ficha de App Store Connect, build enviado desde Xcode.
- **Versión**: aumentar el número de versión en cada envío (la tienda rechaza un número ya usado).
- **Licencias**: la página Licencias de la aplicación y \`licences.txt\` deben acompañar cada publicación ([[01-Licences-et-droits]]).

## 8. Lo que falta
Validar el camino de Android (TWA), medir en un dispositivo de gama baja real, decidir una dirección de alojamiento pública y luego evaluar iOS (hacen falta un Mac y una cuenta de Apple).
`;export{e as default};