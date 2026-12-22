// Mission « Le potentiomètre » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const POT_L: Record<string, Record<string, MissionL>> = {
  en: { pot: { goal: 'Discover the potentiometer: a resistor you adjust by turning a knob. Here it sets the brightness of the LED.', steps: [
    ['Add a potentiometer.', 'The “＋ parts” button at the top opens the drawer. It has three pins: the two ends (1 and 3) and the wiper (2), which moves along the track.'],
    ['Place it in series between R1 and the LED, using pin 1 and the wiper (2): delete the wire between R1 and the LED anode (A).', 'Tap the wire, then “Delete”. To connect two pins, tap the first, then the second. Pin 3 stays free.'],
    ['Turn the knob down to 0 %: the LED shines at full strength.', 'Tap the potentiometer to show its slider (it also appears during simulation). At 0 %, there is almost no resistance between pin 1 and the wiper.'],
    ['Turn it up to 100 %: the LED is barely lit.', 'At 100 %, the whole 10 kΩ track is in the circuit: less than 1 mA gets through.']],
    quiz: { q: 'Why keep R1 in series with the potentiometer?', options: ['at 0 % the potentiometer is almost 0 Ω: R1 then protects the LED', 'to make the LED brighter', 'the potentiometer would not turn without it'], why: 'Wired with two pins (one end and the wiper), a potentiometer is a variable resistor, called a rheostat. Wired with all three, it is a voltage divider: that is how an Arduino reads its position.' } } },
  de: { pot: { goal: 'Lernen Sie das Potentiometer kennen: ein Widerstand, den man mit einem Drehknopf einstellt. Hier bestimmt er die Helligkeit der LED.', steps: [
    ['Fügen Sie ein Potentiometer hinzu.', 'Die Taste „＋ Bauteile“ oben öffnet die Schublade. Es hat drei Pins: die zwei Enden (1 und 3) und den Schleifer (2), der über die Bahn gleitet.'],
    ['Schalten Sie es mit Pin 1 und dem Schleifer (2) in Reihe zwischen R1 und die LED: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED.', 'Tippen Sie den Draht an, dann „Löschen“. Um zwei Pins zu verbinden, tippen Sie erst den einen, dann den anderen an. Pin 3 bleibt frei.'],
    ['Drehen Sie auf 0 %: Die LED leuchtet mit voller Stärke.', 'Tippen Sie das Potentiometer an, dann erscheint sein Schieberegler (auch während der Simulation). Bei 0 % gibt es zwischen Pin 1 und Schleifer fast keinen Widerstand.'],
    ['Drehen Sie auf 100 %: Die LED glimmt nur noch schwach.', 'Bei 100 % liegt die ganze 10-kΩ-Bahn im Stromkreis: Weniger als 1 mA fließt.']],
    quiz: { q: 'Warum bleibt R1 in Reihe mit dem Potentiometer?', options: ['bei 0 % hat das Potentiometer fast 0 Ω: dann schützt R1 die LED', 'damit die LED heller leuchtet', 'ohne R1 ließe sich das Potentiometer nicht drehen'], why: 'Mit zwei Pins angeschlossen (ein Ende und Schleifer) ist ein Potentiometer ein veränderbarer Widerstand, ein Rheostat. Mit allen drei ist es ein Spannungsteiler: So liest ein Arduino seine Stellung.' } } },
  ar: { pot: { goal: 'اكتشف مقياس الجهد (البوتنشيومتر): مقاومة تضبطها بتدوير مقبض. وهو هنا يحدد سطوع الـ LED.', steps: [
    ['أضف مقياس جهد.', 'يفتح زر «＋ قطع» في الأعلى الدرج. له ثلاثة أرجل: الطرفان (1 و3) والمنزلق (2) الذي يتحرك على المسار.'],
    ['ضعه على التوالي بين R1 والـ LED باستعمال الرجل 1 والمنزلق (2): احذف السلك بين R1 ومصعد الـ LED (A).', 'المس السلك ثم «حذف». لوصل رجلين المس الأولى ثم الثانية. تبقى الرجل 3 حرة.'],
    ['أدر إلى 0 %: تضيء الـ LED بكامل قوتها.', 'المس مقياس الجهد فيظهر شريط التمرير (ويظهر أيضًا أثناء المحاكاة). عند 0 % تكاد المقاومة بين الرجل 1 والمنزلق تنعدم.'],
    ['أدر إلى 100 %: تكاد الـ LED لا تضيء.', 'عند 100 % يدخل المسار كله (10 kΩ) في الدارة: يمرّ أقل من 1 mA.']],
    quiz: { q: 'لماذا نُبقي R1 على التوالي مع مقياس الجهد؟', options: ['عند 0 % تكاد مقاومة المقياس تكون 0 Ω: فتحمي R1 الـ LED', 'لكي تضيء الـ LED أكثر', 'لأن المقياس لا يدور من دونها'], why: 'إذا وُصل مقياس الجهد برجلين (طرف والمنزلق) فهو مقاومة متغيرة. وإذا وُصل بالثلاث فهو مقسّم جهد: هكذا يقرأ الأردوينو موضعه.' } } },
  pt: { pot: { goal: 'Descubra o potenciómetro: uma resistência que se regula rodando um botão. Aqui define o brilho do LED.', steps: [
    ['Adicione um potenciómetro.', 'O botão «＋ peças», no topo, abre a gaveta. Tem três pinos: as duas extremidades (1 e 3) e o cursor (2), que se desloca na pista.'],
    ['Coloque-o em série entre R1 e o LED, usando o pino 1 e o cursor (2): apague o fio entre R1 e o ânodo (A) do LED.', 'Toque no fio e depois em «Apagar». Para ligar dois pinos, toque no primeiro e depois no segundo. O pino 3 fica livre.'],
    ['Rode para 0 %: o LED brilha com toda a força.', 'Toque no potenciómetro para ver o controlo deslizante (também aparece durante a simulação). A 0 % quase não há resistência entre o pino 1 e o cursor.'],
    ['Rode para 100 %: o LED quase não se vê aceso.', 'A 100 %, a pista inteira de 10 kΩ está no circuito: passa menos de 1 mA.']],
    quiz: { q: 'Porquê manter R1 em série com o potenciómetro?', options: ['a 0 % o potenciómetro tem quase 0 Ω: é a R1 que protege o LED', 'para o LED brilhar mais', 'sem ela o potenciómetro não rodava'], why: 'Ligado com dois pinos (uma extremidade e o cursor), um potenciómetro é uma resistência variável, um reóstato. Ligado com os três, é um divisor de tensão: é assim que um Arduino lê a sua posição.' } } },
  sw: { pot: { goal: 'Gundua potentiometa: kipingamizi unachorekebisha kwa kuzungusha kifundo. Hapa inaamua mwangaza wa LED.', steps: [
    ['Ongeza potentiometa.', 'Kitufe cha «＋ vipuri» juu hufungua droo. Ina pini tatu: ncha mbili (1 na 3) na kiteleza (2), kinachosogea kwenye njia.'],
    ['Iweke mfululizo kati ya R1 na LED ukitumia pini 1 na kiteleza (2): futa waya kati ya R1 na anodi (A) ya LED.', 'Gusa waya, kisha «Futa». Kuunganisha pini mbili, gusa ya kwanza kisha ya pili. Pini 3 inabaki huru.'],
    ['Zungusha hadi 0 %: LED inawaka kwa nguvu zote.', 'Gusa potentiometa ili kitelezi chake kionekane (pia huonekana wakati wa uigaji). Kwa 0 % hakuna upinzani karibu kabisa kati ya pini 1 na kiteleza.'],
    ['Zungusha hadi 100 %: LED inawaka kwa shida.', 'Kwa 100 %, njia nzima ya 10 kΩ iko kwenye saketi: chini ya 1 mA inapita.']],
    quiz: { q: 'Kwa nini tuiache R1 mfululizo na potentiometa?', options: ['kwa 0 % potentiometa ina karibu 0 Ω: hapo R1 inalinda LED', 'ili LED iwake zaidi', 'bila hiyo potentiometa isingezunguka'], why: 'Ikiunganishwa kwa pini mbili (ncha moja na kiteleza), potentiometa ni kipingamizi kinachobadilika. Ikiunganishwa kwa zote tatu, ni kigawanya volti: hivyo ndivyo Arduino inavyosoma mahali ilipo.' } } },
  es: { pot: { goal: 'Descubre el potenciómetro: una resistencia que se ajusta girando un mando. Aquí fija el brillo del LED.', steps: [
    ['Añade un potenciómetro.', 'El botón «＋ piezas», arriba, abre el cajón. Tiene tres pines: los dos extremos (1 y 3) y el cursor (2), que se desplaza por la pista.'],
    ['Ponlo en serie entre R1 y el LED, usando el pin 1 y el cursor (2): borra el cable entre R1 y el ánodo (A) del LED.', 'Toca el cable y luego «Borrar». Para unir dos pines, toca el primero y después el segundo. El pin 3 queda libre.'],
    ['Gíralo hasta 0 %: el LED brilla con toda su fuerza.', 'Toca el potenciómetro para ver su control deslizante (también aparece durante la simulación). A 0 % casi no hay resistencia entre el pin 1 y el cursor.'],
    ['Gíralo hasta 100 %: el LED apenas se enciende.', 'A 100 %, toda la pista de 10 kΩ está en el circuito: pasa menos de 1 mA.']],
    quiz: { q: '¿Por qué dejar R1 en serie con el potenciómetro?', options: ['a 0 % el potenciómetro tiene casi 0 Ω: entonces R1 protege el LED', 'para que el LED brille más', 'sin ella el potenciómetro no giraría'], why: 'Conectado con dos pines (un extremo y el cursor), un potenciómetro es una resistencia variable, un reóstato. Conectado con los tres, es un divisor de tensión: así lee un Arduino su posición.' } } },
};

export const POT_START: Record<string, Record<string, Start>> = {
  en: { pot: ['Mission: the potentiometer', 'The LED is on with a fixed brightness. A potentiometer will let you adjust it by hand, with no program.'] },
  de: { pot: ['Mission: das Potentiometer', 'Die LED leuchtet mit fester Helligkeit. Mit einem Potentiometer stellen Sie sie von Hand ein, ohne Programm.'] },
  ar: { pot: ['مهمة: مقياس الجهد', 'الـ LED مضاءة بسطوع ثابت. سيتيح لك مقياس الجهد ضبطه باليد، من دون برنامج.'] },
  pt: { pot: ['Missão: o potenciómetro', 'O LED está aceso com um brilho fixo. Um potenciómetro vai permitir regulá-lo à mão, sem programa.'] },
  sw: { pot: ['Misheni: potentiometa', 'LED inawaka kwa mwangaza usiobadilika. Potentiometa itakuruhusu kuurekebisha kwa mkono, bila programu.'] },
  es: { pot: ['Misión: el potenciómetro', 'El LED está encendido con un brillo fijo. Un potenciómetro te permitirá ajustarlo a mano, sin programa.'] },
};
