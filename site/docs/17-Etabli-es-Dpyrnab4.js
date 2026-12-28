var e=`---
tags: [sprint, es]
---
# El banco de trabajo (rediseño del taller)

Traducción de [[17-Etabli]].

Inspirado en dos sitios, sin reutilizar su código ni sus imágenes:
- designElectronics (MIT, ya acreditado): tres vistas en pestañas, cajón de piezas con búsqueda, inspector;
- Robotics Lab (licencia desconocida, solo ideas): el montaje guiado, un paso cada vez.

## Qué ha cambiado
- Banco de trabajo a pantalla completa: barra de herramientas, cajón de piezas dibujadas (búsqueda, categorías), dibujo, panel lateral.
- Tarjeta «Siguiente paso» (\`core/steps.ts\`, test \`test-steps.ts\`): dice qué hacer y lo hace con un clic.
- Zoom (botones, rueda, pellizco con dos dedos) y desplazamiento arrastrando el fondo. Test: \`test-zoom.ts\`.
- Montaje guardado en el dispositivo; «Montaje anterior» tras abrir un ejemplo o un archivo.
- Título y notas del montaje; «Montaje nuevo».
- Atajos: Supr, Ctrl+Z, R.
- Teléfono: barras de desplazamiento, dibujo primero, cajón en franja.

## Misiones guiadas
Menú «Misiones»: encender un LED, controlarlo con un botón, montarlo en la placa, dibujar la placa, transistor como interruptor, relé, intermitente NE555. Una pregunta al final de cada una.
- \`core/missions.ts\`: cada paso se comprueba sobre el circuito (redes, simulación, placa, DRC), sea cual sea la manera de hacerlo. Test: \`test-missions.ts\`.
- Progreso y «Montaje anterior» guardados en el dispositivo.
- Textos de las misiones solo en francés.
- Las tres últimas enseñan también la CEM: resistencia de descarga en la base, diodo de libre circulación, desacoplo del 555 (ya colocado al inicio).
- NE555: logrado si el LED parpadea a un ritmo visible, sean cuales sean los valores elegidos.

## Todavía no hecho (visto en los sitios de referencia)
- Placas Arduino / ESP32 en el banco de trabajo, con código ejecutado en el simulador.
- Más piezas (referencia: 178).
- Nombres de piezas y alertas todavía en francés sea cual sea el idioma; el árabe y el suajili reutilizan el inglés para los textos nuevos.
`;export{e as default};