// Mission « La diode Schottky » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const SCH_L: Record<string, Record<string, MissionL>> = {
  en: { schottky: { goal: 'Discover the Schottky diode: it only “eats” 0.2 to 0.4 V, against 0.7 V for an ordinary diode, which matters when the battery is weak.', steps: [
    ['Add a Schottky diode from the catalogue (search “1N5819”).', 'The “＋ parts” drawer opens the catalogue; its pins are A (anode) and K (cathode).'],
    ['Delete the wire between the battery (+) and R1, then connect battery + to the Schottky anode (A) and its cathode (K) to R1. The LED stays on.', 'Tap the wire, then “Delete”. The diode passes current from battery to LED and would block it if the battery were connected backwards.'],
    ['Set the battery to 3 V and R1 to 100 Ω: the LED must get at least 6 mA.', 'With an ordinary diode (0.7 V) instead, the LED would only get about 4 mA: the Schottky leaves 0.4 V more for the LED and R1.']],
    quiz: { q: 'Why choose a Schottky rather than an ordinary diode to protect a battery-powered circuit?', options: ['it drops less voltage (about 0.3 V instead of 0.7 V)', 'it passes current in both directions', 'it never gets warm'], why: 'A Schottky diode (metal-semiconductor junction) has a low threshold, about 0.2 to 0.4 V, and switches very fast. On a 3 V battery, losing 0.3 V rather than 0.7 V leaves clearly more voltage for the circuit. Its drawback: a higher reverse leakage current.' } } },
  de: { schottky: { goal: 'Lernen Sie die Schottky-Diode kennen: Sie „frisst“ nur 0,2 bis 0,4 V, gegenüber 0,7 V bei einer gewöhnlichen Diode, was bei schwacher Batterie zählt.', steps: [
    ['Fügen Sie eine Schottky-Diode aus dem Katalog hinzu (suchen Sie „1N5819“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; ihre Pins sind A (Anode) und K (Kathode).'],
    ['Löschen Sie den Draht zwischen Batterie (+) und R1, verbinden Sie dann Batterie + mit der Anode (A) der Schottky und deren Kathode (K) mit R1. Die LED bleibt an.', 'Tippen Sie den Draht an, dann „Löschen“. Die Diode lässt Strom von der Batterie zur LED durch und würde ihn bei verkehrt angeschlossener Batterie sperren.'],
    ['Stellen Sie die Batterie auf 3 V und R1 auf 100 Ω: Die LED muss mindestens 6 mA bekommen.', 'Mit einer gewöhnlichen Diode (0,7 V) bekäme die LED nur etwa 4 mA: Die Schottky lässt 0,4 V mehr für LED und R1.']],
    quiz: { q: 'Warum wählt man zum Schutz einer batteriebetriebenen Schaltung eine Schottky statt einer gewöhnlichen Diode?', options: ['sie verliert weniger Spannung (etwa 0,3 V statt 0,7 V)', 'sie lässt Strom in beide Richtungen durch', 'sie wird nie warm'], why: 'Eine Schottky-Diode (Metall-Halbleiter-Übergang) hat eine niedrige Schwelle, etwa 0,2 bis 0,4 V, und schaltet sehr schnell. An einer 3-V-Batterie bleibt bei 0,3 V Verlust statt 0,7 V deutlich mehr Spannung für die Schaltung. Ihr Nachteil: ein höherer Sperrstrom.' } } },
  ar: { schottky: { goal: 'اكتشف ثنائي شوتكي: لا «يأكل» إلا 0.2 إلى 0.4 فولت، مقابل 0.7 فولت للثنائي العادي، وهذا مهم حين تكون البطارية ضعيفة.', steps: [
    ['أضف ثنائي شوتكي من الكتالوج (ابحث عن «1N5819»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ رجلاه A (المصعد) وK (المهبط).'],
    ['احذف السلك بين البطارية (+) وR1، ثم صل البطارية + بمصعد شوتكي (A) ومهبطه (K) بـ R1. تبقى الـ LED مضاءة.', 'المس السلك ثم «حذف». يمرّر الثنائي التيار من البطارية إلى الـ LED ويحجبه لو وُصلت البطارية بالعكس.'],
    ['اضبط البطارية على 3 فولت وR1 على 100 Ω: يجب أن تتلقى الـ LED 6 mA على الأقل.', 'لو وُضع ثنائي عادي (0.7 فولت) مكانه لما نالت الـ LED إلا نحو 4 mA: يترك شوتكي 0.4 فولت إضافية للـ LED وR1.']],
    quiz: { q: 'لماذا نختار شوتكي لا ثنائيًا عاديًا لحماية دارة تعمل ببطارية؟', options: ['لأنه يُسقط جهدًا أقل (نحو 0.3 فولت بدل 0.7)', 'لأنه يمرّر التيار في الاتجاهين', 'لأنه لا يسخن أبدًا'], why: 'لثنائي شوتكي (وصلة معدن-نصف ناقل) عتبة منخفضة، نحو 0.2 إلى 0.4 فولت، ويبدّل بسرعة كبيرة. مع بطارية 3 فولت، فقدان 0.3 بدل 0.7 فولت يترك جهدًا أكبر بوضوح للدارة. عيبه: تيار تسرب عكسي أعلى.' } } },
  pt: { schottky: { goal: 'Descubra o díodo Schottky: só «come» 0,2 a 0,4 V, contra 0,7 V de um díodo normal, o que conta quando a pilha está fraca.', steps: [
    ['Adicione um díodo Schottky do catálogo (procure «1N5819»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são A (ânodo) e K (cátodo).'],
    ['Apague o fio entre a pilha (+) e R1, depois ligue pilha + ao ânodo (A) do Schottky e o seu cátodo (K) a R1. O LED continua aceso.', 'Toque no fio e depois em «Apagar». O díodo deixa passar a corrente da pilha para o LED e bloqueá-la-ia se a pilha fosse ligada ao contrário.'],
    ['Regule a pilha para 3 V e R1 para 100 Ω: o LED deve receber pelo menos 6 mA.', 'Com um díodo normal (0,7 V) no lugar, o LED só teria cerca de 4 mA: o Schottky deixa mais 0,4 V para o LED e R1.']],
    quiz: { q: 'Porque escolher um Schottky em vez de um díodo normal para proteger um circuito a pilhas?', options: ['perde menos tensão (cerca de 0,3 V em vez de 0,7 V)', 'deixa passar a corrente nos dois sentidos', 'nunca aquece'], why: 'Um díodo Schottky (junção metal-semicondutor) tem um limiar baixo, cerca de 0,2 a 0,4 V, e comuta muito depressa. Numa pilha de 3 V, perder 0,3 V em vez de 0,7 V deixa claramente mais tensão para o circuito. O seu defeito: uma corrente de fuga inversa mais alta.' } } },
  sw: { schottky: { goal: 'Gundua diodi ya Schottky: «hula» 0.2 hadi 0.4 V tu, dhidi ya 0.7 V ya diodi ya kawaida, jambo muhimu betri ikiwa dhaifu.', steps: [
    ['Ongeza diodi ya Schottky kutoka katalogi (tafuta «1N5819»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni A (anodi) na K (katodi).'],
    ['Futa waya kati ya betri (+) na R1, kisha unganisha betri + na anodi (A) ya Schottky na katodi (K) yake na R1. LED inabaki ikiwaka.', 'Gusa waya, kisha «Futa». Diodi hupitisha mkondo kutoka betri hadi LED na ingeuzuia betri ikiunganishwa kinyume.'],
    ['Weka betri kuwa 3 V na R1 kuwa 100 Ω: LED lazima ipate angalau 6 mA.', 'Kwa diodi ya kawaida (0.7 V) mahali pake, LED ingepata karibu 4 mA tu: Schottky huacha 0.4 V zaidi kwa LED na R1.']],
    quiz: { q: 'Kwa nini kuchagua Schottky badala ya diodi ya kawaida kulinda saketi ya betri?', options: ['hupoteza volteji kidogo (karibu 0.3 V badala ya 0.7 V)', 'hupitisha mkondo pande zote mbili', 'haipati joto kamwe'], why: 'Diodi ya Schottky (muungano wa chuma na nusu-kondakta) ina kizingiti cha chini, karibu 0.2 hadi 0.4 V, na hubadilisha kwa kasi sana. Kwenye betri ya 3 V, kupoteza 0.3 V badala ya 0.7 V huacha volteji nyingi zaidi kwa saketi. Kasoro yake: mkondo mkubwa zaidi wa kuvuja kinyume.' } } },
  es: { schottky: { goal: 'Descubre el diodo Schottky: solo «se come» 0,2 a 0,4 V, frente a 0,7 V de un diodo normal, algo que importa cuando la pila está floja.', steps: [
    ['Añade un diodo Schottky del catálogo (busca «1N5819»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son A (ánodo) y K (cátodo).'],
    ['Borra el cable entre la pila (+) y R1, luego conecta pila + al ánodo (A) del Schottky y su cátodo (K) a R1. El LED sigue encendido.', 'Toca el cable y luego «Borrar». El diodo deja pasar la corriente de la pila al LED y la bloquearía si la pila se conectara al revés.'],
    ['Ajusta la pila a 3 V y R1 a 100 Ω: el LED debe recibir al menos 6 mA.', 'Con un diodo normal (0,7 V) en su lugar, el LED solo tendría unos 4 mA: el Schottky deja 0,4 V más para el LED y R1.']],
    quiz: { q: '¿Por qué elegir un Schottky en vez de un diodo normal para proteger un montaje con pila?', options: ['pierde menos tensión (unos 0,3 V en vez de 0,7 V)', 'deja pasar la corriente en los dos sentidos', 'nunca se calienta'], why: 'Un diodo Schottky (unión metal-semiconductor) tiene un umbral bajo, de unos 0,2 a 0,4 V, y conmuta muy rápido. En una pila de 3 V, perder 0,3 V en vez de 0,7 V deja claramente más tensión al montaje. Su defecto: una corriente de fuga inversa mayor.' } } },
};

