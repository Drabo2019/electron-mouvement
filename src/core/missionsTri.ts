// Mission « Le triac » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsScr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const TRI_L: Record<string, Record<string, MissionL>> = {
  en: { triac: { goal: 'Control the LED with a triac: a pulse on the gate fires it, and it passes current in both directions.', steps: [
    ['Add a triac from the catalogue (search “BT136”).', 'The “＋ parts” drawer opens the catalogue; its pins are MT1, MT2 (the two power terminals) and G (gate).'],
    ['Delete the wire between the LED cathode (K) and ground, then connect the LED K to MT2 and MT1 to ground.', 'Tap the wire, then “Delete”. The triac goes in series with the LED, like a switch.'],
    ['Add a push button and a 1 kΩ resistor.'],
    ['Connect battery + → button → resistor → gate (G).', 'The LED must be off at rest and on while the button is pressed. Like the thyristor, the gate draws current: the resistor limits it.']],
    quiz: { q: 'Why is a triac better suited than a thyristor to control a lamp on the mains?', options: ['it conducts both ways, so during both half-cycles', 'it needs less gate current', 'it stays on with no current'], why: 'A thyristor only passes current from anode to cathode: one half-cycle of the alternating current. A triac is equivalent to two thyristors in opposite directions, with a single gate.' } } },
  de: { triac: { goal: 'Steuern Sie die LED mit einem Triac: Ein Impuls am Gate zündet ihn, und er lässt Strom in beide Richtungen durch.', steps: [
    ['Fügen Sie einen Triac aus dem Katalog hinzu (suchen Sie „BT136“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind MT1, MT2 (die beiden Leistungsanschlüsse) und G (Gate).'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K der LED mit MT2 und MT1 mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“. Der Triac liegt wie ein Schalter in Reihe mit der LED.'],
    ['Fügen Sie einen Taster und einen Widerstand von 1 kΩ hinzu.'],
    ['Verbinden Sie Batterie + → Taster → Widerstand → Gate (G).', 'Die LED muss in Ruhe aus und bei gedrücktem Taster an sein. Wie beim Thyristor nimmt das Gate Strom auf: Der Widerstand begrenzt ihn.']],
    quiz: { q: 'Warum eignet sich ein Triac besser als ein Thyristor, um eine Lampe am Netz zu steuern?', options: ['er leitet in beide Richtungen, also in beiden Halbwellen', 'er braucht weniger Gate-Strom', 'er bleibt ohne Strom leitend'], why: 'Ein Thyristor lässt Strom nur von der Anode zur Kathode durch: eine Halbwelle des Wechselstroms. Ein Triac entspricht zwei gegensinnig geschalteten Thyristoren mit nur einem Gate.' } } },
  ar: { triac: { goal: 'تحكم في الـ LED بتراياك: نبضة على البوابة تشغّله، فيمرّر التيار في الاتجاهين.', steps: [
    ['أضف تراياك من الكتالوج (ابحث عن «BT136»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي MT1 وMT2 (طرفا القدرة) وG (البوابة).'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K الخاص بالـ LED بـ MT2 وصل MT1 بالأرضي.', 'المس السلك ثم «حذف». يوضع التراياك على التسلسل مع الـ LED كأنه مفتاح.'],
    ['أضف زر ضغط ومقاومة 1 kΩ.'],
    ['صل البطارية + ← الزر ← المقاومة ← البوابة (G).', 'يجب أن يكون الـ LED مطفأً في الراحة ومضاءً عند الضغط على الزر. مثل الثايرستور، تسحب البوابة تيارًا: المقاومة تحدّه.']],
    quiz: { q: 'لماذا يناسب التراياك أكثر من الثايرستور للتحكم في مصباح على الشبكة الكهربائية؟', options: ['لأنه يوصل في الاتجاهين، أي في نصفي الموجة', 'لأنه يحتاج تيار بوابة أقل', 'لأنه يبقى موصلًا بلا تيار'], why: 'الثايرستور لا يمرّر التيار إلا من المصعد إلى المهبط: نصف موجة واحد من التيار المتناوب. التراياك يعادل ثايرستورين باتجاهين متعاكسين وببوابة واحدة.' } } },
  pt: { triac: { goal: 'Comande o LED com um triac: um impulso na porta dispara-o e ele deixa passar a corrente nos dois sentidos.', steps: [
    ['Adicione um triac do catálogo (procure «BT136»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são MT1, MT2 (os dois terminais de potência) e G (porta).'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue o K do LED a MT2 e MT1 à massa.', 'Toque no fio e depois em «Apagar». O triac fica em série com o LED, como um interruptor.'],
    ['Adicione um botão de pressão e uma resistência de 1 kΩ.'],
    ['Ligue pilha + → botão → resistência → porta (G).', 'O LED deve estar apagado em repouso e aceso com o botão premido. Como o tirístor, a porta consome corrente: a resistência limita-a.']],
    quiz: { q: 'Porque é que um triac é mais adequado do que um tirístor para comandar uma lâmpada na rede?', options: ['conduz nos dois sentidos, logo nos dois semiciclos', 'precisa de menos corrente de porta', 'fica a conduzir sem corrente'], why: 'Um tirístor só deixa passar a corrente do ânodo para o cátodo: um semiciclo da corrente alternada. O triac equivale a dois tirístores em sentidos opostos, com uma só porta.' } } },
  sw: { triac: { goal: 'Dhibiti LED kwa triac: mpigo kwenye lango huiwasha, nayo hupitisha mkondo pande zote mbili.', steps: [
    ['Ongeza triac kutoka katalogi (tafuta «BT136»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni MT1, MT2 (vituo viwili vya nguvu) na G (lango).'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K ya LED na MT2 na MT1 na ardhi.', 'Gusa waya, kisha «Futa». Triac huwekwa mfululizo na LED, kama swichi.'],
    ['Ongeza kitufe cha kubonyeza na kipingamizi cha 1 kΩ.'],
    ['Unganisha betri + → kitufe → kipingamizi → lango (G).', 'LED lazima izime wakati wa kupumzika na iwake kitufe kikibonyezwa. Kama thyristor, lango hutumia mkondo: kipingamizi huudhibiti.']],
    quiz: { q: 'Kwa nini triac inafaa zaidi kuliko thyristor kudhibiti taa ya umeme wa nyumbani?', options: ['huongoza pande zote mbili, yaani nusu-mzunguko zote', 'huhitaji mkondo mdogo wa lango', 'hubaki ikiongoza bila mkondo'], why: 'Thyristor hupitisha mkondo kutoka anodi hadi katodi tu: nusu-mzunguko moja ya mkondo mbadala. Triac ni sawa na thyristor mbili zenye mwelekeo kinyume, na lango moja.' } } },
  es: { triac: { goal: 'Controla el LED con un triac: un impulso en la puerta lo dispara y deja pasar la corriente en los dos sentidos.', steps: [
    ['Añade un triac del catálogo (busca «BT136»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son MT1, MT2 (los dos terminales de potencia) y G (puerta).'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta la K del LED a MT2 y MT1 a masa.', 'Toca el cable y luego «Borrar». El triac queda en serie con el LED, como un interruptor.'],
    ['Añade un pulsador y una resistencia de 1 kΩ.'],
    ['Conecta pila + → pulsador → resistencia → puerta (G).', 'El LED debe estar apagado en reposo y encendido con el pulsador pulsado. Como el tiristor, la puerta consume corriente: la resistencia la limita.']],
    quiz: { q: '¿Por qué un triac conviene más que un tiristor para controlar una lámpara en la red?', options: ['conduce en los dos sentidos, o sea en los dos semiciclos', 'necesita menos corriente de puerta', 'sigue conduciendo sin corriente'], why: 'Un tiristor solo deja pasar la corriente del ánodo al cátodo: un semiciclo de la corriente alterna. El triac equivale a dos tiristores en sentidos opuestos, con una sola puerta.' } } },
};

export const TRI_START: Record<string, Record<string, Start>> = {
  en: { triac: ['Mission: the triac', 'The LED is always on. A triac (for example the BT136 from the catalogue) will control it.'] },
  de: { triac: ['Mission: der Triac', 'Die LED leuchtet dauernd. Ein Triac (zum Beispiel der BT136 aus dem Katalog) soll sie steuern.'] },
  ar: { triac: ['مهمة: التراياك', 'الـ LED مضاءة باستمرار. سيتحكم فيها تراياك (مثل BT136 من الكتالوج).'] },
  pt: { triac: ['Missão: o triac', 'O LED está sempre aceso. Um triac (por exemplo o BT136 do catálogo) vai comandá-lo.'] },
  sw: { triac: ['Misheni: triac', 'LED inawaka kila wakati. Triac (kwa mfano BT136 kutoka katalogi) itaidhibiti.'] },
  es: { triac: ['Misión: el triac', 'El LED está siempre encendido. Un triac (por ejemplo el BT136 del catálogo) lo va a controlar.'] },
};
