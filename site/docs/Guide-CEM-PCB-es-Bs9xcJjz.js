var e=`---
tags: [guide, formation, pcb, cem, es]
---
# Guía de CEM y fabricación de circuitos impresos

Traducción de [[Guide-CEM-PCB]].

La **CEM** (compatibilidad electromagnética): la placa no debe perturbar a otros aparatos (**emisión**) ni ser perturbada por ellos (**inmunidad**).

> Aplicar estas reglas reduce los riesgos, pero no demuestra la conformidad. Un DRC sin errores tampoco. Solo los ensayos lo demuestran.

Los valores numéricos son puntos de partida. La hoja de datos del componente y las reglas del fabricante tienen prioridad.

## 1. El proceso, paso a paso

| Paso | Qué se hace | Pregunta de CEM que hay que hacerse |
|---|---|---|
| 1. Pliego de requisitos | Tensiones, corrientes, frecuencias, entorno, normas | ¿Qué fuentes y qué víctimas? |
| 2. Esquema | Componentes, desacoplo, protecciones | ¿Cada entrada/salida está protegida y filtrada? |
| 3. Apilado | Número de capas, planos | ¿Cada señal tiene un plano de referencia contiguo? |
| 4. Colocación | Posición de las piezas | ¿Son cortos los bucles críticos? |
| 5. Enrutado | Pistas, planos, vías | ¿Tiene la corriente de retorno un camino continuo? |
| 6. Verificación | ERC, DRC, relectura | ¿Está marcada la lista de la sección 6? |
| 7. Archivos | Gerber, taladrado, lista de materiales | ¿Revisados en un visor de Gerber? |
| 8. Fabricación y ensamblaje | Grabado, soldadura | ¿Hechos el control visual y la continuidad? |
| 9. Ensayos | Puesta en tensión con corriente limitada, medidas, CEM | Medido, no supuesto |

## 2. Las reglas de CEM

### La idea básica: toda corriente hace un bucle
La corriente sale por la pista y **vuelve**. En alta frecuencia, vuelve justo debajo de la pista, por el plano de masa. Cuanto mayor es el bucle, más radia y más capta.

### Planos de masa
- Un plano **continuo**, sin ranuras ni recortes bajo las señales.
- En 2 capas: una cara reservada sobre todo a la masa.
- A partir de señales rápidas (USB, relojes de decenas de MHz, radio): preferir 4 capas, por ejemplo señal / masa / alimentación / señal.
- No separar por reflejo masa analógica y digital: separar mejor las **zonas de colocación** sobre un plano común.

### Vías de masa
- Una vía junto a cada pastilla de masa, con una conexión corta.
- Cuando una señal cambia de capa, una vía de masa cerca de su vía.
- **Cosido** entre planos: separación inferior a λ/20. En FR4, aproximadamente 7 cm a 100 MHz y 7 mm a 1 GHz.
- Una vía que no está unida a ningún plano ni a ninguna pista no sirve de nada.

### Desacoplo
- 100 nF cerámico por pin de alimentación, lo más cerca posible, con conexiones cortas al plano.
- Un depósito (por ejemplo 10 µF) por zona o a la entrada de la placa.
- La corriente debe pasar por el condensador antes de llegar al pin.

### Señales rápidas y relojes
- Pistas cortas, lejos de los bordes y de los conectores.
- Separación entre pistas sensibles de al menos 3 veces el ancho de pista (regla «3W»).
- Resistencia en serie (22 a 47 Ω) cerca de la salida para suavizar los flancos.
- Pares diferenciales: lado a lado, misma longitud, impedancia exigida por el bus.
- Cristal pegado al microcontrolador, sin que pase nada por debajo.

### Fuentes conmutadas
- El bucle que conmuta (interruptor, diodo, condensador de entrada) debe ser lo más pequeño posible.
- Nudo de conmutación compacto; pista de realimentación alejada de la inductancia.
- Seguir el enrutado propuesto en la hoja de datos.

### Conectores, cables y protecciones
Los cables suelen ser las principales antenas.
- Protección ESD (diodo TVS) **en el conector**, antes que cualquier otro componente, con una masa muy corta.
- Filtrado en la entrada: RC, ferrita, choque de modo común según la señal.
- Agrupar los conectores en un mismo lado de la placa.
- Prever pines de masa en las cintas, intercalados entre las señales.
- Cargas inductivas (relé, motor): diodo de libre circulación lo más cerca posible.

### Apantallamiento
Como último recurso, después de la colocación y los planos. Un apantallamiento mal unido a la masa puede empeorar la situación.

## 3. Errores que evitar

| Error | Consecuencia | Corrección |
|---|---|---|
| Pista que cruza una ranura del plano | Gran bucle, radiación | Rodear la ranura o rellenarla |
| Condensador de desacoplo alejado | Desacoplo ineficaz | Pegarlo al pin |
| Cobre flotante | Capta y reemite | Unirlo a la masa o retirarlo |
| TVS colocada lejos del conector | La descarga llega al circuito | TVS en el conector |
| Reloj a lo largo del borde | Radiación | Meter la pista hacia dentro, plano debajo |
| Masa «en guirnalda» por una pista fina | Ruido común entre circuitos | Plano de masa |
| Entrada de microcontrolador al aire | Disparos aleatorios | Resistencia pull-up/pull-down |
| Pista de potencia demasiado fina | Calentamiento, caída de tensión | 1 A: aproximadamente 0,3 mm (cobre de 35 µm externo, +10 °C, IPC-2221) |
| Sin puntos de prueba | Depuración difícil | Prever en las alimentaciones y señales clave |
| Huella sin verificar | Componente imposible de soldar | Comparar con la hoja, imprimir a escala 1:1 |

## 4. Técnicas de confección

| Método | Para qué | Ventajas | Límites |
|---|---|---|---|
| Placa de pruebas (breadboard) | Validar una idea | Sin soldadura | Mala en alta frecuencia |
| Placa de pastillas | Prototipo único, baja frecuencia | Inmediata | Sin plano de masa |
| Transferencia de tóner | 1 a 2 caras en el taller | Poco costosa | Pistas finas difíciles |
| Insolación UV (resina fotosensible) | 1 a 2 caras más finas | Reproducible | Equipo y productos químicos |
| Fresado CNC | Prototipo sin química | Rápido | Aislamientos más anchos, polvo |
| Fabricante industrial | Series, 4 capas o más | Vías metalizadas, barniz, serigrafía | Plazo y gastos de envío |

### Grabado artesanal
1. Imprimir el fotolito comprobando la escala y el sentido (espejo según el método).
2. Limpiar y desengrasar el cobre.
3. Transferir o insolar y luego revelar.
4. Grabar (persulfato de sodio o cloruro férrico).
5. Enjuagar, retirar la máscara, taladrar.
6. Comprobar la continuidad y la ausencia de cortocircuitos.

**Seguridad:** guantes, gafas, local ventilado. No tirar nunca los baños por el fregadero: llevarlos a un punto limpio.

**Vías en casa:** los agujeros no están metalizados. Pasar un hilo y soldarlo por los dos lados.

### Soldadura y ensamblaje
- Orden: de los componentes más bajos a los más altos.
- Soldador a unos 300-330 °C con plomo, 340-370 °C sin plomo. Aspirar los humos.
- Una buena soldadura moja la pastilla y la patilla, sin bola.
- Componentes sensibles: pulsera antiestática.
- Una pastilla embebida en un plano sin **alivio térmico** es difícil de soldar.

**Red eléctrica (230 V):** no fabricar una placa conectada a la red sin formación; las distancias de aislamiento están reguladas.

## 5. Normas y ensayos

En la Unión Europea, la CEM depende de la directiva 2014/30/UE. En otros lugares, verificar la reglamentación del país. La norma aplicable depende del producto.

| Referencia | Tema |
|---|---|
| EN 55032 / CISPR 32 | Emisiones (aparatos multimedia) |
| EN 55035 | Inmunidad (aparatos multimedia) |
| IEC 61000-4-2 | Descargas electrostáticas |
| IEC 61000-4-3 | Inmunidad a campos radiados |
| IEC 61000-4-4 | Transitorios rápidos en ráfagas |
| IEC 61000-4-5 | Ondas de choque |
| IEC 61000-4-6 | Perturbaciones conducidas |

En el taller, las sondas de campo cercano y un analizador de espectro permiten localizar las fuentes. Es un prediagnóstico, no una certificación.

## 6. Lista de control antes de fabricar
- [ ] Plano de referencia continuo bajo las señales
- [ ] 100 nF lo más cerca posible de cada pin de alimentación
- [ ] Protección y filtrado en cada conector externo
- [ ] Bucles de conmutación reducidos
- [ ] Relojes y señales rápidas cortos, lejos de los bordes
- [ ] Vías de masa cerca de las pastillas y de los cambios de capa
- [ ] Ningún cobre flotante
- [ ] Anchos de pista adaptados a la corriente
- [ ] Zonas rellenas, ERC y DRC sin errores
- [ ] Gerber y taladrado revisados

## 7. Con el editor de PCB de la aplicación
Según [[16-Sprint6-Editeur-PCB]], todavía no permite aplicar toda esta guía:
- vías de masa unidas al plano (botón «Vía de masa»), un plano en una o dos caras y el cosido automático con paso de 5 mm (botón «Cosido automático», plano en las dos caras). El cosido no sustituye a la vía que hay que colocar cerca de cada pastilla de masa y de cada cambio de capa;
- alivios térmicos automáticos en las pastillas de masa (4 radios de 0,5 mm, ranura de 0,25 mm; las vías siguen llenas), no ajustables: para una corriente fuerte o una conexión de alta frecuencia, una conexión llena se ajusta en KiCad;
- solo componentes pasantes: 2 pines, conector de 4 pines y DIP-8. El botón «Comprobar CEM» señala un desacoplo o una protección ausentes o a más de 10 mm, un plano de masa ausente y una vía de señal sin vía de masa vecina. No verifica ni la longitud de las pistas ni las ranuras del plano.

Para una placa con requisitos de CEM, exportar a \`.kicad_pcb\` y terminar en KiCad.

Ver también [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};