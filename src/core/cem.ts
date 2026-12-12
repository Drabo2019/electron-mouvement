// Contrôles CEM indicatifs de la carte (voir vault/Guide-CEM-PCB.md). Séparés du DRC : une alerte n'empêche pas de fabriquer, son absence ne prouve rien.
import type { Circuit } from './circuit';
import { LIB, icOf, parseValue } from './library';
import { Pad, boardOf, pads, planeNet, schNet, viasOf } from './pcb';
import fr from '../i18n/fr';

export const NEAR = 400;     // mils (10 mm) : distance maximale d'un découplage ou d'une protection à sa broche, centre à centre
export const VIA_NEAR = 150; // mils (3,8 mm) : via de masse attendu près d'un via de signal
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const name = (p: Pad) => `${p.part.label}.${p.pin}`;

// Les messages vivent dans le dictionnaire de langue (clés cem_*, paramètres {0}, {1}…) ; français par défaut.
export function cemCheck(c: Circuit, t: Record<string, unknown> = fr): string[] {
  const msg = (key: string, ...a: (string | number)[]) => String(t[key]).replace(/\{(\d)\}/g, (_, i) => String(a[+i]));
  const mm = (mils: number) => (mils * 0.0254).toFixed(1).replace('.', String(t.cem_dec));
  const P = pads(c); if (!P.length) return [];
  const net = schNet(c), gn = planeNet(c), B = boardOf(c), out: string[] = [];
  if (!gn) return [msg('cem_nognd')];
  if (!B.plane) out.push(msg('pcb_cem_noplane'));

  const size = new Map<string, number>(); for (const p of P) size.set(net(p.key), (size.get(net(p.key)) ?? 0) + 1);
  const other = (p: Pad) => P.find(q => q.part === p.part && q !== p)!;
  // Pièces à 2 broches entre un réseau et la masse, la plus proche de « pin » d'abord.
  const toGround = (pin: Pad, types: string[]) => P.filter(q => types.includes(q.part.type) && net(q.key) === net(pin.key) && net(other(q).key) === gn).sort((a, b) => dist(a, pin) - dist(b, pin));
  const isDecoupling = (q: Pad) => { const f = parseValue(q.part.props.capacitance || LIB.capacitor.def); return f >= 10e-9 && f <= 1e-6; };
  const plus = new Set(P.filter(p => p.part.type === 'battery' && p.pin === '+').map(p => net(p.key)));

  for (const part of c.parts.filter(p => p.type === 'dip8' && p.views.pcb)) {
    const pins = P.filter(p => p.part === part), sig = pins.filter(p => net(p.key) !== gn && size.get(net(p.key))! > 1);
    if (!pins.some(p => net(p.key) === gn)) out.push(msg('cem_ic_nognd', part.label));
    const ic = icOf(part), pin = (n?: string) => pins.find(p => p.pin === n);
    if (ic) {
      if (ic.gnd && net(pin(ic.gnd)!.key) !== gn) out.push(msg('cem_ic_gnd', part.label, ic.gnd, ic.names[+ic.gnd - 1]));
      const vcc = pin(ic.vcc)!; if (!sig.includes(vcc)) out.push(msg('cem_vcc', name(vcc), ic.names[+ic.vcc - 1]));
    }
    // modèle connu : ses broches d'alimentation ; sinon les broches reliées au + d'une pile
    const supply = ic ? sig.filter(p => p.pin === ic.vcc || p.pin === ic.vee) : sig.filter(p => plus.has(net(p.key)));
    if (ic || supply.length) for (const pin of supply) {
      const cap = toGround(pin, ['capacitor']).find(isDecoupling);
      if (!cap) out.push(msg('cem_nocap', name(pin)));
      else if (dist(cap, pin) > NEAR) out.push(msg('cem_capfar', name(pin), cap.part.label, mm(dist(cap, pin)), mm(NEAR)));
    } else { // alimentation non identifiable (modèle générique, pas de pile) : on exige au moins un découplage proche d'une broche
      const near = sig.flatMap(pin => toGround(pin, ['capacitor']).filter(isDecoupling).map(q => dist(q, pin)));
      if (!near.some(d => d <= NEAR)) out.push(msg('cem_nonear', part.label, mm(NEAR)));
    }
  }

  for (const part of c.parts.filter(p => p.type === 'connector4' && p.views.pcb)) {
    const pins = P.filter(p => p.part === part);
    if (!pins.some(p => net(p.key) === gn)) out.push(msg('cem_conn_gnd', part.label));
    for (const pin of pins) {
      if (net(pin.key) === gn || size.get(net(pin.key))! < 2) continue;
      const prot = toGround(pin, ['capacitor', 'diode'])[0];
      if (!prot) out.push(msg('cem_noprot', name(pin)));
      else if (dist(prot, pin) > NEAR) out.push(msg('cem_protfar', name(pin), prot.part.label, mm(dist(prot, pin))));
    }
  }

  // Charges inductives (moteur, bobine de relais) : diode de roue libre, et condensateur sur le moteur.
  for (const part of c.parts.filter(p => (p.type === 'motor' || p.type === 'relay') && p.views.pcb)) {
    const [a, b] = (part.type === 'motor' ? ['1', '2'] : ['A1', 'A2']).map(n => P.find(p => p.part === part && p.pin === n)!);
    const na = net(a.key), nb = net(b.key); if (na === nb || size.get(na)! < 2 || size.get(nb)! < 2) continue;
    // pièces posées entre les deux bornes : [pièce, pastille côté a, pastille côté b]
    const across = (type: string) => c.parts.filter(p => p.type === type && p.views.pcb).flatMap(p => { const q = P.filter(x => x.part === p), x = q.find(x => net(x.key) === na), y = q.find(x => net(x.key) === nb); return x && y ? [[p, x, y] as const] : []; });
    const far = (x: Pad, y: Pad) => Math.max(dist(x, a), dist(y, b));
    const best = (type: string) => across(type).sort((m, n) => far(m[1], m[2]) - far(n[1], n[2]))[0];
    const direct = (plus.has(na) && nb === gn) || (plus.has(nb) && na === gn); // branchée en permanence sur la pile : rien ne la coupe
    const d = best('diode');
    if (!d) { if (!direct) out.push(msg('cem_nofw', part.label)); }
    else {
      const collectors = new Set(P.filter(p => p.part.type === 'npn' && p.pin === 'C').map(p => net(p.key)));
      // côté + : la pile, sinon l'opposé de la masse ou du collecteur
      const hi = plus.has(na) ? na : plus.has(nb) ? nb : na === gn ? nb : nb === gn ? na : collectors.has(na) ? nb : collectors.has(nb) ? na : null;
      const k = d[1].pin === 'K' ? na : nb;
      if (hi !== null && k !== hi) out.push(msg('cem_fwrev', d[0].label));
      else if (far(d[1], d[2]) > NEAR) out.push(msg('cem_fwfar', d[0].label, mm(far(d[1], d[2])), part.label, mm(NEAR)));
    }
    if (part.type === 'motor') {
      const k = across('capacitor').filter(([, x]) => isDecoupling(x)).sort((m, n) => far(m[1], m[2]) - far(n[1], n[2]))[0];
      if (!k) out.push(msg('cem_nomotorcap', part.label));
      else if (far(k[1], k[2]) > NEAR) out.push(msg('cem_motorcapfar', part.label, k[0].label, mm(far(k[1], k[2]))));
    }
  }

  if (B.plane === 'FB') {
    const V = viasOf(c), g = V.filter(v => v.gnd);
    if (!g.length) out.push(msg('cem_nostitch'));
    else for (const v of V) if (!v.gnd && !g.some(q => dist(v, q) <= VIA_NEAR)) out.push(msg('cem_viafar', v.id, mm(VIA_NEAR)));
  }
  return [...new Set(out)];
}
