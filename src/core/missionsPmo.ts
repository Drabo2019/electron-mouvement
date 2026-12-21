// Mission « Le MOSFET canal P » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const PMO_L: Record<string, Record<string, MissionL>> = {
  en: { pmos: { goal: 'Switch the LED on the positive side with a P-channel MOSFET: it conducts when its gate is pulled toward ground, below its source voltage.', steps: [
    ['Add a P-channel MOSFET from the catalogue (search “IRF9540N”).', 'The “＋ parts” drawer opens the catalogue; its pins are G (gate), D (drain) and S (source). The AO3401 (SMD version) works too.'],
    ['Delete the wire between the battery (+) and resistor R1, then connect battery + to the source (S) and the drain (D) to R1.', 'Tap the wire, then “Delete”. A P-channel goes on the positive side: its source goes to the supply, unlike the N-channel whose source goes to ground.'],
    ['Add a push button.'],
    ['Connect the gate (G) to the button, and the other side of the button to ground.', 'With the button pressed the gate drops to 0 V while the source is at 9 V: the gate-source voltage is −9 V, the MOSFET conducts and the LED lights.'],
    ['Add a 100 kΩ resistor between the gate and battery +.', 'With the button released it pulls the gate up to the source level: zero gate-source voltage, the MOSFET is off and the LED is out. Without it the gate floats.']],
    quiz: { q: 'To turn a P-channel MOSFET off, the gate voltage must be…', options: ['close to the source voltage', 'at 0 V, ground', 'lower than the source voltage'], why: 'A P-channel conducts when its gate is lower than its source by at least its threshold (negative gate-source voltage). To turn it off, bring the gate back to the source level, here with the resistor to +. It is the opposite of the N-channel, which conducts when the gate is higher than the source.' } } },
  de: { pmos: { goal: 'Schalten Sie die LED auf der Plusseite mit einem P-Kanal-MOSFET: Er leitet, wenn sein Gate in Richtung Masse gezogen wird, unter die Spannung seiner Source.', steps: [
    ['Fügen Sie einen P-Kanal-MOSFET aus dem Katalog hinzu (suchen Sie „IRF9540N“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind G (Gate), D (Drain) und S (Source). Der AO3401 (SMD-Version) geht auch.'],
    ['Löschen Sie den Draht zwischen Batterie (+) und Widerstand R1, verbinden Sie dann Batterie + mit der Source (S) und den Drain (D) mit R1.', 'Tippen Sie den Draht an, dann „Löschen“. Ein P-Kanal liegt auf der Plusseite: Seine Source geht an die Versorgung, anders als beim N-Kanal, dessen Source an Masse liegt.'],
    ['Fügen Sie einen Taster hinzu.'],
    ['Verbinden Sie das Gate (G) mit dem Taster und die andere Seite des Tasters mit Masse.', 'Bei gedrücktem Taster fällt das Gate auf 0 V, während die Source auf 9 V liegt: Die Gate-Source-Spannung beträgt −9 V, der MOSFET leitet und die LED leuchtet.'],
    ['Fügen Sie einen Widerstand von 100 kΩ zwischen Gate und Batterie + hinzu.', 'Bei losgelassenem Taster zieht er das Gate auf das Niveau der Source: Gate-Source-Spannung null, der MOSFET sperrt und die LED ist aus. Ohne ihn schwebt das Gate.']],
    quiz: { q: 'Um einen P-Kanal-MOSFET zu sperren, muss die Gate-Spannung…', options: ['nahe an der Source-Spannung liegen', '0 V, also Masse, sein', 'niedriger als die Source-Spannung sein'], why: 'Ein P-Kanal leitet, wenn sein Gate mindestens um seine Schwelle tiefer liegt als die Source (negative Gate-Source-Spannung). Zum Sperren bringt man das Gate zurück auf das Niveau der Source, hier mit dem Widerstand nach +. Es ist das Gegenteil des N-Kanals, der leitet, wenn das Gate höher liegt als die Source.' } } },
  ar: { pmos: { goal: 'بدّل الـ LED من الجانب الموجب بترانزستور MOSFET من النوع P: يوصل حين تُسحب بوابته نحو الأرضي، تحت جهد منبعه.', steps: [
    ['أضف MOSFET من النوع P من الكتالوج (ابحث عن «IRF9540N»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي G (البوابة) وD (المصرف) وS (المنبع). ويصلح أيضًا AO3401 (نسخة SMD).'],
    ['احذف السلك بين البطارية (+) والمقاومة R1، ثم صل البطارية + بالمنبع (S) والمصرف (D) بـ R1.', 'المس السلك ثم «حذف». يوضع النوع P في الجانب الموجب: منبعه إلى التغذية، بخلاف النوع N الذي يذهب منبعه إلى الأرضي.'],
    ['أضف زر ضغط.'],
    ['صل البوابة (G) بالزر، والطرف الآخر للزر بالأرضي.', 'عند الضغط على الزر تهبط البوابة إلى 0 فولت بينما المنبع عند 9 فولت: جهد البوابة-المنبع −9 فولت، فيوصل الـ MOSFET وتضيء الـ LED.'],
    ['أضف مقاومة 100 kΩ بين البوابة والبطارية +.', 'عند ترك الزر تسحب البوابة إلى مستوى المنبع: جهد بوابة-منبع معدوم، فيُغلق الـ MOSFET وتنطفئ الـ LED. بدونها تبقى البوابة معلقة.']],
    quiz: { q: 'لإغلاق MOSFET من النوع P يجب أن يكون جهد البوابة…', options: ['قريبًا من جهد المنبع', '0 فولت، أي الأرضي', 'أخفض من جهد المنبع'], why: 'يوصل النوع P حين تكون بوابته أخفض من منبعه بمقدار عتبته على الأقل (جهد بوابة-منبع سالب). ولإغلاقه نعيد البوابة إلى مستوى المنبع، هنا بالمقاومة نحو +. هذا عكس النوع N الذي يوصل حين تكون البوابة أعلى من المنبع.' } } },
  pt: { pmos: { goal: 'Comande o LED do lado positivo com um MOSFET de canal P: conduz quando a porta é puxada para a massa, abaixo da tensão da fonte.', steps: [
    ['Adicione um MOSFET de canal P do catálogo (procure «IRF9540N»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são G (porta), D (dreno) e S (fonte). O AO3401 (versão SMD) também serve.'],
    ['Apague o fio entre a pilha (+) e a resistência R1, depois ligue pilha + à fonte (S) e o dreno (D) a R1.', 'Toque no fio e depois em «Apagar». Um canal P fica do lado do positivo: a fonte vai à alimentação, ao contrário do canal N, cuja fonte vai à massa.'],
    ['Adicione um botão de pressão.'],
    ['Ligue a porta (G) ao botão e o outro lado do botão à massa.', 'Com o botão premido a porta desce a 0 V enquanto a fonte está a 9 V: a tensão porta-fonte é −9 V, o MOSFET conduz e o LED acende.'],
    ['Adicione uma resistência de 100 kΩ entre a porta e a pilha +.', 'Com o botão solto puxa a porta para o nível da fonte: tensão porta-fonte nula, o MOSFET bloqueia e o LED apaga. Sem ela, a porta fica no ar.']],
    quiz: { q: 'Para bloquear um MOSFET de canal P, a tensão da porta deve estar…', options: ['perto da tensão da fonte', 'a 0 V, a massa', 'abaixo da tensão da fonte'], why: 'Um canal P conduz quando a porta está abaixo da fonte em pelo menos o seu limiar (tensão porta-fonte negativa). Para o bloquear, leva-se a porta de volta ao nível da fonte, aqui com a resistência para o +. É o contrário do canal N, que conduz quando a porta está acima da fonte.' } } },
  sw: { pmos: { goal: 'Dhibiti LED upande chanya kwa MOSFET ya chaneli P: huongoza lango likivutwa kuelekea ardhi, chini ya volteji ya chanzo chake.', steps: [
    ['Ongeza MOSFET ya chaneli P kutoka katalogi (tafuta «IRF9540N»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni G (lango), D (bomba) na S (chanzo). AO3401 (toleo la SMD) inafaa pia.'],
    ['Futa waya kati ya betri (+) na kipingamizi R1, kisha unganisha betri + na chanzo (S) na bomba (D) na R1.', 'Gusa waya, kisha «Futa». Chaneli P huwekwa upande chanya: chanzo chake huenda kwenye umeme, tofauti na chaneli N ambayo chanzo chake huenda ardhini.'],
    ['Ongeza kitufe cha kubonyeza.'],
    ['Unganisha lango (G) na kitufe, na upande mwingine wa kitufe na ardhi.', 'Kitufe kikibonyezwa lango hushuka hadi 0 V huku chanzo kiko 9 V: volteji ya lango-chanzo ni −9 V, MOSFET huongoza na LED huwaka.'],
    ['Ongeza kipingamizi cha 100 kΩ kati ya lango na betri +.', 'Kitufe kikiachiliwa huvuta lango hadi kiwango cha chanzo: volteji ya lango-chanzo sifuri, MOSFET huzimika na LED huzima. Bila hicho lango hubaki hewani.']],
    quiz: { q: 'Ili kuzima MOSFET ya chaneli P, volteji ya lango lazima iwe…', options: ['karibu na volteji ya chanzo', '0 V, ardhi', 'chini ya volteji ya chanzo'], why: 'Chaneli P huongoza lango likiwa chini ya chanzo kwa angalau kizingiti chake (volteji hasi ya lango-chanzo). Ili kuizima, lango hurudishwa kwenye kiwango cha chanzo, hapa kwa kipingamizi kuelekea +. Ni kinyume cha chaneli N, ambayo huongoza lango likiwa juu ya chanzo.' } } },
  es: { pmos: { goal: 'Conmuta el LED por el lado positivo con un MOSFET de canal P: conduce cuando su puerta se tira hacia masa, por debajo de la tensión de su fuente.', steps: [
    ['Añade un MOSFET de canal P del catálogo (busca «IRF9540N»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son G (puerta), D (drenador) y S (fuente). El AO3401 (versión SMD) también sirve.'],
    ['Borra el cable entre la pila (+) y la resistencia R1, luego conecta pila + a la fuente (S) y el drenador (D) a R1.', 'Toca el cable y luego «Borrar». Un canal P va del lado del positivo: su fuente va a la alimentación, al contrario que el canal N, cuya fuente va a masa.'],
    ['Añade un pulsador.'],
    ['Conecta la puerta (G) al pulsador y el otro lado del pulsador a masa.', 'Con el pulsador pulsado la puerta cae a 0 V mientras la fuente está a 9 V: la tensión puerta-fuente es −9 V, el MOSFET conduce y el LED se enciende.'],
    ['Añade una resistencia de 100 kΩ entre la puerta y pila +.', 'Con el pulsador suelto tira de la puerta al nivel de la fuente: tensión puerta-fuente nula, el MOSFET se bloquea y el LED se apaga. Sin ella la puerta queda al aire.']],
    quiz: { q: 'Para bloquear un MOSFET de canal P, la tensión de puerta debe estar…', options: ['cerca de la tensión de la fuente', 'a 0 V, la masa', 'por debajo de la tensión de la fuente'], why: 'Un canal P conduce cuando la puerta está por debajo de la fuente al menos en su umbral (tensión puerta-fuente negativa). Para bloquearlo se devuelve la puerta al nivel de la fuente, aquí con la resistencia hacia el +. Es lo contrario del canal N, que conduce cuando la puerta está por encima de la fuente.' } } },
};

