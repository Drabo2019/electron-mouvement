var e=`---
tags: [guide, formation, ne555, cem, pt]
---
# Duas montagens com o NE555: pisca-pisca e temporizador

Tradução de [[Guide-Montages-NE555]].

Material de aprendizagem: alimentação apenas por **pilha de 9 V**. Não ligar nada à rede elétrica.

## 1. O NE555 em resumo

Um circuito de 8 pinos, alimentado de 4,5 a 16 V. Compara uma tensão com dois limiares e faz comutar a sua saída.

| Pino | Nome | Função |
|---|---|---|
| 1 | GND | massa |
| 2 | TRIG | abaixo de 1/3 da alimentação: a saída passa a nível alto |
| 3 | OUT | saída |
| 4 | RST | à massa: saída forçada a nível baixo. Em repouso, ligar ao + |
| 5 | CTRL | limiar interno; 10 nF para a massa |
| 6 | THR | acima de 2/3: a saída volta a nível baixo |
| 7 | DIS | descarrega o condensador quando a saída está em nível baixo |
| 8 | VCC | alimentação |

**Identificar o pino 1:** entalhe ou ponto no encapsulamento. Com o entalhe à esquerda, o pino 1 fica em baixo à esquerda; conta-se depois no sentido contrário ao dos ponteiros do relógio.

## 2. Montagem A: o pisca-pisca (astável)

Na aplicação: **Exemplo NE555**, depois **▶ Simular**.

| Ref. | Valor | Entre | Marcação |
|---|---|---|---|
| R2 | 10 kΩ | + e pino 7 | castanho, preto, laranja |
| R3 | 47 kΩ | pinos 7 e 6 | amarelo, violeta, laranja |
| C1 | 10 µF eletrolítico | pino 6 (perna +) e massa | faixa clara = perna − |
| C2 | 100 nF cerâmico | pinos 8 e 1 | «104» |
| C3 | 10 nF cerâmico | pino 5 e massa | «103» |
| R1 | 470 Ω | pino 3 e ânodo do LED | amarelo, violeta, castanho |
| LED1 | vermelho | cátodo à massa | perna comprida = ânodo |

Ligar também: pino 2 ao pino 6, pino 4 ao +, pino 1 à massa.

**Funcionamento.** C1 carrega através de R2 e R3. A 2/3 da alimentação, a saída comuta e o pino 7 descarrega C1 através de R3. A 1/3, a carga recomeça.

- Período: T = 0,693 × (R2 + 2 × R3) × C1 = **0,72 s**
- LED aceso: (R2 + R3) / (R2 + 2 × R3) = **55 %** do tempo

**Para experimentar:** C1 = 100 µF dá cerca de 7 s; C1 = 1 µF, cerca de 14 piscadelas por segundo.

## 3. Montagem B: o temporizador (monoestável)

Uma pressão breve acende o LED durante um tempo fixo. Não há exemplo pronto: ligue-o no esquema.

| Ref. | Valor | Entre |
|---|---|---|
| Rt | 10 kΩ | + e pino 2 (mantém o pino em repouso) |
| SW1 | botão de pressão | pino 2 e massa |
| R | 100 kΩ (castanho, preto, amarelo) | + e pinos 6 e 7 ligados |
| C | 10 µF eletrolítico | pino 6 (perna +) e massa |
| R1 + LED | 470 Ω | pino 3 para a massa |

Mais: pinos 8 e 4 ao +, pino 1 à massa, 100 nF entre 8 e 1, 10 nF no pino 5.

Duração: t = 1,1 × R × C = **1,1 s**. Se o botão ficar premido mais tempo, o LED permanece aceso até ser solto.

## 4. Na breadboard

1. Pilha desligada.
2. NE555 a cavalo na ranhura central, entalhe à esquerda.
3. Primeiro alimentação e massa, depois C2 o mais perto possível dos pinos 8 e 1.
4. Os outros componentes, com fios curtos.
5. Verificar com **Verificar / esquema**, depois à vista: polaridade de C1 e do LED.
6. Ligar a pilha. Se o circuito ou a pilha aquecerem, desligar imediatamente.

## 5. Fabricar a placa

A placa do exemplo mede 53 × 41 mm, com pistas nas duas faces e um plano de massa por baixo.

1. **Verificar (DRC)** e **Verificar CEM**.
2. Imprimir ou abrir o \`.kicad_pcb\` e pousar nele os componentes verdadeiros: não as pernas, o tamanho dos encapsulamentos. Um eletrolítico de 10 µF tem muitas vezes um passo de 2 a 2,5 mm para pastilhas a 5,08 mm: afastar-lhe as pernas.
3. Encomendar a um fabricante (**Exportar Gerber**). Pedir-lhe que verifique os ficheiros. A gravação caseira é difícil aqui: duas faces, furos não metalizados.

**Polaridades.** A serigrafia marca um «+» junto a V1, C1 e LED1. Na placa do exemplo, vista de cima: + da pilha em cima nos bornes V1; + de C1 à esquerda; ânodo de LED1 à esquerda.

### Soldadura
- Ordem: resistências, base DIP-8, condensadores cerâmicos, eletrolítico, LED, bornes.
- Soldar uma **base** e encaixar o NE555 depois: sem sobreaquecimento, substituição fácil.
- Ferro a 300-330 °C com chumbo, 340-370 °C sem chumbo. Aquecer pastilha e perna em conjunto 2 a 3 s, depois acrescentar a solda.
- Ventilar, lavar as mãos, usar óculos ao cortar as pernas.
- Antes da pilha: inspeção visual, depois ohmímetro entre + e massa (sem curto-circuito).

## 6. CEM: porquê estas escolhas

| Escolha | Razão |
|---|---|
| 100 nF junto aos pinos 8 e 1 | O NE555 bipolar puxa um forte pico de corrente a cada comutação; o condensador fornece-o no local |
| 10 nF em CTRL | Filtra o limiar interno contra perturbações |
| Plano de massa contínuo | Malhas de retorno curtas |
| Componentes de temporização junto ao circuito | O pino 6 e o pino 2 são sensíveis |
| Condensador junto a uma entrada de botão | Um botão tocado ou cablado capta descargas e perturbações |

Para o temporizador com um botão afastado, acrescentar 10 a 100 nF e uma resistência em série junto ao pino 2, e depois verificar que a pressão continua a disparar. Nenhuma destas escolhas prova a conformidade CEM: ver [[Guide-CEM-PCB]].

## 7. Avarias frequentes

| Sintoma | Causas a verificar |
|---|---|
| LED sempre apagado | LED ao contrário; pino 4 no ar ou à massa; pilha fraca |
| LED sempre aceso (pisca-pisca) | pino 2 não ligado ao 6; C1 ausente; piscar demasiado rápido para o olho (C1 pequeno demais) |
| Duração muito diferente do cálculo | valor da resistência mal lido; tolerância do eletrolítico (muitas vezes ± 20 %) |
| Disparos sozinhos | Rt ausente; fios longos no pino 2; sem desacoplamento |
| O circuito aquece | montado ao contrário; saída em curto-circuito. Desligar |

## 8. A simulação não é a montagem real

O modelo do NE555 é simplificado: tensão de saída mais alta do que na realidade (a corrente no LED será menor), sem ressaltos do botão, sem perturbações. Ver [[11-Sprint1-Schema-SPICE]].
`;export{e as default};