// Mission « La thermistance CTN » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const NTC_L: Record<string, Record<string, MissionL>> = {
  en: { ntc: { goal: 'Discover the NTC thermistor: its resistance drops as temperature rises. Here it controls the LED, which lights up when it is hot.', steps: [
    ['Add an NTC thermistor from the catalogue (search “NTC”).', 'The “＋ parts” drawer opens the catalogue; it has two pins, with no polarity. Its value (10k by default) is its resistance at 25 °C.'],
    ['Place it in series between R1 and the LED: delete the wire between R1 and the LED anode (A), then go through the thermistor. With 10 kΩ (room temperature) the LED stays off.', 'Tap the wire, then “Delete”. 10 kΩ lets only about 0.7 mA through: too little to light the LED.'],
    ['Simulate heat: set the NTC to 1 kΩ (about 90 °C). The LED lights up.', 'Double-tap the thermistor to change its value. A 10 kΩ NTC falls to about 1 kΩ near 90 °C.'],
    ['Simulate freezing cold: set it to 100 kΩ (about -20 °C). The LED goes off.', 'The colder an NTC is, the higher its resistance: about ten times its 25 °C value in a freezer.']],
    quiz: { q: 'When an NTC thermistor heats up, its resistance…', options: ['decreases', 'increases', 'does not change'], why: 'NTC means Negative Temperature Coefficient: heat frees charges in the material, so it conducts better and its resistance drops. It is used to measure temperature (thermostats, battery monitoring) and to limit inrush current. A PTC does the opposite.' } } },
  de: { ntc: { goal: 'Lernen Sie den Heißleiter (NTC) kennen: Sein Widerstand sinkt, wenn die Temperatur steigt. Hier steuert er die LED, die bei Wärme leuchtet.', steps: [
    ['Fügen Sie einen NTC-Heißleiter aus dem Katalog hinzu (suchen Sie „NTC“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; er hat zwei Pins, ohne Polarität. Sein Wert (standardmäßig 10k) ist sein Widerstand bei 25 °C.'],
    ['Schalten Sie ihn in Reihe zwischen R1 und die LED: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED und führen Sie den Strom über den Heißleiter. Mit 10 kΩ (Raumtemperatur) bleibt die LED aus.', 'Tippen Sie den Draht an, dann „Löschen“. 10 kΩ lassen nur etwa 0,7 mA durch: zu wenig für die LED.'],
    ['Simulieren Sie Hitze: Stellen Sie den NTC auf 1 kΩ (etwa 90 °C). Die LED leuchtet.', 'Tippen Sie den Heißleiter doppelt an, um seinen Wert zu ändern. Ein 10-kΩ-NTC fällt bei etwa 90 °C auf rund 1 kΩ.'],
    ['Simulieren Sie Frost: Stellen Sie ihn auf 100 kΩ (etwa -20 °C). Die LED geht aus.', 'Je kälter ein NTC ist, desto höher sein Widerstand: im Gefrierfach etwa das Zehnfache des Wertes bei 25 °C.']],
    quiz: { q: 'Wenn sich ein NTC-Heißleiter erwärmt, sein Widerstand…', options: ['sinkt', 'steigt', 'ändert sich nicht'], why: 'NTC bedeutet negativer Temperaturkoeffizient: Wärme setzt Ladungen im Material frei, es leitet besser und der Widerstand sinkt. Man misst damit Temperaturen (Thermostate, Akkuüberwachung) und begrenzt Einschaltströme. Ein PTC verhält sich umgekehrt.' } } },
  ar: { ntc: { goal: 'اكتشف الثرمستور NTC: تنخفض مقاومته كلما ارتفعت الحرارة. وهو هنا يتحكم في الـ LED التي تضيء عند الحرارة.', steps: [
    ['أضف ثرمستور NTC من الكتالوج (ابحث عن «NTC»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ له رجلان بلا قطبية. وقيمته (10k افتراضيًا) هي مقاومته عند 25 °C.'],
    ['ضعه على التوالي بين R1 والـ LED: احذف السلك بين R1 ومصعد الـ LED (A)، ثم مرّ عبر الثرمستور. مع 10 kΩ (حرارة الغرفة) تبقى الـ LED مطفأة.', 'المس السلك ثم «حذف». المقاومة 10 kΩ لا تمرّر سوى نحو 0,7 mA: وهذا أقل من أن يضيء الـ LED.'],
    ['حاكِ الحرارة: اضبط الـ NTC على 1 kΩ (نحو 90 °C). تضيء الـ LED.', 'المس الثرمستور مرتين لتغيير قيمته. ثرمستور NTC بقيمة 10 kΩ يهبط إلى نحو 1 kΩ قرب 90 °C.'],
    ['حاكِ البرد الشديد: اضبطه على 100 kΩ (نحو -20 °C). تنطفئ الـ LED.', 'كلما برد الـ NTC ارتفعت مقاومته: في المجمّد تبلغ نحو عشرة أضعاف قيمتها عند 25 °C.']],
    quiz: { q: 'حين يسخن ثرمستور NTC، فإن مقاومته…', options: ['تنخفض', 'ترتفع', 'لا تتغير'], why: 'NTC تعني معامل حرارة سالبًا: تحرّر الحرارة شحنات في المادة فتوصل أفضل وتنخفض مقاومتها. يُستعمل لقياس الحرارة (منظمات الحرارة، مراقبة البطاريات) وللحد من تيار الإقلاع. أما PTC فيفعل العكس.' } } },
  pt: { ntc: { goal: 'Descubra o termístor NTC: a sua resistência baixa quando a temperatura sobe. Aqui comanda o LED, que acende com o calor.', steps: [
    ['Adicione um termístor NTC do catálogo (procure «NTC»).', 'A gaveta «＋ peças» abre o catálogo; tem dois pinos, sem polaridade. O seu valor (10k por defeito) é a resistência a 25 °C.'],
    ['Coloque-o em série entre R1 e o LED: apague o fio entre R1 e o ânodo (A) do LED e passe pelo termístor. Com 10 kΩ (temperatura ambiente) o LED fica apagado.', 'Toque no fio e depois em «Apagar». 10 kΩ só deixa passar cerca de 0,7 mA: muito pouco para acender o LED.'],
    ['Simule o calor: regule o NTC para 1 kΩ (cerca de 90 °C). O LED acende.', 'Toque duas vezes no termístor para mudar o valor. Um NTC de 10 kΩ desce a cerca de 1 kΩ perto dos 90 °C.'],
    ['Simule um frio intenso: regule-o para 100 kΩ (cerca de -20 °C). O LED apaga-se.', 'Quanto mais frio está um NTC, maior é a resistência: num congelador, cerca de dez vezes o valor a 25 °C.']],
    quiz: { q: 'Quando um termístor NTC aquece, a sua resistência…', options: ['diminui', 'aumenta', 'não muda'], why: 'NTC significa coeficiente de temperatura negativo: o calor liberta cargas no material, que conduz melhor, e a resistência baixa. Serve para medir temperaturas (termóstatos, vigilância de baterias) e limitar a corrente de arranque. Um PTC faz o contrário.' } } },
  sw: { ntc: { goal: 'Gundua thamista ya NTC: upinzani wake hupungua joto likiongezeka. Hapa inadhibiti LED, inayowaka kwenye joto.', steps: [
    ['Ongeza thamista ya NTC kutoka katalogi (tafuta «NTC»).', 'Droo ya «＋ vipuri» hufungua katalogi; ina pini mbili, bila ncha. Thamani yake (10k kwa chaguo-msingi) ni upinzani wake kwa 25 °C.'],
    ['Iweke mfululizo kati ya R1 na LED: futa waya kati ya R1 na anodi (A) ya LED, kisha pitia kwenye thamista. Kwa 10 kΩ (joto la chumba) LED inabaki imezimwa.', 'Gusa waya, kisha «Futa». 10 kΩ inapitisha takriban 0,7 mA tu: kidogo mno kuwasha LED.'],
    ['Igiza joto kali: weka NTC kuwa 1 kΩ (takriban 90 °C). LED inawaka.', 'Gusa mara mbili thamista kubadilisha thamani yake. NTC ya 10 kΩ hushuka hadi takriban 1 kΩ karibu na 90 °C.'],
    ['Igiza baridi kali: iweke kuwa 100 kΩ (takriban -20 °C). LED inazima.', 'NTC ikiwa baridi zaidi, upinzani wake ni mkubwa zaidi: kwenye friza ni takriban mara kumi ya thamani ya 25 °C.']],
    quiz: { q: 'Thamista ya NTC ikipata joto, upinzani wake…', options: ['hupungua', 'huongezeka', 'haubadiliki'], why: 'NTC maana yake ni mgawo hasi wa joto: joto huachilia chaji kwenye nyenzo, huongoza vizuri zaidi na upinzani hupungua. Hutumika kupima joto (thermostati, ufuatiliaji wa betri) na kupunguza mkondo wa kuwasha. PTC hufanya kinyume.' } } },
  es: { ntc: { goal: 'Descubre el termistor NTC: su resistencia baja cuando sube la temperatura. Aquí controla el LED, que se enciende con el calor.', steps: [
    ['Añade un termistor NTC del catálogo (busca «NTC»).', 'El cajón «＋ piezas» abre el catálogo; tiene dos pines, sin polaridad. Su valor (10k por defecto) es su resistencia a 25 °C.'],
    ['Ponlo en serie entre R1 y el LED: borra el cable entre R1 y el ánodo (A) del LED y pasa por el termistor. Con 10 kΩ (temperatura ambiente) el LED queda apagado.', 'Toca el cable y luego «Borrar». 10 kΩ solo dejan pasar unos 0,7 mA: muy poco para encender el LED.'],
    ['Simula el calor: ajusta la NTC a 1 kΩ (unos 90 °C). El LED se enciende.', 'Toca dos veces el termistor para cambiar su valor. Una NTC de 10 kΩ baja a alrededor de 1 kΩ cerca de 90 °C.'],
    ['Simula un frío intenso: ajústala a 100 kΩ (unos -20 °C). El LED se apaga.', 'Cuanto más fría está una NTC, mayor es su resistencia: en un congelador, unas diez veces su valor a 25 °C.']],
    quiz: { q: 'Cuando un termistor NTC se calienta, su resistencia…', options: ['disminuye', 'aumenta', 'no cambia'], why: 'NTC significa coeficiente de temperatura negativo: el calor libera cargas en el material, que conduce mejor, y su resistencia baja. Sirve para medir temperaturas (termostatos, vigilancia de baterías) y limitar la corriente de arranque. Una PTC hace lo contrario.' } } },
};

export const NTC_START: Record<string, Record<string, Start>> = {
  en: { ntc: ['Mission: the NTC thermistor', 'The LED is always on. An NTC thermistor from the catalogue will turn it into a heat indicator.'] },
  de: { ntc: ['Mission: der NTC-Heißleiter', 'Die LED leuchtet dauernd. Ein NTC-Heißleiter aus dem Katalog macht sie zu einer Wärmeanzeige.'] },
  ar: { ntc: ['مهمة: الثرمستور NTC', 'الـ LED مضاءة باستمرار. سيحوّلها ثرمستور NTC من الكتالوج إلى مؤشر حرارة.'] },
  pt: { ntc: ['Missão: o termístor NTC', 'O LED está sempre aceso. Um termístor NTC do catálogo vai torná-lo um indicador de calor.'] },
  sw: { ntc: ['Misheni: thamista ya NTC', 'LED inawaka kila wakati. Thamista ya NTC kutoka katalogi itaifanya kiashiria cha joto.'] },
  es: { ntc: ['Misión: el termistor NTC', 'El LED está siempre encendido. Un termistor NTC del catálogo lo convertirá en un indicador de calor.'] },
};
