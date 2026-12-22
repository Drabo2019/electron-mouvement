// Mission « L'auto-maintien » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const AUT_L: Record<string, Record<string, MissionL>> = {
  en: { latch: { goal: 'Self-holding: the relay keeps itself powered through its own contact. It is the classic start / stop control of machines.', steps: [
    ['Add a relay and set its coil to 9 V.', 'The “＋ parts” button at the top opens the drawer. Tap the relay to change its coil voltage.'],
    ['Put the LED in parallel with the coil: A2 → ground, delete the wire between battery + and R1, then A1 → R1.', 'The LED will show when the coil is powered.'],
    ['Add a “start” button between battery + and A1: the LED lights while you press.', 'Simulate and hold the button.'],
    ['Self-holding: battery + → COM and NO → A1. After one press, the LED stays on.', 'The contact now powers the coil that holds it. Release the button: the current goes through COM and NO.'],
    ['Add a “stop” button, set to NC, between battery + and the rest (start button and COM). Pressing it releases the relay.', 'Tap the second button and choose NC (normally closed). Delete the wires leaving battery +, then battery + → stop → start and COM.']],
    quiz: { q: 'Why is the stop button normally closed (NC)?', options: ['if its wire breaks, the machine stops: it is safer', 'it costs less', 'the relay only works with an NC button'], why: 'With an NC stop button, a cut wire or a loose terminal stops the machine instead of preventing you from stopping it. Self-holding also prevents a machine from restarting by itself after a power cut.' } } },
  de: { latch: { goal: 'Selbsthaltung: Das Relais versorgt sich über seinen eigenen Kontakt. Das ist die klassische Ein-Aus-Steuerung von Maschinen.', steps: [
    ['Fügen Sie ein Relais hinzu und stellen Sie die Spule auf 9 V.', 'Die Taste „＋ Bauteile“ oben öffnet die Schublade. Tippen Sie das Relais an, um die Spulenspannung zu ändern.'],
    ['Schalten Sie die LED parallel zur Spule: A2 → Masse, Draht zwischen Batterie + und R1 löschen, dann A1 → R1.', 'Die LED zeigt an, wann die Spule Strom hat.'],
    ['Fügen Sie einen „Start“-Taster zwischen Batterie + und A1 ein: Die LED leuchtet, solange Sie drücken.', 'Simulieren Sie und halten Sie den Taster.'],
    ['Selbsthaltung: Batterie + → COM und NO → A1. Nach einem Druck bleibt die LED an.', 'Der Kontakt versorgt nun die Spule, die ihn hält. Lassen Sie los: Der Strom fließt über COM und NO.'],
    ['Fügen Sie einen „Stopp“-Taster mit NC zwischen Batterie + und dem Rest (Starttaster und COM) ein. Drücken lässt das Relais abfallen.', 'Tippen Sie den zweiten Taster an und wählen Sie NC (Öffner). Löschen Sie die Drähte an Batterie +, dann Batterie + → Stopp → Start und COM.']],
    quiz: { q: 'Warum ist der Stopp-Taster ein Öffner (NC)?', options: ['bricht sein Draht, stoppt die Maschine: das ist sicherer', 'er ist billiger', 'das Relais funktioniert nur mit einem Öffner'], why: 'Mit einem Öffner als Stopp hält ein Drahtbruch oder eine lose Klemme die Maschine an, statt das Anhalten zu verhindern. Die Selbsthaltung verhindert außerdem, dass eine Maschine nach Stromausfall von selbst wieder anläuft.' } } },
  ar: { latch: { goal: 'الإمساك الذاتي: يغذّي المرحّل نفسه عبر ملامسه. إنه تحكم التشغيل/الإيقاف التقليدي في الآلات.', steps: [
    ['أضف مرحّلًا واضبط ملفه على 9 V.', 'يفتح زر «＋ قطع» في الأعلى الدرج. المس المرحّل لتغيير جهد ملفه.'],
    ['صِل الـ LED على التوازي مع الملف: A2 ← الأرضي، احذف السلك بين موجب البطارية و R1، ثم A1 ← R1.', 'ستبين الـ LED متى يُغذى الملف.'],
    ['أضف زر «تشغيل» بين موجب البطارية و A1: تضيء الـ LED أثناء الضغط.', 'شغّل المحاكاة واضغط باستمرار على الزر.'],
    ['الإمساك الذاتي: موجب البطارية ← COM و NO ← A1. بعد ضغطة واحدة تبقى الـ LED مضاءة.', 'صار الملامس يغذّي الملف الذي يمسكه. اترك الزر: يمر التيار عبر COM و NO.'],
    ['أضف زر «إيقاف» من نوع NC بين موجب البطارية وبقية الدارة (زر التشغيل و COM). الضغط عليه يحرر المرحّل.', 'المس الزر الثاني واختر NC (مغلق عادةً). احذف الأسلاك الخارجة من موجب البطارية، ثم موجب البطارية ← الإيقاف ← التشغيل و COM.']],
    quiz: { q: 'لماذا يكون زر الإيقاف مغلقًا عادةً (NC)؟', options: ['إذا انقطع سلكه توقفت الآلة: وهذا أسلم', 'لأنه أرخص', 'لأن المرحّل لا يعمل إلا بزر NC'], why: 'بزر إيقاف NC يؤدي سلك مقطوع أو طرف مرتخٍ إلى إيقاف الآلة بدل أن يمنعك من إيقافها. كما يمنع الإمساك الذاتي الآلة من الاشتغال وحدها بعد انقطاع الكهرباء.' } } },
  pt: { latch: { goal: 'Auto-retenção: o relé alimenta-se através do seu próprio contacto. É o clássico comando ligar / parar das máquinas.', steps: [
    ['Adicione um relé e regule a bobina para 9 V.', 'O botão «＋ peças», no topo, abre a gaveta. Toque no relé para mudar a tensão da bobina.'],
    ['Ponha o LED em paralelo com a bobina: A2 → massa, apague o fio entre o + da pilha e R1, depois A1 → R1.', 'O LED mostrará quando a bobina é alimentada.'],
    ['Adicione um botão «ligar» entre o + da pilha e A1: o LED acende enquanto carrega.', 'Simule e mantenha o botão.'],
    ['Auto-retenção: + da pilha → COM e NO → A1. Depois de um toque, o LED fica aceso.', 'O contacto passa a alimentar a bobina que o segura. Solte o botão: a corrente passa por COM e NO.'],
    ['Adicione um botão «parar», em NC, entre o + da pilha e o resto (botão ligar e COM). Carregar nele solta o relé.', 'Toque no segundo botão e escolha NC (normalmente fechado). Apague os fios que saem do + da pilha, depois + → parar → ligar e COM.']],
    quiz: { q: 'Porque é o botão de paragem normalmente fechado (NC)?', options: ['se o fio partir, a máquina para: é mais seguro', 'é mais barato', 'o relé só funciona com um botão NC'], why: 'Com um botão de paragem NC, um fio cortado ou um borne solto para a máquina em vez de impedir que a pare. A auto-retenção também impede que uma máquina arranque sozinha depois de uma falha de energia.' } } },
  sw: { latch: { goal: 'Kujishikilia: relei inajilisha umeme kupitia mguso wake yenyewe. Ni udhibiti wa kawaida wa washa / zima wa mashine.', steps: [
    ['Ongeza relei na uweke koili yake kuwa 9 V.', 'Kitufe cha «＋ vipuri» juu hufungua droo. Gusa relei kubadilisha volti ya koili.'],
    ['Weka LED sambamba na koili: A2 → ardhi, futa waya kati ya + ya betri na R1, kisha A1 → R1.', 'LED itaonyesha koili inapopata umeme.'],
    ['Ongeza kitufe cha «washa» kati ya + ya betri na A1: LED inawaka unapobonyeza.', 'Anza uigaji na ushikilie kitufe.'],
    ['Kujishikilia: + ya betri → COM na NO → A1. Baada ya mbofyo mmoja, LED inabaki inawaka.', 'Sasa mguso unalisha koili inayoushikilia. Achia kitufe: mkondo unapita COM na NO.'],
    ['Ongeza kitufe cha «zima», kiwe NC, kati ya + ya betri na vingine (kitufe cha washa na COM). Ukikibonyeza relei inaachia.', 'Gusa kitufe cha pili na uchague NC (imefungwa kwa kawaida). Futa waya zinazotoka kwenye + ya betri, kisha + → zima → washa na COM.']],
    quiz: { q: 'Kwa nini kitufe cha kuzima kimefungwa kwa kawaida (NC)?', options: ['waya wake ukikatika, mashine inasimama: ni salama zaidi', 'ni cha bei nafuu', 'relei hufanya kazi na kitufe cha NC tu'], why: 'Kwa kitufe cha kuzima cha NC, waya uliokatika au terminali iliyolegea inasimamisha mashine badala ya kukuzuia kuisimamisha. Kujishikilia pia huzuia mashine kujiwasha yenyewe baada ya umeme kukatika.' } } },
  es: { latch: { goal: 'Autorretención: el relé se alimenta a través de su propio contacto. Es el clásico mando marcha / paro de las máquinas.', steps: [
    ['Añade un relé y ajusta su bobina a 9 V.', 'El botón «＋ piezas», arriba, abre el cajón. Toca el relé para cambiar la tensión de la bobina.'],
    ['Pon el LED en paralelo con la bobina: A2 → masa, borra el cable entre el + de la pila y R1, luego A1 → R1.', 'El LED mostrará cuándo recibe corriente la bobina.'],
    ['Añade un botón «marcha» entre el + de la pila y A1: el LED se enciende mientras pulsas.', 'Simula y mantén el botón.'],
    ['Autorretención: + de la pila → COM y NO → A1. Tras una pulsación, el LED sigue encendido.', 'El contacto alimenta ahora la bobina que lo sujeta. Suelta el botón: la corriente pasa por COM y NO.'],
    ['Añade un botón «paro», en NC, entre el + de la pila y el resto (botón de marcha y COM). Al pulsarlo el relé se suelta.', 'Toca el segundo botón y elige NC (normalmente cerrado). Borra los cables que salen del + de la pila, luego + → paro → marcha y COM.']],
    quiz: { q: '¿Por qué el botón de paro es normalmente cerrado (NC)?', options: ['si se rompe su cable, la máquina se para: es más seguro', 'es más barato', 'el relé solo funciona con un botón NC'], why: 'Con un paro NC, un cable cortado o un borne flojo detiene la máquina en vez de impedirte pararla. La autorretención evita además que una máquina arranque sola tras un corte de luz.' } } },
};

export const AUT_START: Record<string, Record<string, Start>> = {
  en: { latch: ['Mission: self-holding', 'The LED is on. Make a start / stop control: one press starts, another stops.'] },
  de: { latch: ['Mission: die Selbsthaltung', 'Die LED leuchtet. Bauen Sie eine Ein-Aus-Steuerung: ein Druck startet, ein anderer stoppt.'] },
  ar: { latch: ['مهمة: الإمساك الذاتي', 'الـ LED مضاءة. اصنع تحكمًا تشغيل/إيقاف: ضغطة تشغّل وأخرى توقف.'] },
  pt: { latch: ['Missão: a auto-retenção', 'O LED está aceso. Faça um comando ligar / parar: um toque liga, outro para.'] },
  sw: { latch: ['Misheni: kujishikilia', 'LED inawaka. Tengeneza udhibiti wa washa / zima: mbofyo mmoja huwasha, mwingine huzima.'] },
  es: { latch: ['Misión: la autorretención', 'El LED está encendido. Haz un mando marcha / paro: una pulsación arranca, otra para.'] },
};