export const SCH_START: Record<string, Record<string, Start>> = {
  en: { schottky: ['Mission: the Schottky', 'The LED is on at 9 V. A Schottky diode from the catalogue will be placed on the positive wire, as protection against a reversed battery.'] },
  de: { schottky: ['Mission: die Schottky-Diode', 'Die LED leuchtet bei 9 V. Eine Schottky-Diode aus dem Katalog kommt in die Plusleitung, als Schutz gegen eine verpolte Batterie.'] },
  ar: { schottky: ['مهمة: ثنائي شوتكي', 'الـ LED مضاءة عند 9 فولت. سيوضع ثنائي شوتكي من الكتالوج على السلك الموجب، حماية من عكس البطارية.'] },
  pt: { schottky: ['Missão: o Schottky', 'O LED está aceso a 9 V. Um díodo Schottky do catálogo vai ser posto no fio positivo, como proteção contra a inversão da pilha.'] },
  sw: { schottky: ['Misheni: Schottky', 'LED inawaka kwa 9 V. Diodi ya Schottky kutoka katalogi itawekwa kwenye waya chanya, kulinda dhidi ya betri kugeuzwa.'] },
  es: { schottky: ['Misión: el Schottky', 'El LED está encendido a 9 V. Un diodo Schottky del catálogo se colocará en el cable positivo, como protección contra una pila invertida.'] },
};
