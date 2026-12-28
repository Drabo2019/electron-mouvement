var e=`---
tags: [guide, formation, transistor, relais, cem, es]
---
# Controlar un relé con un botón y un transistor

Traducción de [[Guide-Montage-Relais]].

Material de aprendizaje: alimentación solo con **pila de 9 V**. **Nunca la red eléctrica en los contactos del relé**: 24 V como máximo.

En la aplicación: **Ejemplo relé**, luego **▶ Simular** y mantener el botón.

## 1. Por qué un transistor

La bobina del relé necesita unos 40 mA. Un botón podría cortarla por sí solo, pero la salida de un sensor o de un microcontrolador no. El transistor deja que una corriente pequeña (3,8 mA aquí) controle una grande: el montaje enseña este principio, con un botón en lugar de la salida.

## 2. Componentes

| Ref. | Componente | Entre | Marcado o referencia |
|---|---|---|---|
| V1 | pila de 9 V | + y masa | |
| SW1 | pulsador de 6 × 6 mm | + y R1 | |
| R1 | 2,2 kΩ | pulsador y base de Q1 | rojo, rojo, rojo |
| R2 | 100 kΩ | base y masa | marrón, negro, amarillo |
| Q1 | BC547 | colector a la bobina, emisor a la masa | cara plana hacia ti: C, B, E |
| K1 | relé SRD, **bobina de 9 V** (SRD-09VDC) | + y colector | «09VDC» en la caja |
| D1 | diodo 1N4007 | en los bornes de la bobina, **banda del lado +** | banda = cátodo |
| C1 | 100 nF cerámico | + y masa | «104» |
| R3 | 1 kΩ | contacto NO y LED | marrón, negro, rojo |
| LED1 | verde | cátodo a la masa | patilla larga = ánodo |

El contacto **COM** está unido al +. En reposo, COM toca **NC** (aquí se deja libre). Con el relé activado, COM toca **NO**: el LED se enciende.

**Identificar las patillas del relé con el óhmetro,** con la pila desconectada: las dos patillas que dan unos 225 Ω son la bobina (sin polaridad); de las otras tres, las dos con continuidad en reposo son COM y NC. Para distinguirlas, alimentar la bobina: COM es la que pasa entonces a NO.

## 3. Los cálculos

- Bobina: 9 V / 225 Ω = **40 mA**, muy por debajo de los 100 mA del BC547.
- Corriente de base: (9 − 0,75) / 2200 = **3,8 mA**. Es decir, alrededor de 1/10 de la corriente de la bobina: el transistor está claramente saturado, sea cual sea su ganancia exacta.
- LED: (9 − 2) / 1000 = **7 mA**.
- La pila suministra unos 50 mA con el relé activado: se agota en unas horas de pulsación.

## 4. En la placa de pruebas

1. Pila desconectada.
2. Las patillas del relé no entran en la placa: soldarle cinco cables, o usar un zócalo con cables. La aplicación lo dibuja conectado con cables.
3. Primero el transistor, con la cara plana identificada, luego R1, R2 y el pulsador.
4. D1 **lo más cerca posible de los cables de la bobina**, banda hacia el +. Al revés, pone la pila en cortocircuito en cuanto se pulsa.
5. R3, el LED, C1. Comprobar con **Comparar con el esquema** y luego a ojo: D1, LED, transistor.
6. Conectar la pila. Si el diodo o la pila se calientan, desconectar de inmediato.

## 5. Fabricar la placa

La placa del ejemplo mide 53 × 48 mm, con un plano de masa por debajo.

1. **Comprobar (DRC)** y **Comprobar CEM**.
2. Colocar los componentes reales sobre una impresión a escala 1:1: sobre todo el relé, porque existen otras cajas.
3. **Exportar Gerber** y hacer revisar los archivos al fabricante.

**Polaridades.** La serigrafía marca un «+» junto a V1 y LED1, una doble banda en el lado del cátodo de D1 y el lado plano de Q1. Placa vista desde arriba, como en pantalla:
- V1: + en la pastilla de arriba;
- D1: banda hacia abajo;
- LED1: ánodo a la izquierda;
- Q1 (BC547): cara plana hacia abajo, es decir C, B, E de izquierda a derecha.

### Soldadura
- Orden: resistencias, diodo, pulsador, transistor, condensador, LED, relé, bornera.
- Transistor, diodo y LED: de 2 a 3 s por patilla, no más.
- Relé: sus patillas son gruesas, calentar un poco más hasta que el estaño moje toda la pastilla.
- Antes de la pila: control visual y luego óhmetro entre + y masa (sin cortocircuito).

## 6. CEM: por qué estas elecciones

| Elección | Razón |
|---|---|
| D1 contra la bobina | Al cortar, la bobina produce una sobretensión de varias decenas de voltios, o más, que destruye el transistor. El diodo la cierra en el sitio |
| Bucle D1-bobina corto | Este bucle radia en cada corte: superficie pequeña, pocas perturbaciones |
| R2 base-masa | Con el pulsador suelto, la base no queda al aire: no se activa con una perturbación |
| C1 en la alimentación | Suministra los picos de corriente cerca del montaje |
| Plano de masa continuo | Retornos cortos |
| Pistas de los contactos aparte | Lo que se conmuta en el contacto no debe discurrir junto a la pista de base |

Si el pulsador está al extremo de un cable, añadir de 10 a 100 nF entre base y masa cerca del transistor. Ninguna de estas elecciones demuestra la conformidad: ver [[Guide-CEM-PCB]].

## 7. Averías frecuentes

| Síntoma | Causas que comprobar |
|---|---|
| Sin «clic» | bobina de otra tensión; transistor al revés u otro patillaje; pila débil |
| Clic pero LED apagado | LED al revés; R3 en NC en lugar de NO |
| LED encendido sin pulsar | R3 en NC; transistor en cortocircuito; pulsador montado girado un cuarto de vuelta |
| El diodo o la pila se calientan | D1 al revés. Desconectar |
| El transistor muere tras unas pulsaciones | D1 ausente o cortado |
| El relé zumba | tensión de bobina demasiado baja |

## 8. Controlar un motor después

No alimentar un motor con la pequeña pila de 9 V del montaje. Hacer que lo conmuten los contactos COM y NO, con su propia alimentación (24 V como máximo), un diodo en sus bornes (banda del lado +) y 100 nF contra las patillas del motor.

## 9. La simulación no es el montaje real

La sobretensión al cortar, los rebotes del pulsador y de los contactos y el tiempo de activación (unos 10 ms) no se simulan. Este montaje todavía no se ha probado en real. Ver [[11-Sprint1-Schema-SPICE]].
`;export{e as default};