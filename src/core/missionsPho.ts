// Mission « La photodiode » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsInt.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const PHO_L: Record<string, Record<string, MissionL>> = {
  en: { photo: { goal: 'Discover the photodiode: connected backwards, it lets through a tiny current proportional to the light it receives.', steps: [
    ['Add a photodiode from the catalogue (search “PHOTODIODE”).', 'The “＋ parts” drawer opens the catalogue. It has an anode (A) and a cathode (K).'],
    ['Connect it backwards: cathode (K) to battery +, anode (A) to the transistor base (B). In the dark the LED stays off.', 'Tap one pin, then the other. The 100 kΩ resistor R2 drains the dark current: without it the base would float and pick up noise (EMC).'],
    ['Shine light on it: set its value to “50µA”. The LED lights up.', 'Double-tap the photodiode. Here the value is the current produced by light: about 50 µA for a BPW34 near a window. Put “BPW34” back to return to darkness.'],
    ],
    quiz: { q: 'Why do we need the transistor?', options: ['the photodiode current is far too small for the LED', 'the photodiode produces too high a voltage', 'so that the photodiode sees light better'], why: 'A photodiode only supplies a few tens of microamps; the transistor multiplies them by about 200, close to 10 mA. It reacts much faster than a photoresistor: that is why remote control receivers and optical fibres use it.' } } },
  de: { photo: { goal: 'Lernen Sie die Fotodiode kennen: In Sperrrichtung lässt sie einen winzigen Strom durch, der zum empfangenen Licht proportional ist.', steps: [
    ['Fügen Sie eine Fotodiode aus dem Katalog hinzu (suchen Sie „PHOTODIODE“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. Sie hat eine Anode (A) und eine Kathode (K).'],
    ['Schalten Sie sie in Sperrrichtung: Kathode (K) an Batterie +, Anode (A) an die Basis (B) des Transistors. Im Dunkeln bleibt die LED aus.', 'Tippen Sie einen Anschluss an, dann den anderen. Der 100-kΩ-Widerstand R2 leitet den Dunkelstrom ab: Ohne ihn hinge die Basis in der Luft und finge Störungen ein (EMV).'],
    ['Beleuchten Sie sie: Stellen Sie ihren Wert auf „50µA“. Die LED leuchtet.', 'Tippen Sie die Fotodiode doppelt an. Der Wert ist hier der durch Licht erzeugte Strom: etwa 50 µA für eine BPW34 am Fenster. Mit „BPW34“ wird es wieder dunkel.'],
    ],
    quiz: { q: 'Wozu braucht man den Transistor?', options: ['der Strom der Fotodiode ist viel zu klein für die LED', 'die Fotodiode erzeugt eine zu hohe Spannung', 'damit die Fotodiode das Licht besser sieht'], why: 'Eine Fotodiode liefert nur einige zehn Mikroampere; der Transistor verstärkt sie etwa 200-fach, auf fast 10 mA. Sie reagiert viel schneller als ein Fotowiderstand: Darum steckt sie in Fernbedienungsempfängern und an Glasfasern.' } } },
  ar: { photo: { goal: 'اكتشف الدايود الضوئي: عند توصيله عكسيًا يمرر تيارًا صغيرًا جدًا يتناسب مع الضوء الذي يستقبله.', steps: [
    ['أضف دايودًا ضوئيًا من الكتالوج (ابحث عن «PHOTODIODE»).', 'يفتح الدرج «＋ قطع» الكتالوج. له مصعد (A) ومهبط (K).'],
    ['وصّله عكسيًا: المهبط (K) إلى + البطارية، والمصعد (A) إلى قاعدة الترانزستور (B). في الظلام تبقى الـ LED منطفئة.', 'المس طرفًا ثم الآخر. المقاومة R2 ذات 100 kΩ تصرّف تيار الظلام: بدونها تبقى القاعدة عائمة وتلتقط التشويش (التوافق الكهرومغناطيسي).'],
    ['سلّط عليه الضوء: اجعل قيمته «50µA». تضيء الـ LED.', 'المس الدايود الضوئي مرتين. القيمة هنا هي التيار الناتج عن الضوء: نحو 50 µA لقطعة BPW34 قرب النافذة. أعد «BPW34» للعودة إلى الظلام.'],
    ],
    quiz: { q: 'لماذا نحتاج إلى الترانزستور؟', options: ['تيار الدايود الضوئي أضعف بكثير من أن يضيء الـ LED', 'الدايود الضوئي ينتج جهدًا مرتفعًا جدًا', 'كي يرى الدايود الضوئي الضوء بشكل أفضل'], why: 'لا يعطي الدايود الضوئي سوى بضع عشرات من الميكروأمبير؛ يضاعفها الترانزستور نحو 200 مرة، أي قرابة 10 mA. وهو أسرع استجابة بكثير من المقاومة الضوئية: لذلك نجده في مستقبلات أجهزة التحكم عن بعد والألياف الضوئية.' } } },
  pt: { photo: { goal: 'Descubra o fotodíodo: ligado ao contrário, deixa passar uma corrente minúscula proporcional à luz que recebe.', steps: [
    ['Adicione um fotodíodo do catálogo (procure “PHOTODIODE”).', 'A gaveta “＋ peças” abre o catálogo. Tem um ânodo (A) e um cátodo (K).'],
    ['Ligue-o ao contrário: cátodo (K) à pilha +, ânodo (A) à base (B) do transístor. No escuro o LED fica apagado.', 'Toque num pino e depois no outro. A resistência R2 de 100 kΩ escoa a corrente de escuro: sem ela a base ficaria no ar e captaria interferências (CEM).'],
    ['Ilumine-o: ponha o valor em “50µA”. O LED acende.', 'Toque duas vezes no fotodíodo. Aqui o valor é a corrente produzida pela luz: cerca de 50 µA para um BPW34 junto a uma janela. Volte a pôr “BPW34” para ficar no escuro.'],
    ],
    quiz: { q: 'Porque precisamos do transístor?', options: ['a corrente do fotodíodo é demasiado fraca para o LED', 'o fotodíodo produz uma tensão demasiado alta', 'para o fotodíodo ver melhor a luz'], why: 'Um fotodíodo fornece apenas algumas dezenas de microamperes; o transístor multiplica-as por cerca de 200, quase 10 mA. Reage muito mais depressa que uma fotorresistência: por isso está nos recetores de comandos e nas fibras óticas.' } } },
  sw: { photo: { goal: 'Ijue fotodiodi: ikiunganishwa kinyume, hupitisha mkondo mdogo sana unaolingana na mwanga inaopokea.', steps: [
    ['Ongeza fotodiodi kutoka katalogi (tafuta “PHOTODIODE”).', 'Droo ya “＋ vipande” hufungua katalogi. Ina anodi (A) na kathodi (K).'],
    ['Iunganishe kinyume: kathodi (K) kwenye betri +, anodi (A) kwenye besi (B) ya transistori. Gizani LED inabaki imezimika.', 'Gusa pini moja kisha nyingine. Kizuia-umeme R2 cha 100 kΩ huondoa mkondo wa gizani: bila hicho besi ingeelea na kunasa mwingiliano (EMC).'],
    ['Imulikie mwanga: weka thamani yake “50µA”. LED inawaka.', 'Gusa fotodiodi mara mbili. Hapa thamani ni mkondo unaotokana na mwanga: takriban 50 µA kwa BPW34 karibu na dirisha. Rudisha “BPW34” ili kurudi gizani.'],
    ],
    quiz: { q: 'Kwa nini tunahitaji transistori?', options: ['mkondo wa fotodiodi ni mdogo mno kwa LED', 'fotodiodi hutoa volteji kubwa mno', 'ili fotodiodi ione mwanga vizuri zaidi'], why: 'Fotodiodi hutoa mikroampea makumi machache tu; transistori huizidisha takriban mara 200, karibu 10 mA. Huitikia haraka zaidi kuliko kizuia-mwanga: ndiyo maana hutumika kwenye vipokezi vya rimoti na nyuzi za mwanga.' } } },
  es: { photo: { goal: 'Descubre el fotodiodo: conectado al revés, deja pasar una corriente diminuta proporcional a la luz que recibe.', steps: [
    ['Añade un fotodiodo del catálogo (busca «PHOTODIODE»).', 'El cajón «＋ piezas» abre el catálogo. Tiene un ánodo (A) y un cátodo (K).'],
    ['Conéctalo al revés: cátodo (K) a la pila +, ánodo (A) a la base (B) del transistor. A oscuras el LED sigue apagado.', 'Toca un pin y luego el otro. La resistencia R2 de 100 kΩ evacúa la corriente de oscuridad: sin ella la base quedaría al aire y captaría interferencias (CEM).'],
    ['Ilumínalo: pon su valor en «50µA». El LED se enciende.', 'Toca dos veces el fotodiodo. Aquí el valor es la corriente producida por la luz: unos 50 µA para un BPW34 junto a una ventana. Vuelve a poner «BPW34» para quedar a oscuras.'],
    ],
    quiz: { q: '¿Por qué necesitamos el transistor?', options: ['la corriente del fotodiodo es demasiado débil para el LED', 'el fotodiodo produce una tensión demasiado alta', 'para que el fotodiodo vea mejor la luz'], why: 'Un fotodiodo solo entrega unas decenas de microamperios; el transistor los multiplica por unos 200, casi 10 mA. Reacciona mucho más rápido que una fotorresistencia: por eso está en los receptores de mandos y en las fibras ópticas.' } } },
};

export const PHO_START: Record<string, Record<string, Start>> = {
  en: { photo: ['Mission: the photodiode', 'Transistor Q1 can light the LED, but nothing drives its base yet. A photodiode will.'] },
  de: { photo: ['Mission: die Fotodiode', 'Der Transistor Q1 kann die LED einschalten, aber noch steuert nichts seine Basis. Das übernimmt eine Fotodiode.'] },
  ar: { photo: ['مهمة: الدايود الضوئي', 'يستطيع الترانزستور Q1 إضاءة الـ LED، لكن لا شيء يتحكم في قاعدته بعد. سيقوم دايود ضوئي بذلك.'] },
  pt: { photo: ['Missão: o fotodíodo', 'O transístor Q1 pode acender o LED, mas nada comanda ainda a sua base. Um fotodíodo vai fazê-lo.'] },
  sw: { photo: ['Misheni: fotodiodi', 'Transistori Q1 inaweza kuwasha LED, lakini bado hakuna kinachoendesha besi yake. Fotodiodi itafanya hivyo.'] },
  es: { photo: ['Misión: el fotodiodo', 'El transistor Q1 puede encender el LED, pero nada controla aún su base. Lo hará un fotodiodo.'] },
};
