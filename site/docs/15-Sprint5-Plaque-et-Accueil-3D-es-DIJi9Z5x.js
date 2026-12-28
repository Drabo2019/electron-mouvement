var e=`---
tags: [sprint, breadboard, ui, es]
---
# Sprint 5: placa de pruebas + inicio 3D

Traducción de [[15-Sprint5-Plaque-et-Accueil-3D]].

## Placa de pruebas (vista «Placa de pruebas»)
Código: \`app/src/core/breadboard.ts\`, \`app/src/ui/Breadboard.tsx\`, test \`scripts/test-breadboard.ts\`.
- Placa de 30 columnas: tiras a–e y f–j conectadas por columna, 4 carriles (+/−) conectados en toda su longitud. Piezas de 2 patillas colocadas sobre los agujeros (rot. 0 = horizontal, 90 = vertical), cables volantes entre agujeros.
- **Colocar automáticamente** / **Cablear automáticamente**: colocan las piezas y los cables a partir del esquema. **Comparar con el esquema**: lista las conexiones que faltan, las que sobran, las piezas fuera de la placa o sin colocar.
- **Simular** usa lo que realmente está cableado en la placa (redes deducidas de las tiras y los cables), no el esquema: así se puede ver el efecto de un error de cableado.
- No hecho: carriles cortados por la mitad (real en algunas placas), pila fuera de la placa.
- **DIP-8 y conector de 4 pines**: el DIP va a caballo sobre la ranura (filas e y f), «Girar» le da media vuelta; tocar un modelo con nombre muestra su patillaje. El circuito no se simula. Coloca en la placa el 100 nF cerca del pin de alimentación (la colocación automática no lo garantiza).

## Inicio 3D
Código: \`app/src/ui/Home.tsx\` + estilos \`.home\`. Maquetación: presentación a la izquierda, banco de trabajo con la placa a la derecha (apilados en móvil), accesos rápidos debajo; la escala de la placa se calcula según el tamaño de la escena para que nunca quede cortada. **CSS 3D puro, sin biblioteca** (≈1,5 KB gz): placa electrónica orbitable (arrastrar, inercia, rotación automática), vistas 3/4 · Superior · Frontal, etiquetas, componentes flotantes, corriente animada, acceso rápido a los módulos.
- Inspiración de la maquetación: el inicio de Robotics Lab (sin licencia, por lo que no se reutiliza ningún código, texto ni modelo). Escena, componentes y textos son originales.
- Ligero: el modo «Ahorro de datos» y \`prefers-reduced-motion\` desactivan todas las animaciones; sin WebGL ni modelos 3D que descargar.
- Límite asumido: no es un modelo 3D real de placas (Arduino…) como en Robotics Lab; sería un plugin three.js pesado (> 150 KB), que habría que reservar para un módulo opcional.

## PCB
La opción «Circuito impreso» se muestra como «próximamente» y desactivada. Seguirá a la placa de pruebas; Gerber después. Ver [[09-Roadmap]].
`;export{e as default};