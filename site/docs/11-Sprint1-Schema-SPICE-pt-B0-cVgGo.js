var e=`---
tags: [sprint, simulation, pt]
---
# Sprint 1: esquema + simulação

Tradução de [[11-Sprint1-Schema-SPICE]].

Código: \`app/src/sim/\` (netlist, solucionador, exportação), \`app/src/core/library.ts\`, \`app/src/ui/Editor.tsx\`.

## Escolha técnica: solucionador próprio em vez de ngspice WASM
- ~150 linhas de TypeScript, ~2 KB gz, sem ligação, instantâneo. O ngspice WASM (>1 MB) continua a ser um plugin posterior para casos avançados (transístores, AC).
- **Método**: análise nodal modificada (MNA), eliminação de Gauss, Newton com limitação de tensão para LED/díodos, Euler implícito para os condensadores.
- **Peças**: resistência, condensador, LED (cor → Vf), díodo, fonte DC, massa.
- **Exportação \`.cir\`**: legível por ngspice, LTspice, KiCad.

## Verificado (scripts/test-sim.ts)
Divisor de 9 V (6 V), LED + 470 Ω (14,9 mA, Vf ≈ 2 V), díodo inverso (≈ 0 A), RC transitório (63 % em τ), LED sem resistência (aviso), exportação SPICE, alias de pinos vindos de outros ficheiros.

## Editor
Colocar, mover (grelha de 100 mils), rodar, apagar, desfazer (50 níveis), traçar fios pino a pino, modificar valores, simulação em direto (tensões nos pinos, LED que se acende, correntes, avisos), curva transitória com ponta de prova.

## Limites conhecidos
Sem transístor (exceto NPN, ver abaixo)/amplificador operacional/bobina/AC; apenas fontes DC; sem zoom/deslocamento; em \`.dez\` externos só as peças da biblioteca são simuladas; precisão do Euler implícito ~1 %.

Seguinte: [[05-Materiel-et-protocoles]] (sprint 2).

## NE555 simulado (modelo simplificado)
Um DIP-8 do modelo **NE555** é simulado; o LED pisca com **▶ Simular** (esquema e breadboard), em tempo real, em passos de 1 ms.
Modelo: divisor 3 × 5 kΩ (CTRL a 2/3), báscula TRIG < 1/3, THR > 2/3, RESET < 0,7 V; saída = 100 Ω para VCC ou 10 Ω para a massa; descarga = 10 Ω.
Exemplo astável: R2 10 kΩ (VCC–DIS), R3 47 kΩ (DIS–THR/TRIG), C 10 µF (THR–massa), RST a VCC → período 0,72 s.
Limites: saída alta mais otimista do que o componente real, sem consumo próprio nem tempo de comutação, sem exportação SPICE do 555; acima de cerca de 50 Hz a animação não é fiável (usar «Traçar» com uma duração adequada). Um RST no ar é considerado inativo (ligar a VCC na realidade). CEM: 100 nF entre VCC e massa o mais perto possível, 10 nF em CTRL.

## Exemplo «pisca-pisca NE555»
Botão **Exemplo NE555** (\`core/sample555.ts\`, teste \`scripts/test-sample555.ts\`): esquema, breadboard e circuito impresso (53 × 41 mm, plano de massa B.Cu) já prontos. C2 100 nF o mais perto possível das alimentações, C3 10 nF em CTRL. O teste verifica o piscar (esquema e breadboard), a breadboard conforme, DRC e CEM sem alerta.
O esquema passa a manter os cotovelos guardados dos fios enquanto as peças não se tiverem movido.

## Transístor NPN
Peça **Transístor NPN** (BC547, 2N3904, PN2222A): esquema, simulação, breadboard, circuito impresso, Gerber, exportações SPICE e KiCad, importação KiCad. Esta secção substitui o limite «sem transístor» acima.
- **Disposição dos pinos** (face plana para si, pernas 1 a 3): BC547 = C B E; 2N3904 e PN2222A = E B C. Um erro de modelo inverte coletor e emissor: ler a marcação do componente. O **P2N2222A** é C B E: escolher BC547 para essa disposição.
- **Modelo**: Ebers-Moll, ganho 200 para os três. O ganho real varia de exemplar para exemplar (cerca de 100 a 600): em comutação, calcular a resistência de base com um ganho de 10.
- Avisos: mais de 20 mA na base, ou coletor acima do máximo (100 / 200 / 600 mA).
- Pegada TO-92 com as pernas afastadas 2,54 mm; o traço da serigrafia é o lado plano.
- **CEM e proteção**: resistência de base junto ao transístor; resistência base-emissor (100 kΩ) para que fique bloqueado quando a entrada está no ar; para um relé ou um motor, díodo de roda livre aos terminais da carga, o mais perto possível, e malha de corrente curta para a massa.
- Verificado: \`test-npn.ts\`; KiCad 10 em 24 placas (3 modelos, 8 orientações): netlists de esquema e de placa idênticas, DRC sem outro aviso além da biblioteca de pegadas; ensaio no navegador.
- Limites: sem PNP nem MOSFET; sem capacidades internas nem tempos de comutação; nenhuma montagem real experimentada; a importação EasyEDA ignora os transístores; a verificação CEM não verifica o díodo de roda livre.

## Motor e relé
Peças **Motor CC** (resistência do enrolamento, 100 Ω por defeito) e **Relé** (SRD de um inversor, bobina de 5, 9 ou 12 V: 70, 225, 400 Ω).
- Relé simulado: atrai a 75 % da tensão nominal, larga abaixo de 10 %; aviso se a bobina estiver subalimentada ou sobrecarregada.
- Placa: pegada do relé com as cotas da biblioteca KiCad (pastilhas de 2,5 mm, furo de 1,3 mm); o motor fica fora da placa, dois bornes com passo de 5,08 mm furados a 1 mm.
- Breadboard: os pinos do relé não estão ao passo de 2,54 mm, é desenhado ligado por 5 fios.
- **Verificar CEM**: díodo de roda livre ausente, ao contrário ou a mais de 10 mm da bobina ou do motor; condensador de 100 nF ausente dos terminais do motor.
- **Segurança**: contactos do relé em muito baixa tensão (24 V no máximo). Os isolamentos da placa (0,2 mm) não permitem a rede elétrica.
- Verificado: \`test-loads.ts\`; KiCad 10 em 10 placas (com e sem planos, preenchimento das zonas): netlists idênticas, sem erros; ensaio no navegador.
- Limites: sem indutância (a sobretensão ao cortar não é simulada), nem corrente de arranque ou de bloqueio do motor; um relé de auto-retenção não é simulado em contínuo; contactos não exportados para SPICE; a polaridade do díodo não é avaliada se o lado + não puder ser deduzido; nenhuma montagem real experimentada.

## Exemplo «relé»
Botão **Exemplo do relé** (\`core/sampleRelay.ts\`, teste \`scripts/test-sample-relay.ts\`): botão, BC547, relé de 9 V, díodo de roda livre e LED no contacto NO; placa de 53 × 48 mm, plano B.Cu. Guia: [[Guide-Montage-Relais]].
`;export{e as default};