// Génère public/catalog/extra.json : composants discrets et leurs dérivés, circuits intégrés courants et équivalents,
// puis les pièces proposées par la communauté (scripts/community-parts.json). Brochages = faits des fiches techniques.
// Usage : node scripts/build-extra.mjs      (sans réseau, rejouable : le fichier est entièrement régénéré)
// Une ligne = « numéro | titre | catégorie | broches (espaces) | description | boîtiers (,) | alias (,) | symbole | valeur proposée »
// Les broches sont dans l'ordre des numéros de patte (1, 2, 3…) ; un « / » devant un nom = actif bas.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const L = [];
const add = s => { for (const line of s.trim().split('\n')) { const f = line.split('|').map(x => x.trim()); if (f.length < 4) throw new Error('ligne : ' + line); L.push(f); } };

// ---------- Bobines et magnétique ----------
add(`
INDUCTOR | Inductor (fixed) | Inductors & Magnetics | 1 2 | Generic inductor: choose the value (µH to mH) and the saturation current for your converter. | axial,radial | bobine,self,inductance,choke,inductor | ind | 10µH
L-POWER-SMD | Power inductor, shielded SMD | Inductors & Magnetics | 1 2 | Shielded SMD power inductor for buck/boost converters (CDRH, SRR, NR, XAL series). Pick Isat above the peak current. | SMD-7x7,SMD-10x10,SMD-12x12 | bobine de puissance,power inductor,buck inductor,boost inductor,cdrh,xal,srr | ind | 33µH
L-POWER-TH | Power inductor, through-hole (vertical / drum core) | Inductors & Magnetics | 1 2 | Drum-core leaded power inductor (e.g. 33 µH 3 A typical of LM2596 modules). | radial | bobine radiale,drum core,bobine tambour | ind | 33µH
L-TOROID | Toroidal inductor / winding | Inductors & Magnetics | 1 2 | Toroid on a powdered-iron or ferrite core (T50-52, T68-26...). Winding you make yourself. | T37,T50,T68,T106 | tore,torique,toroid,bobine torique,t50-26,t68-26 | ind | 47µH
L-AIR | Air-core inductor (RF) | Inductors & Magnetics | 1 2 | Air-core coil for RF (antenna matching, filters, VCO). | radial | bobine air,rf coil,self air | ind | 100nH
L-RFCHOKE | RF choke | Inductors & Magnetics | 1 2 | RF choke (axial / molded) to block RF on supply lines. | axial | rf choke,self de choc,bobine de choc | ind | 100µH
L-ADJ | Adjustable inductor (slug-tuned) | Inductors & Magnetics | 1 2 | Variable inductor with ferrite slug. | radial | bobine ajustable,variable inductor,noyau reglable | ind | 1µH
L-COUPLED | Coupled inductor (2 windings) | Inductors & Magnetics | 1 2 3 4 | Two windings on one core (SEPIC, Cuk, flyback-buck). Pins: winding A (1-2), winding B (3-4). | SMD,radial | bobine couplee,sepic,cuk | |
FERRITE-BEAD | Ferrite bead | Inductors & Magnetics | 1 2 | Ferrite bead to filter high-frequency noise on a supply or signal line (0603 to 1812). | 0402,0603,0805,1206 | perle de ferrite,ferrite bead,bead,filtre cem,emi filter,BLM18 | bead | 600R@100MHz
CMC | Common-mode choke | Inductors & Magnetics | 1 2 3 4 | Common-mode choke for USB, mains and CAN. Pins: 1-4 = line A, 2-3 = line B. | SMD,radial | choke mode commun,common mode choke,cem,emc filter,self mode commun | |
TRANSFORMER | Transformer (2 windings) | Inductors & Magnetics | P1 P2 S1 S2 | Generic transformer: primary P1-P2, secondary S1-S2. | EI-30,EI-48,EI-66,PCB | transformateur,transformer,trafo | xfmr | 1:1
TRANSFORMER-CT | Transformer with centre-tapped secondary | Inductors & Magnetics | P1 P2 S1 CT S2 | Mains transformer with centre tap (dual-rail supplies, full-wave rectifier). | EI-30,EI-48,EI-66,PCB | transformateur point milieu,center tap transformer,trafo double | |
TRANSFORMER-FLYBACK | Flyback transformer / coupled winding | Inductors & Magnetics | PRI+ PRI- SEC+ SEC- AUX+ AUX- | Flyback converter transformer with auxiliary winding. | EE,EFD,ER | transformateur flyback,flyback,smps transformer | |
TRANSFORMER-AUDIO | Audio transformer 600Ω / 1:1 | Inductors & Magnetics | P1 P2 S1 S2 | Isolation transformer for audio, telephone lines and DI boxes. | PCB,radial | transformateur audio,600 ohm,isolation audio | |
TRANSFORMER-PULSE | Ethernet pulse transformer | Inductors & Magnetics | TD+ TD- CT1 CT2 RD+ RD- TX+ TX- | Magnetics for 10/100 Ethernet (also built into RJ45 MagJack). | SMD | transformateur ethernet,magjack,lan transformer | |
`);

// ---------- Condensateurs ----------
add(`
CAP-MLCC | Ceramic capacitor, MLCC (X7R / X5R / C0G) | Capacitors | 1 2 | Multilayer ceramic: decoupling (100 nF), filters. X7R/X5R lose capacity under DC bias; C0G (NP0) is stable. Non-polarised. | 0201,0402,0603,0805,1206 | condensateur ceramique,ceramic capacitor,mlcc,decouplage,bypass,x7r,x5r,c0g,np0 | cap | 100nF
CAP-CERAMIC-DISC | Ceramic disc capacitor (leaded) | Capacitors | 1 2 | Radial leaded ceramic disc, pF to 100 nF. | radial | condensateur ceramique disque,disc,ceramic disc | cap | 100nF
CAP-Y5V | Ceramic capacitor Y5V / Z5U (high value, poor stability) | Capacitors | 1 2 | Cheap high-capacity ceramic; capacity drops with temperature and bias. Avoid for precision or converters. | 0805,1206 | y5v,z5u,condensateur ceramique y5v | cap | 1µF
CAP-ELEC | Aluminium electrolytic capacitor (radial) | Capacitors | + - | Polarised: + longer lead, − stripe. Bulk storage and filtering. Keep voltage rating ≥ 1.5× the working voltage. | radial | condensateur electrolytique,electrolytic,chimique,aluminium,elko,cap polarise | capp | 100µF
CAP-ELEC-SMD | Aluminium electrolytic capacitor (SMD can) | Capacitors | + - | Polarised SMD can (Panasonic FK, Nichicon). Stripe/chamfer marks +. | SMD-5x5,SMD-6.3x5.4,SMD-8x10 | electrolytique cms,smd electrolytic | capp | 100µF
CAP-ELEC-LOWESR | Low-ESR aluminium electrolytic (switching supplies) | Capacitors | + - | Low-ESR / high-ripple series (Panasonic FR/FM, Nichicon HZ). Use at the input/output of buck and boost converters. | radial | low esr,faible esr,condensateur esr,hz,fr,smps capacitor | capp | 470µF
CAP-TANTALUM | Tantalum capacitor | Capacitors | + - | Polarised tantalum (case A/B/C/D). Stable, small, but fails short on surge: derate voltage 50 %. | A,B,C,D | condensateur tantale,tantalum,tant | capp | 10µF
CAP-POLYMER | Polymer capacitor (OS-CON / POSCAP / hybrid) | Capacitors | + - | Very low ESR polymer aluminium or tantalum: ideal for DC-DC output. | SMD,radial | condensateur polymere,polymer,os-con,poscap,low esr | capp | 100µF
CAP-FILM | Film capacitor (polyester / polypropylene / MKT) | Capacitors | 1 2 | Non-polarised film: audio coupling, filters, snubbers, mains. | radial,box | condensateur film,mkt,mkp,polyester,polypropylene,mylar | cap | 100nF
CAP-X2 | Safety capacitor X2 (across the mains) | Capacitors | 1 2 | X2 film capacitor, 275 VAC, for mains EMI filters. | box | condensateur x2,safety capacitor,antiparasite secteur,cem secteur | cap | 100nF
CAP-Y2 | Safety capacitor Y2 (line to earth) | Capacitors | 1 2 | Y2 ceramic, 250 VAC, between mains and earth/isolated secondary. | disc | condensateur y2,y1,safety y,antiparasite | cap | 2.2nF
CAP-MICA | Mica / silver-mica capacitor | Capacitors | 1 2 | Precise, stable RF capacitor (pF range). | radial | mica,condensateur mica,silver mica | cap | 100pF
CAP-SUPER | Supercapacitor (EDLC) | Capacitors | + - | Electric double-layer capacitor: 0.1 F to hundreds of F at 2.7–5.5 V. Series cells need balancing. | radial,coin,cylindrical | supercondensateur,supercapacitor,supercap,edlc,ultracapacitor,super condensateur,super capa | capp | 1F
CAP-SUPER-5V5 | Supercapacitor 5.5 V (coin, memory backup) | Capacitors | + - | Coin supercap 5.5 V for RTC / SRAM backup. | coin | supercondensateur 5.5v,backup capacitor,secours rtc,supercap pile bouton | capp | 0.47F
CAP-SUPER-2V7 | Supercapacitor 2.7 V (power cell) | Capacitors | + - | 2.7 V power cell (e.g. 3 F to 3000 F); put two in series with balancing for 5 V. | cylindrical | supercondensateur 2.7v,supercap 3f,supercap 500f,ultracapacitor module | capp | 3F
CAP-TRIMMER | Trimmer capacitor | Capacitors | 1 2 | Adjustable ceramic/plastic trimmer for RF tuning (2–50 pF). | radial,SMD | condensateur ajustable,trimmer capacitor,cta | cap | 10pF
CAP-VAR | Variable capacitor (tuning gang) | Capacitors | 1 2 | Air-spaced tuning capacitor for radios. | gang | condensateur variable,tuning capacitor,cv | cap | 365pF
CAP-FEEDTHRU | Feed-through capacitor | Capacitors | IN OUT GND | Three-terminal EMI feed-through capacitor; far better than a plain capacitor above 100 MHz. | SMD,panel | condensateur traversee,feedthrough,emi 3 terminaux,nfm | |
CAP-ARRAY | Capacitor array (4×) | Capacitors | 1 2 3 4 5 6 7 8 | Four isolated capacitors in one SMD package (1-8, 2-7, 3-6, 4-5). | 0612 | reseau de condensateurs,capacitor network | |
`);
// valeurs usuelles prêtes à poser (dérivés) : MLCC et électrolytiques
for (const [v, sp] of [['10pF', 'C0G'], ['100pF', 'C0G'], ['1nF', 'X7R'], ['10nF', 'X7R'], ['100nF', 'X7R'], ['1µF', 'X7R'], ['4.7µF', 'X5R'], ['10µF', 'X5R'], ['22µF', 'X5R']]) {
  const f = v.replace('µ', 'u'); L.push([`C-${f}-${sp}`, `Ceramic capacitor ${v} ${sp}`, 'Capacitors', '1 2', `${v} ${sp} ceramic: ${/^1?0*(10|100)pF$/.test(v) ? 'oscillator / RF' : /nF$/.test(v) ? 'decoupling, filters' : 'bulk decoupling, DC-DC input/output'}.`, '0402,0603,0805', `condensateur ${f},${f} ceramique,${f} mlcc,${v}`, 'cap', v]);
}
for (const [v, vv] of [['1µF', '50V'], ['10µF', '50V'], ['47µF', '35V'], ['100µF', '25V'], ['220µF', '25V'], ['470µF', '25V'], ['1000µF', '16V'], ['2200µF', '35V'], ['4700µF', '25V']]) {
  const f = v.replace('µ', 'u'); L.push([`CE-${f}-${vv}`, `Electrolytic capacitor ${v} ${vv}`, 'Capacitors', '+ -', `${v} / ${vv} aluminium electrolytic, polarised.`, 'radial', `electrolytique ${f},${f} electrolytic,${f} chimique,${v} ${vv}`, 'capp', v]);
}

