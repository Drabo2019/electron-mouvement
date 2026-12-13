// Cartes de mission traduites (anglais, allemand, arabe). Même structure que missionsL.ts : [texte, aide?] dans l'ordre de MISSIONS.
import type { MissionL } from './missionsL';
import { es, esStart } from './missionsL3';

type Start = [string, string?, string?];
const en = (() => {
  const wire = 'To connect two pins, tap the first one, then the second.';
  const add = 'The “＋ parts” button at the top opens the drawer; “</> Code” goes back to the program.';
  const m: Record<string, MissionL> = {
    led: { goal: 'Build from scratch the first circuit of every electronics enthusiast.', steps: [
      ['Add a battery (drawer: “Power”).'], ['Add a resistor. It will limit the current.'], ['Add an LED.'], ['Add the ground: the 0 V reference.'],
      ['Connect the battery’s − to the ground.', wire], ['Connect the battery’s + to the resistor.', wire], ['Connect the resistor’s other lead to the LED’s anode (A).', wire], ['Connect the LED’s cathode (K) to the ground.', wire],
      ['The LED must receive between 3 and 25 mA.', 'Check that the current really flows through the resistor and that its value is between 300 Ω and 2 kΩ.']],
      quiz: { q: 'You replace the 1 kΩ resistor with 10 kΩ. The LED…', options: ['shines less brightly', 'shines more brightly', 'stays the same'], why: 'The current is about (9 V − 2 V) / R: ten times the resistance, ten times less current.' } },
    button: { goal: 'Make the LED light up only when a button is pressed.', steps: [
      ['Add a push button.'],
      ['Route the current through the button: delete the wire between the battery and the resistor, then connect battery + → button → resistor.', 'Tap the wire, then “Delete”. The LED must be off at rest and on while the button is pressed.']],
      quiz: { q: 'At rest, the contact of this push button is…', options: ['open: no current flows', 'closed: current flows'], why: 'It is a “normally open” contact: it only closes while you press.' } },
    breadboard: { goal: 'Build the LED circuit as on a real breadboard, with no soldering.', steps: [
      ['Place the parts on the board (“Auto place”, then move them if you like).'],
      ['Wire it until the board matches the schematic.', 'Tap one hole, then another, to place a wire, or use “Auto wire”. “Check vs schematic” tells you what differs.']],
      quiz: { q: 'Holes a to e of the same column are…', options: ['connected to each other', 'independent', 'also connected to holes f to j'], why: 'Each half-column is a strip of metal. The central groove separates a–e from f–j.' } },
    pcb: { goal: 'Turn the circuit into a printed circuit board ready to manufacture.', steps: [
      ['Place the components on the board (“Auto place”).'],
      ['Choose a ground plane on the B.Cu layer (left column).', 'The ground plane gives the current a short return path and reduces interference (EMC).'],
      ['Route the tracks (“Auto route”).'],
      ['The board must pass the check (DRC).', '“Check (DRC)” shows the errors.']],
      quiz: { q: 'What is a ground plane mainly for?', options: ['giving the current a short return path and reducing interference', 'raising the battery voltage', 'making the board prettier'], why: 'A short return path under each track shrinks the current loop, so what the board radiates and picks up.' } },
    npn: { goal: 'A small current controls a larger one: the button drives the LED through a transistor.', steps: [
      ['Add an NPN transistor.'],
      ['Delete the wire between the LED’s cathode (K) and the ground, then connect K to the collector (C) and the emitter (E) to the ground.', 'Tap the wire, then “Delete”.'],
      ['Add a push button.'],
      ['Add a second resistor: it will protect the base.'],
      ['Connect battery + → button → resistor → base (B).', 'The LED must be off at rest and on while the button is pressed. Never put a button straight on the base: the transistor would burn out.'],
      ['Add a 100 kΩ resistor between the base and the ground.', 'Without it, the base floats when the button is released and picks up interference (EMC).']],
      quiz: { q: 'In this circuit, the current through the button is…', options: ['much smaller than the LED’s', 'the same as the LED’s', 'larger than the LED’s'], why: 'The button only supplies the base current; the transistor lets the LED’s larger current through.' } },
    relay: { goal: 'Drive a relay, and protect the transistor from its coil.', steps: [
      ['Add a relay and set its coil to 9 V.'],
      ['Wire the coil: A1 to the battery’s +, A2 to the collector (C).', wire],
      ['Add a diode across the coil: cathode (K) to the +, anode (A) to the collector.', 'This is the flyback diode. Without it, switching the coil off produces a voltage spike that damages the transistor and radiates interference.'],
      ['On the contact: battery + → COM, then NO → resistor → LED → ground.', 'Add a resistor (1 kΩ) and an LED. It must light only while the button is pressed.']],
      quiz: { q: 'The diode across the coil is there to…', options: ['absorb the voltage spike when switching off', 'make the relay switch on faster', 'stop the battery from discharging'], why: 'A coil resists a sudden stop of the current: the diode gives it a path to die away without an overvoltage.' } },
    ne555: { goal: 'Make an LED blink on its own with the NE555 circuit.', steps: [
      ['Connect pin 2 (TRIG) to pin 6 (THR).', wire],
      ['Add a 10 kΩ resistor between the battery’s + and pin 7 (DIS).'],
      ['Add a 47 kΩ resistor between pin 7 and pin 6.'],
      ['Add a 10 µF capacitor between pin 6 and the ground.', 'Set the value carefully: 10u.'],
      ['The LED must blink.', 'If it stays steady, check the values: 10 kΩ, 47 kΩ and 10 µF.']],
      quiz: { q: 'To make the LED blink more slowly, you can…', options: ['increase the 10 µF capacitor', 'decrease the 10 µF capacitor', 'change the LED’s colour'], why: 'A bigger capacitor takes longer to charge and discharge.' } },
    blink: { goal: 'Make an LED blink with a program on an Arduino Uno board.', steps: [
      ['Add a resistor and an LED.', add],
      ['Connect D8 → resistor → LED (A), then the cathode (K) to a GND pin of the board.', wire],
      ['Write the program that makes the LED blink, then start the simulation.', 'In setup(): pinMode(8, OUTPUT); In loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
      quiz: { q: 'delay(500) waits…', options: ['half a second', 'five seconds', '500 seconds'], why: 'delay() counts in milliseconds: 500 ms is half a second.' } },
    doorbell: { goal: 'The board reads a button and sounds a buzzer.', steps: [
      ['Add a push button and a buzzer.', add],
      ['Connect the button between D2 and GND.', wire],
      ['Connect the buzzer: + to D8, − to GND.', wire],
      ['Program it: the buzzer sounds only while the button is pressed.', 'pinMode(2, INPUT_PULLUP); a pressed button reads LOW. Use tone(8, 440); and noTone(8);']],
      quiz: { q: 'With INPUT_PULLUP, button released, digitalRead gives…', options: ['HIGH', 'LOW', 'a random value'], why: 'The internal pull-up resistor holds the input high: it never floats, picking up interference (EMC).' } },
    dimmer: { goal: 'A potentiometer adjusts the brightness of an LED.', steps: [
      ['Add a potentiometer.', add],
      ['Connect its ends (1 and 3) to 5V and GND, and its wiper (2) to A0.', wire],
      ['Program it: the brightness follows the potentiometer.', 'analogRead(A0) gives 0 to 1023; analogWrite(9, value) expects 0 to 255: divide by 4.']],
      quiz: { q: 'analogWrite(9, 64) sends the pin…', options: ['5 V a quarter of the time, very fast', 'a steady 1.25 V', '64 V'], why: 'This is PWM: the pin only knows 0 V and 5 V, and the eye sees the average. These fast edges radiate: keep wires short (EMC).' } },
    servo: { goal: 'The potentiometer chooses the angle of a servo motor.', steps: [
      ['Add a servo motor.', add],
      ['Connect VCC to 5V, GND to GND and SIG to D6.', wire],
      ['Add a 100 µF capacitor between VCC and GND, close to the servo.', 'At start-up, the motor draws a sudden current that can reset the board and upset measurements (EMC). Value: 100u.'],
      ['Program it: the angle follows the potentiometer.', 'In setup(): bras.attach(6); In loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
      quiz: { q: 'A large servo motor must be powered…', options: ['by a separate supply, with the grounds joined', 'by an output pin of the board', 'without a common ground'], why: 'The board cannot supply its current. The common ground gives the signal its reference.' } },
  };
  return m;
})();

const de = (() => {
  const wire = 'Um zwei Pins zu verbinden, tippen Sie erst den ersten, dann den zweiten an.';
  const add = 'Die Schaltfläche „＋ Bauteile“ oben öffnet die Schublade; „</> Code“ führt zurück zum Programm.';
  const m: Record<string, MissionL> = {
    led: { goal: 'Bauen Sie von Grund auf die erste Schaltung jedes Elektronikers.', steps: [
      ['Fügen Sie eine Batterie hinzu (Schublade: „Versorgung“).'], ['Fügen Sie einen Widerstand hinzu. Er begrenzt den Strom.'], ['Fügen Sie eine LED hinzu.'], ['Fügen Sie die Masse hinzu: die 0-V-Referenz.'],
      ['Verbinden Sie den − der Batterie mit der Masse.', wire], ['Verbinden Sie den + der Batterie mit dem Widerstand.', wire], ['Verbinden Sie das andere Bein des Widerstands mit der Anode (A) der LED.', wire], ['Verbinden Sie die Kathode (K) der LED mit der Masse.', wire],
      ['Die LED muss zwischen 3 und 25 mA erhalten.', 'Prüfen Sie, ob der Strom wirklich durch den Widerstand fließt und sein Wert zwischen 300 Ω und 2 kΩ liegt.']],
      quiz: { q: 'Sie ersetzen den 1-kΩ-Widerstand durch 10 kΩ. Die LED…', options: ['leuchtet schwächer', 'leuchtet stärker', 'bleibt gleich'], why: 'Der Strom beträgt etwa (9 V − 2 V) / R: zehnmal mehr Widerstand, zehnmal weniger Strom.' } },
    button: { goal: 'Sorgen Sie dafür, dass die LED nur leuchtet, wenn ein Taster gedrückt wird.', steps: [
      ['Fügen Sie einen Taster hinzu.'],
      ['Leiten Sie den Strom über den Taster: Löschen Sie die Leitung zwischen Batterie und Widerstand und verbinden Sie dann Batterie + → Taster → Widerstand.', 'Tippen Sie die Leitung an, dann „Löschen“. Die LED muss in Ruhe aus und bei gedrücktem Taster an sein.']],
      quiz: { q: 'In Ruhe ist der Kontakt dieses Tasters…', options: ['offen: es fließt kein Strom', 'geschlossen: es fließt Strom'], why: 'Es ist ein „Schließer“: Er schließt nur, solange man drückt.' } },
    breadboard: { goal: 'Bauen Sie die LED-Schaltung wie auf einem echten Steckbrett auf, ohne Löten.', steps: [
      ['Setzen Sie die Bauteile auf das Brett („Auto-Platzieren“, danach nach Belieben verschieben).'],
      ['Verdrahten Sie, bis das Brett dem Schaltplan entspricht.', 'Tippen Sie ein Loch und dann ein anderes an, um eine Leitung zu legen, oder nutzen Sie „Auto-Verdrahten“. „Mit Schaltplan vergleichen“ zeigt die Unterschiede.']],
      quiz: { q: 'Die Löcher a bis e derselben Spalte sind…', options: ['miteinander verbunden', 'voneinander unabhängig', 'auch mit den Löchern f bis j verbunden'], why: 'Jede halbe Spalte ist ein Metallstreifen. Die Mittelrille trennt a–e von f–j.' } },
    pcb: { goal: 'Verwandeln Sie die Schaltung in eine fertigungsreife Leiterplatte.', steps: [
      ['Platzieren Sie die Bauteile auf der Platine („Auto-Platzieren“).'],
      ['Wählen Sie eine Massefläche auf der Lage B.Cu (linke Spalte).', 'Die Massefläche gibt dem Strom einen kurzen Rückweg und verringert Störungen (EMV).'],
      ['Verlegen Sie die Leiterbahnen („Auto-Routing“).'],
      ['Die Platine muss die Prüfung (DRC) bestehen.', '„Prüfen (DRC)“ zeigt die Fehler.']],
      quiz: { q: 'Wozu dient eine Massefläche vor allem?', options: ['dem Strom einen kurzen Rückweg geben und Störungen verringern', 'die Batteriespannung erhöhen', 'die Platine hübscher machen'], why: 'Ein kurzer Rückweg unter jeder Bahn verkleinert die Stromschleife, also das, was die Platine abstrahlt und einfängt.' } },
    npn: { goal: 'Ein kleiner Strom steuert einen größeren: Der Taster schaltet die LED über einen Transistor.', steps: [
      ['Fügen Sie einen NPN-Transistor hinzu.'],
      ['Löschen Sie die Leitung zwischen der Kathode (K) der LED und der Masse; verbinden Sie dann K mit dem Kollektor (C) und den Emitter (E) mit der Masse.', 'Tippen Sie die Leitung an, dann „Löschen“.'],
      ['Fügen Sie einen Taster hinzu.'],
      ['Fügen Sie einen zweiten Widerstand hinzu: Er schützt die Basis.'],
      ['Verbinden Sie Batterie + → Taster → Widerstand → Basis (B).', 'Die LED muss in Ruhe aus und bei gedrücktem Taster an sein. Nie einen Taster direkt an die Basis legen: Der Transistor würde durchbrennen.'],
      ['Fügen Sie einen 100-kΩ-Widerstand zwischen Basis und Masse hinzu.', 'Ohne ihn hängt die Basis bei losgelassenem Taster „in der Luft“ und fängt Störungen ein (EMV).']],
      quiz: { q: 'In dieser Schaltung ist der Strom durch den Taster…', options: ['viel kleiner als der der LED', 'gleich dem der LED', 'größer als der der LED'], why: 'Der Taster liefert nur den Basisstrom; der Transistor lässt den größeren Strom der LED durch.' } },
    relay: { goal: 'Steuern Sie ein Relais und schützen Sie den Transistor vor dessen Spule.', steps: [
      ['Fügen Sie ein Relais hinzu und stellen Sie die Spule auf 9 V ein.'],
      ['Schließen Sie die Spule an: A1 an den + der Batterie, A2 an den Kollektor (C).', wire],
      ['Fügen Sie eine Diode parallel zur Spule hinzu: Kathode (K) an den +, Anode (A) an den Kollektor.', 'Das ist die Freilaufdiode. Ohne sie erzeugt das Abschalten der Spule eine Spannungsspitze, die den Transistor beschädigt und Störungen abstrahlt.'],
      ['Am Kontakt: Batterie + → COM, dann NO → Widerstand → LED → Masse.', 'Fügen Sie einen Widerstand (1 kΩ) und eine LED hinzu. Sie darf nur bei gedrücktem Taster leuchten.']],
      quiz: { q: 'Die Diode parallel zur Spule dient dazu,…', options: ['die Spannungsspitze beim Abschalten aufzunehmen', 'das Relais schneller einschalten zu lassen', 'die Batterie vor dem Entladen zu schützen'], why: 'Eine Spule wehrt sich gegen das abrupte Ende des Stroms: Die Diode gibt ihm einen Weg, ohne Überspannung abzuklingen.' } },
    ne555: { goal: 'Lassen Sie eine LED mit der NE555-Schaltung von selbst blinken.', steps: [
      ['Verbinden Sie Pin 2 (TRIG) mit Pin 6 (THR).', wire],
      ['Fügen Sie einen 10-kΩ-Widerstand zwischen dem + der Batterie und Pin 7 (DIS) hinzu.'],
      ['Fügen Sie einen 47-kΩ-Widerstand zwischen Pin 7 und Pin 6 hinzu.'],
      ['Fügen Sie einen 10-µF-Kondensator zwischen Pin 6 und Masse hinzu.', 'Stellen Sie den Wert genau ein: 10u.'],
      ['Die LED muss blinken.', 'Bleibt sie konstant an, prüfen Sie die Werte: 10 kΩ, 47 kΩ und 10 µF.']],
      quiz: { q: 'Damit die LED langsamer blinkt, kann man…', options: ['den 10-µF-Kondensator vergrößern', 'den 10-µF-Kondensator verkleinern', 'die Farbe der LED ändern'], why: 'Ein größerer Kondensator braucht länger zum Laden und Entladen.' } },
    blink: { goal: 'Lassen Sie eine LED mit einem Programm auf einem Arduino Uno blinken.', steps: [
      ['Fügen Sie einen Widerstand und eine LED hinzu.', add],
      ['Verbinden Sie D8 → Widerstand → LED (A), dann die Kathode (K) mit einem GND-Pin der Platine.', wire],
      ['Schreiben Sie das Programm, das die LED blinken lässt, und starten Sie die Simulation.', 'In setup(): pinMode(8, OUTPUT); In loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
      quiz: { q: 'delay(500) wartet…', options: ['eine halbe Sekunde', 'fünf Sekunden', '500 Sekunden'], why: 'delay() zählt in Millisekunden: 500 ms sind eine halbe Sekunde.' } },
    doorbell: { goal: 'Die Platine liest einen Taster und lässt einen Buzzer ertönen.', steps: [
      ['Fügen Sie einen Taster und einen Buzzer hinzu.', add],
      ['Schließen Sie den Taster zwischen D2 und GND an.', wire],
      ['Schließen Sie den Buzzer an: + an D8, − an GND.', wire],
      ['Programmieren Sie: Der Buzzer ertönt nur bei gedrücktem Taster.', 'pinMode(2, INPUT_PULLUP); ein gedrückter Taster liest sich als LOW. Nutzen Sie tone(8, 440); und noTone(8);']],
      quiz: { q: 'Mit INPUT_PULLUP gibt digitalRead bei losgelassenem Taster…', options: ['HIGH', 'LOW', 'einen zufälligen Wert'], why: 'Der interne Pull-up-Widerstand hält den Eingang auf High: Er hängt nie „in der Luft“ und fängt keine Störungen ein (EMV).' } },
    dimmer: { goal: 'Ein Potentiometer regelt die Helligkeit einer LED.', steps: [
      ['Fügen Sie ein Potentiometer hinzu.', add],
      ['Verbinden Sie seine Enden (1 und 3) mit 5V und GND und den Schleifer (2) mit A0.', wire],
      ['Programmieren Sie: Die Helligkeit folgt dem Potentiometer.', 'analogRead(A0) liefert 0 bis 1023; analogWrite(9, Wert) erwartet 0 bis 255: durch 4 teilen.']],
      quiz: { q: 'analogWrite(9, 64) sendet auf den Pin…', options: ['ein Viertel der Zeit 5 V, sehr schnell', 'eine Gleichspannung von 1,25 V', '64 V'], why: 'Das ist PWM: Der Pin kennt nur 0 V und 5 V, und das Auge sieht den Mittelwert. Diese schnellen Flanken strahlen ab: Halten Sie die Leitungen kurz (EMV).' } },
    servo: { goal: 'Das Potentiometer wählt den Winkel eines Servomotors.', steps: [
      ['Fügen Sie einen Servomotor hinzu.', add],
      ['Verbinden Sie VCC mit 5V, GND mit GND und SIG mit D6.', wire],
      ['Fügen Sie einen 100-µF-Kondensator zwischen VCC und GND hinzu, nahe am Servo.', 'Beim Anlaufen zieht der Motor einen plötzlichen Strom, der die Platine neu starten und Messungen stören kann (EMV). Wert: 100u.'],
      ['Programmieren Sie: Der Winkel folgt dem Potentiometer.', 'In setup(): bras.attach(6); In loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
      quiz: { q: 'Ein großer Servomotor muss versorgt werden…', options: ['über ein eigenes Netzteil, mit verbundenen Massen', 'über einen Ausgangspin der Platine', 'ohne gemeinsame Masse'], why: 'Die Platine kann seinen Strom nicht liefern. Die gemeinsame Masse gibt dem Signal seine Referenz.' } },
  };
  return m;
})();

const ar = (() => {
  const wire = 'لتوصيل طرفين، المس الأول ثم الثاني.';
  const add = 'يفتح الزر «＋ قطع» في الأعلى الدرج؛ و«</> الشيفرة» يعيدك إلى البرنامج.';
  const m: Record<string, MissionL> = {
    led: { goal: 'ابنِ من الصفر أول دارة لكل مهتم بالإلكترونيات.', steps: [
      ['أضف بطارية (الدرج: «الطاقة»).'], ['أضف مقاومة. ستحدّ من التيار.'], ['أضف LED.'], ['أضف الأرضي: مرجع الصفر فولت.'],
      ['صِل قطب − البطارية بالأرضي.', wire], ['صِل قطب + البطارية بالمقاومة.', wire], ['صِل الطرف الآخر للمقاومة بمصعد (A) الـ LED.', wire], ['صِل مهبط (K) الـ LED بالأرضي.', wire],
      ['يجب أن يتلقى الـ LED بين 3 و25 مللي أمبير.', 'تحقق من أن التيار يمر فعلًا عبر المقاومة وأن قيمتها بين 300 Ω و2 kΩ.']],
      quiz: { q: 'استبدلت المقاومة 1 kΩ بمقاومة 10 kΩ. يصبح الـ LED…', options: ['أخفت إضاءة', 'أشد إضاءة', 'دون تغيير'], why: 'التيار يساوي تقريبًا (9 V − 2 V) / R: مقاومة أكبر عشر مرات، تيار أقل عشر مرات.' } },
    button: { goal: 'اجعل الـ LED يضيء فقط عند الضغط على زر.', steps: [
      ['أضف زر ضغط.'],
      ['مرّر التيار عبر الزر: احذف السلك بين البطارية والمقاومة، ثم صِل + البطارية ← الزر ← المقاومة.', 'المس السلك ثم «حذف». يجب أن يكون الـ LED مطفأً في وضع الراحة ومضاءً أثناء الضغط على الزر.']],
      quiz: { q: 'في وضع الراحة، يكون تلامس زر الضغط هذا…', options: ['مفتوحًا: لا يمر تيار', 'مغلقًا: يمر تيار'], why: 'إنه تلامس «مفتوح عادةً»: لا يُغلق إلا أثناء الضغط.' } },
    breadboard: { goal: 'ركّب دارة الـ LED كما على لوحة تجارب حقيقية، دون لحام.', steps: [
      ['ضع القطع على اللوحة («وضع تلقائي»، ثم حرّكها إن شئت).'],
      ['وصّل الأسلاك حتى تطابق اللوحة المخطط.', 'المس ثقبًا ثم آخر لوضع سلك، أو استخدم «توصيل تلقائي». «مقارنة بالمخطط» يبيّن ما يختلف.']],
      quiz: { q: 'الثقوب من a إلى e في العمود نفسه…', options: ['موصولة ببعضها', 'مستقلة', 'موصولة أيضًا بالثقوب من f إلى j'], why: 'كل نصف عمود شريط معدني. والأخدود الأوسط يفصل a–e عن f–j.' } },
    pcb: { goal: 'حوّل الدارة إلى لوحة دارة مطبوعة جاهزة للتصنيع.', steps: [
      ['ضع المكوّنات على اللوحة («وضع تلقائي»).'],
      ['اختر مستوى أرضي على الطبقة B.Cu (العمود الأيسر).', 'يمنح مستوى الأرضي التيار مسار عودة قصيرًا ويقلّل التداخل (EMC).'],
      ['ارسم المسارات («توجيه تلقائي»).'],
      ['يجب أن تجتاز اللوحة الفحص (DRC).', '«فحص (DRC)» يعرض الأخطاء.']],
      quiz: { q: 'لماذا يُستخدم مستوى الأرضي أساسًا؟', options: ['لمنح التيار مسار عودة قصيرًا وتقليل التداخل', 'لرفع جهد البطارية', 'لجعل اللوحة أجمل'], why: 'مسار العودة القصير تحت كل مسار يصغّر حلقة التيار، فيقلّ ما تشعّه اللوحة وما تلتقطه.' } },
    npn: { goal: 'تيار صغير يتحكم بتيار أكبر: الزر يقود الـ LED عبر ترانزستور.', steps: [
      ['أضف ترانزستور NPN.'],
      ['احذف السلك بين مهبط (K) الـ LED والأرضي، ثم صِل K بالمجمّع (C) والباعث (E) بالأرضي.', 'المس السلك ثم «حذف».'],
      ['أضف زر ضغط.'],
      ['أضف مقاومة ثانية: ستحمي القاعدة.'],
      ['صِل + البطارية ← الزر ← المقاومة ← القاعدة (B).', 'يجب أن يكون الـ LED مطفأً في وضع الراحة ومضاءً أثناء الضغط على الزر. لا تضع زرًا مباشرة على القاعدة أبدًا: سيحترق الترانزستور.'],
      ['أضف مقاومة 100 kΩ بين القاعدة والأرضي.', 'بدونها تبقى القاعدة «معلّقة في الهواء» عند ترك الزر وتلتقط التداخل (EMC).']],
      quiz: { q: 'في هذه الدارة، التيار المار عبر الزر…', options: ['أصغر بكثير من تيار الـ LED', 'مساوٍ لتيار الـ LED', 'أكبر من تيار الـ LED'], why: 'الزر لا يوفّر إلا تيار القاعدة؛ ويترك الترانزستور تيار الـ LED الأكبر يمر.' } },
    relay: { goal: 'تحكّم بمرحّل، واحمِ الترانزستور من ملفّه.', steps: [
      ['أضف مرحّلًا واضبط ملفّه على 9 V.'],
      ['وصّل الملف: A1 بقطب + البطارية، وA2 بالمجمّع (C).', wire],
      ['أضف دايودًا على التوازي مع الملف: المهبط (K) إلى +، والمصعد (A) إلى المجمّع.', 'هذا دايود الدوران الحر. بدونه ينتج عن فصل الملف ذروة جهد تتلف الترانزستور وتشعّ تداخلًا.'],
      ['على التلامس: + البطارية ← COM، ثم NO ← مقاومة ← LED ← الأرضي.', 'أضف مقاومة (1 kΩ) وLED. يجب أن يضيء فقط أثناء الضغط على الزر.']],
      quiz: { q: 'يُستخدم الدايود على التوازي مع الملف من أجل…', options: ['امتصاص ذروة الجهد عند الفصل', 'جعل المرحّل يعمل أسرع', 'منع البطارية من التفريغ'], why: 'يقاوم الملف التوقف المفاجئ للتيار: ويمنحه الدايود مسارًا ليتلاشى دون جهد زائد.' } },
    ne555: { goal: 'اجعل LED يومض وحده بدارة NE555.', steps: [
      ['صِل الطرف 2 (TRIG) بالطرف 6 (THR).', wire],
      ['أضف مقاومة 10 kΩ بين + البطارية والطرف 7 (DIS).'],
      ['أضف مقاومة 47 kΩ بين الطرف 7 والطرف 6.'],
      ['أضف مكثفًا 10 µF بين الطرف 6 والأرضي.', 'اضبط القيمة جيدًا: 10u.'],
      ['يجب أن يومض الـ LED.', 'إن بقي ثابتًا فتحقق من القيم: 10 kΩ و47 kΩ و10 µF.']],
      quiz: { q: 'لكي يومض الـ LED ببطء أكبر، يمكن…', options: ['تكبير المكثف 10 µF', 'تصغير المكثف 10 µF', 'تغيير لون الـ LED'], why: 'المكثف الأكبر يستغرق وقتًا أطول في الشحن والتفريغ.' } },
    blink: { goal: 'اجعل LED يومض ببرنامج على لوحة Arduino Uno.', steps: [
      ['أضف مقاومة وLED.', add],
      ['صِل D8 ← مقاومة ← LED (A)، ثم المهبط (K) بطرف GND في اللوحة.', wire],
      ['اكتب البرنامج الذي يجعل الـ LED يومض، ثم ابدأ المحاكاة.', 'في setup(): pinMode(8, OUTPUT); وفي loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
      quiz: { q: 'delay(500) ينتظر…', options: ['نصف ثانية', 'خمس ثوانٍ', '500 ثانية'], why: 'تحسب delay() بالميلي ثانية: 500 ms هي نصف ثانية.' } },
    doorbell: { goal: 'تقرأ اللوحة زرًا وتجعل صافرة تدق.', steps: [
      ['أضف زر ضغط وصافرة (buzzer).', add],
      ['وصّل الزر بين D2 وGND.', wire],
      ['وصّل الصافرة: + إلى D8 و− إلى GND.', wire],
      ['برمج: تدق الصافرة فقط عند الضغط.', 'pinMode(2, INPUT_PULLUP); والزر المضغوط يُقرأ LOW. استخدم tone(8, 440); وnoTone(8);']],
      quiz: { q: 'مع INPUT_PULLUP، والزر متروك، تعطي digitalRead…', options: ['HIGH', 'LOW', 'قيمة عشوائية'], why: 'تُبقي مقاومة السحب الداخلية المدخل في الحالة العالية: فلا يبقى «معلّقًا في الهواء» يلتقط التداخل (EMC).' } },
    dimmer: { goal: 'مقياس جهد يضبط سطوع LED.', steps: [
      ['أضف مقياس جهد (بوتنشيومتر).', add],
      ['صِل طرفيه (1 و3) بـ 5V وGND، ومنزلقه (2) بـ A0.', wire],
      ['برمج: يتبع السطوع مقياس الجهد.', 'تعطي analogRead(A0) من 0 إلى 1023؛ وتنتظر analogWrite(9, قيمة) من 0 إلى 255: اقسم على 4.']],
      quiz: { q: 'ترسل analogWrite(9, 64) إلى الطرف…', options: ['5 V ربع الوقت، بسرعة كبيرة', 'جهدًا مستمرًا قدره 1.25 V', '64 V'], why: 'هذه هي PWM: لا يعرف الطرف إلا 0 V و5 V، وترى العين المتوسط. هذه الحواف السريعة تشعّ: أبقِ الأسلاك قصيرة (EMC).' } },
    servo: { goal: 'يختار مقياس الجهد زاوية محرك سيرفو.', steps: [
      ['أضف محرك سيرفو.', add],
      ['صِل VCC بـ 5V وGND بـ GND وSIG بـ D6.', wire],
      ['أضف مكثفًا 100 µF بين VCC وGND، قرب السيرفو.', 'عند الإقلاع يسحب المحرك تيارًا مفاجئًا قد يعيد تشغيل اللوحة ويشوّش القياسات (EMC). القيمة: 100u.'],
      ['برمج: تتبع الزاوية مقياس الجهد.', 'في setup(): bras.attach(6); وفي loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
      quiz: { q: 'يجب تغذية محرك سيرفو كبير…', options: ['بمصدر منفصل مع وصل الأرضيات', 'بطرف خرج من اللوحة', 'دون أرضي مشترك'], why: 'لا تستطيع اللوحة تأمين تياره. والأرضي المشترك يمنح الإشارة مرجعها.' } },
  };
  return m;
})();

export const MORE_L: Record<string, Record<string, MissionL>> = { en, de, ar, es };

export const MORE_START: Record<string, Record<string, Start>> = {
  es: esStart,
  en: {
    led: ['Mission: light an LED'],
    button: ['Mission: control the LED', 'The LED is always on. Add a button to control it.'],
    breadboard: ['Mission: the breadboard', '9 V battery, resistor, LED: to be built on the board.'],
    pcb: ['Mission: the printed circuit board', '9 V battery, resistor, LED: to be turned into a board.'],
    npn: ['Mission: the transistor', 'The LED is always on. An NPN transistor will control it.'],
    relay: ['Mission: the relay', 'The button already drives the transistor. Add the relay. Very low voltage contacts only.'],
    ne555: ['Mission: the blinker', 'Power (with its decoupling capacitor C1) and LED already connected. What sets the rhythm is missing.'],
    blink: ['Mission: first program', 'An Arduino Uno board, to wire and program.', 'Make the LED connected to pin 8 blink.'],
    doorbell: ['Mission: the doorbell', 'Button on D2, buzzer on D8.', 'The buzzer (D8) sounds while the button (D2) is pressed.'],
    dimmer: ['Mission: the dimmer', 'The LED is already connected to D9, a PWM output.', 'The LED (D9) follows the potentiometer (A0).'],
    servo: ['Mission: the servo motor', 'The potentiometer is already connected to A0.', 'The servo motor (D6) follows the potentiometer (A0).'],
  },
  de: {
    led: ['Mission: eine LED zum Leuchten bringen'],
    button: ['Mission: die LED steuern', 'Die LED leuchtet dauerhaft. Fügen Sie einen Taster hinzu, um sie zu steuern.'],
    breadboard: ['Mission: das Steckbrett', '9-V-Batterie, Widerstand, LED: auf dem Brett aufzubauen.'],
    pcb: ['Mission: die Leiterplatte', '9-V-Batterie, Widerstand, LED: in eine Platine zu verwandeln.'],
    npn: ['Mission: der Transistor', 'Die LED leuchtet dauerhaft. Ein NPN-Transistor soll sie steuern.'],
    relay: ['Mission: das Relais', 'Der Taster steuert bereits den Transistor. Fügen Sie das Relais hinzu. Kontakte nur im Kleinspannungsbereich.'],
    ne555: ['Mission: der Blinker', 'Versorgung (mit Entkopplungskondensator C1) und LED sind bereits angeschlossen. Es fehlt, was den Takt vorgibt.'],
    blink: ['Mission: erstes Programm', 'Eine Arduino-Uno-Platine zum Verdrahten und Programmieren.', 'Lassen Sie die an Pin 8 angeschlossene LED blinken.'],
    doorbell: ['Mission: die Türklingel', 'Taster an D2, Buzzer an D8.', 'Der Buzzer (D8) ertönt, solange der Taster (D2) gedrückt ist.'],
    dimmer: ['Mission: der Dimmer', 'Die LED ist bereits an D9 angeschlossen, einen PWM-Ausgang.', 'Die LED (D9) folgt dem Potentiometer (A0).'],
    servo: ['Mission: der Servomotor', 'Das Potentiometer ist bereits an A0 angeschlossen.', 'Der Servomotor (D6) folgt dem Potentiometer (A0).'],
  },
  ar: {
    led: ['مهمة: إضاءة LED'],
    button: ['مهمة: التحكم في الـ LED', 'الـ LED مضاءة باستمرار. أضف زرًا للتحكم فيها.'],
    breadboard: ['مهمة: لوحة التجارب', 'بطارية 9 V ومقاومة وLED: لتركيبها على اللوحة.'],
    pcb: ['مهمة: اللوحة المطبوعة', 'بطارية 9 V ومقاومة وLED: لتحويلها إلى لوحة.'],
    npn: ['مهمة: الترانزستور', 'الـ LED مضاءة باستمرار. سيتحكم فيها ترانزستور NPN.'],
    relay: ['مهمة: المرحّل', 'الزر يتحكم أصلًا بالترانزستور. أضف المرحّل. تلامسات بجهد منخفض جدًا فقط.'],
    ne555: ['مهمة: الوامض', 'الطاقة (مع مكثف الفصل C1) والـ LED موصولتان أصلًا. ينقص ما يعطي الإيقاع.'],
    blink: ['مهمة: أول برنامج', 'لوحة Arduino Uno، للتوصيل والبرمجة.', 'اجعل الـ LED الموصولة بالطرف 8 تومض.'],
    doorbell: ['مهمة: جرس الباب', 'زر على D2 وصافرة على D8.', 'تدق الصافرة (D8) ما دام الزر (D2) مضغوطًا.'],
    dimmer: ['مهمة: ضابط السطوع', 'الـ LED موصولة أصلًا بـ D9، وهو خرج PWM.', 'تتبع الـ LED (D9) مقياس الجهد (A0).'],
    servo: ['مهمة: محرك السيرفو', 'مقياس الجهد موصول أصلًا بـ A0.', 'يتبع محرك السيرفو (D6) مقياس الجهد (A0).'],
  },
};
