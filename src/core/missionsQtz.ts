// Mission « Le quartz » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsXfo.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const QTZ_L: Record<string, Record<string, MissionL>> = {
  en: { quartz: { goal: 'Discover the quartz crystal: a blade that vibrates at a very precise frequency. It blocks DC and only lets its own frequency through well.', steps: [
    ['Add a watch crystal from the catalogue (search “XTAL”, the 32.768 kHz one).', 'The “＋ parts” drawer opens the catalogue; it has two pins, with no polarity. Its value is its resonant frequency.'],
    ['Place it between battery + and R1: delete the wire between battery + and R1, then go through the crystal. The LED goes off.', 'Tap the wire, then “Delete”. With DC the crystal behaves like a tiny capacitor: nothing gets through.'],
    ['Set the battery to “9V~1k” (alternating, 1 kHz): the LED stays off.', 'Double-tap the battery. Far from its frequency, the crystal has a very high impedance.'],
    ['Now set “9V~32.768k”, the crystal frequency: the LED lights up.', 'At resonance the crystal impedance drops and current flows. The simulation gives it a much wider resonance than in reality, where the tolerance is about 0.002 %.'],
    ],
    quiz: { q: 'Why is a crystal placed next to a microcontroller?', options: ['to give it a very precise clock rhythm', 'to store energy', 'to protect against surges'], why: 'In an oscillator with two small capacitors (12 to 33 pF), the crystal sets the frequency to within a few tens of parts per million. 32,768 = 2¹⁵: dividing by two fifteen times gives a watch exactly one pulse per second.' } } },
  de: { quartz: { goal: 'Lernen Sie den Quarz kennen: ein Plättchen, das mit sehr genauer Frequenz schwingt. Er sperrt Gleichstrom und lässt nur seine eigene Frequenz gut durch.', steps: [
    ['Fügen Sie einen Uhrenquarz aus dem Katalog hinzu (suchen Sie „XTAL“, den mit 32,768 kHz).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; er hat zwei Pins, ohne Polarität. Sein Wert ist seine Resonanzfrequenz.'],
    ['Setzen Sie ihn zwischen Batterie + und R1: Löschen Sie den Draht zwischen Batterie + und R1 und führen Sie den Strom über den Quarz. Die LED geht aus.', 'Tippen Sie den Draht an, dann „Löschen“. Bei Gleichstrom verhält sich der Quarz wie ein winziger Kondensator: Nichts kommt durch.'],
    ['Stellen Sie die Batterie auf „9V~1k“ (Wechselspannung, 1 kHz): Die LED bleibt aus.', 'Tippen Sie die Batterie doppelt an. Fern seiner Frequenz hat der Quarz eine sehr hohe Impedanz.'],
    ['Stellen Sie nun „9V~32.768k“ ein, die Quarzfrequenz: Die LED leuchtet.', 'Bei Resonanz sinkt die Impedanz und Strom fließt. Die Simulation gibt ihm eine viel breitere Resonanz als in Wirklichkeit, wo die Toleranz etwa 0,002 % beträgt.'],
    ],
    quiz: { q: 'Warum sitzt ein Quarz neben einem Mikrocontroller?', options: ['um ihm einen sehr genauen Takt zu geben', 'um Energie zu speichern', 'zum Schutz vor Überspannungen'], why: 'In einem Oszillator mit zwei kleinen Kondensatoren (12 bis 33 pF) legt der Quarz die Frequenz auf einige zehn Millionstel genau fest. 32 768 = 2¹⁵: Fünfzehnmal halbiert, erhält eine Uhr genau einen Impuls pro Sekunde.' } } },
  ar: { quartz: { goal: 'اكتشف الكوارتز: شريحة تهتز بتردد دقيق جدًا. يحجب التيار المستمر ولا يمرر جيدًا إلا تردده الخاص.', steps: [
    ['أضف كوارتز ساعة من الكتالوج (ابحث عن «XTAL»، ذا التردد 32.768 kHz).', 'يفتح الدرج «＋ قطع» الكتالوج؛ له رجلان بلا قطبية. وقيمته هي تردد رنينه.'],
    ['ضعه بين + البطارية و R1: احذف السلك بين + البطارية و R1، ثم مرّ عبر الكوارتز. تنطفئ الـ LED.', 'المس السلك ثم «حذف». في التيار المستمر يتصرف الكوارتز كمكثف صغير جدًا: لا يمر شيء.'],
    ['اضبط البطارية على «9V~1k» (متناوب، 1 kHz): تبقى الـ LED مطفأة.', 'المس البطارية مرتين. بعيدًا عن تردده تكون ممانعة الكوارتز عالية جدًا.'],
    ['اضبط الآن «9V~32.768k»، تردد الكوارتز: تضيء الـ LED.', 'عند الرنين تنخفض ممانعة الكوارتز ويمر التيار. تمنحه المحاكاة رنينًا أعرض بكثير من الواقع، حيث الانحراف المسموح نحو 0.002 %.'],
    ],
    quiz: { q: 'لماذا يوضع كوارتز بجانب المتحكم الدقيق؟', options: ['ليعطيه إيقاع ساعة دقيقًا جدًا', 'لتخزين الطاقة', 'للحماية من اندفاعات الجهد'], why: 'داخل مذبذب مع مكثفين صغيرين (12 إلى 33 pF) يثبّت الكوارتز التردد بدقة بضع عشرات من الأجزاء في المليون. 32768 = 2¹⁵: بالقسمة على اثنين خمس عشرة مرة تحصل الساعة على نبضة واحدة بالضبط في الثانية.' } } },
  pt: { quartz: { goal: 'Descubra o quartzo: uma lâmina que vibra a uma frequência muito precisa. Bloqueia a corrente contínua e só deixa passar bem a sua própria frequência.', steps: [
    ['Adicione um quartzo de relógio do catálogo (procure «XTAL», o de 32,768 kHz).', 'A gaveta «＋ peças» abre o catálogo; tem dois pinos, sem polaridade. O seu valor é a frequência de ressonância.'],
    ['Coloque-o entre a pilha + e R1: apague o fio entre pilha + e R1 e passe pelo quartzo. O LED apaga-se.', 'Toque no fio e depois em «Apagar». Em contínua o quartzo comporta-se como um condensador minúsculo: nada passa.'],
    ['Regule a pilha para «9V~1k» (alternada, 1 kHz): o LED continua apagado.', 'Toque duas vezes na pilha. Longe da sua frequência, o quartzo tem uma impedância muito alta.'],
    ['Regule agora «9V~32.768k», a frequência do quartzo: o LED acende-se.', 'Na ressonância a impedância do quartzo baixa e a corrente passa. A simulação dá-lhe uma ressonância muito mais larga do que na realidade, onde a tolerância é de cerca de 0,002 %.'],
    ],
    quiz: { q: 'Porque se coloca um quartzo ao lado de um microcontrolador?', options: ['para lhe dar um ritmo de relógio muito preciso', 'para armazenar energia', 'para proteger contra sobretensões'], why: 'Num oscilador com dois pequenos condensadores (12 a 33 pF), o quartzo fixa a frequência com um erro de poucas dezenas de partes por milhão. 32 768 = 2¹⁵: dividindo quinze vezes por dois, um relógio obtém exatamente um impulso por segundo.' } } },
  sw: { quartz: { goal: 'Gundua kwatzi: kipande kinachotetemeka kwa masafa sahihi sana. Huzuia mkondo wa moja kwa moja na hupitisha vizuri masafa yake tu.', steps: [
    ['Ongeza kwatzi ya saa kutoka katalogi (tafuta «XTAL», ile ya 32.768 kHz).', 'Droo ya «＋ vipuri» hufungua katalogi; ina pini mbili, bila ncha. Thamani yake ni masafa yake ya mwangwi.'],
    ['Iweke kati ya betri + na R1: futa waya kati ya betri + na R1, kisha pitia kwenye kwatzi. LED inazimika.', 'Gusa waya, kisha «Futa». Kwa mkondo wa moja kwa moja kwatzi hufanya kama kapasita ndogo sana: hakuna kinachopita.'],
    ['Weka betri kuwa «9V~1k» (mbadala, 1 kHz): LED inabaki imezimika.', 'Gusa mara mbili betri. Mbali na masafa yake, kwatzi ina ukinzani mkubwa sana.'],
    ['Sasa weka «9V~32.768k», masafa ya kwatzi: LED inawaka.', 'Kwenye mwangwi ukinzani wa kwatzi hushuka na mkondo hupita. Uigaji unaipa mwangwi mpana zaidi kuliko halisi, ambapo tofauti inayokubalika ni takriban 0.002 %.'],
    ],
    quiz: { q: 'Kwa nini kwatzi huwekwa kando ya kidhibiti kidogo?', options: ['ili kukipa mdundo wa saa ulio sahihi sana', 'kuhifadhi nishati', 'kulinda dhidi ya miruko ya volti'], why: 'Ndani ya kizalisha mawimbi chenye kapasita mbili ndogo (12 hadi 33 pF), kwatzi huweka masafa kwa usahihi wa sehemu chache kumi kwa milioni. 32768 = 2¹⁵: kwa kugawanya kwa mbili mara kumi na tano, saa hupata mpigo mmoja kamili kila sekunde.' } } },
  es: { quartz: { goal: 'Descubre el cuarzo: una lámina que vibra a una frecuencia muy precisa. Bloquea la corriente continua y solo deja pasar bien su propia frecuencia.', steps: [
    ['Añade un cuarzo de reloj del catálogo (busca «XTAL», el de 32,768 kHz).', 'El cajón «＋ piezas» abre el catálogo; tiene dos pines, sin polaridad. Su valor es la frecuencia de resonancia.'],
    ['Ponlo entre la pila + y R1: borra el cable entre pila + y R1 y pasa por el cuarzo. El LED se apaga.', 'Toca el cable y luego «Borrar». En continua el cuarzo se comporta como un condensador diminuto: no pasa nada.'],
    ['Ajusta la pila a «9V~1k» (alterna, 1 kHz): el LED sigue apagado.', 'Toca dos veces la pila. Lejos de su frecuencia, el cuarzo tiene una impedancia muy alta.'],
    ['Ahora ajusta «9V~32.768k», la frecuencia del cuarzo: el LED se enciende.', 'En resonancia la impedancia del cuarzo baja y la corriente pasa. La simulación le da una resonancia mucho más ancha que en la realidad, donde la tolerancia es de un 0,002 % aproximadamente.'],
    ],
    quiz: { q: '¿Por qué se pone un cuarzo junto a un microcontrolador?', options: ['para darle un ritmo de reloj muy preciso', 'para almacenar energía', 'para proteger contra sobretensiones'], why: 'En un oscilador con dos pequeños condensadores (12 a 33 pF), el cuarzo fija la frecuencia con un error de unas decenas de partes por millón. 32 768 = 2¹⁵: dividiendo quince veces entre dos, un reloj obtiene exactamente un pulso por segundo.' } } },
};

export const QTZ_START: Record<string, Record<string, Start>> = {
  en: { quartz: ['Mission: the crystal', 'The LED is on at 9 V. Diode D1, fitted backwards across it, will serve the alternating current.'] },
  de: { quartz: ['Mission: der Quarz', 'Die LED leuchtet an 9 V. Die Diode D1, verkehrt herum parallel dazu, dient dem Wechselstrom.'] },
  ar: { quartz: ['مهمة: الكوارتز', 'الـ LED مضاءة على 9 V. الدايود D1 الموصول عكسها على التوازي سيخدم التيار المتناوب.'] },
  pt: { quartz: ['Missão: o quartzo', 'O LED está aceso com 9 V. O díodo D1, montado ao contrário em paralelo, servirá para a corrente alternada.'] },
  sw: { quartz: ['Misheni: kwatzi', 'LED inawaka kwa 9 V. Diodi D1, iliyowekwa kinyume sambamba nayo, itahudumia mkondo mbadala.'] },
  es: { quartz: ['Misión: el cuarzo', 'El LED está encendido con 9 V. El diodo D1, montado al revés en paralelo, servirá para la corriente alterna.'] },
};
