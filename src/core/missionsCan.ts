// Mission « Le CAN et le CNA » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsGat.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const CAN_L: Record<string, Record<string, MissionL>> = {
  en: { can: { goal: "Discover conversion: the board turns the voltage of a potentiometer into a number (ADC), then resistors turn that number back into a voltage (DAC).", steps: [
    ["Add a potentiometer: ends (1 and 3) to 5V and GND, wiper (2) to A0.", "The wiper gives a voltage that varies continuously from 0 to 5 V: this is the analog signal to convert."],
    ["Add 100 nF between A0 and GND.", "For EMC, this capacitor close to the input filters out noise before conversion. With a changing signal it acts as an anti-aliasing filter."],
    ["Program the ADC: cut the reading into 4 levels and write that number in binary on D9 (most significant bit) and D8.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); then int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["Start the DAC: 20 kΩ from D8 to a point A, and 20 kΩ from A to GND.", "Double-tap a resistor to type its value: 20k."],
    ["Finish it: 10 kΩ between A and a point S, and 20 kΩ from D9 to S. S is the analog output.", "This is an R-2R ladder: D9 weighs twice as much as D8. As you turn the potentiometer, S rises in 1.25 V steps (measure it with the multimeter)."],
    ],
    quiz: { q: "With a 10-bit ADC and a 5 V reference, the smallest measurable step is about…", options: ["5 mV", "0.5 V", "50 µV"], why: "10 bits give 1024 levels: 5 V / 1024 ≈ 4.9 mV (the quantum). A measurement is never more accurate than its reference, and the signal must be sampled at more than twice its highest frequency (Shannon)." } } },
  de: { can: { goal: "Lernen Sie die Wandlung kennen: Die Karte macht aus der Spannung eines Potentiometers eine Zahl (ADC), dann machen Widerstände aus dieser Zahl wieder eine Spannung (DAC).", steps: [
    ["Fügen Sie ein Potentiometer hinzu: Enden (1 und 3) an 5V und GND, Schleifer (2) an A0.", "Der Schleifer liefert eine Spannung, die sich stufenlos von 0 bis 5 V ändert: Das ist das analoge Signal, das gewandelt wird."],
    ["Fügen Sie 100 nF zwischen A0 und GND ein.", "Für die EMV filtert dieser Kondensator nahe am Eingang Störungen vor der Wandlung weg. Bei einem veränderlichen Signal wirkt er als Anti-Aliasing-Filter."],
    ["Programmieren Sie den ADC: Teilen Sie den Messwert in 4 Stufen und geben Sie diese Zahl binär auf D9 (höchstwertiges Bit) und D8 aus.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); dann int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["Beginnen Sie den DAC: 20 kΩ von D8 zu einem Punkt A und 20 kΩ von A nach GND.", "Doppeltippen Sie auf einen Widerstand, um seinen Wert einzugeben: 20k."],
    ["Vollenden Sie ihn: 10 kΩ zwischen A und einem Punkt S, und 20 kΩ von D9 nach S. S ist der analoge Ausgang.", "Das ist ein R-2R-Netzwerk: D9 zählt doppelt so viel wie D8. Beim Drehen des Potentiometers steigt S in Stufen von 1,25 V (mit dem Multimeter messen)."],
    ],
    quiz: { q: "Bei einem 10-Bit-ADC mit 5 V Referenz beträgt die kleinste messbare Stufe etwa…", options: ["5 mV", "0,5 V", "50 µV"], why: "10 Bit ergeben 1024 Stufen: 5 V / 1024 ≈ 4,9 mV (das Quantum). Eine Messung ist nie genauer als ihre Referenz, und das Signal muss mit mehr als der doppelten höchsten Frequenz abgetastet werden (Shannon)." } } },
  ar: { can: { goal: "اكتشف التحويل: تحوّل اللوحة جهد مقياس الجهد إلى عدد (ADC)، ثم تعيد المقاومات هذا العدد إلى جهد (DAC).", steps: [
    ["أضف مقياس جهد: الطرفان (1 و3) إلى 5V وGND، والمنزلق (2) إلى A0.", "يعطي المنزلق جهدًا يتغير باستمرار من 0 إلى 5 V: هذه هي الإشارة التناظرية المراد تحويلها."],
    ["أضف 100 nF بين A0 وGND.", "من أجل التوافق الكهرومغناطيسي، يرشّح هذا المكثف القريب من الدخل التشويش قبل التحويل. ومع إشارة متغيرة يعمل كمرشح مانع للتداخل الطيفي."],
    ["برمج ADC: قسّم القياس إلى 4 مستويات واكتب هذا العدد بالثنائي على D9 (البت الأعلى وزنًا) وD8.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); ثم int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["ابدأ DAC: 20 kΩ من D8 إلى نقطة A، و20 kΩ من A إلى GND.", "انقر مرتين على المقاومة لكتابة قيمتها: 20k."],
    ["أكمله: 10 kΩ بين A ونقطة S، و20 kΩ من D9 إلى S. النقطة S هي الخرج التناظري.", "هذه شبكة R-2R: وزن D9 ضعف وزن D8. عند تدوير مقياس الجهد ترتفع S بدرجات مقدارها 1.25 V (قسها بالمتعدد)."],
    ],
    quiz: { q: "مع ADC بدقة 10 بت وجهد مرجعي 5 V، أصغر فرق يمكن قياسه يساوي تقريبًا…", options: ["5 mV", "0.5 V", "50 µV"], why: "تعطي 10 بتات 1024 مستوى: 5 V / 1024 ≈ 4.9 mV (الكمّ). لا يكون القياس أدق من الجهد المرجعي، ويجب أخذ العينات بأكثر من ضعف أعلى تردد في الإشارة (شانون)." } } },
  pt: { can: { goal: "Descubra a conversão: a placa transforma a tensão de um potenciómetro num número (ADC) e depois as resistências transformam esse número novamente em tensão (DAC).", steps: [
    ["Adicione um potenciómetro: extremos (1 e 3) a 5V e GND, cursor (2) a A0.", "O cursor dá uma tensão que varia continuamente de 0 a 5 V: é o sinal analógico a converter."],
    ["Adicione 100 nF entre A0 e GND.", "Para a CEM, este condensador junto à entrada filtra o ruído antes da conversão. Com um sinal variável, serve de filtro anti-repliamento (anti-aliasing)."],
    ["Programe o ADC: divida a medida em 4 níveis e escreva esse número em binário em D9 (bit mais significativo) e D8.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); depois int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["Comece o DAC: 20 kΩ de D8 a um ponto A, e 20 kΩ de A a GND.", "Toque duas vezes numa resistência para escrever o valor: 20k."],
    ["Termine-o: 10 kΩ entre A e um ponto S, e 20 kΩ de D9 a S. S é a saída analógica.", "É uma rede R-2R: D9 pesa o dobro de D8. Ao rodar o potenciómetro, S sobe em degraus de 1,25 V (meça com o multímetro)."],
    ],
    quiz: { q: "Com um ADC de 10 bits e uma referência de 5 V, o menor desvio mensurável é de cerca de…", options: ["5 mV", "0,5 V", "50 µV"], why: "10 bits dão 1024 níveis: 5 V / 1024 ≈ 4,9 mV (o quantum). Uma medida nunca é mais exata do que a referência, e o sinal deve ser amostrado a mais do dobro da sua frequência mais alta (Shannon)." } } },
  sw: { can: { goal: "Gundua ubadilishaji: bodi inageuza volteji ya potentiomita kuwa namba (ADC), kisha vipingamizi vinaigeuza namba hiyo tena kuwa volteji (DAC).", steps: [
    ["Ongeza potentiomita: ncha (1 na 3) kwenye 5V na GND, kitelezi (2) kwenye A0.", "Kitelezi hutoa volteji inayobadilika mfululizo kutoka 0 hadi 5 V: hiyo ndiyo ishara ya analogi ya kubadilishwa."],
    ["Ongeza 100 nF kati ya A0 na GND.", "Kwa EMC, kapasita hii karibu na ingizo huchuja kelele kabla ya ubadilishaji. Kwa ishara inayobadilika, hufanya kazi kama kichujio dhidi ya aliasing."],
    ["Programu ADC: gawa kipimo katika viwango 4 na uandike namba hiyo kwa binary kwenye D9 (biti kubwa) na D8.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); kisha int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["Anza DAC: 20 kΩ kutoka D8 hadi nukta A, na 20 kΩ kutoka A hadi GND.", "Gusa kipingamizi mara mbili kuandika thamani yake: 20k."],
    ["Ikamilishe: 10 kΩ kati ya A na nukta S, na 20 kΩ kutoka D9 hadi S. S ni tokeo la analogi.", "Huu ni mtandao wa R-2R: D9 ina uzito mara mbili ya D8. Ukizungusha potentiomita, S hupanda kwa ngazi za 1.25 V (ipime kwa multimita)."],
    ],
    quiz: { q: "Kwa ADC ya biti 10 na rejea ya 5 V, tofauti ndogo zaidi inayoweza kupimwa ni takriban…", options: ["5 mV", "0.5 V", "50 µV"], why: "Biti 10 hutoa viwango 1024: 5 V / 1024 ≈ 4.9 mV (quantum). Kipimo hakiwezi kuwa sahihi kuliko rejea yake, na ishara lazima ichukuliwe sampuli zaidi ya mara mbili ya frikwensi yake ya juu kabisa (Shannon)." } } },
  es: { can: { goal: "Descubre la conversión: la placa convierte la tensión de un potenciómetro en un número (ADC) y luego unas resistencias convierten ese número de nuevo en tensión (DAC).", steps: [
    ["Añade un potenciómetro: extremos (1 y 3) a 5V y GND, cursor (2) a A0.", "El cursor da una tensión que varía de forma continua de 0 a 5 V: es la señal analógica que se va a convertir."],
    ["Añade 100 nF entre A0 y GND.", "Para la CEM, este condensador junto a la entrada filtra el ruido antes de la conversión. Con una señal variable actúa como filtro antisolapamiento."],
    ["Programa el ADC: divide la medida en 4 niveles y escribe ese número en binario en D9 (bit más significativo) y D8.", "pinMode(8, OUTPUT); pinMode(9, OUTPUT); luego int n = analogRead(A0) / 256; digitalWrite(8, n % 2); digitalWrite(9, n / 2);"],
    ["Empieza el DAC: 20 kΩ de D8 a un punto A, y 20 kΩ de A a GND.", "Toca dos veces una resistencia para escribir su valor: 20k."],
    ["Termínalo: 10 kΩ entre A y un punto S, y 20 kΩ de D9 a S. S es la salida analógica.", "Es una red R-2R: D9 pesa el doble que D8. Al girar el potenciómetro, S sube en escalones de 1,25 V (mídela con el multímetro)."],
    ],
    quiz: { q: "Con un ADC de 10 bits y una referencia de 5 V, el menor salto medible es de unos…", options: ["5 mV", "0,5 V", "50 µV"], why: "10 bits dan 1024 niveles: 5 V / 1024 ≈ 4,9 mV (el cuanto). Una medida nunca es más exacta que su referencia, y la señal debe muestrearse a más del doble de su frecuencia más alta (Shannon)." } } },
};
export const CAN_START: Record<string, Record<string, Start>> = {
  en: { can: ["Mission: ADC and DAC", "An Uno board alone. Its analog-to-digital converter (ADC) reads A0; with four resistors you will build a 2-bit digital-to-analog converter (DAC).", "D9 and D8 write in binary the number (0 to 3) read on A0."] },
  de: { can: ["Mission: ADC und DAC", "Eine Uno-Karte allein. Ihr Analog-Digital-Wandler (ADC) liest A0; mit vier Widerständen bauen Sie einen 2-Bit-Digital-Analog-Wandler (DAC).", "D9 und D8 geben die an A0 gelesene Zahl (0 bis 3) binär aus."] },
  ar: { can: ["مهمة: ADC وDAC", "لوحة Uno وحدها. محولها التناظري الرقمي (ADC) يقرأ A0؛ وبأربع مقاومات ستصنع محولًا رقميًا تناظريًا (DAC) من 2 بت.", "يكتب D9 وD8 بالثنائي العدد (من 0 إلى 3) المقروء على A0."] },
  pt: { can: ["Missão: o ADC e o DAC", "Uma placa Uno sozinha. O seu conversor analógico-digital (ADC) lê A0; com quatro resistências vai construir um conversor digital-analógico (DAC) de 2 bits.", "D9 e D8 escrevem em binário o número (0 a 3) lido em A0."] },
  sw: { can: ["Misheni: ADC na DAC", "Bodi ya Uno peke yake. Kigeuzi chake cha analogi kwenda dijitali (ADC) kinasoma A0; kwa vipingamizi vinne utajenga kigeuzi cha dijitali kwenda analogi (DAC) cha biti 2.", "D9 na D8 huandika kwa binary namba (0 hadi 3) iliyosomwa kwenye A0."] },
  es: { can: ["Misión: el ADC y el DAC", "Una placa Uno sola. Su convertidor analógico-digital (ADC) lee A0; con cuatro resistencias construirás un convertidor digital-analógico (DAC) de 2 bits.", "D9 y D8 escriben en binario el número (0 a 3) leído en A0."] },
};
