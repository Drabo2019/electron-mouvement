// src/core/boards.ts
var e = (e) => `void setup() {
  pinMode(${e}, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(${e}, HIGH);
  Serial.println("allumé");
  delay(500);
  digitalWrite(${e}, LOW);
  Serial.println("éteint");
  delay(500);
}
`, t = (e) => `from machine import Pin
from time import sleep

led = Pin(${e}, Pin.OUT)

while True:
    led.on()
    print("allumé")
    sleep(0.5)
    led.off()
    print("éteint")
    sleep(0.5)
`, n = (e) => e < 16 ? `PA${e}` : e < 32 ? `PB${e - 16}` : `PC${e - 32}`, r = Object.fromEntries([
	...Array(32).keys(),
	45,
	46,
	47
].map((e) => [n(e), e])), i = "// La LED de la carte (PC13) s'allume à LOW.\nvoid setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, LOW);\n  Serial.println(\"allumé\");\n  delay(500);\n  digitalWrite(LED_BUILTIN, HIGH);\n  Serial.println(\"éteint\");\n  delay(500);\n}\n", a = "// PIC16F877A, compilateur XC8 (MPLAB X) : LED avec sa résistance sur RB0.\n// Câblage : quartz 8 MHz + 2 x 22 pF, 100 nF sur chaque paire VDD/VSS, 10 k entre MCLR et 5 V.\n#include <xc.h>\n\n#pragma config FOSC = HS, WDTE = OFF, PWRTE = ON, BOREN = ON, LVP = OFF\n#define _XTAL_FREQ 8000000\n\nvoid main(void) {\n  TRISBbits.TRISB0 = 0;  // RB0 en sortie\n  while (1) {\n    PORTBbits.RB0 = 1;\n    __delay_ms(500);\n    PORTBbits.RB0 = 0;\n    __delay_ms(500);\n  }\n}\n", o = {
	esp32: {
		name: "ESP32 DevKit",
		prefix: "ESP",
		volts: 3.3,
		iMax: .02,
		led: 2,
		intBits: 32,
		wokwi: "wokwi-esp32-devkit-v1",
		adc: {
			bits: 12,
			pins: [
				2,
				4,
				12,
				13,
				14,
				15,
				25,
				26,
				27,
				32,
				33,
				34,
				35,
				36,
				39
			]
		},
		left: [
			"3V3",
			"GND",
			"D13",
			"D12",
			"D14",
			"D27",
			"D26",
			"D25",
			"D33",
			"D32"
		],
		right: [
			"VIN",
			"GND2",
			"D23",
			"D22",
			"D21",
			"D19",
			"D18",
			"D5",
			"D4",
			"D2",
			"D15"
		],
		constants: { LED_BUILTIN: 2 },
		label: (e) => `D${e}`,
		code: e("LED_BUILTIN"),
		py: t(2)
	},
	uno: {
		name: "Arduino Uno",
		prefix: "UNO",
		volts: 5,
		iMax: .02,
		led: 13,
		intBits: 16,
		wokwi: "wokwi-arduino-uno",
		adc: {
			bits: 10,
			pins: [
				14,
				15,
				16,
				17,
				18,
				19
			]
		},
		pwm: [
			3,
			5,
			6,
			9,
			10,
			11
		],
		left: [
			"5V",
			"3V3",
			"GND",
			"GND2",
			"A0",
			"A1",
			"A2",
			"A3",
			"A4",
			"A5"
		],
		right: [
			"D13",
			"D12",
			"D11",
			"D10",
			"D9",
			"D8",
			"D7",
			"D6",
			"D5",
			"D4",
			"D3",
			"D2"
		],
		constants: {
			LED_BUILTIN: 13,
			A0: 14,
			A1: 15,
			A2: 16,
			A3: 17,
			A4: 18,
			A5: 19
		},
		label: (e) => e >= 14 ? `A${e - 14}` : `D${e}`,
		code: e("LED_BUILTIN")
	},
	pico: {
		name: "Raspberry Pi Pico",
		prefix: "PICO",
		volts: 3.3,
		iMax: .012,
		led: 25,
		intBits: 32,
		wokwi: "wokwi-pi-pico",
		adc: {
			bits: 10,
			pins: [
				26,
				27,
				28
			]
		},
		left: [
			"GP0",
			"GP1",
			"GP2",
			"GP3",
			"GP4",
			"GP5",
			"GP6",
			"GP7",
			"GP8",
			"GP9",
			"GP26",
			"GP27",
			"GP28"
		],
		right: [
			"VBUS",
			"GND",
			"3V3",
			"GP22",
			"GP21",
			"GP20",
			"GP19",
			"GP18",
			"GP17",
			"GP16",
			"GND2"
		],
		constants: { LED_BUILTIN: 25 },
		label: (e) => `GP${e}`,
		code: e("LED_BUILTIN"),
		py: t(25)
	},
	stm32: {
		name: "STM32 Blue Pill",
		prefix: "STM",
		volts: 3.3,
		iMax: .008,
		led: 45,
		ledLow: !0,
		intBits: 32,
		wokwi: "board-stm32-bluepill",
		adc: {
			bits: 10,
			pins: [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				16,
				17
			]
		},
		pwm: [
			0,
			1,
			2,
			3,
			6,
			7,
			8,
			9,
			10,
			11,
			16,
			17,
			22,
			23,
			24,
			25
		],
		left: [
			"3V3",
			"GND",
			"PA0",
			"PA1",
			"PA2",
			"PA3",
			"PA4",
			"PA5",
			"PA6",
			"PA7",
			"PB0",
			"PB1"
		],
		right: [
			"5V",
			"GND2",
			"PC13",
			"PB12",
			"PB13",
			"PA8",
			"PA9",
			"PA10",
			"PB6",
			"PB7",
			"PB8",
			"PB9"
		],
		constants: {
			...r,
			LED_BUILTIN: 45
		},
		label: n,
		code: i
	},
	pic: {
		name: "PIC16F877A",
		prefix: "PIC",
		volts: 5,
		iMax: .02,
		led: -1,
		intBits: 16,
		noSim: !0,
		adc: {
			bits: 10,
			pins: []
		},
		left: [
			"5V",
			"GND",
			"MCLR",
			"RA0",
			"RA1",
			"RA2",
			"RA3",
			"RA4",
			"RA5",
			"RE0",
			"RE1"
		],
		right: [
			"RB0",
			"RB1",
			"RB2",
			"RB3",
			"RB4",
			"RB5",
			"RB6",
			"RB7",
			"RC2",
			"RC6",
			"RC7",
			"GND2"
		],
		constants: {},
		label: (e) => `RB${e}`,
		code: a
	}
}, s = (e) => Object.fromEntries([[e.left, -300], [e.right, 300]].flatMap(([e, t]) => e.map((e, n) => [e, [t, (n - 5) * 100]]))), c = (e, t, n, r, i = "", a = 1) => ({
	key: e,
	min: t,
	max: n,
	def: r,
	unit: i,
	step: a
}), l = (e) => [
	e,
	e,
	e,
	e,
	e,
	e,
	e
], u = "#14458f", d = "#17191f", f = "#4c2680", p = "#a81f24", m = "#0f6b3a", h = {
	keypad: {
		prefix: "KEY",
		pins: [
			"R1",
			"R2",
			"R3",
			"R4",
			"C1",
			"C2",
			"C3",
			"C4"
		],
		passive: !0,
		vmin: 0,
		vmax: 30,
		mA: 0,
		w: 2200,
		h: 2400,
		pcb: d,
		inputs: [c("key", 0, 16, 0)],
		names: [
			"Clavier matriciel 4×4",
			"4×4 matrix keypad",
			"4×4-Matrixtastatur",
			"Teclado matricial 4×4",
			"Teclado matricial 4×4",
			"لوحة مفاتيح مصفوفية 4×4",
			"Kibodi ya matriki 4×4"
		]
	},
	neopixel: {
		prefix: "NEO",
		pins: [
			"GND",
			"VCC",
			"DIN"
		],
		vmin: 3.5,
		vmax: 5.3,
		mA: 60,
		w: 2100,
		h: 700,
		pcb: d,
		inputs: [],
		names: [
			"Barrette NeoPixel 8 LED (WS2812)",
			"NeoPixel stick, 8 LEDs (WS2812)",
			"NeoPixel-Leiste, 8 LEDs (WS2812)",
			"Barra NeoPixel de 8 LED (WS2812)",
			"Barra NeoPixel de 8 LED (WS2812)",
			"شريط NeoPixel من 8 مصابيح (WS2812)",
			"Upau wa NeoPixel, LED 8 (WS2812)"
		]
	},
	stepper: {
		prefix: "STEP",
		pins: [
			"IN1",
			"IN2",
			"IN3",
			"IN4",
			"GND",
			"VCC"
		],
		vmin: 4.5,
		vmax: 12,
		mA: 160,
		w: 1300,
		h: 1600,
		pcb: m,
		inputs: [],
		names: [
			"Moteur pas à pas 28BYJ-48 + ULN2003",
			"28BYJ-48 stepper motor + ULN2003",
			"Schrittmotor 28BYJ-48 + ULN2003",
			"Motor paso a paso 28BYJ-48 + ULN2003",
			"Motor passo a passo 28BYJ-48 + ULN2003",
			"محرك خطوي 28BYJ-48 مع ULN2003",
			"Mota ya hatua 28BYJ-48 + ULN2003"
		]
	},
	irrecv: {
		prefix: "IRR",
		pins: [
			"OUT",
			"GND",
			"VCC"
		],
		vmin: 2.7,
		vmax: 5.5,
		mA: 1,
		w: 600,
		h: 900,
		pcb: d,
		inputs: [c("btn", 0, 21, 0)],
		names: [
			"Récepteur IR VS1838B + télécommande",
			"VS1838B IR receiver + remote",
			"IR-Empfänger VS1838B + Fernbedienung",
			"Receptor IR VS1838B + mando",
			"Recetor IR VS1838B + comando",
			"مستقبل IR ‏VS1838B مع جهاز تحكم",
			"Kipokezi cha IR VS1838B + rimoti"
		]
	},
	oled: {
		prefix: "OLED",
		pins: [
			"GND",
			"VCC",
			"SCL",
			"SDA"
		],
		vmin: 3,
		vmax: 5.5,
		mA: 20,
		w: 1080,
		h: 1100,
		pcb: u,
		addr: 60,
		inputs: [],
		names: [
			"Écran OLED 0,96\" SSD1306",
			"OLED display 0.96\" SSD1306",
			"OLED-Display 0,96\" SSD1306",
			"Pantalla OLED 0,96\" SSD1306",
			"Ecrã OLED 0,96\" SSD1306",
			"شاشة OLED ‏SSD1306",
			"Skrini ya OLED 0.96\" SSD1306"
		]
	},
	lcd1602: {
		prefix: "LCD",
		pins: [
			"GND",
			"VCC",
			"SDA",
			"SCL"
		],
		vmin: 4.5,
		vmax: 5.5,
		mA: 25,
		w: 2e3,
		h: 900,
		pcb: m,
		addr: 39,
		inputs: [],
		names: [
			"Écran LCD 16×2 I²C",
			"LCD 16×2 I²C",
			"LCD 16×2 I²C",
			"Pantalla LCD 16×2 I²C",
			"Ecrã LCD 16×2 I²C",
			"شاشة LCD 16×2 ‏I²C",
			"Skrini ya LCD 16×2 I²C"
		]
	},
	dht22: {
		prefix: "DHT",
		pins: [
			"VCC",
			"DATA",
			"GND"
		],
		vmin: 3.3,
		vmax: 5.5,
		mA: 1.5,
		w: 620,
		h: 1e3,
		pcb: d,
		inputs: [c("temp", -40, 80, 24, "°C", .1), c("hum", 0, 100, 55, "%", .1)],
		names: l("DHT22 (AM2302)")
	},
	ds18b20: {
		prefix: "DS",
		pins: [
			"GND",
			"DQ",
			"VCC"
		],
		vmin: 3,
		vmax: 5.5,
		mA: 1.5,
		w: 500,
		h: 700,
		pcb: d,
		inputs: [c("temp", -55, 125, 24, "°C", .1)],
		names: l("DS18B20")
	},
	bme280: {
		prefix: "BME",
		pins: [
			"VCC",
			"GND",
			"SCL",
			"SDA"
		],
		vmin: 1.8,
		vmax: 3.6,
		mA: .4,
		w: 600,
		h: 450,
		pcb: f,
		addr: 118,
		inputs: [
			c("temp", -40, 85, 24, "°C", .1),
			c("hum", 0, 100, 55, "%", .1),
			c("pres", 300, 1100, 1013, "hPa")
		],
		names: l("BME280")
	},
	bh1750: {
		prefix: "LUX",
		pins: [
			"VCC",
			"GND",
			"SCL",
			"SDA",
			"ADDR"
		],
		optional: ["ADDR"],
		vmin: 2.4,
		vmax: 5.5,
		mA: .2,
		w: 550,
		h: 720,
		pcb: u,
		addr: 35,
		inputs: [c("lux", 0, 2e4, 320, "lx", 10)],
		names: l("BH1750 (GY-302)")
	},
	mpu6050: {
		prefix: "IMU",
		pins: [
			"VCC",
			"GND",
			"SCL",
			"SDA"
		],
		vmin: 3,
		vmax: 5.5,
		mA: 4,
		w: 630,
		h: 820,
		pcb: u,
		addr: 104,
		inputs: [c("tilt", -90, 90, 0, "°"), c("turn", -250, 250, 0, "°/s")],
		names: l("MPU6050 (GY-521)")
	},
	max30102: {
		prefix: "HR",
		pins: [
			"VIN",
			"SDA",
			"SCL",
			"INT",
			"GND"
		],
		optional: ["INT"],
		vmin: 3,
		vmax: 5.5,
		mA: 7,
		w: 800,
		h: 560,
		pcb: d,
		addr: 87,
		inputs: [
			c("finger", 0, 1, 1),
			c("bpm", 40, 200, 72, "bpm"),
			c("spo2", 80, 100, 98, "%")
		],
		names: l("MAX30102")
	},
	hcsr04: {
		prefix: "US",
		pins: [
			"VCC",
			"TRIG",
			"ECHO",
			"GND"
		],
		vmin: 4.5,
		vmax: 5.5,
		mA: 15,
		w: 1770,
		h: 800,
		pcb: u,
		inputs: [c("dist", 2, 400, 30, "cm")],
		names: l("HC-SR04")
	},
	pir: {
		prefix: "PIR",
		pins: [
			"VCC",
			"OUT",
			"GND"
		],
		vmin: 4.5,
		vmax: 20,
		mA: .1,
		w: 1260,
		h: 960,
		pcb: m,
		inputs: [c("motion", 0, 1, 0)],
		names: l("PIR HC-SR501")
	},
	soil: {
		prefix: "SOL",
		pins: [
			"GND",
			"VCC",
			"AOUT"
		],
		vmin: 3.3,
		vmax: 5.5,
		mA: 5,
		w: 900,
		h: 2e3,
		pcb: d,
		inputs: [c("soil", 0, 100, 40, "%")],
		names: [
			"Humidité du sol capacitive",
			"Capacitive soil moisture",
			"Bodenfeuchte (kapazitiv)",
			"Humedad del suelo capacitivo",
			"Humidade do solo capacitivo",
			"مستشعر رطوبة التربة",
			"Unyevu wa udongo"
		]
	},
	mq2: {
		prefix: "GAZ",
		pins: [
			"VCC",
			"GND",
			"DO",
			"AO"
		],
		optional: ["DO", "AO"],
		vmin: 4.8,
		vmax: 5.2,
		mA: 150,
		w: 1260,
		h: 800,
		pcb: u,
		inputs: [c("gas", 0, 100, 8, "%")],
		names: [
			"MQ-2 (gaz et fumée)",
			"MQ-2 (gas and smoke)",
			"MQ-2 (Gas und Rauch)",
			"MQ-2 (gas y humo)",
			"MQ-2 (gás e fumo)",
			"MQ-2 (غاز ودخان)",
			"MQ-2 (gesi na moshi)"
		]
	},
	ldrmod: {
		prefix: "LUM",
		pins: [
			"VCC",
			"GND",
			"DO",
			"AO"
		],
		optional: ["DO", "AO"],
		vmin: 3.3,
		vmax: 5.5,
		mA: 4,
		w: 560,
		h: 1200,
		pcb: u,
		inputs: [c("lux", 0, 2e4, 320, "lx", 10)],
		names: [
			"Module photorésistance (LDR)",
			"Light sensor module (LDR)",
			"Lichtsensormodul (LDR)",
			"Módulo fotorresistencia (LDR)",
			"Módulo fotorresistência (LDR)",
			"وحدة مقاومة ضوئية (LDR)",
			"Moduli ya kihisi mwanga (LDR)"
		]
	},
	irobst: {
		prefix: "IR",
		pins: [
			"OUT",
			"GND",
			"VCC"
		],
		vmin: 3.3,
		vmax: 5.5,
		mA: 20,
		w: 560,
		h: 1250,
		pcb: u,
		inputs: [c("obst", 0, 1, 0)],
		names: [
			"Détecteur d'obstacle infrarouge",
			"IR obstacle sensor",
			"IR-Hindernissensor",
			"Sensor de obstáculos IR",
			"Sensor de obstáculos IR",
			"مستشعر عوائق بالأشعة تحت الحمراء",
			"Kihisi vizuizi cha IR"
		]
	},
	ds3231: {
		prefix: "RTC",
		pins: [
			"SDA",
			"SCL",
			"VCC",
			"GND"
		],
		vmin: 2.3,
		vmax: 5.5,
		mA: .3,
		w: 1500,
		h: 870,
		pcb: p,
		addr: 104,
		inputs: [],
		names: [
			"Horloge temps réel DS3231",
			"DS3231 real-time clock",
			"DS3231 Echtzeituhr",
			"Reloj en tiempo real DS3231",
			"Relógio de tempo real DS3231",
			"ساعة الوقت الحقيقي DS3231",
			"Saa halisi DS3231"
		]
	}
}, g = {
	resistor: {
		type: "resistor",
		kind: "R",
		prefix: "R",
		pins: {
			1: [-200, 0],
			2: [200, 0]
		},
		prop: "resistance",
		def: "1k",
		name: "Résistance"
	},
	capacitor: {
		type: "capacitor",
		kind: "C",
		prefix: "C",
		pins: {
			1: [-200, 0],
			2: [200, 0]
		},
		prop: "capacitance",
		def: "100n",
		name: "Condensateur"
	},
	led: {
		type: "led",
		kind: "D",
		prefix: "LED",
		pins: {
			A: [-200, 0],
			K: [200, 0]
		},
		prop: "color",
		def: "Red",
		name: "LED"
	},
	diode: {
		type: "diode",
		kind: "D",
		prefix: "D",
		pins: {
			A: [-200, 0],
			K: [200, 0]
		},
		prop: "model",
		def: "1N4148",
		name: "Diode"
	},
	battery: {
		type: "battery",
		kind: "V",
		prefix: "VCC",
		pins: {
			"+": [0, -200],
			"-": [0, 200]
		},
		prop: "voltage",
		def: "9V",
		name: "Pile / source"
	},
	connector4: {
		type: "connector4",
		kind: "X",
		prefix: "J",
		pins: {
			1: [-200, -100],
			2: [-200, 0],
			3: [-200, 100],
			4: [-200, 200]
		},
		prop: "model",
		def: "Conn_4",
		name: "Connecteur 4 broches"
	},
	dip8: {
		type: "dip8",
		kind: "X",
		prefix: "U",
		pins: {
			1: [-200, -100],
			2: [-200, 0],
			3: [-200, 100],
			4: [-200, 200],
			5: [200, 200],
			6: [200, 100],
			7: [200, 0],
			8: [200, -100]
		},
		prop: "model",
		def: "DIP-8",
		name: "Circuit DIP-8"
	},
	button: {
		type: "button",
		kind: "S",
		prefix: "SW",
		pins: {
			1: [-200, 0],
			2: [200, 0]
		},
		prop: "",
		def: "",
		name: "Bouton poussoir"
	},
	npn: {
		type: "npn",
		kind: "Q",
		prefix: "Q",
		pins: {
			B: [-200, 0],
			C: [100, -200],
			E: [100, 200]
		},
		prop: "model",
		def: "BC547",
		name: "Transistor NPN"
	},
	motor: {
		type: "motor",
		kind: "R",
		prefix: "M",
		pins: {
			1: [-200, 0],
			2: [200, 0]
		},
		prop: "resistance",
		def: "100",
		name: "Moteur CC"
	},
	relay: {
		type: "relay",
		kind: "K",
		prefix: "K",
		pins: {
			A1: [-200, -100],
			A2: [-200, 100],
			NC: [200, -100],
			NO: [200, 0],
			COM: [200, 100]
		},
		prop: "coil",
		def: "5V",
		name: "Relais"
	},
	potentiometer: {
		type: "potentiometer",
		kind: "T",
		prefix: "P",
		pins: {
			1: [-200, 0],
			2: [0, -200],
			3: [200, 0]
		},
		prop: "resistance",
		def: "10k",
		name: "Potentiomètre"
	},
	buzzer: {
		type: "buzzer",
		kind: "R",
		prefix: "BZ",
		pins: {
			"+": [-200, 0],
			"-": [200, 0]
		},
		prop: "",
		def: "",
		name: "Buzzer passif (piézo)"
	},
	servo: {
		type: "servo",
		kind: "T",
		prefix: "SV",
		pins: {
			GND: [-200, 100],
			VCC: [-200, 0],
			SIG: [-200, -100]
		},
		prop: "",
		def: "",
		name: "Servomoteur"
	},
	...Object.fromEntries(Object.entries(h).map(([e, t]) => [e, {
		type: e,
		kind: "N",
		prefix: t.prefix,
		pins: Object.fromEntries(t.pins.map((e, n) => [e, [-200, (n - Math.floor(t.pins.length / 2)) * 100]])),
		prop: "",
		def: "",
		name: t.names[0]
	}])),
	ground: {
		type: "ground",
		kind: "G",
		prefix: "GND",
		pins: { G: [0, 0] },
		prop: "",
		def: "",
		name: "Masse"
	},
	...Object.fromEntries(Object.entries(o).map(([e, t]) => [e, {
		type: e,
		kind: "M",
		prefix: t.prefix,
		pins: s(t),
		prop: "",
		def: "",
		name: t.name
	}]))
};
function _(e, t) {
	let n = t.toLowerCase(), r = g[e];
	return !r || t in r.pins || r.kind === "M" || r.kind === "T" || r.kind === "N" ? t : r.kind === "X" ? /\d+/.exec(t)?.[0] ?? t : r.kind === "R" || r.kind === "C" || r.kind === "S" ? /1|a$/.test(n) ? "1" : "2" : r.kind === "D" ? /^a|anode|\+/.test(n) ? "A" : "K" : r.kind === "Q" ? /^b/.test(n) ? "B" : /^c/.test(n) ? "C" : "E" : r.kind === "V" ? /\+|plus|pos|vcc|vin/.test(n) ? "+" : "-" : "G";
}
function v(e, t, n = "schematic") {
	let r = e.views[n], i = g[e.type];
	if (!r || !i) return null;
	let a = i.pins[_(e.type, t)];
	if (!a) return null;
	let o = ((r.rot ?? 0) % 360 + 360) % 360, [s, c] = a;
	for (let e = 0; e < o / 90; e++) [s, c] = [-c, s];
	return [r.at[0] + s, r.at[1] + c];
}
function y(e, t = NaN) {
	let n = /^\s*(\d+)([pnuµmkKMG])(\d+)\s*[A-Za-zΩ]*\s*$/.exec(e ?? "");
	if (n) return y(n[1] + "." + n[3] + n[2], t);
	let r = /^\s*([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*(meg|[pnuµmkKMG])?/i.exec(e ?? "");
	if (!r) return t;
	let i = {
		p: 1e-12,
		n: 1e-9,
		u: 1e-6,
		µ: 1e-6,
		m: .001,
		k: 1e3,
		g: 1e9
	}, a = (r[2] ?? "").toLowerCase(), o = a === "meg" || r[2] === "M" ? 1e6 : i[a] ?? 1;
	return parseFloat(r[1]) * o;
}
// \0@oxc-project+runtime@0.160.0/helpers/esm/typeof.js
function b(e) {
	"@babel/helpers - typeof";
	return b = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, b(e);
}
// \0@oxc-project+runtime@0.160.0/helpers/esm/toPrimitive.js
function x(e, t) {
	if (b(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (b(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.160.0/helpers/esm/toPropertyKey.js
function S(e) {
	var t = x(e, "string");
	return b(t) == "symbol" ? t : t + "";
}
// \0@oxc-project+runtime@0.160.0/helpers/esm/defineProperty.js
function C(e, t, n) {
	return (t = S(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// src/import/common.ts
var w = (e) => Math.round(e / 100) * 100, T = class {
	constructor() {
		C(this, "p", /* @__PURE__ */ new Map());
	}
	find(e) {
		this.p.has(e) || this.p.set(e, e);
		let t = e;
		for (; this.p.get(t) !== t;) t = this.p.get(t);
		return this.p.set(e, t), t;
	}
	union(e, t) {
		this.p.set(this.find(e), this.find(t));
	}
}, E = (e) => {
	let t = /^[+]?(\d+)(?:V(\d+)|\.(\d+)V?|V)?$/i.exec(e.trim());
	return t ? parseFloat(t[1] + "." + (t[2] ?? t[3] ?? "0")) : null;
}, D = (e) => /^(GND|GNDD|GNDA|AGND|DGND|PGND|GNDPWR|GNDS|Earth|VSS|PE)$/i.test(e.trim());
function O(e, t) {
	let n = g[e], r = 0, i = 1e400;
	for (let e of [
		0,
		90,
		180,
		270
	]) {
		let a = 0;
		for (let [r, i] of Object.entries(t)) {
			let [t, o] = n.pins[r];
			for (let n = 0; n < e / 90; n++) [t, o] = [-o, t];
			a += Math.hypot(t - i[0], o - i[1]);
		}
		a < i && (i = a, r = e);
	}
	return r;
}
function k(e, t, n) {
	let r = [];
	for (let i of e) for (let e = 1; e < i.length; e++) {
		let a = t.find((t) => t.id === i[e - 1].part), o = t.find((t) => t.id === i[e].part);
		r.push({
			id: n.v++,
			view: "schematic",
			points: [v(a, i[e - 1].pin) ?? [0, 0], v(o, i[e].pin) ?? [0, 0]],
			from: i[e - 1],
			to: i[e]
		});
	}
	return r;
}
// src/modules/easyeda.ts
var A = {
	id: "easyeda",
	name: "Import EasyEDA (JSON)",
	version: "1.0.0",
	license: "MIT"
}, j = 10, M = (e, t) => `p:${Math.round(e * 100)},${Math.round(t * 100)}`;
function N(e) {
	let t = e.split("#@$"), n = t[0].split("~"), r = (n[3] ?? "").split("`"), i = {};
	for (let e = 0; e + 1 < r.length; e += 2) i[r[e]] = r[e + 1];
	let a = {
		x: +n[1],
		y: +n[2],
		attrs: i,
		value: "",
		ref: "",
		pins: []
	};
	for (let e of t.slice(1)) {
		let t = e.split("~");
		if (t[0] === "T") {
			let e = t[t.indexOf("comment") + 1] ?? "";
			t[1] === "N" ? a.value = e : t[1] === "P" && (a.ref = e);
		} else if (t[0] === "P") {
			let n = (e.split("^^")[3] ?? "").split("~")[4] ?? "", r = +t[4], i = +t[5];
			Number.isFinite(r) && Number.isFinite(i) && a.pins.push({
				num: t[3],
				name: n,
				x: r,
				y: i
			});
		}
	}
	return a;
}
var P = (e) => Array.isArray(e?.schematics) ? e.schematics.map((e) => e?.dataStr?.shape).filter(Array.isArray) : Array.isArray(e?.shape) ? [e.shape] : Array.isArray(e?.dataStr?.shape) ? [e.dataStr.shape] : Array.isArray(e) ? e.flatMap(P) : [];
function F(e) {
	let t = (e.attrs.spicePre ?? "").toUpperCase(), n = e.ref.toUpperCase(), r = (e.attrs.package ?? "") + " " + e.value;
	return t === "R" || !t && /^R\d/.test(n) ? "resistor" : t === "C" || !t && /^C\d/.test(n) ? "capacitor" : t === "D" || /^(LED|D)\d/.test(n) ? /led/i.test(r) || /^LED/.test(n) ? "led" : /oled|display|conn/i.test(r) ? null : "diode" : t === "V" || /^(BT|BAT|V)\d/.test(n) ? "battery" : null;
}
function I(e, t = "Import EasyEDA") {
	if (e.length > 5e6) throw Error("Fichier trop volumineux (> 5 Mo)");
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		throw Error("Fichier EasyEDA JSON invalide");
	}
	let r = P(n);
	if (!r.length) throw Error("Aucun schéma trouvé : exportez le schéma EasyEDA Standard en JSON.");
	let i = [];
	r.length > 1 && i.push(`${r.length} feuilles : seule la première est importée.`);
	let a = r[0], o = new T(), s = [], c = (e, t) => s.find(([n, r, i, a]) => {
		let o = Math.hypot(i - n, a - r) || 1, s = ((e - n) * (i - n) + (t - r) * (a - r)) / (o * o);
		return Math.abs((i - n) * (t - r) - (a - r) * (e - n)) / o < .01 && s > 0 && s < 1;
	}), l = (e, t) => {
		let n = c(e, t);
		n && o.union(M(e, t), M(n[0], n[1]));
	}, u = {};
	for (let e of a) {
		let t = e.split("~", 1)[0];
		if (u[t] = (u[t] ?? 0) + 1, t === "W") {
			let t = (e.split("~")[1] ?? "").trim().split(/\s+/).map(Number);
			for (let e = 0; e + 3 < t.length; e += 2) s.push([
				t[e],
				t[e + 1],
				t[e + 2],
				t[e + 3]
			]), o.union(M(t[e], t[e + 1]), M(t[e + 2], t[e + 3]));
		}
	}
	for (let e of a) {
		let t = e.split("~");
		t[0] === "J" && l(+t[1], +t[2]);
	}
	u.N && i.push(`${u.N} étiquette(s) de réseau (N) non lues : des connexions peuvent manquer.`);
	let d = [], f = [], p = { v: 1 }, m = 0, h = [], _ = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Set();
	for (let e of a) {
		if (e.startsWith("F~")) {
			let t = e.split("^^"), n = t[0].split("~"), r = +n[2], i = +n[3], a = (t[2] ?? "").split("~")[0] || (n[1] ?? "").replace(/^part_netLabel_/, "");
			l(r, i);
			let s = M(r, i);
			o.union(s, "n:" + a.toUpperCase()), D(a) ? h.push(s) : (_.get(a) ?? _.set(a, []).get(a)).push(s);
			continue;
		}
		if (!e.startsWith("LIB~")) continue;
		let t = N(e);
		if (!t.pins.length) continue;
		let n = F(t), r = t.ref || t.value || "composant";
		if (!n) {
			m++, i.push(`${r} (${t.attrs.package ?? "inconnu"}) non simulable : ignoré.`);
			continue;
		}
		if (t.pins.length !== 2) {
			m++, i.push(`${r} : ${t.pins.length} broches, 2 attendues : ignoré.`);
			continue;
		}
		let a = [...t.pins].sort((e, t) => e.num.localeCompare(t.num, void 0, { numeric: !0 })), s = (e) => t.pins.find((t) => e.test(t.name)), c = {};
		n === "led" || n === "diode" ? (c.A = s(/^(A|\+|anode)$/i) ?? a[1], c.K = s(/^(K|C|-|cathode)$/i) ?? a[0], c.A === c.K && (c.A = a[1], c.K = a[0]), s(/^(A|\+|anode)$/i) || i.push(`${r} : polarité supposée (broche 2 = anode), à vérifier.`)) : n === "battery" ? (c["+"] = s(/^\+/) ?? a[0], c["-"] = s(/^-/) ?? a[1], c["+"] === c["-"] && (c["+"] = a[0], c["-"] = a[1])) : (c[1] = a[0], c[2] = a[1]);
		let u = g[n], b = {};
		n === "led" ? b.color = [
			"Green",
			"Yellow",
			"Orange",
			"Blue",
			"White"
		].find((e) => (t.attrs.package + t.value).toLowerCase().includes(e.toLowerCase())) ?? "Red" : n === "diode" ? b.model = t.value || u.def : Number.isNaN(y(t.value)) ? (i.push(`${r} : valeur « ${t.value} » illisible, ${u.def} utilisée.`), b[u.prop] = u.def) : b[u.prop] = t.value;
		let [x, S] = Object.values(c), C = (x.x + S.x) / 2 * j, T = (x.y + S.y) / 2 * j, E = t.ref || u.prefix + (d.length + 1);
		v.has(E) && (E = u.prefix + (d.length + 1)), v.add(E);
		let k = O(n, Object.fromEntries(Object.entries(c).map(([e, t]) => [e, [t.x * j - C, t.y * j - T]]))), A = {
			id: p.v++,
			type: n,
			label: E,
			props: b,
			views: { schematic: {
				at: [w(C), w(T)],
				rot: k
			} }
		};
		d.push(A);
		for (let [e, t] of Object.entries(c)) l(t.x, t.y), f.push({
			k: M(t.x, t.y),
			part: A.id,
			pin: e
		});
	}
	let b = (e, t, n, r, i) => {
		let a = {
			id: p.v++,
			type: e,
			label: t,
			props: n,
			views: { schematic: {
				at: [w(r), w(i)],
				rot: 0
			} }
		};
		return d.push(a), a;
	}, x = (e) => {
		let [t, n] = e.slice(2).split(",").map(Number);
		return [t / 100 * j, n / 100 * j];
	}, S, C = /* @__PURE__ */ new Map();
	h.forEach((e) => C.has(o.find(e)) || C.set(o.find(e), e));
	for (let e of C.values()) {
		let t = b("ground", "GND" + (S ? d.length : ""), {}, ...x(e));
		S ?? (S = t), f.push({
			k: e,
			part: t.id,
			pin: "G"
		});
	}
	let A = !1;
	for (let [e, t] of _) {
		let n = E(e);
		if (n === null) {
			if (/^(VCC|VDD|VBUS)$/i.test(e)) n = /VDD/i.test(e) ? 3.3 : 5, i.push(`Rail ${e} sans valeur : ${n} V supposés.`);
			else {
				i.push(`Rail ${e} : tension inconnue, aucune source ajoutée.`);
				continue;
			}
		}
		S || (S = b("ground", "GND", {}, 0, 1200));
		let [r, a] = x(t[0]), o = b("battery", "V" + e.replace(/\W/g, ""), { voltage: n + "V" }, r - 600, a + 200);
		f.push({
			k: t[0],
			part: o.id,
			pin: "+"
		}), f.push({
			k: h[0] ?? "g:none",
			part: o.id,
			pin: "-"
		}), !h.length && !A && (A = !0, f.push({
			k: "g:none",
			part: S.id,
			pin: "G"
		}));
	}
	let I = /* @__PURE__ */ new Map();
	for (let e of f) {
		let t = o.find(e.k);
		(I.get(t) ?? I.set(t, []).get(t)).push({
			part: e.part,
			pin: e.pin
		});
	}
	return {
		circuit: {
			format: "electronmouvement",
			version: 1,
			title: t,
			notes: "Importé depuis EasyEDA",
			parts: d,
			wires: k(I.values(), d, p),
			nextId: p.v
		},
		warnings: i,
		stats: {
			imported: d.length,
			skipped: m,
			nets: I.size
		}
	};
}
export { I as importEasyEda, A as meta };
