// Missions « AOP inverseur » et « AOP comparateur » : cartes traduites (en, de, ar, pt, sw, es) et circuits de départ.
// Même structure que missionsL*.ts : [texte, aide?] dans l'ordre des étapes de missions.ts ; fusionné dans MISSIONS_L et START par missionsL.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const AOP_L: Record<string, Record<string, MissionL>> = {
  en: {
    aopinv: { goal: 'Set the gain of an op-amp with two resistors, and get −4.7 V at the output.', steps: [
      ['Add a 10 kΩ resistor (value: 10k). This will be R1.', 'The “＋ parts” drawer holds the resistors; then tap it to set its value.'],
      ['Place it between the + of source V3 (1 V) and the − input of the op-amp (pin 2).', 'To connect two pins, tap the first one, then the second.'],
      ['Add a 47 kΩ resistor between the output (pin 3) and the − input (pin 2): this is the negative feedback.', 'It feeds part of the output back to the − input. Without it the gain would be huge and the output would saturate.'],
      ['Connect the + input (pin 1) to ground.', 'To connect two pins, tap the first one, then the second.'],
      ['Run the simulation: the output (pin 3) must be about −4.7 V.', 'Gain = −R2 / R1 = −47 k / 10 k. Read the voltage shown at pin 3 of the op-amp.']],
      quiz: { q: 'You replace R2 with 94 kΩ (R1 stays at 10 kΩ). The output is about…', options: ['−9.4 V', '−2.35 V', '−4.7 V'], why: 'Gain = −R2 / R1 = −94 k / 10 k = −9.4 V, as long as the output stays below the saturation limit (about −10.5 V here).' } },
    aopcmp: { goal: 'Use an op-amp without feedback to light an LED above a 6 V threshold.', steps: [
      ['Connect the + of the 6 V reference (V3) to the − input of the op-amp (pin 2).', 'To connect two pins, tap the first one, then the second.'],
      ['Connect the potentiometer wiper (pin 2 of P1) to the + input of the op-amp (pin 1).', 'To connect two pins, tap the first one, then the second.'],
      ['Connect the op-amp output (pin 3) to resistor R1, in front of the LED.', 'To connect two pins, tap the first one, then the second.'],
      ['The LED must be on with the wiper at 30 % and off at 70 %.', 'Tap the potentiometer to set its position. The threshold is the 6 V reference: at 30 % the wiper is at 8.4 V, at 70 % it is at 3.6 V.']],
      quiz: { q: 'The wiper is at 4 V while the reference is at 6 V. The op-amp output is…', options: ['low: the LED stays off', 'high: the LED lights', 'at 4 V'], why: 'Without feedback the output saturates: the + input (4 V) is below the − input (6 V), so it goes to the bottom of its range. It never takes an intermediate value.' } },
  },
  de: {
    aopinv: { goal: 'Stellen Sie die Verstärkung eines Operationsverstärkers mit zwei Widerständen ein und erhalten Sie −4,7 V am Ausgang.', steps: [
      ['Fügen Sie einen Widerstand von 10 kΩ hinzu (Wert: 10k). Das wird R1.', 'Die Schublade „＋ Bauteile“ enthält die Widerstände; tippen Sie ihn danach an, um den Wert einzustellen.'],
      ['Setzen Sie ihn zwischen den + der Quelle V3 (1 V) und den −Eingang des OPV (Pin 2).', 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.'],
      ['Fügen Sie einen Widerstand von 47 kΩ zwischen den Ausgang (Pin 3) und den −Eingang (Pin 2) ein: das ist die Gegenkopplung.', 'Sie führt einen Teil des Ausgangs auf den −Eingang zurück. Ohne sie wäre die Verstärkung riesig und der Ausgang würde sättigen.'],
      ['Verbinden Sie den +Eingang (Pin 1) mit Masse.', 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.'],
      ['Starten Sie die Simulation: Der Ausgang (Pin 3) muss etwa −4,7 V betragen.', 'Verstärkung = −R2 / R1 = −47 k / 10 k. Lesen Sie die an Pin 3 des OPV angezeigte Spannung ab.']],
      quiz: { q: 'Sie ersetzen R2 durch 94 kΩ (R1 bleibt 10 kΩ). Der Ausgang beträgt etwa…', options: ['−9,4 V', '−2,35 V', '−4,7 V'], why: 'Verstärkung = −R2 / R1 = −94 k / 10 k = −9,4 V, solange der Ausgang unter der Sättigungsgrenze bleibt (hier etwa −10,5 V).' } },
    aopcmp: { goal: 'Nutzen Sie einen Operationsverstärker ohne Gegenkopplung, um eine LED oberhalb einer Schwelle von 6 V einzuschalten.', steps: [
      ['Verbinden Sie den + der 6-V-Referenz (V3) mit dem −Eingang des OPV (Pin 2).', 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.'],
      ['Verbinden Sie den Schleifer des Potentiometers (Pin 2 von P1) mit dem +Eingang des OPV (Pin 1).', 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.'],
      ['Verbinden Sie den Ausgang des OPV (Pin 3) mit dem Widerstand R1 vor der LED.', 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.'],
      ['Die LED muss bei Schleifer 30 % leuchten und bei 70 % aus sein.', 'Tippen Sie das Potentiometer an, um seine Stellung einzustellen. Die Schwelle ist die 6-V-Referenz: Bei 30 % liegt der Schleifer bei 8,4 V, bei 70 % bei 3,6 V.']],
      quiz: { q: 'Der Schleifer liegt bei 4 V, die Referenz bei 6 V. Der Ausgang des OPV ist…', options: ['niedrig: die LED bleibt aus', 'hoch: die LED leuchtet', 'bei 4 V'], why: 'Ohne Gegenkopplung sättigt der Ausgang: Der +Eingang (4 V) liegt unter dem −Eingang (6 V), also geht er an das untere Ende seines Bereichs. Einen Zwischenwert nimmt er nie an.' } },
  },
  ar: {
    aopinv: { goal: 'اضبط كسب مضخم العمليات بمقاومتين واحصل على −4.7 فولت عند المخرج.', steps: [
      ['أضف مقاومة 10 kΩ (القيمة: 10k). ستكون R1.', 'يحتوي الدرج «＋ قطع» على المقاومات؛ ثم المسها لضبط قيمتها.'],
      ['ضعها بين الطرف + للمصدر V3 (1 فولت) والمدخل − للمضخم (الطرف 2).', 'لتوصيل طرفين، المس الأول ثم الثاني.'],
      ['أضف مقاومة 47 kΩ بين المخرج (الطرف 3) والمدخل − (الطرف 2): هذه هي التغذية العكسية.', 'تعيد جزءًا من المخرج إلى المدخل −. وبدونها يكون الكسب هائلًا ويتشبع المخرج.'],
      ['صِل المدخل + (الطرف 1) بالأرضي.', 'لتوصيل طرفين، المس الأول ثم الثاني.'],
      ['شغّل المحاكاة: يجب أن يساوي المخرج (الطرف 3) نحو −4.7 فولت.', 'الكسب = −R2 / R1 = −47 k / 10 k. اقرأ الجهد المعروض عند الطرف 3 من المضخم.']],
      quiz: { q: 'تستبدل R2 بمقاومة 94 kΩ (وتبقى R1 عند 10 kΩ). يساوي المخرج نحو…', options: ['−9.4 فولت', '−2.35 فولت', '−4.7 فولت'], why: 'الكسب = −R2 / R1 = −94 k / 10 k = −9.4 فولت، ما دام المخرج دون حد التشبع (نحو −10.5 فولت هنا).' } },
    aopcmp: { goal: 'استخدم مضخم عمليات دون تغذية عكسية لإضاءة LED فوق عتبة 6 فولت.', steps: [
      ['صِل الطرف + للمرجع 6 فولت (V3) بالمدخل − للمضخم (الطرف 2).', 'لتوصيل طرفين، المس الأول ثم الثاني.'],
      ['صِل منزلق مقياس الجهد (الطرف 2 من P1) بالمدخل + للمضخم (الطرف 1).', 'لتوصيل طرفين، المس الأول ثم الثاني.'],
      ['صِل مخرج المضخم (الطرف 3) بالمقاومة R1 قبل الـ LED.', 'لتوصيل طرفين، المس الأول ثم الثاني.'],
      ['يجب أن تكون الـ LED مضاءة عند 30 % ومطفأة عند 70 %.', 'المس مقياس الجهد لضبط وضعه. العتبة هي المرجع 6 فولت: عند 30 % يكون المنزلق عند 8.4 فولت وعند 70 % عند 3.6 فولت.']],
      quiz: { q: 'المنزلق عند 4 فولت والمرجع عند 6 فولت. يكون مخرج المضخم…', options: ['منخفضًا: تبقى الـ LED مطفأة', 'مرتفعًا: تضيء الـ LED', 'عند 4 فولت'], why: 'دون تغذية عكسية يتشبع المخرج: المدخل + (4 فولت) أدنى من المدخل − (6 فولت) فيذهب إلى أسفل مداه. ولا يأخذ قيمة وسطى أبدًا.' } },
  },
  pt: {
    aopinv: { goal: 'Defina o ganho de um amplificador operacional com duas resistências e obtenha −4,7 V na saída.', steps: [
      ['Adicione uma resistência de 10 kΩ (valor: 10k). Será a R1.', 'A gaveta “＋ peças” contém as resistências; toque depois nela para definir o valor.'],
      ['Coloque-a entre o + da fonte V3 (1 V) e a entrada − do AmpOp (pino 2).', 'Para ligar dois pinos, toque no primeiro e depois no segundo.'],
      ['Adicione uma resistência de 47 kΩ entre a saída (pino 3) e a entrada − (pino 2): é a realimentação negativa.', 'Ela devolve parte da saída à entrada −. Sem ela, o ganho seria enorme e a saída saturaria.'],
      ['Ligue a entrada + (pino 1) à massa.', 'Para ligar dois pinos, toque no primeiro e depois no segundo.'],
      ['Inicie a simulação: a saída (pino 3) deve valer cerca de −4,7 V.', 'Ganho = −R2 / R1 = −47 k / 10 k. Leia a tensão mostrada no pino 3 do AmpOp.']],
      quiz: { q: 'Substitui R2 por 94 kΩ (R1 continua 10 kΩ). A saída vale cerca de…', options: ['−9,4 V', '−2,35 V', '−4,7 V'], why: 'Ganho = −R2 / R1 = −94 k / 10 k = −9,4 V, enquanto a saída ficar abaixo do limite de saturação (cerca de −10,5 V aqui).' } },
    aopcmp: { goal: 'Use um amplificador operacional sem realimentação para acender um LED acima de um limiar de 6 V.', steps: [
      ['Ligue o + da referência de 6 V (V3) à entrada − do AmpOp (pino 2).', 'Para ligar dois pinos, toque no primeiro e depois no segundo.'],
      ['Ligue o cursor do potenciómetro (pino 2 de P1) à entrada + do AmpOp (pino 1).', 'Para ligar dois pinos, toque no primeiro e depois no segundo.'],
      ['Ligue a saída do AmpOp (pino 3) à resistência R1, antes do LED.', 'Para ligar dois pinos, toque no primeiro e depois no segundo.'],
      ['O LED deve estar aceso com o cursor a 30 % e apagado a 70 %.', 'Toque no potenciómetro para definir a posição. O limiar é a referência de 6 V: a 30 % o cursor está a 8,4 V, a 70 % está a 3,6 V.']],
      quiz: { q: 'O cursor está a 4 V e a referência a 6 V. A saída do AmpOp está…', options: ['baixa: o LED fica apagado', 'alta: o LED acende', 'a 4 V'], why: 'Sem realimentação, a saída satura: a entrada + (4 V) está abaixo da entrada − (6 V), por isso vai para o fundo da sua gama. Nunca assume um valor intermédio.' } },
  },
  sw: {
    aopinv: { goal: 'Weka faida ya kipaza-op kwa vipingamizi viwili, na upate −4.7 V kwenye pato.', steps: [
      ['Ongeza kipingamizi cha 10 kΩ (thamani: 10k). Kitakuwa R1.', 'Droo ya “＋ vipuri” ina vipingamizi; kisha kigusa ili kuweka thamani yake.'],
      ['Kiweke kati ya + ya chanzo V3 (1 V) na ingizo la − la kipaza-op (pini 2).', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.'],
      ['Ongeza kipingamizi cha 47 kΩ kati ya pato (pini 3) na ingizo la − (pini 2): huo ni mrejesho hasi.', 'Kinarudisha sehemu ya pato kwenye ingizo la −. Bila hicho faida ingekuwa kubwa mno na pato lingejaa.'],
      ['Unganisha ingizo la + (pini 1) na ardhi.', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.'],
      ['Anzisha uigaji: pato (pini 3) lazima liwe karibu −4.7 V.', 'Faida = −R2 / R1 = −47 k / 10 k. Soma volteji inayoonyeshwa kwenye pini 3 ya kipaza-op.']],
      quiz: { q: 'Unabadilisha R2 kuwa 94 kΩ (R1 inabaki 10 kΩ). Pato ni karibu…', options: ['−9.4 V', '−2.35 V', '−4.7 V'], why: 'Faida = −R2 / R1 = −94 k / 10 k = −9.4 V, mradi pato linabaki chini ya kikomo cha kujaa (karibu −10.5 V hapa).' } },
    aopcmp: { goal: 'Tumia kipaza-op bila mrejesho kuwasha LED juu ya kizingiti cha 6 V.', steps: [
      ['Unganisha + ya rejeo ya 6 V (V3) na ingizo la − la kipaza-op (pini 2).', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.'],
      ['Unganisha kitelezi cha potentiometer (pini 2 ya P1) na ingizo la + la kipaza-op (pini 1).', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.'],
      ['Unganisha pato la kipaza-op (pini 3) na kipingamizi R1, mbele ya LED.', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili.'],
      ['LED lazima iwake kitelezi kikiwa 30 % na izime kwa 70 %.', 'Gusa potentiometer ili kuweka nafasi yake. Kizingiti ni rejeo ya 6 V: kwa 30 % kitelezi kiko 8.4 V, kwa 70 % kiko 3.6 V.']],
      quiz: { q: 'Kitelezi kiko 4 V na rejeo iko 6 V. Pato la kipaza-op ni…', options: ['chini: LED inabaki imezimika', 'juu: LED inawaka', '4 V'], why: 'Bila mrejesho, pato hujaa: ingizo la + (4 V) liko chini ya ingizo la − (6 V), kwa hiyo linaenda chini ya masafa yake. Halichukui kamwe thamani ya kati.' } },
  },
  es: {
    aopinv: { goal: 'Fija la ganancia de un amplificador operacional con dos resistencias y obtén −4,7 V en la salida.', steps: [
      ['Añade una resistencia de 10 kΩ (valor: 10k). Será R1.', 'El cajón «＋ piezas» contiene las resistencias; luego tócala para fijar su valor.'],
      ['Colócala entre el + de la fuente V3 (1 V) y la entrada − del AO (pin 2).', 'Para conectar dos pines, toca el primero y luego el segundo.'],
      ['Añade una resistencia de 47 kΩ entre la salida (pin 3) y la entrada − (pin 2): es la realimentación negativa.', 'Devuelve una parte de la salida a la entrada −. Sin ella, la ganancia sería enorme y la salida saturaría.'],
      ['Conecta la entrada + (pin 1) a masa.', 'Para conectar dos pines, toca el primero y luego el segundo.'],
      ['Lanza la simulación: la salida (pin 3) debe valer unos −4,7 V.', 'Ganancia = −R2 / R1 = −47 k / 10 k. Lee la tensión que se muestra en el pin 3 del AO.']],
      quiz: { q: 'Cambias R2 por 94 kΩ (R1 sigue en 10 kΩ). La salida vale aproximadamente…', options: ['−9,4 V', '−2,35 V', '−4,7 V'], why: 'Ganancia = −R2 / R1 = −94 k / 10 k = −9,4 V, mientras la salida se mantenga por debajo del límite de saturación (unos −10,5 V aquí).' } },
    aopcmp: { goal: 'Usa un amplificador operacional sin realimentación para encender un LED por encima de un umbral de 6 V.', steps: [
      ['Conecta el + de la referencia de 6 V (V3) a la entrada − del AO (pin 2).', 'Para conectar dos pines, toca el primero y luego el segundo.'],
      ['Conecta el cursor del potenciómetro (pin 2 de P1) a la entrada + del AO (pin 1).', 'Para conectar dos pines, toca el primero y luego el segundo.'],
      ['Conecta la salida del AO (pin 3) a la resistencia R1, delante del LED.', 'Para conectar dos pines, toca el primero y luego el segundo.'],
      ['El LED debe estar encendido con el cursor al 30 % y apagado al 70 %.', 'Toca el potenciómetro para fijar su posición. El umbral es la referencia de 6 V: al 30 % el cursor está a 8,4 V, al 70 % está a 3,6 V.']],
      quiz: { q: 'El cursor está a 4 V y la referencia a 6 V. La salida del AO es…', options: ['baja: el LED sigue apagado', 'alta: el LED se enciende', 'de 4 V'], why: 'Sin realimentación, la salida satura: la entrada + (4 V) está por debajo de la entrada − (6 V), así que va al fondo de su rango. Nunca toma un valor intermedio.' } },
  },
};

export const AOP_START: Record<string, Record<string, Start>> = {
  en: { aopinv: ['Mission: the inverting op-amp', '±12 V supply (two batteries) and a 1 V source are already in place. The two gain resistors and the ground of the + input are missing.'], aopcmp: ['Mission: the op-amp comparator', '12 V supply, potentiometer, 6 V reference, resistor and LED are placed. The two inputs and the output still need wiring.'] },
  de: { aopinv: ['Mission: der invertierende OPV', '±12-V-Versorgung (zwei Batterien) und eine 1-V-Quelle sind schon da. Es fehlen die zwei Widerstände für die Verstärkung und die Masse des +Eingangs.'], aopcmp: ['Mission: der OPV als Komparator', '12-V-Versorgung, Potentiometer, 6-V-Referenz, Widerstand und LED sind platziert. Die beiden Eingänge und der Ausgang müssen noch verdrahtet werden.'] },
  ar: { aopinv: ['مهمة: مضخم العمليات العاكس', 'التغذية ±12 فولت (بطاريتان) ومصدر 1 فولت موجودان أصلًا. ينقص المقاومتان اللتان تحددان الكسب وأرضي المدخل +.'], aopcmp: ['مهمة: مضخم العمليات كمقارن', 'التغذية 12 فولت ومقياس الجهد والمرجع 6 فولت والمقاومة والـ LED موضوعة. يبقى توصيل المدخلين والمخرج.'] },
  pt: { aopinv: ['Missão: o AmpOp inversor', 'Alimentação de ±12 V (duas pilhas) e fonte de 1 V já no lugar. Faltam as duas resistências que fixam o ganho e a massa da entrada +.'], aopcmp: ['Missão: o AmpOp como comparador', 'Alimentação de 12 V, potenciómetro, referência de 6 V, resistência e LED já colocados. Falta ligar as duas entradas e a saída.'] },
  sw: { aopinv: ['Misheni: kipaza-op kigeuzi', 'Nishati ya ±12 V (betri mbili) na chanzo cha 1 V tayari vipo. Vinakosekana vipingamizi viwili vya faida na ardhi ya ingizo la +.'], aopcmp: ['Misheni: kipaza-op kilinganishi', 'Nishati ya 12 V, potentiometer, rejeo ya 6 V, kipingamizi na LED vimewekwa. Bado kuunganisha ingizo mbili na pato.'] },
  es: { aopinv: ['Misión: el AO inversor', 'Alimentación de ±12 V (dos pilas) y fuente de 1 V ya colocadas. Faltan las dos resistencias que fijan la ganancia y la masa de la entrada +.'], aopcmp: ['Misión: el AO como comparador', 'Alimentación de 12 V, potenciómetro, referencia de 6 V, resistencia y LED colocados. Falta cablear las dos entradas y la salida.'] },
};
