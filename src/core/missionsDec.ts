// Mission « Le régulateur à découpage » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsReg.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const DEC_L: Record<string, Record<string, MissionL>> = {
  en: { decoup: { goal: 'Discover the switching regulator: it steps 12 V down to 5 V by chopping the current, and wastes very little as heat.', steps: [
    ['Add an LM2596 from the catalogue (search “LM2596”).', 'The “＋ parts” drawer opens the catalogue. VIN is the input, OUT the chopped output, FB the output voltage sense, /ON_OFF the standby.'],
    ['Power it: delete the wire between battery + and R1, then connect battery + → VIN and GND → ground.', 'Also connect /ON_OFF to ground: the chip is then always on.'],
    ['Add an inductor (“INDUCTOR”) between OUT and R1, and a Schottky diode (“1N5822”): anode (A) to ground, cathode (K) on OUT.', 'The datasheet advises 33 µH. The inductor stores energy while the internal switch is closed, then gives it back through the diode when it opens.'],
    ['Set the output to 5 V: 3 kΩ between the output (R1 side) and FB, 1 kΩ between FB and ground.', 'The chip adjusts its output to get 1.23 V on FB: Vout = 1.23 × (1 + 3000 / 1000) ≈ 4.9 V. Without these resistors never connect a fragile device: the output is not regulated.'],
    ['Add the capacitors: 100 µF between VIN and ground, 220 µF between the output (R1 side) and ground.', 'For EMC, the loop input capacitor, chip, diode must be as short as possible: the current in it is cut 150,000 times a second. Keep the FB wire away from the inductor.'],
    ],
    quiz: { q: 'Why does a switching regulator run much cooler than a 7805 going from 12 V to 5 V?', options: ['it cuts and restores the current instead of burning off the difference', 'it has a bigger package', 'it reduces the current the device asks for'], why: 'Its switch is either open or closed: it dissipates little, and the inductor smooths the result. Here the device takes 0.5 A at 5 V, but the battery supplies only about 0.26 A at 12 V, against more than 0.5 A with a 7805. The price: more parts and noise, to be filtered (ferrite, capacitors, short loops).' } } },
  de: { decoup: { goal: 'Lernen Sie den Schaltregler kennen: Er setzt 12 V auf 5 V herab, indem er den Strom zerhackt, und verschwendet dabei kaum Wärme.', steps: [
    ['Fügen Sie einen LM2596 aus dem Katalog hinzu (suchen Sie „LM2596“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. VIN ist der Eingang, OUT der getaktete Ausgang, FB die Messung der Ausgangsspannung, /ON_OFF der Ruhezustand.'],
    ['Versorgen Sie ihn: Löschen Sie den Draht zwischen Batterie + und R1, verbinden Sie dann Batterie + → VIN und GND → Masse.', 'Verbinden Sie auch /ON_OFF mit Masse: Der Baustein ist dann immer eingeschaltet.'],
    ['Fügen Sie eine Spule („INDUCTOR“) zwischen OUT und R1 ein und eine Schottky-Diode („1N5822“): Anode (A) an Masse, Kathode (K) an OUT.', 'Das Datenblatt empfiehlt 33 µH. Die Spule speichert Energie, solange der interne Schalter geschlossen ist, und gibt sie über die Diode zurück, wenn er öffnet.'],
    ['Stellen Sie den Ausgang auf 5 V ein: 3 kΩ zwischen Ausgang (Seite R1) und FB, 1 kΩ zwischen FB und Masse.', 'Der Baustein regelt seinen Ausgang so, dass an FB 1,23 V liegen: Ua = 1,23 × (1 + 3000 / 1000) ≈ 4,9 V. Ohne diese Widerstände nie ein empfindliches Gerät anschließen: Der Ausgang ist nicht geregelt.'],
    ['Fügen Sie die Kondensatoren ein: 100 µF zwischen VIN und Masse, 220 µF zwischen Ausgang (Seite R1) und Masse.', 'Für die EMV muss die Schleife Eingangskondensator, Baustein, Diode so kurz wie möglich sein: Ihr Strom wird 150 000-mal pro Sekunde unterbrochen. Halten Sie die FB-Leitung von der Spule fern.'],
    ],
    quiz: { q: 'Warum wird ein Schaltregler von 12 V auf 5 V viel weniger warm als ein 7805?', options: ['er schaltet den Strom aus und ein, statt die Differenz zu verheizen', 'er hat ein größeres Gehäuse', 'er verringert den Strombedarf des Geräts'], why: 'Sein Schalter ist entweder offen oder geschlossen: Er setzt wenig Wärme um, und die Spule glättet das Ergebnis. Hier nimmt das Gerät 0,5 A bei 5 V, die Batterie liefert aber nur etwa 0,26 A bei 12 V, gegenüber über 0,5 A mit einem 7805. Der Preis: mehr Bauteile und Störungen, die gefiltert werden müssen (Ferrit, Kondensatoren, kurze Schleifen).' } } },
  ar: { decoup: { goal: 'اكتشف المنظم التبديلي: يخفض 12 V إلى 5 V بتقطيع التيار، ولا يهدر إلا قليلًا على شكل حرارة.', steps: [
    ['أضف LM2596 من الكتالوج (ابحث عن «LM2596»).', 'يفتح الدرج «＋ قطع» الكتالوج. VIN الدخل، و OUT الخرج المقطَّع، و FB قياس جهد الخرج، و /ON_OFF وضع الاستعداد.'],
    ['غذِّه: احذف السلك بين + البطارية و R1، ثم صِل + البطارية ← VIN، و GND ← الأرضي.', 'صِل أيضًا /ON_OFF بالأرضي: تعمل الدارة عندئذ دائمًا.'],
    ['أضف ملفًا («INDUCTOR») بين OUT و R1، وصمام شوتكي («1N5822»): المصعد (A) إلى الأرضي، والمهبط (K) على OUT.', 'تنصح ورقة البيانات بـ 33 µH. يخزن الملف الطاقة عندما يكون المفتاح الداخلي مغلقًا، ثم يعيدها عبر الصمام عندما يُفتح.'],
    ['اضبط الخرج على 5 V: 3 kΩ بين الخرج (جهة R1) و FB، و 1 kΩ بين FB والأرضي.', 'تضبط الدارة خرجها لتحصل على 1.23 V عند FB: Vs = 1.23 × (1 + 3000 / 1000) ≈ 4.9 V. دون هاتين المقاومتين لا توصل جهازًا حساسًا أبدًا: الخرج غير منظم.'],
    ['أضف المكثفين: 100 µF بين VIN والأرضي، و 220 µF بين الخرج (جهة R1) والأرضي.', 'للتوافق الكهرومغناطيسي يجب أن تكون حلقة مكثف الدخل ثم الدارة ثم الصمام أقصر ما يمكن: يُقطع تيارها 150000 مرة في الثانية. أبعد سلك FB عن الملف.'],
    ],
    quiz: { q: 'لماذا يسخن المنظم التبديلي أقل بكثير من 7805 عند الانتقال من 12 V إلى 5 V؟', options: ['لأنه يقطع التيار ويعيده بدل حرق الفرق', 'لأن غلافه أكبر', 'لأنه يقلل التيار الذي يطلبه الجهاز'], why: 'مفتاحه إما مفتوح وإما مغلق: فلا يبدد إلا قليلًا، ويملّس الملف النتيجة. هنا يأخذ الجهاز 0.5 A تحت 5 V، لكن البطارية لا تعطي إلا نحو 0.26 A تحت 12 V، مقابل أكثر من 0.5 A مع 7805. الثمن: قطع أكثر وتشويش يجب ترشيحه (فيريت، مكثفات، حلقات قصيرة).' } } },
  pt: { decoup: { goal: 'Descubra o regulador comutado: baixa 12 V para 5 V cortando a corrente, e desperdiça muito pouco em calor.', steps: [
    ['Adicione um LM2596 do catálogo (procure “LM2596”).', 'A gaveta “＋ peças” abre o catálogo. VIN é a entrada, OUT a saída comutada, FB a medida da tensão de saída, /ON_OFF o modo de espera.'],
    ['Alimente-o: elimine o fio entre pilha + e R1, depois ligue pilha + → VIN e GND → massa.', 'Ligue também /ON_OFF à massa: o circuito fica sempre ligado.'],
    ['Adicione uma bobina (“INDUCTOR”) entre OUT e R1 e um díodo Schottky (“1N5822”): ânodo (A) à massa, cátodo (K) em OUT.', 'A ficha técnica aconselha 33 µH. A bobina armazena energia enquanto o interruptor interno está fechado e devolve-a pelo díodo quando abre.'],
    ['Ajuste a saída para 5 V: 3 kΩ entre a saída (lado de R1) e FB, 1 kΩ entre FB e a massa.', 'O circuito ajusta a saída para ter 1,23 V em FB: Vs = 1,23 × (1 + 3000 / 1000) ≈ 4,9 V. Sem estas resistências nunca ligue um aparelho frágil: a saída não está regulada.'],
    ['Adicione os condensadores: 100 µF entre VIN e a massa, 220 µF entre a saída (lado de R1) e a massa.', 'Em CEM, o anel condensador de entrada, circuito, díodo deve ser o mais curto possível: a corrente é aí cortada 150 000 vezes por segundo. Afaste o fio de FB da bobina.'],
    ],
    quiz: { q: 'Porque aquece um regulador comutado muito menos do que um 7805 ao passar de 12 V para 5 V?', options: ['corta e restabelece a corrente em vez de queimar a diferença', 'tem um encapsulamento maior', 'reduz a corrente pedida pelo aparelho'], why: 'O seu interruptor está aberto ou fechado: dissipa pouco, e a bobina alisa o resultado. Aqui o aparelho consome 0,5 A a 5 V, mas a pilha só fornece cerca de 0,26 A a 12 V, contra mais de 0,5 A com um 7805. O preço: mais componentes e interferências, a filtrar (ferrite, condensadores, anéis curtos).' } } },
  sw: { decoup: { goal: 'Ijue kidhibiti cha switching: kinashusha 12 V hadi 5 V kwa kukata mkondo, na kinapoteza joto kidogo sana.', steps: [
    ['Ongeza LM2596 kutoka katalogi (tafuta “LM2596”).', 'Droo ya “＋ vipuri” hufungua katalogi. VIN ni ingizo, OUT pato lililokatwakatwa, FB kipimo cha volteji ya pato, /ON_OFF hali ya kusubiri.'],
    ['Kipe umeme: futa waya kati ya betri + na R1, kisha unganisha betri + → VIN na GND → ardhi.', 'Unganisha pia /ON_OFF na ardhi: saketi inakuwa imewashwa daima.'],
    ['Ongeza koili (“INDUCTOR”) kati ya OUT na R1, na diodi ya Schottky (“1N5822”): anodi (A) ardhini, kathodi (K) kwenye OUT.', 'Karatasi ya data inashauri 33 µH. Koili huhifadhi nishati swichi ya ndani ikiwa imefungwa, kisha huirudisha kupitia diodi inapofunguka.'],
    ['Weka pato kwenye 5 V: 3 kΩ kati ya pato (upande wa R1) na FB, 1 kΩ kati ya FB na ardhi.', 'Saketi hurekebisha pato lake ili FB iwe na 1.23 V: Vs = 1.23 × (1 + 3000 / 1000) ≈ 4.9 V. Bila vipingamizi hivi usiunganishe kamwe kifaa dhaifu: pato halijadhibitiwa.'],
    ['Ongeza kapasita: 100 µF kati ya VIN na ardhi, 220 µF kati ya pato (upande wa R1) na ardhi.', 'Kwa CEM, kitanzi cha kapasita ya ingizo, saketi, diodi kiwe kifupi iwezekanavyo: mkondo wake hukatwa mara 150,000 kwa sekunde. Weka waya wa FB mbali na koili.'],
    ],
    quiz: { q: 'Kwa nini kidhibiti cha switching hupata joto kidogo sana kuliko 7805 kutoka 12 V hadi 5 V?', options: ['hukata na kurudisha mkondo badala ya kuchoma tofauti', 'kina kifurushi kikubwa zaidi', 'kinapunguza mkondo unaohitajiwa na kifaa'], why: 'Swichi yake ama iko wazi ama imefungwa: hupoteza kidogo, na koili hulainisha matokeo. Hapa kifaa kinachukua 0.5 A kwa 5 V, lakini betri inatoa takriban 0.26 A tu kwa 12 V, dhidi ya zaidi ya 0.5 A kwa 7805. Gharama yake: vipuri zaidi na kelele za kuchuja (feriti, kapasita, vitanzi vifupi).' } } },
  es: { decoup: { goal: 'Descubra el regulador conmutado: baja 12 V a 5 V troceando la corriente, y desperdicia muy poco en calor.', steps: [
    ['Añada un LM2596 del catálogo (busque “LM2596”).', 'El cajón “＋ piezas” abre el catálogo. VIN es la entrada, OUT la salida conmutada, FB la medida de la tensión de salida, /ON_OFF el reposo.'],
    ['Aliméntelo: borre el cable entre pila + y R1, luego conecte pila + → VIN y GND → masa.', 'Conecte también /ON_OFF a masa: así el circuito está siempre en marcha.'],
    ['Añada una bobina (“INDUCTOR”) entre OUT y R1 y un diodo Schottky (“1N5822”): ánodo (A) a masa, cátodo (K) en OUT.', 'La hoja de datos aconseja 33 µH. La bobina almacena energía mientras el interruptor interno está cerrado y la devuelve por el diodo cuando se abre.'],
    ['Ajuste la salida a 5 V: 3 kΩ entre la salida (lado de R1) y FB, 1 kΩ entre FB y masa.', 'El circuito ajusta su salida para tener 1,23 V en FB: Vs = 1,23 × (1 + 3000 / 1000) ≈ 4,9 V. Sin estas resistencias no conecte nunca un aparato delicado: la salida no está regulada.'],
    ['Añada los condensadores: 100 µF entre VIN y masa, 220 µF entre la salida (lado de R1) y masa.', 'En CEM, el bucle condensador de entrada, circuito, diodo debe ser lo más corto posible: su corriente se corta 150 000 veces por segundo. Aleje el cable de FB de la bobina.'],
    ],
    quiz: { q: '¿Por qué un regulador conmutado se calienta mucho menos que un 7805 al pasar de 12 V a 5 V?', options: ['corta y restablece la corriente en lugar de quemar la diferencia', 'tiene un encapsulado mayor', 'reduce la corriente que pide el aparato'], why: 'Su interruptor está abierto o cerrado: disipa poco, y la bobina alisa el resultado. Aquí el aparato toma 0,5 A a 5 V, pero la pila solo entrega unos 0,26 A a 12 V, frente a más de 0,5 A con un 7805. El precio: más componentes y ruido, que hay que filtrar (ferrita, condensadores, bucles cortos).' } } },
};