// ---------- Résistances et thermistances ----------
add(`
R-FILM | Resistor, metal film (axial) | Resistors | 1 2 | 1/4 W 1 % metal film: the default through-hole resistor. | axial | resistance couche metallique,metal film,resistance 1%,e96,e24 | res | 10k
R-SMD | Resistor, SMD chip | Resistors | 1 2 | Chip resistor 0402–1206, 1 %. | 0402,0603,0805,1206,2512 | resistance cms,smd resistor,chip resistor | res | 10k
R-WIREWOUND | Resistor, wirewound power | Resistors | 1 2 | Wirewound or cement power resistor (2–50 W). | axial,cement | resistance bobinee,resistance de puissance,power resistor,ciment,10w | res | 10R
R-SHUNT | Current-sense shunt resistor | Resistors | 1 2 3 4 | 4-wire Kelvin shunt: 1-2 carry the current, 3-4 sense. Milliohms for INA219 / ACS / ADC measurement. | 2512,4-terminal | shunt,resistance de mesure,sense resistor,kelvin,mesure courant | | 10mR
R-ARRAY | Resistor network (4 or 8 isolated) | Resistors | 1 2 3 4 5 6 7 8 | Isolated resistor array (pull-ups, LED series). | SIP-9,0606,1206 | reseau de resistances,resistor array,network | |
R-SIP | Resistor network SIP (common bus) | Resistors | COM 1 2 3 4 5 6 7 | Bussed SIP-8 network, one common pin: pull-ups on a bus. | SIP-8 | reseau sip,pull-up network,resistances en reseau | |
R-TRIMMER | Trimmer potentiometer (multi-turn / single) | Resistors | 1 2 3 | Trimmer potentiometer: 1 and 3 ends, 2 wiper. | 3296,3386,SMD | potentiometre ajustable,trimmer,resistance ajustable,3296 | |
POT-DUAL | Dual potentiometer (stereo) | Resistors | 1A 2A 3A 1B 2B 3B | Dual-gang potentiometer for stereo volume. | panel | potentiometre double,stereo pot,potentiometre stereo | |
POT-DIGITAL | Digital potentiometer MCP41010 | Resistors | /CS SCK SI VSS PB0 PW0 PA0 VDD | 10 kΩ 8-bit SPI digital potentiometer (MCP41010, same pinout as MCP41050/41100). | DIP-8,SOIC-8 | potentiometre numerique,digital pot,mcp41010,mcp41050 | |
NTC | Thermistor NTC | Resistors | 1 2 | Negative temperature coefficient thermistor: 10 kΩ at 25 °C is the usual sensing value; small ones for inrush limit. | radial,0603,disc | thermistance ntc,ctn,thermistor,temperature sensor,mf52 | ntc | 10k
PTC | Thermistor PTC | Resistors | 1 2 | Positive temperature coefficient thermistor (heating, overcurrent). | radial,0805 | thermistance ptc,cpt,thermistor | ptc | 100R
PTC-RESETTABLE | Resettable fuse (polyfuse) | Protection | 1 2 | PPTC polymer fuse: trips and resets by itself after the overload is gone. | 1206,radial,2920 | fusible reset,polyfuse,ptc fuse,fusible rearmable,multifuse | fuse | 500mA
NTC-INRUSH | NTC inrush limiter | Resistors | 1 2 | Power NTC (5D-15…) limits switch-on current in supplies. | disc | limiteur d'appel de courant,inrush limiter,ntc puissance | ntc | 5R
LDR | Photoresistor (LDR) | Resistors | 1 2 | Light-dependent resistor GL5528 etc.: low in light, megaohms in dark. | 5mm,12mm | photoresistance,ldr,cellule cds,photocell,lumiere | ldr | 10k
VARISTOR | Varistor (MOV) | Protection | 1 2 | Metal-oxide varistor clamps surges: 275 VAC (S14K275) across the mains after the fuse. | disc,SMD | varistance,mov,vdr,s14k275,parafoudre,surge protector | mov | 275V
`);

