// Textes de la recherche du catalogue (filtres, suggestions, pièce introuvable). Les clés absentes d'une langue retombent sur l'anglais.
import type { Lang } from '../i18n';
export type CT = Record<string, string>;
const en: CT = {
  circuits: 'Complete circuits (guided projects)',
  examples: 'Examples', missions: 'Missions',
  videos: 'Videos', video_fr: 'video in French',
  ph: 'Search: part, function or value (e.g. inductor, buck, class D, LM2596)…', cat_all: 'All categories', pkg_all: 'Any package', pins_all: 'Any pin count',
  pins_le3: '2–3 pins', pins_48: '4–8 pins', pins_916: '9–16 pins', pins_17: '17+ pins', reset: 'Reset filters', found: 'found', of: 'of',
  dym: 'Did you mean', none: 'No part matches this search.', missing: 'A part is missing?', missing_hint: 'Look it up on trusted sites or send it to us',
  nf_title: 'Not in our catalogue yet', nf_body: 'Check these trusted sources for the datasheet, pinout and symbol, then add it below: you can use it right now and we will add it to the catalogue for everyone.',
  nf_open: 'Opens the site in a new tab with your search; nothing else is sent.', src_parts: 'Parts and datasheets', src_models: 'Symbols and footprints', src_learn: 'Understand the circuit',
  nf_add: 'Add this part', f_ref: 'Part number or name', f_title: 'What is it? (short title)', f_cat: 'Category', f_pins: 'Pin names in order (pin 1, 2, 3…)', f_pins_ph: 'e.g. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Datasheet link (https://…)', f_note: 'Note (package, where you saw it…)',
  use: 'Use in my schematic', send: 'Propose it to the catalogue (GitHub)', copy: 'Copy the sheet', copied: 'Copied', need_pins: 'Give at least 2 pin names to place the part.', saved: 'Saved on this device',
  mine: 'My requests', thanks: 'Thank you: every part you propose helps all users.', sim: 'Pinout only, not simulated.',
  c: { 'Inductors & Magnetics': 'Inductors & magnetics', Capacitors: 'Capacitors', Resistors: 'Resistors & thermistors', Diodes: 'Diodes', Transistors: 'Transistors & thyristors', 'Power Management': 'Power: buck, boost, LDO, chargers', Audio: 'Audio & amplifiers', 'Analog ICs': 'Analog ICs', Drivers: 'Motor & gate drivers', Converters: 'ADC / DAC', Memory: 'Memory', Interface: 'Interface (RS-485, CAN…)', Timing: 'Clocks & crystals', Optoelectronics: 'Optoelectronics & LEDs', 'Switches & Relays': 'Switches & relays', Connectors: 'Connectors & holders', Electromechanical: 'Motors, speakers, fans', Protection: 'Protection (fuse, TVS, varistor)', Sensors: 'Sensors & modules', Logic: 'Logic', Displays: 'Displays', Microcontroller: 'Microcontrollers & boards', ICs: 'Other ICs' } as unknown as string,
};
const fr: CT = {
  circuits: 'Circuits complets (projets guidés)',
  examples: 'Exemples', missions: 'Missions',
  videos: 'Vidéos', video_fr: 'en français',
  ph: 'Chercher : pièce, fonction ou valeur (ex. bobine, buck, classe D, LM2596)…', cat_all: 'Toutes les catégories', pkg_all: 'Tout boîtier', pins_all: 'Toutes les broches',
  pins_le3: '2–3 broches', pins_48: '4–8 broches', pins_916: '9–16 broches', pins_17: '17 broches et +', reset: 'Effacer les filtres', found: 'trouvées', of: 'sur',
  dym: 'Vouliez-vous dire', none: 'Aucune pièce ne correspond à cette recherche.', missing: 'Il manque une pièce ?', missing_hint: 'La chercher sur des sites fiables ou nous la proposer',
  nf_title: 'Pas encore dans notre catalogue', nf_body: 'Consultez ces sources fiables pour la fiche technique, le brochage et le symbole, puis ajoutez-la ci-dessous : vous pouvez l\'utiliser tout de suite et nous l\'ajouterons au catalogue pour tout le monde.',
  nf_open: 'Ouvre le site dans un nouvel onglet avec votre recherche ; rien d\'autre n\'est envoyé.', src_parts: 'Pièces et fiches techniques', src_models: 'Symboles et empreintes', src_learn: 'Comprendre le circuit',
  nf_add: 'Ajouter cette pièce', f_ref: 'Référence ou nom', f_title: 'De quoi s\'agit-il ? (titre court)', f_cat: 'Catégorie', f_pins: 'Noms des broches dans l\'ordre (broche 1, 2, 3…)', f_pins_ph: 'ex. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Lien de la fiche technique (https://…)', f_note: 'Note (boîtier, où vous l\'avez vue…)',
  use: 'Utiliser dans mon schéma', send: 'La proposer au catalogue (GitHub)', copy: 'Copier la fiche', copied: 'Copié', need_pins: 'Indiquez au moins 2 noms de broches pour placer la pièce.', saved: 'Enregistré sur cet appareil',
  mine: 'Mes demandes', thanks: 'Merci : chaque pièce proposée aide tous les utilisateurs.', sim: 'Brochage seulement, non simulée.',
  c: { 'Inductors & Magnetics': 'Bobines et magnétique', Capacitors: 'Condensateurs', Resistors: 'Résistances et thermistances', Diodes: 'Diodes', Transistors: 'Transistors et thyristors', 'Power Management': 'Alimentation : buck, boost, LDO, chargeurs', Audio: 'Audio et amplificateurs', 'Analog ICs': 'Circuits analogiques', Drivers: 'Pilotes de moteur et de grille', Converters: 'CAN / CNA', Memory: 'Mémoire', Interface: 'Interface (RS-485, CAN…)', Timing: 'Horloges et quartz', Optoelectronics: 'Optoélectronique et LED', 'Switches & Relays': 'Interrupteurs et relais', Connectors: 'Connecteurs et supports', Electromechanical: 'Moteurs, haut-parleurs, ventilateurs', Protection: 'Protection (fusible, TVS, varistance)', Sensors: 'Capteurs et modules', Logic: 'Logique', Displays: 'Afficheurs', Microcontroller: 'Microcontrôleurs et cartes', ICs: 'Autres circuits intégrés' } as unknown as string,
};
const de: CT = {
  circuits: 'Komplette Schaltungen (geführte Projekte)',
  examples: 'Beispiele', missions: 'Missionen',
  videos: 'Videos', video_fr: 'Video auf Französisch',
  ph: 'Suchen: Bauteil, Funktion oder Wert (z. B. Spule, Buck, Klasse D, LM2596)…', cat_all: 'Alle Kategorien', pkg_all: 'Jedes Gehäuse', pins_all: 'Beliebige Pinzahl', pins_le3: '2–3 Pins', pins_48: '4–8 Pins', pins_916: '9–16 Pins', pins_17: '17+ Pins', reset: 'Filter zurücksetzen', found: 'gefunden', of: 'von',
  dym: 'Meinten Sie', none: 'Kein Bauteil passt zu dieser Suche.', missing: 'Ein Bauteil fehlt?', missing_hint: 'Auf vertrauenswürdigen Seiten suchen oder uns vorschlagen',
  nf_title: 'Noch nicht in unserem Katalog', nf_body: 'Prüfen Sie diese Quellen für Datenblatt, Pinbelegung und Symbol und fügen Sie das Bauteil unten hinzu: Sie können es sofort nutzen, wir nehmen es für alle in den Katalog auf.',
  nf_open: 'Öffnet die Seite in einem neuen Tab mit Ihrer Suche; sonst wird nichts gesendet.', src_parts: 'Bauteile und Datenblätter', src_models: 'Symbole und Footprints', src_learn: 'Die Schaltung verstehen',
  nf_add: 'Bauteil hinzufügen', f_ref: 'Typenbezeichnung oder Name', f_title: 'Was ist es? (Kurztitel)', f_cat: 'Kategorie', f_pins: 'Pinnamen der Reihe nach (Pin 1, 2, 3…)', f_pins_ph: 'z. B. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Datenblatt-Link (https://…)', f_note: 'Notiz (Gehäuse, Fundort…)',
  use: 'In meinem Schaltplan verwenden', send: 'Dem Katalog vorschlagen (GitHub)', copy: 'Datenblatt kopieren', copied: 'Kopiert', need_pins: 'Mindestens 2 Pinnamen angeben, um das Bauteil zu platzieren.', saved: 'Auf diesem Gerät gespeichert', mine: 'Meine Anfragen', thanks: 'Danke: jedes vorgeschlagene Bauteil hilft allen.', sim: 'Nur Pinbelegung, nicht simuliert.',
  c: { 'Inductors & Magnetics': 'Spulen und Magnetik', Capacitors: 'Kondensatoren', Resistors: 'Widerstände und Thermistoren', Diodes: 'Dioden', Transistors: 'Transistoren und Thyristoren', 'Power Management': 'Stromversorgung: Buck, Boost, LDO, Lader', Audio: 'Audio und Verstärker', 'Analog ICs': 'Analoge ICs', Drivers: 'Motor- und Gate-Treiber', Converters: 'ADC / DAC', Memory: 'Speicher', Interface: 'Schnittstellen (RS-485, CAN…)', Timing: 'Takt und Quarze', Optoelectronics: 'Optoelektronik und LEDs', 'Switches & Relays': 'Schalter und Relais', Connectors: 'Steckverbinder und Halter', Electromechanical: 'Motoren, Lautsprecher, Lüfter', Protection: 'Schutz (Sicherung, TVS, Varistor)', Sensors: 'Sensoren und Module', Logic: 'Logik', Displays: 'Anzeigen', Microcontroller: 'Mikrocontroller und Boards', ICs: 'Weitere ICs' } as unknown as string,
};
const es: CT = {
  circuits: 'Circuitos completos (proyectos guiados)',
  examples: 'Ejemplos', missions: 'Misiones',
  videos: 'Vídeos', video_fr: 'vídeo en francés',
  ph: 'Buscar: componente, función o valor (p. ej. bobina, buck, clase D, LM2596)…', cat_all: 'Todas las categorías', pkg_all: 'Cualquier encapsulado', pins_all: 'Cualquier nº de pines', pins_le3: '2–3 pines', pins_48: '4–8 pines', pins_916: '9–16 pines', pins_17: '17 pines o más', reset: 'Borrar filtros', found: 'encontradas', of: 'de',
  dym: '¿Quisiste decir', none: 'Ningún componente coincide con esta búsqueda.', missing: '¿Falta un componente?', missing_hint: 'Búscalo en sitios fiables o propónnoslo',
  nf_title: 'Aún no está en nuestro catálogo', nf_body: 'Consulta estas fuentes fiables para la hoja de datos, la distribución de pines y el símbolo, y añádelo abajo: puedes usarlo ya y lo incorporaremos al catálogo para todos.',
  nf_open: 'Abre el sitio en una pestaña nueva con tu búsqueda; no se envía nada más.', src_parts: 'Componentes y hojas de datos', src_models: 'Símbolos y huellas', src_learn: 'Entender el circuito',
  nf_add: 'Añadir este componente', f_ref: 'Referencia o nombre', f_title: '¿Qué es? (título corto)', f_cat: 'Categoría', f_pins: 'Nombres de los pines en orden (pin 1, 2, 3…)', f_pins_ph: 'p. ej. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Enlace a la hoja de datos (https://…)', f_note: 'Nota (encapsulado, dónde lo viste…)',
  use: 'Usar en mi esquema', send: 'Proponerlo al catálogo (GitHub)', copy: 'Copiar la ficha', copied: 'Copiado', need_pins: 'Indica al menos 2 nombres de pines para colocar el componente.', saved: 'Guardado en este dispositivo', mine: 'Mis solicitudes', thanks: 'Gracias: cada componente propuesto ayuda a todos.', sim: 'Solo distribución de pines, no simulado.',
  c: { 'Inductors & Magnetics': 'Bobinas y magnéticos', Capacitors: 'Condensadores', Resistors: 'Resistencias y termistores', Diodes: 'Diodos', Transistors: 'Transistores y tiristores', 'Power Management': 'Alimentación: buck, boost, LDO, cargadores', Audio: 'Audio y amplificadores', 'Analog ICs': 'CI analógicos', Drivers: 'Drivers de motor y de puerta', Converters: 'ADC / DAC', Memory: 'Memoria', Interface: 'Interfaz (RS-485, CAN…)', Timing: 'Relojes y cristales', Optoelectronics: 'Optoelectrónica y LED', 'Switches & Relays': 'Interruptores y relés', Connectors: 'Conectores y soportes', Electromechanical: 'Motores, altavoces, ventiladores', Protection: 'Protección (fusible, TVS, varistor)', Sensors: 'Sensores y módulos', Logic: 'Lógica', Displays: 'Pantallas', Microcontroller: 'Microcontroladores y placas', ICs: 'Otros CI' } as unknown as string,
};
const pt: CT = {
  circuits: 'Circuitos completos (projetos guiados)',
  examples: 'Exemplos', missions: 'Missões',
  videos: 'Vídeos', video_fr: 'vídeo em francês',
  ph: 'Pesquisar: componente, função ou valor (ex. bobina, buck, classe D, LM2596)…', cat_all: 'Todas as categorias', pkg_all: 'Qualquer encapsulamento', pins_all: 'Qualquer nº de pinos', pins_le3: '2–3 pinos', pins_48: '4–8 pinos', pins_916: '9–16 pinos', pins_17: '17 pinos ou mais', reset: 'Limpar filtros', found: 'encontrados', of: 'de',
  dym: 'Quis dizer', none: 'Nenhum componente corresponde a esta pesquisa.', missing: 'Falta um componente?', missing_hint: 'Procure em sites fiáveis ou proponha-nos',
  nf_title: 'Ainda não está no nosso catálogo', nf_body: 'Consulte estas fontes fiáveis para a folha de dados, a pinagem e o símbolo e adicione-o abaixo: pode usá-lo já e nós incluímo-lo no catálogo para todos.',
  nf_open: 'Abre o site num novo separador com a sua pesquisa; mais nada é enviado.', src_parts: 'Componentes e folhas de dados', src_models: 'Símbolos e footprints', src_learn: 'Compreender o circuito',
  nf_add: 'Adicionar este componente', f_ref: 'Referência ou nome', f_title: 'O que é? (título curto)', f_cat: 'Categoria', f_pins: 'Nomes dos pinos por ordem (pino 1, 2, 3…)', f_pins_ph: 'ex. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Ligação para a folha de dados (https://…)', f_note: 'Nota (encapsulamento, onde o viu…)',
  use: 'Usar no meu esquema', send: 'Propor ao catálogo (GitHub)', copy: 'Copiar a ficha', copied: 'Copiado', need_pins: 'Indique pelo menos 2 nomes de pinos para colocar o componente.', saved: 'Guardado neste dispositivo', mine: 'Os meus pedidos', thanks: 'Obrigado: cada componente proposto ajuda todos.', sim: 'Só pinagem, não simulado.',
  c: { 'Inductors & Magnetics': 'Bobinas e magnéticos', Capacitors: 'Condensadores', Resistors: 'Resistências e termístores', Diodes: 'Díodos', Transistors: 'Transístores e tirístores', 'Power Management': 'Alimentação: buck, boost, LDO, carregadores', Audio: 'Áudio e amplificadores', 'Analog ICs': 'CI analógicos', Drivers: 'Drivers de motor e de gate', Converters: 'ADC / DAC', Memory: 'Memória', Interface: 'Interface (RS-485, CAN…)', Timing: 'Relógios e cristais', Optoelectronics: 'Optoeletrónica e LED', 'Switches & Relays': 'Interruptores e relés', Connectors: 'Conectores e suportes', Electromechanical: 'Motores, altifalantes, ventoinhas', Protection: 'Proteção (fusível, TVS, varistor)', Sensors: 'Sensores e módulos', Logic: 'Lógica', Displays: 'Ecrãs', Microcontroller: 'Microcontroladores e placas', ICs: 'Outros CI' } as unknown as string,
};
const sw: CT = {
  circuits: 'Saketi kamili (miradi ya mwongozo)',
  examples: 'Mifano', missions: 'Misheni',
  videos: 'Video', video_fr: 'video kwa Kifaransa',
  ph: 'Tafuta: kipengele, kazi au thamani (mf. koili, buck, daraja D, LM2596)…', cat_all: 'Makundi yote', pkg_all: 'Kifurushi chochote', pins_all: 'Idadi yoyote ya pini', pins_le3: 'Pini 2–3', pins_48: 'Pini 4–8', pins_916: 'Pini 9–16', pins_17: 'Pini 17+', reset: 'Futa vichujio', found: 'zimepatikana', of: 'kati ya',
  dym: 'Ulimaanisha', none: 'Hakuna kipengele kinacholingana na utafutaji huu.', missing: 'Kipengele kinakosekana?', missing_hint: 'Kitafute kwenye tovuti zinazoaminika au kitupendekeze',
  nf_title: 'Bado hakimo kwenye katalogi yetu', nf_body: 'Angalia vyanzo hivi vinavyoaminika kwa karatasi ya data, mpangilio wa pini na alama, kisha kiongeze hapa chini: unaweza kukitumia mara moja na tutakiweka kwenye katalogi kwa kila mtu.',
  nf_open: 'Hufungua tovuti kwenye kichupo kipya na utafutaji wako; hakuna kingine kinachotumwa.', src_parts: 'Vipengele na karatasi za data', src_models: 'Alama na nyayo', src_learn: 'Elewa saketi',
  nf_add: 'Ongeza kipengele hiki', f_ref: 'Namba au jina', f_title: 'Ni nini? (kichwa kifupi)', f_cat: 'Kundi', f_pins: 'Majina ya pini kwa mpangilio (pini 1, 2, 3…)', f_pins_ph: 'mf. VIN, OUT, GND, FB, ON/OFF', f_ds: 'Kiungo cha karatasi ya data (https://…)', f_note: 'Maelezo (kifurushi, ulikoona…)',
  use: 'Tumia kwenye mchoro wangu', send: 'Kipendekeze kwa katalogi (GitHub)', copy: 'Nakili karatasi', copied: 'Imenakiliwa', need_pins: 'Toa majina ya pini angalau 2 ili kuweka kipengele.', saved: 'Imehifadhiwa kwenye kifaa hiki', mine: 'Maombi yangu', thanks: 'Asante: kila kipengele unachopendekeza kinasaidia wote.', sim: 'Mpangilio wa pini tu, hakifanyiwi majaribio.',
  c: { Capacitors: 'Vikondakta (capacitors)', Resistors: 'Vipingamizi', Diodes: 'Diodi', Transistors: 'Transistor', 'Power Management': 'Nguvu: buck, boost, LDO, chaja', Audio: 'Sauti na vikuza', Memory: 'Kumbukumbu', Connectors: 'Viunganishi', Sensors: 'Vihisi na moduli', Logic: 'Mantiki', Displays: 'Skrini' } as unknown as string,
};
const ar: CT = {
  circuits: 'دارات كاملة (مشاريع موجّهة)',
  examples: 'أمثلة', missions: 'مهام',
  videos: 'فيديوهات', video_fr: 'فيديو بالفرنسية',
  ph: 'ابحث: مكوّن أو وظيفة أو قيمة (مثل ملف، buck، فئة D، LM2596)…', cat_all: 'كل الفئات', pkg_all: 'أي غلاف', pins_all: 'أي عدد من الأطراف', pins_le3: '2–3 أطراف', pins_48: '4–8 أطراف', pins_916: '9–16 طرفًا', pins_17: '17 طرفًا فأكثر', reset: 'مسح المرشحات', found: 'نتيجة', of: 'من',
  dym: 'هل تقصد', none: 'لا يوجد مكوّن يطابق هذا البحث.', missing: 'مكوّن ناقص؟', missing_hint: 'ابحث عنه في مواقع موثوقة أو اقترحه علينا',
  nf_title: 'غير موجود في فهرسنا بعد', nf_body: 'راجع هذه المصادر الموثوقة للحصول على ورقة البيانات وترتيب الأطراف والرمز، ثم أضفه أدناه: يمكنك استخدامه فورًا وسنضيفه إلى الفهرس للجميع.',
  nf_open: 'يفتح الموقع في تبويب جديد مع بحثك؛ ولا يُرسل شيء آخر.', src_parts: 'المكوّنات وأوراق البيانات', src_models: 'الرموز والبصمات', src_learn: 'فهم الدارة',
  nf_add: 'أضف هذا المكوّن', f_ref: 'الرقم أو الاسم', f_title: 'ما هو؟ (عنوان قصير)', f_cat: 'الفئة', f_pins: 'أسماء الأطراف بالترتيب (الطرف 1، 2، 3…)', f_pins_ph: 'مثل VIN, OUT, GND, FB, ON/OFF', f_ds: 'رابط ورقة البيانات (https://…)', f_note: 'ملاحظة (الغلاف، أين رأيته…)',
  use: 'استخدمه في مخططي', send: 'اقترحه على الفهرس (GitHub)', copy: 'انسخ البطاقة', copied: 'تم النسخ', need_pins: 'أدخل اسمي طرفين على الأقل لوضع المكوّن.', saved: 'محفوظ على هذا الجهاز', mine: 'طلباتي', thanks: 'شكرًا: كل مكوّن تقترحه يفيد الجميع.', sim: 'ترتيب الأطراف فقط، غير مُحاكى.',
  c: { Capacitors: 'مكثفات', Resistors: 'مقاومات', Diodes: 'ثنائيات', Transistors: 'ترانزستورات', 'Power Management': 'الطاقة: buck وboost وLDO وشواحن', Audio: 'الصوت والمضخمات', Memory: 'الذاكرة', Connectors: 'موصلات', Sensors: 'مستشعرات ووحدات', Logic: 'منطق', Displays: 'شاشات' } as unknown as string,
};
const ALL: Record<Lang, CT> = { fr, en, de, es, pt, sw, ar };
export function ct(l: Lang): { s: (k: string) => string; cat: (c: string) => string } {
  const cats = (o: CT) => (o.c as unknown as Record<string, string>) ?? {};
  return { s: k => (ALL[l]?.[k] as string) ?? (en[k] as string) ?? k, cat: c => cats(ALL[l])[c] ?? cats(en)[c] ?? c };
}
