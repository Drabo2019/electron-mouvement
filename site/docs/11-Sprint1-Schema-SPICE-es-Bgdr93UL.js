var e=`---
tags: [sprint, simulation, es]
---
# Sprint 1: esquema + simulación

Traducción de [[11-Sprint1-Schema-SPICE]].

Código: \`app/src/sim/\` (netlist, solucionador, exportación), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Elección técnica: solucionador propio en lugar de ngspice WASM
- ~150 líneas de TypeScript, ~2 KB gz, sin conexión, instantáneo. ngspice WASM (>1 MB) queda como plugin posterior para los casos avanzados (transistores, AC).
- **Método**: análisis nodal modificado (MNA), eliminación de Gauss, Newton con limitación de tensión para LED/diodos, Euler hacia atrás para los condensadores.
- **Piezas**: resistencia, condensador, LED (color → Vf), diodo, fuente DC, masa.
- **Exportación \`.cir\`**: legible por ngspice, LTspice, KiCad.

## Verificado (scripts/test-sim.ts)
Divisor de 9 V (6 V), LED + 470 Ω (14,9 mA, Vf ≈ 2 V), diodo inverso (≈ 0 A), RC transitorio (63 % en τ), LED sin resistencia (aviso), exportación SPICE, alias de pines procedentes de otros archivos.

## Editor
Colocar, mover (cuadrícula de 100 mils), girar, eliminar, deshacer (50 niveles), trazar cables de pin a pin, modificar valores, simulación en directo (tensiones en los pines, LED que se enciende, corrientes, avisos), curva transitoria con sonda.

## Límites conocidos
Sin transistor (salvo NPN, ver más abajo)/amplificador operacional/inductancia/AC; solo fuentes DC; sin zoom/desplazamiento; en \`.dez\` externos solo se simulan las piezas de la biblioteca; precisión de Euler hacia atrás ~1 %.

Continuación: [[05-Materiel-et-protocoles]] (sprint 2).

## NE555 simulado (modelo simplificado)
Un DIP-8 de modelo **NE555** se simula; el LED parpadea con **▶ Simular** (esquema y placa de pruebas), en tiempo real, en pasos de 1 ms.
Modelo: divisor 3 × 5 kΩ (CTRL a 2/3), biestable TRIG < 1/3, THR > 2/3, RESET < 0,7 V; salida = 100 Ω hacia VCC o 10 Ω hacia la masa; descarga = 10 Ω.
Ejemplo astable: R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–masa), RST a VCC → periodo 0,72 s.
Límites: salida alta más optimista que el componente real, sin consumo propio ni tiempos de conmutación, sin exportación SPICE del 555; por encima de unos 50 Hz la animación no es fiable (usar «Trazar» con una duración adecuada). RST al aire se considera inactivo (unir a VCC en real). CEM: 100 nF entre VCC y masa lo más cerca posible, 10 nF en CTRL.

## Ejemplo «intermitente NE555»
Botón **Ejemplo NE555** (\`core/sample555.ts\`, test \`scripts/test-sample555.ts\`): esquema, placa de pruebas y circuito impreso (53 × 41 mm, plano de masa B.Cu) ya preparados. C2 de 100 nF lo más cerca posible de las alimentaciones, C3 de 10 nF en CTRL. El test verifica el parpadeo (esquema y placa), la placa conforme, DRC y CEM sin alertas.
El esquema conserva ahora los codos registrados de los cables mientras las piezas no se hayan movido.

## Transistor NPN
Pieza **Transistor NPN** (BC547, 2N3904, PN2222A): esquema, simulación, placa de pruebas, circuito impreso, Gerber, exportaciones SPICE y KiCad, importación de KiCad. Esta sección sustituye al límite «sin transistor» de arriba.
- **Patillaje** (cara plana hacia ti, patillas 1 a 3): BC547 = C B E; 2N3904 y PN2222A = E B C. Un error de modelo invierte colector y emisor: leer el marcado del componente. El **P2N2222A** es C B E: elegir BC547 por el patillaje.
- **Modelo**: Ebers-Moll, ganancia 200 para los tres. La ganancia real varía de un ejemplar a otro (aproximadamente 100 a 600): en conmutación, calcular la resistencia de base con una ganancia de 10.
- Avisos: más de 20 mA en la base, o colector por encima del máximo (100 / 200 / 600 mA).
- Huella TO-92 con las patillas separadas 2,54 mm; el trazo de serigrafía es el lado plano.
- **CEM y protección**: resistencia de base cerca del transistor; resistencia base-emisor (100 kΩ) para que siga bloqueado cuando la entrada está al aire; para un relé o un motor, diodo de libre circulación en los bornes de la carga, lo más cerca posible, y bucle de corriente corto hacia la masa.
- Verificado: \`test-npn.ts\`; KiCad 10 en 24 placas (3 modelos, 8 orientaciones): netlists de esquema y placa idénticas, DRC sin más avisos que la biblioteca de huellas; prueba en el navegador.
- Límites: sin PNP ni MOSFET; sin capacidades internas ni tiempos de conmutación; ningún montaje real probado; la importación de EasyEDA ignora los transistores; el control CEM no verifica el diodo de libre circulación.

## Motor y relé
Piezas **Motor CC** (resistencia del devanado, 100 Ω por defecto) y **Relé** (SRD de un contacto conmutado, bobina de 5, 9 o 12 V: 70, 225, 400 Ω).
- Relé simulado: se activa al 75 % de la tensión nominal, se suelta por debajo del 10 %; aviso si la bobina está subalimentada o sobrecargada.
- Placa: huella del relé con las cotas de la biblioteca de KiCad (pastillas de 2,5 mm, taladro de 1,3 mm); el motor queda fuera de la placa, dos bornes con paso de 5,08 mm taladrados a 1 mm.
- Placa de pruebas: las patillas del relé no están al paso de 2,54 mm, se dibuja conectado con 5 cables.
- **Comprobar CEM**: diodo de libre circulación ausente, al revés o a más de 10 mm de la bobina o del motor; condensador de 100 nF ausente en los bornes del motor.
- **Seguridad**: contactos del relé en muy baja tensión (24 V como máximo). Los aislamientos de la placa (0,2 mm) no permiten la red eléctrica.
- Verificado: \`test-loads.ts\`; KiCad 10 en 10 placas (con y sin planos, relleno de zonas): netlists idénticas, ningún error; prueba en el navegador.
- Límites: ni inductancia (la sobretensión al cortar no se simula), ni corriente de arranque o de bloqueo del motor; un relé biestable no se simula de forma continua; contactos no exportados a SPICE; la polaridad del diodo no se juzga si no se puede deducir el lado +; ningún montaje real probado.

## Ejemplo «relé»
Botón **Ejemplo relé** (\`core/sampleRelay.ts\`, test \`scripts/test-sample-relay.ts\`): pulsador, BC547, relé de 9 V, diodo de libre circulación y LED en el contacto NO; placa de 53 × 48 mm, plano B.Cu. Guía: [[Guide-Montage-Relais]].
`;export{e as default};