var e=`---
tags: [guide, es]
---
# Guía de uso

Traducción de [[Guide-Utilisation]].

1. **Crear**: *Ejemplos* ▸ LED, NE555, relé, ESP32, montajes con amplificador operacional, o *Circuito nuevo*.
2. **Colocar**: abrir el cajón de piezas ▸ elegir una pieza. Zoom: rueda, botones o pellizco con dos dedos.
3. **Cablear**: unir dos pines en el dibujo.
4. **Simular**: ▶; los LED se encienden. **🧪 Probar mi circuito** comprueba las conexiones, los límites y el funcionamiento esperado.
5. **Vistas**: Placa de pruebas ⇄ Esquema ⇄ PCB ⇄ Caja (sincronizadas).
6. **Hardware**: pestaña *Hardware* ▸ Demo / USB-Serie / Bluetooth LE / WebSocket ▸ *Conectar*. Las medidas recibidas se dibujan y se exportan en CSV.
7. **Exportar**: *Guardar* (\`.dez\`), KiCad, SPICE, Gerber y lista de piezas.
8. **Compartir**: pestaña *Comunidad* ▸ publicar un proyecto (archivo \`.emproject.json\`) y pasarlo por memoria USB o mensajería. O el botón *📤 Compartir* del taller: enlace y código QR.
9. **Ajustes**: tema, idioma, ⚡ ahorro de datos, símbolos IEC/ANSI.

## Atajos
\`R\` girar · \`Supr\` borrar · \`Ctrl+Z\` deshacer · \`Ctrl+Y\` rehacer.

## Solución de problemas
| Síntoma | Causa probable | Solución |
|---|---|---|
| Placa no detectada | cable solo de carga / controlador | otro cable, instalar CH340/CP210x |
| El iPhone no ve la placa | sin USB web en iOS | Bluetooth LE o WebSocket |
| Aplicación lenta | teléfono modesto | activar *Ahorro de datos* |
`;export{e as default};