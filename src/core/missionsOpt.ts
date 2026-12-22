// Mission « L'optocoupleur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsPho.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const OPT_L: Record<string, Record<string, MissionL>> = {
  en: { opto: { goal: 'Discover the optocoupler: an LED and a phototransistor in one package. The command travels as light, with no wire at all between the two sides.', steps: [
    ['Add an optocoupler from the catalogue (search “PC817”).', 'The “＋ parts” drawer opens the catalogue. A and K are the input LED; C and E the output phototransistor.'],
    ['Input side: connect R2 to the anode (A), and the cathode (K) to the − of battery VCC2.', 'Tap one pin, then the other. Do not add a ground on this side: the two circuits must stay separate.'],
    ['Output side: delete the wire between the LED and ground, then connect the LED cathode (K) to the collector (C), and the emitter (E) to ground. The LED only lights while the button is pressed.', 'Tap the wire, then “Delete”. The phototransistor goes in series with the LED, like a switch driven by light.'],
    ],
    quiz: { q: 'What is the main benefit of an optocoupler?', options: ['it electrically isolates the command from the controlled circuit', 'it strongly amplifies the current', 'it supplies power to the output'], why: 'Only light crosses over: a surge or noise on the output side does not reach the command. It is the usual protection of PLC inputs and the feedback of mains power supplies. The output keeps its own supply.' } } },
  de: { opto: { goal: 'Lernen Sie den Optokoppler kennen: eine LED und ein Fototransistor im selben Gehäuse. Der Befehl reist als Licht, ohne jeden Draht zwischen beiden Seiten.', steps: [
    ['Fügen Sie einen Optokoppler aus dem Katalog hinzu (suchen Sie „PC817“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. A und K sind die Eingangs-LED; C und E der Ausgangs-Fototransistor.'],
    ['Eingangsseite: Verbinden Sie R2 mit der Anode (A) und die Kathode (K) mit dem − der Batterie VCC2.', 'Tippen Sie einen Anschluss an, dann den anderen. Fügen Sie auf dieser Seite keine Masse hinzu: Beide Kreise müssen getrennt bleiben.'],
    ['Ausgangsseite: Löschen Sie den Draht zwischen LED und Masse, verbinden Sie dann die Kathode (K) der LED mit dem Kollektor (C) und den Emitter (E) mit Masse. Die LED leuchtet nur bei gedrücktem Taster.', 'Tippen Sie den Draht an, dann „Löschen“. Der Fototransistor liegt in Reihe mit der LED, wie ein vom Licht gesteuerter Schalter.'],
    ],
    quiz: { q: 'Was ist der wichtigste Vorteil eines Optokopplers?', options: ['er trennt die Steuerung galvanisch vom gesteuerten Kreis', 'er verstärkt den Strom stark', 'er versorgt den Ausgang mit Energie'], why: 'Nur Licht gelangt hinüber: Eine Überspannung oder Störung auf der Ausgangsseite erreicht die Steuerung nicht. So schützt man SPS-Eingänge und führt in Netzteilen die Regelgröße zurück. Der Ausgang behält seine eigene Versorgung.' } } },
  ar: { opto: { goal: 'اكتشف القارن الضوئي: LED وترانزستور ضوئي في غلاف واحد. ينتقل الأمر على شكل ضوء، دون أي سلك بين الجهتين.', steps: [
    ['أضف قارنًا ضوئيًا من الكتالوج (ابحث عن «PC817»).', 'يفتح الدرج «＋ قطع» الكتالوج. A و K هما LED الدخل؛ و C و E الترانزستور الضوئي للخرج.'],
    ['جهة الدخل: صِل R2 بالمصعد (A)، والمهبط (K) بسالب البطارية VCC2.', 'المس طرفًا ثم الآخر. لا تضف أرضيًا في هذه الجهة: يجب أن تبقى الدارتان منفصلتين.'],
    ['جهة الخرج: احذف السلك بين الـ LED والأرضي، ثم صِل مهبط (K) الـ LED بالمجمع (C)، والباعث (E) بالأرضي. لا تضيء الـ LED إلا عند الضغط على الزر.', 'المس السلك ثم «حذف». يوضع الترانزستور الضوئي على التوالي مع الـ LED كمفتاح يتحكم فيه الضوء.'],
    ],
    quiz: { q: 'ما الفائدة الرئيسية للقارن الضوئي؟', options: ['يعزل دارة التحكم كهربائيًا عن الدارة المتحكم بها', 'يضخم التيار بقوة', 'يزود الخرج بالطاقة'], why: 'الضوء وحده يعبر: فلا يصل ارتفاع الجهد أو التشويش من جهة الخرج إلى دارة التحكم. إنه الحماية المعتادة لمداخل المتحكمات الصناعية ولدارة التغذية الراجعة في مزودات الطاقة. ويحتفظ الخرج بتغذيته الخاصة.' } } },
  pt: { opto: { goal: 'Descubra o optoacoplador: um LED e um fototransístor no mesmo encapsulamento. A ordem passa pela luz, sem nenhum fio entre os dois lados.', steps: [
    ['Adicione um optoacoplador do catálogo (procure “PC817”).', 'A gaveta “＋ peças” abre o catálogo. A e K são o LED de entrada; C e E o fototransístor de saída.'],
    ['Lado da entrada: ligue R2 ao ânodo (A) e o cátodo (K) ao − da pilha VCC2.', 'Toque num pino e depois no outro. Não adicione massa deste lado: os dois circuitos devem ficar separados.'],
    ['Lado da saída: elimine o fio entre o LED e a massa, depois ligue o cátodo (K) do LED ao coletor (C) e o emissor (E) à massa. O LED só acende com o botão premido.', 'Toque no fio e depois em “Eliminar”. O fototransístor fica em série com o LED, como um interruptor comandado pela luz.'],
    ],
    quiz: { q: 'Qual é a principal vantagem de um optoacoplador?', options: ['isolar eletricamente o comando do circuito comandado', 'amplificar fortemente a corrente', 'fornecer energia à saída'], why: 'Só a luz atravessa: uma sobretensão ou interferência no lado da saída não chega ao comando. É a proteção habitual das entradas de autómatos e a realimentação das fontes ligadas à rede. A saída mantém a sua própria alimentação.' } } },
  sw: { opto: { goal: 'Ijue kiunganishi cha mwanga (optocoupler): LED na fototransistori ndani ya kifurushi kimoja. Amri husafiri kama mwanga, bila waya wowote kati ya pande mbili.', steps: [
    ['Ongeza optocoupler kutoka katalogi (tafuta “PC817”).', 'Droo ya “＋ vipande” hufungua katalogi. A na K ni LED ya ingizo; C na E ni fototransistori ya tokeo.'],
    ['Upande wa ingizo: unganisha R2 na anodi (A), na kathodi (K) na − ya betri VCC2.', 'Gusa pini moja kisha nyingine. Usiongeze ardhi upande huu: saketi hizi mbili lazima zibaki zimetengana.'],
    ['Upande wa tokeo: futa waya kati ya LED na ardhi, kisha unganisha kathodi (K) ya LED na kikusanyaji (C), na kitoaji (E) na ardhi. LED inawaka tu kitufe kikibonyezwa.', 'Gusa waya, kisha “Futa”. Fototransistori inakaa mfululizo na LED, kama swichi inayoendeshwa na mwanga.'],
    ],
    quiz: { q: 'Faida kuu ya optocoupler ni ipi?', options: ['hutenga kiumeme amri na saketi inayoamriwa', 'huongeza mkondo kwa nguvu', 'hulipa tokeo nishati'], why: 'Mwanga tu ndio unaovuka: mshtuko wa volteji au mwingiliano upande wa tokeo haufikii amri. Ndiyo kinga ya kawaida ya viingizo vya PLC na mrejesho wa vyanzo vya umeme vya gridi. Tokeo hubaki na chanzo chake.' } } },
  es: { opto: { goal: 'Descubre el optoacoplador: un LED y un fototransistor en el mismo encapsulado. La orden viaja como luz, sin ningún cable entre los dos lados.', steps: [
    ['Añade un optoacoplador del catálogo (busca «PC817»).', 'El cajón «＋ piezas» abre el catálogo. A y K son el LED de entrada; C y E el fototransistor de salida.'],
    ['Lado de entrada: conecta R2 al ánodo (A) y el cátodo (K) al − de la pila VCC2.', 'Toca un pin y luego el otro. No añadas masa en este lado: los dos circuitos deben quedar separados.'],
    ['Lado de salida: borra el cable entre el LED y la masa, después conecta el cátodo (K) del LED al colector (C) y el emisor (E) a masa. El LED solo se enciende con el botón pulsado.', 'Toca el cable y luego «Borrar». El fototransistor va en serie con el LED, como un interruptor mandado por la luz.'],
    ],
    quiz: { q: '¿Cuál es la principal ventaja de un optoacoplador?', options: ['aislar eléctricamente el mando del circuito mandado', 'amplificar mucho la corriente', 'dar energía a la salida'], why: 'Solo pasa la luz: una sobretensión o un parásito en el lado de salida no llega al mando. Es la protección habitual de las entradas de autómatas y la realimentación de las fuentes de red. La salida conserva su propia alimentación.' } } },
};

