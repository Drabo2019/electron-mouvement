var e=`---
tags: [ia, communaute, es]
---
# IA de ayuda y publicación comunitaria

Traducción de [[10-IA-et-Communaute]].

Código: \`app/src/ai/assistant.ts\`, \`app/src/community/pack.ts\`, paneles \`app/src/ui/\`.

## Asistente de IA (plugin opcional, ~2 KB gz)
- **3 modos**: sin conexión (comprobaciones locales, ningún dato enviado), Anthropic (clave del usuario), endpoint compatible personalizado (proxy de la escuela, servidor local).
- **Agente con herramientas** (vocabulario del futuro MCP): \`add_part\`, \`connect\`, \`review\`. Bucle limitado a 8 turnos, 200 piezas como máximo.
- **Útil sin conexión**: \`review()\` detecta LED sin resistencia, piezas sin conectar, ausencia de alimentación; \`ledResistor()\` calcula R.
- **Seguridad**: clave guardada en el \`localStorage\` del dispositivo, nunca en un proyecto ni en un paquete; aviso «la IA puede equivocarse»; el prompt del sistema se niega a ayudar a montar la red de 230 V sin supervisión.
- El circuito enviado al modelo es un resumen (piezas, valores, cables), no el archivo completo.
- Por prever: proxy compartido para las escuelas (cuota, sin clave del lado del alumno); modelo local ligero (WebLLM) como plugin opcional grande.

## Publicación comunitaria
- Un proyecto = un archivo \`.emproject.json\`: metadatos (título, autor, licencia, idioma, nivel, palabras clave, **aiAssisted**), explicación, circuito, **SHA-256** de integridad.
- Licencias propuestas: CC-BY-SA-4.0 (por defecto), CC-BY-4.0, CC0, MIT.
- Confirmación explícita antes de la creación (el paquete contiene nombre + circuito).
- **Importación segura**: no se ejecuta nada; avisos si el contenido se modificó, lleva un programa incorporado (Arduino/ESP32) o se creó con IA.
- Compartir: USB, Bluetooth, mensajería. Más adelante: índice comunitario estático (repositorio Git) y QR.
- Moderación por prever para un índice público: revisión humana, denuncia, ningún paquete con programa sin relectura.

Ver [[04-Architecture]], [[07-Afrique-Lite]].
`;export{e as default};