// Mission « La mélodie ding-dong » : cartes traduites (en, de, ar, pt, sw, es) et circuit de départ. Même structure que missionsLdr.ts.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];

export const MEL_L: Record<string, Record<string, MissionL>> = {
  en: { melody: { goal: 'With a passive buzzer, the program chooses the note. Make a ding-dong doorbell.', steps: [
    ['Add a button and a buzzer. Wire the button between D2 and GND, the buzzer + to D8 and − to GND.', 'The “＋ parts” button at the top opens the drawer; “</> Code” returns to the program. Here take the passive buzzer of the palette.'],
    ['Program: when you press, the buzzer plays a note; released, it is silent.', 'pinMode(2, INPUT_PULLUP); a pressed button reads LOW. tone(8, 660); and noTone(8);'],
    ['Make it a ding-dong: a high note, then a lower one, while the button is held.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'In tone(8, 660), what does 660 set?', options: ['the frequency in hertz, so the pitch', 'the volume', 'the duration in milliseconds'], why: 'The frequency is the number of vibrations per second: the higher it is, the higher the note. A third number can give the duration in milliseconds.' } } },
  de: { melody: { goal: 'Bei einem passiven Summer wählt das Programm den Ton. Bauen Sie eine Ding-Dong-Klingel.', steps: [
    ['Fügen Sie einen Taster und einen Summer hinzu. Taster zwischen D2 und GND, Summer + an D8 und − an GND.', 'Die Taste „＋ Bauteile“ oben öffnet die Schublade; „</> Code“ führt zum Programm zurück. Nehmen Sie hier den passiven Summer der Palette.'],
    ['Programmieren Sie: Beim Drücken spielt der Summer einen Ton, losgelassen ist er still.', 'pinMode(2, INPUT_PULLUP); ein gedrückter Taster liest LOW. tone(8, 660); und noTone(8);'],
    ['Machen Sie ein Ding-Dong daraus: erst ein hoher, dann ein tieferer Ton, solange der Taster gedrückt ist.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'Was legt die 660 in tone(8, 660) fest?', options: ['die Frequenz in Hertz, also die Tonhöhe', 'die Lautstärke', 'die Dauer in Millisekunden'], why: 'Die Frequenz ist die Zahl der Schwingungen pro Sekunde: Je höher sie ist, desto höher der Ton. Eine dritte Zahl kann die Dauer in Millisekunden angeben.' } } },
  ar: { melody: { goal: 'مع الطنان السلبي يختار البرنامج النغمة. اصنع جرس «دنغ دونغ».', steps: [
    ['أضف زرًا وطنانًا. صِل الزر بين D2 و GND، و + الطنان بـ D8 و − بـ GND.', 'يفتح زر «＋ قطع» في الأعلى الدرج؛ ويعيدك «</> الكود» إلى البرنامج. خذ هنا الطنان السلبي من اللوحة.'],
    ['برمج: عند الضغط يعزف الطنان نغمة، وعند الترك يصمت.', 'pinMode(2, INPUT_PULLUP); الزر المضغوط يُقرأ LOW. استعمل tone(8, 660); و noTone(8);'],
    ['اجعله «دنغ دونغ»: نغمة حادة ثم نغمة أخفض ما دام الزر مضغوطًا.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'ماذا يحدد العدد 660 في tone(8, 660)؟', options: ['التردد بالهرتز، أي حدّة النغمة', 'شدة الصوت', 'المدة بالميلي ثانية'], why: 'التردد هو عدد الاهتزازات في الثانية: كلما زاد كانت النغمة أحدّ. ويمكن لعدد ثالث أن يحدد المدة بالميلي ثانية.' } } },
  pt: { melody: { goal: 'Com um besouro passivo, é o programa que escolhe a nota. Faça uma campainha ding-dong.', steps: [
    ['Adicione um botão e um besouro. Botão entre D2 e GND, + do besouro em D8 e − em GND.', 'O botão «＋ peças», no topo, abre a gaveta; «</> Código» volta ao programa. Aqui escolha o besouro passivo da paleta.'],
    ['Programe: ao carregar, o besouro toca uma nota; solto, fica calado.', 'pinMode(2, INPUT_PULLUP); o botão premido lê-se LOW. tone(8, 660); e noTone(8);'],
    ['Faça um ding-dong: uma nota aguda e depois uma mais grave, enquanto o botão está premido.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'Em tone(8, 660), o que define o 660?', options: ['a frequência em hertz, ou seja a altura da nota', 'o volume', 'a duração em milissegundos'], why: 'A frequência é o número de vibrações por segundo: quanto maior, mais aguda a nota. Um terceiro número pode dar a duração em milissegundos.' } } },
  sw: { melody: { goal: 'Kwa buzza tulivu, programu ndiyo inachagua noti. Tengeneza kengele ya ding-dong.', steps: [
    ['Ongeza kitufe na buzza. Kitufe kati ya D2 na GND, + ya buzza kwenye D8 na − kwenye GND.', 'Kitufe cha «＋ vipuri» juu hufungua droo; «</> Msimbo» hurudisha kwenye programu. Hapa chukua buzza tulivu ya paleti.'],
    ['Andika programu: ukibonyeza buzza inacheza noti; ukiachia inakaa kimya.', 'pinMode(2, INPUT_PULLUP); kitufe kilichobonyezwa kinasomeka LOW. tone(8, 660); na noTone(8);'],
    ['Ifanye ding-dong: noti ya juu kisha ya chini, wakati kitufe kimebonyezwa.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'Katika tone(8, 660), 660 inaweka nini?', options: ['marudio kwa hertz, yaani kimo cha noti', 'ukubwa wa sauti', 'muda kwa milisekunde'], why: 'Marudio ni idadi ya mitetemo kwa sekunde: yakiwa makubwa zaidi, noti ni ya juu zaidi. Nambari ya tatu inaweza kutoa muda kwa milisekunde.' } } },
  es: { melody: { goal: 'Con un zumbador pasivo, el programa elige la nota. Haz un timbre ding-dong.', steps: [
    ['Añade un botón y un zumbador. Botón entre D2 y GND, + del zumbador a D8 y − a GND.', 'El botón «＋ piezas», arriba, abre el cajón; «</> Código» vuelve al programa. Aquí elige el zumbador pasivo de la paleta.'],
    ['Programa: al pulsar, el zumbador toca una nota; al soltar, calla.', 'pinMode(2, INPUT_PULLUP); el botón pulsado se lee LOW. tone(8, 660); y noTone(8);'],
    ['Conviértelo en ding-dong: una nota aguda y luego una más grave, mientras el botón esté pulsado.', 'tone(8, 660); delay(300); tone(8, 520); delay(500); noTone(8);']],
    quiz: { q: 'En tone(8, 660), ¿qué fija el 660?', options: ['la frecuencia en hercios, es decir el tono', 'el volumen', 'la duración en milisegundos'], why: 'La frecuencia es el número de vibraciones por segundo: cuanto mayor, más aguda la nota. Un tercer número puede dar la duración en milisegundos.' } } },
};

export const MEL_START: Record<string, Record<string, Start>> = {
  en: { melody: ['Mission: the ding-dong', 'An Arduino Uno board. Wire a button and a passive buzzer, then make it play two notes.', 'Ding-dong: button on D2, buzzer on D8.'] },
  de: { melody: ['Mission: das Ding-Dong', 'Ein Arduino-Uno-Board. Verdrahten Sie einen Taster und einen passiven Summer und lassen Sie ihn zwei Töne spielen.', 'Ding-Dong: Taster an D2, Summer an D8.'] },
  ar: { melody: ['مهمة: دنغ دونغ', 'لوحة أردوينو أونو. صِل زرًا وطنانًا سلبيًا، ثم اجعله يعزف نغمتين.', 'دنغ دونغ: الزر على D2 والطنان على D8.'] },
  pt: { melody: ['Missão: o ding-dong', 'Uma placa Arduino Uno. Ligue um botão e um besouro passivo e faça-o tocar duas notas.', 'Ding-dong: botão em D2, besouro em D8.'] },
  sw: { melody: ['Misheni: ding-dong', 'Bodi ya Arduino Uno. Unganisha kitufe na buzza tulivu, kisha uifanye icheze noti mbili.', 'Ding-dong: kitufe kwenye D2, buzza kwenye D8.'] },
  es: { melody: ['Misión: el ding-dong', 'Una placa Arduino Uno. Conecta un botón y un zumbador pasivo y haz que toque dos notas.', 'Ding-dong: botón en D2, zumbador en D8.'] },
};
