// Mission « Le microcontrôleur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsCan.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const MCU_L: Record<string, Record<string, MissionL>> = {
  en: { mcu: { goal: "A microcontroller reads a sensor, decides, and acts: build an automatic watering system.", steps: [
    ["Add the sensor (a potentiometer): ends (1 and 3) to 5V and GND, wiper (2) to A0.", "The wiper gives a voltage that stands for moisture: near 0 V, the soil is dry."],
    ["Add an NPN transistor: D8 → 1 kΩ resistor → base (B), emitter (E) to GND.", "A pin only supplies about 20 mA: enough for an LED, never for a motor. The transistor does the work."],
    ["Add the pump (a motor) between 5V and the collector (C), with a diode across it: cathode (K) to 5V, anode (A) to C.", "The flyback diode absorbs the voltage spike when the motor is switched off (EMC). A real pump would have its own supply, with grounds joined."],
    ["Add 100 nF between 5V and GND.", "Decoupling, close to the microcontroller, stops the motor noise from resetting it."],
    ["Program the decision: the pump runs when the soil is dry, and stops otherwise.", "pinMode(8, OUTPUT); then if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Start the simulation and turn the potentiometer."],
    ],
    quiz: { q: "What can a microcontroller pin power directly?", options: ["an LED with its resistor", "a motor", "the coil of a large relay"], why: "A pin supplies some twenty milliamps at most. A motor or a relay goes through a transistor or a MOSFET, with a flyback diode." } } },
  de: { mcu: { goal: "Ein Mikrocontroller liest einen Sensor, entscheidet und steuert: Bauen Sie eine automatische Bewässerung.", steps: [
    ["Fügen Sie den Sensor (ein Potentiometer) hinzu: Enden (1 und 3) an 5V und GND, Schleifer (2) an A0.", "Der Schleifer liefert eine Spannung, die für die Feuchtigkeit steht: nahe 0 V ist die Erde trocken."],
    ["Fügen Sie einen NPN-Transistor hinzu: D8 → 1-kΩ-Widerstand → Basis (B), Emitter (E) an GND.", "Ein Pin liefert nur etwa 20 mA: genug für eine LED, nie für einen Motor. Der Transistor übernimmt die Arbeit."],
    ["Fügen Sie die Pumpe (einen Motor) zwischen 5V und dem Kollektor (C) ein, mit einer Diode parallel: Kathode (K) an 5V, Anode (A) an C.", "Die Freilaufdiode schluckt die Spannungsspitze beim Abschalten des Motors (EMV). Eine echte Pumpe hätte ihre eigene Versorgung, mit verbundenen Massen."],
    ["Fügen Sie 100 nF zwischen 5V und GND ein.", "Die Entkopplung nahe am Mikrocontroller verhindert, dass Motorstörungen ihn neu starten."],
    ["Programmieren Sie die Entscheidung: Die Pumpe läuft, wenn die Erde trocken ist, sonst steht sie.", "pinMode(8, OUTPUT); dann if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Starten Sie die Simulation und drehen Sie das Potentiometer."],
    ],
    quiz: { q: "Was darf ein Mikrocontroller-Pin direkt versorgen?", options: ["eine LED mit Vorwiderstand", "einen Motor", "die Spule eines großen Relais"], why: "Ein Pin liefert höchstens rund zwanzig Milliampere. Motor oder Relais steuert man über einen Transistor oder MOSFET, mit Freilaufdiode." } } },
  ar: { mcu: { goal: "يقرأ المتحكم الدقيق حساسًا، ثم يقرر وينفذ: اصنع نظام ريّ آليًا.", steps: [
    ["أضف الحساس (مقياس جهد): الطرفان (1 و3) إلى 5V وGND، والمنزلق (2) إلى A0.", "يعطي المنزلق جهدًا يمثل الرطوبة: قرب 0 V تكون التربة جافة."],
    ["أضف ترانزستور NPN: من D8 عبر مقاومة 1 kΩ إلى القاعدة (B)، والباعث (E) إلى GND.", "لا يعطي الطرف سوى نحو 20 mA: تكفي لـ LED، ولا تكفي أبدًا لمحرك. الترانزستور يقوم بالعمل."],
    ["أضف المضخة (محركًا) بين 5V والمجمّع (C)، مع دايود على التوازي: المهبط (K) إلى 5V والمصعد (A) إلى C.", "يمتص دايود العجلة الحرة نبضة الجهد عند إيقاف المحرك (التوافق الكهرومغناطيسي). للمضخة الحقيقية مصدر تغذيتها الخاص، مع توصيل الأرضيين."],
    ["أضف 100 nF بين 5V وGND.", "مكثف فك الاقتران القريب من المتحكم يمنع تشويش المحرك من إعادة تشغيله."],
    ["برمج القرار: تعمل المضخة عندما تكون التربة جافة، وتتوقف في غير ذلك.", "pinMode(8, OUTPUT); ثم if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); شغّل المحاكاة وأدر مقياس الجهد."],
    ],
    quiz: { q: "ماذا يمكن لطرف المتحكم الدقيق أن يغذيه مباشرة؟", options: ["LED مع مقاومتها", "محرك", "ملف مرحّل كبير"], why: "يعطي الطرف نحو عشرين ملي أمبير على الأكثر. يُشغَّل المحرك أو المرحّل عبر ترانزستور أو MOSFET مع دايود العجلة الحرة." } } },
  pt: { mcu: { goal: "Um microcontrolador lê um sensor, decide e comanda: construa uma rega automática.", steps: [
    ["Adicione o sensor (um potenciómetro): extremos (1 e 3) a 5V e GND, cursor (2) a A0.", "O cursor dá uma tensão que representa a humidade: perto de 0 V, a terra está seca."],
    ["Adicione um transístor NPN: D8 → resistência de 1 kΩ → base (B), emissor (E) a GND.", "Um pino só fornece cerca de 20 mA: chega para um LED, nunca para um motor. O transístor faz o trabalho."],
    ["Adicione a bomba (um motor) entre 5V e o coletor (C), com um díodo em paralelo: cátodo (K) a 5V, ânodo (A) a C.", "O díodo de roda livre absorve o pico de tensão quando o motor desliga (CEM). Uma bomba real teria a sua própria alimentação, com as massas ligadas."],
    ["Adicione 100 nF entre 5V e GND.", "O desacoplamento, junto ao microcontrolador, impede que o ruído do motor o reinicie."],
    ["Programe a decisão: a bomba trabalha quando a terra está seca e para caso contrário.", "pinMode(8, OUTPUT); depois if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Inicie a simulação e rode o potenciómetro."],
    ],
    quiz: { q: "O que pode um pino de microcontrolador alimentar diretamente?", options: ["um LED com a sua resistência", "um motor", "a bobina de um relé grande"], why: "Um pino fornece no máximo uns vinte miliamperes. Um motor ou um relé passa por um transístor ou MOSFET, com díodo de roda livre." } } },
  sw: { mcu: { goal: "Kidhibiti kidogo husoma kitambuzi, huamua, kisha hutenda: tengeneza umwagiliaji wa kiotomatiki.", steps: [
    ["Ongeza kitambuzi (potentiomita): ncha (1 na 3) kwenye 5V na GND, kitelezi (2) kwenye A0.", "Kitelezi hutoa volteji inayowakilisha unyevu: karibu na 0 V, udongo ni mkavu."],
    ["Ongeza transistori ya NPN: D8 → kipingamizi cha 1 kΩ → base (B), emitter (E) kwenye GND.", "Pini hutoa takriban 20 mA tu: inatosha kwa LED, kamwe si kwa mota. Transistori ndiyo inayofanya kazi."],
    ["Ongeza pampu (mota) kati ya 5V na collector (C), na diodi sambamba nayo: cathode (K) kwenye 5V, anode (A) kwenye C.", "Diodi ya flyback hufyonza mshtuko wa volteji mota inapozimwa (EMC). Pampu halisi ingekuwa na chanzo chake cha umeme, na ardhi zikiunganishwa."],
    ["Ongeza 100 nF kati ya 5V na GND.", "Kapasita ya kutenganisha, karibu na kidhibiti, huzuia kelele za mota kukiwasha upya."],
    ["Programu uamuzi: pampu ifanye kazi udongo ukiwa mkavu, na isimame vinginevyo.", "pinMode(8, OUTPUT); kisha if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Anzisha uigaji na uzungushe potentiomita."],
    ],
    quiz: { q: "Pini ya kidhibiti kidogo inaweza kulisha nini moja kwa moja?", options: ["LED pamoja na kipingamizi chake", "mota", "koili ya relei kubwa"], why: "Pini hutoa miliampea ishirini hivi kwa juu kabisa. Mota au relei hupitishwa kwenye transistori au MOSFET, na diodi ya flyback." } } },
  es: { mcu: { goal: "Un microcontrolador lee un sensor, decide y actúa: construye un riego automático.", steps: [
    ["Añade el sensor (un potenciómetro): extremos (1 y 3) a 5V y GND, cursor (2) a A0.", "El cursor da una tensión que representa la humedad: cerca de 0 V, la tierra está seca."],
    ["Añade un transistor NPN: D8 → resistencia de 1 kΩ → base (B), emisor (E) a GND.", "Un pin solo da unos 20 mA: basta para un LED, nunca para un motor. El transistor hace el trabajo."],
    ["Añade la bomba (un motor) entre 5V y el colector (C), con un diodo en paralelo: cátodo (K) a 5V, ánodo (A) a C.", "El diodo de libre circulación absorbe el pico de tensión al apagar el motor (CEM). Una bomba real tendría su propia alimentación, con las masas unidas."],
    ["Añade 100 nF entre 5V y GND.", "El desacoplo, junto al microcontrolador, evita que el ruido del motor lo reinicie."],
    ["Programa la decisión: la bomba funciona cuando la tierra está seca y se detiene en caso contrario.", "pinMode(8, OUTPUT); luego if (analogRead(A0) < 400) digitalWrite(8, HIGH); else digitalWrite(8, LOW); Inicia la simulación y gira el potenciómetro."],
    ],
    quiz: { q: "¿Qué puede alimentar directamente un pin de microcontrolador?", options: ["un LED con su resistencia", "un motor", "la bobina de un relé grande"], why: "Un pin da como mucho unos veinte miliamperios. Un motor o un relé pasa por un transistor o MOSFET, con diodo de libre circulación." } } },
};
export const MCU_START: Record<string, Record<string, Start>> = {
  en: { mcu: ["Mission: the microcontroller", "Automatic watering: a potentiometer plays the soil moisture sensor, a motor plays the pump.", "Dry soil (A0 low): the pump (D8) runs."] },
  de: { mcu: ["Mission: der Mikrocontroller", "Automatische Bewässerung: Ein Potentiometer spielt den Bodenfeuchtesensor, ein Motor die Pumpe.", "Trockene Erde (A0 niedrig): Die Pumpe (D8) läuft."] },
  ar: { mcu: ["مهمة: المتحكم الدقيق", "ريّ آلي: مقياس الجهد يمثل حساس رطوبة التربة، والمحرك يمثل المضخة.", "تربة جافة (A0 منخفض): تعمل المضخة (D8)."] },
  pt: { mcu: ["Missão: o microcontrolador", "Rega automática: um potenciómetro faz de sensor de humidade do solo, um motor faz de bomba.", "Terra seca (A0 baixo): a bomba (D8) trabalha."] },
  sw: { mcu: ["Misheni: kidhibiti kidogo", "Umwagiliaji wa kiotomatiki: potentiomita ni kitambuzi cha unyevu wa udongo, mota ni pampu.", "Udongo mkavu (A0 chini): pampu (D8) inafanya kazi."] },
  es: { mcu: ["Misión: el microcontrolador", "Riego automático: un potenciómetro hace de sensor de humedad del suelo, un motor hace de bomba.", "Tierra seca (A0 bajo): la bomba (D8) funciona."] },
};
