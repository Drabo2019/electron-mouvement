// Studio IoT : exemple prêt à ouvrir, une station météo solaire qui parle LoRa jusqu'au nuage, et ce qu'on en tire.
import { addNode, empty, link, setProps, type Arch } from './arch';
import type { Kind } from './catalog';

export function example(): Arch {
  let a = empty(); const id: Record<string, string> = {};
  const put = (k: string, kind: Kind, type: string, props: Record<string, string> = {}) => { a = addNode(a, kind, type, props); id[k] = a.nodes[a.nodes.length - 1].id; };
  const wire = (x: string, y: string, proto?: Parameters<typeof link>[3]) => { const r = link(a, id[x], id[y], proto); if (r.error) throw new Error(`${x} → ${y} : ${r.error}`); a = r.arch; };
  put('mcu', 'mcu', 'esp32', { rate: '12' }); put('env', 'sensor', 'bme280'); put('lux', 'sensor', 'bh1750'); put('soil', 'sensor', 'soil'); put('lora', 'circuit', 'sx1276'); put('sun', 'circuit', 'solar');
  put('gw', 'gateway', 'gw-lora'); put('broker', 'cloud', 'broker'); put('db', 'cloud', 'tsdb'); put('ano', 'analytics', 'anomaly'); put('dash', 'analytics', 'dashboard'); put('alert', 'analytics', 'alert');
  a = setProps(a, id.lux, { addr: '0x23' });
  wire('env', 'mcu'); wire('lux', 'mcu'); wire('soil', 'mcu'); wire('lora', 'mcu'); wire('sun', 'mcu', 'power');
  wire('mcu', 'gw', 'lora'); wire('gw', 'broker', 'mqtt'); wire('broker', 'db'); wire('broker', 'ano'); wire('db', 'dash'); wire('ano', 'alert');
  return a;
}
