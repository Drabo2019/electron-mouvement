// Studio IoT : mode d'emploi pas à pas et liens avec les autres onglets, dans les sept langues.
import type { Lang } from '../i18n';

export interface Guide { title: string; steps: string[]; linksTitle: string; links: { tab: 'view' | 'boards' | 'projects' | 'hw'; name: string; text: string }[]; open: string }

const fr: Guide = {
  title: 'Mode d’emploi : de l’idée au firmware, pas à pas', open: 'Ouvrir',
  steps: [
    'Démarrer : cliquez « ★ Exemple » pour voir un système complet, « ＋ Ajouter » pour partir de zéro (commencez par une carte), ou « ⇩ Reprendre le schéma » pour partir du circuit de l’onglet Circuit.',
    'Poser les blocs : choisissez la famille (capteurs, cartes, actionneurs, nuage…) puis le modèle, et « ＋ Ajouter ». Les blocs se rangent seuls de gauche à droite.',
    'Relier : sélectionnez un bloc, « 🔗 Relier à… », puis cliquez l’autre bloc ; ou activez « ✥ Glisser pour relier » et tirez d’un bloc à l’autre. Le sens (capteur → carte → nuage) et le protocole (I²C, SPI, LoRa, MQTT…) sont vérifiés, les broches sont choisies seules.',
    'Régler : cliquez un bloc, onglet Propriétés : nom, cadence (messages par heure), alimentation, adresse I²C, broche.',
    'Lire le diagramme avec les lentilles : Données, Énergie, Latence, Risques, Coût. Une bordure rouge ou orange signale un problème.',
    'Corriger : onglet Contrôles. Un clic sur un constat sélectionne le bloc ou la liaison en cause (niveau 5 V sur 3,3 V, adresse I²C en double, broche inadaptée…).',
    'Bibliothèques : la liste est déduite du diagramme. Retirez ou ajoutez-en à la main, copiez le script arduino-cli ou le platformio.ini.',
    'Trace : suivez une mesure du capteur jusqu’au tableau de bord (ms, mJ, octets) et déplacez le curseur de cadence pour voir l’effet sur la batterie.',
    'Code : copiez ou téléchargez le firmware (.ino), le contrat JSON des messages et le diagramme Mermaid. Remplacez les « TODO » (Wi-Fi, serveur) puis testez sur la carte : il n’est pas compilé ici.',
    'Simuler : « ▶ Simuler ce firmware » ouvre le circuit câblé dans Circuit → Schéma, avec une version du programme qui écrit le message sur le moniteur série. Lancez « ▶ Simuler » ; « ↶ Circuit précédent » ramène votre montage.',
    'Analyse : onglet Analyse, signal simulé, règle à seuil, détection d’anomalie : vérifiez ce que le nuage en ferait avant de construire.',
  ],
  linksTitle: 'Liens avec les autres onglets',
  links: [
    { tab: 'view', name: 'Circuit', text: '« ⇩ Reprendre le schéma » lit la carte et les composants câblés du circuit courant ; « ▶ Simuler ce firmware » y écrit le résultat. Le diagramme est enregistré dans le même fichier .dez que le circuit.' },
    { tab: 'boards', name: 'Cartes', text: 'Fiches des puces (broches, tensions, mémoire) ; « Mettre cette carte sur le schéma » pose la carte dans le circuit, que le Studio peut ensuite reprendre.' },
    { tab: 'projects', name: 'Projets', text: 'Enregistrer, ouvrir et partager le projet : le diagramme IoT part avec lui.' },
    { tab: 'hw', name: 'Matériel', text: 'Branchez la vraie carte (USB, Bluetooth) : les mesures du message JSON écrit sur le port série sont tracées en direct.' },
  ],
};

