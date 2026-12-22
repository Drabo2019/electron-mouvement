// Mission « Découvrir le relais » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const REL_L: Record<string, Record<string, MissionL>> = {
  en: { relaydir: { goal: 'Discover the relay: a coil that moves a contact. Current in the coil switches a separate circuit.', steps: [
    ['Add a relay and set its coil to 9 V.', 'The “＋ parts” button at the top opens the drawer. Tap the relay to change its coil voltage.'],
    ['Add a button and power the coil through it: battery + → button → A1, and A2 → ground.', 'To connect two pins, tap the first, then the second. Simulate and hold the button: the contact moves.'],
    ['Let the contact command the LED: delete the wire between battery + and R1, then battery + → COM and NO → R1. The LED lights only while you press.', 'Tap the wire, then “Delete”. NO means normally open: it closes when the coil is powered.'],
    ['Add a second LED with its resistor on NC: it is lit at rest and goes out when you press.', 'NC → resistor (470 Ω) → LED → ground. NC means normally closed: it opens when the coil is powered.']],
    quiz: { q: 'What is a relay used for?', options: ['to let one circuit switch another, electrically separate from it', 'to store energy', 'to limit current'], why: 'The coil and the contact are not electrically connected: a small signal can switch another circuit, with another voltage. A coil should get a flyback diode when a transistor or a chip drives it.' } } },
  de: { relaydir: { goal: 'Lernen Sie das Relais kennen: Eine Spule bewegt einen Kontakt. Strom in der Spule schaltet einen getrennten Stromkreis.', steps: [
    ['Fügen Sie ein Relais hinzu und stellen Sie die Spule auf 9 V.', 'Die Taste „＋ Bauteile“ oben öffnet die Schublade. Tippen Sie das Relais an, um die Spulenspannung zu ändern.'],
    ['Fügen Sie einen Taster hinzu und versorgen Sie die Spule darüber: Batterie + → Taster → A1 und A2 → Masse.', 'Um zwei Pins zu verbinden, tippen Sie erst den einen, dann den anderen an. Simulieren Sie und halten Sie den Taster: Der Kontakt schaltet.'],
    ['Der Kontakt soll die LED schalten: Löschen Sie den Draht zwischen Batterie + und R1, dann Batterie + → COM und NO → R1. Die LED leuchtet nur, solange Sie drücken.', 'Tippen Sie den Draht an, dann „Löschen“. NO heißt Schließer: Er schließt, wenn die Spule Strom hat.'],
    ['Fügen Sie an NC eine zweite LED mit Widerstand hinzu: Sie leuchtet in Ruhe und geht beim Drücken aus.', 'NC → Widerstand (470 Ω) → LED → Masse. NC heißt Öffner: Er öffnet, wenn die Spule Strom hat.']],
    quiz: { q: 'Wozu dient ein Relais?', options: ['damit ein Stromkreis einen anderen, elektrisch getrennten schaltet', 'um Energie zu speichern', 'um den Strom zu begrenzen'], why: 'Spule und Kontakt sind elektrisch nicht verbunden: Ein kleines Signal kann einen anderen Stromkreis mit anderer Spannung schalten. Steuert ein Transistor oder ein Chip die Spule, gehört eine Freilaufdiode dazu.' } } },
  ar: { relaydir: { goal: 'اكتشف المرحّل: ملف يحرك ملامسًا. التيار في الملف يشغّل دارة منفصلة.', steps: [
    ['أضف مرحّلًا واضبط ملفه على 9 V.', 'يفتح زر «＋ قطع» في الأعلى الدرج. المس المرحّل لتغيير جهد ملفه.'],
    ['أضف زرًا وغذِّ الملف عبره: موجب البطارية ← الزر ← A1، و A2 ← الأرضي.', 'لوصل رجلين المس الأولى ثم الثانية. شغّل المحاكاة واضغط باستمرار على الزر: يتحرك الملامس.'],
    ['اجعل الملامس يتحكم في الـ LED: احذف السلك بين موجب البطارية و R1، ثم موجب البطارية ← COM و NO ← R1. لا تضيء الـ LED إلا أثناء الضغط.', 'المس السلك ثم «حذف». NO تعني مفتوح عادةً: يُغلق حين يُغذى الملف.'],
    ['أضف على NC ضوء LED ثانيًا بمقاومته: يضيء في السكون وينطفئ عند الضغط.', 'NC ← مقاومة (470 Ω) ← LED ← الأرضي. NC تعني مغلق عادةً: يُفتح حين يُغذى الملف.']],
    quiz: { q: 'فيم يُستعمل المرحّل؟', options: ['لكي تتحكم دارة في دارة أخرى معزولة عنها كهربائيًا', 'لتخزين الطاقة', 'لتحديد التيار'], why: 'لا يوجد اتصال كهربائي بين الملف والملامس: يمكن لإشارة صغيرة أن تشغّل دارة أخرى بجهد آخر. وإذا كان ترانزستور أو شريحة يقود الملف وجب وضع صمام العجلة الحرة.' } } },
  pt: { relaydir: { goal: 'Descubra o relé: uma bobina que move um contacto. A corrente na bobina comuta um circuito separado.', steps: [
    ['Adicione um relé e regule a bobina para 9 V.', 'O botão «＋ peças», no topo, abre a gaveta. Toque no relé para mudar a tensão da bobina.'],
    ['Adicione um botão e alimente a bobina através dele: + da pilha → botão → A1, e A2 → massa.', 'Para ligar dois pinos, toque no primeiro e depois no segundo. Simule e mantenha o botão: o contacto move-se.'],
    ['O contacto passa a comandar o LED: apague o fio entre o + da pilha e R1, depois + da pilha → COM e NO → R1. O LED só acende enquanto carrega.', 'Toque no fio e depois em «Apagar». NO é normalmente aberto: fecha quando a bobina é alimentada.'],
    ['Adicione no NC um segundo LED com a sua resistência: está aceso em repouso e apaga-se ao carregar.', 'NC → resistência (470 Ω) → LED → massa. NC é normalmente fechado: abre quando a bobina é alimentada.']],
    quiz: { q: 'Para que serve um relé?', options: ['para um circuito comutar outro, eletricamente separado', 'para armazenar energia', 'para limitar a corrente'], why: 'A bobina e o contacto não têm ligação elétrica: um sinal pequeno pode comutar outro circuito, com outra tensão. Quando um transístor ou um integrado comanda a bobina, junta-se um díodo de roda livre.' } } },
  sw: { relaydir: { goal: 'Gundua relei: koili inayosogeza mguso. Mkondo kwenye koili huwasha saketi nyingine iliyotengwa.', steps: [
    ['Ongeza relei na uweke koili yake kuwa 9 V.', 'Kitufe cha «＋ vipuri» juu hufungua droo. Gusa relei kubadilisha volti ya koili.'],
    ['Ongeza kitufe na ulishe koili kupitia hicho: + ya betri → kitufe → A1, na A2 → ardhi.', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili. Anza uigaji na ushikilie kitufe: mguso unasogea.'],
    ['Mguso udhibiti LED: futa waya kati ya + ya betri na R1, kisha + ya betri → COM na NO → R1. LED inawaka tu unapobonyeza.', 'Gusa waya, kisha «Futa». NO ni wazi kwa kawaida: hufunga koili ikipata umeme.'],
    ['Ongeza LED ya pili na kipingamizi chake kwenye NC: inawaka ukiwa hujabonyeza na inazima ukibonyeza.', 'NC → kipingamizi (470 Ω) → LED → ardhi. NC ni imefungwa kwa kawaida: hufunguka koili ikipata umeme.']],
    quiz: { q: 'Relei hutumika kwa nini?', options: ['ili saketi moja iwashe nyingine iliyotengwa kiumeme', 'kuhifadhi nishati', 'kuweka kikomo cha mkondo'], why: 'Koili na mguso havijaunganishwa kiumeme: ishara ndogo inaweza kuwasha saketi nyingine yenye volti nyingine. Transistori au chipu inapoendesha koili, ongeza diodi ya kulinda.' } } },
  es: { relaydir: { goal: 'Descubre el relé: una bobina que mueve un contacto. La corriente en la bobina conmuta un circuito aparte.', steps: [
    ['Añade un relé y ajusta su bobina a 9 V.', 'El botón «＋ piezas», arriba, abre el cajón. Toca el relé para cambiar la tensión de la bobina.'],
    ['Añade un botón y alimenta la bobina a través de él: + de la pila → botón → A1, y A2 → masa.', 'Para unir dos pines, toca el primero y después el segundo. Simula y mantén el botón: el contacto se mueve.'],
    ['Que el contacto mande el LED: borra el cable entre el + de la pila y R1, luego + de la pila → COM y NO → R1. El LED solo se enciende mientras pulsas.', 'Toca el cable y luego «Borrar». NO es normalmente abierto: se cierra cuando la bobina recibe corriente.'],
    ['Añade en NC un segundo LED con su resistencia: está encendido en reposo y se apaga al pulsar.', 'NC → resistencia (470 Ω) → LED → masa. NC es normalmente cerrado: se abre cuando la bobina recibe corriente.']],
    quiz: { q: '¿Para qué sirve un relé?', options: ['para que un circuito conmute otro, aislado eléctricamente', 'para almacenar energía', 'para limitar la corriente'], why: 'La bobina y el contacto no están unidos eléctricamente: una señal pequeña puede conmutar otro circuito, con otra tensión. Cuando un transistor o un chip gobierna la bobina, se añade un diodo de libre circulación.' } } },
};

export const REL_START: Record<string, Record<string, Start>> = {
  en: { relaydir: ['Mission: discovering the relay', 'The LED is on. A relay and a button will switch it, with no transistor. Extra-low voltage only on the contacts.'] },
  de: { relaydir: ['Mission: das Relais kennenlernen', 'Die LED leuchtet. Ein Relais und ein Taster schalten sie, ohne Transistor. An den Kontakten nur Kleinspannung.'] },
  ar: { relaydir: ['مهمة: التعرف على المرحّل', 'الـ LED مضاءة. سيتحكم فيها مرحّل وزر، من دون ترانزستور. على الملامسات جهد منخفض جدًا فقط.'] },
  pt: { relaydir: ['Missão: descobrir o relé', 'O LED está aceso. Um relé e um botão vão comandá-lo, sem transístor. Só muito baixa tensão nos contactos.'] },
  sw: { relaydir: ['Misheni: kuijua relei', 'LED inawaka. Relei na kitufe vitaidhibiti, bila transistori. Volteji ya chini sana tu kwenye miguso.'] },
  es: { relaydir: ['Misión: descubrir el relé', 'El LED está encendido. Un relé y un botón lo controlarán, sin transistor. Solo muy baja tensión en los contactos.'] },
};
