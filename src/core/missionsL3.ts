// Cartes de mission en espagnol. Même structure que missionsL2.ts : [texte, aide?] dans l'ordre de MISSIONS.
import type { MissionL } from './missionsL';

type Start = [string, string?, string?];
const wire = 'Para conectar dos pines, toca el primero y luego el segundo.';
const add = 'El botón «＋ piezas» de arriba abre el cajón; «</> Código» vuelve al programa.';
export const es: Record<string, MissionL> = {
  led: { goal: 'Construye desde cero el primer circuito de todo aficionado a la electrónica.', steps: [
    ['Añade una batería (cajón: «Alimentación»).'], ['Añade una resistencia. Limitará la corriente.'], ['Añade un LED.'], ['Añade la masa: la referencia de 0 V.'],
    ['Conecta el − de la batería a la masa.', wire], ['Conecta el + de la batería a la resistencia.', wire], ['Conecta el otro terminal de la resistencia al ánodo (A) del LED.', wire], ['Conecta el cátodo (K) del LED a la masa.', wire],
    ['El LED debe recibir entre 3 y 25 mA.', 'Comprueba que la corriente circula realmente por la resistencia y que su valor está entre 300 Ω y 2 kΩ.']],
    quiz: { q: 'Cambias la resistencia de 1 kΩ por una de 10 kΩ. El LED…', options: ['brilla menos', 'brilla más', 'se queda igual'], why: 'La corriente es de unos (9 V − 2 V) / R: con diez veces más resistencia, diez veces menos corriente.' } },
  button: { goal: 'Haz que el LED se encienda solo cuando se pulse un botón.', steps: [
    ['Añade un pulsador.'],
    ['Haz pasar la corriente por el pulsador: elimina el cable entre la batería y la resistencia y conecta batería + → pulsador → resistencia.', 'Toca el cable y luego «Eliminar». El LED debe estar apagado en reposo y encendido mientras se pulsa el botón.']],
    quiz: { q: 'En reposo, el contacto de este pulsador está…', options: ['abierto: no pasa corriente', 'cerrado: pasa corriente'], why: 'Es un contacto «normalmente abierto»: solo se cierra mientras pulsas.' } },
  breadboard: { goal: 'Monta el circuito del LED como en una placa de pruebas real, sin soldar.', steps: [
    ['Coloca las piezas en la placa («Colocar automáticamente» y luego muévelas si quieres).'],
    ['Cablea hasta que la placa coincida con el esquema.', 'Toca un agujero y luego otro para colocar un cable, o usa «Cablear automáticamente». «Comparar con el esquema» te dice qué difiere.']],
    quiz: { q: 'Los agujeros a a e de una misma columna están…', options: ['conectados entre sí', 'independientes', 'también conectados a los agujeros f a j'], why: 'Cada media columna es una tira de metal. La ranura central separa a–e de f–j.' } },
  pcb: { goal: 'Convierte el circuito en una placa de circuito impreso lista para fabricar.', steps: [
    ['Coloca los componentes en la placa («Colocar automáticamente»).'],
    ['Elige un plano de masa en la capa B.Cu (columna de la izquierda).', 'El plano de masa ofrece a la corriente un camino de retorno corto y reduce las interferencias (CEM).'],
    ['Enruta las pistas («Enrutar automáticamente»).'],
    ['La placa debe pasar la comprobación (DRC).', '«Comprobar (DRC)» muestra los errores.']],
    quiz: { q: '¿Para qué sirve sobre todo un plano de masa?', options: ['dar a la corriente un camino de retorno corto y reducir las interferencias', 'subir la tensión de la batería', 'hacer la placa más bonita'], why: 'Un camino de retorno corto bajo cada pista reduce el bucle de corriente y, con él, lo que la placa emite y capta.' } },
  npn: { goal: 'Una corriente pequeña controla otra mayor: el pulsador gobierna el LED a través de un transistor.', steps: [
    ['Añade un transistor NPN.'],
    ['Elimina el cable entre el cátodo (K) del LED y la masa, y luego conecta K al colector (C) y el emisor (E) a la masa.', 'Toca el cable y luego «Eliminar».'],
    ['Añade un pulsador.'],
    ['Añade una segunda resistencia: protegerá la base.'],
    ['Conecta batería + → pulsador → resistencia → base (B).', 'El LED debe estar apagado en reposo y encendido mientras se pulsa el botón. Nunca pongas un pulsador directamente en la base: el transistor se quemaría.'],
    ['Añade una resistencia de 100 kΩ entre la base y la masa.', 'Sin ella, la base queda flotando al soltar el pulsador y capta interferencias (CEM).']],
    quiz: { q: 'En este circuito, la corriente que pasa por el pulsador es…', options: ['mucho menor que la del LED', 'igual a la del LED', 'mayor que la del LED'], why: 'El pulsador solo suministra la corriente de base; el transistor deja pasar la corriente mayor del LED.' } },
  relay: { goal: 'Controla un relé y protege el transistor de su bobina.', steps: [
    ['Añade un relé y ajusta su bobina a 9 V.'],
    ['Cablea la bobina: A1 al + de la batería, A2 al colector (C).', wire],
    ['Añade un diodo en paralelo con la bobina: cátodo (K) al +, ánodo (A) al colector.', 'Es el diodo de libre circulación. Sin él, al desconectar la bobina aparece un pico de tensión que daña el transistor y emite interferencias.'],
    ['En el contacto: batería + → COM y luego NO → resistencia → LED → masa.', 'Añade una resistencia (1 kΩ) y un LED. Solo debe encenderse mientras se pulsa el botón.']],
    quiz: { q: 'El diodo en paralelo con la bobina sirve para…', options: ['absorber el pico de tensión al desconectar', 'hacer que el relé conmute más rápido', 'evitar que la batería se descargue'], why: 'Una bobina se resiste a que la corriente se corte de golpe: el diodo le da un camino para extinguirse sin sobretensión.' } },
  ne555: { goal: 'Haz parpadear un LED por sí solo con el circuito NE555.', steps: [
    ['Conecta el pin 2 (TRIG) al pin 6 (THR).', wire],
    ['Añade una resistencia de 10 kΩ entre el + de la batería y el pin 7 (DIS).'],
    ['Añade una resistencia de 47 kΩ entre el pin 7 y el pin 6.'],
    ['Añade un condensador de 10 µF entre el pin 6 y la masa.', 'Ajusta bien el valor: 10u.'],
    ['El LED debe parpadear.', 'Si se queda fijo, comprueba los valores: 10 kΩ, 47 kΩ y 10 µF.']],
    quiz: { q: 'Para que el LED parpadee más despacio, puedes…', options: ['aumentar el condensador de 10 µF', 'disminuir el condensador de 10 µF', 'cambiar el color del LED'], why: 'Un condensador mayor tarda más en cargarse y descargarse.' } },
  blink: { goal: 'Haz parpadear un LED con un programa en una placa Arduino Uno.', steps: [
    ['Añade una resistencia y un LED.', add],
    ['Conecta D8 → resistencia → LED (A) y luego el cátodo (K) a un pin GND de la placa.', wire],
    ['Escribe el programa que hace parpadear el LED y luego inicia la simulación.', 'En setup(): pinMode(8, OUTPUT); En loop(): digitalWrite(8, HIGH); delay(500); digitalWrite(8, LOW); delay(500);']],
    quiz: { q: 'delay(500) espera…', options: ['medio segundo', 'cinco segundos', '500 segundos'], why: 'delay() cuenta en milisegundos: 500 ms es medio segundo.' } },
  doorbell: { goal: 'La placa lee un pulsador y hace sonar un zumbador.', steps: [
    ['Añade un pulsador y un zumbador.', add],
    ['Conecta el pulsador entre D2 y GND.', wire],
    ['Conecta el zumbador: + a D8, − a GND.', wire],
    ['Prográmalo: el zumbador suena solo mientras se pulsa el botón.', 'pinMode(2, INPUT_PULLUP); un botón pulsado se lee LOW. Usa tone(8, 440); y noTone(8);']],
    quiz: { q: 'Con INPUT_PULLUP, con el botón suelto, digitalRead devuelve…', options: ['HIGH', 'LOW', 'un valor aleatorio'], why: 'La resistencia pull-up interna mantiene la entrada en alto: nunca queda flotando captando interferencias (CEM).' } },
  dimmer: { goal: 'Un potenciómetro regula el brillo de un LED.', steps: [
    ['Añade un potenciómetro.', add],
    ['Conecta sus extremos (1 y 3) a 5V y GND, y su cursor (2) a A0.', wire],
    ['Prográmalo: el brillo sigue al potenciómetro.', 'analogRead(A0) da de 0 a 1023; analogWrite(9, valor) espera de 0 a 255: divide entre 4.']],
    quiz: { q: 'analogWrite(9, 64) envía al pin…', options: ['5 V la cuarta parte del tiempo, muy rápido', 'unos 1,25 V estables', '64 V'], why: 'Es PWM: el pin solo conoce 0 V y 5 V, y el ojo ve la media. Estos flancos rápidos emiten: mantén los cables cortos (CEM).' } },
  servo: { goal: 'El potenciómetro elige el ángulo de un servomotor.', steps: [
    ['Añade un servomotor.', add],
    ['Conecta VCC a 5V, GND a GND y SIG a D6.', wire],
    ['Añade un condensador de 100 µF entre VCC y GND, cerca del servo.', 'Al arrancar, el motor consume una corriente brusca que puede reiniciar la placa y falsear las medidas (CEM). Valor: 100u.'],
    ['Prográmalo: el ángulo sigue al potenciómetro.', 'En setup(): bras.attach(6); En loop(): bras.write(map(analogRead(A0), 0, 1023, 0, 180)); delay(20);']],
    quiz: { q: 'Un servomotor grande debe alimentarse…', options: ['con una fuente aparte, uniendo las masas', 'desde un pin de salida de la placa', 'sin masa común'], why: 'La placa no puede suministrar su corriente. La masa común da a la señal su referencia.' } },
};
export const esStart: Record<string, Start> = {
  led: ['Misión: encender un LED'],
  button: ['Misión: controlar el LED', 'El LED está siempre encendido. Añade un pulsador para controlarlo.'],
  breadboard: ['Misión: la placa de pruebas', 'Batería de 9 V, resistencia, LED: para montar en la placa.'],
  pcb: ['Misión: la placa de circuito impreso', 'Batería de 9 V, resistencia, LED: para convertir en una placa.'],
  npn: ['Misión: el transistor', 'El LED está siempre encendido. Un transistor NPN lo controlará.'],
  relay: ['Misión: el relé', 'El pulsador ya gobierna el transistor. Añade el relé. Contactos solo para muy baja tensión.'],
  ne555: ['Misión: el intermitente', 'Alimentación (con su condensador de desacoplo C1) y LED ya conectados. Falta lo que marca el ritmo.'],
  blink: ['Misión: primer programa', 'Una placa Arduino Uno, para cablear y programar.', 'Haz parpadear el LED conectado al pin 8.'],
  doorbell: ['Misión: el timbre', 'Pulsador en D2, zumbador en D8.', 'El zumbador (D8) suena mientras se pulsa el botón (D2).'],
  dimmer: ['Misión: el regulador', 'El LED ya está conectado a D9, una salida PWM.', 'El LED (D9) sigue al potenciómetro (A0).'],
  servo: ['Misión: el servomotor', 'El potenciómetro ya está conectado a A0.', 'El servomotor (D6) sigue al potenciómetro (A0).'],
};
