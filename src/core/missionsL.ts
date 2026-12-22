import { MORE_L, MORE_START } from './missionsL2';
import { AOP_L, AOP_START } from './missionsAop';
import { MOS_L, MOS_START } from './missionsMos';
import { SCR_L, SCR_START } from './missionsScr';
import { TRI_L, TRI_START } from './missionsTri';
import { DIA_L, DIA_START } from './missionsDia';
import { IGB_L, IGB_START } from './missionsIgb';
import { JFE_L, JFE_START } from './missionsJfe';
import { PMO_L, PMO_START } from './missionsPmo';
import { PNP_L, PNP_START } from './missionsPnp';
import { IND_L, IND_START } from './missionsInd';
import { ZEN_L, ZEN_START } from './missionsZen';
import { SCH_L, SCH_START } from './missionsSch';
import { TVS_L, TVS_START } from './missionsTvs';
import { DIO_L, DIO_START } from './missionsDio';
import { CAP_L, CAP_START } from './missionsCap';
import { LDR_L, LDR_START } from './missionsLdr';
import { NTC_L, NTC_START } from './missionsNtc';
import { PTC_L, PTC_START } from './missionsPtc';
import { MOV_L, MOV_START } from './missionsMov';
import { XFO_L, XFO_START } from './missionsXfo';
import { QTZ_L, QTZ_START } from './missionsQtz';
import { INT_L, INT_START } from './missionsInt';
import { PHO_L, PHO_START } from './missionsPho';
import { OPT_L, OPT_START } from './missionsOpt';
import { SUP_L, SUP_START } from './missionsSup';
import { FER_L, FER_START } from './missionsFer';
import { REG_L, REG_START } from './missionsReg';
import { DEC_L, DEC_START } from './missionsDec';
import { GAT_L, GAT_START } from './missionsGat';
import { CAN_L, CAN_START } from './missionsCan';
import { MCU_L, MCU_START } from './missionsMcu';
import { POT_L, POT_START } from './missionsPot';
import { BUZ_L, BUZ_START } from './missionsBuz';
import { MEL_L, MEL_START } from './missionsMel';
import { REL_L, REL_START } from './missionsRel';
import { AUT_L, AUT_START } from './missionsAut';
import { FUS_L, FUS_START } from './missionsFus';
// Cartes de mission traduites (portugais, swahili ; anglais, allemand, arabe dans missionsL2.ts). Les étapes suivent l'ordre de MISSIONS : [texte, aide?].
// Le français reste dans missions.ts ; les autres langues retombent sur lui.
export interface MissionL { goal: string; steps: [string, string?][]; quiz: { q: string; options: string[]; why: string } }

