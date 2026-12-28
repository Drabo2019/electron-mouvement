var e=`---
tags: [legal, es]
---
# Licencias y derechos (verificado el 2026-12-06 mediante la API de GitHub)

Traducción de [[01-Licences-et-droits]].

## designElectronics — rORrEtboLt/designElectronics
| Elemento | Constatación | Consecuencia |
|---|---|---|
| Código | **MIT**, © 2026 Nesara Hippla (GitHub muestra «Other/NOASSERTION» porque el archivo añade una frase sobre las fuentes, pero el texto es MIT estándar) | Usar, modificar, fusionar, **publicar, vender**, incluso en código cerrado. **Obligación: conservar el aviso de copyright + el texto MIT.** |
| Fuentes (Lato, Source Code Pro) | SIL OFL 1.1 | Redistribuibles/incorporables; no venderlas solas; no cambiarles el nombre «Reserved Font Name» |
| FreeType y bibliotecas de terceros | Listadas en \`THIRD_PARTY_NOTICES.md\` | Incluir los avisos en nuestra pantalla «Licencias» |
| \`CLA.md\` | Se aplica **solo si se contribuye al origen** (cesión de licencia ampliada al mantenedor, incluso propietaria) | Un fork privado/público no se ve afectado. Contribuir al origen solo si se acepta ese CLA. |
| Marca/nombre «designElectronics» | Sin licencia de marca | Renombrar nuestro producto (Electro-Labor) y escribir «basado en designElectronics» en Acerca de |
| Donaciones/patrocinio Treant Labs | Fuera de la licencia | No reutilizar sus enlaces/logotipos |

**Veredicto: SÍ, tenemos derecho a adaptarlo y mejorarlo** (MIT), con atribución. Recomendado: pedir un acuerdo cortés al autor si se quiere una colaboración.

## Robotics Lab — robotics-lab-app.vercel.app
- Ningún repositorio ni \`LICENSE\` accesible (404). Pila: three.js (MIT) + JS vanilla, ~59 KB de \`app.js\`.
- **Ninguna licencia = todos los derechos reservados.** Nos inspiramos en las *ideas* (8 placas 3D, desmontaje/ensamblaje, misiones guiadas, cuestionario, comparativa) pero **no copiamos ni código, ni modelos 3D, ni textos**. Se recrea con three.js (MIT) y nuestros propios modelos.
- Acción: escribir al autor para pedir una licencia/colaboración.

## Vídeo de YouTube f_xyAkqJ1gE
- «These Websites are Goldmines for Electronics Engineers» (canal ToP Projects Compilation). Solo eran legibles los metadatos (sin transcripción). Sirve como lista de sitios; cada uno deberá verificarse por separado (licencia/API).

## Reglas internas
1. Todo componente de terceros → una línea en \`THIRD_PARTY_NOTICES\` d'Electro-Labor.
2. Preferir MIT/Apache/BSD/OFL. Evitar GPL en el binario distribuido (KiCad = GPL: usar sus **formatos**, no su código; ngspice es BSD-3 ✓).
3. Formatos propietarios (Altium): usar solo las exportaciones documentadas/abiertas.
`;export{e as default};