export const DEC_START: Record<string, Record<string, Start>> = {
  en: { decoup: ['Mission: the switching regulator', 'R1 stands for a device that must receive 5 V and draws 0.5 A. The battery gives 12 V: an LM2596 will step it down.'] },
  de: { decoup: ['Mission: der Schaltregler', 'R1 steht für ein Gerät, das 5 V braucht und 0,5 A aufnimmt. Die Batterie liefert 12 V: Ein LM2596 setzt sie herab.'] },
  ar: { decoup: ['مهمة: المنظم التبديلي', 'تمثل R1 جهازًا يجب أن يتلقى 5 V ويستهلك 0.5 A. تعطي البطارية 12 V: سيخفضها LM2596.'] },
  pt: { decoup: ['Missão: o regulador comutado', 'R1 representa um aparelho que tem de receber 5 V e consome 0,5 A. A pilha dá 12 V: um LM2596 vai baixá-la.'] },
  sw: { decoup: ['Misheni: kidhibiti cha switching', 'R1 inawakilisha kifaa kinachopaswa kupokea 5 V na kutumia 0.5 A. Betri inatoa 12 V: LM2596 itaishusha.'] },
  es: { decoup: ['Misión: el regulador conmutado', 'R1 representa un aparato que debe recibir 5 V y consume 0,5 A. La pila da 12 V: un LM2596 la bajará.'] },
};
