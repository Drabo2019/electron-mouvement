// Arduino Uno réel : l'ATmega328P exécute le fichier .hex compilé (avr8js, MIT).
import { adcConfig, AVRADC, AVRIOPort, AVRTimer, AVRUSART, avrInstruction, CPU, PinState, portBConfig, portCConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config } from 'avr8js';
import { meter, type Engine } from './chip';
import { parseHex } from './firmware';

const HZ = 16e6;
export function avr(hex: string): Engine {
  const program = new Uint16Array(0x4000); const bytes = new Uint8Array(program.buffer);
  bytes.fill(0xff); bytes.set(parseHex(hex, 0x8000));
  return io => {
    const cpu = new CPU(program);
    new AVRTimer(cpu, timer0Config); new AVRTimer(cpu, timer1Config); new AVRTimer(cpu, timer2Config);
    const adc = new AVRADC(cpu, adcConfig);
    const usart = new AVRUSART(cpu, usart0Config, HZ); const text = new TextDecoder(); let sent: number[] = [];
    usart.onByteTransmit = b => sent.push(b);
    const out = meter(io);
    // numéros Arduino : PORTD = 0 à 7, PORTB = 8 à 13, PORTC = 14 (A0) à 19 (A5)
    const ports = ([[portDConfig, 0, 8], [portBConfig, 8, 6], [portCConfig, 14, 6]] as const).map(([config, first, count]) => {
      const port = new AVRIOPort(cpu, config);
      port.addListener(() => {
        for (let i = 0; i < count; i++) { const s = port.pinState(i); out.change(first + i, s === PinState.InputPullUp ? 2 : s === PinState.Input ? 0 : 1, s === PinState.High, cpu.cycles / HZ); }
      });
      return { port, first, count };
    });
    const inputs = () => {
      for (const { port, first, count } of ports) for (let i = 0; i < count; i++) {
        const s = port.pinState(i); if (s !== PinState.Input && s !== PinState.InputPullUp) continue;
        const v = io.volts(first + i); port.setPin(i, v === undefined ? s === PinState.InputPullUp : v > 2.5);
      }
      for (let i = 0; i < 6; i++) adc.channelValues[i] = io.volts(14 + i) ?? 0;
    };
    let until = 0;
    return {
      advance(ms) {
        inputs(); until += ms / 1000 * HZ;
        while (cpu.cycles < until) { avrInstruction(cpu); cpu.tick(); }
        out.flush(cpu.cycles / HZ);
        if (sent.length) { io.print(text.decode(new Uint8Array(sent), { stream: true }).replace(/\r/g, '')); sent = []; }
      },
    };
  };
}
