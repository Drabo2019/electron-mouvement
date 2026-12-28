var e=`---
tags: [sprint, pt]
---
# A bancada (reformulação da oficina)

Tradução de [[17-Etabli]].

Inspirada em dois sites, sem reutilizar o seu código nem as suas imagens:
- designElectronics (MIT, já creditado): três vistas em separadores, gaveta de peças com pesquisa, inspetor;
- Robotics Lab (licença desconhecida, apenas ideias): a montagem guiada, um passo de cada vez.

## O que mudou
- Bancada em ecrã inteiro: barra de ferramentas, gaveta de peças desenhadas (pesquisa, categorias), desenho, painel lateral.
- Cartão «Próximo passo» (\`core/steps.ts\`, teste \`test-steps.ts\`): diz o que fazer e fá-lo com um clique.
- Zoom (botões, roda, pinça com dois dedos) e deslocamento arrastando o fundo. Teste: \`test-zoom.ts\`.
- Montagem guardada no aparelho; «Montagem anterior» depois de abrir um exemplo ou um ficheiro.
- Título e notas da montagem; «Nova montagem».
- Atalhos: Supr, Ctrl+Z, R.
- Telemóvel: barras deslizantes, desenho em primeiro, gaveta em faixa.

## Missões guiadas
Menu «Missões»: acender um LED, comandá-lo por um botão, montá-lo na breadboard, desenhar a placa, transístor como interruptor, relé, pisca-pisca NE555. Uma pergunta no fim de cada uma.
- \`core/missions.ts\`: cada passo é verificado no circuito (redes, simulação, breadboard, DRC), seja qual for a maneira de o fazer. Teste: \`test-missions.ts\`.
- Progresso e «Montagem anterior» guardados no aparelho.
- Textos das missões apenas em francês.
- As três últimas ensinam também a CEM: resistência de pull na base, díodo de roda livre, desacoplamento do 555 (já colocado no início).
- NE555: conseguido se o LED piscar a um ritmo visível, quaisquer que sejam os valores escolhidos.

## Ainda não feito (visto nos sites de referência)
- Placas Arduino / ESP32 na bancada, com código executado no simulador.
- Mais peças (referência: 178).
- Nomes de peças e alertas ainda em francês seja qual for o idioma; o árabe e o suaíli recorrem ao inglês para os novos textos.
`;export{e as default};