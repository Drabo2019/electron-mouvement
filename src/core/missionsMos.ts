// Mission « Le MOSFET interrupteur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsAop.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const MOS_L: Record<string, Record<string, MissionL>> = {
  en: { mosfet: { goal: 'Control the LED with a MOSFET: the voltage on the gate, not a current, opens the path.', steps: [
    ['Add an N-channel MOSFET from the catalogue (search “IRLZ44N”).', 'The “＋ parts” drawer opens the catalogue; its pins are G (gate), D (drain) and S (source).'],
    ['Delete the wire between the LED cathode (K) and ground, then connect K to the drain (D) and the source (S) to ground.', 'Tap the wire, then “Delete”.'],
    ['Add a push button.'],
    ['Connect battery + → button → gate (G).', 'The LED must be off at rest and on while the button is pressed. No protection resistor is needed here: the gate draws no current.'],
    ['Add a 100 kΩ resistor between the gate and ground.', 'Without it the gate floats when the button is released: it picks up noise and can keep its charge, so the LED may light by itself.']],
    quiz: { q: 'With the button held down for a long time, the current entering the gate is…', options: ['practically zero', 'the same as the LED current', 'larger than the LED current'], why: 'The gate is insulated from the channel: it only draws current while charging, like a capacitor. After that only its voltage matters, and it must exceed the threshold (about 1.5 V for a “logic level” MOSFET).' } } },
  de: { mosfet: { goal: 'Steuern Sie die LED mit einem MOSFET: Die Spannung am Gate, nicht ein Strom, öffnet den Weg.', steps: [
    ['Fügen Sie einen N-Kanal-MOSFET aus dem Katalog hinzu (suchen Sie „IRLZ44N“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind G (Gate), D (Drain) und S (Source).'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K mit dem Drain (D) und die Source (S) mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“.'],
    ['Fügen Sie einen Taster hinzu.'],
    ['Verbinden Sie Batterie + → Taster → Gate (G).', 'Die LED muss in Ruhe aus und bei gedrücktem Taster an sein. Ein Schutzwiderstand ist hier nicht nötig: Das Gate nimmt keinen Strom auf.'],
    ['Fügen Sie einen Widerstand von 100 kΩ zwischen Gate und Masse hinzu.', 'Ohne ihn schwebt das Gate bei losgelassenem Taster: Es fängt Störungen auf und kann seine Ladung behalten, die LED kann also von selbst leuchten.']],
    quiz: { q: 'Bei lange gedrücktem Taster ist der Strom, der ins Gate fließt…', options: ['praktisch null', 'gleich dem LED-Strom', 'größer als der LED-Strom'], why: 'Das Gate ist vom Kanal isoliert: Es nimmt nur Strom auf, solange es sich lädt, wie ein Kondensator. Danach zählt nur seine Spannung, und sie muss die Schwelle überschreiten (etwa 1,5 V bei einem „Logic-Level“-MOSFET).' } } },
  ar: { mosfet: { goal: 'تحكم في الـ LED بترانزستور MOSFET: جهد البوابة، لا تيار، هو الذي يفتح المسار.', steps: [
    ['أضف MOSFET من النوع N من الكتالوج (ابحث عن «IRLZ44N»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي G (البوابة) وD (المصرف) وS (المنبع).'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K بالمصرف (D) والمنبع (S) بالأرضي.', 'المس السلك ثم «حذف».'],
    ['أضف زر ضغط.'],
    ['صل البطارية + ← الزر ← البوابة (G).', 'يجب أن يكون الـ LED مطفأً في الراحة ومضاءً عند الضغط على الزر. لا حاجة هنا لمقاومة حماية: البوابة لا تسحب تيارًا.'],
    ['أضف مقاومة 100 kΩ بين البوابة والأرضي.', 'بدونها تبقى البوابة معلقة عند ترك الزر: تلتقط التشويش وقد تحتفظ بشحنتها، فقد يضيء الـ LED وحده.']],
    quiz: { q: 'مع بقاء الزر مضغوطًا مدة طويلة، التيار الداخل إلى البوابة…', options: ['يكاد ينعدم', 'يساوي تيار الـ LED', 'أكبر من تيار الـ LED'], why: 'البوابة معزولة عن القناة: لا تسحب تيارًا إلا أثناء شحنها، مثل مكثف. بعد ذلك لا يهم إلا جهدها، ويجب أن يتجاوز العتبة (نحو 1.5 فولت لـ MOSFET «بمستوى منطقي»).' } } },
  pt: { mosfet: { goal: 'Comande o LED com um MOSFET: é a tensão na porta, e não uma corrente, que abre a passagem.', steps: [
    ['Adicione um MOSFET de canal N do catálogo (procure «IRLZ44N»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são G (porta), D (dreno) e S (fonte).'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue K ao dreno (D) e a fonte (S) à massa.', 'Toque no fio e depois em «Apagar».'],
    ['Adicione um botão de pressão.'],
    ['Ligue pilha + → botão → porta (G).', 'O LED deve estar apagado em repouso e aceso com o botão premido. Aqui não é preciso resistência de proteção: a porta não consome corrente.'],
    ['Adicione uma resistência de 100 kΩ entre a porta e a massa.', 'Sem ela, a porta fica no ar quando o botão é solto: capta ruído e pode manter a carga, por isso o LED pode acender sozinho.']],
    quiz: { q: 'Com o botão premido há muito tempo, a corrente que entra na porta é…', options: ['praticamente nula', 'igual à do LED', 'maior do que a do LED'], why: 'A porta está isolada do canal: só consome corrente enquanto carrega, como um condensador. Depois só conta a sua tensão, que deve passar o limiar (cerca de 1,5 V num MOSFET «logic level»).' } } },
  sw: { mosfet: { goal: 'Dhibiti LED kwa MOSFET: ni volteji kwenye lango, si mkondo, inayofungua njia.', steps: [
    ['Ongeza MOSFET ya chaneli N kutoka katalogi (tafuta «IRLZ44N»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni G (lango), D (bomba) na S (chanzo).'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K na bomba (D) na chanzo (S) na ardhi.', 'Gusa waya, kisha «Futa».'],
    ['Ongeza kitufe cha kubonyeza.'],
    ['Unganisha betri + → kitufe → lango (G).', 'LED lazima izime wakati wa kupumzika na iwake kitufe kikibonyezwa. Hakuna kipingamizi cha ulinzi kinachohitajika hapa: lango halitumii mkondo.'],
    ['Ongeza kipingamizi cha 100 kΩ kati ya lango na ardhi.', 'Bila hicho, lango hubaki hewani kitufe kikiachiliwa: hupokea kelele na linaweza kuhifadhi chaji, hivyo LED inaweza kuwaka yenyewe.']],
    quiz: { q: 'Kitufe kikiwa kimebonyezwa kwa muda mrefu, mkondo unaoingia kwenye lango ni…', options: ['karibu sifuri', 'sawa na wa LED', 'mkubwa kuliko wa LED'], why: 'Lango limetengwa na chaneli: hutumia mkondo tu wakati linachajiwa, kama kapasita. Baada ya hapo volteji yake pekee ndiyo muhimu, na lazima izidi kizingiti (karibu 1.5 V kwa MOSFET ya «logic level»).' } } },
  es: { mosfet: { goal: 'Controla el LED con un MOSFET: es la tensión en la puerta, y no una corriente, la que abre el paso.', steps: [
    ['Añade un MOSFET de canal N del catálogo (busca «IRLZ44N»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son G (puerta), D (drenador) y S (fuente).'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta K al drenador (D) y la fuente (S) a masa.', 'Toca el cable y luego «Borrar».'],
    ['Añade un pulsador.'],
    ['Conecta pila + → pulsador → puerta (G).', 'El LED debe estar apagado en reposo y encendido con el pulsador pulsado. Aquí no hace falta resistencia de protección: la puerta no consume corriente.'],
    ['Añade una resistencia de 100 kΩ entre la puerta y masa.', 'Sin ella, la puerta queda al aire al soltar el pulsador: capta ruido y puede conservar su carga, así que el LED puede encenderse solo.']],
    quiz: { q: 'Con el pulsador mantenido mucho tiempo, la corriente que entra por la puerta es…', options: ['prácticamente nula', 'igual a la del LED', 'mayor que la del LED'], why: 'La puerta está aislada del canal: solo consume corriente mientras se carga, como un condensador. Después solo cuenta su tensión, que debe superar el umbral (unos 1,5 V en un MOSFET «logic level»).' } } },
};

export const MOS_START: Record<string, Record<string, Start>> = {
  en: { mosfet: ['Mission: the MOSFET', 'The LED is always on. An N-channel MOSFET (for example the IRLZ44N from the catalogue) will control it.'] },
  de: { mosfet: ['Mission: der MOSFET', 'Die LED leuchtet dauernd. Ein N-Kanal-MOSFET (zum Beispiel der IRLZ44N aus dem Katalog) soll sie steuern.'] },
  ar: { mosfet: ['مهمة: ترانزستور MOSFET', 'الـ LED مضاءة باستمرار. سيتحكم فيها MOSFET من النوع N (مثل IRLZ44N من الكتالوج).'] },
  pt: { mosfet: ['Missão: o MOSFET', 'O LED está sempre aceso. Um MOSFET de canal N (por exemplo o IRLZ44N do catálogo) vai comandá-lo.'] },
  sw: { mosfet: ['Misheni: MOSFET', 'LED inawaka kila wakati. MOSFET ya chaneli N (kwa mfano IRLZ44N kutoka katalogi) italidhibiti.'] },
  es: { mosfet: ['Misión: el MOSFET', 'El LED está siempre encendido. Un MOSFET de canal N (por ejemplo el IRLZ44N del catálogo) lo va a controlar.'] },
};
