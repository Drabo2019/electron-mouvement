// Mission « Le JFET » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const JFE_L: Record<string, Record<string, MissionL>> = {
  en: { jfet: { goal: 'Discover the JFET: unlike a MOSFET it conducts with its gate at 0 V, and a negative gate-source voltage is what turns it off.', steps: [
    ['Add an N-channel JFET from the catalogue (search “J201”).', 'The “＋ parts” drawer opens the catalogue; its pins are D (drain), S (source) and G (gate).'],
    ['Delete the wire between the LED cathode (K) and ground, then connect K to the drain (D) and the gate (G) to ground.', 'Tap the wire, then “Delete”.'],
    ['Connect the source (S) to ground: the LED lights even though the gate is at 0 V.', 'A JFET is “normally on”: with zero gate-source voltage, current flows.'],
    ['Replace that wire with a 22 kΩ resistor between the source and ground: the LED goes off.', 'Tap the wire, then “Delete”. The JFET current flows through the resistor and lifts the source above the gate: the gate-source voltage becomes negative and pinches the channel.']],
    quiz: { q: 'With gate and source both tied to ground, the JFET…', options: ['conducts', 'is off', 'conducts only if the gate is positive'], why: 'A JFET is normally on: with zero gate-source voltage it passes its maximum current. It turns off when that voltage goes negative (about −2 V here, the “pinch-off voltage”). The source resistor creates one by itself: this is self-biasing.' } } },
  de: { jfet: { goal: 'Lernen Sie den JFET kennen: Anders als ein MOSFET leitet er bei 0 V am Gate, und erst eine negative Gate-Source-Spannung sperrt ihn.', steps: [
    ['Fügen Sie einen N-Kanal-JFET aus dem Katalog hinzu (suchen Sie „J201“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind D (Drain), S (Source) und G (Gate).'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K mit dem Drain (D) und das Gate (G) mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“.'],
    ['Verbinden Sie die Source (S) mit Masse: Die LED leuchtet, obwohl das Gate auf 0 V liegt.', 'Ein JFET ist „selbstleitend“: Bei Gate-Source-Spannung null fließt Strom.'],
    ['Ersetzen Sie diesen Draht durch einen Widerstand von 22 kΩ zwischen Source und Masse: Die LED geht aus.', 'Tippen Sie den Draht an, dann „Löschen“. Der JFET-Strom fließt durch den Widerstand und hebt die Source über das Gate: Die Gate-Source-Spannung wird negativ und schnürt den Kanal ab.']],
    quiz: { q: 'Sind Gate und Source beide mit Masse verbunden, dann…', options: ['leitet der JFET', 'sperrt der JFET', 'leitet der JFET nur bei positivem Gate'], why: 'Ein JFET ist selbstleitend: Bei Gate-Source-Spannung null lässt er seinen maximalen Strom durch. Er sperrt, wenn diese Spannung negativ wird (hier etwa −2 V, die „Abschnürspannung“). Der Source-Widerstand erzeugt sie von selbst: Das ist die Selbstvorspannung.' } } },
  ar: { jfet: { goal: 'اكتشف الـ JFET: على عكس الـ MOSFET يوصل والبوابة عند 0 فولت، وجهد سالب بين البوابة والمنبع هو الذي يوقفه.', steps: [
    ['أضف JFET من النوع N من الكتالوج (ابحث عن «J201»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي D (المصرف) وS (المنبع) وG (البوابة).'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K بالمصرف (D) والبوابة (G) بالأرضي.', 'المس السلك ثم «حذف».'],
    ['صل المنبع (S) بالأرضي: تضيء الـ LED رغم أن البوابة عند 0 فولت.', 'الـ JFET «موصل عادةً»: عند جهد بوابة-منبع معدوم يمر التيار.'],
    ['استبدل هذا السلك بمقاومة 22 kΩ بين المنبع والأرضي: تنطفئ الـ LED.', 'المس السلك ثم «حذف». يمر تيار الـ JFET في المقاومة فيرفع المنبع فوق البوابة: يصبح جهد البوابة-المنبع سالبًا ويخنق القناة.']],
    quiz: { q: 'والبوابة والمنبع كلاهما موصولان بالأرضي، الـ JFET…', options: ['يوصل', 'مغلق', 'يوصل فقط إذا كانت البوابة موجبة'], why: 'الـ JFET موصل عادةً: عند جهد بوابة-منبع معدوم يمرّر تياره الأقصى. ويُغلق حين يصبح هذا الجهد سالبًا (نحو −2 فولت هنا، «جهد الاختناق»). مقاومة المنبع تصنعه وحدها: هذا هو الاستقطاب الذاتي.' } } },
  pt: { jfet: { goal: 'Descubra o JFET: ao contrário do MOSFET, conduz com a porta a 0 V, e é uma tensão porta-fonte negativa que o bloqueia.', steps: [
    ['Adicione um JFET de canal N do catálogo (procure «J201»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são D (dreno), S (fonte) e G (porta).'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue K ao dreno (D) e a porta (G) à massa.', 'Toque no fio e depois em «Apagar».'],
    ['Ligue a fonte (S) à massa: o LED acende, embora a porta esteja a 0 V.', 'Um JFET é «normalmente condutor»: com tensão porta-fonte nula, a corrente passa.'],
    ['Substitua esse fio por uma resistência de 22 kΩ entre a fonte e a massa: o LED apaga-se.', 'Toque no fio e depois em «Apagar». A corrente do JFET atravessa a resistência e eleva a fonte acima da porta: a tensão porta-fonte fica negativa e estrangula o canal.']],
    quiz: { q: 'Com a porta e a fonte ligadas à massa, o JFET…', options: ['conduz', 'está bloqueado', 'só conduz se a porta for positiva'], why: 'Um JFET é normalmente condutor: com tensão porta-fonte nula, deixa passar a sua corrente máxima. Bloqueia quando essa tensão fica negativa (cerca de −2 V aqui, a «tensão de estrangulamento»). A resistência de fonte cria uma sozinha: é a autopolarização.' } } },
  sw: { jfet: { goal: 'Gundua JFET: tofauti na MOSFET, huongoza lango likiwa 0 V, na volteji hasi kati ya lango na chanzo ndiyo huizuia.', steps: [
    ['Ongeza JFET ya chaneli N kutoka katalogi (tafuta «J201»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni D (bomba), S (chanzo) na G (lango).'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K na bomba (D) na lango (G) na ardhi.', 'Gusa waya, kisha «Futa».'],
    ['Unganisha chanzo (S) na ardhi: LED inawaka ingawa lango liko 0 V.', 'JFET «huongoza kwa kawaida»: volteji ya lango-chanzo ikiwa sifuri, mkondo hupita.'],
    ['Badilisha waya huo kwa kipingamizi cha 22 kΩ kati ya chanzo na ardhi: LED inazima.', 'Gusa waya, kisha «Futa». Mkondo wa JFET hupita kwenye kipingamizi na kuinua chanzo juu ya lango: volteji ya lango-chanzo inakuwa hasi na kubana chaneli.']],
    quiz: { q: 'Lango na chanzo vikiwa vimeunganishwa na ardhi, JFET…', options: ['huongoza', 'imezimwa', 'huongoza tu lango likiwa chanya'], why: 'JFET huongoza kwa kawaida: volteji ya lango-chanzo ikiwa sifuri hupitisha mkondo wake wa juu kabisa. Huzimika volteji hiyo ikiwa hasi (karibu −2 V hapa, «volteji ya kubana»). Kipingamizi cha chanzo huitengeneza chenyewe: huu ni upendeleo-binafsi.' } } },
  es: { jfet: { goal: 'Descubre el JFET: a diferencia del MOSFET conduce con la puerta a 0 V, y es una tensión puerta-fuente negativa la que lo bloquea.', steps: [
    ['Añade un JFET de canal N del catálogo (busca «J201»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son D (drenador), S (fuente) y G (puerta).'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta K al drenador (D) y la puerta (G) a masa.', 'Toca el cable y luego «Borrar».'],
    ['Conecta la fuente (S) a masa: el LED se enciende aunque la puerta esté a 0 V.', 'Un JFET es «normalmente conductor»: con tensión puerta-fuente nula, la corriente pasa.'],
    ['Sustituye ese cable por una resistencia de 22 kΩ entre la fuente y masa: el LED se apaga.', 'Toca el cable y luego «Borrar». La corriente del JFET atraviesa la resistencia y sube la fuente por encima de la puerta: la tensión puerta-fuente se vuelve negativa y estrangula el canal.']],
    quiz: { q: 'Con la puerta y la fuente conectadas a masa, el JFET…', options: ['conduce', 'está bloqueado', 'solo conduce si la puerta es positiva'], why: 'Un JFET es normalmente conductor: con tensión puerta-fuente nula deja pasar su corriente máxima. Se bloquea cuando esa tensión es negativa (unos −2 V aquí, la «tensión de estrangulamiento»). La resistencia de fuente la crea sola: es la autopolarización.' } } },
};

export const JFE_START: Record<string, Record<string, Start>> = {
  en: { jfet: ['Mission: the JFET', 'The LED is always on. An N-channel JFET (for example the J201 from the catalogue) will control it.'] },
  de: { jfet: ['Mission: der JFET', 'Die LED leuchtet dauernd. Ein N-Kanal-JFET (zum Beispiel der J201 aus dem Katalog) soll sie steuern.'] },
  ar: { jfet: ['مهمة: ترانزستور JFET', 'الـ LED مضاءة باستمرار. سيتحكم فيها JFET من النوع N (مثل J201 من الكتالوج).'] },
  pt: { jfet: ['Missão: o JFET', 'O LED está sempre aceso. Um JFET de canal N (por exemplo o J201 do catálogo) vai comandá-lo.'] },
  sw: { jfet: ['Misheni: JFET', 'LED inawaka kila wakati. JFET ya chaneli N (kwa mfano J201 kutoka katalogi) itaidhibiti.'] },
  es: { jfet: ['Misión: el JFET', 'El LED está siempre encendido. Un JFET de canal N (por ejemplo el J201 del catálogo) lo va a controlar.'] },
};