const en: Guide = {
  title: 'How to use it: from idea to firmware, step by step', open: 'Open',
  steps: [
    'Start: click “★ Example” to see a complete system, “＋ Add” to start from scratch (begin with a board), or “⇩ Import the schematic” to start from the circuit in the Circuit tab.',
    'Place blocks: choose the family (sensors, boards, actuators, cloud…) then the model, and “＋ Add”. Blocks arrange themselves from left to right.',
    'Connect: select a block, “🔗 Connect to…”, then click the other block; or turn on “✥ Drag to connect” and drag from one block to another. The direction (sensor → board → cloud) and the protocol (I²C, SPI, LoRa, MQTT…) are checked, and pins are picked for you.',
    'Adjust: click a block, Properties tab: name, rate (messages per hour), power supply, I²C address, pin.',
    'Read the diagram with the lenses: Data, Energy, Latency, Risks, Cost. A red or orange border flags a problem.',
    'Fix: Checks tab. Clicking a finding selects the block or link at fault (5 V on 3.3 V, duplicate I²C address, unsuitable pin…).',
    'Libraries: the list is deduced from the diagram. Remove or add some by hand, copy the arduino-cli script or platformio.ini.',
    'Trace: follow one measurement from the sensor to the dashboard (ms, mJ, bytes) and move the rate slider to see the effect on the battery.',
    'Code: copy or download the firmware (.ino), the JSON message contract and the Mermaid diagram. Replace the “TODO” values (Wi-Fi, server) then test on the board: it is not compiled here.',
    'Simulate: “▶ Simulate this firmware” opens the wired circuit in Circuit → Schematic, with a version of the program that writes the message to the serial monitor. Press “▶ Simulate”; “↶ Previous circuit” brings your build back.',
    'Analysis: Analysis tab, simulated signal, threshold rule, anomaly detection: check what the cloud would do with it before building.',
  ],
  linksTitle: 'Links with the other tabs',
  links: [
    { tab: 'view', name: 'Circuit', text: '“⇩ Import the schematic” reads the board and wired parts of the current circuit; “▶ Simulate this firmware” writes the result there. The diagram is saved in the same .dez file as the circuit.' },
    { tab: 'boards', name: 'Boards', text: 'Chip sheets (pins, voltages, memory); “Put this board on the schematic” places the board in the circuit, which the Studio can then import.' },
    { tab: 'projects', name: 'Projects', text: 'Save, open and share the project: the IoT diagram goes with it.' },
    { tab: 'hw', name: 'Hardware', text: 'Plug in the real board (USB, Bluetooth): the values of the JSON message written to the serial port are plotted live.' },
  ],
};