// ---------- Diodes ----------
add(`
1N4007 | Rectifier diode 1 A 1000 V | Diodes | A K | General-purpose rectifier: mains rectifier, flyback protection of relays. | DO-41,SMA | diode redresseuse,1n4001,1n4002,1n4004,m7,rectifier | dio | 1N4007
1N5819 | Schottky diode 1 A 40 V | Diodes | A K | Low-drop Schottky: freewheeling diode of a small buck converter, reverse-polarity protection. | DO-41,SOD-123 | diode schottky,1n5817,1n5818,ss14,sb140,b5819w | sch | 1N5819
1N5822 | Schottky diode 3 A 40 V | Diodes | A K | 3 A Schottky for buck/boost converters (LM2596 reference design). | DO-201,SMC | diode schottky 3a,1n5821,1n5820,ss34,ss36,sk34,sb340 | sch | 1N5822
SS34 | Schottky diode SMD 3 A 40 V | Diodes | A K | SMA/SMC Schottky for compact DC-DC converters. | SMA,SMB,SMC | schottky cms,ss14,ss24,ss54,b340,sk34 | sch | SS34
SB560 | Schottky diode 5 A 60 V | Diodes | A K | High-current Schottky. | DO-201,TO-220 | schottky 5a,sb540,sr560,mbr560 | sch | SB560
MBR20100 | Dual Schottky 2×10 A 100 V | Diodes | A1 K A2 | Common-cathode dual Schottky (ATX supplies, flyback). | TO-220 | mbr20100,mbr2045,mbr1060,sbl2040,schottky double | |
BAT54 | Small-signal Schottky | Diodes | A K | Small-signal Schottky for signal clamping and ORing. | SOT-23,SOD-323 | bat54,bat85,bat43,schottky signal | sch | BAT54
1N4148 | Small-signal switching diode | Diodes | A K | Fast signal diode (4 ns). | DO-35,SOD-80 | 1n914,1n4448,bav99,diode de commutation,diode signal | dio | 1N4148
ZENER | Zener diode | Diodes | A K | Voltage reference / clamp: 3.3 V, 5.1 V, 12 V… (BZX55, 1N47xx, BZT52). Wired in reverse (K to +). | DO-35,DO-41,SOD-123 | diode zener,bzx55,bzt52,1n4733,1n4728,1n4742,regulation zener,3v3,5v1,12v | zen | 5V1
TVS-UNI | TVS diode, unidirectional | Protection | A K | Transient-voltage suppressor (SMAJ, SMBJ, P6KE): clamps surges on a supply rail. | SMA,SMB,DO-15 | diode tvs,suppresseur de transitoires,smaj5.0a,smbj,p6ke,surge | tvs | SMAJ12A
TVS-BI | TVS diode, bidirectional | Protection | 1 2 | Bidirectional TVS (SMAJxxCA) for AC or ± signals. | SMA,SMB | tvs bidirectionnelle,smaj12ca,bidirectional tvs | tvs | SMAJ12CA
ESD-USBLC6 | USBLC6-2SC6 USB ESD protection | Protection | IO1 GND IO2 IO2 VBUS IO1 | Low-capacitance ESD array for USB D+/D- lines. | SOT-23-6 | usblc6,protection esd usb,esd array,tvs usb,esd diode | |
BRIDGE | Bridge rectifier (4 diodes) | Diodes | AC1 AC2 + - | Full-wave rectifier: DB107, W10M, KBP, GBU, KBPC. | DIP-4,SIP-4,GBU,KBPC | pont de diodes,pont redresseur,bridge rectifier,db107,w10m,kbp,gbu,kbpc,redressement | |
PHOTODIODE | Photodiode (BPW34 / BPW21) | Optoelectronics | A K | Photodiode, reverse-biased light sensor. | 5mm,SMD | photodiode,bpw34,bpw21,sfh203,capteur lumiere | dio | BPW34
IR-LED | Infrared LED 940 nm | Optoelectronics | A K | IR emitter (TSAL6200, TSUS4400) for remotes and sensors. | 5mm,3mm | led infrarouge,ir led,tsal6200,940nm,emetteur ir | led | 940nm
LED-RGB-CC | RGB LED, common cathode | Optoelectronics | R K G B | 5 mm RGB LED, shared cathode. | 5mm,PLCC-6 | led rgb,rgb cathode commune,led tricolore | |
LED-RGB-CA | RGB LED, common anode | Optoelectronics | R A G B | 5 mm RGB LED, shared anode. | 5mm | led rgb anode commune | |
WS2812B | WS2812B addressable RGB LED | Optoelectronics | VDD DOUT VSS DIN | Single-wire addressable RGB LED (NeoPixel, 5 V). Chain DOUT → next DIN. | 5050 | neopixel,ws2812,sk6812,led adressable,led rgb adressable,apa102 | |
LED-LASER | Laser diode module 650 nm | Optoelectronics | VCC GND SIG | 5 V red laser dot module. | module | laser,diode laser,module laser | |
VARICAP | Varactor diode | Diodes | A K | Voltage-variable capacitance diode for tuning (BB910, MV209). | SOD-323,TO-92 | varicap,varactor,bb910,mv209,diode a capacite variable | dio | BB910
DIAC | DIAC trigger diode | Diodes | MT1 MT2 | Bidirectional trigger for TRIAC dimmers (DB3). | DO-35 | diac,db3,declencheur | |
`);

// ---------- Transistors et thyristors ----------
add(`
BC557 | PNP transistor 45 V 100 mA | Transistors | B C E | General-purpose PNP, complement of the BC547. | TO-92,SOT-23 | transistor pnp,bc556,bc558,bc327,bc857,2n3906,2n2907 | pnp | BC557
2N3906 | PNP transistor 40 V 200 mA | Transistors | B C E | General-purpose PNP, complement of the 2N3904 (EBC on the TO-92 pinout: check the datasheet). | TO-92,SOT-23 | transistor pnp,mmbt3906,2n2907a,pn2907 | pnp | 2N3906
BC337 | NPN transistor 45 V 800 mA | Transistors | B C E | Medium-power NPN, driver of relays and LEDs. | TO-92,SOT-23 | transistor npn,bc338,bc817,2n2222,pn2222,s8050 | npn | BC337
2N2222A | NPN transistor 40 V 600 mA | Transistors | B C E | Classic NPN switch (metal can TO-18 or plastic PN2222A). | TO-18,TO-92,SOT-23 | transistor npn,2n2222,pn2222a,mmbt2222 | npn | 2N2222A
S8050 | NPN transistor 25 V 500 mA | Transistors | B C E | Common cheap NPN. | TO-92,SOT-23 | s8550,ss8050,transistor npn | npn | S8050
TIP31C | NPN power transistor 100 V 3 A | Transistors | B C E | Power NPN for motors and linear regulators. | TO-220 | tip31,tip41c,transistor de puissance,power transistor npn | npn | TIP31C
TIP32C | PNP power transistor 100 V 3 A | Transistors | B C E | Power PNP, complement of the TIP31C. | TO-220 | tip32,tip42c,transistor de puissance pnp | pnp | TIP32C
2N3055 | NPN power transistor 60 V 15 A | Transistors | B C E | Metal can power NPN (linear supplies, amplifiers). Case = collector; the TO-3 has only B and E pins. | TO-3 | 2n3055,mj2955,transistor de puissance | npn | 2N3055
TIP120 | NPN Darlington 60 V 5 A | Transistors | B C E | Darlington transistor to drive motors and solenoids from a microcontroller pin. | TO-220 | tip122,tip121,darlington,transistor darlington | npn | TIP120
TIP127 | PNP Darlington 100 V 5 A | Transistors | B C E | PNP Darlington, complement of the TIP122. | TO-220 | tip125,tip126,darlington pnp | pnp | TIP127
BC517 | NPN Darlington small signal | Transistors | C B E | High-gain Darlington (touch switches). | TO-92 | bc517,mpsa14,darlington petit signal | |
IRF540N | N-channel MOSFET 100 V 33 A | Transistors | G D S | Power MOSFET (needs 10 V gate drive). Pins G, D, S in order of the TO-220 package. | TO-220 | mosfet n,irf540,irf3205,irfz44n,irfz44,irf520,fqp30n06 | nmos | IRF540N
IRLZ44N | N-channel logic-level MOSFET 55 V 47 A | Transistors | G D S | Logic-level MOSFET: switches fully with 3.3 V / 5 V gate drive. | TO-220 | mosfet logic level,irlb8721,irl540n,irlz34n,fqp30n06l,irl3705n,mosfet niveau logique | nmos | IRLZ44N
2N7000 | N-channel MOSFET small signal | Transistors | G D S | Small-signal MOSFET (TO-92 pinout is S G D on the real part: check the datasheet). | TO-92,SOT-23 | 2n7002,bs170,mosfet petit signal,2n7000g | nmos | 2N7000
AO3400 | N-channel MOSFET SMD 30 V 5.7 A | Transistors | G D S | Logic-level SOT-23 MOSFET. Package numbering is 1 = G, 2 = S, 3 = D: the symbol lists G, D, S. | SOT-23 | ao3400,si2302,mosfet cms,ao3400a | nmos | AO3400
IRF9540N | P-channel MOSFET 100 V 23 A | Transistors | G D S | P-channel power MOSFET for high-side switching. | TO-220 | mosfet p,irf4905,irf9540,fqp27p06,irf9z34 | pmos | IRF9540N
AO3401 | P-channel MOSFET SMD 30 V 4 A | Transistors | G D S | SOT-23 P-MOSFET (reverse polarity protection, load switch). Package numbering is 1 = G, 2 = S, 3 = D: the symbol lists G, D, S. | SOT-23 | ao3401,si2301,mosfet p cms,protection polarite | pmos | AO3401
J201 | N-channel JFET | Transistors | D S G | Low-noise JFET for audio pre-amps (2N5457, BF245, J310 have the same logic, check pinout). | TO-92 | jfet,2n5457,bf245,j310,mpf102 | |
IGBT | IGBT (generic) | Transistors | G C E | Insulated-gate bipolar transistor for motor drives and induction heating (IRG4PC40, FGH40N60). | TO-247,TO-220 | igbt,fgh40n60,irg4bc20,transistor igbt | |
BT169 | Thyristor / SCR 0.8 A | Transistors | K G A | Sensitive-gate SCR (TO-92). | TO-92 | scr,thyristor,bt169,2n5060,c106 | |
BT136 | TRIAC 4 A 600 V | Transistors | MT1 MT2 G | AC power control (dimmers, SSR). | TO-220 | triac,bt136,bt137,bt138,mac97,btb16 | |
`);

