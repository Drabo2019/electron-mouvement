// Mission « Le transistor PNP » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsPmo.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const PNP_L: Record<string, Record<string, MissionL>> = {
  en: { pnp: { goal: 'Switch the LED on the positive side with a PNP transistor: it conducts when its base is pulled below the emitter voltage, that is when current flows out of it.', steps: [
    ['Add a PNP transistor from the catalogue (search “2N3906”).', 'The “＋ parts” drawer opens the catalogue; its pins are B (base), C (collector) and E (emitter). The BC557, TIP32C and TIP127 work too.'],
    ['Delete the wire between the battery (+) and resistor R1, then connect battery + to the emitter (E) and the collector (C) to R1.', 'Tap the wire, then “Delete”. A PNP goes on the positive side: its emitter goes to the supply, unlike the NPN whose emitter goes to ground.'],
    ['Add a push button and a 10 kΩ resistor to protect the base.'],
    ['Connect the base (B) to the resistor, the resistor to the button, and the button to ground.', 'With the button pressed, current flows out of the base to ground: the transistor conducts and the LED lights. Never put a button directly on the base.'],
    ['Add a 100 kΩ resistor between the base and battery +.', 'With the button released it brings the base back to the emitter level: no base current, the transistor is off and the LED is out. Without it the base floats.']],
    quiz: { q: 'For a PNP transistor to conduct, its base must be…', options: ['about 0.7 V below the emitter, with current flowing out of the base', 'about 0.7 V above the emitter, with current flowing into the base', 'left floating'], why: 'The PNP is the mirror of the NPN: an NPN conducts when current enters its base, a PNP when current leaves it, the base being about 0.7 V below the emitter. To turn it off, bring the base back to the emitter level, here with the resistor to +.' } } },
  de: { pnp: { goal: 'Schalten Sie die LED auf der Plusseite mit einem PNP-Transistor: Er leitet, wenn seine Basis unter die Emitterspannung gezogen wird, also wenn Strom aus ihr herausfließt.', steps: [
    ['Fügen Sie einen PNP-Transistor aus dem Katalog hinzu (suchen Sie „2N3906“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind B (Basis), C (Kollektor) und E (Emitter). BC557, TIP32C und TIP127 gehen auch.'],
    ['Löschen Sie den Draht zwischen Batterie (+) und Widerstand R1, verbinden Sie dann Batterie + mit dem Emitter (E) und den Kollektor (C) mit R1.', 'Tippen Sie den Draht an, dann „Löschen“. Ein PNP liegt auf der Plusseite: Sein Emitter geht an die Versorgung, anders als beim NPN, dessen Emitter an Masse liegt.'],
    ['Fügen Sie einen Taster und einen Widerstand von 10 kΩ zum Schutz der Basis hinzu.'],
    ['Verbinden Sie die Basis (B) mit dem Widerstand, den Widerstand mit dem Taster und den Taster mit Masse.', 'Bei gedrücktem Taster fließt Strom aus der Basis nach Masse: Der Transistor leitet und die LED leuchtet. Nie einen Taster direkt an die Basis legen.'],
    ['Fügen Sie einen Widerstand von 100 kΩ zwischen Basis und Batterie + hinzu.', 'Bei losgelassenem Taster bringt er die Basis zurück auf das Emitterniveau: kein Basisstrom, der Transistor sperrt und die LED ist aus. Ohne ihn schwebt die Basis.']],
    quiz: { q: 'Damit ein PNP-Transistor leitet, muss seine Basis…', options: ['etwa 0,7 V unter dem Emitter liegen, mit Strom aus der Basis heraus', 'etwa 0,7 V über dem Emitter liegen, mit Strom in die Basis hinein', 'offen bleiben'], why: 'Der PNP ist das Spiegelbild des NPN: Ein NPN leitet, wenn Strom in seine Basis fließt, ein PNP, wenn Strom aus ihr herausfließt, wobei die Basis etwa 0,7 V unter dem Emitter liegt. Zum Sperren bringt man die Basis zurück auf das Emitterniveau, hier mit dem Widerstand nach +.' } } },
  ar: { pnp: { goal: 'بدّل الـ LED من الجانب الموجب بترانزستور PNP: يوصل حين تُسحب قاعدته تحت جهد الباعث، أي حين يخرج تيار منها.', steps: [
    ['أضف ترانزستور PNP من الكتالوج (ابحث عن «2N3906»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أرجله هي B (القاعدة) وC (المجمّع) وE (الباعث). وتصلح أيضًا BC557 وTIP32C وTIP127.'],
    ['احذف السلك بين البطارية (+) والمقاومة R1، ثم صل البطارية + بالباعث (E) والمجمّع (C) بـ R1.', 'المس السلك ثم «حذف». يوضع الـ PNP في الجانب الموجب: باعثه إلى التغذية، بخلاف الـ NPN الذي يذهب باعثه إلى الأرضي.'],
    ['أضف زر ضغط ومقاومة 10 kΩ لحماية القاعدة.'],
    ['صل القاعدة (B) بالمقاومة، والمقاومة بالزر، والزر بالأرضي.', 'عند الضغط على الزر يخرج تيار من القاعدة إلى الأرضي: يوصل الترانزستور وتضيء الـ LED. لا تضع زرًا مباشرة على القاعدة أبدًا.'],
    ['أضف مقاومة 100 kΩ بين القاعدة والبطارية +.', 'عند ترك الزر تعيد القاعدة إلى مستوى الباعث: لا تيار قاعدة، فيُغلق الترانزستور وتنطفئ الـ LED. بدونها تبقى القاعدة معلقة.']],
    quiz: { q: 'كي يوصل ترانزستور PNP يجب أن تكون قاعدته…', options: ['أخفض من الباعث بنحو 0.7 فولت، مع خروج تيار من القاعدة', 'أعلى من الباعث بنحو 0.7 فولت، مع دخول تيار إلى القاعدة', 'معلقة'], why: 'الـ PNP صورة معكوسة للـ NPN: يوصل الـ NPN حين يدخل تيار إلى قاعدته، والـ PNP حين يخرج منها، والقاعدة أخفض من الباعث بنحو 0.7 فولت. ولإغلاقه نعيد القاعدة إلى مستوى الباعث، هنا بالمقاومة نحو +.' } } },
  pt: { pnp: { goal: 'Comande o LED do lado positivo com um transístor PNP: conduz quando a base é puxada abaixo da tensão do emissor, isto é, quando uma corrente sai dela.', steps: [
    ['Adicione um transístor PNP do catálogo (procure «2N3906»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são B (base), C (coletor) e E (emissor). O BC557, o TIP32C e o TIP127 também servem.'],
    ['Apague o fio entre a pilha (+) e a resistência R1, depois ligue pilha + ao emissor (E) e o coletor (C) a R1.', 'Toque no fio e depois em «Apagar». Um PNP fica do lado do positivo: o emissor vai à alimentação, ao contrário do NPN, cujo emissor vai à massa.'],
    ['Adicione um botão de pressão e uma resistência de 10 kΩ para proteger a base.'],
    ['Ligue a base (B) à resistência, a resistência ao botão e o botão à massa.', 'Com o botão premido, uma corrente sai da base para a massa: o transístor conduz e o LED acende. Nunca ponha um botão diretamente na base.'],
    ['Adicione uma resistência de 100 kΩ entre a base e a pilha +.', 'Com o botão solto leva a base de volta ao nível do emissor: sem corrente de base, o transístor bloqueia e o LED apaga. Sem ela, a base fica no ar.']],
    quiz: { q: 'Para um transístor PNP conduzir, a base deve estar…', options: ['cerca de 0,7 V abaixo do emissor, com corrente a sair da base', 'cerca de 0,7 V acima do emissor, com corrente a entrar na base', 'no ar'], why: 'O PNP é o espelho do NPN: um NPN conduz quando uma corrente entra na base, um PNP quando uma corrente sai dela, ficando a base cerca de 0,7 V abaixo do emissor. Para o bloquear, leva-se a base de volta ao nível do emissor, aqui com a resistência para o +.' } } },
  sw: { pnp: { goal: 'Dhibiti LED upande chanya kwa transistori ya PNP: huongoza besi ikivutwa chini ya volteji ya kitoa, yaani mkondo ukitoka ndani yake.', steps: [
    ['Ongeza transistori ya PNP kutoka katalogi (tafuta «2N3906»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni B (besi), C (kikusanyaji) na E (kitoa). BC557, TIP32C na TIP127 zinafaa pia.'],
    ['Futa waya kati ya betri (+) na kipingamizi R1, kisha unganisha betri + na kitoa (E) na kikusanyaji (C) na R1.', 'Gusa waya, kisha «Futa». PNP huwekwa upande chanya: kitoa chake huenda kwenye umeme, tofauti na NPN ambayo kitoa chake huenda ardhini.'],
    ['Ongeza kitufe cha kubonyeza na kipingamizi cha 10 kΩ kulinda besi.'],
    ['Unganisha besi (B) na kipingamizi, kipingamizi na kitufe, na kitufe na ardhi.', 'Kitufe kikibonyezwa, mkondo hutoka kwenye besi kuelekea ardhini: transistori huongoza na LED huwaka. Usiweke kitufe moja kwa moja kwenye besi kamwe.'],
    ['Ongeza kipingamizi cha 100 kΩ kati ya besi na betri +.', 'Kitufe kikiachiliwa huirudisha besi kwenye kiwango cha kitoa: hakuna mkondo wa besi, transistori huzimika na LED huzima. Bila hicho besi hubaki hewani.']],
    quiz: { q: 'Ili transistori ya PNP iongoze, besi yake lazima iwe…', options: ['karibu 0.7 V chini ya kitoa, mkondo ukitoka kwenye besi', 'karibu 0.7 V juu ya kitoa, mkondo ukiingia kwenye besi', 'iachwe hewani'], why: 'PNP ni kioo cha NPN: NPN huongoza mkondo ukiingia kwenye besi yake, PNP mkondo ukitoka, besi ikiwa karibu 0.7 V chini ya kitoa. Ili kuizima, besi hurudishwa kwenye kiwango cha kitoa, hapa kwa kipingamizi kuelekea +.' } } },
  es: { pnp: { goal: 'Conmuta el LED por el lado positivo con un transistor PNP: conduce cuando su base se tira por debajo de la tensión del emisor, es decir, cuando sale corriente de ella.', steps: [
    ['Añade un transistor PNP del catálogo (busca «2N3906»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son B (base), C (colector) y E (emisor). El BC557, el TIP32C y el TIP127 también sirven.'],
    ['Borra el cable entre la pila (+) y la resistencia R1, luego conecta pila + al emisor (E) y el colector (C) a R1.', 'Toca el cable y luego «Borrar». Un PNP va del lado del positivo: su emisor va a la alimentación, al contrario que el NPN, cuyo emisor va a masa.'],
    ['Añade un pulsador y una resistencia de 10 kΩ para proteger la base.'],
    ['Conecta la base (B) a la resistencia, la resistencia al pulsador y el pulsador a masa.', 'Con el pulsador pulsado, sale una corriente de la base hacia masa: el transistor conduce y el LED se enciende. Nunca pongas un pulsador directamente en la base.'],
    ['Añade una resistencia de 100 kΩ entre la base y pila +.', 'Con el pulsador suelto devuelve la base al nivel del emisor: sin corriente de base, el transistor se bloquea y el LED se apaga. Sin ella la base queda al aire.']],
    quiz: { q: 'Para que un transistor PNP conduzca, su base debe estar…', options: ['unos 0,7 V por debajo del emisor, con corriente saliendo de la base', 'unos 0,7 V por encima del emisor, con corriente entrando en la base', 'al aire'], why: 'El PNP es el espejo del NPN: un NPN conduce cuando entra corriente en su base, un PNP cuando sale, estando la base unos 0,7 V por debajo del emisor. Para bloquearlo se devuelve la base al nivel del emisor, aquí con la resistencia hacia el +.' } } },
};

