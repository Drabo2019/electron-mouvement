// Mission « L'inductance » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsMos.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const IND_L: Record<string, Record<string, MissionL>> = {
  en: { inductor: { goal: 'Discover the inductor: in steady DC it is just a wire. In series with the LED it changes nothing, in parallel it short-circuits it.', steps: [
    ['Add an inductor from the catalogue (search “INDUCTOR”).', 'The “＋ parts” drawer opens the catalogue; it has two pins, with no polarity.'],
    ['Place it in series between R1 and the LED: delete the wire between R1 and the LED anode (A), then go through the inductor. The LED stays on.', 'Tap the wire, then “Delete”. In DC, once the current is steady, the inductor passes it like a plain wire.'],
    ['Now place the inductor in parallel with the LED, between its anode (A) and cathode (K): the LED goes off.', 'Put the wire between R1 and the LED back, then connect the inductor to both LED pins. The current prefers the wire (the inductor) to the LED: it is short-circuited.']],
    quiz: { q: 'Once the current is steady, an inductor in DC behaves like…', options: ['a wire (a short circuit)', 'an open switch', 'a resistor'], why: 'An inductor opposes changes in current, not its value: once the current is steady nothing changes and it reduces to its wire. It reacts when the current changes, when a button opens or in AC, for example with a voltage spike across a relay coil that is switched off.' } } },
  de: { inductor: { goal: 'Lernen Sie die Spule kennen: Bei eingeschwungenem Gleichstrom ist sie nur ein Draht. In Reihe mit der LED ändert sie nichts, parallel schließt sie diese kurz.', steps: [
    ['Fügen Sie eine Spule aus dem Katalog hinzu (suchen Sie „INDUCTOR“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; sie hat zwei Pins, ohne Polarität.'],
    ['Setzen Sie sie in Reihe zwischen R1 und die LED: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED, führen Sie ihn dann über die Spule. Die LED bleibt an.', 'Tippen Sie den Draht an, dann „Löschen“. Bei Gleichstrom lässt die Spule den Strom, sobald er stabil ist, wie ein einfacher Draht durch.'],
    ['Setzen Sie die Spule nun parallel zur LED, zwischen Anode (A) und Kathode (K): Die LED geht aus.', 'Stellen Sie den Draht zwischen R1 und der LED wieder her, verbinden Sie dann die Spule mit beiden LED-Pins. Der Strom bevorzugt den Draht (die Spule) gegenüber der LED: Sie ist kurzgeschlossen.']],
    quiz: { q: 'Bei eingeschwungenem Strom verhält sich eine Spule im Gleichstrom wie…', options: ['ein Draht (ein Kurzschluss)', 'ein offener Schalter', 'ein Widerstand'], why: 'Eine Spule widersetzt sich Änderungen des Stroms, nicht seinem Wert: Ist der Strom stabil, ändert sich nichts mehr, und sie ist nur noch ihr Draht. Sie reagiert, wenn sich der Strom ändert, beim Öffnen eines Tasters oder bei Wechselstrom, etwa mit einer Spannungsspitze an einer abgeschalteten Relaisspule.' } } },
  ar: { inductor: { goal: 'اكتشف الملف: في التيار المستمر المستقر ليس إلا سلكًا. على التسلسل مع الـ LED لا يغيّر شيئًا، وعلى التوازي يقصرها.', steps: [
    ['أضف ملفًا من الكتالوج (ابحث عن «INDUCTOR»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ له رجلان بلا قطبية.'],
    ['ضعه على التسلسل بين R1 والـ LED: احذف السلك بين R1 ومصعد الـ LED (A)، ثم مرّره عبر الملف. تبقى الـ LED مضاءة.', 'المس السلك ثم «حذف». في التيار المستمر، متى استقر التيار، يمرّره الملف كأنه سلك عادي.'],
    ['ضع الملف الآن على التوازي مع الـ LED، بين مصعدها (A) ومهبطها (K): تنطفئ الـ LED.', 'أعد السلك بين R1 والـ LED، ثم صل الملف برجلي الـ LED. يفضّل التيار السلك (الملف) على الـ LED: فهي مقصورة.']],
    quiz: { q: 'بعد استقرار التيار، يتصرف الملف في التيار المستمر مثل…', options: ['سلك (دارة قصر)', 'مفتاح مفتوح', 'مقاومة'], why: 'يقاوم الملف تغيّرات التيار لا قيمته: متى استقر التيار لم يعد شيء يتغير وصار مجرد سلكه. ويتفاعل حين يتغير التيار، عند فتح زر أو في التيار المتناوب، مثل ارتفاع الجهد المفاجئ على ملف مرحّل يُفصل.' } } },
  pt: { inductor: { goal: 'Descubra o indutor: em corrente contínua estabelecida é só um fio. Em série com o LED não muda nada, em paralelo põe-no em curto-circuito.', steps: [
    ['Adicione um indutor do catálogo (procure «INDUCTOR»).', 'A gaveta «＋ peças» abre o catálogo; tem dois pinos, sem polaridade.'],
    ['Coloque-o em série entre R1 e o LED: apague o fio entre R1 e o ânodo (A) do LED, depois passe pelo indutor. O LED continua aceso.', 'Toque no fio e depois em «Apagar». Em corrente contínua, depois de a corrente estabilizar, o indutor deixa-a passar como um simples fio.'],
    ['Coloque agora o indutor em paralelo com o LED, entre o ânodo (A) e o cátodo (K): o LED apaga-se.', 'Reponha o fio entre R1 e o LED, depois ligue o indutor aos dois pinos do LED. A corrente prefere o fio (o indutor) ao LED: fica em curto-circuito.']],
    quiz: { q: 'Com a corrente estabilizada, um indutor em corrente contínua comporta-se como…', options: ['um fio (um curto-circuito)', 'um interruptor aberto', 'uma resistência'], why: 'Um indutor opõe-se às variações da corrente, não ao seu valor: com a corrente estável nada varia e fica reduzido ao seu fio. Reage quando a corrente muda, ao abrir um botão ou em corrente alternada, por exemplo com um pico de tensão na bobina de um relé que se desliga.' } } },
  sw: { inductor: { goal: 'Gundua koili: kwenye mkondo wa moja kwa moja uliotulia ni waya tu. Mfululizo na LED haibadilishi kitu, sambamba huifupisha.', steps: [
    ['Ongeza koili kutoka katalogi (tafuta «INDUCTOR»).', 'Droo ya «＋ vipuri» hufungua katalogi; ina pini mbili, bila ncha.'],
    ['Iweke mfululizo kati ya R1 na LED: futa waya kati ya R1 na anodi (A) ya LED, kisha upitishe kwenye koili. LED inabaki ikiwaka.', 'Gusa waya, kisha «Futa». Kwenye mkondo wa moja kwa moja, mkondo ukishatulia, koili huupitisha kama waya wa kawaida.'],
    ['Sasa iweke koili sambamba na LED, kati ya anodi (A) na katodi (K): LED inazima.', 'Rudisha waya kati ya R1 na LED, kisha unganisha koili na pini zote mbili za LED. Mkondo hupendelea waya (koili) kuliko LED: imefupishwa.']],
    quiz: { q: 'Mkondo ukishatulia, koili kwenye mkondo wa moja kwa moja hufanya kama…', options: ['waya (mzunguko mfupi)', 'swichi iliyofunguliwa', 'kipingamizi'], why: 'Koili hupinga mabadiliko ya mkondo, si thamani yake: mkondo ukitulia hakuna kinachobadilika na inabaki waya wake tu. Hujibu mkondo unapobadilika, kitufe kikifunguliwa au kwenye mkondo mbadala, kwa mfano kwa mwiba wa volteji kwenye koili ya relei inayozimwa.' } } },
  es: { inductor: { goal: 'Descubre la bobina: en corriente continua estable es solo un cable. En serie con el LED no cambia nada, en paralelo lo cortocircuita.', steps: [
    ['Añade una bobina del catálogo (busca «INDUCTOR»).', 'El cajón «＋ piezas» abre el catálogo; tiene dos pines, sin polaridad.'],
    ['Colócala en serie entre R1 y el LED: borra el cable entre R1 y el ánodo (A) del LED, luego pasa por la bobina. El LED sigue encendido.', 'Toca el cable y luego «Borrar». En corriente continua, una vez estable la corriente, la bobina la deja pasar como un simple cable.'],
    ['Coloca ahora la bobina en paralelo con el LED, entre su ánodo (A) y su cátodo (K): el LED se apaga.', 'Restablece el cable entre R1 y el LED, luego conecta la bobina a los dos pines del LED. La corriente prefiere el cable (la bobina) al LED: queda cortocircuitado.']],
    quiz: { q: 'Una vez estable la corriente, una bobina en corriente continua se comporta como…', options: ['un cable (un cortocircuito)', 'un interruptor abierto', 'una resistencia'], why: 'Una bobina se opone a las variaciones de la corriente, no a su valor: con la corriente estable nada varía y queda reducida a su cable. Reacciona cuando la corriente cambia, al abrir un pulsador o en corriente alterna, por ejemplo con un pico de tensión en la bobina de un relé que se desconecta.' } } },
};

export const IND_START: Record<string, Record<string, Start>> = {
  en: { inductor: ['Mission: the inductor', 'The LED is on, powered by the battery through R1. An inductor from the catalogue will be added to it.'] },
  de: { inductor: ['Mission: die Spule', 'Die LED leuchtet, von der Batterie über R1 versorgt. Eine Spule aus dem Katalog wird hinzugefügt.'] },
  ar: { inductor: ['مهمة: الملف', 'الـ LED مضاءة، تغذيها البطارية عبر R1. سيُضاف إليها ملف من الكتالوج.'] },
  pt: { inductor: ['Missão: o indutor', 'O LED está aceso, alimentado pela pilha através de R1. Vai ser-lhe acrescentado um indutor do catálogo.'] },
  sw: { inductor: ['Misheni: koili', 'LED inawaka, ikipewa umeme na betri kupitia R1. Koili kutoka katalogi itaongezwa.'] },
  es: { inductor: ['Misión: la bobina', 'El LED está encendido, alimentado por la pila a través de R1. Se le añadirá una bobina del catálogo.'] },
};
