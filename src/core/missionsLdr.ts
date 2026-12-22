// Mission « La photorésistance » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsSch.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const LDR_L: Record<string, Record<string, MissionL>> = {
  en: { ldr: { goal: 'Discover the photoresistor (LDR): its resistance drops as light increases. Here it controls the LED, which lights up in bright light.', steps: [
    ['Add a photoresistor from the catalogue (search “LDR”).', 'The “＋ parts” drawer opens the catalogue; it has two pins, with no polarity. Its value (10k by default) stands for the ambient light.'],
    ['Place it in series between R1 and the LED: delete the wire between R1 and the LED anode (A), then go through the photoresistor. With 10 kΩ (dim light) the LED stays off.', 'Tap the wire, then “Delete”. 10 kΩ lets only about 0.7 mA through: too little to light the LED.'],
    ['Simulate bright light: set the photoresistor to 1 kΩ. The LED lights up.', 'Double-tap the photoresistor to change its value. In bright light an LDR falls to a few hundred ohms or a few kilohms.'],
    ['Simulate night: set it to 1 MΩ. The LED goes off.', 'In the dark an LDR rises to several hundred kilohms, even several megohms.']],
    quiz: { q: 'When the light on a photoresistor increases, its resistance…', options: ['decreases', 'increases', 'does not change'], why: 'In an LDR, light frees charges in the material: it conducts better, so its resistance drops (from several megohms in the dark to a few hundred ohms in bright light). With a transistor, this circuit makes a night detector or an automatic light.' } } },
  de: { ldr: { goal: 'Lernen Sie den Fotowiderstand (LDR) kennen: Sein Widerstand sinkt, wenn das Licht zunimmt. Hier steuert er die LED, die bei hellem Licht leuchtet.', steps: [
    ['Fügen Sie einen Fotowiderstand aus dem Katalog hinzu (suchen Sie „LDR“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; er hat zwei Pins, ohne Polarität. Sein Wert (standardmäßig 10k) steht für das Umgebungslicht.'],
    ['Setzen Sie ihn in Reihe zwischen R1 und die LED: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED, führen Sie ihn dann über den Fotowiderstand. Mit 10 kΩ (schwaches Licht) bleibt die LED aus.', 'Tippen Sie den Draht an, dann „Löschen“. 10 kΩ lassen nur etwa 0,7 mA durch: zu wenig, um die LED zum Leuchten zu bringen.'],
    ['Simulieren Sie helles Licht: Stellen Sie den Fotowiderstand auf 1 kΩ. Die LED leuchtet.', 'Tippen Sie den Fotowiderstand doppelt an, um seinen Wert zu ändern. Bei hellem Licht fällt ein LDR auf einige hundert Ohm oder einige Kiloohm.'],
    ['Simulieren Sie die Nacht: Stellen Sie ihn auf 1 MΩ. Die LED geht aus.', 'Im Dunkeln steigt ein LDR auf mehrere hundert Kiloohm, sogar mehrere Megaohm.']],
    quiz: { q: 'Wenn das Licht auf einen Fotowiderstand zunimmt, sein Widerstand…', options: ['sinkt', 'steigt', 'ändert sich nicht'], why: 'In einem LDR setzt Licht Ladungen im Material frei: Es leitet besser, sein Widerstand sinkt also (von mehreren Megaohm im Dunkeln auf einige hundert Ohm bei hellem Licht). Mit einem Transistor ergibt diese Schaltung einen Nachtsensor oder ein automatisches Licht.' } } },
  ar: { ldr: { goal: 'اكتشف المقاومة الضوئية (LDR): تنخفض مقاومتها كلما زاد الضوء. وهي هنا تتحكم في الـ LED التي تضيء في الضوء الساطع.', steps: [
    ['أضف مقاومة ضوئية من الكتالوج (ابحث عن «LDR»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ لها رجلان بلا قطبية. وقيمتها (10k افتراضيًا) تمثل الضوء المحيط.'],
    ['ضعها على التسلسل بين R1 والـ LED: احذف السلك بين R1 ومصعد الـ LED (A)، ثم مرّره عبر المقاومة الضوئية. مع 10 kΩ (ضوء خافت) تبقى الـ LED مطفأة.', 'المس السلك ثم «حذف». لا تمرّر 10 kΩ إلا نحو 0.7 mA: قليل جدًا لإضاءة الـ LED.'],
    ['حاكِ الضوء الساطع: اضبط المقاومة الضوئية على 1 kΩ. تضيء الـ LED.', 'المس المقاومة الضوئية مرتين لتغيير قيمتها. في الضوء الساطع تهبط الـ LDR إلى بضع مئات من الأوم أو بضعة كيلو أوم.'],
    ['حاكِ الليل: اضبطها على 1 MΩ. تنطفئ الـ LED.', 'في الظلام ترتفع الـ LDR إلى مئات الكيلو أوم، بل إلى عدة ميغا أوم.']],
    quiz: { q: 'حين يزداد الضوء على مقاومة ضوئية، فإن مقاومتها…', options: ['تنخفض', 'ترتفع', 'لا تتغير'], why: 'في الـ LDR يحرّر الضوء شحنات في المادة: فتوصل أفضل وتنخفض مقاومتها (من عدة ميغا أوم في الظلام إلى بضع مئات من الأوم في الضوء الساطع). ومع ترانزستور تصبح هذه الدارة كاشف ليل أو إضاءة تلقائية.' } } },
  pt: { ldr: { goal: 'Descubra a fotorresistência (LDR): a sua resistência baixa quando a luz aumenta. Aqui comanda o LED, que acende com muita luz.', steps: [
    ['Adicione uma fotorresistência do catálogo (procure «LDR»).', 'A gaveta «＋ peças» abre o catálogo; tem dois pinos, sem polaridade. O seu valor (10k por defeito) representa a luz ambiente.'],
    ['Coloque-a em série entre R1 e o LED: apague o fio entre R1 e o ânodo (A) do LED, depois passe pela fotorresistência. Com 10 kΩ (pouca luz) o LED fica apagado.', 'Toque no fio e depois em «Apagar». 10 kΩ só deixam passar cerca de 0,7 mA: pouco demais para acender o LED.'],
    ['Simule a plena luz: regule a fotorresistência para 1 kΩ. O LED acende.', 'Toque duas vezes na fotorresistência para mudar o valor. Com muita luz, uma LDR desce a algumas centenas de ohms ou alguns quilo-ohms.'],
    ['Simule a noite: regule-a para 1 MΩ. O LED apaga-se.', 'No escuro, uma LDR sobe a várias centenas de quilo-ohms, até vários megohms.']],
    quiz: { q: 'Quando a luz numa fotorresistência aumenta, a sua resistência…', options: ['diminui', 'aumenta', 'não muda'], why: 'Numa LDR, a luz liberta cargas no material: conduz melhor, logo a resistência baixa (de vários megohms no escuro a algumas centenas de ohms com muita luz). Com um transístor, este circuito serve de detetor de noite ou de luz automática.' } } },
  sw: { ldr: { goal: 'Gundua kipingamizi-mwanga (LDR): upinzani wake hupungua mwanga ukiongezeka. Hapa kinadhibiti LED, inayowaka kwenye mwanga mkali.', steps: [
    ['Ongeza kipingamizi-mwanga kutoka katalogi (tafuta «LDR»).', 'Droo ya «＋ vipuri» hufungua katalogi; kina pini mbili, bila ncha. Thamani yake (10k kwa chaguo-msingi) inawakilisha mwanga wa mazingira.'],
    ['Kiweke mfululizo kati ya R1 na LED: futa waya kati ya R1 na anodi (A) ya LED, kisha upitishe kwenye kipingamizi-mwanga. Kwa 10 kΩ (mwanga hafifu) LED inabaki imezimwa.', 'Gusa waya, kisha «Futa». 10 kΩ hupitisha karibu 0.7 mA tu: kidogo mno kuwasha LED.'],
    ['Igiza mwanga mkali: weka kipingamizi-mwanga kuwa 1 kΩ. LED inawaka.', 'Gusa mara mbili kipingamizi-mwanga kubadilisha thamani yake. Kwenye mwanga mkali LDR hushuka hadi mamia machache ya ohm au kilo-ohm chache.'],
    ['Igiza usiku: kiweke kuwa 1 MΩ. LED inazima.', 'Gizani LDR hupanda hadi mamia ya kilo-ohm, hata megaohm kadhaa.']],
    quiz: { q: 'Mwanga kwenye kipingamizi-mwanga ukiongezeka, upinzani wake…', options: ['hupungua', 'huongezeka', 'haubadiliki'], why: 'Kwenye LDR, mwanga huachilia chaji kwenye nyenzo: huongoza vizuri zaidi, kwa hiyo upinzani hupungua (kutoka megaohm kadhaa gizani hadi mamia machache ya ohm kwenye mwanga mkali). Kwa transistori, saketi hii huwa kigunduzi cha usiku au taa ya kiotomatiki.' } } },
  es: { ldr: { goal: 'Descubre la fotorresistencia (LDR): su resistencia baja cuando aumenta la luz. Aquí controla el LED, que se enciende con mucha luz.', steps: [
    ['Añade una fotorresistencia del catálogo (busca «LDR»).', 'El cajón «＋ piezas» abre el catálogo; tiene dos pines, sin polaridad. Su valor (10k por defecto) representa la luz ambiente.'],
    ['Colócala en serie entre R1 y el LED: borra el cable entre R1 y el ánodo (A) del LED, luego pasa por la fotorresistencia. Con 10 kΩ (poca luz) el LED sigue apagado.', 'Toca el cable y luego «Borrar». 10 kΩ solo dejan pasar unos 0,7 mA: muy poco para encender el LED.'],
    ['Simula la plena luz: ajusta la fotorresistencia a 1 kΩ. El LED se enciende.', 'Toca dos veces la fotorresistencia para cambiar su valor. Con mucha luz, una LDR baja a unos cientos de ohmios o unos pocos kiloohmios.'],
    ['Simula la noche: ajústala a 1 MΩ. El LED se apaga.', 'A oscuras, una LDR sube a varios cientos de kiloohmios, incluso varios megaohmios.']],
    quiz: { q: 'Cuando aumenta la luz sobre una fotorresistencia, su resistencia…', options: ['disminuye', 'aumenta', 'no cambia'], why: 'En una LDR, la luz libera cargas en el material: conduce mejor, así que su resistencia baja (de varios megaohmios a oscuras a unos cientos de ohmios con mucha luz). Con un transistor, este montaje sirve de detector de noche o de luz automática.' } } },
};

export const LDR_START: Record<string, Record<string, Start>> = {
  en: { ldr: ['Mission: the photoresistor', 'The LED is always on. A photoresistor from the catalogue will turn it into an indicator that depends on light.'] },
  de: { ldr: ['Mission: der Fotowiderstand', 'Die LED leuchtet dauernd. Ein Fotowiderstand aus dem Katalog macht sie zu einer lichtabhängigen Anzeige.'] },
  ar: { ldr: ['مهمة: المقاومة الضوئية', 'الـ LED مضاءة باستمرار. ستحوّلها مقاومة ضوئية من الكتالوج إلى مؤشر يعتمد على الضوء.'] },
  pt: { ldr: ['Missão: a fotorresistência', 'O LED está sempre aceso. Uma fotorresistência do catálogo vai torná-lo um indicador que depende da luz.'] },
  sw: { ldr: ['Misheni: kipingamizi-mwanga', 'LED inawaka kila wakati. Kipingamizi-mwanga kutoka katalogi kitaifanya kiashiria kinachotegemea mwanga.'] },
  es: { ldr: ['Misión: la fotorresistencia', 'El LED está siempre encendido. Una fotorresistencia del catálogo lo convertirá en un indicador que depende de la luz.'] },
};
