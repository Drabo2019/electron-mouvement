// Studio IoT : textes en français et en anglais (les autres langues retombent sur l'anglais).
import type { Lang } from '../i18n';
import type { Kind, Proto } from './catalog';
import type { Lens } from './lens';
import { mkNotes } from './notes';
import { OTHER } from './textX';

const fr = {
  title: 'Studio IoT', intro: "Dessinez le système entier : capteurs, carte, radio, nuage, analyse. Le diagramme est la source : il contrôle votre conception, choisit les bibliothèques, calcule l'autonomie et écrit le squelette du firmware.",
  fromCircuit: 'Reprendre le schéma électrique', example: 'Exemple : station météo solaire LoRa', clear: 'Tout effacer', add: 'Ajouter', kind: { sensor: 'Capteurs', actuator: 'Actionneurs', mcu: 'Cartes', circuit: 'Circuits et modules', gateway: 'Passerelles', cloud: 'Nuage', analytics: 'Analyse' } as Record<Kind, string>,
  lens: { data: 'Données', energy: 'Énergie', latency: 'Latence', risk: 'Risques', cost: 'Coût' } as Record<Lens, string>,
  lensHelp: { data: 'Octets par jour sur chaque liaison : ce que le réseau et le nuage devront porter.', energy: "Énergie par message et autonomie : la radio coûte presque toujours plus que le capteur.", latency: 'Temps de chaque liaison : le maillon le plus long limite la réactivité.', risk: 'Chaque constat de conception, en rouge (erreur) ou orange (attention).', cost: 'Prix des composants et abonnement mensuel estimé.' } as Record<Lens, string>,
  replaceAsk: 'Remplacer le diagramme actuel ?', empty: 'Le diagramme est vide. Reprenez votre schéma électrique, chargez l\'exemple, ou ajoutez une carte puis ses capteurs.',
  link: 'Relier à…', linking: 'Cliquez sur le composant à relier (Échap pour annuler).', unlink: 'Supprimer la liaison', del: 'Supprimer le composant', rename: 'Nom', type: 'Modèle',
  rate: 'Messages par heure', power: 'Alimentation', usb: 'USB / secteur', battery: 'Batterie', mah: 'Capacité (mAh)', addr: 'Adresse I²C', shifter: 'Convertisseur de niveau présent', proto: 'Protocole', pin: 'Broche', tls: 'Chiffrement TLS', site: 'Racine des sujets MQTT',
  tabs: { props: 'Propriétés', checks: 'Contrôles', libs: 'Bibliothèques', trace: 'Trace', code: 'Code', analysis: 'Analyse' }, pick: 'Cliquez sur un composant ou une liaison.',
  libFor: 'Carte', why: 'Demandée par', dep: 'dépendance', manual: 'ajoutée', skip: 'Retirer', restore: 'Rétablir', addLib: 'Ajouter une bibliothèque', search: 'Chercher (nom ou usage)', flash: 'Mémoire programme estimée', core: 'fournie avec la carte', status: { ok: 'compatible', incompatible: 'incompatible avec cette puce', conflict: 'en conflit' } as Record<string, string>,
  cli: 'Script arduino-cli', pio: 'platformio.ini', copy: 'Copier', copied: 'Copié', download: 'Télécharger', skipped: 'Retirées à la main',
  traceFrom: 'Mesure de', traceTo: 'jusqu\'à', total: 'Total', weakest: 'Maillon le plus lent', costly: 'Maillon le plus coûteux en énergie', ms: 'ms', mj: 'mJ', noSensor: 'Ajoutez un capteur relié à une carte pour suivre sa mesure.', noPath: 'Cette mesure ne mène nulle part : reliez la carte à une passerelle ou au nuage.',
  whatIf: 'Et si… la cadence changeait ?', days: 'jours d\'autonomie', mains: 'sur secteur ou USB', solar: 'autonome grâce au solaire', perHour: 'messages par heure',
  code: 'Firmware', contract: 'Contrat des messages', diagram: 'Diagramme', fwNote: "Squelette généré, ni compilé ni testé ici : relisez-le, remplacez les valeurs « TODO » (Wi-Fi, serveur), puis essayez sur la carte.", picNote: 'Cette puce n\'est pas générée (MPLAB X et XC8).',
  signal: 'Signal simulé', hi: 'Seuil haut', lo: 'Seuil bas', zlim: 'Sensibilité (écarts-types)', spike: 'Injecter une valeur aberrante', events: 'Événements', noSource: 'Reliez un capteur en amont pour analyser sa mesure.', pickAnalytics: 'Ajoutez un nœud d\'analyse (règle, anomalie, tendance) relié au nuage.',
  kpi: { data: 'par mois', msgs: 'messages par mois', life: 'autonomie', slow: 'trajet le plus lent', errors: 'erreurs', warns: 'attentions', bom: 'matériel', month: 'par mois (nuage)' },
  sim: 'Simuler ce firmware', simNoSim: "Cette puce n'est pas simulée.", simNotes: mkNotes({ intro: 'Simulation générée par le Studio IoT.', st: '{n} : un potentiomètre tient lieu de sonde (faites-le glisser pour changer la mesure).', sy: "{n} : valeurs synthétiques, le simulateur n'a pas ce capteur.", sk: '{n} : non simulé.', net: 'Le message part sur le moniteur série au lieu de {p}.', go: 'Lancez la simulation : le moniteur série affiche un message toutes les 2 s.' }),
  wire: 'Glisser pour relier', wireHelp: "Mode glisser-déposer : tirez d'un composant vers un autre pour les relier (Échap pour quitter).",
  savedIn: 'Gardé dans le fichier du projet (.dez).', exportSvg: 'Diagramme SVG', exportMd: 'Mermaid',
  err: { flow: "Ces deux composants ne peuvent pas être reliés dans ce sens : la mesure monte du capteur vers la carte, puis vers le nuage.", proto: 'Aucun protocole commun entre ces deux composants.', dup: 'Cette liaison existe déjà.', pins: 'Plus de broche libre adaptée sur cette carte.' } as Record<string, string>,
  interpret: (u: string, s: { min: number; max: number; mean: number; at: number; events: number; slope: number; eta?: number }) => `Sur 24 h : moyenne ${s.mean.toFixed(1)} ${u}, de ${s.min.toFixed(1)} à ${s.max.toFixed(1)} ${u} (maximum à ${String(Math.floor(s.at * 5 / 60)).padStart(2, '0')} h ${String(s.at * 5 % 60).padStart(2, '0')}). ${s.events ? `${s.events} événement(s) détecté(s) : vérifiez d'abord le capteur et son câblage avant de conclure à un vrai phénomène.` : 'Aucun événement : le signal reste dans ses limites.'} ${Math.abs(s.slope) < 1e-3 ? 'Tendance plate.' : `Tendance ${s.slope > 0 ? 'à la hausse' : 'à la baisse'}${s.eta ? `, limite atteinte dans environ ${Math.round(s.eta * 5 / 60 * 10) / 10} h` : ''}.`}`,
  finding: {
    orphan: ([n]) => `${n} n'est relié à rien.`, bus: ([n, p, ok]) => `${n} ne parle pas « ${p} » (il utilise : ${ok}).`,
    'level-hi': ([n, v, m, mv]) => `${n} sort des signaux ${v} V, mais ${m} supporte ${mv} V sur ses broches : il faut un convertisseur de niveau (ou un diviseur de tension).`,
    'level-lo': ([n, mv, v]) => `${n} n'accepte que ${v} V au maximum, alors que la carte sort ${mv} V : ajoutez un convertisseur de niveau, sans quoi le composant risque d'être détruit.`,
    supply: ([n, v, mv]) => `${n} demande au moins ${v} V, la carte donne ${mv} V : alimentez-le par la broche 5 V (VIN, VBUS), pas par 3V3.`,
    peak: ([n, p, m]) => `${n} peut tirer ${p} mA en pointe : donnez-lui sa propre alimentation, sinon ${m} redémarrera (chute de tension).`,
    'pin-dup': ([p, a, b]) => `La broche ${p} est utilisée par ${a} et par ${b}.`, 'adc-pin': ([p, n]) => `${p} n'a pas de convertisseur analogique : ${n} ne peut pas y lire une tension.`,
    adc2: ([p, n]) => `${p} (ADC2) cesse de fonctionner quand le Wi-Fi est actif : déplacez ${n} sur une broche ADC1 (32 à 39).`, 'pwm-pin': ([p, n]) => `${p} n'a pas de PWM matériel pour ${n}.`, strap: ([p, n]) => `${p} sert au démarrage de la puce : ${n} peut empêcher la carte de démarrer ou de se téléverser.`,
    'i2c-addr': ([x, y, ad, alt]) => `${x} et ${y} ont la même adresse I²C ${ad}, le bus ne les distinguera pas.${alt ? ` Changez l'adresse de l'un en ${alt} (broche ADDR/SDO).` : ''}`,
    radio: ([m, r]) => `${m} n'a pas de radio ${r}. Ajoutez un module qui la fournit, ou changez de carte.`, 'gw-type': ([p, t]) => `Une liaison ${p} doit aboutir à une passerelle, pas à « ${t} ».`, 'gw-proto': ([g, p, ok]) => `${g} ne reçoit pas ${p} (il reçoit : ${ok}).`,
    size: ([p, n, m]) => `Le message fait ${n} octets : ${p} n'en porte que ${m} par trame.`, tls: ([t]) => `La liaison vers ${t} n'est pas chiffrée : identifiants et mesures circulent en clair.`,
    rail: ([m, n, mx]) => `Les composants tirent ${n} mA, ${m} n'en fournit que ${mx} mA.`, 'rail-high': ([m, n, mx]) => `Les composants tirent ${n} mA sur ${mx} mA disponibles sur ${m} : peu de marge.`,
    'no-uplink': ([m]) => `${m} mesure mais n'envoie rien : les données restent sur la carte.`, battery: ([m, d, r]) => `Sur batterie, ${m} tiendrait ${d} jours à ${r} messages par heure : espacez les envois ou ajoutez un panneau solaire.`,
    'lib-arch': ([l, m, a]) => `La bibliothèque ${l} n'existe pas pour la puce de ${m} (${a}).`, 'lib-conflict': ([l, o, m]) => `${l} et ${o} se gênent sur ${m} : gardez-en une seule.`, 'no-consumer': ([c]) => `${c} reçoit des données que rien n'analyse.`,
  } as Record<string, (a: string[]) => string>,
};
export type Text = typeof fr;
const en: Text = {
  title: 'IoT Studio', intro: 'Draw the whole system: sensors, board, radio, cloud, analytics. The diagram is the source: it checks your design, picks the libraries, estimates battery life and writes the firmware skeleton.',
  fromCircuit: 'Import the electrical schematic', example: 'Example: solar LoRa weather station', clear: 'Clear all', add: 'Add', kind: { sensor: 'Sensors', actuator: 'Actuators', mcu: 'Boards', circuit: 'Circuits and modules', gateway: 'Gateways', cloud: 'Cloud', analytics: 'Analytics' },
  lens: { data: 'Data', energy: 'Energy', latency: 'Latency', risk: 'Risks', cost: 'Cost' },
  lensHelp: { data: 'Bytes per day on each link: what the network and the cloud must carry.', energy: 'Energy per message and battery life: the radio almost always costs more than the sensor.', latency: 'Time of each link: the slowest one limits responsiveness.', risk: 'Every design finding, red (error) or orange (warning).', cost: 'Parts price and estimated monthly subscription.' },
  replaceAsk: 'Replace the current diagram?', empty: 'The diagram is empty. Import your electrical schematic, load the example, or add a board and then its sensors.',
  link: 'Connect to…', linking: 'Click the component to connect (Esc to cancel).', unlink: 'Delete link', del: 'Delete component', rename: 'Name', type: 'Model',
  rate: 'Messages per hour', power: 'Power', usb: 'USB / mains', battery: 'Battery', mah: 'Capacity (mAh)', addr: 'I²C address', shifter: 'Level shifter fitted', proto: 'Protocol', pin: 'Pin', tls: 'TLS encryption', site: 'MQTT topic root',
  tabs: { props: 'Properties', checks: 'Checks', libs: 'Libraries', trace: 'Trace', code: 'Code', analysis: 'Analysis' }, pick: 'Click a component or a link.',
  libFor: 'Board', why: 'Required by', dep: 'dependency', manual: 'added', skip: 'Remove', restore: 'Restore', addLib: 'Add a library', search: 'Search (name or use)', flash: 'Estimated program memory', core: 'ships with the board', status: { ok: 'compatible', incompatible: 'not compatible with this chip', conflict: 'conflicts' },
  cli: 'arduino-cli script', pio: 'platformio.ini', copy: 'Copy', copied: 'Copied', download: 'Download', skipped: 'Removed by hand',
  traceFrom: 'Measurement from', traceTo: 'up to', total: 'Total', weakest: 'Slowest step', costly: 'Most energy-hungry step', ms: 'ms', mj: 'mJ', noSensor: 'Add a sensor connected to a board to follow its measurement.', noPath: 'This measurement goes nowhere: connect the board to a gateway or the cloud.',
  whatIf: 'What if… the rate changed?', days: 'days of battery', mains: 'mains or USB powered', solar: 'self-sufficient thanks to solar', perHour: 'messages per hour',
  code: 'Firmware', contract: 'Message contract', diagram: 'Diagram', fwNote: 'Generated skeleton, neither compiled nor tested here: read it, replace the "TODO" values (Wi-Fi, server), then try it on the board.', picNote: 'This chip is not generated (MPLAB X and XC8).',
  signal: 'Simulated signal', hi: 'High threshold', lo: 'Low threshold', zlim: 'Sensitivity (standard deviations)', spike: 'Inject an outlier', events: 'Events', noSource: 'Connect a sensor upstream to analyse its measurement.', pickAnalytics: 'Add an analytics node (rule, anomaly, trend) connected to the cloud.',
  kpi: { data: 'per month', msgs: 'messages per month', life: 'battery life', slow: 'slowest path', errors: 'errors', warns: 'warnings', bom: 'hardware', month: 'per month (cloud)' },
  sim: 'Simulate this firmware', simNoSim: 'This chip is not simulated.', simNotes: mkNotes({ intro: 'Simulation generated by IoT Studio.', st: '{n}: a potentiometer stands in for the probe (drag it to change the reading).', sy: '{n}: synthetic values, the simulator does not have this sensor.', sk: '{n}: not simulated.', net: 'The message goes to the serial monitor instead of {p}.', go: 'Start the simulation: the serial monitor shows a message every 2 s.' }),
  wire: 'Drag to connect', wireHelp: 'Drag-and-drop mode: drag from one component to another to connect them (Esc to leave).',
  savedIn: 'Saved in the project file (.dez).', exportSvg: 'SVG diagram', exportMd: 'Mermaid',
  err: { flow: 'These two components cannot be connected this way: a measurement flows from the sensor to the board, then to the cloud.', proto: 'No protocol in common between these two components.', dup: 'This link already exists.', pins: 'No suitable free pin left on this board.' },
  interpret: (u, s) => `Over 24 h: mean ${s.mean.toFixed(1)} ${u}, from ${s.min.toFixed(1)} to ${s.max.toFixed(1)} ${u} (peak at ${String(Math.floor(s.at * 5 / 60)).padStart(2, '0')}:${String(s.at * 5 % 60).padStart(2, '0')}). ${s.events ? `${s.events} event(s) detected: check the sensor and its wiring first before concluding it is a real phenomenon.` : 'No event: the signal stays within its limits.'} ${Math.abs(s.slope) < 1e-3 ? 'Flat trend.' : `Trend ${s.slope > 0 ? 'rising' : 'falling'}${s.eta ? `, limit reached in about ${Math.round(s.eta * 5 / 60 * 10) / 10} h` : ''}.`}`,
  finding: {
    orphan: ([n]) => `${n} is not connected to anything.`, bus: ([n, p, ok]) => `${n} does not speak "${p}" (it uses: ${ok}).`,
    'level-hi': ([n, v, m, mv]) => `${n} outputs ${v} V signals but ${m} tolerates ${mv} V on its pins: add a level shifter (or a voltage divider).`,
    'level-lo': ([n, mv, v]) => `${n} accepts ${v} V at most, but the board outputs ${mv} V: add a level shifter or the part may be destroyed.`,
    supply: ([n, v, mv]) => `${n} needs at least ${v} V and the board gives ${mv} V: power it from the 5 V pin (VIN, VBUS), not 3V3.`,
    peak: ([n, p, m]) => `${n} can draw ${p} mA at peak: give it its own supply, otherwise ${m} will reset (voltage drop).`,
    'pin-dup': ([p, a, b]) => `Pin ${p} is used by both ${a} and ${b}.`, 'adc-pin': ([p, n]) => `${p} has no analog converter: ${n} cannot read a voltage there.`,
    adc2: ([p, n]) => `${p} (ADC2) stops working while Wi-Fi is on: move ${n} to an ADC1 pin (32 to 39).`, 'pwm-pin': ([p, n]) => `${p} has no hardware PWM for ${n}.`, strap: ([p, n]) => `${p} is used at boot: ${n} may stop the board from starting or flashing.`,
    'i2c-addr': ([x, y, ad, alt]) => `${x} and ${y} share I²C address ${ad}: the bus cannot tell them apart.${alt ? ` Change one to ${alt} (ADDR/SDO pin).` : ''}`,
    radio: ([m, r]) => `${m} has no ${r} radio. Add a module that provides it, or change board.`, 'gw-type': ([p, t]) => `A ${p} link must end at a gateway, not at "${t}".`, 'gw-proto': ([g, p, ok]) => `${g} does not receive ${p} (it receives: ${ok}).`,
    size: ([p, n, m]) => `The message is ${n} bytes: ${p} carries only ${m} per frame.`, tls: ([t]) => `The link to ${t} is not encrypted: credentials and readings travel in clear.`,
    rail: ([m, n, mx]) => `The parts draw ${n} mA but ${m} supplies only ${mx} mA.`, 'rail-high': ([m, n, mx]) => `The parts draw ${n} mA of the ${mx} mA ${m} can supply: little margin.`,
    'no-uplink': ([m]) => `${m} measures but sends nothing: data stays on the board.`, battery: ([m, d, r]) => `On battery, ${m} would last ${d} days at ${r} messages per hour: send less often or add a solar panel.`,
    'lib-arch': ([l, m, a]) => `Library ${l} does not exist for ${m}'s chip (${a}).`, 'lib-conflict': ([l, o, m]) => `${l} and ${o} clash on ${m}: keep only one.`, 'no-consumer': ([c]) => `${c} receives data that nothing analyses.`,
  },
};
export const text = (lang: Lang): Text => lang === 'fr' ? fr : lang === 'en' ? en : OTHER[lang];
export const protoName: Record<Proto, string> = { gpio: 'GPIO', adc: 'ADC', pwm: 'PWM', i2c: 'I²C', spi: 'SPI', uart: 'UART', onewire: '1-Wire', power: '⚡', ble: 'BLE', wifi: 'Wi-Fi', lora: 'LoRa', ethernet: 'Ethernet', cellular: '4G/GSM', mqtt: 'MQTT', http: 'HTTPS' };
