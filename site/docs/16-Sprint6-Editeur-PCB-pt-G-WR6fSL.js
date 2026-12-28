var e=`---
tags: [sprint, pcb, fabrication, pt]
---
# Sprint 6: editor de circuito impresso

Tradução de [[16-Sprint6-Editeur-PCB]].

Código: \`app/src/core/pcb.ts\` (pegadas, redes, ratsnest, colocação, encaminhamento A*, DRC), \`app/src/ui/Pcb.tsx\`, \`app/src/export/gerber.ts\`, \`app/src/export/kicadpcb.ts\`, teste \`scripts/test-pcb.ts\`.

## O que faz a vista «Circuito impresso»
- Pegadas de furo passante (resistência, condensador, LED, díodo, pilha/bornes). Pastilha de 1,5 mm, furo de 0,8 mm, pista de 0,4 mm, isolamento de 0,2 mm.
- As redes vêm do esquema: o **ratsnest** (traços amarelos) mostra o que falta ligar.
- **Colocar auto**, **Encaminhar auto** (A* numa grelha de 0,635 mm, camada superior e depois inferior), **Traçar** à mão (toque na pastilha / pontos, camada F ou B), mover / rodar, dimensões da placa.
- **DRC**: isolamento, curtos-circuitos, peças fora da placa, ligações não encaminhadas.
- **Exportação Gerber (.zip)**: cobre superior/inferior, máscara, contorno, serigrafia (contornos dos corpos, sem texto) + furação Excellon. **Exportação \`.kicad_pcb\`** para abrir no KiCad.

## Verificado
- Teste interno: colocação + encaminhamento → 0 ligações restantes, DRC limpo; um curto-circuito voluntário é detetado.
- **KiCad 10 (\`kicad-cli\`)**: DRC da placa exportada = 0 erros de isolamento, 0 pastilhas não ligadas (únicos avisos: biblioteca de pegadas «EM» ausente, pois estão incorporadas).
- **Gerber**: os modelos de aberturas, as coordenadas X e as furações são idênticos aos que o KiCad produz para a mesma placa (só a origem Y difere).

## Limites honestos
- Sem planos de massa, sem texto na serigrafia, apenas pastilhas redondas, peças de 2 pinos.
- O encaminhador só faz ângulos retos e pode falhar em placas densas.
- **Mandar o fabricante verificar os Gerber antes de qualquer encomenda** (verificação por um leitor independente: ver abaixo).

## Vias (acrescento)
- Via de 0,8 mm / furo de 0,4 mm. O encaminhador auto usa 2 camadas e coloca uma via quando é preciso (custo elevado: prefere ficar numa camada). No traçado manual, o botão **Via + mudar de camada** coloca uma via no último ponto e muda a camada.
- DRC: via demasiado perto de uma pastilha, de uma pista ou de outra via, via fora da placa, via a ligar duas redes.
- Exportações: vias nas duas camadas de cobre, segunda broca Excellon (0,406 mm), \`(via …)\` no \`.kicad_pcb\`. Máscara de soldadura: vias não abertas (cobertas).
- Verificado: caso de teste com dois obstáculos (muro em cima vertical, muro em baixo horizontal) que impõe uma via; DRC interno limpo e KiCad 10 sem erro de isolamento nem pastilha não ligada na ligação encaminhada (as únicas críticas dizem respeito aos dois «muros» fictícios do teste).
- Falta: vias cegas/enterradas, planos de massa, ângulos de 45°.

## Peças viradas (face B)
Botão «⇋ Virar»: \`views.pcb.flip\`. \`pads()\` aplica o espelho em X antes da rotação; o corpo é desenhado a azul tracejado.
- Gerber: contorno do corpo em \`B_Silkscreen.gbo\` (ficheiro acrescentado só se existir uma peça virada).
- \`.kicad_pcb\`: pegada em \`B.Cu\`, X das pastilhas negativo, ângulo \`(360-r)%360\`, Reference/Value em \`B.SilkS\`/\`B.Fab\`. Convenção verificada pelo DRC do KiCad 10 em 4 rotações (0 pastilhas não ligadas).
- Testes: \`test-pcb-rotated.ts\` (48 placas rodadas ou viradas, 0 erros de DRC); Gerber vs KiCad idêntico (flashes, segmentos, furações); site publicado = hashes locais.
- Limites: componentes de furo passante, logo virar só altera a imagem espelhada e a serigrafia; sem SMD.

## Textos de serigrafia
Cada peça traz o seu nome (R1, LED2…) por cima do corpo, nos Gerber \`F_Silkscreen.gto\` / \`B_Silkscreen.gbo\`. Fonte de traços integrada (A–Z, 0–9, \`. - + /\`), 50 mils de altura, traço de 7 mils, texto sempre horizontal; na face B o texto está em espelho (legível com a placa virada). Teste: o texto B é o espelho exato do texto F.
Limites: sem texto livre nem logótipo; sem deteção de sobreposição com pastilhas vizinhas; acentos não tratados (ignorados); o KiCad não exporta esta camada aqui, logo só comparação visual.

## Plano de massa
Menu «Plano de massa» (—, F.Cu, B.Cu): ativo se o esquema contiver um símbolo de massa. O plano liga todos os pinos da rede de massa: já não há ligações de massa a encaminhar (ratsnest reduzido). Ligação plena (sem térmicos), margem ao bordo 0,5 mm, folga de 0,2 mm à volta do cobre das outras redes.
- Gerber: região \`G36\` do retângulo, folgas em polaridade clara (\`%LPC%\`), depois cobre redesenhado por cima.
- \`.kicad_pcb\`: zona preenchida pelo KiCad (\`connect_pads yes\`, folga de 0,2032 mm).
- DRC: «Massa: X isolada do plano» se um pino de massa estiver rodeado de cobre alheio (preenchimento numa grelha de 10 mils); o encaminhador traça então uma ligação ao plano. O encaminhador evita a face do plano (custo +0,3).
- Verificado: DRC do KiCad 10 com preenchimento de zona = 0 pastilhas não ligadas; cobre rasterizado (passo de 0,05 mm) idêntico ao dos Gerber do KiCad com 0,01–0,02 % de diferença em 3 placas.
- Limites: uma só zona, uma só face, sem térmicos (soldadura manual mais difícil), sem remoção de ilhas de cobre inúteis que o KiCad retira (nenhuma observada), malha do plano não verificada para vias de massa flutuantes.

## Serigrafia: posição dos nomes, textos da face B no KiCad
- \`labelPlacements()\` (gerber.ts): o nome vai por cima do corpo, senão por baixo, à direita, à esquerda; guarda-se a primeira posição que não toque em nenhuma pastilha (margem de 0,15 mm), nem noutro texto da mesma face, e fique dentro da placa. Em 32 placas aleatórias: 106 sobreposições com a colocação fixa, 0 com esta colocação.
- \`.kicad_pcb\`: os textos Reference/Value das peças da face B levam \`(justify mirror)\`; o DRC do KiCad já não assinala «texto não espelhado na face B» (continua «lib_footprint_issues»: as pegadas EM não estão numa biblioteca KiCad).

## Vias flutuantes no plano de massa
Uma via que não toque em nenhum pino nem pista é cobre isolado, mesmo colocada no plano: o plano afasta-se 0,2 mm dela (folga na face do plano, como o KiCad), logo **não** é uma via de costura de massa. Uma via colocada sobre um pino ou pista de massa faz parte do plano.
Verificado (placa de 20 peças das quais 12 viradas, 8 vias flutuantes): DRC EM sem erros, DRC do KiCad 10 com preenchimento de zona = 0 pastilhas não ligadas, cobre dos planos idêntico ao do KiCad com 0,01 % de diferença, 49 furações dos dois lados, site publicado = Gerber locais (8/8 pegadas). Teste automático: \`scripts/test-pcb-plane.ts\`.
Limite: sem via de costura automática.

## Via de massa
Botão **⏚ Via de massa** (ativo se um plano estiver escolhido): cada toque coloca uma via \`gnd\`, ligada ao plano (sem folga à sua volta, rede de massa no \`.kicad_pcb\`). Colocação recusada sobre uma pastilha ou outra via. DRC: «Massa: via N isolada do plano de massa» se estiver fechada fora do plano.
Verificado: \`test-pcb-plane.ts\`; 3 placas (82 a 130 vias de massa) no DRC do KiCad 10 = 0 elementos não ligados, sem erros; ensaio no navegador.
Numa só face, estas vias não cosem nada (o KiCad avisa \`via_dangling\`): escolher o plano nas duas faces.

## Plano de massa nas duas faces
Menu «Plano de massa»: **F.Cu + B.Cu**. As vias de massa cosem então os dois planos; o encaminhador mantém os sinais de preferência em F.Cu. O Gerber retira as ilhas de cobre flutuantes (também para um plano simples).
Verificado: 30 placas encaminhadas sem erros; 4 placas no DRC do KiCad 10 = 0 erros, 0 elementos não ligados; cobre dos Gerber a menos de 0,5 % do do KiCad nas duas faces; ensaio no navegador.
Limites: sem costura automática; sem alívios térmicos (uma pastilha de massa toca agora no plano dos dois lados, soldadura mais difícil); preenchimento numa grelha de 10 mils.

## Costura automática
Botão **⁙ Costura auto** (plano **F.Cu + B.Cu** necessário): \`stitchVias()\` coloca uma via de massa a cada 5 mm (abaixo de λ/20 até 1 GHz em FR4), afastada de qualquer pastilha, pista e via, e depois retira as que não chegariam ao plano. Voltar a executar substitui a costura; o encaminhador auto retira-a e volta a colocá-la; sair do plano de dupla face elimina-a.
Verificado: \`test-pcb-plane.ts\`; 3 placas (98 a 160 vias) no DRC do KiCad 10 = 0 erros, 0 elementos não ligados, nenhum \`via_dangling\`; ensaio no navegador.
Limites: passo fixo, sem densificação à volta dos circuitos nem ao longo do bordo para lá da grelha; um traçado manual sobre uma via de costura é assinalado pelo DRC (voltar a executar a costura).

## Alívios térmicos
Toda a pastilha de massa ligada a um plano fica-o por **4 raios** de 0,5 mm separados por uma fenda de 0,25 mm (ecrã, Gerber, \`.kicad_pcb\`); as vias de massa continuam plenas. O encaminhador evita passar perto destas pastilhas e o DRC assinala um alívio com menos de 2 raios numa face (regra \`starved_thermal\` do KiCad). Esta secção substitui os limites «sem alívios térmicos» acima.
Verificado: 36 placas (plano F, B, F+B) no DRC do KiCad 10 = 0 erros fora da biblioteca de pegadas; cobre dos Gerber a menos de 0,5 % do do KiCad (14 camadas comparadas); \`test-pcb-plane.ts\`.
Limites: dimensões fixas, sem escolha de ligação plena; a contagem dos raios faz-se numa grelha de 10 mils.

## Conector de 4 pinos e DIP-8
Esquema, circuito impresso, Gerber, furação e exportações KiCad. Barra de pinos com passo de 2,54 mm furada a **1 mm** (as outras pastilhas ficam a 0,8 mm); DIP-8 com filas de 7,62 mm; marca do pino 1 na serigrafia. Esta secção substitui o limite «peças de 2 pinos».
Exportação \`.kicad_sch\`: assim que um circuito ou um conector está presente (ou uma peça foi movida depois da ligação), as ligações são escritas como **etiquetas** e não como fios, para evitar curtos-circuitos e ligações perdidas.
Verificado: \`test-multi.ts\`; netlist relida pelo KiCad 10 idêntica ao esquema; 32 placas no DRC do KiCad 10 (único alerta: a ligação não encaminhada abaixo); cobre dos Gerber a menos de 0,3 % do do KiCad; ensaio no navegador.
Limites: o circuito integrado não é simulado (breadboard: ver [[15-Sprint5-Plaque-et-Accueil-3D]]); disposição genérica 1 a 8 (sem nomes de pinos nem outros tamanhos); no ecrã, um fio do esquema pode passar por cima de um encapsulamento; o encaminhador não desfaz uma pista colocada (1 ligação não encaminhada em 32 placas de ensaio, assinalada pelo DRC).

## Verificações CEM
Botão **Verificar CEM** (\`core/cem.ts\`, teste \`scripts/test-cem.ts\`), separado do DRC. Alertas:
- sem massa ou sem plano de massa;
- DIP-8: desacoplamento (10 nF a 1 µF para a massa) ausente ou a mais de 10 mm; pinos de alimentação conhecidos para os modelos com nome; no modelo genérico, identificados apenas se uma pilha lhes estiver ligada, caso contrário basta um desacoplamento junto de um pino qualquer;
- conector: sem pino de massa, sinal sem condensador nem díodo para a massa a menos de 10 mm;
- planos nas duas faces: nenhuma via de massa, ou via de sinal sem via de massa a menos de 3,8 mm.

Limites: distâncias medidas em linha reta (não ao longo das pistas); um díodo comum conta como proteção (um TVS não é distinguido); nem comprimento de pista, nem malhas, nem fendas do plano. Não prova a conformidade.

## Modelos de circuitos DIP-8
Menu «Valor» do DIP-8: genérico, **NE555, LM358, LM741, ATtiny85** (\`ICS\` em \`core/library.ts\`). Os pinos são nomeados no esquema. A verificação CEM confirma a alimentação, a massa (555, ATtiny85) e o desacoplamento; num amplificador operacional de dupla alimentação, também o pino V−. Esta secção substitui o limite «sem nomes de pinos».
Limites: o circuito continua a não ser simulado; sem nomes na placa nem no símbolo KiCad exportado (só o valor); sem outros tamanhos de encapsulamento.

## Botão de pressão
Botão de pressão de 6 × 6 mm (pinos a 6,5 × 4,5 mm, furo de 1,1 mm), ligados dois a dois no encapsulamento. Manter o dedo ou o rato sobre ele durante a simulação (esquema e breadboard). Na breadboard fica a cavalo sobre o rasgo; na placa, as duas pastilhas de cada terminal são encaminhadas. Teste \`scripts/test-button.ts\`; 8 orientações no DRC do KiCad 10 = 0 pastilhas não ligadas (único aviso: biblioteca de pegadas).
Limites: sem acionamento pelo teclado; sem interruptor de posição fixa; sem ressaltos simulados; «Traçar» considera-o aberto; verificar a pegada com o botão real antes do fabrico.
CEM: um botão ligado por cabo ou acessível à mão recebe descargas e interferências: prever uma resistência de pull e um condensador (10 a 100 nF) junto da entrada.

## Verificação dos Gerber por um leitor independente (gerbonara 1.6.3)
Placas: exemplo NE555, exemplo do relé e relé com planos nas duas faces, 89 vias de costura e uma peça virada.
- Camadas e furações reconhecidas a partir dos nomes dos ficheiros.
- Teste elétrico apenas a partir dos Gerber e Excellon: 0 cortes, 0 curtos-circuitos, nenhum desvio entre redes abaixo de 0,15 mm. O teste deteta efetivamente uma falha introduzida de propósito.
- Comparação com os ficheiros do KiCad 10: todas as furações concordam (24, 26, 115); cobre idêntico exceto minúsculas pontas dos planos (menos de 0,15 mm de largura).
- Máscara de soldadura: abertura mais larga do que a do KiCad (0,1 mm de margem por lado contra 0), escolha normal.
- Corrigido: o contorno do relé na serigrafia invadia a pastilha COM.
- O leitor assinala «G90 depois do fim do cabeçalho» no ficheiro de furação, tal como no do KiCad: sem efeito.
- Falta: nenhuma placa realmente fabricada; a pré-visualização do fabricante continua por verificar antes da encomenda.

## Marcas de polaridade
\`polarity()\` (pcb.ts), no ecrã, nos Gerber e no \`.kicad_pcb\`: banda dupla do lado do cátodo do díodo; «+» do lado do ânodo do LED e do lado + da pilha; «+» num condensador de pelo menos 1 µF com exatamente um pino à massa (o + é o outro).
Limites: o esquema não tem condensador polarizado: um eletrolítico entre dois pontos fora da massa não é marcado, e um condensador não polarizado de 1 µF ou mais para a massa recebe um «+» sem sentido. Teste: \`test-polarity.ts\`.
`;export{e as default};