// Mission « L'IGBT interrupteur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const IGB_L: Record<string, Record<string, MissionL>> = {
  en: { igbt: { goal: 'Control the LED with an IGBT: like a MOSFET, the gate voltage opens the path, but it handles far more power.', steps: [
    ['Add an IGBT from the catalogue (search “IGBT”).', 'The “＋ parts” drawer opens the catalogue; its pins are G (gate), C (collector) and E (emitter).'],
    ['Delete the wire between the LED cathode (K) and ground, then connect K to the collector (C) and the emitter (E) to ground.', 'Tap the wire, then “Delete”.'],
    ['Add a push button.'],
    ['Connect battery + → button → gate (G).', 'The LED must be off at rest and on while the button is pressed. As with the MOSFET, the gate draws no current, so no protection resistor. Its threshold is higher (about 5 V): the 9 V battery is enough.'],
    ['Add a 100 kΩ resistor between the gate and ground.', 'Without it the gate floats when the button is released: it picks up noise and can keep its charge.']],
    quiz: { q: 'How is an IGBT controlled?', options: ['by the voltage on its gate, like a MOSFET', 'by a base current, like a bipolar transistor', 'by a pulse that latches it, like a thyristor'], why: 'The IGBT combines a MOSFET input (insulated gate, no steady current) with a bipolar-transistor output that withstands high voltages and currents: motor drives, induction heating. Its gate threshold is higher than a “logic level” MOSFET: it is usually driven at 10 to 15 V.' } } },
  de: { igbt: { goal: 'Steuern Sie die LED mit einem IGBT: Wie beim MOSFET öffnet die Gate-Spannung den Weg, aber er verträgt viel mehr Leistung.', steps: [
    ['Fügen Sie einen IGBT aus dem Katalog hinzu (suchen Sie „IGBT“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind G (Gate), C (Kollektor) und E (Emitter).'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K mit dem Kollektor (C) und den Emitter (E) mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“.'],
    ['Fügen Sie einen Taster hinzu.'],
    ['Verbinden Sie Batterie + → Taster → Gate (G).', 'Die LED muss in Ruhe aus und bei gedrücktem Taster an sein. Wie beim MOSFET nimmt das Gate keinen Strom auf, also kein Schutzwiderstand. Die Schwelle ist höher (etwa 5 V): Die 9-V-Batterie genügt.'],
    ['Fügen Sie einen Widerstand von 100 kΩ zwischen Gate und Masse hinzu.', 'Ohne ihn schwebt das Gate bei losgelassenem Taster: Es fängt Störungen auf und kann seine Ladung behalten.']],
    quiz: { q: 'Wie wird ein IGBT gesteuert?', options: ['über die Spannung am Gate, wie ein MOSFET', 'über einen Basisstrom, wie ein Bipolartransistor', 'über einen Impuls, der ihn einrastet, wie ein Thyristor'], why: 'Der IGBT verbindet einen MOSFET-Eingang (isoliertes Gate, kein Dauerstrom) mit einem Bipolar-Ausgang, der hohe Spannungen und Ströme aushält: Motorantriebe, Induktionsheizung. Seine Gate-Schwelle liegt höher als bei einem „Logic-Level“-MOSFET: Man steuert ihn meist mit 10 bis 15 V an.' } } },
  ar: { igbt: { goal: 'تحكم في الـ LED بترانزستور IGBT: كالـ MOSFET، جهد البوابة هو الذي يفتح المسار، لكنه يتحمل قدرة أكبر بكثير.', steps: [
    ['أضف IGBT من الكتالوج (ابحث عن «IGBT»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي G (البوابة) وC (المجمّع) وE (الباعث).'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K بالمجمّع (C) والباعث (E) بالأرضي.', 'المس السلك ثم «حذف».'],
    ['أضف زر ضغط.'],
    ['صل البطارية + ← الزر ← البوابة (G).', 'يجب أن يكون الـ LED مطفأً في الراحة ومضاءً عند الضغط على الزر. كما في الـ MOSFET، لا تسحب البوابة تيارًا فلا حاجة لمقاومة حماية. عتبته أعلى (نحو 5 فولت): تكفي بطارية 9 فولت.'],
    ['أضف مقاومة 100 kΩ بين البوابة والأرضي.', 'بدونها تبقى البوابة معلقة عند ترك الزر: تلتقط التشويش وقد تحتفظ بشحنتها.']],
    quiz: { q: 'كيف يُتحكم في الـ IGBT؟', options: ['بجهد البوابة، كالـ MOSFET', 'بتيار القاعدة، كالترانزستور ثنائي القطبية', 'بنبضة تقفله، كالثايرستور'], why: 'يجمع الـ IGBT بين دخل MOSFET (بوابة معزولة، لا تيار دائم) وخرج ترانزستور ثنائي القطبية يتحمل جهودًا وتيارات عالية: محركات، تسخين بالحث. عتبة بوابته أعلى من MOSFET «بمستوى منطقي»: يُقاد عادة بين 10 و15 فولت.' } } },
  pt: { igbt: { goal: 'Comande o LED com um IGBT: como o MOSFET, a tensão na porta abre a passagem, mas aguenta muito mais potência.', steps: [
    ['Adicione um IGBT do catálogo (procure «IGBT»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são G (porta), C (coletor) e E (emissor).'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue K ao coletor (C) e o emissor (E) à massa.', 'Toque no fio e depois em «Apagar».'],
    ['Adicione um botão de pressão.'],
    ['Ligue pilha + → botão → porta (G).', 'O LED deve estar apagado em repouso e aceso com o botão premido. Como no MOSFET, a porta não consome corrente, logo sem resistência de proteção. O limiar é mais alto (cerca de 5 V): a pilha de 9 V chega.'],
    ['Adicione uma resistência de 100 kΩ entre a porta e a massa.', 'Sem ela, a porta fica no ar quando o botão é solto: capta ruído e pode manter a carga.']],
    quiz: { q: 'Como se comanda um IGBT?', options: ['pela tensão na porta, como um MOSFET', 'por uma corrente de base, como um transístor bipolar', 'por um impulso que o trava, como um tirístor'], why: 'O IGBT junta uma entrada de MOSFET (porta isolada, sem corrente em regime) a uma saída de transístor bipolar, que aguenta tensões e correntes elevadas: variadores de motores, aquecimento por indução. O limiar da porta é mais alto do que num MOSFET «logic level»: costuma comandar-se com 10 a 15 V.' } } },
  sw: { igbt: { goal: 'Dhibiti LED kwa IGBT: kama MOSFET, volteji ya lango hufungua njia, lakini hustahimili nguvu kubwa zaidi.', steps: [
    ['Ongeza IGBT kutoka katalogi (tafuta «IGBT»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni G (lango), C (kikusanyaji) na E (kitoa).'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K na kikusanyaji (C) na kitoa (E) na ardhi.', 'Gusa waya, kisha «Futa».'],
    ['Ongeza kitufe cha kubonyeza.'],
    ['Unganisha betri + → kitufe → lango (G).', 'LED lazima izime wakati wa kupumzika na iwake kitufe kikibonyezwa. Kama MOSFET, lango halitumii mkondo, kwa hiyo hakuna kipingamizi cha ulinzi. Kizingiti chake ni cha juu zaidi (karibu 5 V): betri ya 9 V inatosha.'],
    ['Ongeza kipingamizi cha 100 kΩ kati ya lango na ardhi.', 'Bila hicho, lango hubaki hewani kitufe kikiachiliwa: hupokea kelele na linaweza kuhifadhi chaji.']],
    quiz: { q: 'IGBT hudhibitiwaje?', options: ['kwa volteji kwenye lango, kama MOSFET', 'kwa mkondo wa besi, kama transistori ya bipolar', 'kwa mpigo unaoifunga, kama thyristor'], why: 'IGBT huunganisha pembejeo ya MOSFET (lango lililotengwa, hakuna mkondo wa kudumu) na pato la transistori ya bipolar linalostahimili volteji na mikondo mikubwa: viendeshi vya motors, kupasha joto kwa uchochezi. Kizingiti cha lango ni cha juu kuliko MOSFET ya «logic level»: kwa kawaida huendeshwa kwa 10 hadi 15 V.' } } },
  es: { igbt: { goal: 'Controla el LED con un IGBT: como el MOSFET, la tensión en la puerta abre el paso, pero aguanta mucha más potencia.', steps: [
    ['Añade un IGBT del catálogo (busca «IGBT»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son G (puerta), C (colector) y E (emisor).'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta K al colector (C) y el emisor (E) a masa.', 'Toca el cable y luego «Borrar».'],
    ['Añade un pulsador.'],
    ['Conecta pila + → pulsador → puerta (G).', 'El LED debe estar apagado en reposo y encendido con el pulsador pulsado. Como en el MOSFET, la puerta no consume corriente, así que no hace falta resistencia de protección. Su umbral es más alto (unos 5 V): la pila de 9 V basta.'],
    ['Añade una resistencia de 100 kΩ entre la puerta y masa.', 'Sin ella, la puerta queda al aire al soltar el pulsador: capta ruido y puede conservar su carga.']],
    quiz: { q: '¿Cómo se controla un IGBT?', options: ['con la tensión en la puerta, como un MOSFET', 'con una corriente de base, como un transistor bipolar', 'con un impulso que lo enclava, como un tiristor'], why: 'El IGBT une una entrada de MOSFET (puerta aislada, sin corriente en régimen) a una salida de transistor bipolar, que soporta tensiones y corrientes altas: variadores de motores, calentamiento por inducción. Su umbral de puerta es más alto que el de un MOSFET «logic level»: suele excitarse con 10 a 15 V.' } } },
};

export const IGB_START: Record<string, Record<string, Start>> = {
  en: { igbt: ['Mission: the IGBT', 'The LED is always on. An IGBT (search “IGBT” in the catalogue) will control it.'] },
  de: { igbt: ['Mission: der IGBT', 'Die LED leuchtet dauernd. Ein IGBT (suchen Sie „IGBT“ im Katalog) soll sie steuern.'] },
  ar: { igbt: ['مهمة: ترانزستور IGBT', 'الـ LED مضاءة باستمرار. سيتحكم فيها IGBT (ابحث عن «IGBT» في الكتالوج).'] },
  pt: { igbt: ['Missão: o IGBT', 'O LED está sempre aceso. Um IGBT (procure «IGBT» no catálogo) vai comandá-lo.'] },
  sw: { igbt: ['Misheni: IGBT', 'LED inawaka kila wakati. IGBT (tafuta «IGBT» kwenye katalogi) itaidhibiti.'] },
  es: { igbt: ['Misión: el IGBT', 'El LED está siempre encendido. Un IGBT (busca «IGBT» en el catálogo) lo va a controlar.'] },
};
