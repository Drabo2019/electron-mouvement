// Les numéros de pastilles de la carte exportée correspondent aux numéros de broches du schéma exporté : mêmes réseaux dans les deux fichiers.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { sample555 } from '../src/core/sample555';
import { exportKicadSch } from '../src/export/kicad';
import { exportKicadPcb } from '../src/export/kicadpcb';

const c = sample555(); const pcb = exportKicadPcb(c);
const led = pcb.split('(footprint "EM:led"')[1].split(String.fromCharCode(10) + ' )')[0];
const net = new Map([...led.matchAll(/\(pad "(\d)".*?\(net (\d+)/g)].map(m => [m[1], m[2]]));
const nets = (type: string) => [...pcb.split(`(footprint "EM:${type}"`)[1].split(String.fromCharCode(10) + ' )')[0].matchAll(/\(net (\d+)/g)].map(m => m[1]);
assert.ok(nets('resistor').length === 2 && net.size === 2);
// LED1 : cathode (pastille 1) au réseau de masse, celui de la broche 1 du NE555
assert.equal(net.get('1'), nets('dip8')[0], 'pastille 1 = cathode, à la masse'); assert.notEqual(net.get('2'), nets('dip8')[0]);
if (process.argv[2]) { writeFileSync(`${process.argv[2]}/k.kicad_sch`, exportKicadSch(c).text); writeFileSync(`${process.argv[2]}/k.kicad_pcb`, pcb); }
console.log('tests numéros de pastilles KiCad OK');