export const OPT_START: Record<string, Record<string, Start>> = {
  en: { opto: ['Mission: the optocoupler', 'On the right, an LED on its 9 V battery. On the left, a 5 V battery, a button and R2, with no common ground. An optocoupler will link them with light.'] },
  de: { opto: ['Mission: der Optokoppler', 'Rechts eine LED an ihrer 9-V-Batterie. Links eine 5-V-Batterie, ein Taster und R2, ohne gemeinsame Masse. Ein Optokoppler verbindet sie durch Licht.'] },
  ar: { opto: ['مهمة: القارن الضوئي', 'على اليمين LED على بطاريتها 9 V. وعلى اليسار بطارية 5 V وزر و R2، دون أرضي مشترك. سيربط قارن ضوئي بينهما بالضوء.'] },
  pt: { opto: ['Missão: o optoacoplador', 'À direita, um LED na sua pilha de 9 V. À esquerda, uma pilha de 5 V, um botão e R2, sem massa comum. Um optoacoplador vai uni-los pela luz.'] },
  sw: { opto: ['Misheni: optocoupler', 'Kulia, LED kwenye betri yake ya 9 V. Kushoto, betri ya 5 V, kitufe na R2, bila ardhi ya pamoja. Optocoupler itaziunganisha kwa mwanga.'] },
  es: { opto: ['Misión: el optoacoplador', 'A la derecha, un LED con su pila de 9 V. A la izquierda, una pila de 5 V, un botón y R2, sin masa común. Un optoacoplador los unirá con luz.'] },
};
