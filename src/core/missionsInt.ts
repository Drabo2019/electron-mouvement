// Mission « L'interrupteur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsQtz.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const INT_L: Record<string, Record<string, MissionL>> = {
  en: { toggle: { goal: 'Discover the switch: unlike a push button, it stays where you put it. This one is a changeover switch: its common (COM) goes either to contact 1 or to contact 2.', steps: [
    ['Add a toggle switch from the catalogue (search “SW-TOGGLE”).', 'The “＋ parts” drawer opens the catalogue. It has three pins: COM, 1 and 2. The slide switch “SW-SLIDE” works too.'],
    ['Delete the wire between battery + and R1, then connect battery + → COM and contact 1 → R1. The LED stays on.', 'Tap the wire, then “Delete”. In the starting position, COM is connected to contact 1.'],
    ['Start the simulation and tap the switch: the LED goes off and stays off.', 'Press “▶ Simulate”, then tap the switch. Without simulation, tap it and choose “COM → 2”.'],
    ['Add a 1 kΩ resistor and a second LED on contact 2: each position lights its own LED.', 'Connect contact 2 → resistor → LED anode (A), and its cathode (K) to ground.'],
    ],
    quiz: { q: 'What is the difference between a switch and a push button?', options: ['the switch keeps its position when you let go', 'the button lets more current through', 'none: they are the same part'], why: 'A push button returns to rest as soon as you release it; a switch stays where you put it. A changeover switch (SPDT) also sends current one way or the other: two of them give the two-way lighting of a corridor.' } } },
  de: { toggle: { goal: 'Lernen Sie den Schalter kennen: Anders als ein Taster bleibt er in seiner Stellung. Dieser ist ein Umschalter: Sein gemeinsamer Anschluss (COM) geht entweder zu Kontakt 1 oder zu Kontakt 2.', steps: [
    ['Fügen Sie einen Kippschalter aus dem Katalog hinzu (suchen Sie „SW-TOGGLE“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. Er hat drei Anschlüsse: COM, 1 und 2. Der Schiebeschalter „SW-SLIDE“ geht auch.'],
    ['Löschen Sie den Draht zwischen Batterie + und R1, dann verbinden Sie Batterie + → COM und Kontakt 1 → R1. Die LED bleibt an.', 'Tippen Sie den Draht an, dann „Löschen“. In der Ausgangsstellung ist COM mit Kontakt 1 verbunden.'],
    ['Starten Sie die Simulation und tippen Sie den Schalter an: Die LED geht aus und bleibt aus.', '„▶ Simulieren“ drücken, dann den Schalter antippen. Ohne Simulation: antippen und „COM → 2“ wählen.'],
    ['Fügen Sie an Kontakt 2 einen 1-kΩ-Widerstand und eine zweite LED hinzu: Jede Stellung schaltet ihre LED ein.', 'Verbinden Sie Kontakt 2 → Widerstand → Anode (A) der LED, und deren Kathode (K) mit Masse.'],
    ],
    quiz: { q: 'Was unterscheidet einen Schalter von einem Taster?', options: ['der Schalter behält seine Stellung, wenn man loslässt', 'der Taster lässt mehr Strom durch', 'nichts: es ist dasselbe Bauteil'], why: 'Ein Taster kehrt beim Loslassen in die Ruhelage zurück; ein Schalter bleibt, wie man ihn stellt. Ein Umschalter (SPDT) leitet den Strom außerdem in die eine oder andere Richtung: Zwei davon ergeben die Wechselschaltung im Flur.' } } },
  ar: { toggle: { goal: 'اكتشف المفتاح: على عكس الزر، يبقى في موضعه. هذا مفتاح تبديل: طرفه المشترك (COM) يتصل إما بالتلامس 1 أو بالتلامس 2.', steps: [
    ['أضف مفتاحًا ذا ذراع من الكتالوج (ابحث عن «SW-TOGGLE»).', 'يفتح الدرج «＋ قطع» الكتالوج. له ثلاثة أطراف: COM و 1 و 2. المفتاح المنزلق «SW-SLIDE» مناسب أيضًا.'],
    ['احذف السلك بين + البطارية و R1، ثم صِل + البطارية ← COM والتلامس 1 ← R1. تبقى الـ LED مضاءة.', 'المس السلك ثم «حذف». في وضع البداية يكون COM موصولًا بالتلامس 1.'],
    ['شغّل المحاكاة والمس المفتاح: تنطفئ الـ LED وتبقى منطفئة.', 'اضغط «▶ محاكاة» ثم المس المفتاح. بدون محاكاة: المسه واختر «COM → 2».'],
    ['أضف على التلامس 2 مقاومة 1 kΩ و LED ثانية: كل موضع يضيء الـ LED الخاصة به.', 'صِل التلامس 2 ← المقاومة ← مصعد (A) الـ LED، ومهبطها (K) بالأرضي.'],
    ],
    quiz: { q: 'ما الفرق بين المفتاح وزر الضغط؟', options: ['المفتاح يحتفظ بموضعه عند تركه', 'الزر يمرر تيارًا أكبر', 'لا فرق: إنهما القطعة نفسها'], why: 'يعود زر الضغط إلى وضع الراحة بمجرد تركه، أما المفتاح فيبقى حيث وضعته. ومفتاح التبديل (SPDT) يوجه التيار أيضًا إلى جهة أو أخرى: بمفتاحين منه نصنع إنارة الممر من مكانين.' } } },
  pt: { toggle: { goal: 'Descubra o interruptor: ao contrário do botão, fica na posição em que o deixa. Este é um comutador: o comum (COM) liga ao contacto 1 ou ao contacto 2.', steps: [
    ['Adicione um interruptor de alavanca do catálogo (procure “SW-TOGGLE”).', 'A gaveta “＋ peças” abre o catálogo. Tem três pinos: COM, 1 e 2. O interruptor deslizante “SW-SLIDE” também serve.'],
    ['Elimine o fio entre a pilha + e R1 e ligue pilha + → COM e contacto 1 → R1. O LED continua aceso.', 'Toque no fio e depois em “Eliminar”. Na posição inicial, COM está ligado ao contacto 1.'],
    ['Inicie a simulação e toque no interruptor: o LED apaga-se e fica apagado.', 'Carregue em “▶ Simular” e toque no interruptor. Sem simulação, toque nele e escolha “COM → 2”.'],
    ['Adicione no contacto 2 uma resistência de 1 kΩ e um segundo LED: cada posição acende o seu LED.', 'Ligue contacto 2 → resistência → ânodo (A) do LED, e o cátodo (K) à massa.'],
    ],
    quiz: { q: 'Qual é a diferença entre um interruptor e um botão de pressão?', options: ['o interruptor mantém a posição quando o larga', 'o botão deixa passar mais corrente', 'nenhuma: são a mesma peça'], why: 'O botão volta ao repouso assim que o larga; o interruptor fica onde o deixou. Um comutador (SPDT) envia ainda a corrente para um lado ou para o outro: com dois faz-se a comutação de escada de um corredor.' } } },
  sw: { toggle: { goal: 'Ijue swichi: tofauti na kitufe, hubaki pale unapoiweka. Hii ni swichi ya kugeuza: pini ya pamoja (COM) huenda ama kwenye kontakti 1 au kontakti 2.', steps: [
    ['Ongeza swichi ya mkono kutoka katalogi (tafuta “SW-TOGGLE”).', 'Droo ya “＋ vipande” hufungua katalogi. Ina pini tatu: COM, 1 na 2. Swichi ya kuteleza “SW-SLIDE” pia inafaa.'],
    ['Futa waya kati ya betri + na R1, kisha unganisha betri + → COM na kontakti 1 → R1. LED inabaki imewaka.', 'Gusa waya, kisha “Futa”. Katika nafasi ya mwanzo, COM imeunganishwa na kontakti 1.'],
    ['Anzisha uigaji na uguse swichi: LED inazimika na kubaki imezimika.', 'Bonyeza “▶ Iga”, kisha gusa swichi. Bila uigaji, iguse na uchague “COM → 2”.'],
    ['Ongeza kwenye kontakti 2 kizuia-umeme cha 1 kΩ na LED ya pili: kila nafasi inawasha LED yake.', 'Unganisha kontakti 2 → kizuia-umeme → anodi (A) ya LED, na kathodi (K) yake kwenye ardhi.'],
    ],
    quiz: { q: 'Swichi inatofautianaje na kitufe cha kubonyeza?', options: ['swichi hubaki katika nafasi yake ukiiachia', 'kitufe hupitisha mkondo zaidi', 'hakuna: ni kipande kilekile'], why: 'Kitufe hurudi mapumzikoni mara unapokiachia; swichi hubaki pale ulipoiweka. Swichi ya kugeuza (SPDT) pia hupeleka mkondo upande huu au ule: mbili kati yake hutengeneza taa ya korido inayowashwa kutoka sehemu mbili.' } } },
  es: { toggle: { goal: 'Descubre el interruptor: a diferencia del pulsador, se queda donde lo dejas. Este es un conmutador: su común (COM) va al contacto 1 o al contacto 2.', steps: [
    ['Añade un interruptor de palanca del catálogo (busca «SW-TOGGLE»).', 'El cajón «＋ piezas» abre el catálogo. Tiene tres pines: COM, 1 y 2. El interruptor deslizante «SW-SLIDE» también sirve.'],
    ['Borra el cable entre pila + y R1, y conecta pila + → COM y contacto 1 → R1. El LED sigue encendido.', 'Toca el cable y luego «Borrar». En la posición inicial, COM está unido al contacto 1.'],
    ['Inicia la simulación y toca el interruptor: el LED se apaga y se queda apagado.', 'Pulsa «▶ Simular» y toca el interruptor. Sin simulación, tócalo y elige «COM → 2».'],
    ['Añade en el contacto 2 una resistencia de 1 kΩ y un segundo LED: cada posición enciende su LED.', 'Conecta contacto 2 → resistencia → ánodo (A) del LED, y su cátodo (K) a masa.'],
    ],
    quiz: { q: '¿Qué diferencia hay entre un interruptor y un pulsador?', options: ['el interruptor mantiene su posición al soltarlo', 'el pulsador deja pasar más corriente', 'ninguna: son la misma pieza'], why: 'El pulsador vuelve al reposo en cuanto lo sueltas; el interruptor se queda donde lo pones. Un conmutador (SPDT) además envía la corriente a un lado o a otro: con dos se hace el encendido conmutado de un pasillo.' } } },
};

export const INT_START: Record<string, Record<string, Start>> = {
  en: { toggle: ['Mission: the switch', 'The LED is always on. A switch will control it, then choose between two LEDs.'] },
  de: { toggle: ['Mission: der Schalter', 'Die LED leuchtet dauernd. Ein Schalter soll sie steuern und dann zwischen zwei LEDs wählen.'] },
  ar: { toggle: ['مهمة: المفتاح', 'الـ LED مضاءة دائمًا. سيتحكم فيها مفتاح، ثم يختار بين اثنتين.'] },
  pt: { toggle: ['Missão: o interruptor', 'O LED está sempre aceso. Um interruptor vai comandá-lo e depois escolher entre dois LED.'] },
  sw: { toggle: ['Misheni: swichi', 'LED inawaka muda wote. Swichi itaidhibiti, kisha itachagua kati ya LED mbili.'] },
  es: { toggle: ['Misión: el interruptor', 'El LED está siempre encendido. Un interruptor lo controlará y luego elegirá entre dos LED.'] },
};