// ---------- Alimentation : abaisseurs, élévateurs, régulateurs, chargeurs ----------
add(`
LM2596 | LM2596 step-down (buck) regulator 3 A | Power Management | VIN OUT GND FB /ON_OFF | Simple Switcher 3 A buck, 150 kHz, fixed 3.3/5/12 V or adjustable (FB). Needs L (33 µH), Schottky (1N5822), input and output capacitors. | TO-220-5,TO-263-5 | lm2596s,lm2596t,lm2596-adj,lm2596-5.0,lm2596-3.3,convertisseur buck,abaisseur de tension,buck converter,step-down,regulateur a decoupage | |
LM2576 | LM2576 step-down regulator 3 A | Power Management | VIN OUT GND FB /ON_OFF | 52 kHz buck regulator, same pinout as the LM2596 (adjustable or fixed). | TO-220-5,TO-263-5 | lm2575,lm2576hv,buck,abaisseur,convertisseur dc-dc | |
MC34063 | MC34063 DC-DC converter controller | Power Management | SWC SWE TC GND CII VCC IPK DRC | The classic 1.5 A switch controller: buck, boost or inverting with few parts. | DIP-8,SOIC-8 | mc34063a,uc34063,ka34063,buck,boost,inverseur,convertisseur dc-dc,cuk | |
MP1584 | MP1584EN step-down regulator 3 A | Power Management | SW EN COMP FB GND VCC IN BST | 4.5–28 V, 3 A buck, 1.5 MHz: the tiny blue adjustable buck modules. | SOIC-8E | mp1584en,mp1584,buck miniature,module buck | |
TPS5430 | TPS5430 step-down regulator 3 A | Power Management | BOOT NC NC VSENSE ENA GND VIN PH | 5.5–36 V, 3 A buck with internal switch. | SO-8 PowerPAD | tps5430,tps5431,buck 36v | |
MT3608 | MT3608 step-up (boost) converter 2 A | Power Management | SW GND FB EN IN NC | 2–24 V input boost, adjustable up to 28 V: cheap blue boost modules. | SOT-23-6 | mt3608,boost converter,step-up,convertisseur elevateur,elevateur de tension,xl6009,sx1308 | |
LM317 | LM317 adjustable positive regulator 1.5 A | Power Management | ADJ OUT IN | 1.25–37 V linear regulator with two resistors. | TO-220,TO-92,SOT-223 | lm317t,lm317l,regulateur ajustable,regulateur reglable | |
LM337 | LM337 adjustable negative regulator | Power Management | ADJ IN OUT | Negative counterpart of the LM317. | TO-220 | lm337,regulateur negatif | |
L7805 | 78xx positive regulator 5 V 1 A | Power Management | IN GND OUT | Linear regulator 7805 / 7809 / 7812 / 7815 / 78L05. | TO-220,TO-92,SOT-89 | 7805,lm7805,lm7809,lm7812,l7812,mc7805,78l05,regulateur 5v,regulateur 12v,regulateur lineaire | |
L7905 | 79xx negative regulator -5 V | Power Management | GND IN OUT | Negative linear regulator 7905 / 7912 (note the pinout differs from the 78xx). | TO-220 | 7905,7912,lm7905,regulateur negatif | |
AMS1117-3.3 | AMS1117 LDO 3.3 V 1 A | Power Management | GND OUT IN | LDO 1 A (also LM1117, ASM1117, AMS1117-5.0, -1.8, -ADJ). Tab = OUT. | SOT-223 | ams1117,lm1117,ld1117,asm1117,ldo,regulateur 3.3v,3v3,ams1117-5.0 | |
MCP1700 | MCP1700 LDO 250 mA ultra low quiescent | Power Management | GND VOUT VIN | 1.6 µA quiescent LDO for battery projects (3.3 V). | TO-92,SOT-23 | mcp1700,mcp1702,ldo basse consommation,low iq,regulateur pile | |
AP2112K | AP2112K LDO 600 mA 3.3 V | Power Management | VIN GND EN NC VOUT | Low-dropout 3.3 V regulator in SOT-23-5 (ESP32 boards). | SOT-23-5 | ap2112k-3.3,ap2112,ldo esp32,xc6220,rt9013 | |
TL431 | TL431 adjustable shunt reference | Power Management | REF ANODE CATHODE | 2.5 V reference / error amp: feedback of SMPS and chargers. Pins for TO-92 (REF, A, K); SOT-23 differs. | TO-92,SOT-23,SOIC-8 | tl431,tl432,lm431,reference de tension,voltage reference,shunt regulator,431 | |
TP4056 | TP4056 Li-ion charger 1 A | Power Management | TEMP PROG GND VCC BAT STDBY CHRG CE | 1-cell lithium charger (CC/CV 4.2 V), PROG resistor sets current. | SOP-8 | tp4056,chargeur li-ion,charger lipo,tp4057,18650,chargeur lithium | |
MCP73831 | MCP73831 Li-ion charger 500 mA | Power Management | STAT VSS VBAT VDD PROG | Single-cell lithium charger, tiny. | SOT-23-5 | mcp73831,mcp73832,chargeur lipo | |
DW01A | DW01A Li-ion battery protection | Power Management | OD CS OC TD VCC GND | Over-charge / over-discharge / over-current protection with 8205 dual MOSFET. | SOT-23-6 | dw01,protection batterie,bms 1s,8205 | |
LM2940 | LM2940 LDO 1 A low dropout | Power Management | IN GND OUT | Automotive LDO 5 V 1 A (dropout 0.5 V). | TO-220,TO-263 | lm2940,lm2940-5.0,ldo automobile | |
XL4015 | XL4015 step-down regulator 5 A (module) | Power Management | VIN+ VIN- VOUT+ VOUT- | Common 5 A adjustable buck module (module terminals). | module | xl4015,buck 5a,module buck,xl4005,lm2596 module | |
XL6009 | XL6009 step-up regulator (module) | Power Management | VIN+ VIN- VOUT+ VOUT- | Adjustable 4 A boost module (module terminals). | module | xl6009,boost module,module elevateur | |
LTC3780 | Buck-boost module (generic) | Power Management | VIN+ VIN- VOUT+ VOUT- | Buck-boost converter module: output above or below the input. | module | buck boost,abaisseur elevateur,ltc3780,convertisseur buck-boost | |
SEPIC | SEPIC controller (generic) | Power Management | VIN GND SW FB COMP EN | Generic SEPIC controller block: needs coupled inductor. | | sepic,convertisseur sepic | |
`);

