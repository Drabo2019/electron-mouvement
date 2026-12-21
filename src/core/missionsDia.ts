// Mission « Le diac » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsTri.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const DIA_L: Record<string, Record<string, MissionL>> = {
  en: { diac: { goal: 'Put a diac in series with the LED: it blocks while the voltage stays under its threshold (about 32 V), then conducts suddenly.', steps: [
    ['Add a diac from the catalogue (search “DIAC”).', 'The “＋ parts” drawer opens the catalogue; its two pins MT1 and MT2 are interchangeable: it has no gate.'],
    ['Delete the wire between the LED cathode (K) and ground, then connect the LED K to MT1 and MT2 to ground.', 'Tap the wire, then “Delete”. At 9 V the LED must go off: the diac does not conduct.'],
    ['Set the battery to 48 V and the resistor to 2.2 kΩ.', 'Above about 32 V the diac “breaks over” and conducts. The resistor then limits the LED current (between 3 and 25 mA).']],
    quiz: { q: 'With the battery at 20 V, what does the diac do?', options: ['it blocks: no current flows', 'it conducts like a diode', 'it conducts like a wire'], why: 'A diac only conducts above its breakover voltage (about 32 V), in either direction. Below that it is an open switch. In a dimmer it only sends the pulse to the triac gate once the voltage reaches a certain level.' } } },
  de: { diac: { goal: 'Legen Sie einen Diac in Reihe mit der LED: Er sperrt, solange die Spannung unter seiner Schwelle (etwa 32 V) bleibt, und leitet dann schlagartig.', steps: [
    ['Fügen Sie einen Diac aus dem Katalog hinzu (suchen Sie „DIAC“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine beiden Pins MT1 und MT2 sind austauschbar: Er hat kein Gate.'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K der LED mit MT1 und MT2 mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“. Bei 9 V muss die LED ausgehen: Der Diac leitet nicht.'],
    ['Stellen Sie die Batterie auf 48 V und den Widerstand auf 2,2 kΩ.', 'Oberhalb von etwa 32 V „kippt“ der Diac und leitet. Der Widerstand begrenzt dann den LED-Strom (zwischen 3 und 25 mA).']],
    quiz: { q: 'Bei 20 V an der Batterie: Was macht der Diac?', options: ['er sperrt: kein Strom fließt', 'er leitet wie eine Diode', 'er leitet wie ein Draht'], why: 'Ein Diac leitet nur oberhalb seiner Kippspannung (etwa 32 V), in beiden Richtungen. Darunter ist er ein offener Schalter. In einem Dimmer schickt er den Impuls erst ab einem bestimmten Spannungspegel an das Gate des Triacs.' } } },
  ar: { diac: { goal: 'ضع دياك على التسلسل مع الـ LED: يحجب ما دام الجهد تحت عتبته (نحو 32 فولت) ثم يوصل فجأة.', steps: [
    ['أضف دياك من الكتالوج (ابحث عن «DIAC»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ رجلاه MT1 وMT2 قابلتان للتبادل: لا بوابة له.'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K الخاص بالـ LED بـ MT1 وصل MT2 بالأرضي.', 'المس السلك ثم «حذف». عند 9 فولت يجب أن تنطفئ الـ LED: الدياك لا يوصل.'],
    ['اضبط البطارية على 48 فولت والمقاومة على 2.2 kΩ.', 'فوق نحو 32 فولت «ينهار» الدياك ويوصل. عندها تحدّ المقاومة تيار الـ LED (بين 3 و25 mA).']],
    quiz: { q: 'والبطارية عند 20 فولت، ماذا يفعل الدياك؟', options: ['يحجب: لا يمر تيار', 'يوصل كأنه ثنائي', 'يوصل كأنه سلك'], why: 'لا يوصل الدياك إلا فوق جهد الانهيار (نحو 32 فولت)، في الاتجاهين. وتحته هو مفتاح مفتوح. في المعتّم لا يرسل النبضة إلى بوابة التراياك إلا عند بلوغ مستوى معين من الجهد.' } } },
  pt: { diac: { goal: 'Coloque um diac em série com o LED: bloqueia enquanto a tensão ficar abaixo do seu limiar (cerca de 32 V) e depois conduz de repente.', steps: [
    ['Adicione um diac do catálogo (procure «DIAC»).', 'A gaveta «＋ peças» abre o catálogo; os seus dois pinos MT1 e MT2 são intermutáveis: não tem porta.'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue o K do LED a MT1 e MT2 à massa.', 'Toque no fio e depois em «Apagar». Com 9 V o LED deve apagar-se: o diac não conduz.'],
    ['Regule a pilha para 48 V e a resistência para 2,2 kΩ.', 'Acima de cerca de 32 V o diac «dispara» e conduz. A resistência limita então a corrente do LED (entre 3 e 25 mA).']],
    quiz: { q: 'Com a pilha a 20 V, o que faz o diac?', options: ['bloqueia: não passa corrente', 'conduz como um díodo', 'conduz como um fio'], why: 'Um diac só conduz acima da sua tensão de rutura (cerca de 32 V), nos dois sentidos. Abaixo disso é um interruptor aberto. Num regulador de luz, só envia o impulso à porta do triac a partir de um certo nível de tensão.' } } },
  sw: { diac: { goal: 'Weka diac mfululizo na LED: huzuia mradi volteji iko chini ya kizingiti chake (karibu 32 V), kisha huongoza ghafla.', steps: [
    ['Ongeza diac kutoka katalogi (tafuta «DIAC»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake mbili MT1 na MT2 zinabadilishana: haina lango.'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K ya LED na MT1 na MT2 na ardhi.', 'Gusa waya, kisha «Futa». Kwa 9 V LED lazima izime: diac haiongozi.'],
    ['Weka betri kuwa 48 V na kipingamizi kuwa 2.2 kΩ.', 'Juu ya karibu 32 V diac «huvunjika» na huongoza. Kipingamizi kisha hudhibiti mkondo wa LED (kati ya 3 na 25 mA).']],
    quiz: { q: 'Betri ikiwa 20 V, diac hufanya nini?', options: ['huzuia: hakuna mkondo unaopita', 'huongoza kama diodi', 'huongoza kama waya'], why: 'Diac huongoza tu juu ya volteji yake ya kuvunjika (karibu 32 V), pande zote mbili. Chini ya hapo ni swichi iliyofunguliwa. Kwenye kidhibiti mwanga hutuma mpigo kwenye lango la triac tu volteji ikifikia kiwango fulani.' } } },
  es: { diac: { goal: 'Pon un diac en serie con el LED: bloquea mientras la tensión quede bajo su umbral (unos 32 V) y luego conduce de golpe.', steps: [
    ['Añade un diac del catálogo (busca «DIAC»).', 'El cajón «＋ piezas» abre el catálogo; sus dos pines MT1 y MT2 son intercambiables: no tiene puerta.'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta la K del LED a MT1 y MT2 a masa.', 'Toca el cable y luego «Borrar». Con 9 V el LED debe apagarse: el diac no conduce.'],
    ['Ajusta la pila a 48 V y la resistencia a 2,2 kΩ.', 'Por encima de unos 32 V el diac «se dispara» y conduce. La resistencia limita entonces la corriente del LED (entre 3 y 25 mA).']],
    quiz: { q: 'Con la pila a 20 V, ¿qué hace el diac?', options: ['bloquea: no pasa corriente', 'conduce como un diodo', 'conduce como un cable'], why: 'Un diac solo conduce por encima de su tensión de ruptura (unos 32 V), en ambos sentidos. Por debajo es un interruptor abierto. En un regulador de luz solo manda el impulso a la puerta del triac a partir de cierto nivel de tensión.' } } },
};

export const DIA_START: Record<string, Record<string, Start>> = {
  en: { diac: ['Mission: the diac', 'The LED is always on at 9 V. A diac (for example the one in the catalogue) will block it while the voltage is too low.'] },
  de: { diac: ['Mission: der Diac', 'Die LED leuchtet bei 9 V dauernd. Ein Diac (zum Beispiel der aus dem Katalog) soll sie sperren, solange die Spannung zu niedrig ist.'] },
  ar: { diac: ['مهمة: الدياك', 'الـ LED مضاءة باستمرار عند 9 فولت. سيحجبها دياك (مثل الموجود في الكتالوج) ما دام الجهد منخفضًا.'] },
  pt: { diac: ['Missão: o diac', 'O LED está sempre aceso a 9 V. Um diac (por exemplo o do catálogo) vai bloqueá-lo enquanto a tensão for baixa.'] },
  sw: { diac: ['Misheni: diac', 'LED inawaka kila wakati kwa 9 V. Diac (kwa mfano ile ya katalogi) itaizuia mradi volteji ni ndogo.'] },
  es: { diac: ['Misión: el diac', 'El LED está siempre encendido a 9 V. Un diac (por ejemplo el del catálogo) lo bloqueará mientras la tensión sea baja.'] },
};
