// Projets guidés sur les transitoires : la leçon (RC, RL, RLC) et les surtensions avec leurs protections. 7 langues.
import { register } from '../core/catalog';
import type { Lang } from '../i18n';
import type { Project, ProjectText } from './projects';

// bobine et TVS viennent du catalogue : définies ici pour que le texte du circuit les reconnaisse
const IND = register('INDUCTOR', ['1', '2'], '', 'ind'), TVS = register('TVS-UNI', ['A', 'K'], '', 'tvs');
const L1 = (at: string) => `L1 ${IND} 10mH pn=INDUCTOR pins=1|2 sym=ind @${at}`;

type Row = [title: string, goal: string, concepts: string[], parts: string[], steps: [string, string][], observe: string, pitfalls: string, next: string];
const text = ([title, goal, concepts, parts, steps, observe, pitfalls, next]: Row): ProjectText => ({ title, goal, concepts, parts, steps, observe, pitfalls, next });
const all = (r: Record<Lang, Row>) => Object.fromEntries(Object.entries(r).map(([l, row]) => [l, text(row)])) as Record<Lang, ProjectText>;

export const TR_PROJECTS: Project[] = [
  {
    id: 'tr-rc', cat: 'analog', level: 1, min: 20,
    src: { net: `title: Transitoire RC
V1 battery 5V @0,400
R1 resistor 1k @500,200
C1 capacitor 1u @1000,400,90
GND1 ground @1200,900
V1.+ R1.1
R1.2 C1.1
C1.2 GND1
V1.- GND1
` },
    t: all({
      fr: ['Transitoire RC : la charge d\'un condensateur', 'Voir qu\'une tension ne saute pas aux bornes d\'un condensateur, et mesurer la constante de temps.',
        ['Régime transitoire et régime permanent', 'Constante de temps τ = R × C', '63 % après τ, 99 % après 5 τ'], ['1 source 5 V', '1 résistance 1 kΩ', '1 condensateur 1 µF', '1 masse'],
        [['Prédire', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. La tension du condensateur part de 0 V : où sera-t-elle après 1 ms ? (63 % de 5 V, soit 3,16 V.)'], ['Tracer', 'Ouvrez dans l\'éditeur, appuyez sur Simuler, choisissez la sonde C1.1, mettez 8 ms puis Tracer.'], ['Mesurer', 'Le tableau donne τ ≈ 1 ms et une montée 10–90 % de 2,2 ms (= 2,2 τ). Placez le curseur A sur 1 ms : 3,16 V.'], ['Voir le courant', 'Ajoutez la sonde I R1 : il part à 5 mA (le condensateur vide se comporte comme un fil) puis tombe à zéro.'], ['Expérimenter', 'Passez R1 à 2k : tout devient deux fois plus lent.']],
        'La tension monte en courbe vers 5 V pendant que le courant redescend vers 0.', 'Une fenêtre trop courte : la courbe n\'est pas stabilisée et les mesures affichent « — ».', 'La bobine fait l\'inverse : « Transitoire RL ».'],
      en: ['RC transient: charging a capacitor', 'See that the voltage across a capacitor cannot jump, and measure the time constant.',
        ['Transient and steady state', 'Time constant τ = R × C', '63 % after τ, 99 % after 5 τ'], ['1 × 5 V source', '1 × 1 kΩ resistor', '1 × 1 µF capacitor', '1 × ground'],
        [['Predict', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. The capacitor starts at 0 V: where is it after 1 ms? (63 % of 5 V, that is 3.16 V.)'], ['Plot', 'Open in the editor, press Simulate, choose probe C1.1, set 8 ms then Plot.'], ['Measure', 'The table gives τ ≈ 1 ms and a 10–90 % rise of 2.2 ms (= 2.2 τ). Put cursor A at 1 ms: 3.16 V.'], ['Look at the current', 'Add probe I R1: it starts at 5 mA (an empty capacitor behaves like a wire) then falls to zero.'], ['Experiment', 'Set R1 to 2k: everything becomes twice as slow.']],
        'The voltage curves up towards 5 V while the current falls back to 0.', 'Too short a window: the curve has not settled and the measurements show “—”.', 'The inductor does the opposite: “RL transient”.'],
      de: ['RC-Vorgang: einen Kondensator laden', 'Sehen, dass die Kondensatorspannung nicht springen kann, und die Zeitkonstante messen.',
        ['Einschwingvorgang und stationärer Zustand', 'Zeitkonstante τ = R × C', '63 % nach τ, 99 % nach 5 τ'], ['1 × 5-V-Quelle', '1 × Widerstand 1 kΩ', '1 × Kondensator 1 µF', '1 × Masse'],
        [['Vorhersagen', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. Der Kondensator startet bei 0 V: wo ist er nach 1 ms? (63 % von 5 V, also 3,16 V.)'], ['Zeichnen', 'Im Editor öffnen, Simulieren drücken, Messpunkt C1.1 wählen, 8 ms einstellen, dann Zeichnen.'], ['Messen', 'Die Tabelle zeigt τ ≈ 1 ms und einen Anstieg 10–90 % von 2,2 ms (= 2,2 τ). Cursor A auf 1 ms: 3,16 V.'], ['Den Strom ansehen', 'Messpunkt I R1 hinzufügen: er beginnt bei 5 mA (ein leerer Kondensator wirkt wie ein Draht) und sinkt auf null.'], ['Ausprobieren', 'R1 auf 2k setzen: alles wird doppelt so langsam.']],
        'Die Spannung nähert sich gekrümmt 5 V, während der Strom auf 0 zurückgeht.', 'Ein zu kurzes Fenster: die Kurve ist nicht eingeschwungen und die Messwerte zeigen „—“.', 'Die Spule macht das Gegenteil: „RL-Vorgang“.'],
      es: ['Transitorio RC: la carga de un condensador', 'Ver que la tensión de un condensador no puede saltar, y medir la constante de tiempo.',
        ['Régimen transitorio y permanente', 'Constante de tiempo τ = R × C', '63 % tras τ, 99 % tras 5 τ'], ['1 × fuente de 5 V', '1 × resistencia de 1 kΩ', '1 × condensador de 1 µF', '1 × masa'],
        [['Predecir', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. El condensador parte de 0 V: ¿dónde estará tras 1 ms? (63 % de 5 V, o sea 3,16 V.)'], ['Trazar', 'Abre en el editor, pulsa Simular, elige la sonda C1.1, pon 8 ms y Trazar.'], ['Medir', 'La tabla da τ ≈ 1 ms y una subida 10–90 % de 2,2 ms (= 2,2 τ). Pon el cursor A en 1 ms: 3,16 V.'], ['Mirar la corriente', 'Añade la sonda I R1: empieza en 5 mA (un condensador vacío se comporta como un cable) y cae a cero.'], ['Experimentar', 'Pon R1 a 2k: todo va el doble de lento.']],
        'La tensión sube en curva hacia 5 V mientras la corriente vuelve a 0.', 'Una ventana demasiado corta: la curva no se ha estabilizado y las medidas muestran «—».', 'La bobina hace lo contrario: «Transitorio RL».'],
      pt: ['Transitório RC: a carga de um condensador', 'Ver que a tensão num condensador não pode saltar, e medir a constante de tempo.',
        ['Regime transitório e permanente', 'Constante de tempo τ = R × C', '63 % após τ, 99 % após 5 τ'], ['1 × fonte de 5 V', '1 × resistência de 1 kΩ', '1 × condensador de 1 µF', '1 × massa'],
        [['Prever', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. O condensador parte de 0 V: onde estará após 1 ms? (63 % de 5 V, ou seja 3,16 V.)'], ['Traçar', 'Abra no editor, prima Simular, escolha a ponta C1.1, ponha 8 ms e Traçar.'], ['Medir', 'A tabela dá τ ≈ 1 ms e uma subida 10–90 % de 2,2 ms (= 2,2 τ). Ponha o cursor A em 1 ms: 3,16 V.'], ['Ver a corrente', 'Junte a ponta I R1: começa em 5 mA (um condensador vazio comporta-se como um fio) e cai para zero.'], ['Experimentar', 'Ponha R1 a 2k: tudo fica duas vezes mais lento.']],
        'A tensão sobe em curva para 5 V enquanto a corrente volta a 0.', 'Uma janela curta demais: a curva não estabilizou e as medidas mostram «—».', 'A bobina faz o contrário: «Transitório RL».'],
      sw: ['Mpito wa RC: kuchaji kapasita', 'Ona kwamba volteji ya kapasita haiwezi kuruka, na pima kipindi cha muda.',
        ['Hali ya mpito na hali tulivu', 'Kipindi cha muda τ = R × C', '63 % baada ya τ, 99 % baada ya 5 τ'], ['Chanzo 1 cha 5 V', 'Kipingamizi 1 cha 1 kΩ', 'Kapasita 1 ya 1 µF', 'Ardhi 1'],
        [['Tabiri', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. Kapasita inaanza 0 V: itakuwa wapi baada ya 1 ms? (63 % ya 5 V, yaani 3.16 V.)'], ['Chora', 'Fungua kwenye kihariri, bonyeza Iga, chagua kipima C1.1, weka 8 ms kisha Chora grafu.'], ['Pima', 'Jedwali linaonyesha τ ≈ 1 ms na kupanda 10–90 % kwa 2.2 ms (= 2.2 τ). Weka kielekezi A kwenye 1 ms: 3.16 V.'], ['Tazama mkondo', 'Ongeza kipima I R1: unaanza 5 mA (kapasita tupu ni kama waya) kisha unashuka hadi sifuri.'], ['Jaribu', 'Weka R1 kuwa 2k: kila kitu kinakuwa polepole mara mbili.']],
        'Volteji inapanda kwa mkunjo kuelekea 5 V huku mkondo ukirudi 0.', 'Dirisha fupi mno: grafu haijatulia na vipimo vinaonyesha “—”.', 'Koili hufanya kinyume: “Mpito wa RL”.'],
      ar: ['العبور RC: شحن المكثف', 'أن ترى أن جهد المكثف لا يقفز، وأن تقيس ثابت الزمن.',
        ['الحالة العابرة والحالة المستقرة', 'ثابت الزمن τ = R × C', '63 % بعد τ و99 % بعد 5 τ'], ['مصدر 5 V', 'مقاومة 1 kΩ', 'مكثف 1 µF', 'أرضي'],
        [['توقّع', 'τ = R × C = 1 kΩ × 1 µF = 1 ms. يبدأ المكثف من 0 V: أين يكون بعد 1 ms؟ (63 % من 5 V أي 3.16 V.)'], ['ارسم', 'افتح في المحرر، اضغط «محاكاة»، اختر المسبار C1.1، ضع 8 ms ثم «رسم المنحنى».'], ['قِس', 'يعطي الجدول τ ≈ 1 ms وزمن صعود 10–90 % قدره 2.2 ms (= 2.2 τ). ضع المؤشر A عند 1 ms: 3.16 V.'], ['انظر إلى التيار', 'أضف المسبار I R1: يبدأ عند 5 mA (المكثف الفارغ كالسلك) ثم ينزل إلى الصفر.'], ['جرّب', 'اجعل R1 تساوي 2k: يصبح كل شيء أبطأ مرتين.']],
        'يصعد الجهد بمنحنى نحو 5 V بينما يعود التيار إلى 0.', 'نافذة قصيرة جدًا: لم يستقر المنحنى فتظهر القياسات «—».', 'الملف يفعل العكس: «العبور RL».'],
    }),
  },
  {
    id: 'tr-rl', cat: 'analog', level: 2, min: 20,
    src: { net: `title: Transitoire RL
V1 battery 5V @0,400
R1 resistor 100 @500,200
${L1('1000,400,90')}
GND1 ground @1200,900
V1.+ R1.1
R1.2 L1.1
L1.2 GND1
V1.- GND1
` },
    t: all({
      fr: ['Transitoire RL : le courant d\'une bobine', 'Voir qu\'une bobine s\'oppose aux variations de courant.',
        ['Constante de temps τ = L / R', 'Le courant ne saute pas dans une bobine', 'En continu établi, une bobine est un fil'], ['1 source 5 V', '1 résistance 100 Ω', '1 bobine 10 mH', '1 masse'],
        [['Prédire', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Courant final : 5 V / 100 Ω = 50 mA.'], ['Tracer', 'Simuler, sonde I L1 dans la fenêtre d\'analyse, durée 1 ms.'], ['Mesurer', 'Valeur finale 50 mA, τ ≈ 100 µs.'], ['La tension', 'Ajoutez V L1.1 : elle démarre à 5 V et tombe à 0. C\'est l\'image inverse du condensateur.']],
        'Le courant monte lentement vers 50 mA, la tension de la bobine part haut puis s\'annule.', 'Croire que le courant atteint sa valeur dès la mise sous tension.', 'Que se passe-t-il quand on coupe ? « Coupure d\'une bobine ».'],
      en: ['RL transient: the current in an inductor', 'See that an inductor opposes changes of current.',
        ['Time constant τ = L / R', 'Current cannot jump in an inductor', 'In steady DC an inductor is a wire'], ['1 × 5 V source', '1 × 100 Ω resistor', '1 × 10 mH inductor', '1 × ground'],
        [['Predict', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Final current: 5 V / 100 Ω = 50 mA.'], ['Plot', 'Simulate, probe I L1 in the analysis window, duration 1 ms.'], ['Measure', 'Final value 50 mA, τ ≈ 100 µs.'], ['The voltage', 'Add V L1.1: it starts at 5 V and falls to 0. The mirror image of the capacitor.']],
        'The current rises slowly to 50 mA, the inductor voltage starts high then vanishes.', 'Thinking the current reaches its value the instant power is applied.', 'What happens when you switch off? “Switching off a coil”.'],
      de: ['RL-Vorgang: der Strom in der Spule', 'Sehen, dass sich eine Spule Stromänderungen widersetzt.',
        ['Zeitkonstante τ = L / R', 'Der Spulenstrom kann nicht springen', 'Im eingeschwungenen Gleichstrom ist die Spule ein Draht'], ['1 × 5-V-Quelle', '1 × Widerstand 100 Ω', '1 × Spule 10 mH', '1 × Masse'],
        [['Vorhersagen', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Endstrom: 5 V / 100 Ω = 50 mA.'], ['Zeichnen', 'Simulieren, Messpunkt I L1 im Analysefenster, Dauer 1 ms.'], ['Messen', 'Endwert 50 mA, τ ≈ 100 µs.'], ['Die Spannung', 'V L1.1 hinzufügen: sie beginnt bei 5 V und fällt auf 0. Das Spiegelbild des Kondensators.']],
        'Der Strom steigt langsam auf 50 mA, die Spulenspannung beginnt hoch und verschwindet.', 'Zu glauben, der Strom sei beim Einschalten sofort da.', 'Und beim Ausschalten? „Abschalten einer Spule“.'],
      es: ['Transitorio RL: la corriente de una bobina', 'Ver que una bobina se opone a los cambios de corriente.',
        ['Constante de tiempo τ = L / R', 'La corriente no salta en una bobina', 'En continua estable la bobina es un cable'], ['1 × fuente de 5 V', '1 × resistencia de 100 Ω', '1 × bobina de 10 mH', '1 × masa'],
        [['Predecir', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Corriente final: 5 V / 100 Ω = 50 mA.'], ['Trazar', 'Simular, sonda I L1 en la ventana de análisis, duración 1 ms.'], ['Medir', 'Valor final 50 mA, τ ≈ 100 µs.'], ['La tensión', 'Añade V L1.1: empieza en 5 V y cae a 0. Es la imagen inversa del condensador.']],
        'La corriente sube despacio hasta 50 mA; la tensión de la bobina empieza alta y se anula.', 'Creer que la corriente alcanza su valor al encender.', '¿Y al cortar? «Corte de una bobina».'],
      pt: ['Transitório RL: a corrente numa bobina', 'Ver que uma bobina se opõe às variações de corrente.',
        ['Constante de tempo τ = L / R', 'A corrente não salta numa bobina', 'Em contínua estável a bobina é um fio'], ['1 × fonte de 5 V', '1 × resistência de 100 Ω', '1 × bobina de 10 mH', '1 × massa'],
        [['Prever', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Corrente final: 5 V / 100 Ω = 50 mA.'], ['Traçar', 'Simular, ponta I L1 na janela de análise, duração 1 ms.'], ['Medir', 'Valor final 50 mA, τ ≈ 100 µs.'], ['A tensão', 'Junte V L1.1: começa em 5 V e cai para 0. É a imagem inversa do condensador.']],
        'A corrente sobe devagar até 50 mA; a tensão da bobina começa alta e anula-se.', 'Pensar que a corrente chega ao valor logo ao ligar.', 'E ao desligar? «Corte de uma bobina».'],
      sw: ['Mpito wa RL: mkondo katika koili', 'Ona kwamba koili hupinga mabadiliko ya mkondo.',
        ['Kipindi cha muda τ = L / R', 'Mkondo wa koili hauruki', 'Kwenye DC tulivu koili ni waya'], ['Chanzo 1 cha 5 V', 'Kipingamizi 1 cha 100 Ω', 'Koili 1 ya 10 mH', 'Ardhi 1'],
        [['Tabiri', 'τ = L / R = 10 mH / 100 Ω = 100 µs. Mkondo wa mwisho: 5 V / 100 Ω = 50 mA.'], ['Chora', 'Iga, kipima I L1 kwenye dirisha la uchambuzi, muda 1 ms.'], ['Pima', 'Thamani ya mwisho 50 mA, τ ≈ 100 µs.'], ['Volteji', 'Ongeza V L1.1: inaanza 5 V na kushuka hadi 0. Ni kinyume cha kapasita.']],
        'Mkondo unapanda polepole hadi 50 mA; volteji ya koili inaanza juu kisha inatoweka.', 'Kudhani mkondo unafika thamani yake mara unapowasha.', 'Na ukikata? “Kukata koili”.'],
      ar: ['العبور RL: تيار الملف', 'أن ترى أن الملف يقاوم تغيّر التيار.',
        ['ثابت الزمن τ = L / R', 'التيار لا يقفز في الملف', 'في التيار المستمر المستقر يصبح الملف سلكًا'], ['مصدر 5 V', 'مقاومة 100 Ω', 'ملف 10 mH', 'أرضي'],
        [['توقّع', 'τ = L / R = 10 mH / 100 Ω = 100 µs. التيار النهائي: 5 V / 100 Ω = 50 mA.'], ['ارسم', 'محاكاة، المسبار I L1 في نافذة التحليل، المدة 1 ms.'], ['قِس', 'القيمة النهائية 50 mA و τ ≈ 100 µs.'], ['الجهد', 'أضف V L1.1: يبدأ عند 5 V وينزل إلى 0. إنه عكس المكثف.']],
        'يصعد التيار ببطء إلى 50 mA، ويبدأ جهد الملف مرتفعًا ثم ينعدم.', 'الظن أن التيار يبلغ قيمته لحظة التشغيل.', 'وماذا عند القطع؟ «قطع الملف».'],
    }),
  },
  {
    id: 'tr-rlc', cat: 'analog', level: 3, min: 30,
    src: { net: `title: Transitoire RLC
V1 battery 5V @0,400
R1 resistor 20 @400,200
${L1('900,200')}
C1 capacitor 1u @1400,400,90
GND1 ground @1600,900
V1.+ R1.1
R1.2 L1.1
L1.2 C1.1
C1.2 GND1
V1.- GND1
` },
    t: all({
      fr: ['Transitoire RLC : oscillation et amortissement', 'Comprendre pourquoi un front peut dépasser la tension d\'alimentation puis osciller.',
        ['Fréquence propre f = 1 / (2π√(LC))', 'Amortissement et dépassement', 'Amortissement critique R = 2√(L/C)'], ['1 source 5 V', '1 résistance 20 Ω', '1 bobine 10 mH', '1 condensateur 1 µF', '1 masse'],
        [['Prédire', 'f ≈ 1590 Hz. Avec R = 20 Ω, très peu amorti : la tension va presque doubler.'], ['Tracer', 'Sonde C1.1, durée 8 ms.'], ['Mesurer', 'Dépassement ≈ 73 % (crête 8,6 V avec une source de 5 V), oscillation ≈ 1,58 kHz.'], ['Amortir', 'Mettez R1 à 200 (amortissement critique) : plus aucun dépassement. À 1k : montée lente.']],
        'Des oscillations qui s\'éteignent autour de 5 V.', 'Oublier que la crête dépasse l\'alimentation : un composant prévu pour 6 V peut casser.', 'Le même phénomène apparaît sur les longs fils et les pistes : d\'où les résistances série d\'amortissement.'],
      en: ['RLC transient: ringing and damping', 'Understand why an edge can exceed the supply voltage and then ring.',
        ['Natural frequency f = 1 / (2π√(LC))', 'Damping and overshoot', 'Critical damping R = 2√(L/C)'], ['1 × 5 V source', '1 × 20 Ω resistor', '1 × 10 mH inductor', '1 × 1 µF capacitor', '1 × ground'],
        [['Predict', 'f ≈ 1590 Hz. With R = 20 Ω it is barely damped: the voltage will almost double.'], ['Plot', 'Probe C1.1, duration 8 ms.'], ['Measure', 'Overshoot ≈ 73 % (8.6 V peak from a 5 V source), ringing ≈ 1.58 kHz.'], ['Damp it', 'Set R1 to 200 (critical damping): no overshoot at all. At 1k: slow rise.']],
        'Oscillations dying out around 5 V.', 'Forgetting that the peak exceeds the supply: a part rated 6 V can break.', 'The same happens on long wires and tracks: hence series damping resistors.'],
      de: ['RLC-Vorgang: Schwingen und Dämpfen', 'Verstehen, warum eine Flanke die Versorgungsspannung überschreiten und dann schwingen kann.',
        ['Eigenfrequenz f = 1 / (2π√(LC))', 'Dämpfung und Überschwingen', 'Aperiodischer Grenzfall R = 2√(L/C)'], ['1 × 5-V-Quelle', '1 × Widerstand 20 Ω', '1 × Spule 10 mH', '1 × Kondensator 1 µF', '1 × Masse'],
        [['Vorhersagen', 'f ≈ 1590 Hz. Mit R = 20 Ω kaum gedämpft: die Spannung wird sich fast verdoppeln.'], ['Zeichnen', 'Messpunkt C1.1, Dauer 8 ms.'], ['Messen', 'Überschwingen ≈ 73 % (8,6 V Spitze bei 5 V Quelle), Schwingung ≈ 1,58 kHz.'], ['Dämpfen', 'R1 auf 200 setzen (Grenzfall): kein Überschwingen mehr. Bei 1k: langsamer Anstieg.']],
        'Schwingungen, die um 5 V abklingen.', 'Vergessen, dass die Spitze über der Versorgung liegt: ein 6-V-Bauteil kann zerstört werden.', 'Dasselbe geschieht auf langen Leitungen und Bahnen: daher Serienwiderstände zur Dämpfung.'],
      es: ['Transitorio RLC: oscilación y amortiguamiento', 'Entender por qué un flanco puede superar la alimentación y después oscilar.',
        ['Frecuencia propia f = 1 / (2π√(LC))', 'Amortiguamiento y sobreimpulso', 'Amortiguamiento crítico R = 2√(L/C)'], ['1 × fuente de 5 V', '1 × resistencia de 20 Ω', '1 × bobina de 10 mH', '1 × condensador de 1 µF', '1 × masa'],
        [['Predecir', 'f ≈ 1590 Hz. Con R = 20 Ω casi no hay amortiguamiento: la tensión casi se duplicará.'], ['Trazar', 'Sonda C1.1, duración 8 ms.'], ['Medir', 'Sobreimpulso ≈ 73 % (pico de 8,6 V con fuente de 5 V), oscilación ≈ 1,58 kHz.'], ['Amortiguar', 'Pon R1 a 200 (crítico): sin sobreimpulso. Con 1k: subida lenta.']],
        'Oscilaciones que se apagan alrededor de 5 V.', 'Olvidar que el pico supera la alimentación: un componente de 6 V puede romperse.', 'Ocurre igual en cables y pistas largas: de ahí las resistencias serie.'],
      pt: ['Transitório RLC: oscilação e amortecimento', 'Perceber porque um flanco pode ultrapassar a alimentação e depois oscilar.',
        ['Frequência própria f = 1 / (2π√(LC))', 'Amortecimento e sobre-elevação', 'Amortecimento crítico R = 2√(L/C)'], ['1 × fonte de 5 V', '1 × resistência de 20 Ω', '1 × bobina de 10 mH', '1 × condensador de 1 µF', '1 × massa'],
        [['Prever', 'f ≈ 1590 Hz. Com R = 20 Ω quase não há amortecimento: a tensão quase duplica.'], ['Traçar', 'Ponta C1.1, duração 8 ms.'], ['Medir', 'Sobre-elevação ≈ 73 % (pico de 8,6 V com fonte de 5 V), oscilação ≈ 1,58 kHz.'], ['Amortecer', 'Ponha R1 a 200 (crítico): sem sobre-elevação. Com 1k: subida lenta.']],
        'Oscilações que se extinguem em torno de 5 V.', 'Esquecer que o pico passa a alimentação: um componente de 6 V pode partir.', 'O mesmo acontece em fios e pistas longas: daí as resistências em série.'],
      sw: ['Mpito wa RLC: mtetemo na upunguzaji', 'Elewa kwa nini ukingo unaweza kuzidi volteji ya chanzo kisha kutetema.',
        ['Masafa asilia f = 1 / (2π√(LC))', 'Upunguzaji na kupitiliza', 'Upunguzaji kamili R = 2√(L/C)'], ['Chanzo 1 cha 5 V', 'Kipingamizi 1 cha 20 Ω', 'Koili 1 ya 10 mH', 'Kapasita 1 ya 1 µF', 'Ardhi 1'],
        [['Tabiri', 'f ≈ 1590 Hz. Kwa R = 20 Ω upunguzaji ni mdogo: volteji itakaribia kuwa mara mbili.'], ['Chora', 'Kipima C1.1, muda 8 ms.'], ['Pima', 'Kupitiliza ≈ 73 % (kilele 8.6 V kutoka chanzo cha 5 V), mtetemo ≈ 1.58 kHz.'], ['Punguza', 'Weka R1 kuwa 200: hakuna kupitiliza. Kwa 1k: kupanda polepole.']],
        'Mitetemo inayofifia kuzunguka 5 V.', 'Kusahau kwamba kilele kinazidi chanzo: kifaa cha 6 V kinaweza kuharibika.', 'Hutokea pia kwenye waya na njia ndefu: ndiyo sababu ya vipingamizi vya mfululizo.'],
      ar: ['العبور RLC: التذبذب والإخماد', 'أن تفهم لماذا قد تتجاوز الجبهة جهد التغذية ثم تتذبذب.',
        ['التردد الذاتي f = 1 / (2π√(LC))', 'الإخماد وتجاوز القمة', 'الإخماد الحرج R = 2√(L/C)'], ['مصدر 5 V', 'مقاومة 20 Ω', 'ملف 10 mH', 'مكثف 1 µF', 'أرضي'],
        [['توقّع', 'f ≈ 1590 Hz. مع R = 20 Ω الإخماد ضعيف جدًا: سيكاد الجهد يتضاعف.'], ['ارسم', 'المسبار C1.1، المدة 8 ms.'], ['قِس', 'تجاوز القمة ≈ 73 % (ذروة 8.6 V من مصدر 5 V)، والتذبذب ≈ 1.58 kHz.'], ['أخمِد', 'اجعل R1 تساوي 200 (حرج): لا تجاوز. وعند 1k: صعود بطيء.']],
        'تذبذبات تتلاشى حول 5 V.', 'نسيان أن الذروة تتجاوز التغذية: قد يتلف عنصر مقنّن على 6 V.', 'يحدث الأمر نفسه في الأسلاك والمسارات الطويلة: لذا توضع مقاومات على التوالي.'],
    }),
  },
  {
    id: 'tr-coil', cat: 'analog', level: 3, min: 35,
    src: { net: `title: Coupure d'une bobine
V1 battery 12V @0,400
SW1 button @300,200
R1 resistor 100 @900,200
${L1('1400,400,90')}
C1 capacitor 1n @600,400,90
GND1 ground @1600,900
V1.+ SW1.1
SW1.2 R1.1
R1.2 L1.1
L1.2 GND1
C1.1 SW1.2
C1.2 GND1
V1.- GND1
` },
    t: all({
      fr: ['Surtension à la coupure d\'une bobine', 'Voir la pointe de tension d\'un relais ou d\'un moteur qu\'on coupe, et la supprimer.',
        ['Énergie stockée ½ L I²', 'Diode de roue libre', 'TVS et réseau RC (snubber)'], ['1 source 12 V', '1 bouton', '1 bobine 10 mH (et sa résistance 100 Ω)', '1 condensateur parasite 1 nF', '1 masse'],
        [['Tracer sans protection', 'Sonde R1.1 et I L1. Durée 1 ms, appui à 0, relâche à 0,5 ms.'], ['Lire la pointe', 'Le minimum dépasse −300 V avec une alimentation de 12 V : de quoi détruire un transistor.'], ['Diode de roue libre', 'Ajoutez une diode : cathode sur R1.1, anode à la masse. La pointe tombe à environ −0,8 V, mais le courant met plus longtemps à s\'éteindre.'], ['Comparer', 'Remplacez la diode par une TVS du catalogue ou par R 1k + C 100n en série vers la masse : la pointe et la durée changent.']],
        'Sans protection, une pointe négative de plusieurs centaines de volts ; avec la diode, moins de 1 V.', 'Diode à l\'envers : elle court-circuite l\'alimentation dès qu\'on appuie.', 'Pour les parasites venus de l\'extérieur : « Impulsion et diode TVS ».'],
      en: ['Voltage spike when switching off a coil', 'See the spike made by a relay or motor being switched off, and remove it.',
        ['Stored energy ½ L I²', 'Flyback diode', 'TVS and RC snubber'], ['1 × 12 V source', '1 × button', '1 × 10 mH coil (and its 100 Ω resistance)', '1 × 1 nF stray capacitor', '1 × ground'],
        [['Plot unprotected', 'Probes R1.1 and I L1. Duration 1 ms, press at 0, release at 0.5 ms.'], ['Read the spike', 'The minimum goes beyond −300 V from a 12 V supply: enough to destroy a transistor.'], ['Flyback diode', 'Add a diode: cathode on R1.1, anode to ground. The spike drops to about −0.8 V, but the current takes longer to die.'], ['Compare', 'Replace the diode with a catalogue TVS, or with 1k + 100n in series to ground: spike and duration change.']],
        'Unprotected, a negative spike of several hundred volts; with the diode, under 1 V.', 'Diode reversed: it shorts the supply as soon as you press.', 'For disturbances coming from outside: “Pulse and TVS diode”.'],
      de: ['Spannungsspitze beim Abschalten einer Spule', 'Die Spitze eines abgeschalteten Relais oder Motors sehen und beseitigen.',
        ['Gespeicherte Energie ½ L I²', 'Freilaufdiode', 'TVS und RC-Glied (Snubber)'], ['1 × 12-V-Quelle', '1 × Taster', '1 × Spule 10 mH (mit 100 Ω Widerstand)', '1 × parasitärer Kondensator 1 nF', '1 × Masse'],
        [['Ohne Schutz zeichnen', 'Messpunkte R1.1 und I L1. Dauer 1 ms, drücken bei 0, loslassen bei 0,5 ms.'], ['Spitze ablesen', 'Das Minimum liegt unter −300 V bei 12 V Versorgung: genug, um einen Transistor zu zerstören.'], ['Freilaufdiode', 'Diode einfügen: Kathode an R1.1, Anode an Masse. Die Spitze sinkt auf etwa −0,8 V, der Strom klingt aber langsamer ab.'], ['Vergleichen', 'Diode durch eine TVS aus dem Katalog oder durch 1k + 100n in Reihe nach Masse ersetzen: Spitze und Dauer ändern sich.']],
        'Ungeschützt eine negative Spitze von mehreren hundert Volt; mit Diode unter 1 V.', 'Diode verkehrt herum: beim Drücken Kurzschluss der Versorgung.', 'Für Störungen von außen: „Impuls und TVS-Diode“.'],
      es: ['Sobretensión al cortar una bobina', 'Ver el pico de un relé o motor al cortarlo, y eliminarlo.',
        ['Energía almacenada ½ L I²', 'Diodo de libre circulación', 'TVS y red RC (snubber)'], ['1 × fuente de 12 V', '1 × pulsador', '1 × bobina de 10 mH (y su resistencia de 100 Ω)', '1 × condensador parásito de 1 nF', '1 × masa'],
        [['Trazar sin protección', 'Sondas R1.1 e I L1. Duración 1 ms, pulsar en 0, soltar en 0,5 ms.'], ['Leer el pico', 'El mínimo pasa de −300 V con 12 V de alimentación: suficiente para destruir un transistor.'], ['Diodo de libre circulación', 'Añade un diodo: cátodo en R1.1, ánodo a masa. El pico baja a unos −0,8 V, pero la corriente tarda más en apagarse.'], ['Comparar', 'Cambia el diodo por una TVS del catálogo o por 1k + 100n en serie a masa: cambian el pico y la duración.']],
        'Sin protección, un pico negativo de cientos de voltios; con el diodo, menos de 1 V.', 'Diodo al revés: cortocircuita la alimentación al pulsar.', 'Para perturbaciones externas: «Impulso y diodo TVS».'],
      pt: ['Sobretensão ao cortar uma bobina', 'Ver o pico de um relé ou motor quando se desliga, e eliminá-lo.',
        ['Energia armazenada ½ L I²', 'Díodo de roda livre', 'TVS e rede RC (snubber)'], ['1 × fonte de 12 V', '1 × botão', '1 × bobina de 10 mH (e a sua resistência de 100 Ω)', '1 × condensador parasita de 1 nF', '1 × massa'],
        [['Traçar sem proteção', 'Pontas R1.1 e I L1. Duração 1 ms, premir em 0, soltar em 0,5 ms.'], ['Ler o pico', 'O mínimo passa de −300 V com 12 V de alimentação: o bastante para destruir um transístor.'], ['Díodo de roda livre', 'Junte um díodo: cátodo em R1.1, ânodo à massa. O pico desce para cerca de −0,8 V, mas a corrente demora mais a extinguir-se.'], ['Comparar', 'Troque o díodo por uma TVS do catálogo ou por 1k + 100n em série à massa: pico e duração mudam.']],
        'Sem proteção, um pico negativo de centenas de volts; com o díodo, menos de 1 V.', 'Díodo ao contrário: curto-circuita a alimentação ao premir.', 'Para perturbações externas: «Impulso e díodo TVS».'],
      sw: ['Mshtuko wa volteji unapokata koili', 'Ona mshtuko wa relei au mota inapozimwa, na uondoe.',
        ['Nishati iliyohifadhiwa ½ L I²', 'Diodi ya kinga (flyback)', 'TVS na mtandao wa RC (snubber)'], ['Chanzo 1 cha 12 V', 'Kitufe 1', 'Koili 1 ya 10 mH (na upinzani wa 100 Ω)', 'Kapasita 1 ya 1 nF', 'Ardhi 1'],
        [['Chora bila kinga', 'Vipima R1.1 na I L1. Muda 1 ms, bonyeza 0, achia 0.5 ms.'], ['Soma mshtuko', 'Kima cha chini kinapita −300 V kwa chanzo cha 12 V: kinatosha kuharibu transista.'], ['Diodi ya kinga', 'Ongeza diodi: kathodi kwenye R1.1, anodi kwenye ardhi. Mshtuko unashuka hadi takriban −0.8 V, lakini mkondo unachukua muda zaidi kuisha.'], ['Linganisha', 'Badilisha diodi kwa TVS ya katalogi au 1k + 100n mfululizo hadi ardhi: mshtuko na muda hubadilika.']],
        'Bila kinga, mshtuko hasi wa mamia ya volti; na diodi, chini ya 1 V.', 'Diodi ikiwa kinyume: inafupisha chanzo ukibonyeza.', 'Kwa usumbufu wa nje: “Msukumo na diodi ya TVS”.'],
      ar: ['ارتفاع الجهد عند قطع ملف', 'أن ترى نبضة المرحّل أو المحرك عند فصله، وأن تزيلها.',
        ['الطاقة المخزنة ½ L I²', 'دايود التفريغ الحر', 'دايود TVS ودارة RC (snubber)'], ['مصدر 12 V', 'زر', 'ملف 10 mH (ومقاومته 100 Ω)', 'مكثف طفيلي 1 nF', 'أرضي'],
        [['ارسم دون حماية', 'المسباران R1.1 و I L1. المدة 1 ms، الضغط عند 0 والتحرير عند 0.5 ms.'], ['اقرأ النبضة', 'ينزل الحد الأدنى تحت −300 V مع تغذية 12 V: يكفي لإتلاف ترانزستور.'], ['دايود التفريغ', 'أضف دايودًا: المهبط على R1.1 والمصعد إلى الأرضي. تنخفض النبضة إلى نحو −0.8 V لكن التيار يتلاشى ببطء أكبر.'], ['قارن', 'استبدل الدايود بـ TVS من الفهرس أو بـ 1k + 100n على التوالي إلى الأرضي: تتغير النبضة ومدتها.']],
        'دون حماية نبضة سالبة بمئات الفولتات؛ ومع الدايود أقل من 1 V.', 'الدايود المعكوس يقصر دارة التغذية عند الضغط.', 'للتشويش القادم من الخارج: «النبضة ودايود TVS».'],
    }),
  },
  {
    id: 'tr-surge', cat: 'analog', level: 3, min: 30,
    src: { net: `title: Impulsion et diode TVS
V1 battery 100V^1u/50u @0,400
R1 resistor 47 @500,200
D1 ${TVS} 12V pn=TVS-UNI pins=A|K sym=tvs @900,400,270
R2 resistor 1k @1400,400,90
GND1 ground @1600,900
V1.+ R1.1
R1.2 D1.2
D1.2 R2.1
D1.1 GND1
R2.2 GND1
V1.- GND1
` },
    t: all({
      fr: ['Impulsion et diode TVS : protéger une entrée', 'Voir comment une TVS écrête une surtension arrivant par un câble.',
        ['Impulsion double exponentielle (montée, descente)', 'Écrêtage', 'Résistance série'], ['1 source d\'impulsion 100 V (1 µs / 50 µs)', '1 résistance 47 Ω', '1 diode TVS 12 V', '1 charge 1 kΩ', '1 masse'],
        [['La source', 'La valeur « 100V^1u/50u » décrit une impulsion de 100 V : montée 1 µs, descente 50 µs. C\'est un modèle pédagogique, pas l\'essai normalisé (CEI 61000-4-5).'], ['Tracer', 'Sondes V1.+, R2.1 et I D1, durée 0,2 ms.'], ['Sans la TVS', 'Supprimez D1 : la charge reçoit environ 95 V. Annulez : elle reste vers 12 V.'], ['Modifier', 'Passez R1 à 10 : la TVS doit absorber bien plus de courant.']],
        'La source monte à 100 V mais la charge reste près de 12 V ; le courant part dans la TVS.', 'Une TVS dont la tension est inférieure à celle du signal utile l\'écrase en permanence. Une TVS réelle écrête un peu au-dessus de sa tension de blocage.', 'Guide CEM : placer la TVS au connecteur, avec une piste de masse très courte.'],
      en: ['Pulse and TVS diode: protecting an input', 'See how a TVS clips a surge coming in through a cable.',
        ['Double exponential pulse (rise, decay)', 'Clamping', 'Series resistance'], ['1 × 100 V pulse source (1 µs / 50 µs)', '1 × 47 Ω resistor', '1 × 12 V TVS diode', '1 × 1 kΩ load', '1 × ground'],
        [['The source', 'The value “100V^1u/50u” describes a 100 V pulse: 1 µs rise, 50 µs decay. A teaching model, not the standard test (IEC 61000-4-5).'], ['Plot', 'Probes V1.+, R2.1 and I D1, duration 0.2 ms.'], ['Without the TVS', 'Delete D1: the load gets about 95 V. Undo: it stays near 12 V.'], ['Modify', 'Set R1 to 10: the TVS must absorb far more current.']],
        'The source reaches 100 V but the load stays near 12 V; the current goes into the TVS.', 'A TVS rated below the wanted signal clips it all the time. A real TVS clamps somewhat above its standoff voltage.', 'EMC guide: put the TVS at the connector, with a very short ground track.'],
      de: ['Impuls und TVS-Diode: einen Eingang schützen', 'Sehen, wie eine TVS eine über ein Kabel kommende Überspannung begrenzt.',
        ['Doppelexponentieller Impuls (Anstieg, Abfall)', 'Begrenzung', 'Serienwiderstand'], ['1 × Impulsquelle 100 V (1 µs / 50 µs)', '1 × Widerstand 47 Ω', '1 × TVS-Diode 12 V', '1 × Last 1 kΩ', '1 × Masse'],
        [['Die Quelle', 'Der Wert „100V^1u/50u“ beschreibt einen 100-V-Impuls: 1 µs Anstieg, 50 µs Abfall. Ein Lehrmodell, nicht die Normprüfung (IEC 61000-4-5).'], ['Zeichnen', 'Messpunkte V1.+, R2.1 und I D1, Dauer 0,2 ms.'], ['Ohne TVS', 'D1 löschen: die Last bekommt etwa 95 V. Rückgängig: sie bleibt bei rund 12 V.'], ['Ändern', 'R1 auf 10 setzen: die TVS muss viel mehr Strom aufnehmen.']],
        'Die Quelle erreicht 100 V, die Last bleibt bei etwa 12 V; der Strom fließt in die TVS.', 'Eine TVS unter der Nutzspannung begrenzt dauernd. Eine echte TVS klemmt etwas oberhalb ihrer Sperrspannung.', 'EMV-Leitfaden: TVS am Stecker, mit sehr kurzer Massebahn.'],
      es: ['Impulso y diodo TVS: proteger una entrada', 'Ver cómo una TVS recorta una sobretensión que llega por un cable.',
        ['Impulso doble exponencial (subida, bajada)', 'Recorte', 'Resistencia serie'], ['1 × fuente de impulso 100 V (1 µs / 50 µs)', '1 × resistencia de 47 Ω', '1 × diodo TVS de 12 V', '1 × carga de 1 kΩ', '1 × masa'],
        [['La fuente', 'El valor «100V^1u/50u» describe un impulso de 100 V: subida 1 µs, bajada 50 µs. Es un modelo didáctico, no el ensayo normalizado (CEI 61000-4-5).'], ['Trazar', 'Sondas V1.+, R2.1 e I D1, duración 0,2 ms.'], ['Sin la TVS', 'Elimina D1: la carga recibe unos 95 V. Deshaz: se queda cerca de 12 V.'], ['Modificar', 'Pon R1 a 10: la TVS debe absorber mucha más corriente.']],
        'La fuente llega a 100 V pero la carga se queda cerca de 12 V; la corriente va a la TVS.', 'Una TVS por debajo de la señal útil la recorta siempre. Una TVS real limita algo por encima de su tensión de bloqueo.', 'Guía CEM: la TVS en el conector, con pista de masa muy corta.'],
      pt: ['Impulso e díodo TVS: proteger uma entrada', 'Ver como uma TVS corta uma sobretensão que chega por um cabo.',
        ['Impulso dupla exponencial (subida, descida)', 'Limitação', 'Resistência em série'], ['1 × fonte de impulso 100 V (1 µs / 50 µs)', '1 × resistência de 47 Ω', '1 × díodo TVS de 12 V', '1 × carga de 1 kΩ', '1 × massa'],
        [['A fonte', 'O valor «100V^1u/50u» descreve um impulso de 100 V: subida 1 µs, descida 50 µs. É um modelo didático, não o ensaio normalizado (IEC 61000-4-5).'], ['Traçar', 'Pontas V1.+, R2.1 e I D1, duração 0,2 ms.'], ['Sem a TVS', 'Elimine D1: a carga recebe cerca de 95 V. Anule: fica perto de 12 V.'], ['Modificar', 'Ponha R1 a 10: a TVS tem de absorver muito mais corrente.']],
        'A fonte chega a 100 V mas a carga fica perto de 12 V; a corrente vai para a TVS.', 'Uma TVS abaixo do sinal útil corta-o sempre. Uma TVS real limita um pouco acima da tensão de bloqueio.', 'Guia CEM: a TVS no conector, com pista de massa muito curta.'],
      sw: ['Msukumo na diodi ya TVS: kulinda ingizo', 'Ona jinsi TVS inavyokata mshtuko unaoingia kupitia kebo.',
        ['Msukumo wenye kupanda na kushuka', 'Kukata kilele', 'Kipingamizi cha mfululizo'], ['Chanzo 1 cha msukumo 100 V (1 µs / 50 µs)', 'Kipingamizi 1 cha 47 Ω', 'Diodi 1 ya TVS ya 12 V', 'Mzigo 1 wa 1 kΩ', 'Ardhi 1'],
        [['Chanzo', 'Thamani “100V^1u/50u” ni msukumo wa 100 V: kupanda 1 µs, kushuka 50 µs. Ni mfano wa kufundishia, si jaribio la kiwango (IEC 61000-4-5).'], ['Chora', 'Vipima V1.+, R2.1 na I D1, muda 0.2 ms.'], ['Bila TVS', 'Futa D1: mzigo unapata takriban 95 V. Tendua: unabaki karibu 12 V.'], ['Badilisha', 'Weka R1 kuwa 10: TVS lazima imeze mkondo mwingi zaidi.']],
        'Chanzo kinafika 100 V lakini mzigo unabaki karibu 12 V; mkondo unaingia kwenye TVS.', 'TVS yenye volteji chini ya ishara inayotakiwa huikata kila wakati. TVS halisi hukata juu kidogo ya volteji yake ya kuzuia.', 'Mwongozo wa CEM: weka TVS kwenye kiunganishi, njia ya ardhi iwe fupi sana.'],
      ar: ['النبضة ودايود TVS: حماية مدخل', 'أن ترى كيف يقصّ دايود TVS ارتفاعًا في الجهد قادمًا عبر كابل.',
        ['نبضة أسية مزدوجة (صعود وهبوط)', 'القصّ', 'مقاومة على التوالي'], ['مصدر نبضة 100 V (1 µs / 50 µs)', 'مقاومة 47 Ω', 'دايود TVS بجهد 12 V', 'حمل 1 kΩ', 'أرضي'],
        [['المصدر', 'القيمة «100V^1u/50u» تصف نبضة 100 V: صعود 1 µs وهبوط 50 µs. نموذج تعليمي وليس اختبار المعيار (IEC 61000-4-5).'], ['ارسم', 'المسابر V1.+ و R2.1 و I D1، المدة 0.2 ms.'], ['دون TVS', 'احذف D1: يصل الحمل نحو 95 V. تراجع: يبقى قرب 12 V.'], ['عدّل', 'اجعل R1 تساوي 10: على TVS أن يمتص تيارًا أكبر بكثير.']],
        'يبلغ المصدر 100 V لكن الحمل يبقى قرب 12 V، ويمر التيار في TVS.', 'دايود TVS بجهد أقل من الإشارة المفيدة يقصّها دائمًا. والدايود الحقيقي يقصّ فوق جهد الحجز بقليل.', 'دليل CEM: ضع TVS عند الموصل بمسار أرضي قصير جدًا.'],
    }),
  },
];
