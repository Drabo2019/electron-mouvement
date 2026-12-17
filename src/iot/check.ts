// Studio IoT : contrôles de conception. Chaque constat nomme la cause physique (tension, adresse, broche, énergie), pas seulement le symptôme.
import { board, def, info, node, radios, type Arch, type ANode } from './arch';
import { resolve } from './libs';
import { PROTO } from './catalog';
import { budget, payload } from './lens';

export type Level = 'error' | 'warn' | 'info';
export interface Finding { code: string; level: Level; node?: string; link?: string; args: string[] }
const effAddr = (n: ANode) => n.props.addr || def(n).addr?.[0];

export function check(a: Arch): Finding[] {
  const out: Finding[] = []; const add = (level: Level, code: string, args: string[], at: { node?: string; link?: string } = {}) => out.push({ code, level, args, ...at });
  const linked = new Set<string>();
  for (const l of a.links) { linked.add(l.from); linked.add(l.to); }
  for (const n of a.nodes) if (!linked.has(n.id)) add('warn', 'orphan', [n.name], { node: n.id });

  for (const m of a.nodes.filter(n => n.kind === 'mcu')) {
    const b = board(m), i = info(m); if (!b || !i) continue;
    const mine = a.links.filter(l => l.from === m.id || l.to === m.id);
    const hasShifter = mine.some(l => node(a, l.from === m.id ? l.to : l.from)?.type === 'shifter');
    const seenPin = new Map<string, string>(), seenAddr = new Map<string, ANode>();
    let rail = 0;
    for (const l of mine) {
      const o = node(a, l.from === m.id ? l.to : l.from)!; const d = def(o); const p = PROTO[l.proto];
      const toward = l.from === m.id; // la carte émet
      if (o.kind === 'sensor' || o.kind === 'actuator' || o.kind === 'circuit') {
        if (l.proto !== 'power' && !d.buses.includes(l.proto)) add('error', 'bus', [o.name, l.proto, d.buses.join(', ')], { link: l.id, node: o.id });
        if (l.proto !== 'power' && d.vmin > 0 && o.type !== 'shifter') {
          const shifted = hasShifter || o.props.shifter === '1';
          if (d.logic > b.volts + 0.4 && !shifted) add('error', 'level-hi', [o.name, String(d.logic), m.name, String(b.volts)], { link: l.id, node: o.id });
          if (b.volts > d.vmax + 0.4 && !shifted && o.kind !== 'circuit') add('error', 'level-lo', [o.name, String(b.volts), String(d.vmax)], { link: l.id, node: o.id });
          if (d.vmin > b.volts + 0.05 && d.vmin > 4 && l.proto !== 'adc') add('warn', 'supply', [o.name, String(d.vmin), String(b.volts)], { node: o.id });
        }
        if (l.proto !== 'power') { rail += d.mA; if ((d.peak ?? 0) > i.railMA * 0.5) add('warn', 'peak', [o.name, String(d.peak), m.name], { node: o.id }); }
        if (l.pin) {
          if (seenPin.has(l.pin)) add('error', 'pin-dup', [l.pin, seenPin.get(l.pin)!, o.name], { link: l.id, node: o.id }); else seenPin.set(l.pin, o.name);
          if (l.proto === 'adc' && !b.adc.pins.map(b.label).includes(l.pin)) add('error', 'adc-pin', [l.pin, o.name], { link: l.id, node: o.id });
          if (l.proto === 'adc' && i.radios.includes('wifi') && i.adc2?.includes(l.pin)) add('warn', 'adc2', [l.pin, o.name], { link: l.id, node: o.id });
          if (l.proto === 'pwm' && b.pwm && !b.pwm.map(b.label).includes(l.pin)) add('error', 'pwm-pin', [l.pin, o.name], { link: l.id, node: o.id });
          if (i.strap?.includes(l.pin)) add('warn', 'strap', [l.pin, o.name], { link: l.id, node: o.id });
        }
        if (l.proto === 'i2c' && d.addr) {
          const ad = effAddr(o)!; const clash = seenAddr.get(ad);
          if (clash) add('error', 'i2c-addr', [clash.name, o.name, ad, (def(o).addr ?? []).find(x => x !== ad) ?? ''], { node: o.id }); else seenAddr.set(ad, o);
        }
      }
      if (toward && p.radio) {
        const target = node(a, l.to)!;
        if (target.kind !== 'mcu' && target.kind !== 'actuator') {
          if (!radios(a, m.id).includes(p.radio)) add('error', 'radio', [m.name, p.radio], { link: l.id, node: m.id });
          if ((l.proto === 'ble' || l.proto === 'lora') && target.kind !== 'gateway') add('error', 'gw-type', [l.proto, target.name], { link: l.id, node: o.id });
          if (target.kind === 'gateway' && !def(target).buses.includes(l.proto)) add('error', 'gw-proto', [target.name, l.proto, def(target).buses.join(', ')], { link: l.id, node: o.id });
          if (p.maxPayload && payload(a, m) > p.maxPayload) add('warn', 'size', [l.proto, String(payload(a, m)), String(p.maxPayload)], { link: l.id, node: o.id });
          if ((l.proto === 'mqtt' || l.proto === 'http') && l.tls === false) add('warn', 'tls', [target.name], { link: l.id, node: o.id });
        }
      }
    }
    if (rail > i.railMA) add('error', 'rail', [m.name, rail.toFixed(0), String(i.railMA)], { node: m.id });
    else if (rail > i.railMA * 0.7) add('warn', 'rail-high', [m.name, rail.toFixed(0), String(i.railMA)], { node: m.id });
    if (mine.some(l => l.to === m.id && node(a, l.from)?.kind === 'sensor') && !a.links.some(l => l.from === m.id && PROTO[l.proto].radio && node(a, l.to)?.kind !== 'mcu' && node(a, l.to)?.kind !== 'actuator')) add('info', 'no-uplink', [m.name], { node: m.id });
    const bd = budget(a, m);
    if (bd.battery && bd.days < 30) add('warn', 'battery', [m.name, bd.days.toFixed(1), String(bd.perHour)], { node: m.id });
    for (const r of resolve(a, m)) {
      if (r.status === 'incompatible') add('error', 'lib-arch', [r.lib.name, m.name, r.note ?? ''], { node: m.id });
      if (r.status === 'conflict') add('error', 'lib-conflict', [r.lib.name, r.note ?? '', m.name], { node: m.id });
    }
  }
  for (const c of a.nodes.filter(n => n.kind === 'cloud')) if (!a.links.some(l => l.from === c.id)) add('info', 'no-consumer', [c.name], { node: c.id });
  return out;
}
export const worst = (f: Finding[], id: string): Level | undefined => { const l = f.filter(x => x.node === id); return l.some(x => x.level === 'error') ? 'error' : l.some(x => x.level === 'warn') ? 'warn' : l.length ? 'info' : undefined; };
