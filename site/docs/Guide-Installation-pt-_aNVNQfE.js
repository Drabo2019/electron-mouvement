var e=`---
tags: [guide, pt]
---
# Guia de instalação

Tradução de [[Guide-Installation]].

O Electro-Labor é uma aplicação web instalável (PWA): um só código para PC, Android e iPhone. Para as versões Android (APK/AAB) e iOS (TestFlight), ver [[Guide-Publication-Stores]].

> Endereço da aplicação: **a preencher** (ainda não existe alojamento público, ver a parte C).

## A. Instalar num aparelho

### Android (Chrome)
1. Abrir o endereço da aplicação no Chrome.
2. Menu ⋮ ▸ **Instalar aplicação** (ou **Adicionar ao ecrã principal**).
3. O ícone aparece no ecrã principal; a aplicação abre sem barra de endereço.

### iPhone / iPad (apenas Safari)
1. Abrir o endereço no **Safari** (não no Chrome).
2. Botão Partilhar ▸ **Adicionar ao ecrã principal**.
3. Limites: sem porta USB a partir do navegador; ver D.

### PC (Chrome ou Edge)
Ícone de instalação na barra de endereço, ou menu ▸ **Instalar Electro-Labor**. O Firefox e o Safari de secretária abrem a aplicação mas não a apresentam como instalada.

## B. Modo offline e atualizações
- Depois da primeira visita, a aplicação funciona sem ligação. O MicroPython (emulação) e o catálogo de chips são descarregados na primeira utilização e depois guardados.
- Uma nova versão é detetada automaticamente; uma faixa propõe recarregar.
- **Modo leve (⚡)**: sem animações; o ecrã inicial mostra um ESP32 plano em vez da cena 3D. Ativa-se sozinho se o aparelho tiver 2 GB de memória ou menos, 2 núcleos ou menos, ou se a poupança de dados estiver ativa. O botão ⚡ tem a última palavra e a sua escolha é guardada.
- **Plugins**: *Módulos ▸ Importar .empack* (sem internet).

## C. Alojar a aplicação (para quem a publica)
Uma PWA exige **HTTPS** (exceto em \`localhost\`) e alojamento de ficheiros estáticos.
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64   # --os necessário se o seu npm estiver configurado com os=linux
npm run build                       # produz app/dist; falha se o carregamento inicial passar de 300 KB gz
\`\`\`
Colocar o conteúdo de \`app/dist\` na raiz de um alojamento estático (o build usa caminhos relativos: uma subpasta também serve). O repositório \`Drabo2019/Hardware-Tools\` é **privado**: a página pública ainda não foi escolhida.

Verificar depois de publicar:
- \`manifest.webmanifest\` responde, com os ícones 192, 512 e maskable;
- o convite «Instalar» aparece no Android;
- a aplicação abre em modo avião depois de uma primeira visita.

## D. Material
| Aparelho | Placa por USB | Placa por Bluetooth |
|---|---|---|
| PC Chrome / Edge | sim (Web Serial) | sim (Web Bluetooth, serviço NUS) |
| Android Chrome | sim, com cabo USB OTG | sim |
| iPhone / iPad | não | não a partir do Safari (ver [[Guide-Publication-Stores]]) |
| Firefox, Safari de secretária | não | não |

- Cabo: um cabo «só carga» não transmite dados (causa n.º 1 de placa não detetada).
- Controladores Windows: CH340 ou CP210x consoante a placa.
- «Zugriff verweigert» / porta ocupada: fechar qualquer outro separador ou programa ligado à placa e, se preciso, voltar a ligar o USB.

## E. Desenvolver
\`\`\`powershell
cd app
npm install --os=win32 --cpu=x64
npm run dev      # servidor de desenvolvimento
npm test         # toda a lógica (simulação, importação/exportação, placas, emulação)
npm run build    # build + orçamento de peso
\`\`\`
Requisito: Node ≥ 20.

## F. Documentação (Obsidian)
Instalar o Obsidian, **Abrir pasta como cofre** → \`Hardware-Tools/vault\`.
`;export{e as default};