const de: Guide = {
  title: 'Anleitung: von der Idee zur Firmware, Schritt für Schritt', open: 'Öffnen',
  steps: [
    'Starten: Klicken Sie „★ Beispiel“ für ein vollständiges System, „＋ Hinzufügen“ für einen Neustart (beginnen Sie mit einem Board) oder „⇩ Schaltplan übernehmen“, um vom Schaltungs-Tab auszugehen.',
    'Blöcke setzen: Familie wählen (Sensoren, Boards, Aktoren, Cloud …), dann das Modell, und „＋ Hinzufügen“. Die Blöcke ordnen sich von links nach rechts selbst.',
    'Verbinden: Block wählen, „🔗 Verbinden mit …“, dann den anderen Block anklicken; oder „✥ Ziehen zum Verbinden“ einschalten und von Block zu Block ziehen. Richtung (Sensor → Board → Cloud) und Protokoll (I²C, SPI, LoRa, MQTT …) werden geprüft, die Pins werden automatisch gewählt.',
    'Einstellen: Block anklicken, Tab Eigenschaften: Name, Rate (Nachrichten pro Stunde), Stromversorgung, I²C-Adresse, Pin.',
    'Diagramm mit den Linsen lesen: Daten, Energie, Latenz, Risiken, Kosten. Ein roter oder oranger Rand zeigt ein Problem.',
    'Beheben: Tab Prüfungen. Ein Klick auf einen Befund wählt den fehlerhaften Block oder die Verbindung (5 V auf 3,3 V, doppelte I²C-Adresse, ungeeigneter Pin …).',
    'Bibliotheken: Die Liste wird aus dem Diagramm abgeleitet. Von Hand entfernen oder ergänzen, das arduino-cli-Skript oder die platformio.ini kopieren.',
    'Spur: Eine Messung vom Sensor bis zum Dashboard verfolgen (ms, mJ, Bytes) und den Ratenregler verschieben, um die Wirkung auf den Akku zu sehen.',
    'Code: Firmware (.ino), JSON-Nachrichtenvertrag und Mermaid-Diagramm kopieren oder herunterladen. Die „TODO“-Werte (WLAN, Server) ersetzen und auf dem Board testen: Hier wird nichts kompiliert.',
    'Simulieren: „▶ Diese Firmware simulieren“ öffnet die verdrahtete Schaltung unter Schaltung → Schaltplan, mit einer Programmversion, die die Nachricht auf den seriellen Monitor schreibt. „▶ Simulieren“ starten; „↶ Vorherige Schaltung“ bringt Ihren Aufbau zurück.',
    'Auswertung: Tab Auswertung, simuliertes Signal, Schwellenregel, Anomalieerkennung: Prüfen Sie, was die Cloud daraus machen würde, bevor Sie bauen.',
  ],
  linksTitle: 'Verbindungen zu den anderen Tabs',
  links: [
    { tab: 'view', name: 'Schaltung', text: '„⇩ Schaltplan übernehmen“ liest Board und verdrahtete Bauteile der aktuellen Schaltung; „▶ Diese Firmware simulieren“ schreibt das Ergebnis dorthin. Das Diagramm liegt in derselben .dez-Datei wie die Schaltung.' },
    { tab: 'boards', name: 'Boards', text: 'Chip-Datenblätter (Pins, Spannungen, Speicher); „Dieses Board in den Schaltplan setzen“ setzt das Board in die Schaltung, die das Studio dann übernehmen kann.' },
    { tab: 'projects', name: 'Projekte', text: 'Projekt speichern, öffnen und teilen: Das IoT-Diagramm geht mit.' },
    { tab: 'hw', name: 'Hardware', text: 'Echtes Board anschließen (USB, Bluetooth): Die Werte der JSON-Nachricht auf der seriellen Schnittstelle werden live gezeichnet.' },
  ],
};

const pt: Guide = {
  title: 'Como usar: da ideia ao firmware, passo a passo', open: 'Abrir',
  steps: [
    'Começar: clique em «★ Exemplo» para ver um sistema completo, «＋ Adicionar» para partir do zero (comece por uma placa) ou «⇩ Importar o esquema elétrico» para partir do circuito do separador Circuito.',
    'Pôr os blocos: escolha a família (sensores, placas, atuadores, nuvem…) e depois o modelo, e «＋ Adicionar». Os blocos organizam-se sozinhos da esquerda para a direita.',
    'Ligar: selecione um bloco, «🔗 Ligar a…» e clique no outro bloco; ou ative «✥ Arrastar para ligar» e arraste de um bloco para outro. O sentido (sensor → placa → nuvem) e o protocolo (I²C, SPI, LoRa, MQTT…) são verificados e os pinos são escolhidos por si.',
    'Ajustar: clique num bloco, separador Propriedades: nome, cadência (mensagens por hora), alimentação, endereço I²C, pino.',
    'Ler o diagrama com as lentes: Dados, Energia, Latência, Riscos, Custo. Uma borda vermelha ou laranja assinala um problema.',
    'Corrigir: separador Verificações. Um clique numa constatação seleciona o bloco ou a ligação em causa (5 V em 3,3 V, endereço I²C repetido, pino inadequado…).',
    'Bibliotecas: a lista é deduzida do diagrama. Remova ou adicione à mão, copie o script arduino-cli ou o platformio.ini.',
    'Trajeto: siga uma medição do sensor ao painel (ms, mJ, bytes) e mova o cursor da cadência para ver o efeito na bateria.',
    'Código: copie ou transfira o firmware (.ino), o contrato JSON das mensagens e o diagrama Mermaid. Substitua os «TODO» (Wi-Fi, servidor) e teste na placa: não é compilado aqui.',
    'Simular: «▶ Simular este firmware» abre o circuito ligado em Circuito → Esquema, com uma versão do programa que escreve a mensagem no monitor série. Inicie «▶ Simular»; «↶ Circuito anterior» devolve a sua montagem.',
    'Análise: separador Análise, sinal simulado, regra de limiar, deteção de anomalias: veja o que a nuvem faria com isso antes de construir.',
  ],
  linksTitle: 'Ligações com os outros separadores',
  links: [
    { tab: 'view', name: 'Circuito', text: '«⇩ Importar o esquema elétrico» lê a placa e os componentes ligados do circuito atual; «▶ Simular este firmware» escreve lá o resultado. O diagrama fica no mesmo ficheiro .dez que o circuito.' },
    { tab: 'boards', name: 'Placas', text: 'Fichas dos chips (pinos, tensões, memória); «Pôr esta placa no esquema» põe a placa no circuito, que o Estúdio pode depois importar.' },
    { tab: 'projects', name: 'Projetos', text: 'Guardar, abrir e partilhar o projeto: o diagrama IoT vai com ele.' },
    { tab: 'hw', name: 'Hardware', text: 'Ligue a placa real (USB, Bluetooth): os valores da mensagem JSON escrita na porta série são traçados em direto.' },
  ],
};

