// Mission « La diode » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsSch.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const DIO_L: Record<string, Record<string, MissionL>> = {
  en: { diode: { goal: 'Discover the diode: a one-way valve for current. Fitted backwards, it cuts the LED off.', steps: [
    ['Add a diode from the catalogue (search “1N4148” or “1N4007”).', 'The “＋ parts” drawer opens the catalogue; its pins are A (anode) and K (cathode). Current flows from A to K, in the direction of the symbol’s arrow.'],
    ['Place it in series between R1 and the LED, cathode (K) on the R1 side: delete the wire between R1 and the LED anode (A), then go through the diode. The LED goes off.', 'Tap the wire, then “Delete”. Fitted this way the diode is “backwards”: the current would like to flow from the LED to R1, and it blocks it.'],
    ['Flip the diode, anode (A) on the R1 side: the LED lights again.', 'Swap the diode’s two wires. Current flows from the battery to the LED, in the diode’s forward direction.']],
    quiz: { q: 'A conducting silicon diode drops about…', options: ['0.7 V', '0.1 V', '5 V'], why: 'A silicon diode conducts from about 0.6 to 0.7 V in the forward direction and blocks in the other. This drop adds to the LED’s. The Schottky only loses 0.2 to 0.4 V.' } } },
  de: { diode: { goal: 'Lernen Sie die Diode kennen: ein Rückschlagventil für den Strom. Verkehrt herum eingebaut, schaltet sie die LED ab.', steps: [
    ['Fügen Sie eine Diode aus dem Katalog hinzu (suchen Sie „1N4148“ oder „1N4007“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; ihre Pins sind A (Anode) und K (Kathode). Der Strom fließt von A nach K, in Richtung des Pfeils im Symbol.'],
    ['Setzen Sie sie in Reihe zwischen R1 und die LED, Kathode (K) auf der Seite von R1: Löschen Sie den Draht zwischen R1 und der Anode (A) der LED, führen Sie ihn dann über die Diode. Die LED geht aus.', 'Tippen Sie den Draht an, dann „Löschen“. So eingebaut ist die Diode „verkehrt“: Der Strom möchte von der LED zu R1 fließen, und sie sperrt ihn.'],
    ['Drehen Sie die Diode um, Anode (A) auf der Seite von R1: Die LED leuchtet wieder.', 'Tauschen Sie die beiden Drähte der Diode. Der Strom fließt von der Batterie zur LED, in Durchlassrichtung der Diode.']],
    quiz: { q: 'Eine leitende Silizium-Diode lässt etwa… abfallen.', options: ['0,7 V', '0,1 V', '5 V'], why: 'Eine Silizium-Diode leitet in Durchlassrichtung ab etwa 0,6 bis 0,7 V und sperrt in der anderen. Dieser Abfall addiert sich zu dem der LED. Die Schottky verliert nur 0,2 bis 0,4 V.' } } },
  ar: { diode: { goal: 'اكتشف الثنائي: صمام باتجاه واحد للتيار. إذا رُكّب بالمقلوب قطع الـ LED.', steps: [
    ['أضف ثنائيًا من الكتالوج (ابحث عن «1N4148» أو «1N4007»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ رجلاه A (المصعد) وK (المهبط). يمر التيار من A إلى K، في اتجاه سهم الرمز.'],
    ['ضعه على التسلسل بين R1 والـ LED، والمهبط (K) جهة R1: احذف السلك بين R1 ومصعد الـ LED (A)، ثم مرّره عبر الثنائي. تنطفئ الـ LED.', 'المس السلك ثم «حذف». بهذا التركيب يكون الثنائي «بالمقلوب»: يريد التيار أن يمضي من الـ LED إلى R1 فيحجبه.'],
    ['اقلب الثنائي، والمصعد (A) جهة R1: تضيء الـ LED من جديد.', 'بدّل سلكي الثنائي. يمر التيار من البطارية إلى الـ LED، في اتجاه التوصيل للثنائي.']],
    quiz: { q: 'الثنائي السيليكوني الموصِّل يُسقط نحو…', options: ['0.7 فولت', '0.1 فولت', '5 فولت'], why: 'يوصل الثنائي السيليكوني ابتداءً من نحو 0.6 إلى 0.7 فولت في اتجاه التوصيل ويحجب في الآخر. ويُضاف هذا الهبوط إلى هبوط الـ LED. أما شوتكي فلا يفقد إلا 0.2 إلى 0.4 فولت.' } } },
  pt: { diode: { goal: 'Descubra o díodo: uma válvula de sentido único para a corrente. Montado ao contrário, corta o LED.', steps: [
    ['Adicione um díodo do catálogo (procure «1N4148» ou «1N4007»).', 'A gaveta «＋ peças» abre o catálogo; os seus pinos são A (ânodo) e K (cátodo). A corrente vai de A para K, no sentido da seta do símbolo.'],
    ['Coloque-o em série entre R1 e o LED, com o cátodo (K) do lado de R1: apague o fio entre R1 e o ânodo (A) do LED, depois passe pelo díodo. O LED apaga-se.', 'Toque no fio e depois em «Apagar». Assim montado o díodo está «ao contrário»: a corrente queria ir do LED para R1, e ele bloqueia-a.'],
    ['Vire o díodo, com o ânodo (A) do lado de R1: o LED volta a acender.', 'Troque os dois fios do díodo. A corrente vai da pilha para o LED, no sentido direto do díodo.']],
    quiz: { q: 'Um díodo de silício a conduzir faz cair cerca de…', options: ['0,7 V', '0,1 V', '5 V'], why: 'Um díodo de silício conduz a partir de cerca de 0,6 a 0,7 V no sentido direto e bloqueia no outro. Esta queda soma-se à do LED. O Schottky só perde 0,2 a 0,4 V.' } } },
  sw: { diode: { goal: 'Gundua diodi: kama vali ya mwelekeo mmoja kwa mkondo. Ikiwekwa kinyume, huikata LED.', steps: [
    ['Ongeza diodi kutoka katalogi (tafuta «1N4148» au «1N4007»).', 'Droo ya «＋ vipuri» hufungua katalogi; pini zake ni A (anodi) na K (katodi). Mkondo hupita kutoka A hadi K, kwa mwelekeo wa mshale wa alama.'],
    ['Iweke mfululizo kati ya R1 na LED, katodi (K) upande wa R1: futa waya kati ya R1 na anodi (A) ya LED, kisha upitishe kwenye diodi. LED inazima.', 'Gusa waya, kisha «Futa». Ikiwekwa hivi diodi iko «kinyume»: mkondo ungependa kutoka LED kwenda R1, nayo huuzuia.'],
    ['Geuza diodi, anodi (A) upande wa R1: LED inawaka tena.', 'Badilishana waya mbili za diodi. Mkondo hupita kutoka betri hadi LED, kwa mwelekeo wa kuongoza wa diodi.']],
    quiz: { q: 'Diodi ya silikoni inayoongoza hupoteza karibu…', options: ['0.7 V', '0.1 V', '5 V'], why: 'Diodi ya silikoni huongoza kuanzia karibu 0.6 hadi 0.7 V kwa mwelekeo wa mbele na huzuia upande mwingine. Hasara hii huongezeka kwenye ya LED. Schottky hupoteza 0.2 hadi 0.4 V tu.' } } },
  es: { diode: { goal: 'Descubre el diodo: una válvula de sentido único para la corriente. Montado al revés, corta el LED.', steps: [
    ['Añade un diodo del catálogo (busca «1N4148» o «1N4007»).', 'El cajón «＋ piezas» abre el catálogo; sus pines son A (ánodo) y K (cátodo). La corriente va de A a K, en el sentido de la flecha del símbolo.'],
    ['Colócalo en serie entre R1 y el LED, con el cátodo (K) del lado de R1: borra el cable entre R1 y el ánodo (A) del LED, luego pasa por el diodo. El LED se apaga.', 'Toca el cable y luego «Borrar». Montado así el diodo está «al revés»: la corriente querría ir del LED a R1, y él la bloquea.'],
    ['Da la vuelta al diodo, con el ánodo (A) del lado de R1: el LED vuelve a encenderse.', 'Intercambia los dos cables del diodo. La corriente va de la pila al LED, en el sentido directo del diodo.']],
    quiz: { q: 'Un diodo de silicio que conduce hace caer unos…', options: ['0,7 V', '0,1 V', '5 V'], why: 'Un diodo de silicio conduce a partir de unos 0,6 a 0,7 V en sentido directo y bloquea en el otro. Esta caída se suma a la del LED. El Schottky solo pierde 0,2 a 0,4 V.' } } },
};

export const DIO_START: Record<string, Record<string, Start>> = {
  en: { diode: ['Mission: the diode', 'The LED is on at 9 V. An ordinary diode from the catalogue will be placed in series with it.'] },
  de: { diode: ['Mission: die Diode', 'Die LED leuchtet bei 9 V. Eine gewöhnliche Diode aus dem Katalog kommt in Reihe mit ihr.'] },
  ar: { diode: ['مهمة: الثنائي', 'الـ LED مضاءة عند 9 فولت. سيوضع ثنائي عادي من الكتالوج على التسلسل معها.'] },
  pt: { diode: ['Missão: o díodo', 'O LED está aceso a 9 V. Um díodo normal do catálogo vai ser posto em série com ele.'] },
  sw: { diode: ['Misheni: diodi', 'LED inawaka kwa 9 V. Diodi ya kawaida kutoka katalogi itawekwa mfululizo nayo.'] },
  es: { diode: ['Misión: el diodo', 'El LED está encendido a 9 V. Un diodo normal del catálogo se colocará en serie con él.'] },
};