// ---------- Audio : amplificateurs (classe D, AB) ----------
add(`
PAM8403 | PAM8403 stereo class-D amplifier 3 W | Audio | +OUT_L PGND -OUT_L PVDD /MUTE VDD INL NC INR VREF GND NC PVDD -OUT_R PGND +OUT_R | 2 × 3 W filter-free class D at 5 V (the small blue amplifier modules): outputs drive the speaker directly (BTL, do not ground either). | SOP-16 | pam8403,ampli classe d,amplificateur classe d,class d amplifier,class-d,amplificateur audio,ampli stereo,3w,module ampli | |
PAM8302 | PAM8302A mono class-D amplifier 2.5 W | Audio | /SD NC IN+ IN- VO+ VDD GND VO- | 2.5 W mono class D, filter-free, 2.0–5.5 V. | SOP-8,MSOP-8 | pam8302,pam8302a,tpa2005d1,ampli classe d mono,class d mono,amplificateur 2.5w | |
TPA2005D1 | TPA2005D1 mono class-D amplifier 1.4 W | Audio | /SHUTDOWN NC IN+ IN- VO+ VDD GND VO- | 1.4 W mono class D, differential input (SOP-8 pinout). | MSOP-8,DFN-8 | tpa2005,tpa2005d1,ampli classe d | |
TPA3116D2 | TPA3116D2 stereo class-D amplifier 2×50 W (module) | Audio | VIN+ GND INL INR OUTL+ OUTL- OUTR+ OUTR- | 2 × 50 W class D (4–8 Ω, 8–26 V). Module-level pins; chip has 32 pins, check datasheet before designing a PCB. | HTSSOP-32,module | tpa3116,tpa3118,tpa3110,tpa3255,tda7498,amplificateur 50w,ampli classe d puissance,class d 50w | |
MAX98357A | MAX98357A I2S class-D amplifier (module) | Audio | VIN GND SD GAIN DIN BCLK LRC | I2S digital in, class D 3.2 W out: connect to ESP32/Pico I2S. Module header pins (speaker on the screw terminal). | module,TQFN-16 | max98357,max98357a,i2s amplifier,ampli i2s,ampli numerique,class d i2s,esp32 audio | |
CLASS-D-GENERIC | Class-D amplifier (generic bridge BTL, stereo) | Audio | INL INR VDD GND /SD OUTL+ OUTL- OUTR+ OUTR- | Generic stereo class D block: pick the exact chip later (PAM8403, TPA31xx, TDA7498). Use with an LC output filter if the speaker cables are long. | | classe d,class d,amplificateur classe d,ampli class d,btl,pwm amplifier | |
TDA2030 | TDA2030 audio power amplifier 14 W | Audio | +IN -IN -VS OUT +VS | 14 W class AB, single or split supply. | TO-220-5 | tda2030,tda2030a,tda2040,ampli audio,amplificateur audio ab,class ab | |
TDA2003 | TDA2003 car audio amplifier 10 W | Audio | NINV INV GND OUT +VS | 10 W car audio amplifier. | TO-220-5 | tda2003,tda2002,tda2005,ampli voiture | |
LM1875 | LM1875 audio power amplifier 20–30 W | Audio | NINV INV -VS OUT +VS | Hi-fi class AB amplifier (split supply). | TO-220-5 | lm1875,lm1876,lm3875,lm3886 | |
LM4871 | LM4871 mono audio amplifier 3 W (BTL) | Audio | /SHUTDOWN BYPASS IN+ IN- VO1 VDD GND VO2 | Class AB BTL amplifier, 2.7–5.5 V. | SOIC-8,DIP-8 | lm4871,lm4881,ampli btl | |
TL071 | TL071 JFET input op-amp | Analog ICs | OFFSET1 IN- IN+ V- OFFSET2 OUT V+ NC | Single low-noise JFET op-amp for audio; TL061/TL081/OPA134 share the pinout. | DIP-8,SOIC-8 | tl071,tl081,tl061,opa134,amplificateur operationnel jfet | |
TL082 | TL082 dual JFET op-amp | Analog ICs | 1OUT 1IN- 1IN+ V- 2IN+ 2IN- 2OUT V+ | Dual JFET op-amp (audio). | DIP-8,SOIC-8 | tl082,opa2134,opa2604,ne5532,tl062,ampli op double | |
TL084 | TL084 quad JFET op-amp | Analog ICs | 1OUT 1IN- 1IN+ V+ 2IN+ 2IN- 2OUT 3OUT 3IN- 3IN+ V- 4IN+ 4IN- 4OUT | Quad JFET op-amp. | DIP-14,SOIC-14 | tl084,tl064,ampli op quad | |
LM311 | LM311 voltage comparator | Analog ICs | GND IN+ IN- V- BAL BAL/STRB OUT V+ | Single comparator with open-collector output. | DIP-8,SOIC-8 | lm311,comparateur,comparator | |
NE5534 | NE5534 low-noise op-amp | Analog ICs | BAL IN- IN+ V- BAL OUT V+ COMP | Single audio op-amp (NE5532 is the dual). | DIP-8,SOIC-8 | ne5534,sa5534,ampli op audio | |
INA219 | INA219 current / power monitor (I²C) | Analog ICs | IN+ IN- GND VS SCL SDA A0 A1 | High-side current and voltage monitor over I²C. | SOT-23-8,SOIC-8 | ina219,ina226,mesure courant i2c,power monitor | |
ACS712 | ACS712 Hall current sensor | Sensors | IP+ IP+ IP- IP- GND FILTER VIOUT VCC | ±5/20/30 A isolated current sensor with analog output. | SOIC-8 | acs712,acs723,capteur de courant,current sensor,acs758 | |
LM35 | LM35 analogue temperature sensor | Sensors | +VS VOUT GND | 10 mV/°C output (also TMP36). | TO-92 | lm35,tmp36,lm335,capteur temperature analogique | |
DS18B20 | DS18B20 1-Wire temperature sensor | Sensors | GND DQ VDD | Digital 1-Wire thermometer. | TO-92,SOIC-8 | ds18b20,ds18s20,capteur temperature 1-wire,sonde temperature | |
HX711 | HX711 load-cell amplifier / 24-bit ADC | Converters | VSUP BASE AVDD VFB AGND VBG INA- INA+ INB- INB+ PD_SCK DOUT XO XI RATE DVDD | 24-bit ADC for weighing scales (load cells). | SOP-16 | hx711,balance,load cell,cellule de charge,pese,jauge de contrainte | |
`);

// ---------- Convertisseurs, mémoire, interface, commande de moteurs ----------
add(`
MCP4725 | MCP4725 12-bit DAC (I²C) | Converters | VOUT VSS VDD SDA SCL A0 | 12-bit single-channel I²C DAC. | SOT-23-6 | mcp4725,cna,dac,convertisseur numerique analogique | |
PCF8591 | PCF8591 8-bit ADC/DAC (I²C) | Converters | AIN0 AIN1 AIN2 AIN3 A0 A1 A2 VSS SDA SCL OSC EXT AGND VREF AOUT VDD | 4 analog inputs and 1 output on I²C. | DIP-16,SOIC-16 | pcf8591,can,cna,adc dac i2c | |
MCP3204 | MCP3204 12-bit ADC (SPI) | Converters | CH0 CH1 CH2 CH3 NC NC DGND /CS DIN DOUT CLK AGND VREF VDD | 4-channel 12-bit SPI ADC (MCP3208 has 8 channels). | DIP-14,SOIC-14 | mcp3204,mcp3208,can spi | |
24C02 | 24Cxx I²C EEPROM (24C02…24C512) | Memory | A0 A1 A2 GND SDA SCL WP VCC | Serial EEPROM family: AT24C02/04/08/16/32/64/128/256. | DIP-8,SOIC-8,TSSOP-8 | at24c02,at24c32,at24c64,24lc64,24lc32,24c256,eeprom i2c,memoire eeprom | |
W25Q32 | W25Q32 / W25Q128 SPI NOR flash | Memory | /CS DO/IO1 /WP/IO2 GND DI/IO0 CLK /HOLD/IO3 VCC | SPI flash 4–128 Mbit (W25Q16/32/64/128, MX25L). | SOIC-8,WSON-8 | w25q32,w25q64,w25q128,w25q16,mx25l,flash spi,memoire flash | |
93C46 | 93C46 Microwire EEPROM | Memory | CS CLK DI DO GND NC NC VCC | 1 kbit Microwire EEPROM (93C56/66/86 similar). | DIP-8,SOIC-8 | 93c46,93lc46,eeprom microwire | |
MICROSD | microSD card slot (SPI) | Memory | CS MOSI VCC SCK GND MISO CD | microSD / SD socket wired for SPI mode (CD = card-detect). | SMD | carte sd,sd card,micro sd,lecteur sd,tf card | |
MAX485 | MAX485 RS-485 transceiver | Interface | RO /RE DE DI GND A B VCC | Half-duplex RS-485 (Modbus, DMX): tie /RE and DE together for direction. | DIP-8,SOIC-8 | max485,rs485,sn75176,max3485,sp3485,modbus,dmx | |
MAX3232 | MAX3232 RS-232 level shifter 3.3 V | Interface | C1+ V+ C1- C2+ C2- V- T2OUT R2IN R2OUT T2IN T1IN R1OUT R1IN T1OUT GND VCC | 3 to 5.5 V RS-232 transceiver (MAX232 needs 5 V). | DIP-16,SOIC-16 | max3232,sp3232,rs232,max232 | |
MCP2515 | MCP2515 CAN controller (SPI) | Interface | TXCAN RXCAN CLKOUT /TX0RTS /TX1RTS /TX2RTS OSC2 OSC1 VSS /RX1BF /RX0BF /INT SCK SI SO /CS /RESET VDD | Stand-alone CAN 2.0B controller; pair with TJA1050. | DIP-18,SOIC-18 | mcp2515,can bus,controleur can | |
TJA1050 | TJA1050 CAN transceiver | Interface | TXD GND VCC RXD VREF CANL CANH S | High-speed CAN transceiver, 5 V. | SOIC-8 | tja1050,tja1051,mcp2551,sn65hvd230,can transceiver | |
CP2102 | CP2102 USB-to-UART bridge (module) | Interface | 5V GND 3V3 TXD RXD DTR | USB serial adapter breakout. | module | cp2102,ch340,ft232,usb serie,usb uart,usb-ttl | |
L298N | L298N dual H-bridge 2 A | Drivers | SENSE_A OUT1 OUT2 VS IN1 EN_A IN2 GND VSS IN3 EN_B IN4 OUT3 OUT4 SENSE_B | Dual full-bridge motor driver 46 V 2 A per bridge (Multiwatt-15). | Multiwatt-15,PowerSO-20 | l298n,l298,l293,pont en h,pont h,h-bridge,commande moteur,driver moteur | |
TB6612FNG | TB6612FNG dual motor driver 1.2 A (module) | Drivers | VM VCC GND AO1 AO2 BO2 BO1 PWMA AIN2 AIN1 STBY BIN1 BIN2 PWMB | Dual MOSFET H-bridge, 1.2 A (3 A peak). Breakout header order. | module,SSOP-24 | tb6612,tb6612fng,drv8833,pont en h mosfet,driver moteur | |
A4988 | A4988 stepper motor driver (module) | Drivers | /ENABLE MS1 MS2 MS3 /RESET /SLEEP STEP DIR VMOT GND 2B 2A 1A 1B VDD GND | Pololu-style stepper driver module for 3D printers (up to 2 A, 16 micro-steps). | module,QFN-28 | a4988,drv8825,tmc2208,pas a pas,stepper driver,driver pas a pas | |
DRV8825 | DRV8825 stepper driver (module) | Drivers | /ENABLE M0 M1 M2 /RESET /SLEEP STEP DIR VMOT GND 2B 2A 1A 1B /FAULT GND | Pololu-style module, 2.2 A, 32 micro-steps. | module | drv8825,tmc2209,pas a pas | |
IR2104 | IR2104 half-bridge MOSFET driver | Drivers | VCC IN /SD COM LO VS HO VB | High/low-side gate driver for half-bridges and buck converters. | DIP-8,SOIC-8 | ir2104,ir2101,ir2110,pilote de mosfet,gate driver,demi-pont | |
TC4420 | TC4420 MOSFET driver 6 A | Drivers | VDD IN NC GND GND OUT OUT VDD | Single non-inverting gate driver, 6 A peak. | DIP-8,SOIC-8 | tc4420,tc4427,tc4428,mic4420,ucc27511,pilote de grille | |
`);

