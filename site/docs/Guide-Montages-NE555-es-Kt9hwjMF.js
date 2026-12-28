var e=`---
tags: [guide, formation, ne555, cem, es]
---
# Dos montajes con el NE555: intermitente y temporizador

Traducción de [[Guide-Montages-NE555]].

Material de aprendizaje: alimentación solo con **pila de 9 V**. No conectar nada a la red eléctrica.

## 1. El NE555 en breve

Un circuito de 8 pines, alimentado de 4,5 a 16 V. Compara una tensión con dos umbrales y hace conmutar su salida.

| Pin | Nombre | Función |
|---|---|---|
| 1 | GND | masa |
| 2 | TRIG | por debajo de 1/3 de la alimentación: la salida pasa a nivel alto |
| 3 | OUT | salida |
| 4 | RST | a masa: salida forzada a nivel bajo. En reposo, unir al + |
| 5 | CTRL | umbral interno; 10 nF a masa |
| 6 | THR | por encima de 2/3: la salida vuelve a nivel bajo |
| 7 | DIS | descarga el condensador cuando la salida está baja |
| 8 | VCC | alimentación |

**Identificar el pin 1:** muesca o punto en la caja. Con la muesca a la izquierda, el pin 1 está abajo a la izquierda; luego se cuenta en sentido contrario a las agujas del reloj.

## 2. Montaje A: el intermitente (astable)

En la aplicación: **Ejemplo NE555**, luego **▶ Simular**.

| Ref. | Valor | Entre | Marcado |
|---|---|---|---|
| R2 | 10 kΩ | + y pin 7 | marrón, negro, naranja |
| R3 | 47 kΩ | pines 7 y 6 | amarillo, violeta, naranja |
| C1 | 10 µF electrolítico | pin 6 (patilla +) y masa | banda clara = patilla − |
| C2 | 100 nF cerámico | pines 8 y 1 | «104» |
| C3 | 10 nF cerámico | pin 5 y masa | «103» |
| R1 | 470 Ω | pin 3 y ánodo del LED | amarillo, violeta, marrón |
| LED1 | rojo | cátodo a la masa | patilla larga = ánodo |

Unir también: pin 2 con pin 6, pin 4 al +, pin 1 a la masa.

**Funcionamiento.** C1 se carga a través de R2 y R3. A 2/3 de la alimentación, la salida conmuta y el pin 7 descarga C1 a través de R3. A 1/3, la carga vuelve a empezar.

- Periodo: T = 0,693 × (R2 + 2 × R3) × C1 = **0,72 s**
- LED encendido: (R2 + R3) / (R2 + 2 × R3) = **55 %** del tiempo

**Para probar:** C1 = 100 µF da unos 7 s; C1 = 1 µF, unos 14 parpadeos por segundo.

## 3. Montaje B: el temporizador (monoestable)

Una pulsación breve enciende el LED durante un tiempo fijo. No hay ejemplo ya preparado: cablealo en el esquema.

| Ref. | Valor | Entre |
|---|---|---|
| Rt | 10 kΩ | + y pin 2 (mantiene el pin en reposo) |
| SW1 | pulsador | pin 2 y masa |
| R | 100 kΩ (marrón, negro, amarillo) | + y pines 6 y 7 unidos |
| C | 10 µF electrolítico | pin 6 (patilla +) y masa |
| R1 + LED | 470 Ω | pin 3 hacia la masa |

Además: pines 8 y 4 al +, pin 1 a la masa, 100 nF entre 8 y 1, 10 nF en el pin 5.

Duración: t = 1,1 × R × C = **1,1 s**. Si el pulsador se mantiene más tiempo, el LED sigue encendido hasta que se suelta.

## 4. En la placa de pruebas

1. Pila desconectada.
2. NE555 a caballo sobre la ranura, muesca a la izquierda.
3. Primero alimentación y masa, luego C2 lo más cerca posible de los pines 8 y 1.
4. Los demás componentes, con cables cortos.
5. Comprobar con **Comparar con el esquema** y luego a ojo: polaridad de C1 y del LED.
6. Conectar la pila. Si el circuito o la pila se calientan, desconectar de inmediato.

## 5. Fabricar la placa

La placa del ejemplo mide 53 × 41 mm, con pistas en las dos caras y un plano de masa por debajo.

1. **Comprobar (DRC)** y **Comprobar CEM**.
2. Imprimir o abrir el \`.kicad_pcb\` y colocar encima los componentes reales: no las patillas, sino el tamaño de las cajas. Un electrolítico de 10 µF suele tener un paso de 2 a 2,5 mm para pastillas a 5,08 mm: separar sus patillas.
3. Encargar a un fabricante (**Exportar Gerber**). Hazle revisar los archivos. El grabado casero es difícil aquí: dos caras, agujeros no metalizados.

**Polaridades.** La serigrafía marca un «+» junto a V1, C1 y LED1. En la placa del ejemplo, vista desde arriba: + de la pila arriba de la bornera V1; + de C1 a la izquierda; ánodo de LED1 a la izquierda.

### Soldadura
- Orden: resistencias, zócalo DIP-8, condensadores cerámicos, electrolítico, LED, bornera.
- Soldar un **zócalo** y encajar el NE555 después: sin sobrecalentamiento, sustitución fácil.
- Soldador a 300-330 °C con plomo, 340-370 °C sin plomo. Calentar pastilla y patilla juntas de 2 a 3 s y luego aportar el estaño.
- Ventilar, lavarse las manos, usar gafas para cortar las patillas.
- Antes de la pila: control visual y luego óhmetro entre + y masa (sin cortocircuito).

## 6. CEM: por qué estas elecciones

| Elección | Razón |
|---|---|
| 100 nF contra los pines 8 y 1 | El NE555 bipolar consume un fuerte pico de corriente en cada conmutación; el condensador lo suministra en el sitio |
| 10 nF en CTRL | Filtra el umbral interno contra las perturbaciones |
| Plano de masa continuo | Bucles de retorno cortos |
| Componentes de temporización cerca del circuito | El pin 6 y el pin 2 son sensibles |
| Condensador cerca de una entrada con pulsador | Un pulsador tocado o cableado capta descargas y perturbaciones |

Para el temporizador con un pulsador alejado, añadir de 10 a 100 nF y una resistencia en serie cerca del pin 2, y luego comprobar que la pulsación sigue disparándolo. Ninguna de estas elecciones demuestra la conformidad CEM: ver [[Guide-CEM-PCB]].

## 7. Averías frecuentes

| Síntoma | Causas que comprobar |
|---|---|
| LED siempre apagado | LED al revés; pin 4 al aire o a masa; pila débil |
| LED siempre encendido (intermitente) | pin 2 sin unir al 6; falta C1; parpadeo demasiado rápido para el ojo (C1 demasiado pequeño) |
| Duración muy distinta del cálculo | valor de resistencia mal leído; tolerancia del electrolítico (a menudo ± 20 %) |
| Disparos espontáneos | falta Rt; cables largos en el pin 2; falta el desacoplo |
| El circuito se calienta | montado al revés; salida en cortocircuito. Desconectar |

## 8. La simulación no es el montaje real

El modelo del NE555 está simplificado: tensión de salida más alta que en la realidad (la corriente en el LED será menor), sin rebotes del pulsador, sin perturbaciones. Ver [[11-Sprint1-Schema-SPICE]].
`;export{e as default};