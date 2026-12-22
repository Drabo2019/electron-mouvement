// Mission « La thermistance CTP » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const PTC_L: Record<string, Record<string, MissionL>> = {
  en: { ptc: { goal: 'Discover the PTC thermistor: its resistance rises as temperature rises. Here it protects the LED, which goes off when things overheat.', steps: [
    ['Add a PTC thermistor from the catalogue (search “PTC”).', 'The “＋ parts” drawer opens the catalogue; take “Thermistor PTC” (two pins, no polarity). Its value (100 Ω by default) is its resistance at room temperature. “PTC-RESETTABLE” is a resettable fuse, not this part.'],
    ['Place it in series between R1 and the LED: delete the wire between R1 and the LED anode (A), then go through the thermistor. At 100 Ω (room temperature) the LED stays on.', 'Tap the wire, then “Delete”. 100 Ω barely changes the current: about 12 mA instead of 15 mA.'],
    ['Simulate overheating: set the PTC to 10 kΩ. The LED goes off.', 'Double-tap the thermistor to change its value. Above its switching temperature (often around 100 °C), the resistance of a PTC shoots up.']],
    quiz: { q: 'When a PTC thermistor heats up, its resistance…', options: ['increases', 'decreases', 'does not change'], why: 'PTC means Positive Temperature Coefficient: resistance rises with heat, sharply above a given temperature. That makes it a self-regulating protection (motors, batteries, chargers) or a heating element that limits itself. An NTC does the opposite.' } } },
  de: { ptc: { goal: 'Lernen Sie den Kaltleiter (PTC) kennen: Sein Widerstand steigt, wenn die Temperatur steigt. Hier schützt er die LED, die bei Überhitzung ausgeht.', steps: [
    ['Fügen Sie einen PTC-Kaltleiter aus dem Katalog hinzu (suchen Sie „PTC“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; nehmen Sie „Thermistor PTC“ (zwei Pins, ohne Polarität). Sein Wert (standardmäßig 100 Ω) ist sein Widerstand bei Raumtemperatur. „PTC-RESETTABLE“ ist eine rückstellbare Sicherung, nicht dieses Bauteil.'],
    ['Schalten Sie ihn in Reihe zwischen R1 und die LED: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED und führen Sie den Strom über den Kaltleiter. Mit 100 Ω (Raumtemperatur) bleibt die LED an.', 'Tippen Sie den Draht an, dann „Löschen“. 100 Ω ändern den Strom kaum: etwa 12 mA statt 15 mA.'],
    ['Simulieren Sie Überhitzung: Stellen Sie den PTC auf 10 kΩ. Die LED geht aus.', 'Tippen Sie den Kaltleiter doppelt an, um seinen Wert zu ändern. Oberhalb seiner Schalttemperatur (oft um 100 °C) schnellt der Widerstand eines PTC hoch.']],
    quiz: { q: 'Wenn sich ein PTC-Kaltleiter erwärmt, sein Widerstand…', options: ['steigt', 'sinkt', 'ändert sich nicht'], why: 'PTC bedeutet positiver Temperaturkoeffizient: Der Widerstand steigt mit der Wärme, ab einer bestimmten Temperatur sehr steil. So wird er zum selbstregelnden Schutz (Motoren, Akkus, Ladegeräte) oder zu einem Heizelement, das sich selbst begrenzt. Ein NTC verhält sich umgekehrt.' } } },
  ar: { ptc: { goal: 'اكتشف الثرمستور PTC: ترتفع مقاومته كلما ارتفعت الحرارة. وهو هنا يحمي الـ LED التي تنطفئ عند السخونة المفرطة.', steps: [
    ['أضف ثرمستور PTC من الكتالوج (ابحث عن «PTC»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ خذ «Thermistor PTC» (رجلان بلا قطبية). وقيمته (100 Ω افتراضيًا) هي مقاومته في حرارة الغرفة. أما «PTC-RESETTABLE» فهو فيوز قابل لإعادة الضبط وليس هذه القطعة.'],
    ['ضعه على التوالي بين R1 والـ LED: احذف السلك بين R1 ومصعد الـ LED (A)، ثم مرّ عبر الثرمستور. مع 100 Ω (حرارة الغرفة) تبقى الـ LED مضاءة.', 'المس السلك ثم «حذف». المقاومة 100 Ω لا تغيّر التيار تقريبًا: نحو 12 mA بدل 15 mA.'],
    ['حاكِ السخونة المفرطة: اضبط الـ PTC على 10 kΩ. تنطفئ الـ LED.', 'المس الثرمستور مرتين لتغيير قيمته. فوق حرارة التحوّل (غالبًا نحو 100 °C) تقفز مقاومة الـ PTC.']],
    quiz: { q: 'حين يسخن ثرمستور PTC، فإن مقاومته…', options: ['ترتفع', 'تنخفض', 'لا تتغير'], why: 'PTC تعني معامل حرارة موجبًا: ترتفع المقاومة مع الحرارة، وبحدة فوق حرارة معينة. لذلك يصلح حماية ذاتية التنظيم (المحركات، البطاريات، الشواحن) أو عنصر تسخين يحدّ نفسه بنفسه. أما NTC فيفعل العكس.' } } },
  pt: { ptc: { goal: 'Descubra o termístor PTC: a sua resistência sobe quando a temperatura sobe. Aqui protege o LED, que se apaga em caso de sobreaquecimento.', steps: [
    ['Adicione um termístor PTC do catálogo (procure «PTC»).', 'A gaveta «＋ peças» abre o catálogo; escolha «Thermistor PTC» (dois pinos, sem polaridade). O seu valor (100 Ω por defeito) é a resistência à temperatura ambiente. «PTC-RESETTABLE» é um fusível rearmável, não é esta peça.'],
    ['Coloque-o em série entre R1 e o LED: apague o fio entre R1 e o ânodo (A) do LED e passe pelo termístor. Com 100 Ω (temperatura ambiente) o LED fica aceso.', 'Toque no fio e depois em «Apagar». 100 Ω quase não muda a corrente: cerca de 12 mA em vez de 15 mA.'],
    ['Simule um sobreaquecimento: regule o PTC para 10 kΩ. O LED apaga-se.', 'Toque duas vezes no termístor para mudar o valor. Acima da temperatura de comutação (muitas vezes perto de 100 °C), a resistência de um PTC dispara.']],
    quiz: { q: 'Quando um termístor PTC aquece, a sua resistência…', options: ['aumenta', 'diminui', 'não muda'], why: 'PTC significa coeficiente de temperatura positivo: a resistência sobe com o calor, bruscamente acima de certa temperatura. Serve de proteção autorregulada (motores, baterias, carregadores) ou de elemento de aquecimento que se limita sozinho. Um NTC faz o contrário.' } } },
  sw: { ptc: { goal: 'Gundua thamista ya PTC: upinzani wake huongezeka joto likiongezeka. Hapa inalinda LED, inayozimika joto likizidi.', steps: [
    ['Ongeza thamista ya PTC kutoka katalogi (tafuta «PTC»).', 'Droo ya «＋ vipuri» hufungua katalogi; chukua «Thermistor PTC» (pini mbili, bila ncha). Thamani yake (100 Ω kwa chaguo-msingi) ni upinzani wake kwenye joto la chumba. «PTC-RESETTABLE» ni fyuzi inayojirudisha, si kipuri hiki.'],
    ['Iweke mfululizo kati ya R1 na LED: futa waya kati ya R1 na anodi (A) ya LED, kisha pitia kwenye thamista. Kwa 100 Ω (joto la chumba) LED inabaki inawaka.', 'Gusa waya, kisha «Futa». 100 Ω haibadilishi mkondo sana: takriban 12 mA badala ya 15 mA.'],
    ['Igiza joto kupita kiasi: weka PTC kuwa 10 kΩ. LED inazima.', 'Gusa mara mbili thamista kubadilisha thamani yake. Juu ya joto lake la kubadilika (mara nyingi karibu 100 °C), upinzani wa PTC hupanda ghafla.']],
    quiz: { q: 'Thamista ya PTC ikipata joto, upinzani wake…', options: ['huongezeka', 'hupungua', 'haubadiliki'], why: 'PTC maana yake ni mgawo chanya wa joto: upinzani huongezeka na joto, kwa kasi juu ya joto fulani. Kwa hiyo ni kinga inayojidhibiti (mota, betri, chaja) au kipashio kinachojiwekea kikomo. NTC hufanya kinyume.' } } },
  es: { ptc: { goal: 'Descubre el termistor PTC: su resistencia sube cuando sube la temperatura. Aquí protege el LED, que se apaga si hay sobrecalentamiento.', steps: [
    ['Añade un termistor PTC del catálogo (busca «PTC»).', 'El cajón «＋ piezas» abre el catálogo; elige «Thermistor PTC» (dos pines, sin polaridad). Su valor (100 Ω por defecto) es su resistencia a temperatura ambiente. «PTC-RESETTABLE» es un fusible rearmable, no esta pieza.'],
    ['Ponlo en serie entre R1 y el LED: borra el cable entre R1 y el ánodo (A) del LED y pasa por el termistor. Con 100 Ω (temperatura ambiente) el LED sigue encendido.', 'Toca el cable y luego «Borrar». 100 Ω casi no cambian la corriente: unos 12 mA en vez de 15 mA.'],
    ['Simula un sobrecalentamiento: ajusta la PTC a 10 kΩ. El LED se apaga.', 'Toca dos veces el termistor para cambiar su valor. Por encima de su temperatura de conmutación (a menudo cerca de 100 °C), la resistencia de una PTC se dispara.']],
    quiz: { q: 'Cuando un termistor PTC se calienta, su resistencia…', options: ['aumenta', 'disminuye', 'no cambia'], why: 'PTC significa coeficiente de temperatura positivo: la resistencia sube con el calor, bruscamente a partir de cierta temperatura. Sirve de protección autorregulada (motores, baterías, cargadores) o de elemento calefactor que se limita solo. Una NTC hace lo contrario.' } } },
};

export const PTC_START: Record<string, Record<string, Start>> = {
  en: { ptc: ['Mission: the PTC thermistor', 'The LED is always on. A PTC thermistor from the catalogue will switch it off in case of overheating.'] },
  de: { ptc: ['Mission: der PTC-Kaltleiter', 'Die LED leuchtet dauernd. Ein PTC-Kaltleiter aus dem Katalog schaltet sie bei Überhitzung ab.'] },
  ar: { ptc: ['مهمة: الثرمستور PTC', 'الـ LED مضاءة باستمرار. سيطفئها ثرمستور PTC من الكتالوج عند السخونة المفرطة.'] },
  pt: { ptc: ['Missão: o termístor PTC', 'O LED está sempre aceso. Um termístor PTC do catálogo vai apagá-lo em caso de sobreaquecimento.'] },
  sw: { ptc: ['Misheni: thamista ya PTC', 'LED inawaka kila wakati. Thamista ya PTC kutoka katalogi itaizima joto likizidi.'] },
  es: { ptc: ['Misión: el termistor PTC', 'El LED está siempre encendido. Un termistor PTC del catálogo lo apagará en caso de sobrecalentamiento.'] },
};
