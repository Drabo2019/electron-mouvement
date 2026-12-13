---
tags: [guide, es]
---
# Guía de uso (objetivo)

Traducción de [[Guide-Utilisation]].

1. **Crear**: *Nuevo* ▸ elegir una plantilla (LED, 555, Arduino, solar).
2. **Colocar**: *Piezas* ▸ tocar una pieza ▸ tocar la cuadrícula. Pellizcar para ampliar.
3. **Cablear**: arrastrar de un pin a otro. Cables rojos = +, negros = masa.
4. **Simular**: ▶; los LED se encienden, el multímetro virtual muestra V/A. Las *specs* ✓/✗ se actualizan.
5. **Vistas**: Placa de pruebas ⇄ Esquema ⇄ PCB ⇄ 3D (vinculadas).
6. **Hardware**: *Conectar* ▸ Serie / BLE / SCPI ▸ elegir el dispositivo ▸ *Medir* o *Cargar programa*.
7. **Exportar**: `.em`, `.dez`, KiCad, Gerber, BOM, PDF.
8. **Compartir**: archivo, Bluetooth, QR.
9. **Ajustes**: tema, idioma, modo de ahorro de datos, unidades IEC/ANSI.

## Atajos
`Espacio` simular · `R` girar · `W` cable · `Supr` borrar · `Ctrl+Z/Y` deshacer/rehacer · `Ctrl+S` guardar.

## Solución de problemas
| Síntoma | Causa probable | Solución |
|---|---|---|
| Placa no detectada | cable solo de carga / controlador | otro cable, instalar CH340/CP210x |
| El iPhone no ve la placa | sin USB web en iOS | pasarela BLE/Wi-Fi |
| Aplicación lenta | teléfono modesto | activar *Ahorro de datos* |