const es: Guide = {
  title: 'Cómo usarlo: de la idea al firmware, paso a paso', open: 'Abrir',
  steps: [
    'Empezar: pulse «★ Ejemplo» para ver un sistema completo, «＋ Añadir» para partir de cero (empiece por una placa) o «⇩ Importar el esquema eléctrico» para partir del circuito de la pestaña Circuito.',
    'Colocar los bloques: elija la familia (sensores, placas, actuadores, nube…) y luego el modelo, y «＋ Añadir». Los bloques se ordenan solos de izquierda a derecha.',
    'Conectar: seleccione un bloque, «🔗 Conectar con…» y pulse el otro bloque; o active «✥ Arrastrar para conectar» y arrastre de un bloque a otro. Se comprueban el sentido (sensor → placa → nube) y el protocolo (I²C, SPI, LoRa, MQTT…), y los pines se eligen solos.',
    'Ajustar: pulse un bloque, pestaña Propiedades: nombre, cadencia (mensajes por hora), alimentación, dirección I²C, pin.',
    'Leer el diagrama con las lentes: Datos, Energía, Latencia, Riesgos, Coste. Un borde rojo o naranja señala un problema.',
    'Corregir: pestaña Controles. Pulsar un hallazgo selecciona el bloque o el enlace implicado (5 V sobre 3,3 V, dirección I²C repetida, pin inadecuado…).',
    'Bibliotecas: la lista se deduce del diagrama. Quite o añada a mano, copie el script de arduino-cli o el platformio.ini.',
    'Trayecto: siga una medida desde el sensor hasta el panel (ms, mJ, bytes) y mueva el control de cadencia para ver el efecto en la batería.',
    'Código: copie o descargue el firmware (.ino), el contrato JSON de los mensajes y el diagrama Mermaid. Sustituya los «TODO» (Wi-Fi, servidor) y pruébelo en la placa: aquí no se compila.',
    'Simular: «▶ Simular este firmware» abre el circuito cableado en Circuito → Esquema, con una versión del programa que escribe el mensaje en el monitor serie. Inicie «▶ Simular»; «↶ Circuito anterior» devuelve su montaje.',
    'Análisis: pestaña Análisis, señal simulada, regla de umbral, detección de anomalías: compruebe qué haría la nube con ello antes de construir.',
  ],
  linksTitle: 'Vínculos con las demás pestañas',
  links: [
    { tab: 'view', name: 'Circuito', text: '«⇩ Importar el esquema eléctrico» lee la placa y los componentes cableados del circuito actual; «▶ Simular este firmware» escribe allí el resultado. El diagrama se guarda en el mismo archivo .dez que el circuito.' },
    { tab: 'boards', name: 'Placas', text: 'Fichas de los chips (pines, tensiones, memoria); «Poner esta placa en el esquema» coloca la placa en el circuito, que el Estudio puede importar después.' },
    { tab: 'projects', name: 'Proyectos', text: 'Guardar, abrir y compartir el proyecto: el diagrama IoT va con él.' },
    { tab: 'hw', name: 'Hardware', text: 'Conecte la placa real (USB, Bluetooth): los valores del mensaje JSON escrito en el puerto serie se trazan en directo.' },
  ],
};