export const PNP_START: Record<string, Record<string, Start>> = {
  en: { pnp: ['Mission: the PNP transistor', 'The LED is always on. A PNP transistor (for example the 2N3906 from the catalogue) will cut its supply on the battery’s positive side.'] },
  de: { pnp: ['Mission: der PNP-Transistor', 'Die LED leuchtet dauernd. Ein PNP-Transistor (zum Beispiel der 2N3906 aus dem Katalog) soll ihre Versorgung auf der Plusseite der Batterie unterbrechen.'] },
  ar: { pnp: ['مهمة: الترانزستور PNP', 'الـ LED مضاءة باستمرار. سيقطع ترانزستور PNP (مثل 2N3906 من الكتالوج) تغذيتها من الجانب الموجب للبطارية.'] },
  pt: { pnp: ['Missão: o transístor PNP', 'O LED está sempre aceso. Um transístor PNP (por exemplo o 2N3906 do catálogo) vai cortar a sua alimentação do lado positivo da pilha.'] },
  sw: { pnp: ['Misheni: transistori PNP', 'LED inawaka kila wakati. Transistori ya PNP (kwa mfano 2N3906 kutoka katalogi) itakata umeme wake upande chanya wa betri.'] },
  es: { pnp: ['Misión: el transistor PNP', 'El LED está siempre encendido. Un transistor PNP (por ejemplo el 2N3906 del catálogo) cortará su alimentación por el lado positivo de la pila.'] },
};
