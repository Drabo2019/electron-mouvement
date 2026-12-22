// Mission « Les portes logiques » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsDec.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const GAT_L: Record<string, Record<string, MissionL>> = {
  en: { gates: { goal: 'Discover logic gates: the output follows a simple rule applied to the inputs. With NAND gates you can also build an AND.', steps: [
    ['Add a 74HC00 chip from the catalogue (search “74HC00”).', 'The “＋ parts” drawer opens the catalogue. Each gate has two inputs (1A, 1B) and one output (1Y).'],
    ['Power it: VCC to battery +, GND to ground, and 100 nF between VCC and ground.', 'For EMC, every logic chip has its own 100 nF decoupling capacitor, soldered as close as possible to VCC and GND: it supplies the current spikes at each change of state.'],
    ['Add two switches (“SW-TOGGLE”): COM to 1A and 1B, one contact to battery +, the other to ground. Connect 1Y to R1.', 'Run the simulation and tap the switches: the LED only goes out when both inputs are 1. That is NAND.'],
    ['Build an AND: connect 1Y to 2A and 2B, then R1 to 2Y instead of 1Y.', 'A NAND gate with both inputs joined inverts the signal. NAND followed by inversion gives AND: the LED only lights when both switches are at 1.'],
    ],
    quiz: { q: 'What should you do with the inputs of unused gates in a CMOS chip?', options: ['tie them to ground or to VCC', 'leave them floating', 'connect them to an unused output of another battery'], why: 'A floating CMOS input picks up noise and switches at random: the chip draws more current and disturbs its neighbours. Tie it to ground or VCC. The simulator reads it as 0: do not rely on that on a real board.' } } },
  de: { gates: { goal: 'Lernen Sie Logikgatter kennen: Der Ausgang folgt einer einfachen Regel für die Eingänge. Mit NAND-Gattern baut man auch ein UND.', steps: [
    ['Fügen Sie einen 74HC00 aus dem Katalog hinzu (suchen Sie „74HC00“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. Jedes Gatter hat zwei Eingänge (1A, 1B) und einen Ausgang (1Y).'],
    ['Versorgen Sie ihn: VCC an Batterie +, GND an Masse, und 100 nF zwischen VCC und Masse.', 'Für die EMV bekommt jeder Logikbaustein seinen eigenen 100-nF-Abblockkondensator, so nah wie möglich an VCC und GND gelötet: Er liefert die Stromspitzen bei jedem Zustandswechsel.'],
    ['Fügen Sie zwei Schalter („SW-TOGGLE“) hinzu: COM an 1A und 1B, ein Kontakt an Batterie +, der andere an Masse. Verbinden Sie 1Y mit R1.', 'Simulation starten und die Schalter antippen: Die LED geht nur aus, wenn beide Eingänge 1 sind. Das ist NAND.'],
    ['Bauen Sie ein UND: Verbinden Sie 1Y mit 2A und 2B, dann R1 mit 2Y statt mit 1Y.', 'Ein NAND-Gatter mit verbundenen Eingängen invertiert das Signal. NAND und danach invertiert ergibt UND: Die LED leuchtet nur, wenn beide Schalter auf 1 stehen.'],
    ],
    quiz: { q: 'Was macht man mit den Eingängen unbenutzter Gatter eines CMOS-Bausteins?', options: ['an Masse oder VCC legen', 'offen lassen', 'mit einem freien Ausgang einer anderen Batterie verbinden'], why: 'Ein offener CMOS-Eingang fängt Störungen ein und schaltet zufällig: Der Baustein braucht mehr Strom und stört seine Nachbarn. Legen Sie ihn an Masse oder VCC. Der Simulator liest ihn als 0: Verlassen Sie sich auf einer echten Platine nicht darauf.' } } },
  ar: { gates: { goal: 'اكتشف البوابات المنطقية: يتبع الخرج قاعدة بسيطة تطبق على المداخل. ببوابات NAND نصنع أيضًا بوابة AND.', steps: [
    ['أضف دارة 74HC00 من الكتالوج (ابحث عن «74HC00»).', 'يفتح الدرج «＋ قطع» الكتالوج. لكل بوابة مدخلان (1A و 1B) ومخرج (1Y).'],
    ['غذِّها: VCC إلى + البطارية، و GND إلى الأرضي، و 100 nF بين VCC والأرضي.', 'للتوافق الكهرومغناطيسي، لكل دارة منطقية مكثف فصل 100 nF خاص بها يُلحم أقرب ما يمكن إلى VCC و GND: يوفر نبضات التيار عند كل تغير للحالة.'],
    ['أضف مفتاحين («SW-TOGGLE»): COM إلى 1A و 1B، ونقطة تماس إلى + البطارية والأخرى إلى الأرضي. صِل 1Y بـ R1.', 'شغّل المحاكاة والمس المفتاحين: لا تنطفئ الـ LED إلا إذا كان المدخلان 1. هذه هي NAND.'],
    ['اصنع AND: صِل 1Y بـ 2A و 2B، ثم R1 بـ 2Y بدل 1Y.', 'بوابة NAND التي وُصل مدخلاها تعكس الإشارة. NAND ثم العكس يعطي AND: لا تضيء الـ LED إلا إذا كان المفتاحان على 1.'],
    ],
    quiz: { q: 'ماذا نفعل بمداخل البوابات غير المستعملة في دارة CMOS؟', options: ['نوصلها بالأرضي أو بـ VCC', 'نتركها معلقة', 'نوصلها بمخرج غير مستعمل لبطارية أخرى'], why: 'مدخل CMOS المعلق يلتقط التشويش ويتبدل عشوائيًا: فتستهلك الدارة أكثر وتزعج جاراتها. نثبته على الأرضي أو VCC. المحاكي يقرؤه 0: لا تعتمد على ذلك في لوحة حقيقية.' } } },
  pt: { gates: { goal: 'Descubra as portas lógicas: a saída segue uma regra simples aplicada às entradas. Com portas NAND também se faz um E.', steps: [
    ['Adicione um circuito 74HC00 do catálogo (procure “74HC00”).', 'A gaveta “＋ peças” abre o catálogo. Cada porta tem duas entradas (1A, 1B) e uma saída (1Y).'],
    ['Alimente-o: VCC na pilha +, GND à massa e 100 nF entre VCC e a massa.', 'Em CEM, cada circuito lógico tem o seu condensador de desacoplamento de 100 nF, soldado o mais perto possível de VCC e GND: fornece os picos de corrente em cada mudança de estado.'],
    ['Adicione dois interruptores (“SW-TOGGLE”): COM em 1A e 1B, um contacto na pilha +, o outro à massa. Ligue 1Y a R1.', 'Inicie a simulação e toque nos interruptores: o LED só se apaga quando as duas entradas estão a 1. É o NAND.'],
    ['Faça um E: ligue 1Y a 2A e 2B, depois R1 a 2Y em vez de 1Y.', 'Uma porta NAND com as entradas unidas inverte o sinal. NAND seguido de inversão dá E: o LED só acende com os dois interruptores a 1.'],
    ],
    quiz: { q: 'O que fazer com as entradas das portas não usadas de um circuito CMOS?', options: ['ligá-las à massa ou a VCC', 'deixá-las no ar', 'ligá-las a uma saída livre de outra pilha'], why: 'Uma entrada CMOS no ar capta interferências e comuta ao acaso: o circuito consome mais e perturba os vizinhos. Fixe-a à massa ou a VCC. O simulador lê-a como 0: não conte com isso numa placa real.' } } },
  sw: { gates: { goal: 'Ijue milango ya mantiki: pato hufuata kanuni rahisi inayotumika kwa maingizo. Kwa milango ya NAND unaweza pia kujenga AND.', steps: [
    ['Ongeza saketi ya 74HC00 kutoka katalogi (tafuta “74HC00”).', 'Droo ya “＋ vipuri” hufungua katalogi. Kila mlango una maingizo mawili (1A, 1B) na pato moja (1Y).'],
    ['Ipe umeme: VCC kwenye betri +, GND ardhini, na 100 nF kati ya VCC na ardhi.', 'Kwa CEM, kila saketi ya mantiki ina kapasita yake ya 100 nF, iliyouzwa karibu iwezekanavyo na VCC na GND: hutoa mipigo ya mkondo kila hali inapobadilika.'],
    ['Ongeza swichi mbili (“SW-TOGGLE”): COM kwenye 1A na 1B, mguso mmoja kwenye betri +, mwingine ardhini. Unganisha 1Y na R1.', 'Washa uigaji na uguse swichi: LED inazima tu maingizo yote mawili yakiwa 1. Hiyo ni NAND.'],
    ['Jenga AND: unganisha 1Y na 2A na 2B, kisha R1 na 2Y badala ya 1Y.', 'Mlango wa NAND ambao maingizo yake yameunganishwa hugeuza ishara. NAND kisha kugeuza hutoa AND: LED inawaka tu swichi zote mbili zikiwa 1.'],
    ],
    quiz: { q: 'Ufanye nini na maingizo ya milango isiyotumika katika saketi ya CMOS?', options: ['yaunganishe ardhini au kwenye VCC', 'yaache hewani', 'yaunganishe na pato lisilotumika la betri nyingine'], why: 'Ingizo la CMOS lililoachwa hewani hunasa kelele na hubadilika ovyo: saketi inatumia mkondo zaidi na kusumbua majirani. Lifunge ardhini au kwenye VCC. Kiigaji hulisoma kama 0: usitegemee hilo kwenye bodi halisi.' } } },
  es: { gates: { goal: 'Descubra las puertas lógicas: la salida sigue una regla sencilla aplicada a las entradas. Con puertas NAND también se construye una Y.', steps: [
    ['Añada un circuito 74HC00 del catálogo (busque “74HC00”).', 'El cajón “＋ piezas” abre el catálogo. Cada puerta tiene dos entradas (1A, 1B) y una salida (1Y).'],
    ['Aliméntelo: VCC a la pila +, GND a masa, y 100 nF entre VCC y masa.', 'En CEM, cada circuito lógico lleva su condensador de desacoplo de 100 nF, soldado lo más cerca posible de VCC y GND: aporta los picos de corriente en cada cambio de estado.'],
    ['Añada dos interruptores (“SW-TOGGLE”): COM en 1A y 1B, un contacto a la pila +, el otro a masa. Conecte 1Y a R1.', 'Inicie la simulación y toque los interruptores: el LED solo se apaga cuando las dos entradas están a 1. Es la NAND.'],
    ['Construya una Y: conecte 1Y a 2A y 2B, luego R1 a 2Y en lugar de 1Y.', 'Una puerta NAND con las entradas unidas invierte la señal. NAND seguida de inversión da Y: el LED solo se enciende con los dos interruptores a 1.'],
    ],
    quiz: { q: '¿Qué hacer con las entradas de las puertas sin usar de un circuito CMOS?', options: ['conectarlas a masa o a VCC', 'dejarlas al aire', 'conectarlas a una salida libre de otra pila'], why: 'Una entrada CMOS al aire capta ruido y conmuta al azar: el circuito consume más y molesta a sus vecinos. Fíjela a masa o a VCC. El simulador la lee como 0: no se fíe de eso en una placa real.' } } },
};

