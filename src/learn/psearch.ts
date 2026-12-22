// Recherche des circuits complets (projets guidés) avec le même moteur que les pièces : synonymes, classement, fautes de frappe.
import type { Lang } from '../i18n';
import { query, type SearchItem } from '../core/catsearch';
import { pick, type Project } from './projects';
import { TITLES, missionTitle, RELAY_NAME } from '../ui/missionContext';
import { AOP_IDS, aopName } from '../ui/aopNames';
import { VIDEOS, longUrl, shortUrl } from './videos';

export interface CircuitHit { id: string; title: string; goal: string; level: number; min: number }
export function searchCircuits(projects: Project[], q: string, lang: Lang, limit = 6): CircuitHit[] {
  if (!q.trim()) return [];
  const items: (SearchItem & { p0: Project })[] = projects.map(p => { const x = pick(p.t, lang); return { id: p.id, t: x.title, c: p.cat, n: [], d: [x.goal, ...x.concepts, ...x.parts].join(' '), a: [p.t.en.title, p.t.fr.title], p0: p }; });
  return query(items, q, {}, limit).map(i => { const x = pick(i.p0.t, lang); return { id: i.p0.id, title: x.title, goal: x.goal, level: i.p0.level, min: i.p0.min }; });
}

// Exemples et missions : mêmes règles de recherche (ils s'ouvrent depuis les menus du haut, la barre les rend trouvables).
export interface ActionHit { kind: 'example' | 'mission'; id: string; title: string }
const EXAMPLES: [string, string, string][] = [['led', 'LED', 'led pile battery resistance resistor circuit simple'], ['555', 'NE555', '555 ne555 timer minuterie temporisateur astable oscillateur clignotant'], ['relay', '', 'relay relais bobine'], ['esp32', 'ESP32', 'esp32 wifi bluetooth microcontroleur microcontroller']];
// Mots-clés des montages AOP (toutes langues, sans accent) : inverseur, additionneur, etc.
const AOP_WORDS: Record<(typeof AOP_IDS)[number], string> = {
  'aop-inv': 'aop opv opamp amplificateur operationnel ampli op inverseur inverting invertierend inversor gain negatif',
  'aop-noninv': 'aop opv opamp amplificateur operationnel ampli op non inverseur non inverting nichtinvertierend no inversor gain',
  'aop-follower': 'aop opv opamp amplificateur operationnel ampli op suiveur follower buffer tampon spannungsfolger seguidor adaptateur impedance',
  'aop-sum': 'aop opv opamp amplificateur operationnel ampli op additionneur sommateur summer summing addierer sumador somador',
  'aop-diff': 'aop opv opamp amplificateur operationnel ampli op soustracteur differentiel difference subtractor differential subtrahierer restador subtrator',
  'aop-int': 'aop opv opamp amplificateur operationnel ampli op integrateur integrator rampe ramp integrierer integrador',
  'aop-cmp': 'aop opv opamp amplificateur operationnel ampli op comparateur comparator schmitt seuil threshold komparator comparador',
};
const MISSION_AOP: Record<string, string> = { opto: 'optocoupleur optocoupler opto isolator photocoupleur optokoppler optoacoplador pc817 4n35 isolation isolement قارن ضوئي', photo: 'photodiode fotodiode fotodiodo fotodiodi bpw34 lumiere light licht luz mwanga capteur sensor دايود ضوئي', toggle: 'interrupteur inverseur levier va-et-vient switch toggle spdt schalter umschalter interruptor conmutador swichi مفتاح', quartz: 'quartz cristal crystal xtal quarz cuarzo quartzo kwatzi كوارتز resonateur resonance horloge clock oscillateur frequence', xfmr: 'transformateur transformer trafo transformador transfoma محول محوّل bobinage enroulement alternatif isolation', aopinv: AOP_WORDS['aop-inv'], aopcmp: AOP_WORDS['aop-cmp'], mosfet: 'mosfet fet transistor canal n n-channel irlz44n grille gate drain source interrupteur switch schalter interruptor swichi', thyristor: 'thyristor scr tiristor tirístor tyristor ثايرستور gachette gate anode cathode bt169 2n5060 amorcage latch verrouillage maintien', triac: 'triac bt136 bt137 btb16 mac97 gradateur dimmer secteur ac wechselstrom alternatif ترياك tiristor gachette gate', diac: 'diac db3 declencheur trigger gradateur dimmer claquage breakover seuil threshold ديالك', igbt: 'igbt transistor grille gate collecteur collector emetteur emitter interrupteur switch schalter interruptor swichi moteur motor fgh40n60 irg4bc20', jfet: 'jfet fet j201 transistor canal n n-channel grille gate drain source pincement pinch-off autopolarisation normalement passant normally on', pmos: 'mosfet fet transistor canal p p-channel pmos irf9540 irf9540n ao3401 grille gate drain source cote positif high-side interrupteur switch p-kanal', pnp: 'pnp transistor bipolaire bipolar 2n3906 bc557 tip32c base collecteur collector emetteur emitter cote positif high-side interrupteur switch schalter interruptor swichi', inductor: 'inductance bobine self coil inductor spule bobina indutor koili ملف henry court-circuit continu dc', zener: 'zener diode z-diode bzx55 bzt52 1n4733 regulateur regulator reference tension voltage seuil threshold inverse reverse diodo زينر', schottky: 'schottky diode 1n5819 1n5822 ss34 bat54 chute de tension seuil bas voltage drop protection inversion polarite reverse polarity diodo شوتكي', tvs: 'tvs diode suppresseur transitoires surtension surge protection ecretage clamp smaj12a smaj5.0a esd foudre transient suppressor ueberspannung sobretension', diode: 'diode 1n4148 1n4007 anode cathode sens passant bloquant clapet redresseur rectifier sens inverse reverse forward diodo ثنائي', capacitor: 'condensateur capacite capacitor cap condensador kondensator kapasita farad charge decharge temporisation delay elec cap-elec 1000uf مكثف', ldr: 'ldr photoresistance photorésistance photoresistor fotowiderstand fotorresistencia fotorresistência lumiere light licht luz capteur sensor lumiere nuit night crepusculaire', ntc: 'ntc ctn thermistance thermistor thermistor heißleiter heissleiter termistor termístor thamista temperature température temperatur temperatura joto chaleur heat capteur sensor thermometre مقاومة حرارية ثرمستور', ptc: 'ptc ctp thermistance thermistor kaltleiter termistor termístor thamista temperature température temperatur temperatura joto surchauffe overheating protection capteur sensor مقاومة حرارية ثرمستور', mov: 'mov varistance varistor vdr surtension surge overvoltage überspannung sobretension sobretensão parafoudre protection فاريستور', pot: 'pot potentiomètre potentiometre potentiometer potenciómetro potentiometa rheostat rhéostat resistance variable résistance réglable trimmer luminosité brightness مقياس الجهد', buzzer: 'buzzer actif active aktiver summer bipeur alarme alarm besouro zumbador piezo طنان', melody: 'melodie mélodie melody ding dong tone note buzzer passif passive piezo arduino sonnette doorbell klingel campainha timbre kengele', relaydir: 'relais relay relais bobine coil contact NO NC relé relei مرحل découverte discover', latch: 'auto-maintien automaintien self holding latch latching selbsthaltung auto-retencion autorretención auto-retenção marche arrêt start stop relais relay إمساك ذاتي', fuse: 'fusible fuse sicherung fusivel fusível calibre rating surintensite overcurrent protection ptc-resettable rearmable resettable fyuzi منصهر' }; // les missions AOP se trouvent avec les mêmes mots que les montages
export function searchActions(q: string, lang: Lang, limit = 9): ActionHit[] {
  if (!q.trim()) return [];
  const ex: (SearchItem & { k: ActionHit['kind'] })[] = EXAMPLES.map(([id, t, d]) => ({ id, t: t || RELAY_NAME[lang] || 'Relais', c: 'example', n: [], d, a: [t || 'Relais'], k: 'example' }));
  const aop: (SearchItem & { k: ActionHit['kind'] })[] = AOP_IDS.map(id => ({ id, t: aopName(id, lang), c: 'example', n: [], d: AOP_WORDS[id], a: [aopName(id, 'fr'), aopName(id, 'en')], k: 'example' }));
  const ms: (SearchItem & { k: ActionHit['kind'] })[] = (Object.keys(TITLES) as (keyof typeof TITLES)[]).map(id => ({ id, t: missionTitle(id, lang), c: 'mission', n: [], d: MISSION_AOP[id] ?? id, a: [TITLES[id], missionTitle(id, 'en')], k: 'mission' }));
  return query([...ex, ...aop, ...ms], q, {}, limit).map(i => ({ kind: i.k, id: i.id, title: i.t }));
}

// Vidéos de la série « les composants » : seulement celles déjà publiées (la date du jour est passée).
export interface VideoHit { id: string; title: string; url: string; short?: string }
export function searchVideos(q: string, now = new Date(), limit = 3): VideoHit[] {
  if (!q.trim()) return []; const day = now.toISOString().slice(0, 10);
  const items: (SearchItem & { row: typeof VIDEOS[number] })[] = VIDEOS.filter(v => v[4] <= day).map(v => ({ id: v[0], t: v[1], c: 'video', n: [], d: v[6], a: [v[0]], row: v }));
  return query(items, q, {}, limit).map(i => ({ id: i.row[0], title: i.row[1], url: longUrl(i.row[2]), ...(i.row[5] <= day ? { short: shortUrl(i.row[3]) } : {}) }));
}
