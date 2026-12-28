var e=`---
tags: [design, marque, es]
---
# Diseño y marca

Traducción de [[08-Design-et-Marque]].

Nombre: **Electro-Labor** (doble sentido: desplazamiento de los electrones y movimiento colectivo).

## Icono
\`brand/icon.svg\`: cuadrado redondeado con degradado *Cobre → Magenta*, chip electrónico sobre fondo nocturno, pistas turquesa en forma de árbol (guiño al baobab), rayo dorado en el centro. Legible a 48 px, adaptable (icono adaptativo de Android, iOS 1024 px).

## Paleta (tokens)
| Token | Claro | Oscuro |
|---|---|---|
| \`--bg\` | #FFF8EF (arena) | #0B0F1A (noche) |
| \`--surface\` | #FFFFFF | #141B2D |
| \`--text\` | #1B1B2F | #EAF0FF |
| \`--primary\` (cobre) | #FF6B2C | #FF8A4C |
| \`--accent\` (turquesa) | #00B8A9 | #19E3D1 |
| \`--spark\` (oro) | #FFC21A | #FFD54A |
| \`--magenta\` | #D6246E | #FF4D8D |
| \`--ok\` / \`--warn\` / \`--err\` | #1F9D55 / #C77D00 / #D33 | ídem, más claros |

Contraste del texto ≥ 4,5:1 (AA). Modo oscuro = automático (\`prefers-color-scheme\`) + interruptor manual.

## Idiomas (v1)
Français, English, Português, العربية (RTL), Kiswahili. v2: Hausa, Wolof, Yorùbá, Lingala, amárico.
- Archivos \`fr.json\`… ≈ 8 KB cada uno, cargados bajo demanda.
- Cadenas sin concatenación, plurales mediante \`Intl.PluralRules\`, números/unidades mediante \`Intl\`, disposiciones lógicas de CSS (\`margin-inline\`) para el RTL.

## Movimiento y tono
Microanimaciones cortas (corriente que circula por los cables, LED que se enciende), desactivadas por \`prefers-reduced-motion\` y por el modo de ahorro de datos.

## Símbolos
CEI/IEC (rectángulo para la resistencia) **por defecto**, norma de los programas francófonos; ANSI (zigzag) opcional en la cabecera. Los componentes y valores (E12/E24, 1N4148, 2N2222…) son internacionales; solo cambian los símbolos.
`;export{e as default};