export const GAT_START: Record<string, Record<string, Start>> = {
  en: { gates: ['Mission: logic gates', 'The LED and its resistor are waiting for a command. Two switches will give the inputs (0 or 1) of a 74HC00 chip, which holds four NAND gates.'] },
  de: { gates: ['Mission: Logikgatter', 'Die LED und ihr Widerstand warten auf einen Befehl. Zwei Schalter liefern die Eingänge (0 oder 1) eines 74HC00 mit vier NAND-Gattern.'] },
  ar: { gates: ['مهمة: البوابات المنطقية', 'تنتظر الـ LED ومقاومتها أمرًا. سيعطي مفتاحان مدخلي (0 أو 1) دارة 74HC00 التي تضم أربع بوابات NAND.'] },
  pt: { gates: ['Missão: as portas lógicas', 'O LED e a sua resistência esperam um comando. Dois interruptores vão dar as entradas (0 ou 1) de um 74HC00, que contém quatro portas NAND.'] },
  sw: { gates: ['Misheni: milango ya mantiki', 'LED na kipingamizi chake vinasubiri amri. Swichi mbili zitatoa maingizo (0 au 1) ya 74HC00, yenye milango minne ya NAND.'] },
  es: { gates: ['Misión: las puertas lógicas', 'El LED y su resistencia esperan una orden. Dos interruptores darán las entradas (0 o 1) de un 74HC00, que contiene cuatro puertas NAND.'] },
};
