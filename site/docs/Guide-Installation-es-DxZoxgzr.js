var e=`---
tags: [guide, es]
---
# Guía de instalación

Traducción de [[Guide-Installation]].

Electro-Labor es una aplicación web instalable (PWA): un solo código para PC, Android e iPhone. Para las versiones de Android (APK/AAB) y de iOS (TestFlight), ver [[Guide-Publication-Stores]].

> Dirección de la aplicación: **por indicar** (todavía no existe ningún alojamiento público, ver la parte C).

## A. Instalarla en un dispositivo

### Android (Chrome)
1. Abrir la dirección de la aplicación en Chrome.
2. Menú ⋮ ▸ **Instalar aplicación** (o **Añadir a la pantalla de inicio**).
3. El icono aparece en la pantalla de inicio; la aplicación se abre sin barra de direcciones.

### iPhone / iPad (solo Safari)
1. Abrir la dirección en **Safari** (no en Chrome).
2. Botón Compartir ▸ **Añadir a pantalla de inicio**.
3. Límites: sin puerto USB desde el navegador; ver D.

### PC (Chrome o Edge)
Icono de instalación en la barra de direcciones, o menú ▸ **Instalar Electro-Labor**. Firefox y Safari de escritorio abren la aplicación pero no la presentan como una aplicación instalada.

## B. Sin conexión y actualizaciones
- Tras la primera visita, la aplicación funciona sin conexión. MicroPython (emulación) y el catálogo de chips se descargan en el primer uso y luego se conservan.
- Una nueva versión se detecta automáticamente; un aviso propone recargar.
- **Modo ligero (⚡)**: sin animación; el inicio muestra un ESP32 plano en lugar de la escena 3D. Se activa solo si el dispositivo tiene 2 GB de memoria o menos, 2 núcleos o menos, o si se pide el ahorro de datos. El botón ⚡ tiene la última palabra y su elección se recuerda.
- **Plugins**: *Módulos ▸ Importar .empack* (sin internet).

## C. Alojar la aplicación (para quien la publica)
Una PWA exige **HTTPS** (salvo \`localhost\`) y un alojamiento de archivos estáticos.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os necesario si tu npm está configurado con os=linux
npm run build                       # produce app/dist; falla si la carga inicial supera 300 KB gz
\`\`\`
Depositar el contenido de \`app/dist\` en la raíz de un alojamiento estático (el build usa rutas relativas: una subcarpeta también sirve). El repositorio \`Drabo2019/Hardware-Tools\` es **privado**: la página pública todavía no está elegida.

Comprobar tras la puesta en línea:
- \`manifest.webmanifest\` responde, con los iconos 192, 512 y maskable;
- la invitación «Instalar» aparece en Android;
- la aplicación se abre en modo avión tras una primera visita.

## D. Hardware
| Dispositivo | Placa por USB | Placa por Bluetooth |
|---|---|---|
| PC Chrome / Edge | sí (Web Serial) | sí (Web Bluetooth, servicio NUS) |
| Android Chrome | sí, con cable USB OTG | sí |
| iPhone / iPad | no | no desde Safari (ver [[Guide-Publication-Stores]]) |
| Firefox, Safari de escritorio | no | no |

- Cable: un cable «solo de carga» no transmite datos (causa n.º 1 de placa no detectada).
- Controladores de Windows: CH340 o CP210x según la placa.
- Bloqueo «Acceso denegado» / puerto ocupado: cerrar cualquier otra pestaña o programa conectado a la placa y, si hace falta, volver a conectar el USB.

## E. Desarrollar
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # servidor de desarrollo
npm test         # toda la lógica (simulación, importación/exportación, placas, emulación)
npm run build    # build + presupuesto de peso
\`\`\`
Requisito: Node ≥ 20.

## F. Documentación (Obsidian)
Instalar Obsidian, **Abrir carpeta como bóveda** → \`Hardware-Tools/vault\`.
`;export{e as default};