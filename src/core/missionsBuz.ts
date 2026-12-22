// Mission « Le buzzer actif » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const BUZ_L: Record<string, Record<string, MissionL>> = {
  en: { buzzer: { goal: 'Discover the active buzzer: it has its own oscillator, so plain DC voltage is enough to make it beep.', steps: [
    ['Add an active buzzer from the catalogue (search “BUZZER-ACTIVE”).', 'The “＋ parts” drawer opens the catalogue. Take the active buzzer, not the passive piezo of the palette: that one stays silent on DC.'],
    ['Connect its + to the battery + and its − to ground, then start the simulation: it beeps.', 'To connect two pins, tap the first, then the second. A buzzer is polarised: swapped, it stays silent.'],
    ['Add a button and place it between the battery + and the buzzer +: it beeps only while you press.', 'Delete the wire between battery + and buzzer + (tap it, then “Delete”), then go through the button.']],
    quiz: { q: 'What is the difference between an active and a passive buzzer?', options: ['the active one has its own oscillator: DC is enough', 'the active one has no polarity', 'the passive one is louder'], why: 'An active buzzer beeps at one fixed note as soon as it is powered. A passive one is only a membrane: a program must send it a signal, and can then choose the note.' } } },
  de: { buzzer: { goal: 'Lernen Sie den aktiven Summer kennen: Er hat seinen eigenen Oszillator, Gleichspannung genügt, damit er piept.', steps: [
    ['Fügen Sie einen aktiven Summer aus dem Katalog hinzu (suchen Sie „BUZZER-ACTIVE“).', 'Die Schublade „＋ Bauteile“ öffnet den Katalog. Nehmen Sie den aktiven Summer, nicht den passiven Piezo der Palette: Der bleibt an Gleichspannung stumm.'],
    ['Verbinden Sie sein + mit dem + der Batterie und sein − mit Masse, dann starten Sie die Simulation: Er piept.', 'Um zwei Pins zu verbinden, tippen Sie erst den einen, dann den anderen an. Ein Summer ist gepolt: Vertauscht bleibt er stumm.'],
    ['Fügen Sie einen Taster hinzu und setzen Sie ihn zwischen Batterie + und Summer +: Er piept nur, solange Sie drücken.', 'Löschen Sie den Draht zwischen Batterie + und Summer + (antippen, dann „Löschen“) und führen Sie den Strom über den Taster.']],
    quiz: { q: 'Was unterscheidet einen aktiven von einem passiven Summer?', options: ['der aktive hat einen eigenen Oszillator: Gleichspannung genügt', 'der aktive hat keine Polarität', 'der passive ist lauter'], why: 'Ein aktiver Summer piept mit einem festen Ton, sobald er versorgt wird. Ein passiver ist nur eine Membran: Ein Programm muss ihm ein Signal senden und kann dann den Ton wählen.' } } },
  ar: { buzzer: { goal: 'اكتشف الطنان النشط: له مذبذبه الخاص، فيكفيه جهد مستمر ليصدر صوتًا.', steps: [
    ['أضف طنانًا نشطًا من الكتالوج (ابحث عن «BUZZER-ACTIVE»).', 'يفتح الدرج «＋ قطع» الكتالوج. خذ الطنان النشط، لا الطنان السلبي الموجود في اللوحة: فهو يبقى صامتًا على الجهد المستمر.'],
    ['صِل طرفه + بموجب البطارية وطرفه − بالأرضي، ثم شغّل المحاكاة: يصدر صوتًا.', 'لوصل رجلين المس الأولى ثم الثانية. للطنان قطبية: إذا عُكس بقي صامتًا.'],
    ['أضف زرًا وضعه بين موجب البطارية و + الطنان: لا يصدر صوتًا إلا أثناء الضغط.', 'احذف السلك بين موجب البطارية و + الطنان (المسه ثم «حذف»)، ثم مرّ عبر الزر.']],
    quiz: { q: 'ما الفرق بين الطنان النشط والطنان السلبي؟', options: ['النشط له مذبذبه الخاص: يكفيه جهد مستمر', 'النشط ليست له قطبية', 'السلبي أعلى صوتًا'], why: 'يصدر الطنان النشط نغمة ثابتة فور تغذيته. أما السلبي فمجرد غشاء: يجب أن يرسل له برنامج إشارة، وعندها يختار النغمة.' } } },
  pt: { buzzer: { goal: 'Descubra o besouro ativo: tem o seu próprio oscilador, por isso basta tensão contínua para apitar.', steps: [
    ['Adicione um besouro ativo do catálogo (procure «BUZZER-ACTIVE»).', 'A gaveta «＋ peças» abre o catálogo. Escolha o besouro ativo, não o piezo passivo da paleta: esse fica mudo em corrente contínua.'],
    ['Ligue o + ao + da pilha e o − à massa, depois inicie a simulação: apita.', 'Para ligar dois pinos, toque no primeiro e depois no segundo. Um besouro tem polaridade: trocado, fica mudo.'],
    ['Adicione um botão e coloque-o entre o + da pilha e o + do besouro: só apita enquanto carrega.', 'Apague o fio entre o + da pilha e o + do besouro (toque nele e em «Apagar») e passe pelo botão.']],
    quiz: { q: 'Qual é a diferença entre um besouro ativo e um passivo?', options: ['o ativo tem o seu oscilador: basta tensão contínua', 'o ativo não tem polaridade', 'o passivo é mais forte'], why: 'Um besouro ativo apita numa nota fixa assim que é alimentado. Um passivo é só uma membrana: um programa tem de lhe enviar um sinal, e pode então escolher a nota.' } } },
  sw: { buzzer: { goal: 'Gundua buzza amilifu: ina kizalisha mawimbi chake, kwa hiyo volti ya moja kwa moja inatosha kuifanya ilie.', steps: [
    ['Ongeza buzza amilifu kutoka katalogi (tafuta «BUZZER-ACTIVE»).', 'Droo ya «＋ vipuri» hufungua katalogi. Chukua buzza amilifu, si piezo tulivu ya paleti: hiyo inabaki kimya kwenye volti ya moja kwa moja.'],
    ['Unganisha + yake kwenye + ya betri na − yake kwenye ardhi, kisha anza uigaji: inalia.', 'Kuunganisha pini mbili, gusa ya kwanza kisha ya pili. Buzza ina ncha: ukizibadilisha inakaa kimya.'],
    ['Ongeza kitufe na ukiweke kati ya + ya betri na + ya buzza: inalia tu unapobonyeza.', 'Futa waya kati ya + ya betri na + ya buzza (uguse, kisha «Futa»), kisha pitia kwenye kitufe.']],
    quiz: { q: 'Tofauti kati ya buzza amilifu na tulivu ni ipi?', options: ['amilifu ina kizalisha mawimbi chake: volti ya moja kwa moja inatosha', 'amilifu haina ncha', 'tulivu ina sauti kubwa zaidi'], why: 'Buzza amilifu hulia kwa noti moja punde inapopewa umeme. Tulivu ni utando tu: programu lazima iitumie ishara, na hapo inaweza kuchagua noti.' } } },
  es: { buzzer: { goal: 'Descubre el zumbador activo: tiene su propio oscilador, así que basta una tensión continua para que pite.', steps: [
    ['Añade un zumbador activo del catálogo (busca «BUZZER-ACTIVE»).', 'El cajón «＋ piezas» abre el catálogo. Elige el zumbador activo, no el piezo pasivo de la paleta: ese queda mudo con corriente continua.'],
    ['Conecta su + al + de la pila y su − a masa, luego inicia la simulación: pita.', 'Para unir dos pines, toca el primero y después el segundo. Un zumbador tiene polaridad: al revés queda mudo.'],
    ['Añade un botón y ponlo entre el + de la pila y el + del zumbador: solo pita mientras pulsas.', 'Borra el cable entre el + de la pila y el + del zumbador (tócalo y «Borrar») y pasa por el botón.']],
    quiz: { q: '¿Qué diferencia hay entre un zumbador activo y uno pasivo?', options: ['el activo tiene su oscilador: basta tensión continua', 'el activo no tiene polaridad', 'el pasivo suena más fuerte'], why: 'Un zumbador activo pita con una nota fija en cuanto recibe alimentación. Uno pasivo es solo una membrana: un programa debe enviarle una señal, y entonces puede elegir la nota.' } } },
};

export const BUZ_START: Record<string, Record<string, Start>> = {
  en: { buzzer: ['Mission: the active buzzer', 'The LED is on. An active buzzer and a button will make an alarm, with no program.'] },
  de: { buzzer: ['Mission: der aktive Summer', 'Die LED leuchtet. Ein aktiver Summer und ein Taster ergeben einen Alarm, ohne Programm.'] },
  ar: { buzzer: ['مهمة: الطنان النشط', 'الـ LED مضاءة. سيصنع طنان نشط وزر إنذارًا، من دون برنامج.'] },
  pt: { buzzer: ['Missão: o besouro ativo', 'O LED está aceso. Um besouro ativo e um botão vão fazer um alarme, sem programa.'] },
  sw: { buzzer: ['Misheni: buzza amilifu', 'LED inawaka. Buzza amilifu na kitufe vitatengeneza king\'ora, bila programu.'] },
  es: { buzzer: ['Misión: el zumbador activo', 'El LED está encendido. Un zumbador activo y un botón harán una alarma, sin programa.'] },
};
