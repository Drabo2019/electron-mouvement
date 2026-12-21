// Mission « La diode Zener » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const ZEN_L: Record<string, Record<string, MissionL>> = {
  en: { zener: { goal: 'Make the Zener diode a threshold: connected in reverse, it only conducts above its voltage (5.1 V), and the LED lights only at that price.', steps: [
    ['Add a Zener diode from the catalogue (search “ZENER”).', 'The “＋ parts” drawer opens the catalogue; its pins are A (anode) and K (cathode), its value is 5V1: the voltage at which it conducts in reverse.'],
    ['Delete the wire between the LED cathode (K) and ground, then connect the LED K to the Zener cathode (K) and the Zener anode (A) to ground.', 'Tap the wire, then “Delete”. The Zener is fitted backwards: cathode on the LED side. At 9 V the LED stays on: 9 − 5.1 V is left for the LED and R1.'],
    ['Set the battery to 6 V: the LED goes off.', 'It takes 5.1 V for the Zener and about 2 V for the LED: at 6 V the Zener does not conduct and the current stops.']],
    quiz: { q: 'With this 5.1 V Zener in reverse in series with the LED, the LED can light from…', options: ['about 7 V (5.1 V for the Zener + about 2 V for the LED)', 'about 2 V, as without the Zener', 'exactly 5.1 V'], why: 'In reverse the Zener blocks up to its Zener voltage (5.1 V), then holds it roughly constant: it is a threshold, and the basis of a voltage reference. It adds to the LED threshold. Fitted the other way round it would behave like an ordinary diode (about 0.7 V).' } } },
  de: { zener: { goal: 'Machen Sie die Z-Diode zu einer Schwelle: In Sperrrichtung leitet sie erst oberhalb ihrer Spannung (5,1 V), und die LED leuchtet nur zu diesem Preis.', steps: [
    ['Fügen Sie eine Z-Diode aus dem Katalog hinzu (suchen Sie „ZENER“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; ihre Pins sind A (Anode) und K (Kathode), ihr Wert ist 5V1: die Spannung, bei der sie in Sperrrichtung leitet.'],
    ['Löschen Sie den Draht zwischen der Kathode (K) der LED und Masse, verbinden Sie dann K der LED mit der Kathode (K) der Z-Diode und die Anode (A) der Z-Diode mit Masse.', 'Tippen Sie den Draht an, dann „Löschen“. Die Z-Diode ist verkehrt herum eingebaut: Kathode auf der LED-Seite. Bei 9 V bleibt die LED an: Es bleiben 9 − 5,1 V für die LED und R1.'],
    ['Stellen Sie die Batterie auf 6 V: Die LED geht aus.', 'Es braucht 5,1 V für die Z-Diode und etwa 2 V für die LED: Bei 6 V leitet die Z-Diode nicht, und der Strom hört auf.']],
    quiz: { q: 'Mit dieser 5,1-V-Z-Diode in Sperrrichtung in Reihe mit der LED kann die LED leuchten ab…', options: ['etwa 7 V (5,1 V für die Z-Diode + etwa 2 V für die LED)', 'etwa 2 V, wie ohne Z-Diode', 'genau 5,1 V'], why: 'In Sperrrichtung sperrt die Z-Diode bis zu ihrer Z-Spannung (5,1 V) und hält sie dann ungefähr konstant: Das ist eine Schwelle und die Grundlage einer Spannungsreferenz. Sie addiert sich zur LED-Schwelle. Andersherum eingebaut verhielte sie sich wie eine gewöhnliche Diode (etwa 0,7 V).' } } },
  ar: { zener: { goal: 'اجعل ثنائي زينر عتبة: موصولًا بالعكس لا يوصل إلا فوق جهده (5.1 فولت)، ولا تضيء الـ LED إلا بهذا الثمن.', steps: [
    ['أضف ثنائي زينر من الكتالوج (ابحث عن «ZENER»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ رجلاه A (المصعد) وK (المهبط)، وقيمته 5V1: الجهد الذي يوصل عنده بالعكس.'],
    ['احذف السلك بين كاثود الـ LED (K) والأرضي، ثم صل K الخاص بالـ LED بمهبط زينر (K) ومصعد زينر (A) بالأرضي.', 'المس السلك ثم «حذف». زينر مركّب بالمقلوب: مهبطه جهة الـ LED. عند 9 فولت تبقى الـ LED مضاءة: يبقى 9 − 5.1 فولت للـ LED وR1.'],
    ['اضبط البطارية على 6 فولت: تنطفئ الـ LED.', 'يلزم 5.1 فولت لزينر ونحو 2 فولت للـ LED: عند 6 فولت لا يوصل زينر ويتوقف التيار.']],
    quiz: { q: 'مع ثنائي زينر 5.1 فولت هذا موصولًا بالعكس على التسلسل مع الـ LED، يمكن أن تضيء الـ LED ابتداءً من…', options: ['نحو 7 فولت (5.1 لزينر + نحو 2 للـ LED)', 'نحو 2 فولت، كما بدون زينر', 'بالضبط 5.1 فولت'], why: 'في الاتجاه العكسي يحجب زينر حتى جهد زينر (5.1 فولت) ثم يثبّته تقريبًا: إنه عتبة وأساس مرجع جهد. وتُضاف إلى عتبة الـ LED. ولو رُكّب في الاتجاه الآخر لتصرف كثنائي عادي (نحو 0.7 فولت).' } } },
  pt: { zener: { goal: 'Faça do díodo Zener um limiar: ligado ao contrário, só conduz acima da sua tensão (5,1 V), e o LED só acende a esse preço.', steps: [
    ['Adicione um díodo Zener do catálogo (procure «ZENER»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são A (ânodo) e K (cátodo), o seu valor é 5V1: a tensão a que conduz em inverso.'],
    ['Apague o fio entre o cátodo (K) do LED e a massa, depois ligue o K do LED ao cátodo (K) do Zener e o ânodo (A) do Zener à massa.', 'Toque no fio e depois em «Apagar». O Zener fica montado ao contrário: cátodo do lado do LED. Com 9 V o LED continua aceso: sobram 9 − 5,1 V para o LED e R1.'],
    ['Regule a pilha para 6 V: o LED apaga-se.', 'São precisos 5,1 V para o Zener e cerca de 2 V para o LED: a 6 V o Zener não conduz e a corrente pára.']],
    quiz: { q: 'Com este Zener de 5,1 V em inverso em série com o LED, o LED pode acender a partir de…', options: ['cerca de 7 V (5,1 V do Zener + cerca de 2 V do LED)', 'cerca de 2 V, como sem o Zener', 'exatamente 5,1 V'], why: 'Em inverso o Zener bloqueia até à sua tensão Zener (5,1 V) e depois mantém-na aproximadamente constante: é um limiar e a base de uma referência de tensão. Soma-se ao limiar do LED. Montado ao contrário, comportar-se-ia como um díodo normal (cerca de 0,7 V).' } } },
  sw: { zener: { goal: 'Fanya diodi ya Zener kuwa kizingiti: ikiunganishwa kinyume, huongoza tu juu ya volteji yake (5.1 V), na LED huwaka kwa bei hiyo tu.', steps: [
    ['Ongeza diodi ya Zener kutoka katalogi (tafuta «ZENER»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni A (anodi) na K (katodi), thamani yake ni 5V1: volteji inayoongoza kinyume.'],
    ['Futa waya kati ya katodi (K) ya LED na ardhi, kisha unganisha K ya LED na katodi (K) ya Zener na anodi (A) ya Zener na ardhi.', 'Gusa waya, kisha «Futa». Zener imewekwa kinyume: katodi upande wa LED. Kwa 9 V LED inabaki ikiwaka: kunabaki 9 − 5.1 V kwa LED na R1.'],
    ['Weka betri kuwa 6 V: LED inazima.', 'Inahitaji 5.1 V kwa Zener na karibu 2 V kwa LED: kwa 6 V Zener haiongozi na mkondo unakoma.']],
    quiz: { q: 'Zener hii ya 5.1 V ikiwa kinyume mfululizo na LED, LED inaweza kuwaka kuanzia…', options: ['karibu 7 V (5.1 V za Zener + karibu 2 V za LED)', 'karibu 2 V, kama bila Zener', 'hasa 5.1 V'], why: 'Kinyume, Zener huzuia hadi volteji yake ya Zener (5.1 V), kisha huishikilia karibu thabiti: ni kizingiti na msingi wa rejea ya volteji. Huongezeka kwenye kizingiti cha LED. Ikiwekwa upande mwingine ingefanya kama diodi ya kawaida (karibu 0.7 V).' } } },
  es: { zener: { goal: 'Haz del diodo Zener un umbral: montado en inverso, solo conduce por encima de su tensión (5,1 V), y el LED solo se enciende a ese precio.', steps: [
    ['Añade un diodo Zener del catálogo (busca «ZENER»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son A (ánodo) y K (cátodo), su valor es 5V1: la tensión a la que conduce en inverso.'],
    ['Borra el cable entre el cátodo (K) del LED y masa, luego conecta la K del LED al cátodo (K) del Zener y el ánodo (A) del Zener a masa.', 'Toca el cable y luego «Borrar». El Zener va montado al revés: cátodo del lado del LED. Con 9 V el LED sigue encendido: quedan 9 − 5,1 V para el LED y R1.'],
    ['Ajusta la pila a 6 V: el LED se apaga.', 'Hacen falta 5,1 V para el Zener y unos 2 V para el LED: a 6 V el Zener no conduce y la corriente se detiene.']],
    quiz: { q: 'Con este Zener de 5,1 V en inverso en serie con el LED, el LED puede encenderse a partir de…', options: ['unos 7 V (5,1 V del Zener + unos 2 V del LED)', 'unos 2 V, como sin el Zener', 'exactamente 5,1 V'], why: 'En inverso el Zener bloquea hasta su tensión Zener (5,1 V) y luego la mantiene casi constante: es un umbral y la base de una referencia de tensión. Se suma al umbral del LED. Montado al otro lado se comportaría como un diodo normal (unos 0,7 V).' } } },
};

export const ZEN_START: Record<string, Record<string, Start>> = {
  en: { zener: ['Mission: the Zener', 'The LED is on at 9 V. A 5.1 V Zener diode from the catalogue will give it a threshold.'] },
  de: { zener: ['Mission: die Z-Diode', 'Die LED leuchtet bei 9 V. Eine 5,1-V-Z-Diode aus dem Katalog soll ihr eine Schwelle geben.'] },
  ar: { zener: ['مهمة: ثنائي زينر', 'الـ LED مضاءة عند 9 فولت. سيمنحها ثنائي زينر 5.1 فولت من الكتالوج عتبة.'] },
  pt: { zener: ['Missão: o Zener', 'O LED está aceso a 9 V. Um díodo Zener de 5,1 V do catálogo vai impor-lhe um limiar.'] },
  sw: { zener: ['Misheni: Zener', 'LED inawaka kwa 9 V. Diodi ya Zener ya 5.1 V kutoka katalogi itaipa kizingiti.'] },
  es: { zener: ['Misión: el Zener', 'El LED está encendido a 9 V. Un diodo Zener de 5,1 V del catálogo le impondrá un umbral.'] },
};
