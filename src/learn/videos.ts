// Vidéos de la série « les composants » (chaîne YouTube, en français) : une version longue et un Short par composant.
// Chaque vidéo est programmée : le lien n'apparaît qu'à partir de sa date de publication, pour ne jamais ouvrir une vidéo encore privée.
// [id, titre, identifiant de la vidéo longue, identifiant du Short, date de la longue, date du Short, mots-clés (toutes langues, sans accent)]
export type VideoRow = [string, string, string, string, string, string, string];
export const VIDEOS: VideoRow[] = [
  ['resistance', "La résistance", 'CZhih709nCA', 's5DhZAkfr7E', '2026-01-01', '2026-01-01', 'resistor resistance ohm'],
  ['potentiometre', "Le potentiomètre", 'Ufe6rxUr0xI', '8MLZqk7bV-Q', '2026-01-01', '2026-01-01', 'potentiometer pot rheostat'],
  ['thermistance', "La thermistance CTN / CTP", '283cXgdfDDQ', 'vR_fa773qEU', '2026-01-01', '2026-01-01', 'thermistor ntc ptc temperature ctn'],
  ['photoresistance', "La photorésistance (LDR)", 'y0qhIwNBrbM', 'SM8-6y92NL8', '2026-01-01', '2026-01-01', 'photoresistor ldr light sensor lumiere'],
  ['varistance', "La varistance", 'N39HjPFpTC0', 'KX8gJY9UtpQ', '2026-11-18', '2026-11-19', 'varistor mov surge surtension'],
  ['fusible', "Le fusible et le PTC", '09hqOExLmBw', 'Vy2_ySC0wXE', '2026-11-24', '2026-11-25', 'fuse ptc fusible protection'],
  ['condensateur', "Le condensateur", 'L7toX_cFRoc', 'dT0cyRWqOo0', '2026-11-30', '2026-12-01', 'capacitor capacitance condensateur'],
  ['supercondensateur', "Le supercondensateur", '1FUu2uN_JeY', 'XTSm45vrYLs', '2026-12-06', '2026-12-07', 'supercapacitor supercap ultracapacitor'],
  ['bobine', "La bobine (inductance)", 'YTmCBVxDEco', 'OEvUSfQET-Y', '2026-12-12', '2026-12-13', 'inductor inductance coil bobine self choke'],
  ['ferrite', "La perle de ferrite", '8UDW0wg8WRw', 'XjhGUXBA53M', '2026-12-18', '2026-12-19', 'ferrite bead perle emi'],
  ['transformateur', "Le transformateur", 'e9X4pPJqfxQ', 'T0Ha8k0eVVE', '2026-12-24', '2026-12-25', 'transformer transformateur'],
  ['quartz', "Le quartz", 'sz7TJ2Ai53Q', 'LWBamT75F_A', '2026-12-30', '2026-12-31', 'crystal quartz oscillator resonator horloge'],
  ['interrupteur', "L'interrupteur et le bouton", 'zrqQJLN5YzU', 'n1JkFQleXhE', '2027-01-05', '2027-01-06', 'switch button interrupteur bouton poussoir'],
  ['relais', "Le relais", 'fLErVAQrt5Y', 'EscPXexZT_k', '2027-01-11', '2027-01-12', 'relay relais contact'],
  ['buzzer', "Le buzzer et le piézo", '35WtfchEPgs', 'F_H1YFbCh9A', '2027-01-17', '2027-01-18', 'buzzer piezo speaker sounder'],
  ['diode', "La diode", 'K8ssmmp8Mgs', '60l1rRU5rbI', '2027-01-23', '2027-01-24', 'diode rectifier redresseuse'],
  ['zener', "La diode Zener", 's5tqRx-XLoY', 'gtd-F_xj5DE', '2027-01-29', '2027-01-30', 'zener diode regulation tension reference'],
  ['schottky', "La diode Schottky", 'QVLUCrWQjhE', 'oe3YM40S_zI', '2027-02-04', '2027-02-05', 'schottky diode fast'],
  ['led', "La LED", 'jwMBa-5A9qI', 'GbFb-jXH2NQ', '2027-02-10', '2027-02-11', 'led light emitting diode del'],
  ['tvs', "La diode TVS", 'oxsSH90UOXQ', 'VKxch-0Guw8', '2027-02-16', '2027-02-17', 'tvs diode transient suppressor protection'],
  ['photodiode', "La photodiode", 'VQSUIxS0Pms', 'l8FZjdCb-vI', '2027-02-22', '2027-02-23', 'photodiode light detector'],
  ['bipolaire', "Le transistor bipolaire", 'oOLUuiGTFzU', 'FZZK6w9hYfY', '2027-02-28', '2027-03-01', 'bipolar transistor bjt npn pnp transistor'],
  ['mosfet', "Le MOSFET", 'qT5g5ezi4rc', '9jOYkgW_S3Y', '2027-03-06', '2027-03-07', 'mosfet transistor fet power'],
  ['jfet', "Le JFET", 'ePaLS_9XARE', 'SDAeAl4O-Lk', '2027-03-12', '2027-03-13', 'jfet transistor fet'],
  ['igbt', "L'IGBT", 'cQJC0x_pcuQ', 'yodRoSE1jKQ', '2027-03-18', '2027-03-19', 'igbt transistor power'],
  ['thyristor', "Le thyristor, le triac et le diac", 'hv3FgOqoh_8', 'C2apBgieQBU', '2027-03-24', '2027-03-25', 'thyristor scr triac diac gradateur dimmer'],
  ['opto', "L'optocoupleur", '4pi3W5wjhDo', 'Z8Yw7QFPvlk', '2027-03-30', '2027-03-31', 'optocoupler opto isolator isolation photocoupleur'],
  ['aop', "L'amplificateur opérationnel (AOP)", 'jXWzjtntzuo', '9S0zr7liELE', '2027-04-05', '2027-04-06', 'op amp opamp operational amplifier aop opv amplificateur operationnel inverseur additionneur'],
  ['comparateur', "Le comparateur", '3HDuJZb1Ed8', 'Ug2MNr71GzM', '2027-04-11', '2027-04-12', 'comparator comparateur schmitt hysteresis lm393'],
  ['regulateur', "Le régulateur linéaire et LDO", 'bZERCPWU9J0', '5z1BlNEE-zk', '2027-04-17', '2027-04-18', 'regulator ldo linear lm7805 lm317 regulateur'],
  ['decoupage', "Le régulateur à découpage", 'g7zxGMwnwg8', 'xY7f21vASPI', '2027-04-23', '2027-04-24', 'switching buck boost converter smps decoupage alimentation'],
  ['ne555', "Le NE555", '9bNi59OKEJI', 'ACo9JIOfYcY', '2027-04-29', '2027-04-30', 'ne555 555 timer temporisateur monostable astable'],
  ['portes', "Les portes logiques", '29oidSoaHS4', 't_1cAHKpkZo', '2027-05-05', '2027-05-06', 'logic gates and or not nand nor xor portes logiques'],
  ['mcu', "Le microcontrôleur", 'fvFT3QmnA5Q', 'IhsEXq1RPPg', '2027-05-11', '2027-05-12', 'microcontroller mcu arduino stm32 esp32 pic microcontroleur'],
  ['can', "Le CAN et le CNA", 'eufEaN5tgPk', '131dNt3UatA', '2027-05-17', '2027-05-18', 'adc dac converter can cna convertisseur analogique numerique'],
];
export const longUrl = (id: string) => `https://youtu.be/${id}`;
export const shortUrl = (id: string) => `https://youtube.com/shorts/${id}`;