// ---------- Horloges, quartz, optocoupleurs, relais, interrupteurs ----------
add(`
XTAL-2 | Crystal, 2 pins (HC-49) | Timing | 1 2 | Quartz with two load capacitors (12–33 pF) to ground. 8, 12, 16 MHz and 32.768 kHz. | HC-49,HC-49S,3215 | quartz,cristal,crystal,oscillateur,16mhz,8mhz,32.768khz,12mhz | xtal | 16MHz
XTAL-4 | Crystal, 4 pins SMD (3225) | Timing | 1 GND 3 GND | SMD quartz 3.2×2.5 mm: 1 and 3 are the crystal, 2 and 4 are ground. | 3225,2520 | quartz cms,smd crystal,3225,2520 | |
XTAL-32K | 32.768 kHz watch crystal | Timing | 1 2 | RTC crystal (cylindrical 2×6 mm or SMD). | 2x6,3215 | quartz 32khz,cristal horloge,rtc crystal | xtal | 32.768kHz
RESONATOR | Ceramic resonator, 3 pins | Timing | 1 GND 3 | Resonator with built-in load capacitors (CSTCE16M0V53). | radial,SMD | resonateur ceramique,ceramic resonator,cstce | |
OSC-ACTIVE | Active oscillator (4 pins) | Timing | EN GND OUT VCC | Packaged crystal oscillator (TTL/CMOS output): 1–125 MHz. | DIP-14,DIP-8,SMD | oscillateur actif,clock oscillator,can oscillator | |
NE555-DIP | NE555 / LM555 timer (catalogue) | Analog ICs | GND TRIG OUT /RESET CTRL THR DIS VCC | Timer 555 and low-power CMOS variants (TLC555, LMC555, ICM7555). | DIP-8,SOIC-8 | ne555,lm555,tlc555,lmc555,icm7555,timer,minuterie,555 | |
4N25 | 4N25 phototransistor optocoupler | Optoelectronics | ANODE CATHODE NC EMITTER COLLECTOR BASE | Optoisolator DIP-6 (4N35, 4N26, 4N27 identical pinout). | DIP-6 | 4n25,4n26,4n27,optocoupleur dip6,isolation galvanique | |
6N137 | 6N137 high-speed optocoupler | Optoelectronics | NC ANODE CATHODE NC GND VO VE VCC | 10 Mbit/s logic-gate optocoupler. | DIP-8 | 6n137,hcpl2601,optocoupleur rapide | |
MOC3021 | MOC3021 TRIAC-driver optocoupler | Optoelectronics | ANODE CATHODE NC MT2 NC MT1 | Optically isolated TRIAC driver (MOC3023, MOC3041 zero-cross). | DIP-6 | moc3021,moc3023,moc3041,moc3043,pilote de triac,ssr | |
SSR | Solid-state relay (DC control, AC load) | Switches & Relays | IN+ IN- LOAD1 LOAD2 | Solid-state relay (Omron G3MB, Fotek SSR-25DA): no moving contacts. | module,SIP-4 | relais statique,ssr,solid state relay,g3mb,fotek | |
RELAY-DPDT | Relay DPDT (2 changeover) | Switches & Relays | COIL+ COIL- COM1 NO1 NC1 COM2 NO2 NC2 | Two-pole relay (Omron G5V-2, HFD2). | DIP-8,PCB-10 | relais dpdt,relais 2rt,relais double,2 contacts | |
RELAY-MODULE | Relay module 1 channel (optocoupled) | Switches & Relays | VCC GND IN COM NO NC | 5 V relay board with transistor/optocoupler (active low on most). | module | module relais,relay module,relais 5v | |
SW-TACT | Tactile push button 6×6 | Switches & Relays | 1 2 3 4 | 4-pin tactile switch: pins 1-2 and 3-4 are joined inside. | THT-6x6,SMD | bouton poussoir,tact switch,bp,push button,poussoir | |
SW-TOGGLE | Toggle switch SPDT | Switches & Relays | 1 COM 2 | Toggle / slide switch, one changeover contact (on-on). | panel,PCB | interrupteur,toggle,spdt,inverseur,interrupteur a levier | |
SW-SLIDE | Slide switch SPDT (PCB) | Switches & Relays | 1 COM 2 | Miniature slide switch (SS12D00). | PCB | interrupteur a glissiere,slide switch,ss12d00 | |
SW-DIP8 | DIP switch 8 positions | Switches & Relays | 1 2 3 4 5 6 7 8 16 15 14 13 12 11 10 9 | 8 independent switches in a DIP-16 (1-16, 2-15…). | DIP-16 | dip switch,commutateur dip,interrupteur dip | |
SW-ROTARY | Rotary encoder EC11 with push button | Switches & Relays | A C B SW1 SW2 | Incremental encoder (A, B quadrature, C common) + switch. | THT | encodeur rotatif,ec11,rotary encoder,ky-040,codeur | |
SW-REED | Reed switch | Switches & Relays | 1 2 | Magnetically activated contact. | glass | interrupteur reed,reed switch,contact magnetique | |
SW-KEYSWITCH | Mechanical keyboard switch | Switches & Relays | 1 2 | Cherry MX-style key switch with hot-swap socket option. | MX | cherry mx,clavier mecanique,touche | |
`);

