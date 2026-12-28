var e=`---
tags: [guide, formation, transistor, relais, cem, pt]
---
# Comandar um relé com um botão e um transístor

Tradução de [[Guide-Montage-Relais]].

Material de aprendizagem: alimentação apenas por **pilha de 9 V**. **Nunca ligar a rede elétrica aos contactos do relé**: 24 V no máximo.

Na aplicação: **Exemplo do relé**, depois **▶ Simular** e manter o botão premido.

## 1. Porquê um transístor

A bobina do relé pede cerca de 40 mA. Um botão poderia cortá-la sozinho, mas a saída de um sensor ou de um microcontrolador não pode. O transístor deixa uma corrente pequena (3,8 mA aqui) comandar uma grande: a montagem ensina este princípio, com um botão no lugar da saída.

## 2. Componentes

| Ref. | Componente | Entre | Marcação ou referência |
|---|---|---|---|
| V1 | pilha de 9 V | + e massa | |
| SW1 | botão de pressão 6 × 6 mm | + e R1 | |
| R1 | 2,2 kΩ | botão e base de Q1 | vermelho, vermelho, vermelho |
| R2 | 100 kΩ | base e massa | castanho, preto, amarelo |
| Q1 | BC547 | coletor à bobina, emissor à massa | face plana para si: C, B, E |
| K1 | relé SRD, **bobina de 9 V** (SRD-09VDC) | + e coletor | «09VDC» na caixa |
| D1 | díodo 1N4007 | aos terminais da bobina, **risca do lado +** | risca = cátodo |
| C1 | 100 nF cerâmico | + e massa | «104» |
| R3 | 1 kΩ | contacto NO e LED | castanho, preto, vermelho |
| LED1 | verde | cátodo à massa | perna comprida = ânodo |

O contacto **COM** está ligado ao +. Em repouso, COM toca em **NC** (deixado livre aqui). Com o relé atraído, COM toca em **NO**: o LED acende.

**Identificar os pinos do relé com o ohmímetro,** pilha desligada: os dois pinos que dão cerca de 225 Ω são a bobina (sem polaridade); dos outros três, os dois em continuidade em repouso são COM e NC. Para os distinguir, alimentar a bobina: COM é a que passa então para NO.

## 3. Os cálculos

- Bobina: 9 V / 225 Ω = **40 mA**, bem abaixo dos 100 mA do BC547.
- Corrente de base: (9 − 0,75) / 2200 = **3,8 mA**. Cerca de 1/10 da corrente da bobina: o transístor fica francamente saturado, seja qual for o seu ganho exato.
- LED: (9 − 2) / 1000 = **7 mA**.
- A pilha fornece cerca de 50 mA com o relé atraído: esgota-se em poucas horas de pressão.

## 4. Na breadboard

1. Pilha desligada.
2. Os pinos do relé não entram na breadboard: soldar-lhe cinco fios, ou usar uma base com fios. A aplicação desenha-o ligado por fios.
3. Primeiro o transístor, com a face plana identificada, depois R1, R2 e o botão.
4. D1 **o mais perto possível dos fios da bobina**, risca para o +. Ao contrário, põe a pilha em curto-circuito logo que se prime.
5. R3, o LED, C1. Verificar com **Verificar / esquema**, depois à vista: D1, LED, transístor.
6. Ligar a pilha. Se o díodo ou a pilha aquecerem, desligar imediatamente.

## 5. Fabricar a placa

A placa do exemplo mede 53 × 48 mm, com um plano de massa por baixo.

1. **Verificar (DRC)** e **Verificar CEM**.
2. Pousar os componentes verdadeiros numa impressão à escala 1:1: sobretudo o relé, porque existem outras caixas.
3. **Exportar Gerber** e pedir ao fabricante que verifique os ficheiros.

**Polaridades.** A serigrafia marca um «+» junto a V1 e LED1, uma risca dupla do lado do cátodo de D1 e o lado plano de Q1. Placa vista de cima, como no ecrã:
- V1: + na pastilha de cima;
- D1: risca para baixo;
- LED1: ânodo à esquerda;
- Q1 (BC547): face plana para baixo, ou seja C, B, E da esquerda para a direita.

### Soldadura
- Ordem: resistências, díodo, botão, transístor, condensador, LED, relé, bornes.
- Transístor, díodo e LED: 2 a 3 s por perna, não mais.
- Relé: os pinos são grossos, aquecer um pouco mais até a solda molhar toda a pastilha.
- Antes da pilha: inspeção visual, depois ohmímetro entre + e massa (sem curto-circuito).

## 6. CEM: porquê estas escolhas

| Escolha | Razão |
|---|---|
| D1 junto à bobina | Ao cortar, a bobina produz uma sobretensão de várias dezenas de volts, ou mais, que destrói o transístor. O díodo fecha-a no local |
| Malha D1-bobina curta | Esta malha irradia a cada corte: pequena área, poucas perturbações |
| R2 base-massa | Com o botão solto, a base não fica no ar: sem atração por uma perturbação |
| C1 na alimentação | Fornece os picos de corrente junto à montagem |
| Plano de massa contínuo | Retornos curtos |
| Pistas dos contactos à parte | O que se comuta no contacto não deve acompanhar a pista da base |

Se o botão estiver na ponta de um cabo, acrescentar 10 a 100 nF entre base e massa junto ao transístor. Nenhuma destas escolhas prova a conformidade: ver [[Guide-CEM-PCB]].

## 7. Avarias frequentes

| Sintoma | Causas a verificar |
|---|---|
| Sem «clique» | bobina de outra tensão; transístor ao contrário ou outra disposição de pinos; pilha fraca |
| Clique mas LED apagado | LED ao contrário; R3 em NC em vez de NO |
| LED aceso sem premir | R3 em NC; transístor em curto-circuito; botão montado com um quarto de volta |
| O díodo ou a pilha aquecem | D1 ao contrário. Desligar |
| O transístor morre após algumas pressões | D1 ausente ou cortado |
| O relé zumbe | tensão da bobina demasiado fraca |

## 8. Comandar depois um motor

Não alimentar um motor com a pequena pilha de 9 V da montagem. Fazê-lo comutar pelos contactos COM e NO, com a sua própria alimentação (24 V no máximo), um díodo aos seus terminais (risca do lado +) e 100 nF junto aos terminais do motor.

## 9. A simulação não é a montagem real

A sobretensão ao cortar, os ressaltos do botão e dos contactos e o tempo de atração (cerca de 10 ms) não são simulados. Esta montagem ainda não foi experimentada na realidade. Ver [[11-Sprint1-Schema-SPICE]].
`;export{e as default};