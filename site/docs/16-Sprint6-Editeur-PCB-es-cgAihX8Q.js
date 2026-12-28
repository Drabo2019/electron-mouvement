var e=`---
tags: [sprint, pcb, fabrication, es]
---
# Sprint 6: editor de circuito impreso

Traducción de [[16-Sprint6-Editeur-PCB]].

Código: \`app/src/core/pcb.ts\` (huellas, redes, ratsnest, colocación, enrutado A*, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, test \`scripts/test-pcb.ts\`.

## Qué hace la vista «Circuito impreso»
- Huellas con agujeros pasantes (resistencia, condensador, LED, diodo, pila/bornera). Pastilla de 1,5 mm, taladro de 0,8 mm, pista de 0,4 mm, aislamiento de 0,2 mm.
- Las redes vienen del esquema: el **ratsnest** (trazos amarillos) muestra lo que queda por unir.
- **Colocar automáticamente**, **Enrutar automáticamente** (A* sobre cuadrícula de 0,635 mm, capa superior y luego inferior), **Trazar** a mano (tocar pastilla / puntos, capa F o B), mover / girar, dimensiones de la placa.
- **DRC**: aislamiento, cortocircuitos, piezas fuera de la placa, conexiones sin enrutar.
- **Exportar Gerber (.zip)**: cobre superior/inferior, máscara, contorno, serigrafía (contornos de los cuerpos, sin texto) + taladrado Excellon. **Exportar \`.kicad_pcb\`** para abrir en KiCad.

## Verificado
- Test interno: colocación + enrutado → 0 conexiones restantes, DRC limpio; un cortocircuito voluntario se detecta.
- **KiCad 10 (\`kicad-cli\`)**: DRC de la placa exportada = 0 errores de aislamiento, 0 pastillas sin conectar (únicos avisos: biblioteca de huellas «EM» ausente, porque están incorporadas).
- **Gerber**: las plantillas de aperturas, las coordenadas X y los taladrados son idénticos a los que produce KiCad para la misma placa (solo difiere el origen Y).

## Límites honestos
- Sin planos de masa, sin texto en la serigrafía, solo pastillas redondas, piezas de 2 pines.
- El enrutador solo hace ángulos rectos y puede fallar en placas densas.
- **Hacer revisar los Gerber al fabricante antes de cualquier pedido** (control con un lector independiente: ver más abajo).

## Vías (añadido)
- Vía de 0,8 mm / taladro de 0,4 mm. El enrutador automático pasa a 2 capas y coloca una vía cuando hace falta (coste alto: prefiere quedarse en una capa). En trazado manual, el botón **Vía + cambio de capa** coloca una vía en el último punto y cambia de capa.
- DRC: vía demasiado cerca de una pastilla, una pista u otra vía, vía fuera de la placa, vía que une dos redes.
- Exportaciones: vías en las dos capas de cobre, segunda broca Excellon (0,406 mm), \`(via …)\` en el \`.kicad_pcb\`. Máscara de soldadura: vías no abiertas (cubiertas).
- Verificado: caso de prueba con dos obstáculos (muro superior vertical, muro inferior horizontal) que obliga a una vía; DRC interno limpio y KiCad 10 sin error de aislamiento ni pastilla sin conectar en la conexión enrutada (los únicos reproches se refieren a los dos «muros» ficticios de la prueba).
- Queda: vías ciegas/enterradas, planos de masa, ángulos de 45°.

## Piezas giradas (cara B)
Botón «⇋ Girar»: \`views.pcb.flip\`. \`pads()\` aplica el espejo en X antes de la rotación; el cuerpo se dibuja en azul discontinuo.
- Gerber: contorno del cuerpo en \`B_Silkscreen.gbo\` (archivo añadido solo si existe una pieza girada).
- \`.kicad_pcb\`: footprint en \`B.Cu\`, X de las pastillas negativo, ángulo \`(360-r)%360\`, Reference/Value en \`B.SilkS\`/\`B.Fab\`. Convención verificada por DRC de KiCad 10 en 4 rotaciones (0 pastillas sin conectar).
- Tests: \`test-pcb-rotated.ts\` (48 placas giradas o volteadas, 0 errores de DRC); Gerber frente a KiCad idéntico (flashes, segmentos, taladrados); sitio publicado = hashes locales.
- Límites: componentes pasantes, por lo que el volteo solo cambia la imagen especular y la serigrafía; sin SMD.

## Textos de serigrafía
Cada pieza lleva su nombre (R1, LED2…) encima de su cuerpo, en los Gerber \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Fuente de trazos incorporada (A–Z, 0–9, \`. - + /\`), 50 mils de alto, trazo de 7 mils, texto siempre horizontal; en la cara B el texto está en espejo (legible con la placa volteada). Test: el texto B es el espejo exacto del texto F.
Límites: sin texto libre ni logotipo; sin detección de solapamiento con pastillas vecinas; acentos no gestionados (ignorados); KiCad no exporta esta capa aquí, por lo que la comparación es solo visual.

## Plano de masa
Menú «Plano de masa» (—, F.Cu, B.Cu): activo si el esquema contiene un símbolo de masa. El plano une todos los pines de la red de masa: ya no hay ninguna conexión de masa que enrutar (ratsnest reducido). Conexión llena (sin alivios térmicos), margen al borde de 0,5 mm, holgura de 0,2 mm alrededor del cobre de las otras redes.
- Gerber: región \`G36\` del rectángulo, holguras en polaridad clara (\`%LPC%\`), y luego cobre redibujado encima.
- \`.kicad_pcb\`: zona rellenada por KiCad (\`connect_pads yes\`, holgura de 0,2032 mm).
- DRC: «Masa: X aislado del plano» si un pin de masa está rodeado de cobre ajeno (relleno sobre cuadrícula de 10 mils); el enrutador traza entonces una conexión hacia el plano. El enrutador evita la cara del plano (coste +0,3).
- Verificado: DRC de KiCad 10 con relleno de zona = 0 pastillas sin conectar; cobre rasterizado (paso de 0,05 mm) idéntico al de los Gerber de KiCad con un 0,01–0,02 % en 3 placas.
- Límites: una sola zona, una sola cara, sin alivios térmicos (soldadura manual más difícil), sin supresión de las islas de cobre inútiles que KiCad retira (ninguna observada), malla del plano no verificada para vías de masa flotantes.

## Serigrafía: ubicación de los nombres, textos de la cara B en KiCad
- \`labelPlacements()\` (gerber.ts): el nombre va encima del cuerpo y, si no, debajo, a la derecha, a la izquierda; se conserva la primera ubicación que no toca ninguna pastilla (margen de 0,15 mm), ningún otro texto de la misma cara, y permanece dentro de la placa. En 32 placas aleatorias: 106 solapamientos con la colocación fija, 0 con esta colocación.
- \`.kicad_pcb\`: los textos Reference/Value de las piezas de la cara B llevan \`(justify mirror)\`; el DRC de KiCad ya no señala «texto sin espejo en la cara B» (queda «lib_footprint_issues»: las huellas EM no están en una biblioteca de KiCad).

## Vías flotantes en el plano de masa
Una vía que no toca ningún pin ni pista es cobre aislado, incluso colocada en el plano: el plano se aparta 0,2 mm de ella (holgura en la cara del plano, como KiCad), por lo que **no** es una vía de cosido de masa. Una vía colocada sobre un pin o una pista de masa forma parte del plano.
Verificado (placa de 20 piezas, 12 de ellas giradas, 8 vías flotantes): DRC EM sin errores, DRC de KiCad 10 con relleno de zona = 0 pastillas sin conectar, cobre de los planos idéntico al de KiCad con un 0,01 %, 49 taladrados en los dos lados, sitio publicado = Gerber locales (8/8 huellas). Test automático: \`scripts/test-pcb-plane.ts\`.
Límite: sin vía de cosido automática.

## Vía de masa
Botón **⏚ Vía de masa** (activo si se ha elegido un plano): cada toque coloca una vía \`gnd\`, unida al plano (sin holgura a su alrededor, red de masa en el \`.kicad_pcb\`). Colocación rechazada sobre una pastilla u otra vía. DRC: «Masa: vía N aislada del plano de masa» si queda encerrada fuera del plano.
Verificado: \`test-pcb-plane.ts\`; 3 placas (82 a 130 vías de masa) en el DRC de KiCad 10 = 0 elementos sin conectar, ningún error; prueba en el navegador.
En una sola cara, estas vías no cosen nada (KiCad avisa \`via_dangling\`): elegir el plano en las dos caras.

## Plano de masa en las dos caras
Menú «Plano de masa»: **F.Cu + B.Cu**. Las vías de masa cosen entonces los dos planos; el enrutador mantiene las señales de preferencia en F.Cu. El Gerber retira las islas de cobre flotantes (también para un plano simple).
Verificado: 30 placas enrutadas sin error; 4 placas en el DRC de KiCad 10 = 0 errores, 0 elementos sin conectar; cobre de los Gerber a menos del 0,5 % del de KiCad en las dos caras; prueba en el navegador.
Límites: sin cosido automático; sin alivios térmicos (una pastilla de masa toca ahora el plano por los dos lados, soldadura más difícil); relleno sobre cuadrícula de 10 mils.

## Cosido automático
Botón **⁙ Cosido automático** (se requiere plano **F.Cu + B.Cu**): \`stitchVias()\` coloca una vía de masa cada 5 mm (por debajo de λ/20 hasta 1 GHz en FR4), a distancia de toda pastilla, pista y vía, y luego retira las que no llegarían al plano. Volver a lanzarlo sustituye el cosido; el enrutador automático lo retira y luego lo vuelve a colocar; salir del plano de doble cara lo suprime.
Verificado: \`test-pcb-plane.ts\`; 3 placas (98 a 160 vías) en el DRC de KiCad 10 = 0 errores, 0 elementos sin conectar, ningún \`via_dangling\`; prueba en el navegador.
Límites: paso fijo, sin densificación alrededor de los circuitos ni a lo largo del borde más allá de la cuadrícula; un trazado manual sobre una vía de cosido lo señala el DRC (volver a lanzar el cosido).

## Alivios térmicos
Toda pastilla de masa unida a un plano lo está mediante **4 radios** de 0,5 mm separados por una ranura de 0,25 mm (pantalla, Gerber, \`.kicad_pcb\`); las vías de masa siguen llenas. El enrutador evita pasar cerca de estas pastillas y el DRC señala un alivio con menos de 2 radios en una cara (regla \`starved_thermal\` de KiCad). Esta sección sustituye a los límites «sin alivios térmicos» de arriba.
Verificado: 36 placas (plano F, B, F+B) en el DRC de KiCad 10 = 0 errores fuera de la biblioteca de huellas; cobre de los Gerber a menos del 0,5 % del de KiCad (14 capas comparadas); \`test-pcb-plane.ts\`.
Límites: dimensiones fijas, sin conexión llena a elegir; el recuento de radios se hace sobre una cuadrícula de 10 mils.

## Conector de 4 pines y DIP-8
Esquema, circuito impreso, Gerber, taladrado y exportaciones a KiCad. Tira de pines con paso de 2,54 mm taladrada a **1 mm** (las demás pastillas siguen a 0,8 mm); DIP-8 con filas de 7,62 mm; marca del pin 1 en la serigrafía. Esta sección sustituye al límite «piezas de 2 pines».
Exportación \`.kicad_sch\`: en cuanto hay un circuito o un conector (o se ha movido una pieza tras el cableado), las conexiones se escriben como **etiquetas** y no como cables, para evitar cortocircuitos y conexiones perdidas.
Verificado: \`test-multi.ts\`; netlist releída por KiCad 10 idéntica al esquema; 32 placas en el DRC de KiCad 10 (única alerta: la conexión sin enrutar de abajo); cobre de los Gerber a menos del 0,3 % del de KiCad; prueba en el navegador.
Límites: el circuito integrado no se simula (placa de pruebas: ver [[15-Sprint5-Plaque-et-Accueil-3D]]); patillaje genérico 1 a 8 (sin nombres de pines ni otros tamaños); en pantalla, un cable del esquema puede pasar por encima de una caja; el enrutador no deshace una pista ya colocada (1 conexión sin enrutar en 32 placas de prueba, señalada por el DRC).

## Controles de CEM
Botón **Comprobar CEM** (\`core/cem.ts\`, test \`scripts/test-cem.ts\`), separado del DRC. Alertas:
- sin masa o sin plano de masa;
- DIP-8: desacoplo (10 nF a 1 µF hacia la masa) ausente o a más de 10 mm; pines de alimentación conocidos para los modelos con nombre; en modelo genérico, identificados solo si hay una pila unida a ellos, y si no basta un desacoplo cerca de cualquier pin;
- conector: sin pin de masa, señal sin condensador ni diodo hacia la masa a menos de 10 mm;
- planos en las dos caras: ninguna vía de masa, o vía de señal sin vía de masa a menos de 3,8 mm.

Límites: distancias medidas en línea recta (no a lo largo de las pistas); un diodo ordinario cuenta como protección (no se distingue una TVS); ni longitud de pista, ni bucles, ni ranuras del plano. No demuestra la conformidad.

## Modelos de circuitos DIP-8
Menú «Valor» del DIP-8: genérico, **NE555, LM358, LM741, ATtiny85** (\`ICS\` en \`core/library.ts\`). Los pines se nombran en el esquema. El control de CEM verifica la alimentación, la masa (555, ATtiny85) y el desacoplo; en un amplificador operacional de doble alimentación, también el pin V−. Esta sección sustituye al límite «sin nombres de pines».
Límites: el circuito sigue sin simularse; sin nombres en la placa ni en el símbolo de KiCad exportado (solo el valor); sin otros tamaños de caja.

## Pulsador
Pulsador de 6 × 6 mm (pines a 6,5 × 4,5 mm, taladro de 1,1 mm), unidos de dos en dos en la caja. Mantener el dedo o el ratón sobre él durante la simulación (esquema y placa de pruebas). En la placa va a caballo sobre la ranura; en la placa impresa, las dos pastillas de cada borne se enrutan. Test \`scripts/test-button.ts\`; 8 orientaciones en el DRC de KiCad 10 = 0 pastillas sin conectar (único aviso: biblioteca de huellas).
Límites: sin accionamiento con teclado; sin interruptor de posición fija; sin rebotes simulados; «Trazar» lo considera abierto; verificar la huella con el pulsador real antes de fabricar.
CEM: un pulsador unido por un cable o accesible con la mano recibe descargas y perturbaciones: prever una resistencia pull-up/pull-down y un condensador (10 a 100 nF) cerca de la entrada.

## Control de los Gerber con un lector independiente (gerbonara 1.6.3)
Placas: ejemplo NE555, ejemplo relé y relé con planos en las dos caras, 89 vías de cosido y una pieza girada.
- Capas y taladrados reconocidos según los nombres de archivo.
- Prueba eléctrica solo a partir de los Gerber y Excellon: 0 cortes, 0 cortocircuitos, ninguna diferencia entre redes por debajo de 0,15 mm. La prueba detecta bien una falta introducida a propósito.
- Comparación con los archivos de KiCad 10: todos los taladrados concuerdan (24, 26, 115); cobre idéntico salvo diminutas puntas de los planos (menos de 0,15 mm de ancho).
- Máscara de soldadura: apertura más ancha que la de KiCad (0,1 mm de margen por lado frente a 0), elección normal.
- Corregido: el contorno del relé en la serigrafía invadía la pastilla COM.
- El lector señala «G90 tras el fin de cabecera» en el archivo de taladrado, igual que en el de KiCad: sin efecto.
- Quedan: ninguna placa realmente fabricada; la vista previa del fabricante sigue por verificar antes de pedir.

## Marcas de polaridad
\`polarity()\` (pcb.ts), en pantalla, en los Gerber y en el \`.kicad_pcb\`: doble banda en el lado del cátodo del diodo; «+» en el lado del ánodo del LED y en el lado + de la pila; «+» en un condensador de al menos 1 µF cuyo pin está exactamente a masa en uno solo (el + es el otro).
Límites: el esquema no tiene condensador polarizado: un electrolítico entre dos puntos que no son masa no se marca, y un condensador no polarizado de 1 µF o más hacia la masa recibe un «+» sin sentido. Test: \`test-polarity.ts\`.
`;export{e as default};