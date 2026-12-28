var e=`---
tags: [afrique, performance, formation, pt]
---
# África-Lite: conceção para ligações fracas

Tradução de [[07-Afrique-Lite]].

## Orçamentos (medidos em CI)
| Elemento | Orçamento |
|---|---|
| Primeiro carregamento (HTML+JS+CSS, gzip/brotli) | **≤ 300 KB** |
| Cada plugin | ≤ 1,5 MB |
| Pacote de peças de base (resistências, LED, 555, Arduino…) | ≤ 200 KB |
| APK Android (só a casca) | ≤ 8 MB |
| Memória | corre em Android 8 / 2 GB de RAM |

## Táticas
1. **PWA sem ligação**: service worker, tudo funciona sem rede após a 1.ª visita.
2. **Zero CDN, zero tipos de letra web remotos**: tipos de letra do sistema + subconjuntos OFL incorporados (latino, árabe).
3. **Modo de poupança de dados**: desativa 3D, vídeos, animações; ícones SVG; imagens WebP/AVIF.
4. **Distribuição sem internet**: plugins/lições/pacotes \`.empack\` partilhados por USB, Bluetooth, Nearby Share, ou **QR** para pequenos circuitos.
5. **Sincronização oportunista**: fila de espera, transferências retomadas por partes.
6. **Consumo de bateria**: animação a 30 fps, sem ciclos inúteis, tema escuro OLED verdadeiro (#000).
7. **Preços locais**: BOM em XOF/NGN/KES/GHS/MAD…, catálogo de peças *disponíveis nos mercados locais* (introduzido/editado pela comunidade).

## Pedagogia (formações)
- **Modo formador**: um projeto «modelo» + verificações automáticas (especificações vivas); o aluno vê ✓/✗ em direto.
- **Percurso**: LED → resistências → 555 → Arduino → sensores → solar → IoT.
- **Kits África**: carregador solar, candeeiro LED, detetor de humidade do solo, alarme, contador de energia, relé GSM.
- **Modo turma**: exportações PDF das aulas práticas, questionários sem ligação, pontuações locais.
- **Idiomas**: ver [[08-Design-et-Marque]].
- Conteúdo das lições sob licença aberta (CC BY-SA) para que outros formadores o adaptem.

Ver [[09-Roadmap]].
`;export{e as default};