const sw: Guide = {
  title: 'Jinsi ya kutumia: kutoka wazo hadi programu dhibiti, hatua kwa hatua', open: 'Fungua',
  steps: [
    'Anza: bofya «★ Mfano» kuona mfumo kamili, «＋ Ongeza» kuanza upya (anza na bodi), au «⇩ Leta mchoro wa umeme» kuanza na mzunguko wa kichupo cha Mzunguko.',
    'Weka vizuizi: chagua kundi (vihisi, bodi, vitendaji, wingu…) kisha modeli, na «＋ Ongeza». Vizuizi hujipanga vyenyewe kutoka kushoto kwenda kulia.',
    'Unganisha: chagua kizuizi, «🔗 Unganisha na…», kisha bofya kizuizi kingine; au washa «✥ Buruta kuunganisha» na uburute kutoka kizuizi kimoja hadi kingine. Mwelekeo (kihisi → bodi → wingu) na itifaki (I²C, SPI, LoRa, MQTT…) hukaguliwa, na pini huchaguliwa zenyewe.',
    'Rekebisha: bofya kizuizi, kichupo cha Sifa: jina, kasi (jumbe kwa saa), nguvu, anwani ya I²C, pini.',
    'Soma mchoro kwa lenzi: Data, Nishati, Ucheleweshaji, Hatari, Gharama. Ukingo mwekundu au wa machungwa unaonyesha tatizo.',
    'Sahihisha: kichupo cha Ukaguzi. Kubofya tatizo huchagua kizuizi au kiungo husika (5 V kwenye 3.3 V, anwani ya I²C iliyorudiwa, pini isiyofaa…).',
    'Maktaba: orodha hutokana na mchoro. Ondoa au ongeza kwa mkono, nakili hati ya arduino-cli au platformio.ini.',
    'Safari: fuata kipimo kimoja kutoka kwa kihisi hadi dashibodi (ms, mJ, baiti) na sogeza kitelezi cha kasi kuona athari kwa betri.',
    'Msimbo: nakili au pakua programu dhibiti (.ino), mkataba wa jumbe wa JSON na mchoro wa Mermaid. Badilisha thamani za «TODO» (Wi-Fi, seva) kisha ijaribu kwenye bodi: haikusanywi hapa.',
    'Iga: «▶ Iga programu dhibiti hii» hufungua mzunguko ulioungwa katika Mzunguko → Mchoro, na toleo la programu linaloandika ujumbe kwenye kifuatilizi cha serial. Anza «▶ Iga»; «↶ Mzunguko wa awali» hurudisha ujenzi wako.',
    'Uchambuzi: kichupo cha Uchambuzi, ishara iliyoigwa, kanuni ya kizingiti, ugunduzi wa kasoro: angalia wingu lingefanya nini kabla ya kujenga.',
  ],
  linksTitle: 'Viungo na vichupo vingine',
  links: [
    { tab: 'view', name: 'Mzunguko', text: '«⇩ Leta mchoro wa umeme» husoma bodi na vipengele vilivyounganishwa vya mzunguko wa sasa; «▶ Iga programu dhibiti hii» huandika matokeo huko. Mchoro huhifadhiwa kwenye faili ile ile ya .dez na mzunguko.' },
    { tab: 'boards', name: 'Bodi', text: 'Karatasi za chipu (pini, volteji, kumbukumbu); «Weka bodi hii kwenye mchoro» huweka bodi kwenye mzunguko, ambayo Studio inaweza kuileta baadaye.' },
    { tab: 'projects', name: 'Miradi', text: 'Hifadhi, fungua na shiriki mradi: mchoro wa IoT huenda nao.' },
    { tab: 'hw', name: 'Vifaa', text: 'Chomeka bodi halisi (USB, Bluetooth): thamani za ujumbe wa JSON ulioandikwa kwenye mlango wa serial huchorwa moja kwa moja.' },
  ],
};