export const PMO_START: Record<string, Record<string, Start>> = {
  en: { pmos: ['Mission: the P-channel MOSFET', 'The LED is always on. A P-channel MOSFET (for example the IRF9540N from the catalogue) will cut its supply on the battery’s positive side.'] },
  de: { pmos: ['Mission: der P-Kanal-MOSFET', 'Die LED leuchtet dauernd. Ein P-Kanal-MOSFET (zum Beispiel der IRF9540N aus dem Katalog) soll ihre Versorgung auf der Plusseite der Batterie unterbrechen.'] },
  ar: { pmos: ['مهمة: ترانزستور MOSFET من النوع P', 'الـ LED مضاءة باستمرار. سيقطع MOSFET من النوع P (مثل IRF9540N من الكتالوج) تغذيتها من الجانب الموجب للبطارية.'] },
  pt: { pmos: ['Missão: o MOSFET de canal P', 'O LED está sempre aceso. Um MOSFET de canal P (por exemplo o IRF9540N do catálogo) vai cortar a sua alimentação do lado positivo da pilha.'] },
  sw: { pmos: ['Misheni: MOSFET ya chaneli P', 'LED inawaka kila wakati. MOSFET ya chaneli P (kwa mfano IRF9540N kutoka katalogi) itakata umeme wake upande chanya wa betri.'] },
  es: { pmos: ['Misión: el MOSFET de canal P', 'El LED está siempre encendido. Un MOSFET de canal P (por ejemplo el IRF9540N del catálogo) cortará su alimentación por el lado positivo de la pila.'] },
};