const pt = (() => {
  const wire = 'Para ligar dois pinos, toque no primeiro e depois no segundo.';
  const add = 'O botão “＋ peças”, no topo, abre a gaveta; “</> Código” volta ao programa.';
  const m: Record<string, MissionL> = {
    led: { goal: 'Construa do zero o primeiro circuito de qualquer eletrónico.', steps: [
      ['Adicione uma pilha (gaveta: “Alimentação”).'], ['Adicione uma resistência. Ela vai limitar a corrente.'], ['Adicione um LED.'], ['Adicione a massa: o 0 V de referência.'],
      ['Ligue o − da pilha à massa.', wire], ['Ligue o + da pilha à resistência.', wire], ['Ligue o outro terminal da resistência ao ânodo (A) do LED.', wire], ['Ligue o cátodo (K) do LED à massa.', wire],
      ['O LED deve receber entre 3 e 25 mA.', 'Verifique se a corrente passa mesmo pela resistência e se o seu valor está entre 300 Ω e 2 kΩ.']],
      quiz: { q: 'Substitui a resistência de 1 kΩ por 10 kΩ. O LED…', options: ['brilha menos', 'brilha mais', 'não muda'], why: 'A corrente vale cerca de (9 V − 2 V) / R: dez vezes mais resistência, dez vezes menos corrente.' } },
    button: { goal: 'Faça o LED acender só quando se carrega num botão.', steps: [
      ['Adicione um botão de pressão.'],
      ['Faça a corrente passar pelo botão: elimine o fio entre a pilha e a resistência e ligue pilha + → botão → resistência.', 'Toque no fio e depois em “Eliminar”. O LED deve estar apagado em repouso e aceso com o botão premido.']],
      quiz: { q: 'Em repouso, o contacto deste botão de pressão está…', options: ['aberto: a corrente não passa', 'fechado: a corrente passa'], why: 'É um contacto “normalmente aberto”: só fecha enquanto se carrega.' } },
    breadboard: { goal: 'Monte o circuito do LED como numa placa de ensaio real, sem soldar.', steps: [
      ['Coloque as peças na placa (“Colocar auto” e depois mova-as se quiser).'],
      ['Ligue os fios até a placa corresponder ao esquema.', 'Toque num furo e noutro para pôr um fio, ou use “Ligar auto”. “Comparar com o esquema” diz o que difere.']],
      quiz: { q: 'Os furos a a e da mesma coluna estão…', options: ['ligados entre si', 'independentes', 'ligados também aos furos f a j'], why: 'Cada meia coluna é uma tira de metal. O sulco do meio separa a–e de f–j.' } },
    pcb: { goal: 'Transforme o circuito numa placa de circuito impresso pronta a fabricar.', steps: [
      ['Coloque os componentes na placa (“Colocar auto”).'],
      ['Escolha um plano de massa na face B.Cu (coluna da esquerda).', 'O plano de massa dá à corrente um retorno curto e reduz as interferências (CEM).'],
      ['Trace as pistas (“Traçar auto”).'],
      ['A placa deve passar a verificação (DRC).', '“Verificar (DRC)” mostra os erros.']],
      quiz: { q: 'Para que serve sobretudo um plano de massa?', options: ['dar um retorno curto à corrente e reduzir as interferências', 'aumentar a tensão da pilha', 'tornar a placa mais bonita'], why: 'Um retorno curto sob cada pista reduz o laço de corrente, logo o que a placa irradia e capta.' } },
    npn: { goal: 'Uma corrente pequena comanda uma maior: o botão pilota o LED através de um transístor.', steps: [
      ['Adicione um transístor NPN.'],
      ['Elimine o fio entre o cátodo (K) do LED e a massa; depois ligue K ao coletor (C) e o emissor (E) à massa.', 'Toque no fio e depois em “Eliminar”.'],
      ['Adicione um botão de pressão.'],
      ['Adicione uma segunda resistência: ela vai proteger a base.'],
      ['Ligue pilha + → botão → resistência → base (B).', 'O LED deve estar apagado em repouso e aceso com o botão premido. Nunca um botão diretamente na base: o transístor queimava.'],
      ['Adicione uma resistência de 100 kΩ entre a base e a massa.', 'Sem ela, a base fica “no ar” com o botão solto e capta interferências (CEM).']],
      quiz: { q: 'Neste circuito, a corrente que passa pelo botão é…', options: ['muito menor que a do LED', 'igual à do LED', 'maior que a do LED'], why: 'O botão só fornece a corrente de base; o transístor deixa passar a do LED, que é maior.' } },
    relay: { goal: 'Comande um relé e proteja o transístor contra a sua bobina.', steps: [
      ['Adicione um relé e regule a bobina para 9 V.'],
      ['Ligue a bobina: A1 ao + da pilha, A2 ao coletor (C).', wire],
      ['Adicione um díodo em paralelo com a bobina: cátodo (K) ao +, ânodo (A) ao coletor.', 'É o díodo de roda livre. Sem ele, o corte da bobina produz um pico de tensão que danifica o transístor e irradia interferências.'],
      ['No contacto: pilha + → COM e depois NO → resistência → LED → massa.', 'Adicione uma resistência (1 kΩ) e um LED. Deve acender só com o botão premido.']],
      quiz: { q: 'O díodo em paralelo com a bobina serve para…', options: ['absorver o pico de tensão ao cortar', 'fazer o relé ligar mais depressa', 'impedir a pilha de descarregar'], why: 'Uma bobina opõe-se à paragem brusca da corrente: o díodo dá-lhe um caminho para se extinguir sem sobretensão.' } },
    ne555: { goal: 'Faça um LED piscar sozinho com o circuito NE555.', steps: [
      ['Ligue o pino 2 (TRIG) ao pino 6 (THR).', wire],
      ['Adicione uma resistência de 10 kΩ entre o + da pilha e o pino 7 (DIS).'],
      ['Adicione uma resistência de 47 kΩ entre o pino 7 e o pino 6.'],
      ['Adicione um condensador de 10 µF entre o pino 6 e a massa.', 'Regule bem o valor: 10u.'],
      ['O LED deve piscar.', 'Se ficar fixo, verifique os valores: 10 kΩ, 47 kΩ e 10 µF.']],
      quiz: { q: 'Para o LED piscar mais devagar, pode-se…', options: ['aumentar o condensador de 10 µF', 'diminuir o condensador de 10 µF', 'mudar a cor do LED'], why: 'Um condensador maior demora mais a carregar e a descarregar.' } },
    blink: { goal: 'Faça um LED piscar com um programa numa placa Arduino Uno.', steps: [
      ['Adicione uma resistência e um LED.', add],
      ['Ligue D8 → resistência → LED (A) e depois o cátodo (K) a um pino GND da placa.', wire],
      ['Escreva o programa que faz o LED piscar e inicie a simulação.', 'Em setup(): pinMode(8, OUTPUT); Em loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
      quiz: { q: 'delay(500) faz esperar…', options: ['meio segundo', 'cinco segundos', '500 segundos'], why: 'delay() conta em milissegundos: 500 ms é meio segundo.' } },
    doorbell: { goal: 'A placa lê um botão e faz tocar uma campainha.', steps: [
      ['Adicione um botão de pressão e uma campainha (buzzer).', add],
      ['Ligue o botão entre D2 e GND.', wire],
      ['Ligue a campainha: + a D8, − a GND.', wire],
      ['Programe: a campainha toca só quando se carrega.', 'pinMode(2, INPUT_PULLUP); o botão premido lê-se LOW. Use tone(8, 440); e noTone(8);']],
      quiz: { q: 'Com INPUT_PULLUP, botão solto, digitalRead dá…', options: ['HIGH', 'LOW', 'um valor ao acaso'], why: 'A resistência de pull-up interna mantém a entrada em nível alto: nunca fica “no ar” a captar interferências (CEM).' } },
    dimmer: { goal: 'Um potenciómetro regula o brilho de um LED.', steps: [
      ['Adicione um potenciómetro.', add],
      ['Ligue as extremidades (1 e 3) a 5V e GND, e o cursor (2) a A0.', wire],
      ['Programe: o brilho acompanha o potenciómetro.', 'analogRead(A0) dá 0 a 1023; analogWrite(9, valor) espera 0 a 255: divida por 4.']],
      quiz: { q: 'analogWrite(9, 64) envia para o pino…', options: ['5 V durante um quarto do tempo, muito depressa', 'uma tensão contínua de 1,25 V', '64 V'], why: 'É a PWM: o pino só conhece 0 V e 5 V, e o olho vê a média. Estas transições rápidas irradiam: mantenha os fios curtos (CEM).' } },
    servo: { goal: 'O potenciómetro escolhe o ângulo de um servomotor.', steps: [
      ['Adicione um servomotor.', add],
      ['Ligue VCC a 5V, GND a GND e SIG a D6.', wire],
      ['Adicione um condensador de 100 µF entre VCC e GND, perto do servo.', 'No arranque, o motor puxa uma corrente brusca que pode reiniciar a placa e perturbar as medições (CEM). Valor: 100u.'],
      ['Programe: o ângulo acompanha o potenciómetro.', 'Em setup(): bras.attach(6); Em loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
      quiz: { q: 'Um servomotor grande deve ser alimentado…', options: ['por uma fonte à parte, com as massas ligadas', 'por um pino de saída da placa', 'sem massa comum'], why: 'A placa não consegue fornecer a sua corrente. A massa comum dá ao sinal a sua referência.' } },
  };
  return m;
})();

const sw = (() => {
  const wire = 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.';
  const add = 'Kitufe cha “＋ vipuri” juu hufungua droo; “</> Msimbo” hurudi kwenye programu.';
  const m: Record<string, MissionL> = {
    led: { goal: 'Jenga kuanzia mwanzo mzunguko wa kwanza wa kila mhandisi wa elektroniki.', steps: [
      ['Ongeza betri (droo: “Nishati”).'], ['Ongeza kipingamizi. Kitapunguza mkondo.'], ['Ongeza LED.'], ['Ongeza ardhi: marejeo ya 0 V.'],
      ['Unganisha − ya betri na ardhi.', wire], ['Unganisha + ya betri na kipingamizi.', wire], ['Unganisha mguu mwingine wa kipingamizi na anodi (A) ya LED.', wire], ['Unganisha katodi (K) ya LED na ardhi.', wire],
      ['LED inapaswa kupata mA 3 hadi 25.', 'Hakikisha mkondo unapita kwenye kipingamizi, na thamani yake iko kati ya 300 Ω na 2 kΩ.']],
      quiz: { q: 'Unabadilisha kipingamizi cha 1 kΩ kuwa 10 kΩ. LED…', options: ['huwaka hafifu zaidi', 'huwaka kwa nguvu zaidi', 'haibadiliki'], why: 'Mkondo ni takriban (9 V − 2 V) / R: upinzani mara kumi, mkondo mara kumi pungufu.' } },
    button: { goal: 'Fanya LED iwake tu pale kitufe kinapobonyezwa.', steps: [
      ['Ongeza kitufe cha kubonyeza.'],
      ['Pitisha mkondo kwenye kitufe: futa waya kati ya betri na kipingamizi, kisha unganisha betri + → kitufe → kipingamizi.', 'Gusa waya kisha “Futa”. LED izimike ikiwa tulivu na iwake kitufe kikibonyezwa.']],
      quiz: { q: 'Ikiwa tulivu, mguso wa kitufe hiki ni…', options: ['wazi: mkondo haupiti', 'umefungwa: mkondo unapita'], why: 'Ni mguso “wazi kwa kawaida”: hufungwa tu wakati unabonyeza.' } },
    breadboard: { goal: 'Weka mzunguko wa LED kama kwenye ubao halisi wa majaribio, bila kuchomelea.', steps: [
      ['Weka vipuri kwenye ubao (“Weka kiotomatiki”, kisha vihamishe ukitaka).'],
      ['Unganisha waya hadi ubao ulingane na mchoro.', 'Gusa tundu moja kisha jingine kuweka waya, au tumia “Unganisha kiotomatiki”. “Linganisha na mchoro” inaonyesha tofauti.']],
      quiz: { q: 'Mashimo a hadi e ya safu moja yako…', options: ['yameunganishwa pamoja', 'huru kila moja', 'yameunganishwa pia na mashimo f hadi j'], why: 'Kila nusu ya safu ni kipande cha chuma. Mfereji wa kati hutenganisha a–e na f–j.' } },
    pcb: { goal: 'Geuza mzunguko kuwa bodi ya saketi iliyochapishwa tayari kutengenezwa.', steps: [
      ['Weka vipengele kwenye bodi (“Weka kiotomatiki”).'],
      ['Chagua ndege ya ardhi kwenye upande wa B.Cu (safu ya kushoto).', 'Ndege ya ardhi huipa mkondo njia fupi ya kurudi na hupunguza usumbufu (EMC).'],
      ['Chora njia za shaba (“Chora njia kiotomatiki”).'],
      ['Bodi inapaswa kupita ukaguzi (DRC).', '“Kagua (DRC)” inaonyesha makosa.']],
      quiz: { q: 'Ndege ya ardhi hutumika zaidi kwa nini?', options: ['kuupa mkondo njia fupi ya kurudi na kupunguza usumbufu', 'kuongeza volteji ya betri', 'kufanya bodi ipendeze zaidi'], why: 'Njia fupi ya kurudi chini ya kila njia hupunguza kitanzi cha mkondo, hivyo kile bodi inachotoa na kupokea.' } },
    npn: { goal: 'Mkondo mdogo hudhibiti mkubwa: kitufe kinaendesha LED kupitia transistori.', steps: [
      ['Ongeza transistori ya NPN.'],
      ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K na kikusanyaji (C) na kitoa (E) na ardhi.', 'Gusa waya kisha “Futa”.'],
      ['Ongeza kitufe cha kubonyeza.'],
      ['Ongeza kipingamizi cha pili: kitalinda besi.'],
      ['Unganisha betri + → kitufe → kipingamizi → besi (B).', 'LED izimike ikiwa tulivu na iwake kitufe kikibonyezwa. Kamwe usiweke kitufe moja kwa moja kwenye besi: transistori ingeungua.'],
      ['Ongeza kipingamizi cha 100 kΩ kati ya besi na ardhi.', 'Bila hicho, besi hubaki “hewani” kitufe kikiachiliwa na hupokea usumbufu (EMC).']],
      quiz: { q: 'Katika mzunguko huu, mkondo unaopita kwenye kitufe ni…', options: ['mdogo zaidi kuliko wa LED', 'sawa na wa LED', 'mkubwa kuliko wa LED'], why: 'Kitufe kinatoa mkondo wa besi tu; transistori huruhusu mkondo mkubwa zaidi wa LED upite.' } },
    relay: { goal: 'Dhibiti relei, na linda transistori dhidi ya koili yake.', steps: [
      ['Ongeza relei na uweke koili kuwa 9 V.'],
      ['Unganisha koili: A1 kwenye + ya betri, A2 kwenye kikusanyaji (C).', wire],
      ['Ongeza diodi sambamba na koili: katodi (K) kwenye +, anodi (A) kwenye kikusanyaji.', 'Hii ni diodi ya kuzuia mpigo wa nyuma. Bila hiyo, koili inapokatwa hutoa mwiba wa volteji unaoharibu transistori na kutoa usumbufu.'],
      ['Kwenye mguso: betri + → COM, kisha NO → kipingamizi → LED → ardhi.', 'Ongeza kipingamizi (1 kΩ) na LED. Iwake tu kitufe kikibonyezwa.']],
      quiz: { q: 'Diodi sambamba na koili hutumika…', options: ['kunyonya mwiba wa volteji wakati wa kukata', 'kuwasha relei haraka zaidi', 'kuzuia betri kuisha chaji'], why: 'Koili hupinga kusimama ghafla kwa mkondo: diodi huipa njia ya kuisha bila volteji kupita kiasi.' } },
    ne555: { goal: 'Fanya LED ipepese yenyewe kwa mzunguko wa NE555.', steps: [
      ['Unganisha pini 2 (TRIG) na pini 6 (THR).', wire],
      ['Ongeza kipingamizi cha 10 kΩ kati ya + ya betri na pini 7 (DIS).'],
      ['Ongeza kipingamizi cha 47 kΩ kati ya pini 7 na pini 6.'],
      ['Ongeza kapasita ya 10 µF kati ya pini 6 na ardhi.', 'Weka thamani vizuri: 10u.'],
      ['LED inapaswa kupepesa.', 'Ikibaki imewaka bila kupepesa, angalia thamani: 10 kΩ, 47 kΩ na 10 µF.']],
      quiz: { q: 'Ili LED ipepese polepole zaidi, tunaweza…', options: ['kuongeza kapasita ya 10 µF', 'kupunguza kapasita ya 10 µF', 'kubadilisha rangi ya LED'], why: 'Kapasita kubwa zaidi huchukua muda mrefu kujaa na kutoka chaji.' } },
    blink: { goal: 'Fanya LED ipepese kwa programu kwenye bodi ya Arduino Uno.', steps: [
      ['Ongeza kipingamizi na LED.', add],
      ['Unganisha D8 → kipingamizi → LED (A), kisha katodi (K) na pini ya GND ya bodi.', wire],
      ['Andika programu inayopepesa LED, kisha anza uigaji.', 'Ndani ya setup(): pinMode(8, OUTPUT); Ndani ya loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
      quiz: { q: 'delay(500) husubiri…', options: ['nusu sekunde', 'sekunde tano', 'sekunde 500'], why: 'delay() huhesabu kwa milisekunde: 500 ms ni nusu sekunde.' } },
    doorbell: { goal: 'Bodi inasoma kitufe na kulia kengele (buzzer).', steps: [
      ['Ongeza kitufe cha kubonyeza na buzzer.', add],
      ['Unganisha kitufe kati ya D2 na GND.', wire],
      ['Unganisha buzzer: + kwenye D8, − kwenye GND.', wire],
      ['Panga programu: buzzer hulia tu unapobonyeza.', 'pinMode(2, INPUT_PULLUP); kitufe kikibonyezwa husomwa LOW. Tumia tone(8, 440); na noTone(8);']],
      quiz: { q: 'Kwa INPUT_PULLUP, kitufe kimeachiliwa, digitalRead hutoa…', options: ['HIGH', 'LOW', 'thamani yoyote tu'], why: 'Kipingamizi cha ndani cha pull-up hukishikilia kiingizo kwenye hali ya juu: hakibaki kamwe “hewani” kupokea usumbufu (EMC).' } },
    dimmer: { goal: 'Potentiomita hurekebisha mwangaza wa LED.', steps: [
      ['Ongeza potentiomita.', add],
      ['Unganisha ncha zake (1 na 3) na 5V na GND, na kitelezi (2) na A0.', wire],
      ['Panga programu: mwangaza ufuate potentiomita.', 'analogRead(A0) hutoa 0 hadi 1023; analogWrite(9, thamani) inatarajia 0 hadi 255: gawanya kwa 4.']],
      quiz: { q: 'analogWrite(9, 64) hutuma kwenye pini…', options: ['5 V robo ya muda, kwa kasi sana', 'volteji endelevu ya 1,25 V', '64 V'], why: 'Hii ni PWM: pini inajua 0 V na 5 V tu, na jicho huona wastani. Mabadiliko haya ya haraka hutoa usumbufu: weka waya fupi (EMC).' } },
    servo: { goal: 'Potentiomita huchagua pembe ya servomota.', steps: [
      ['Ongeza servomota.', add],
      ['Unganisha VCC na 5V, GND na GND, na SIG na D6.', wire],
      ['Ongeza kapasita ya 100 µF kati ya VCC na GND, karibu na servo.', 'Wakati wa kuanza, motor huvuta mkondo wa ghafla unaoweza kuzima bodi na kuvuruga vipimo (EMC). Thamani: 100u.'],
      ['Panga programu: pembe ifuate potentiomita.', 'Ndani ya setup(): bras.attach(6); Ndani ya loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
      quiz: { q: 'Servomota kubwa inapaswa kupewa umeme…', options: ['na chanzo tofauti, ardhi zikiunganishwa', 'na pini ya kutoa ya bodi', 'bila ardhi ya pamoja'], why: 'Bodi haiwezi kutoa mkondo wake. Ardhi ya pamoja huipa ishara marejeo yake.' } },
  };
  return m;
})();

export const MISSIONS_L: Record<string, Record<string, MissionL>> = Object.fromEntries(Object.entries({ ...MORE_L, pt, sw }).map(([l, m]) => [l, { ...m, ...AOP_L[l], ...MOS_L[l], ...SCR_L[l], ...TRI_L[l], ...DIA_L[l], ...IGB_L[l], ...JFE_L[l], ...PMO_L[l], ...PNP_L[l], ...IND_L[l], ...ZEN_L[l], ...SCH_L[l], ...TVS_L[l], ...DIO_L[l], ...CAP_L[l], ...SUP_L[l], ...FER_L[l], ...REG_L[l], ...DEC_L[l], ...GAT_L[l], ...CAN_L[l], ...MCU_L[l], ...LDR_L[l], ...NTC_L[l], ...PTC_L[l], ...MOV_L[l], ...XFO_L[l], ...QTZ_L[l], ...INT_L[l], ...PHO_L[l], ...OPT_L[l], ...POT_L[l], ...BUZ_L[l], ...MEL_L[l], ...REL_L[l], ...AUT_L[l], ...FUS_L[l] }]));

// Circuit de départ : titre, notes et, pour les missions de programmation, la consigne en tête du programme.
// [titre, notes?, consigne du programme?] — dans l'ordre de missions.ts, mêmes ids.
type Start = [string, string?, string?];
const START: Record<string, Record<string, Start>> = {
  ...MORE_START,
  pt: {
    led: ['Missão: acender um LED'],
    button: ['Missão: comandar o LED', 'O LED está sempre aceso. Adicione um botão para o comandar.'],
    breadboard: ['Missão: a placa de ensaio', 'Pilha de 9 V, resistência, LED: a montar na placa.'],
    pcb: ['Missão: a placa impressa', 'Pilha de 9 V, resistência, LED: a transformar em placa.'],
    npn: ['Missão: o transístor', 'O LED está sempre aceso. Um transístor NPN vai comandá-lo.'],
    relay: ['Missão: o relé', 'O botão já comanda o transístor. Adicione o relé. Contactos só em muito baixa tensão.'],
    ne555: ['Missão: o pisca-pisca', 'Alimentação (com o condensador de desacoplamento C1) e LED já ligados. Falta o que dá o ritmo.'],
    blink: ['Missão: primeiro programa', 'Uma placa Arduino Uno, para ligar e programar.', 'Faça piscar o LED ligado ao pino 8.'],
    doorbell: ['Missão: a campainha', 'Botão em D2, campainha em D8.', 'A campainha (D8) toca enquanto o botão (D2) estiver premido.'],
    dimmer: ['Missão: o regulador', 'O LED já está ligado a D9, uma saída PWM.', 'O LED (D9) acompanha o potenciómetro (A0).'],
    servo: ['Missão: o servomotor', 'O potenciómetro já está ligado a A0.', 'O servomotor (D6) acompanha o potenciómetro (A0).'],
  },
  sw: {
    led: ['Misheni: washa LED'],
    button: ['Misheni: dhibiti LED', 'LED imewaka kila wakati. Ongeza kitufe cha kuidhibiti.'],
    breadboard: ['Misheni: ubao wa majaribio', 'Betri ya 9 V, kipingamizi, LED: vya kuwekwa kwenye ubao.'],
    pcb: ['Misheni: bodi iliyochapishwa', 'Betri ya 9 V, kipingamizi, LED: vya kugeuzwa kuwa bodi.'],
    npn: ['Misheni: transistori', 'LED imewaka kila wakati. Transistori ya NPN itaidhibiti.'],
    relay: ['Misheni: relei', 'Kitufe tayari kinadhibiti transistori. Ongeza relei. Miguso kwa volteji ya chini sana tu.'],
    ne555: ['Misheni: kipepesi', 'Nishati (pamoja na kapasita ya kuchuja C1) na LED tayari zimeunganishwa. Kinachokosekana ni kinachotoa mdundo.'],
    blink: ['Misheni: programu ya kwanza', 'Bodi ya Arduino Uno, ya kuunganisha na kuprogramu.', 'Pepesa LED iliyounganishwa kwenye pini 8.'],
    doorbell: ['Misheni: kengele ya mlango', 'Kitufe kwenye D2, buzzer kwenye D8.', 'Buzzer (D8) hulia kitufe (D2) kikibonyezwa.'],
    dimmer: ['Misheni: kirekebisha mwanga', 'LED tayari imeunganishwa kwenye D9, pato la PWM.', 'LED (D9) hufuata potentiomita (A0).'],
    servo: ['Misheni: servomota', 'Potentiomita tayari imeunganishwa kwenye A0.', 'Servomota (D6) hufuata potentiomita (A0).'],
  },
};
// Traduit le circuit de départ d'une mission (sans effet pour le français).
export function localStart<T extends { title: string; notes?: string; parts: { props: Record<string, string> }[] }>(c: T, id: string, lang: string): T {
  const s = START[lang]?.[id] ?? AOP_START[lang]?.[id] ?? MOS_START[lang]?.[id] ?? SCR_START[lang]?.[id] ?? TRI_START[lang]?.[id] ?? DIA_START[lang]?.[id] ?? IGB_START[lang]?.[id] ?? JFE_START[lang]?.[id] ?? PMO_START[lang]?.[id] ?? PNP_START[lang]?.[id] ?? IND_START[lang]?.[id] ?? ZEN_START[lang]?.[id] ?? SCH_START[lang]?.[id] ?? TVS_START[lang]?.[id] ?? DIO_START[lang]?.[id] ?? CAP_START[lang]?.[id] ?? SUP_START[lang]?.[id] ?? FER_START[lang]?.[id] ?? REG_START[lang]?.[id] ?? DEC_START[lang]?.[id] ?? GAT_START[lang]?.[id] ?? CAN_START[lang]?.[id] ?? MCU_START[lang]?.[id] ?? LDR_START[lang]?.[id] ?? NTC_START[lang]?.[id] ?? PTC_START[lang]?.[id] ?? MOV_START[lang]?.[id] ?? XFO_START[lang]?.[id] ?? QTZ_START[lang]?.[id] ?? INT_START[lang]?.[id] ?? PHO_START[lang]?.[id] ?? OPT_START[lang]?.[id] ?? POT_START[lang]?.[id] ?? BUZ_START[lang]?.[id] ?? MEL_START[lang]?.[id] ?? REL_START[lang]?.[id] ?? AUT_START[lang]?.[id] ?? FUS_START[lang]?.[id]; if (!s) return c;
  const parts = s[2] ? c.parts.map(p => typeof p.props.code === 'string' ? { ...p, props: { ...p.props, code: p.props.code.replace(/^(#include[^\n]*\nServo[^\n]*\n\n)?\/\/ [^\n]*/, (_, top = '') => `${top}// ${s[2]}`) } } : p) : c.parts;
  return { ...c, title: s[0], ...(c.notes !== undefined && s[1] ? { notes: s[1] } : {}), parts };
}
