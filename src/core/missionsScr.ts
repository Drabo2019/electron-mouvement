// Mission « Le thyristor » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const SCR_L: Record<string, Record<string, MissionL>> = {
  en: { thyristor: { goal: 'Control the LED with a thyristor: a brief pulse on the gate fires it, then it stays on by itself.', steps: [
    ['Add a thyristor from the catalogue (search “BT169”).', 'The “＋ parts” drawer opens the catalogue; its pins are A (anode), K (cathode) and G (gate).'],
    ['Delete the wire between the LED cathode (K) and ground, then connect the LED K to the thyristor anode (A) and its cathode (K) to ground.', 'Tap the wire, then “Delete”. The thyristor goes in series with the LED, like a switch.'],
    ['Add a push button and a 1 kΩ resistor.'],
    ['Connect battery + → button → resistor → gate (G).', 'The LED must be off at rest and on while the button is pressed. Unlike a MOSFET, a thyristor gate draws current: the resistor limits it.']],
    quiz: { q: 'Once the thyristor has fired, you release the button. The LED…', options: ['stays on', 'goes off at once', 'blinks'], why: 'The thyristor latches: as long as the anode-cathode current stays above the holding current, it conducts without needing the gate. To turn it off, cut the supply (or let the current fall below that threshold).' } } },
  de: { thyristor: { goal: 'Steuern Sie die LED mit einem Thyristor: Ein kurzer Impuls am Gate zündet ihn, danach bleibt er von selbst leitend.', steps: [
    ['Fügen Sie einen Thyristor aus dem Katalog hinzu (suchen Sie „BT169“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind A (Anode), K (Kathode) und G (Gate).'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K der LED mit der Anode (A) des Thyristors und dessen Kathode (K) mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“. Der Thyristor liegt wie ein Schalter in Reihe mit der LED.'],
    ['Fügen Sie einen Taster und einen Widerstand von 1 kΩ hinzu.'],
    ['Verbinden Sie Batterie + → Taster → Widerstand → Gate (G).', 'Die LED muss in Ruhe aus und bei gedrücktem Taster an sein. Anders als beim MOSFET nimmt das Gate eines Thyristors Strom auf: Der Widerstand begrenzt ihn.']],
    quiz: { q: 'Der Thyristor ist gezündet, Sie lassen den Taster los. Die LED…', options: ['bleibt an', 'geht sofort aus', 'blinkt'], why: 'Der Thyristor rastet ein: Solange der Anode-Kathode-Strom über dem Haltestrom bleibt, leitet er, ohne das Gate zu brauchen. Zum Ausschalten muss man die Versorgung trennen (oder den Strom unter diese Schwelle sinken lassen).' } } },
  ar: { thyristor: { goal: 'تحكم في الـ LED بثايرستور: نبضة قصيرة على البوابة تشغّله ثم يبقى موصلًا من تلقاء نفسه.', steps: [
    ['أضف ثايرستور من الكتالوج (ابحث عن «BT169»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي A (المصعد) وK (المهبط) وG (البوابة).'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K الخاص بالـ LED بمصعد الثايرستور (A) ومهبطه (K) بالأرضي.', 'المس السلك ثم «حذف». يوضع الثايرستور على التسلسل مع الـ LED كأنه مفتاح.'],
    ['أضف زر ضغط ومقاومة 1 kΩ.'],
    ['صل البطارية + ← الزر ← المقاومة ← البوابة (G).', 'يجب أن يكون الـ LED مطفأً في الراحة ومضاءً عند الضغط على الزر. بخلاف الـ MOSFET، تسحب بوابة الثايرستور تيارًا: المقاومة تحدّه.']],
    quiz: { q: 'بعد أن يعمل الثايرستور تترك الزر. الـ LED…', options: ['تبقى مضاءة', 'تنطفئ فورًا', 'تومض'], why: 'الثايرستور يقفل على نفسه: ما دام التيار بين المصعد والمهبط فوق تيار الإمساك فإنه يوصل دون حاجة إلى البوابة. لإطفائه يجب قطع التغذية (أو خفض التيار تحت هذه العتبة).' } } },
  pt: { thyristor: { goal: 'Comande o LED com um tirístor: um breve impulso na porta dispara-o e depois ele fica a conduzir sozinho.', steps: [
    ['Adicione um tirístor do catálogo (procure «BT169»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são A (ânodo), K (cátodo) e G (porta).'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue o K do LED ao ânodo (A) do tirístor e o seu cátodo (K) à massa.', 'Toque no fio e depois em «Apagar». O tirístor fica em série com o LED, como um interruptor.'],
    ['Adicione um botão de pressão e uma resistência de 1 kΩ.'],
    ['Ligue pilha + → botão → resistência → porta (G).', 'O LED deve estar apagado em repouso e aceso com o botão premido. Ao contrário do MOSFET, a porta de um tirístor consome corrente: a resistência limita-a.']],
    quiz: { q: 'Depois de o tirístor disparar, solta o botão. O LED…', options: ['fica aceso', 'apaga-se logo', 'pisca'], why: 'O tirístor trava: enquanto a corrente ânodo-cátodo ficar acima da corrente de manutenção, conduz sem precisar da porta. Para o apagar, é preciso cortar a alimentação (ou deixar a corrente cair abaixo desse limiar).' } } },
  sw: { thyristor: { goal: 'Dhibiti LED kwa thyristor: mpigo mfupi kwenye lango huiwasha, kisha hubaki ikiongoza yenyewe.', steps: [
    ['Ongeza thyristor kutoka katalogi (tafuta «BT169»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni A (anodi), K (katodi) na G (lango).'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K ya LED na anodi (A) ya thyristor na katodi (K) yake na ardhi.', 'Gusa waya, kisha «Futa». Thyristor huwekwa mfululizo na LED, kama swichi.'],
    ['Ongeza kitufe cha kubonyeza na kipingamizi cha 1 kΩ.'],
    ['Unganisha betri + → kitufe → kipingamizi → lango (G).', 'LED lazima izime wakati wa kupumzika na iwake kitufe kikibonyezwa. Tofauti na MOSFET, lango la thyristor hutumia mkondo: kipingamizi huudhibiti.']],
    quiz: { q: 'Thyristor ikishawaka, unaachilia kitufe. LED…', options: ['hubaki ikiwaka', 'huzima mara moja', 'hupepesa'], why: 'Thyristor hujifunga: mradi mkondo wa anodi-katodi unabaki juu ya mkondo wa kushikilia, huongoza bila kuhitaji lango. Ili kuizima, kata umeme (au acha mkondo ushuke chini ya kizingiti hicho).' } } },
  es: { thyristor: { goal: 'Controla el LED con un tiristor: un breve impulso en la puerta lo dispara y luego sigue conduciendo solo.', steps: [
    ['Añade un tiristor del catálogo (busca «BT169»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son A (ánodo), K (cátodo) y G (puerta).'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta la K del LED al ánodo (A) del tiristor y su cátodo (K) a masa.', 'Toca el cable y luego «Borrar». El tiristor queda en serie con el LED, como un interruptor.'],
    ['Añade un pulsador y una resistencia de 1 kΩ.'],
    ['Conecta pila + → pulsador → resistencia → puerta (G).', 'El LED debe estar apagado en reposo y encendido con el pulsador pulsado. A diferencia del MOSFET, la puerta de un tiristor consume corriente: la resistencia la limita.']],
    quiz: { q: 'Una vez disparado el tiristor, sueltas el pulsador. El LED…', options: ['sigue encendido', 'se apaga enseguida', 'parpadea'], why: 'El tiristor se enclava: mientras la corriente ánodo-cátodo siga por encima de la corriente de mantenimiento, conduce sin necesitar la puerta. Para apagarlo hay que cortar la alimentación (o dejar caer la corriente por debajo de ese umbral).' } } },
};

export const SCR_START: Record<string, Record<string, Start>> = {
  en: { thyristor: ['Mission: the thyristor', 'The LED is always on. A thyristor (for example the BT169 from the catalogue) will control it.'] },
  de: { thyristor: ['Mission: der Thyristor', 'Die LED leuchtet dauernd. Ein Thyristor (zum Beispiel der BT169 aus dem Katalog) soll sie steuern.'] },
  ar: { thyristor: ['مهمة: الثايرستور', 'الـ LED مضاءة باستمرار. سيتحكم فيها ثايرستور (مثل BT169 من الكتالوج).'] },
  pt: { thyristor: ['Missão: o tirístor', 'O LED está sempre aceso. Um tirístor (por exemplo o BT169 do catálogo) vai comandá-lo.'] },
  sw: { thyristor: ['Misheni: thyristor', 'LED inawaka kila wakati. Thyristor (kwa mfano BT169 kutoka katalogi) itaidhibiti.'] },
  es: { thyristor: ['Misión: el tiristor', 'El LED está siempre encendido. Un tiristor (por ejemplo el BT169 del catálogo) lo va a controlar.'] },
};