const ar: Guide = {
  title: 'طريقة الاستخدام: من الفكرة إلى البرنامج الثابت خطوة بخطوة', open: 'فتح',
  steps: [
    'ابدأ: انقر «★ مثال» لرؤية نظام كامل، أو «＋ إضافة» للبدء من الصفر (ابدأ بلوحة)، أو «⇩ استيراد المخطط الكهربائي» للانطلاق من دارة تبويب الدارة.',
    'ضع الكتل: اختر الفئة (مستشعرات، لوحات، مشغّلات، سحابة…) ثم الطراز، ثم «＋ إضافة». تترتب الكتل وحدها من اليسار إلى اليمين.',
    'اربط: حدّد كتلة ثم «🔗 ربط بـ…» وانقر الكتلة الأخرى؛ أو فعّل «✥ اسحب للربط» واسحب من كتلة إلى أخرى. يُفحص الاتجاه (مستشعر ← لوحة ← سحابة) والبروتوكول (I²C وSPI وLoRa وMQTT…) وتُختار الأطراف تلقائياً.',
    'اضبط: انقر كتلة ثم تبويب الخصائص: الاسم، المعدل (رسائل في الساعة)، التغذية، عنوان I²C، الطرف.',
    'اقرأ المخطط بالعدسات: البيانات، الطاقة، التأخير، المخاطر، التكلفة. الحد الأحمر أو البرتقالي يدل على مشكلة.',
    'صحّح: تبويب الفحوصات. النقر على ملاحظة يحدد الكتلة أو الوصلة المعنية (5 فولت على 3.3 فولت، عنوان I²C مكرر، طرف غير مناسب…).',
    'المكتبات: القائمة مستنتجة من المخطط. أزل أو أضف يدوياً، وانسخ سكربت arduino-cli أو platformio.ini.',
    'المسار: تتبّع قياساً واحداً من المستشعر إلى لوحة المعلومات (ms وmJ وبايت) وحرّك شريط المعدل لترى أثره على البطارية.',
    'الشيفرة: انسخ أو نزّل البرنامج الثابت (.ino) وعقد رسائل JSON ومخطط Mermaid. استبدل قيم «TODO» (الواي فاي، الخادم) ثم جرّبه على اللوحة: لا يُصرَّف هنا.',
    'المحاكاة: «▶ محاكاة هذا البرنامج الثابت» يفتح الدارة الموصولة في الدارة ← المخطط، مع نسخة من البرنامج تكتب الرسالة على الشاشة التسلسلية. شغّل «▶ محاكاة»؛ و«↶ الدارة السابقة» تعيد تجميعتك.',
    'التحليل: تبويب التحليل، إشارة مُحاكاة، قاعدة عتبة، كشف الشذوذ: انظر ماذا ستفعل السحابة بها قبل البناء.',
  ],
  linksTitle: 'الروابط مع التبويبات الأخرى',
  links: [
    { tab: 'view', name: 'الدارة', text: '«⇩ استيراد المخطط الكهربائي» يقرأ اللوحة والمكوّنات الموصولة في الدارة الحالية؛ و«▶ محاكاة هذا البرنامج الثابت» يكتب النتيجة فيها. يُحفظ المخطط في ملف .dez نفسه مع الدارة.' },
    { tab: 'boards', name: 'اللوحات', text: 'بطاقات الشرائح (الأطراف والجهود والذاكرة)؛ «ضع هذه اللوحة على المخطط» يضع اللوحة في الدارة ويستطيع الاستوديو استيرادها بعد ذلك.' },
    { tab: 'projects', name: 'مشاريع', text: 'احفظ المشروع وافتحه وشاركه: يذهب مخطط إنترنت الأشياء معه.' },
    { tab: 'hw', name: 'العتاد', text: 'صِل اللوحة الحقيقية (USB أو بلوتوث): تُرسم قيم رسالة JSON المكتوبة على المنفذ التسلسلي مباشرة.' },
  ],
};

export const GUIDE: Record<Lang, Guide> = { fr, en, de, pt, es, sw, ar };