// ---------- Connecteurs ----------
add(`
USB-C-PWR | USB-C receptacle (power only) | Connectors | GND VBUS CC1 CC2 SHIELD | Simplified USB-C socket with 5.1 kΩ on CC1/CC2 for 5 V sink; 16-pin shells vary. | SMD,THT | usb c,usb-c,type c,prise usb c,connecteur usb c | |
USB-C-USB2 | USB-C receptacle (USB 2.0 data) | Connectors | GND VBUS CC1 D+ D- SBU1 SBU2 CC2 SHIELD | USB-C with D+/D- for USB 2.0 (shorted on both sides). | SMD,THT | usb c 2.0,usb-c data | |
USB-MICRO-B | Micro-USB B receptacle | Connectors | VBUS D- D+ ID GND SHIELD | Micro-B socket. | SMD,THT | micro usb,micro-usb,prise micro usb | |
USB-A | USB-A receptacle | Connectors | VBUS D- D+ GND SHIELD | Type-A socket. | THT,SMD,vertical | usb a,prise usb,connecteur usb a | |
DC-JACK | DC barrel jack 5.5×2.1 mm | Connectors | TIP SLEEVE SWITCH | Power jack: centre pin is positive on most adapters. | THT | jack dc,prise alimentation,barrel jack,dc jack,5.5x2.1 | |
JACK-35 | Audio jack 3.5 mm TRS | Connectors | TIP RING SLEEVE SW1 SW2 | Stereo 3.5 mm socket with switches. | THT,SMD | jack 3.5,prise audio,casque,trs,jack audio | |
JACK-63 | Audio jack 6.35 mm | Connectors | TIP RING SLEEVE | 1/4 inch stereo/mono jack. | THT | jack 6.35,jack guitare,prise jack 6.3 | |
RJ45 | RJ45 socket (Ethernet) | Connectors | 1 2 3 4 5 6 7 8 SHIELD | 8P8C socket; MagJack versions include the transformer. | THT | rj45,ethernet,prise reseau,magjack | |
SMA | SMA connector (RF) | Connectors | SIGNAL GND | 50 Ω coaxial connector for antennas. | edge,THT | sma,antenne,connecteur rf,coax | |
HDR-1X2 | Pin header 1×2 | Connectors | 1 2 | 2.54 mm header. | 2.54mm | barrette secable,header,connecteur 2 broches,pin header | |
HDR-1X3 | Pin header 1×3 | Connectors | 1 2 3 | 2.54 mm header (servo, jumper). | 2.54mm | barrette 3 broches,header 3,jumper | |
HDR-1X6 | Pin header 1×6 (FTDI / ISP) | Connectors | 1 2 3 4 5 6 | 2.54 mm header (FTDI programming cable: GND CTS VCC TX RX DTR). | 2.54mm | header 6,ftdi,barrette 6 | |
HDR-2X3 | AVR ISP header 2×3 | Connectors | MISO VCC SCK MOSI /RESET GND | 6-pin ISP for AVR programming. | 2.54mm | isp,avr isp,programmation avr | |
HDR-2X5 | SWD / JTAG header 2×5 (1.27 mm) | Connectors | VCC SWDIO GND SWCLK GND SWO NC NC GND /RESET | Cortex debug connector. | 1.27mm | swd,jtag,cortex debug,st-link | |
HDR-2X20 | Raspberry Pi GPIO header 2×20 | Connectors | 3V3 5V SDA 5V SCL GND GPIO4 TXD GND RXD GPIO17 GPIO18 GPIO27 GND GPIO22 GPIO23 3V3 GPIO24 MOSI GND MISO GPIO25 SCLK CE0 GND CE1 ID_SD ID_SC GPIO5 GND GPIO6 GPIO12 GPIO13 GND GPIO19 GPIO16 GPIO26 GPIO20 GND GPIO21 | 40-pin header (odd/even order by pin number). | 2.54mm | raspberry pi header,gpio rpi,40 broches | |
JST-PH2 | JST-PH 2-pin connector | Connectors | 1 2 | 2.0 mm LiPo battery connector. | 2.0mm | jst ph,connecteur lipo,jst 2.0 | |
JST-XH2 | JST-XH 2-pin connector | Connectors | 1 2 | 2.5 mm connector for battery and balance leads (XH 2 to 6). | 2.5mm | jst xh,jst 2.5,connecteur xh | |
JST-SH4 | JST-SH 4-pin (Qwiic / STEMMA QT) | Connectors | GND 3V3 SDA SCL | 1.0 mm I²C connector. | 1.0mm | qwiic,stemma qt,jst sh,i2c connecteur | |
TERMINAL-2 | Screw terminal 2 positions | Connectors | 1 2 | 5.08 mm screw terminal block. | 5.08mm,3.5mm | bornier,borne a vis,screw terminal,bornier 2 | |
TERMINAL-3 | Screw terminal 3 positions | Connectors | 1 2 3 | 5.08 mm screw terminal block. | 5.08mm,3.5mm | bornier 3,borne a vis 3 | |
BATT-18650 | 18650 battery holder | Connectors | BAT+ BAT- | Single-cell Li-ion holder. | THT | support pile 18650,battery holder,support accu | |
BATT-AA2 | 2×AA battery holder | Connectors | BAT+ BAT- | Series battery holder (3 V). | THT | support pile aa,battery holder aa,porte pile | |
BATT-COIN | CR2032 coin cell holder | Connectors | + - | 3 V coin cell holder for RTC backup. | THT,SMD | pile bouton,cr2032,coin cell,support cr2032 | |
BATTERY-9V | 9 V battery clip | Connectors | + - | PP3 snap connector. | clip | pile 9v,clip 9v,pp3 | |
FUSE-HOLDER | Fuse holder 5×20 mm | Connectors | 1 2 | Glass fuse holder. | 5x20 | porte fusible,fuse holder,fusible 5x20 | |
`);

// ---------- Électromécanique, audio, capteurs, protection ----------
add(`
SPEAKER | Loudspeaker 8 Ω | Electromechanical | + - | Dynamic speaker (0.5–5 W): output of class-D amplifiers. | 28mm,40mm,57mm,76mm | haut-parleur,speaker,enceinte,hp,8 ohms,4 ohms | |
BUZZER-ACTIVE | Active buzzer | Electromechanical | + - | Buzzer with its own oscillator: DC makes it beep. | 12mm | buzzer actif,active buzzer,alarme | |
PIEZO | Piezo disc / transducer | Electromechanical | + - | Piezoelectric disc as sensor or sounder. | 27mm,12mm | piezo,capsule piezo,vibration sensor | |
MIC-ELECTRET | Electret microphone | Electromechanical | + - | Two-wire electret capsule: bias with 2 kΩ from 3–5 V. | 6mm,9.7mm | micro electret,microphone,capsule micro | |
MIC-INMP441 | INMP441 I²S MEMS microphone (module) | Electromechanical | SCK WS SD VDD GND L/R | Digital omnidirectional microphone for ESP32 I²S. | module | inmp441,mems,micro i2s,microphone numerique,ics-43434 | |
MOTOR-DC | DC motor | Electromechanical | + - | Brushed DC motor with flyback diode across it. | N20,130,370 | moteur cc,moteur dc,dc motor,n20,moteur a courant continu | |
MOTOR-STEPPER | Stepper motor (bipolar NEMA) | Electromechanical | A+ A- B+ B- | 4-wire bipolar stepper (NEMA 17). | NEMA17,NEMA23 | moteur pas a pas,stepper motor,nema17,nema 17 | |
MOTOR-28BYJ | 28BYJ-48 stepper motor (5 wires) | Electromechanical | BLUE PINK YELLOW ORANGE RED | Geared unipolar stepper, 5 V, with ULN2003 board. | 28BYJ-48 | 28byj-48,28byj,moteur pas a pas unipolaire | |
MOTOR-BLDC | Brushless motor (3 phases) | Electromechanical | U V W | Brushless DC motor (drone, gimbal, fan). | outrunner | moteur brushless,bldc,moteur sans balais,drone | |
MOTOR-VIB | Vibration motor | Electromechanical | + - | Small eccentric motor (haptics, pager). | coin,cylindrical | moteur vibreur,vibration,haptique | |
FAN-2P | Fan 2 wires | Electromechanical | + - | 5/12 V DC fan. | 40mm,60mm,80mm,120mm | ventilateur,fan,ventilo | |
FAN-4P | PC fan 4 wires (PWM) | Electromechanical | GND +12V TACH PWM | 4-pin PC fan header. | 80mm,120mm | ventilateur pwm,fan 4 fils,pc fan | |
SOLENOID | Solenoid / electromagnet | Electromechanical | + - | Push-pull solenoid (flyback diode needed). | | solenoide,electroaimant,solenoid | |
SERVO-SG90 | SG90 micro servo | Electromechanical | GND VCC SIG | 9 g micro servo, 4.8–6 V. | | sg90,mg90s,servo moteur,micro servo | |
PIR | HC-SR501 PIR motion sensor | Sensors | VCC OUT GND | Pyroelectric motion detector module. | module | pir,capteur de mouvement,detecteur de presence,hc-sr501 | |
FUSE | Fuse (glass / blade) | Protection | 1 2 | Overcurrent protection, 5×20 mm glass or automotive blade. | 5x20,6.3x32,blade | fusible,fuse,protection surintensite | fuse | 1A
GDT | Gas discharge tube | Protection | 1 2 | Primary surge protection on telecom lines (90–600 V). | SMD,radial | tube a decharge,gdt,parafoudre,eclateur | |
CRYSTAL-FILTER | LC low-pass filter | Protection | IN GND OUT | Generic 3-pin LC filter block for EMI or class-D outputs. | | filtre lc,lc filter,filtre passe-bas,low pass filter,filtre de sortie | |
`);


