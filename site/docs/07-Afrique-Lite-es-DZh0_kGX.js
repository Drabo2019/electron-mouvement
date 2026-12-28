var e=`---
tags: [afrique, performance, formation, es]
---
# Africa-Lite: diseño para conexiones débiles

Traducción de [[07-Afrique-Lite]].

## Presupuestos (medidos en CI)
| Elemento | Presupuesto |
|---|---|
| Primera carga (HTML+JS+CSS, gzip/brotli) | **≤ 300 KB** |
| Cada plugin | ≤ 1,5 MB |
| Paquete de piezas básicas (resistencias, LED, 555, Arduino…) | ≤ 200 KB |
| APK de Android (solo el shell) | ≤ 8 MB |
| Memoria | funciona en Android 8 / 2 GB de RAM |

## Tácticas
1. **PWA sin conexión**: service worker, todo funciona sin red tras la primera visita.
2. **Cero CDN, cero fuentes web remotas**: fuentes del sistema + subconjuntos OFL (latino, árabe) incluidos.
3. **Modo de ahorro de datos**: desactiva 3D, vídeos, animaciones; iconos SVG; imágenes WebP/AVIF.
4. **Distribución sin internet**: plugins/lecciones/paquetes \`.empack\` compartidos por USB, Bluetooth, Nearby Share, o **QR** para circuitos pequeños.
5. **Sincronización oportunista**: cola de espera, reanudación de las descargas por trozos.
6. **Consumo de batería**: animación a 30 fps, ningún bucle inútil, tema oscuro OLED real (#000).
7. **Precios locales**: BOM en XOF/NGN/KES/GHS/MAD…, catálogo de piezas *disponibles en los mercados locales* (introducido/editado por la comunidad).

## Pedagogía (formaciones)
- **Modo formador**: un proyecto «modelo» + comprobaciones automáticas (specs vivas); el alumno ve ✓/✗ en directo.
- **Itinerario**: LED → resistencias → 555 → Arduino → sensores → solar → IoT.
- **Kits África**: cargador solar, lámpara LED, detector de humedad del suelo, alarma, contador de energía, relé GSM.
- **Modo aula**: exportaciones de las prácticas a PDF, cuestionarios sin conexión, puntuaciones locales.
- **Idiomas**: ver [[08-Design-et-Marque]].
- Contenido de las lecciones con licencia abierta (CC BY-SA) para que otros formadores lo adapten.

Ver [[09-Roadmap]].
`;export{e as default};