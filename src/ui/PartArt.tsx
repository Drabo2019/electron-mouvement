// Dessin des composants réels (plaque d'essai et tiroir de pièces), vus de dessus : volumes ombrés, pattes métalliques, marquages réels
// (code couleur des résistances, repère de l'ergot des LED, encoche des circuits intégrés).
import type { Part } from '../core/circuit';
import { LIB, parseValue } from '../core/library';
import BoardArt, { boardLook } from './BoardArt';
import ModuleArt from './ModuleArt';
import type { Screen } from '../core/sensorlibs';

const BAND = ['#111111', '#7c3f00', '#d62839', '#f57c00', '#fbc02d', '#2e7d32', '#1565c0', '#7b1fa2', '#757575', '#f5f5f5'];
const GOLD = '#c9a227', SILVER = '#b8bcc4';
export const LED_COLORS: Record<string, string> = { red: '#ff2a2a', green: '#22d36a', yellow: '#ffd426', orange: '#ff8a1f', blue: '#2f6bff', white: '#f4f7ff' };
export const ledColor = (name: unknown) => { const n = String(name ?? 'red'); return LED_COLORS[n.toLowerCase()] ?? (/^#|^rgb/i.test(n) ? n : n.toLowerCase()); };

// bandes d'une résistance de valeur « 4k7 », « 330 »… : deux chiffres, multiplicateur, tolérance
export function bands(value: string | undefined): string[] {
  const R = parseValue(value, 1000); if (!(R > 0)) return [BAND[1], BAND[0], BAND[2], GOLD];
  const [m, e] = R.toExponential(1).split('e'); const d = m.replace('.', ''); const mult = +e - 1;
  const mc = mult === -1 ? GOLD : mult === -2 ? SILVER : BAND[Math.max(0, Math.min(9, mult))];
  return [BAND[+d[0]], BAND[+d[1]], mc, GOLD];
}

// patte : trait sombre puis trait clair par-dessus = cylindre métallique
const Leg = ({ d }: { d: string }) => <g fill="none" strokeLinecap="round"><path d={d} stroke="#5d6470" strokeWidth={15} /><path d={d} stroke="#d5d9e0" strokeWidth={9} /><path d={d} stroke="#fff" strokeWidth={3} opacity={0.7} transform="translate(0 -2)" /></g>;
const Shade = ({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) => <><rect x={x} y={y} width={w} height={h * 0.45} rx={r} fill="#fff" opacity={0.28} /><rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} rx={r} fill="#000" opacity={0.18} /></>;

// code des céramiques : deux chiffres puis le nombre de zéros, en picofarads (100 nF = 104)
export function capCode(farads: number): string {
  const pF = Math.round(farads * 1e12); if (pF < 100) return String(pF);
  const e = Math.floor(Math.log10(pF)) - 1; return `${Math.round(pF / 10 ** e)}${e}`;
}

// Pièces du catalogue : forme d'après le symbole pour les discrets, boîtier TO à 3 pattes, sinon boîtier DIP (broche 1 repérée).
// Mêmes positions de broches que sur la plaque (core/breadboard.ts).
const BODY: Record<string, string> = { res: '#dcc08a', ldr: '#d9a15a', ntc: '#3f4a3f', ptc: '#e0a53a', mov: '#2457a8', cap: '#e0a53a', capp: '#1d3a6e', ind: '#2f6b4f', bead: '#3a3d45', fuse: '#dfe5ea', xtal: '#c9ced6', dio: '#1c1f26', sch: '#1c1f26', zen: '#b5482f', tvs: '#1c1f26', diac: '#3a6ea5', pd: '#2a3550', led: '#ff5a4a' };
const Name = ({ x = 0, y = 14, size = 36, children }: { x?: number; y?: number; size?: number; children: string }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={700} fill="#fff" stroke="rgba(0,0,0,.7)" strokeWidth={6} paintOrder="stroke">{children}</text>;
function CatArt({ p }: { p: Part }) {
  const s = { stroke: 'rgba(0,0,0,.55)', strokeWidth: 6, strokeLinecap: 'round' } as const;
  const d = LIB[p.type], n = Object.keys(d.pins).length, sym = d.sym ?? '', pn = (p.props.pn ?? '').slice(0, 10);
  if (n <= 2) return <g><Leg d={n === 1 ? 'M0 0V0' : 'M-200 0H200'} /><rect x={-100} y={-48} width={200} height={96} rx={sym === 'xtal' ? 46 : 22} fill={BODY[sym] ?? '#303640'} {...s} />
    {['dio', 'sch', 'zen', 'tvs', 'pd'].includes(sym) && <rect x={56} y={-48} width={22} height={96} fill="#cfd3da" />}<Shade x={-100} y={-48} w={200} h={96} r={22} /></g>;
  if (n === 3) return <g>{[-100, 0, 100].map(x => <rect key={x} x={x - 8} y={-10} width={16} height={104} rx={4} fill="#cfd3da" stroke="none" />)}
    <rect x={-140} y={-76} width={280} height={130} rx={18} fill={sym === 'spdt' ? '#8b929e' : '#1f232b'} {...s} /><Shade x={-140} y={-76} w={280} h={130} r={18} />{sym === 'spdt' && <circle cx={40} cy={-40} r={24} fill="#20242c" {...s} />}<Name y={20} size={32}>{pn}</Name></g>;
  const h = Math.ceil(n / 2), w = h * 100 - 20;
  return <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={(i < h ? i : n - 1 - i) * 100 - 120} y={i < h ? 58 : -118} width={40} height={60} rx={6} fill="#cfd3da" {...s} />)}
    <rect x={-140} y={-76} width={w} height={152} rx={10} fill="#20242c" {...s} /><Shade x={-140} y={-76} w={w} h={152} r={10} /><path d="M-140-26A26 26 0 0 1-140 26" fill="#0c0e12" stroke="rgba(255,255,255,.25)" strokeWidth={4} /><circle cx={-98} cy={42} r={11} fill="#8b93a1" stroke="none" /></g>;
}

export default function PartArt({ p, glow, screen }: { p: Part; glow: number; screen?: Screen }) {
  const s = { stroke: 'rgba(0,0,0,.55)', strokeWidth: 6, strokeLinecap: 'round' } as const;
  const legs = <Leg d="M-200 0H200" />;
  if (LIB[p.type]?.kind === 'P') return <CatArt p={p} />;
  if (LIB[p.type]?.kind === 'N') return <ModuleArt type={p.type} props={p.props} screen={screen} />;
  switch (p.type) {
    case 'resistor': { const [a, b, c, d] = bands(p.props.resistance); return <g>{legs}
      <path d="M-128-26C-150-26-150 26-128 26H128C150 26 150-26 128-26Z" fill="#dcc08a" {...s} /><rect x={-110} y={-40} width={220} height={80} rx={34} fill="#e6cc96" {...s} />
      {[[-62, a], [-22, b], [18, c], [76, d]].map(([x, col], i) => <rect key={i} x={x as number} y={-40} width={i === 3 ? 12 : 16} height={80} fill={col as string} />)}<Shade x={-110} y={-40} w={220} h={80} r={34} /></g>; }
    // Condensateur chimique vu de dessus : cylindre, bande « − » du côté de la broche 2. Céramique : disque avec son code à 3 chiffres.
    case 'capacitor': { const C = parseValue(p.props.capacitance, 1e-7); return C >= 1e-6
      ? <g>{legs}<circle r={96} fill="#17181d" {...s} /><path d="M48-83A96 96 0 0 1 48 83Z" fill="#c9ced6" stroke="none" />{[-30, 30].map(y => <rect key={y} x={60} y={y - 5} width={24} height={10} fill="#17181d" stroke="none" />)}
        <circle r={66} fill="#aeb4be" stroke="none" transform="translate(-14 0)" /><path d="M-62 0H34M-14-48V48" stroke="#6b727e" strokeWidth={7} /><text y={132} textAnchor="middle" fontSize={40} fontWeight={700} fill="#23262d" stroke="#eeebe0" strokeWidth={8} paintOrder="stroke">{p.props.capacitance}</text></g>
      : <g>{legs}<ellipse rx={92} ry={66} fill="#d98a2b" {...s} /><ellipse cx={-20} cy={-28} rx={46} ry={18} fill="#fff" opacity={0.3} /><text y={16} textAnchor="middle" fontSize={46} fontWeight={800} fill="#3d2200" stroke="none">{capCode(C)}</text></g>; }
    // LED vue de dessus : le méplat de la collerette marque la cathode (K, patte courte), du côté de la broche 2.
    case 'led': { const col = ledColor(p.props.color); const on = glow > 0.05; return <g><Leg d="M-200 0H-40" /><Leg d="M200 0H40" />
      {on && <circle r={150} fill={col} opacity={Math.min(0.5, glow * 0.5)} stroke="none" />}
      <path d="M64-66A92 92 0 1 0 64 66Z" fill="#d9dde3" {...s} />
      <circle r={66} fill={col} opacity={on ? 1 : 0.62} {...s} /><circle r={66} fill="url(#ledshine)" stroke="none" /><ellipse cx={-24} cy={-28} rx={24} ry={15} fill="#fff" opacity={on ? 0.85 : 0.5} transform="rotate(-35 -24 -28)" stroke="none" />
      <defs><radialGradient id="ledshine" cx="40%" cy="38%" r="70%"><stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></radialGradient></defs></g>; }
    case 'diode': return <g>{legs}<rect x={-110} y={-38} width={220} height={76} rx={16} fill="#1c1f26" {...s} /><rect x={58} y={-38} width={24} height={76} fill="#cfd3da" /><Shade x={-110} y={-38} w={220} h={76} r={16} /></g>;
    case 'battery': return <g><Leg d="M-200 0H-150" /><Leg d="M200 0H150" /><rect x={-150} y={-62} width={300} height={124} rx={18} fill="#2b3340" {...s} /><rect x={-150} y={-62} width={150} height={124} rx={18} fill="#c83b3b" /><rect x={-20} y={-62} width={20} height={124} fill="#c83b3b" />
      <Shade x={-150} y={-62} w={300} h={124} r={18} /><text x={-75} y={16} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff" stroke="none">+</text><text x={75} y={16} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff" stroke="none">−</text>
      <text x={0} y={-76} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--spark)" stroke="none">{p.props.voltage}</text></g>;
    case 'dip8': return <g>{[0, 1, 2, 3].map(i => <g key={i}><rect x={i * 100 - 120} y={-118} width={40} height={60} rx={6} fill="#cfd3da" {...s} /><rect x={i * 100 - 120} y={58} width={40} height={60} rx={6} fill="#cfd3da" {...s} /></g>)}
      <rect x={-140} y={-76} width={380} height={152} rx={10} fill="#20242c" {...s} /><Shade x={-140} y={-76} w={380} h={152} r={10} /><path d="M-140-26A26 26 0 0 1-140 26" fill="#0c0e12" stroke="rgba(255,255,255,.25)" strokeWidth={4} /><circle cx={-98} cy={42} r={11} fill="#8b93a1" stroke="none" /></g>;
    case 'button': return <g>{[[0, -100], [0, 100], [200, -100], [200, 100]].map(([x, y], i) => <rect key={i} x={x - 14} y={y - 14} width={28} height={28} rx={6} fill="#cfd3da" {...s} />)}
      <rect x={-30} y={-84} width={260} height={168} rx={18} fill="#303640" {...s} /><Shade x={-30} y={-84} w={260} h={168} r={18} /><circle cx={100} r={62} fill={glow ? '#d94a0b' : '#b8bdc7'} {...s} /><circle cx={100} r={44} fill={glow ? '#ff7a2b' : '#2a2f38'} stroke="rgba(255,255,255,.18)" strokeWidth={4} /><ellipse cx={86} cy={-14} rx={16} ry={9} fill="#fff" opacity={0.35} stroke="none" /></g>;
    case 'npn': return <g><path d="M-140 70V-4A140 76 0 0 1 140-4V70Z" fill="#1f232b" {...s} /><path d="M-140 70H140" stroke="#d9dde3" strokeWidth={10} /><Shade x={-140} y={-72} w={280} h={140} r={30} />{[-100, 0, 100].map(x => <rect key={x} x={x - 6} y={70} width={12} height={34} rx={4} fill="#cfd3da" stroke="none" />)}</g>;
    case 'motor': return <g>{legs}<circle r={86} fill="#aeb4be" {...s} /><circle r={62} fill="#8b929e" {...s} /><circle r={16} fill="#2a2f38" stroke="none" /><text y={-96} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--text)" stroke="none">M</text></g>;
    case 'relay': return <g><rect x={-244} y={-84} width={488} height={168} rx={14} fill={glow ? '#1d4ed8' : '#2563eb'} {...s} /><Shade x={-244} y={-84} w={488} h={168} r={14} />{['A1', 'A2', 'COM', 'NO', 'NC'].map((k, i) => <text key={k} x={(i - 2) * 100} y={62} textAnchor="middle" fontSize={34} fill="#fff" stroke="none">{k}</text>)}</g>;
    case 'connector4': return <g><rect x={-150} y={-52} width={400} height={104} rx={10} fill="#1f232b" {...s} />{[0, 1, 2, 3].map(i => <circle key={i} cx={i * 100 - 100} r={20} fill="#c9a227" stroke="rgba(0,0,0,.5)" strokeWidth={4} />)}<Shade x={-150} y={-52} w={400} h={104} r={10} /><text x={-100} y={88} textAnchor="middle" fontSize={36} fill="var(--text)" stroke="none">1</text></g>;
    case 'potentiometer': return <g>{[-100, 0, 100].map(x => <rect key={x} x={x - 8} y={50} width={16} height={46} rx={4} fill="#cfd3da" stroke="none" />)}<rect x={-150} y={-82} width={300} height={140} rx={14} fill="#1f5bd6" {...s} /><Shade x={-150} y={-82} w={300} h={140} r={14} /><circle cy={-12} r={52} fill="#d9b77e" {...s} /><circle cy={-12} r={36} fill="#b9954f" {...s} /><path d="M-30-12H30" stroke="#3a2a00" strokeWidth={10} strokeLinecap="round" /></g>;
    case 'buzzer': return <g>{legs}<circle r={104} fill="#1c1f26" {...s} /><circle r={78} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={6} /><circle r={20} fill="#8b93a1" stroke="none" /><text x={-62} y={-30} textAnchor="middle" fontSize={50} fill="#fff" stroke="none">+</text></g>;
    case 'servo': return <g>{[-100, 0, 100].map((x, i) => <rect key={x} x={x - 8} y={60} width={16} height={46} rx={4} fill={['#7a4a22', '#d62839', '#f5a524'][i]} stroke="none" />)}<rect x={-150} y={-84} width={300} height={150} rx={14} fill="#1d4ed8" {...s} /><Shade x={-150} y={-84} w={300} h={150} r={14} /><circle cx={60} cy={-36} r={32} fill="#eee" {...s} /><path d="M60-36H-90" stroke="#eee" strokeWidth={20} strokeLinecap="round" />{['G', 'V', 'S'].map((k, i) => <text key={k} x={(i - 1) * 100} y={46} textAnchor="middle" fontSize={38} fill="#fff" stroke="none">{k}</text>)}</g>;
    case 'ground': return <g {...s} fill="none"><path d="M0-80V0M-90 0H90M-55 40H55M-22 80H22" stroke="var(--text)" strokeWidth={8} /></g>;
    case 'esp32': case 'uno': case 'pico': case 'stm32': case 'pic': { const b = boardLook(p.type); return <g transform={`rotate(-90) scale(.3) translate(0 ${-(b.top + b.bottom) / 2})`}><BoardArt type={p.type} /></g>; }
    default: return <circle r={45} fill="var(--accent)" {...s} />;
  }
}
