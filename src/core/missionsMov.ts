// Mission « La varistance » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const MOV_L: Record<string, Record<string, MissionL>> = {
  en: { mov: { goal: 'Discover the varistor (MOV): invisible at normal voltage, it conducts when the voltage gets too high and clips the surge.', steps: [
    ['Add a varistor from the catalogue (search “MOV”).', 'The “＋ parts” drawer opens the catalogue; it has two pins, with no polarity. Its value is the voltage at which it starts to clip: 275 V by default, for the mains.'],
    ['Place a 100 Ω resistor between the battery (+) and R1: delete the wire between battery + and R1, then go through the resistor.', 'Tap the wire, then “Delete”. This series resistor limits the current the varistor will have to absorb.'],
    ['Connect the varistor between that resistor–R1 point and ground.', 'It sits in parallel with the rest of the circuit, either way round. At 9 V it does nothing and the LED stays on.'],
    ['Set the varistor to 12 V: the 275 V one is meant for the mains and would never react here.', 'Double-tap the varistor to change its value. Pick it just above the normal voltage (9 V), but low enough to protect.'],
    ['Set the battery to 24 V (the surge): the LED must stay within its current range.', 'Without the varistor the LED would get about 38 mA and burn out. With it, the protected point stays at about 12 V.']],
    quiz: { q: 'A varistor has absorbed several strong surges. What happens to it?', options: ['it wears out and must eventually be replaced', 'it gets better and better', 'nothing, it lasts forever'], why: 'A varistor (Metal Oxide Varistor) is made of zinc oxide grains: each absorbed surge damages it a little. It is placed after a fuse, which blows if the varistor ends up short-circuited. It is found across the mains input of power supplies and in surge-protected power strips.' } } },
  de: { mov: { goal: 'Lernen Sie den Varistor (MOV) kennen: Bei normaler Spannung unsichtbar, leitet er bei zu hoher Spannung und kappt die Spitze.', steps: [
    ['Fügen Sie einen Varistor aus dem Katalog hinzu (suchen Sie „MOV“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; er hat zwei Pins, ohne Polarität. Sein Wert ist die Spannung, ab der er begrenzt: standardmäßig 275 V, für das Stromnetz.'],
    ['Setzen Sie einen 100-Ω-Widerstand zwischen die Batterie (+) und R1: Löschen Sie den Draht zwischen Batterie + und R1 und führen Sie den Strom über den Widerstand.', 'Tippen Sie den Draht an, dann „Löschen“. Dieser Vorwiderstand begrenzt den Strom, den der Varistor aufnehmen muss.'],
    ['Verbinden Sie den Varistor zwischen dem Punkt Widerstand–R1 und Masse.', 'Er liegt parallel zum Rest der Schaltung, in beliebiger Richtung. Bei 9 V tut er nichts, die LED bleibt an.'],
    ['Stellen Sie den Varistor auf 12 V: Der 275-V-Typ ist für das Stromnetz und würde hier nie ansprechen.', 'Tippen Sie den Varistor doppelt an, um seinen Wert zu ändern. Wählen Sie ihn knapp über der normalen Spannung (9 V), aber niedrig genug, um zu schützen.'],
    ['Stellen Sie die Batterie auf 24 V (die Überspannung): Die LED muss in ihrem Strombereich bleiben.', 'Ohne Varistor bekäme die LED etwa 38 mA und brennte durch. Mit ihm bleibt der geschützte Punkt bei etwa 12 V.']],
    quiz: { q: 'Ein Varistor hat mehrere starke Überspannungen aufgenommen. Was passiert mit ihm?', options: ['er altert und muss irgendwann ersetzt werden', 'er wird immer besser', 'nichts, er hält ewig'], why: 'Ein Varistor (Metalloxid-Varistor) besteht aus Zinkoxidkörnern: Jede aufgenommene Spitze schädigt ihn ein wenig. Er sitzt hinter einer Sicherung, die auslöst, falls er kurzschließt. Man findet ihn am Netzeingang von Netzteilen und in Steckdosenleisten mit Überspannungsschutz.' } } },
  ar: { mov: { goal: 'اكتشف الفاريستور (MOV): لا أثر له عند الجهد العادي، ويوصل حين يرتفع الجهد كثيرًا فيقصّ الذروة.', steps: [
    ['أضف فاريستورًا من الكتالوج (ابحث عن «MOV»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ له رجلان بلا قطبية. وقيمته هي الجهد الذي يبدأ عنده القصّ: 275 V افتراضيًا، لشبكة الكهرباء.'],
    ['ضع مقاومة 100 Ω بين البطارية (+) و R1: احذف السلك بين + البطارية و R1، ثم مرّ عبر المقاومة.', 'المس السلك ثم «حذف». هذه المقاومة المتوالية تحدّ التيار الذي سيمتصه الفاريستور.'],
    ['صِل الفاريستور بين نقطة المقاومة–R1 والأرضي.', 'يكون على التوازي مع بقية الدارة، في أي اتجاه. عند 9 V لا يفعل شيئًا وتبقى الـ LED مضاءة.'],
    ['اضبط الفاريستور على 12 V: نوع 275 V مخصص لشبكة الكهرباء ولن يستجيب هنا أبدًا.', 'المس الفاريستور مرتين لتغيير قيمته. اختره أعلى بقليل من الجهد العادي (9 V)، ومنخفضًا بما يكفي للحماية.'],
    ['اضبط البطارية على 24 V (اندفاع الجهد): يجب أن تبقى الـ LED ضمن مجال تيارها.', 'من دون الفاريستور تتلقى الـ LED نحو 38 mA وتحترق. ومعه تبقى النقطة المحمية عند نحو 12 V.']],
    quiz: { q: 'امتص فاريستور عدة اندفاعات قوية. ماذا يحدث له؟', options: ['يتلف تدريجيًا ويجب استبداله في النهاية', 'يتحسن أكثر فأكثر', 'لا شيء، يدوم إلى الأبد'], why: 'الفاريستور (مقاومة من أكسيد المعدن) مصنوع من حبيبات أكسيد الزنك: كل ذروة يمتصها تضرّه قليلًا. يوضع بعد فيوز ينصهر إذا انتهى الفاريستور إلى قصر دارة. تجده عند مدخل الشبكة في وحدات التغذية وفي الوصلات المزودة بحماية من اندفاع الجهد.' } } },
  pt: { mov: { goal: 'Descubra o varistor (MOV): invisível à tensão normal, conduz quando a tensão sobe demais e corta o pico.', steps: [
    ['Adicione um varistor do catálogo (procure «MOV»).', 'A gaveta «＋ peças» abre o catálogo; tem dois pinos, sem polaridade. O seu valor é a tensão a partir da qual corta: 275 V por defeito, para a rede elétrica.'],
    ['Coloque uma resistência de 100 Ω entre a pilha (+) e R1: apague o fio entre pilha + e R1 e passe pela resistência.', 'Toque no fio e depois em «Apagar». Esta resistência em série limita a corrente que o varistor terá de absorver.'],
    ['Ligue o varistor entre o ponto resistência–R1 e a massa.', 'Fica em paralelo com o resto do circuito, em qualquer sentido. Com 9 V não faz nada e o LED fica aceso.'],
    ['Regule o varistor para 12 V: o de 275 V é para a rede elétrica e aqui nunca reagiria.', 'Toque duas vezes no varistor para mudar o valor. Escolha-o um pouco acima da tensão normal (9 V), mas baixo o suficiente para proteger.'],
    ['Regule a pilha para 24 V (a sobretensão): o LED tem de ficar na sua gama de corrente.', 'Sem o varistor, o LED receberia cerca de 38 mA e queimaria. Com ele, o ponto protegido fica em cerca de 12 V.']],
    quiz: { q: 'Um varistor absorveu várias sobretensões fortes. O que lhe acontece?', options: ['desgasta-se e acaba por ter de ser substituído', 'fica cada vez melhor', 'nada, dura para sempre'], why: 'Um varistor (de óxido metálico) é feito de grãos de óxido de zinco: cada pico absorvido danifica-o um pouco. Coloca-se depois de um fusível, que funde se o varistor acabar em curto-circuito. Encontra-se à entrada de rede das fontes de alimentação e nas tomadas com proteção contra sobretensões.' } } },
  sw: { mov: { goal: 'Gundua varistor (MOV): haionekani kwenye volti ya kawaida, huongoza volti inapozidi na kukata mruko.', steps: [
    ['Ongeza varistor kutoka katalogi (tafuta «MOV»).', 'Droo ya «＋ vipuri» hufungua katalogi; ina pini mbili, bila ncha. Thamani yake ni volti inapoanza kukata: 275 V kwa chaguo-msingi, kwa umeme wa gridi.'],
    ['Weka kipingamizi cha 100 Ω kati ya betri (+) na R1: futa waya kati ya betri + na R1, kisha pitia kwenye kipingamizi.', 'Gusa waya, kisha «Futa». Kipingamizi hiki cha mfululizo kinaweka kikomo cha mkondo ambao varistor itafyonza.'],
    ['Unganisha varistor kati ya sehemu ya kipingamizi–R1 na ardhi.', 'Inakaa sambamba na saketi iliyobaki, kwa upande wowote. Kwa 9 V haifanyi kitu na LED inabaki inawaka.'],
    ['Weka varistor kuwa 12 V: ile ya 275 V ni ya umeme wa gridi na isingejibu kamwe hapa.', 'Gusa mara mbili varistor kubadilisha thamani yake. Ichague juu kidogo ya volti ya kawaida (9 V), lakini chini vya kutosha kulinda.'],
    ['Weka betri kuwa 24 V (mruko wa volti): LED lazima ibaki kwenye kiwango chake cha mkondo.', 'Bila varistor LED ingepata takriban 38 mA na kuungua. Ikiwepo, sehemu inayolindwa inabaki takriban 12 V.']],
    quiz: { q: 'Varistor imefyonza miruko kadhaa mikali. Nini kinaipata?', options: ['inachakaa na hatimaye lazima ibadilishwe', 'inazidi kuwa bora', 'hakuna, inadumu milele'], why: 'Varistor (ya oksidi ya metali) imetengenezwa kwa chembe za oksidi ya zinki: kila mruko inaofyonza huiharibu kidogo. Huwekwa baada ya fyuzi, inayokatika varistor ikiishia kuwa saketi fupi. Hupatikana kwenye mlango wa umeme wa vyanzo vya nguvu na kwenye soketi zenye kinga ya miruko.' } } },
  es: { mov: { goal: 'Descubre el varistor (MOV): invisible a la tensión normal, conduce cuando la tensión sube demasiado y recorta el pico.', steps: [
    ['Añade un varistor del catálogo (busca «MOV»).', 'El cajón «＋ piezas» abre el catálogo; tiene dos pines, sin polaridad. Su valor es la tensión a la que empieza a recortar: 275 V por defecto, para la red eléctrica.'],
    ['Pon una resistencia de 100 Ω entre la pila (+) y R1: borra el cable entre pila + y R1 y pasa por la resistencia.', 'Toca el cable y luego «Borrar». Esta resistencia en serie limita la corriente que tendrá que absorber el varistor.'],
    ['Conecta el varistor entre el punto resistencia–R1 y masa.', 'Va en paralelo con el resto del circuito, en cualquier sentido. Con 9 V no hace nada y el LED sigue encendido.'],
    ['Ajusta el varistor a 12 V: el de 275 V es para la red eléctrica y aquí nunca reaccionaría.', 'Toca dos veces el varistor para cambiar su valor. Elígelo un poco por encima de la tensión normal (9 V), pero lo bastante bajo para proteger.'],
    ['Ajusta la pila a 24 V (la sobretensión): el LED debe quedar dentro de su margen de corriente.', 'Sin el varistor, el LED recibiría unos 38 mA y se quemaría. Con él, el punto protegido queda en unos 12 V.']],
    quiz: { q: 'Un varistor ha absorbido varias sobretensiones fuertes. ¿Qué le pasa?', options: ['se desgasta y al final hay que sustituirlo', 'cada vez funciona mejor', 'nada, dura para siempre'], why: 'Un varistor (de óxido metálico) está hecho de granos de óxido de zinc: cada pico absorbido lo daña un poco. Se coloca detrás de un fusible, que salta si el varistor acaba en cortocircuito. Está en la entrada de red de las fuentes de alimentación y en las regletas con protección contra sobretensiones.' } } },
};

export const MOV_START: Record<string, Record<string, Start>> = {
  en: { mov: ['Mission: the varistor', 'The LED is on at 9 V. A 24 V surge would burn it out: a varistor from the catalogue will protect it.'] },
  de: { mov: ['Mission: der Varistor', 'Die LED leuchtet an 9 V. Eine Überspannung von 24 V würde sie zerstören: Ein Varistor aus dem Katalog schützt sie.'] },
  ar: { mov: ['مهمة: الفاريستور', 'الـ LED مضاءة على 9 V. اندفاع جهد بمقدار 24 V سيحرقها: سيحميها فاريستور من الكتالوج.'] },
  pt: { mov: ['Missão: o varistor', 'O LED está aceso com 9 V. Uma sobretensão de 24 V iria queimá-lo: um varistor do catálogo vai protegê-lo.'] },
  sw: { mov: ['Misheni: varistor', 'LED inawaka kwa 9 V. Mruko wa volti 24 ungeiunguza: varistor kutoka katalogi itailinda.'] },
  es: { mov: ['Misión: el varistor', 'El LED está encendido con 9 V. Una sobretensión de 24 V lo quemaría: un varistor del catálogo lo protegerá.'] },
};
