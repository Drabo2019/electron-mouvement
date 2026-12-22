// Mission « Le régulateur » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsFer.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const REG_L: Record<string, Record<string, MissionL>> = {
  en: { regul: { goal: 'Discover the linear regulator: it delivers a fixed 5 V even when the input voltage changes.', steps: [
    ['Add a 5 V regulator from the catalogue (search “L7805”).', 'The “＋ parts” drawer opens the catalogue; its pins are IN (input), GND (ground) and OUT (output).'],
    ['Put it in the path: delete the wire between battery + and R1, connect battery + → IN, OUT → R1 and GND → ground. The output gives 5 V.', 'Tap the wire, then “Delete”. Run the simulation: the voltage is 9 V at the input and 5 V at the output.'],
    ['Add 330 nF between IN and ground, and 100 nF between OUT and ground.', 'The datasheet asks for them: they keep the regulator from oscillating and absorb current surges. For EMC, solder them as close as possible to its pins, with a short ground return.'],
    ['Set the battery to 12 V: the output stays at 5 V and the LED does not change.', 'Double-tap the battery. The extra 7 V is turned into heat by the regulator. Conversely, below about 7 V it can no longer hold 5 V: it needs 2 V of headroom.'],
    ],
    quiz: { q: 'A 7805 fed with 12 V delivers 0.5 A. How much power does it dissipate as heat?', options: ['3.5 W: it needs a heatsink', '0 W: it only regulates', '0.5 W: it stays cold'], why: 'A linear regulator burns off the difference: (12 V − 5 V) × 0.5 A = 3.5 W. Without a heatsink, a TO-220 package would in theory exceed 200 °C and shuts itself down. When the difference or the current is large, a switching regulator is preferred: far more efficient but noisier.' } } },
  de: { regul: { goal: 'Lernen Sie den Linearregler kennen: Er liefert feste 5 V, auch wenn sich die Eingangsspannung ändert.', steps: [
    ['Fügen Sie einen 5-V-Regler aus dem Katalog hinzu (suchen Sie „L7805“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog; seine Pins sind IN (Eingang), GND (Masse) und OUT (Ausgang).'],
    ['Schalten Sie ihn dazwischen: Löschen Sie den Draht zwischen Batterie + und R1, verbinden Sie Batterie + → IN, OUT → R1 und GND → Masse. Am Ausgang liegen 5 V.', 'Tippen Sie den Draht an, dann „Löschen“. Simulation starten: am Eingang 9 V, am Ausgang 5 V.'],
    ['Fügen Sie 330 nF zwischen IN und Masse sowie 100 nF zwischen OUT und Masse ein.', 'Das Datenblatt verlangt sie: Sie verhindern, dass der Regler schwingt, und fangen Stromspitzen ab. Für die EMV so nah wie möglich an seine Pins löten, mit kurzem Masserückweg.'],
    ['Stellen Sie die Batterie auf 12 V: Der Ausgang bleibt bei 5 V und die LED ändert sich nicht.', 'Doppeltippen Sie die Batterie. Die überschüssigen 7 V macht der Regler zu Wärme. Unter etwa 7 V kann er die 5 V dagegen nicht mehr halten: Er braucht 2 V Reserve.'],
    ],
    quiz: { q: 'Ein 7805 an 12 V liefert 0,5 A. Wie viel Leistung setzt er in Wärme um?', options: ['3,5 W: er braucht einen Kühlkörper', '0 W: er regelt nur', '0,5 W: er bleibt kalt'], why: 'Ein Linearregler verheizt die Differenz: (12 V − 5 V) × 0,5 A = 3,5 W. Ohne Kühlkörper würde ein TO-220 rechnerisch über 200 °C heiß und schaltet ab. Bei großer Differenz oder großem Strom nimmt man lieber einen Schaltregler: viel effizienter, aber störungsreicher.' } } },
  ar: { regul: { goal: 'اكتشف المنظم الخطي: يعطي جهدًا ثابتًا 5 V حتى عندما يتغير جهد الدخل.', steps: [
    ['أضف منظم 5 V من الكتالوج (ابحث عن «L7805»).', 'يفتح الدرج «＋ قطع» الكتالوج؛ أطرافه IN (الدخل) و GND (الأرضي) و OUT (الخرج).'],
    ['أدخله في الدارة: احذف السلك بين + البطارية و R1، ثم صِل + البطارية ← IN، و OUT ← R1، و GND ← الأرضي. يعطي الخرج 5 V.', 'المس السلك ثم «حذف». شغّل المحاكاة: 9 V في الدخل و 5 V في الخرج.'],
    ['أضف 330 nF بين IN والأرضي، و 100 nF بين OUT والأرضي.', 'تطلبهما ورقة البيانات: يمنعان تذبذب المنظم ويمتصان اندفاعات التيار. للتوافق الكهرومغناطيسي الحمهما أقرب ما يمكن إلى أطرافه، مع رجوع أرضي قصير.'],
    ['اضبط البطارية على 12 V: يبقى الخرج 5 V ولا تتغير الـ LED.', 'المس البطارية مرتين. يحوّل المنظم الـ 7 V الزائدة إلى حرارة. وبالعكس، تحت نحو 7 V لا يستطيع الحفاظ على 5 V: يحتاج إلى هامش 2 V.'],
    ],
    quiz: { q: 'منظم 7805 يتغذى بـ 12 V ويعطي 0.5 A. كم من القدرة يبددها حرارة؟', options: ['3.5 W: يحتاج إلى مشتت حراري', '0 W: هو ينظم فقط', '0.5 W: يبقى باردًا'], why: 'المنظم الخطي يحرق الفرق: (12 V − 5 V) × 0.5 A = 3.5 W. دون مشتت يتجاوز غلاف TO-220 نظريًا 200 °C فيدخل في الحماية. عندما يكون الفرق أو التيار كبيرًا يُفضَّل منظم تبديلي، أكفأ بكثير لكنه أكثر تشويشًا.' } } },
  pt: { regul: { goal: 'Descubra o regulador linear: fornece 5 V fixos mesmo quando a tensão de entrada muda.', steps: [
    ['Adicione um regulador de 5 V do catálogo (procure “L7805”).', 'A gaveta “＋ peças” abre o catálogo; os pinos são IN (entrada), GND (massa) e OUT (saída).'],
    ['Intercale-o: elimine o fio entre pilha + e R1, ligue pilha + → IN, OUT → R1 e GND → massa. A saída dá 5 V.', 'Toque no fio e depois em “Eliminar”. Inicie a simulação: 9 V à entrada e 5 V à saída.'],
    ['Adicione 330 nF entre IN e a massa, e 100 nF entre OUT e a massa.', 'A ficha técnica pede-os: evitam que o regulador oscile e absorvem os picos de corrente. Em CEM, solde-os o mais perto possível dos pinos, com um retorno de massa curto.'],
    ['Passe a pilha para 12 V: a saída continua em 5 V e o LED não muda.', 'Toque duas vezes na pilha. Os 7 V a mais são transformados em calor pelo regulador. Pelo contrário, abaixo de cerca de 7 V já não consegue manter os 5 V: precisa de 2 V de margem.'],
    ],
    quiz: { q: 'Um 7805 alimentado a 12 V fornece 0,5 A. Que potência dissipa em calor?', options: ['3,5 W: precisa de um dissipador', '0 W: apenas regula', '0,5 W: fica frio'], why: 'Um regulador linear queima a diferença: (12 V − 5 V) × 0,5 A = 3,5 W. Sem dissipador, um encapsulamento TO-220 ultrapassaria em teoria os 200 °C e entra em proteção. Quando a diferença ou a corrente é grande, prefere-se um regulador comutado, muito mais eficiente mas mais ruidoso.' } } },
  sw: { regul: { goal: 'Ijue kidhibiti volteji cha mstari: kinatoa 5 V thabiti hata volteji ya ingizo ikibadilika.', steps: [
    ['Ongeza kidhibiti cha 5 V kutoka katalogi (tafuta “L7805”).', 'Droo ya “＋ vipuri” hufungua katalogi; pini zake ni IN (ingizo), GND (ardhi) na OUT (pato).'],
    ['Kiweke katikati: futa waya kati ya betri + na R1, unganisha betri + → IN, OUT → R1 na GND → ardhi. Pato linatoa 5 V.', 'Gusa waya kisha “Futa”. Washa uigaji: 9 V kwenye ingizo na 5 V kwenye pato.'],
    ['Ongeza 330 nF kati ya IN na ardhi, na 100 nF kati ya OUT na ardhi.', 'Karatasi ya data inazitaka: huzuia kidhibiti kutetemeka na hunyonya mipigo ya mkondo. Kwa CEM, ziuze karibu iwezekanavyo na pini zake, na njia fupi ya kurudi ardhini.'],
    ['Weka betri kwenye 12 V: pato linabaki 5 V na LED haibadiliki.', 'Gusa betri mara mbili. Kidhibiti hugeuza 7 V za ziada kuwa joto. Kinyume chake, chini ya takriban 7 V hakiwezi kushikilia 5 V: kinahitaji ziada ya 2 V.'],
    ],
    quiz: { q: 'Kidhibiti 7805 kinachopewa 12 V kinatoa 0.5 A. Kinapoteza nguvu kiasi gani kama joto?', options: ['3.5 W: kinahitaji kipoza joto', '0 W: kinadhibiti tu', '0.5 W: kinabaki baridi'], why: 'Kidhibiti cha mstari huchoma tofauti: (12 V − 5 V) × 0.5 A = 3.5 W. Bila kipoza joto, kifurushi cha TO-220 kingepita 200 °C kinadharia na kingejizima. Tofauti au mkondo ukiwa mkubwa, hupendelewa kidhibiti cha switching: chenye ufanisi zaidi lakini chenye kelele.' } } },
  es: { regul: { goal: 'Descubra el regulador lineal: entrega 5 V fijos aunque cambie la tensión de entrada.', steps: [
    ['Añada un regulador de 5 V del catálogo (busque “L7805”).', 'El cajón “＋ piezas” abre el catálogo; sus pines son IN (entrada), GND (masa) y OUT (salida).'],
    ['Intercálelo: borre el cable entre pila + y R1, conecte pila + → IN, OUT → R1 y GND → masa. La salida da 5 V.', 'Toque el cable y luego “Eliminar”. Inicie la simulación: 9 V en la entrada y 5 V en la salida.'],
    ['Añada 330 nF entre IN y masa, y 100 nF entre OUT y masa.', 'La hoja de datos los pide: evitan que el regulador oscile y absorben los picos de corriente. En CEM, suéldelos lo más cerca posible de sus pines, con un retorno de masa corto.'],
    ['Ponga la pila a 12 V: la salida sigue en 5 V y el LED no cambia.', 'Toque dos veces la pila. El regulador convierte en calor los 7 V sobrantes. En cambio, por debajo de unos 7 V ya no puede mantener los 5 V: necesita 2 V de margen.'],
    ],
    quiz: { q: 'Un 7805 alimentado a 12 V entrega 0,5 A. ¿Cuánta potencia disipa en calor?', options: ['3,5 W: necesita un disipador', '0 W: solo regula', '0,5 W: se mantiene frío'], why: 'Un regulador lineal quema la diferencia: (12 V − 5 V) × 0,5 A = 3,5 W. Sin disipador, un encapsulado TO-220 superaría en teoría los 200 °C y entra en protección. Cuando la diferencia o la corriente es grande se prefiere un regulador conmutado, mucho más eficiente pero más ruidoso.' } } },
};

export const REG_START: Record<string, Record<string, Start>> = {
  en: { regul: ['Mission: the regulator', 'The LED stands for a circuit that must receive 5 V. The battery gives 9 V: an L7805 regulator will go in between.'] },
  de: { regul: ['Mission: der Spannungsregler', 'Die LED steht für eine Schaltung, die 5 V braucht. Die Batterie liefert 9 V: Ein L7805 kommt dazwischen.'] },
  ar: { regul: ['مهمة: منظم الجهد', 'تمثل الـ LED دارة يجب أن تتلقى 5 V. تعطي البطارية 9 V: سيوضع بينهما منظم L7805.'] },
  pt: { regul: ['Missão: o regulador de tensão', 'O LED representa um circuito que tem de receber 5 V. A pilha dá 9 V: um regulador L7805 vai ficar no meio.'] },
  sw: { regul: ['Misheni: kidhibiti volteji', 'LED inawakilisha saketi inayopaswa kupokea 5 V. Betri inatoa 9 V: kidhibiti L7805 kitawekwa katikati.'] },
  es: { regul: ['Misión: el regulador de tensión', 'El LED representa un circuito que debe recibir 5 V. La pila da 9 V: un regulador L7805 irá en medio.'] },
};