// ---------- Microcontrôleurs nus, capteurs, radio, affichage, divers ----------
add(`
ATmega328P | ATmega328P 8-bit AVR (DIP-28) | Microcontroller | PC6/RESET PD0/RXD PD1/TXD PD2/INT0 PD3/INT1 PD4 VCC GND PB6/XTAL1 PB7/XTAL2 PD5 PD6 PD7 PB0 PB1 PB2/SS PB3/MOSI PB4/MISO PB5/SCK AVCC AREF GND PC0/A0 PC1/A1 PC2/A2 PC3/A3 PC4/SDA PC5/SCL | The Arduino Uno chip: 32 KB flash, 2 KB RAM, 20 MHz. | DIP-28,TQFP-32 | atmega328,atmega328pb,atmega168,atmega88,arduino uno chip,avr | |
ATtiny85 | ATtiny85 8-bit AVR (DIP-8) | Microcontroller | PB5/RESET PB3 PB4 GND PB0/MOSI PB1/MISO PB2/SCK VCC | 8 KB flash, 8 pins, internal 8/16 MHz oscillator. | DIP-8,SOIC-8 | attiny85,attiny45,attiny25,attiny13a,digispark | |
ATtiny84 | ATtiny84 8-bit AVR (DIP-14) | Microcontroller | VCC PB0 PB1 PB3/RESET PB2 PA7 PA6 PA5 PA4 PA3 PA2 PA1 PA0 GND | 8 KB flash, 14 pins. | DIP-14,SOIC-14 | attiny84,attiny44,attiny24 | |
AT89C51 | AT89C51 / 8051 microcontroller (DIP-40) | Microcontroller | P1.0 P1.1 P1.2 P1.3 P1.4 P1.5 P1.6 P1.7 RST P3.0/RXD P3.1/TXD P3.2/INT0 P3.3/INT1 P3.4/T0 P3.5/T1 P3.6/WR P3.7/RD XTAL2 XTAL1 GND P2.0 P2.1 P2.2 P2.3 P2.4 P2.5 P2.6 P2.7 /PSEN ALE /EA P0.7 P0.6 P0.5 P0.4 P0.3 P0.2 P0.1 P0.0 VCC | The classic 8051 core, still in teaching labs. | DIP-40 | 8051,at89c52,at89s52,at89s51,p89v51 | |
RA-02 | Ra-02 LoRa module (SX1278, 433 MHz) | Sensors | GND MISO MOSI SCK NSS RESET DIO5 GND ANT GND DIO3 DIO4 3.3V DIO0 DIO1 DIO2 | Long-range LoRa radio module over SPI. | module | ra-02,sx1278,sx1276,lora,rfm95,rfm96,radio longue portee,433mhz | |
RF433-TX | 433 MHz transmitter module | Sensors | DATA VCC GND | ASK 433 MHz transmitter (remotes, doorbells). | module | emetteur 433,rf 433,xy-fst,radio 433mhz | |
RF433-RX | 433 MHz receiver module | Sensors | VCC DATA DATA GND | ASK 433 MHz receiver. | module | recepteur 433,xy-mk-5v,rf 433 | |
DFPLAYER | DFPlayer Mini MP3 module | Audio | VCC RX TX DAC_R DAC_L SPK_1 GND SPK_2 IO_1 GND IO_2 ADKEY_1 ADKEY_2 USB+ USB- BUSY | Plays MP3 from a microSD card over UART; drives a 3 W speaker directly. | module | dfplayer,mp3,lecteur mp3,module audio sd,df player | |
ILI9341 | ILI9341 2.8″ TFT with touch (SPI module) | Displays | VCC GND CS RESET DC MOSI SCK LED MISO T_CLK T_CS T_DIN T_DO T_IRQ | 240×320 colour display, SPI, XPT2046 touch. | module | ili9341,tft 2.8,ecran tactile,ecran tft,st7789,afficheur tft | |
7SEG-CC | 7-segment display, common cathode | Displays | E D COM C DP B A COM F G | One digit, 10 pins (common anode versions share the pinout). | THT | afficheur 7 segments,7 segment,seven segment,digit | |
NOKIA5110 | Nokia 5110 LCD (PCD8544 module) | Displays | RST CE DC DIN CLK VCC LIGHT GND | 84×48 monochrome SPI LCD. | module | nokia 5110,pcd8544,lcd monochrome | |
LM3914 | LM3914 LED bar / dot display driver | Analog ICs | LED1 V- V+ RLO SIG RHI REFOUT REFADJ MODE LED10 LED9 LED8 LED7 LED6 LED5 LED4 LED3 LED2 | Drives 10 LEDs as a VU meter (LM3915 log, LM3916 VU). | DIP-18 | lm3914,lm3915,lm3916,vu metre,barre de led,indicateur de niveau | |
ICL7660 | ICL7660 / MAX1044 charge-pump inverter | Power Management | NC CAP+ GND CAP- VOUT LV OSC V+ | Makes −V from +V (1.5–10 V) with two capacitors. | DIP-8,SOIC-8 | icl7660,max1044,lm2662,tc7660,tension negative,pompe de charge,charge pump | |
AD620 | AD620 instrumentation amplifier | Analog ICs | RG -IN +IN -VS REF OUT +VS RG | One resistor sets the gain (1–1000): bridges, ECG, load cells. | DIP-8,SOIC-8 | ad620,ina128,ina122,amplificateur d'instrumentation,instrumentation amplifier | |
BH1750 | BH1750 ambient light sensor (I²C module) | Sensors | VCC GND SCL SDA ADDR | 1–65535 lux digital light sensor. | module | bh1750,gy-302,capteur de lumiere,lux,luxmetre | |
AHT20 | AHT20 temperature / humidity (I²C module) | Sensors | VIN GND SCL SDA | Digital temperature and humidity sensor (AHT10, AHT21, SHT3x similar). | module | aht20,aht10,sht31,sht21,htu21d,capteur humidite,hygrometre | |
ADXL345 | ADXL345 3-axis accelerometer (module) | Sensors | GND VCC CS INT1 INT2 SDO SDA SCL | ±16 g I²C/SPI accelerometer (GY-291). | module | adxl345,gy-291,accelerometre,acceleration,lis3dh,mma8452 | |
MAX30102 | MAX30102 pulse oximeter / heart rate (module) | Sensors | VIN SCL SDA INT RD IRD GND | Optical heart-rate and SpO₂ sensor. | module | max30102,max30100,oxymetre,frequence cardiaque,pouls | |
MLX90614 | MLX90614 infrared thermometer (I²C module) | Sensors | VIN GND SCL SDA | Contactless temperature sensor. | module | mlx90614,thermometre infrarouge,pyrometre,amg8833 | |
BNO055 | BNO055 9-axis orientation (module) | Sensors | VIN 3VO GND SDA SCL RST INT ADR | IMU with sensor fusion. | module | bno055,mpu9250,icm20948,imu 9 axes,gyroscope,boussole | |
BMP180 | BMP180 barometric pressure (I²C module) | Sensors | VCC GND SCL SDA | Pressure and temperature. | module | bmp180,bmp085,capteur pression,barometre,altimetre | |
TTP223 | TTP223 capacitive touch sensor | Sensors | VCC GND OUT | Touch button module. | module | ttp223,bouton tactile,capteur tactile,touch | |
TCRT5000 | TCRT5000 IR reflective sensor (module) | Sensors | VCC GND DO AO | Line follower / obstacle sensor. | module | tcrt5000,suiveur de ligne,line follower,capteur reflexion infrarouge,ky-033 | |
FLAME | Flame sensor (IR, module) | Sensors | VCC GND DO AO | IR flame detector module. | module | capteur de flamme,flame sensor,ky-026 | |
A3144 | A3144 Hall-effect switch | Sensors | VCC GND OUT | Digital Hall sensor (SS49E is linear). | TO-92 | a3144,ss49e,ss441,capteur hall,effet hall,hall sensor | |
YF-S201 | YF-S201 water flow sensor | Sensors | VCC GND SIG | Pulse output flow meter. | THT | debitmetre,water flow,yf-s201,capteur debit | |
LOADCELL | Load cell (strain-gauge bridge) | Sensors | E+ E- A+ A- | 4-wire bridge for HX711. Red E+, black E-, white A-, green A+. | bar | cellule de charge,load cell,jauge de contrainte,balance | |
`);

// ---------- Propositions de la communauté ----------
const out = []; const seen = new Set();
const push = e => { const k = e.id.toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push(e); };
for (const [id, t, c, pins, d, pkg, alias, sym, v] of L) {
  const e = { id, t, c, n: pins.split(/\s+/).filter(Boolean) };
  if (e.n.length < 2) throw new Error('au moins 2 broches : ' + id);
  if (d) e.d = d; if (pkg) e.p = pkg.split(',').map(s => s.trim()).filter(Boolean); if (alias) e.a = alias.split(',').map(s => s.trim()).filter(Boolean);
  if (sym) e.sym = sym; if (v) e.v = v;
  push(e);
}
if (existsSync('scripts/community-parts.json')) for (const e of JSON.parse(readFileSync('scripts/community-parts.json', 'utf8'))) { if (e.id && Array.isArray(e.n) && e.n.length >= 2) { const { note, ...clean } = e; void note; push({ ...clean, c: clean.c || 'ICs' }); } }
writeFileSync('public/catalog/extra.json', JSON.stringify({ source: 'Électron Mouvement (brochages des fiches techniques)', parts: out }));
const cats = {}; for (const e of out) cats[e.c] = (cats[e.c] ?? 0) + 1;
console.log(out.length + ' pièces ajoutées', cats);
