var e=`---
tags: [guide, formation, pcb, cem, pt]
---
# Guia de CEM e de fabrico de circuitos impressos

Tradução de [[Guide-CEM-PCB]]. (CEM = compatibilidade eletromagnética, «EMC» em inglês.)

A **CEM** (compatibilidade eletromagnética): a placa não deve perturbar os outros aparelhos (**emissão**) nem ser perturbada por eles (**imunidade**).

> Aplicar estas regras reduz os riscos, mas não prova a conformidade. Um DRC sem erros também não. Só os ensaios o mostram.

Os valores numéricos são pontos de partida. A folha de dados do componente e as regras do fabricante têm prioridade.

## 1. O processo, passo a passo

| Passo | O que se faz | Pergunta de CEM a colocar |
|---|---|---|
| 1. Caderno de encargos | Tensões, correntes, frequências, ambiente, normas | Que fontes e que vítimas? |
| 2. Esquema | Componentes, desacoplamento, proteções | Cada entrada/saída está protegida e filtrada? |
| 3. Empilhamento | Número de camadas, planos | Cada sinal tem um plano de referência vizinho? |
| 4. Colocação | Posição das peças | As malhas críticas são curtas? |
| 5. Encaminhamento | Pistas, planos, vias | A corrente de retorno tem um caminho contínuo? |
| 6. Verificação | ERC, DRC, revisão | A lista da secção 6 está assinalada? |
| 7. Ficheiros | Gerber, furação, lista de materiais | Revistos num visualizador de Gerber? |
| 8. Fabrico e montagem | Gravação, soldadura | Inspeção visual e de continuidade feitas? |
| 9. Ensaios | Ligação com corrente limitada, medições, CEM | Medido, não presumido |

## 2. As regras de CEM

### A ideia de base: toda a corrente faz uma malha
A corrente sai pela pista e **regressa**. Em alta frequência, regressa mesmo por baixo da pista, no plano de massa. Quanto maior a malha, mais irradia e capta.

### Planos de massa
- Um plano **contínuo**, sem fendas nem recortes sob os sinais.
- Em 2 camadas: reservar sobretudo uma face para a massa.
- A partir de sinais rápidos (USB, relógios de dezenas de MHz, rádio): preferir 4 camadas, por exemplo sinal / massa / alimentação / sinal.
- Não separar massa analógica e digital por reflexo: separar antes as **zonas de colocação** num plano comum.

### Vias de massa
- Uma via junto a cada pastilha de massa, com uma ligação curta.
- Quando um sinal muda de camada, uma via de massa junto à sua via.
- **Costura** entre planos: espaçamento inferior a λ/20. Em FR4, cerca de 7 cm a 100 MHz e 7 mm a 1 GHz.
- Uma via que não esteja ligada a nenhum plano nem a nenhuma pista não serve para nada.

### Desacoplamento
- 100 nF cerâmico por pino de alimentação, o mais perto possível, com ligações curtas ao plano.
- Um reservatório (por exemplo 10 µF) por zona ou à entrada da placa.
- A corrente deve passar pelo condensador antes de chegar ao pino.

### Sinais rápidos e relógios
- Pistas curtas, longe dos bordos e dos conectores.
- Espaçamento entre pistas sensíveis de pelo menos 3 vezes a largura da pista (regra «3W»).
- Resistência em série (22 a 47 Ω) junto à saída para suavizar os flancos.
- Pares diferenciais: lado a lado, mesmo comprimento, impedância pedida pelo barramento.
- Cristal junto ao microcontrolador, nada passa por baixo.

### Fontes de alimentação comutadas
- A malha que comuta (interruptor, díodo, condensador de entrada) deve ser a mais pequena possível.
- Nó de comutação compacto; pista de realimentação afastada da bobina.
- Seguir o encaminhamento proposto na folha de dados.

### Conectores, cabos e proteções
Os cabos são muitas vezes as principais antenas.
- Proteção ESD (díodo TVS) **no conector**, antes de qualquer outro componente, com uma massa muito curta.
- Filtragem à entrada: RC, ferrite, bobina de modo comum conforme o sinal.
- Agrupar os conectores num mesmo lado da placa.
- Prever pinos de massa nos cabos de fita, intercalados entre os sinais.
- Cargas indutivas (relé, motor): díodo de roda livre o mais perto possível.

### Blindagem
Último recurso, depois da colocação e dos planos. Uma blindagem mal ligada à massa pode agravar a situação.

## 3. Erros a evitar

| Erro | Consequência | Correção |
|---|---|---|
| Pista que atravessa uma fenda do plano | Grande malha, radiação | Contornar a fenda ou preenchê-la |
| Condensador de desacoplamento afastado | Desacoplamento ineficaz | Colá-lo ao pino |
| Cobre flutuante | Capta e reemite | Ligá-lo à massa ou retirá-lo |
| TVS longe do conector | A descarga chega ao circuito | TVS no conector |
| Relógio ao longo do bordo | Radiação | Recuar a pista, plano por baixo |
| Massa «em cadeia» por uma pista fina | Ruído comum entre circuitos | Plano de massa |
| Entrada de microcontrolador no ar | Disparos aleatórios | Resistência de pull |
| Pista de potência demasiado fina | Aquecimento, queda de tensão | 1 A: cerca de 0,3 mm (cobre externo de 35 µm, +10 °C, IPC-2221) |
| Sem pontos de teste | Diagnóstico difícil | Prever alguns nas alimentações e nos sinais-chave |
| Pegada não verificada | Componente impossível de soldar | Comparar com a folha de dados, imprimir à escala 1:1 |

## 4. Técnicas de confeção

| Método | Para quê | Pontos fortes | Limites |
|---|---|---|---|
| Breadboard | Validar uma ideia | Sem soldadura | Má em alta frequência |
| Placa de pastilhas | Protótipo único, baixa frequência | Imediata | Sem plano de massa |
| Transferência de toner | 1 a 2 faces na oficina | Pouco dispendiosa | Pistas finas difíceis |
| Exposição UV (resina fotossensível) | 1 a 2 faces mais finas | Reprodutível | Equipamento e químicos |
| Fresagem CNC | Protótipo sem química | Rápida | Isolamentos mais largos, pó |
| Fabricante industrial | Séries, 4 camadas ou mais | Vias metalizadas, verniz, serigrafia | Prazo e custos de envio |

### Gravação artesanal
1. Imprimir o fotolito verificando a escala e o sentido (espelho conforme o método).
2. Limpar e desengordurar o cobre.
3. Transferir ou expor, depois revelar.
4. Gravar (persulfato de sódio ou percloreto de ferro).
5. Enxaguar, retirar a máscara, furar.
6. Verificar a continuidade e a ausência de curtos-circuitos.

**Segurança:** luvas, óculos, local ventilado. Nunca deitar os banhos no lava-loiça: levá-los a um ecoponto.

**Vias em casa:** os furos não são metalizados. Passar um fio e soldá-lo dos dois lados.

### Soldadura e montagem
- Ordem: dos componentes mais baixos aos mais altos.
- Ferro a cerca de 300-330 °C com chumbo, 340-370 °C sem chumbo. Aspirar os fumos.
- Uma boa soldadura molha a pastilha e a perna, sem bola.
- Componentes sensíveis: pulseira antiestática.
- Uma pastilha mergulhada num plano sem **alívio térmico** é difícil de soldar.

**Rede elétrica (230 V):** não fabricar uma placa ligada à rede sem formação; as distâncias de isolamento são regulamentadas.

## 5. Normas e ensaios

Na União Europeia, a CEM é regida pela diretiva 2014/30/UE. Noutros locais, verificar a regulamentação do país. A norma aplicável depende do produto.

| Referência | Tema |
|---|---|
| EN 55032 / CISPR 32 | Emissões (equipamentos multimédia) |
| EN 55035 | Imunidade (equipamentos multimédia) |
| IEC 61000-4-2 | Descargas eletrostáticas |
| IEC 61000-4-3 | Imunidade a campos radiados |
| IEC 61000-4-4 | Transitórios rápidos em salvas |
| IEC 61000-4-5 | Ondas de choque |
| IEC 61000-4-6 | Perturbações conduzidas |

Na oficina, sondas de campo próximo e um analisador de espectro permitem localizar as fontes. É um pré-diagnóstico, não uma certificação.

## 6. Lista de verificação antes do fabrico
- [ ] Plano de referência contínuo sob os sinais
- [ ] 100 nF o mais perto possível de cada pino de alimentação
- [ ] Proteção e filtragem em cada conector externo
- [ ] Malhas de comutação reduzidas
- [ ] Relógios e sinais rápidos curtos, longe dos bordos
- [ ] Vias de massa junto às pastilhas e às mudanças de camada
- [ ] Nenhum cobre flutuante
- [ ] Larguras de pista adequadas à corrente
- [ ] Zonas preenchidas, ERC e DRC sem erros
- [ ] Gerber e furação revistos

## 7. Com o editor de PCB da aplicação
Segundo [[16-Sprint6-Editeur-PCB]], ainda não permite aplicar tudo o que consta deste guia:
- vias de massa ligadas ao plano (botão «Via de massa»), um plano numa ou nas duas faces e a costura automática com passo de 5 mm (botão «Costura automática», plano nas duas faces). A costura não substitui a via a colocar junto a cada pastilha de massa e a cada mudança de camada;
- alívios térmicos automáticos nas pastilhas de massa (4 raios de 0,5 mm, fenda de 0,25 mm; as vias ficam cheias), não ajustáveis: para uma corrente forte ou uma ligação de alta frequência, uma ligação plena define-se no KiCad;
- apenas componentes de furo passante: 2 pinos, conector de 4 pinos e DIP-8. O botão «Verificar CEM» assinala um desacoplamento ou uma proteção ausentes ou a mais de 10 mm, um plano de massa ausente e uma via de sinal sem via de massa vizinha. Não verifica nem o comprimento das pistas nem as fendas do plano.

Para uma placa com requisitos de CEM, exportar em \`.kicad_pcb\` e terminar no KiCad.

Ver também [[Guide-Utilisation]] · [[Guide-Formateur]].
`;export{e as default};