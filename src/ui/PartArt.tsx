// Dessin des composants réels (plaque d'essai et tiroir de pièces).
import type { Part } from '../core/circuit';

export default function PartArt({ p, glow }: { p: Part; glow: number }) {
  const s = { stroke: 'var(--text)', strokeWidth: 8, strokeLinecap: 'round' } as const;
  const legs = <path d="M-200 0H200" stroke="#9aa4b2" strokeWidth={10} strokeLinecap="round" />;
  switch (p.type) {
    case 'resistor': return <g>{legs}<rect x={-110} y={-36} width={220} height={72} rx={30} fill="#d9b77e" {...s} />{[-60, -20, 20].map((x, i) => <rect key={x} x={x} y={-36} width={14} height={72} fill={['#7c3f00', '#111', '#e5484d'][i]} />)}</g>;
    case 'capacitor': return <g>{legs}<rect x={-50} y={-70} width={100} height={140} rx={20} fill="#3b82f6" {...s} /></g>;
    case 'led': { const col = String(p.props.color ?? 'red').toLowerCase(); return <g>{legs}<circle r={70} fill={col} {...s} opacity={0.35 + 0.65 * glow} /><circle r={110} fill={col} stroke="none" opacity={glow * 0.4} /></g>; }
    case 'diode': return <g>{legs}<rect x={-100} y={-34} width={200} height={68} rx={14} fill="#222" {...s} /><rect x={60} y={-34} width={18} height={68} fill="#ddd" /></g>;
    case 'battery': return <g>{legs}<rect x={-140} y={-55} width={280} height={110} rx={14} fill="var(--surface)" {...s} /><text x={0} y={16} textAnchor="middle" fontSize={50} fill="var(--spark)" stroke="none">{p.props.voltage}</text><text x={-170} y={-18} fontSize={50} fill="#e5484d" stroke="none" textAnchor="middle">+</text></g>;
    case 'dip8': return <g><path d="M-100-100V100M0-100V100M100-100V100M200-100V100" stroke="#9aa4b2" strokeWidth={18} /><rect x={-140} y={-72} width={380} height={144} rx={12} fill="#222" {...s} /><path d="M-140-28A28 28 0 0 1-140 28" fill="none" {...s} /><circle cx={-100} cy={38} r={11} fill="#ddd" /></g>;
    case 'button': return <g><path d="M0-100V100M200-100V100" stroke="#9aa4b2" strokeWidth={18} /><rect x={-20} y={-80} width={240} height={160} rx={18} fill="#333" {...s} /><circle cx={100} r={55} fill={glow ? '#e8590c' : '#9aa4b2'} {...s} /></g>;
    case 'npn': return <g><rect x={-140} y={-70} width={280} height={140} rx={60} fill="#222" {...s} /><path d="M-120 62H120" stroke="#ddd" strokeWidth={14} /></g>;
    case 'motor': return <g>{legs}<circle r={80} fill="#9aa4b2" {...s} /><text y={22} textAnchor="middle" fontSize={64} fill="#111" stroke="none">M</text></g>;
    case 'relay': return <g><rect x={-240} y={-80} width={480} height={160} rx={14} fill={glow ? '#1d4ed8' : '#2563eb'} {...s} />{['A1', 'A2', 'COM', 'NO', 'NC'].map((k, i) => <text key={k} x={(i - 2) * 100} y={62} textAnchor="middle" fontSize={36} fill="#fff" stroke="none">{k}</text>)}</g>;
    case 'connector4': return <g><rect x={-150} y={-50} width={400} height={100} rx={10} fill="#222" {...s} /><text x={-100} y={85} textAnchor="middle" fontSize={40} fill="var(--text)" stroke="none">1</text></g>;
    case 'potentiometer': return <g><path d="M-100 0V90M0 0V90M100 0V90" stroke="#9aa4b2" strokeWidth={18} /><rect x={-150} y={-80} width={300} height={140} rx={16} fill="#2563eb" {...s} /><circle cy={-10} r={50} fill="#d9b77e" {...s} /><path d="M-30-10H30" {...s} /></g>;
    case 'buzzer': return <g>{legs}<circle r={100} fill="#222" {...s} /><circle r={22} fill="#9aa4b2" /><text x={-55} y={-25} textAnchor="middle" fontSize={56} fill="#fff" stroke="none">+</text></g>;
    case 'servo': return <g><path d="M-100 0V80M0 0V80M100 0V80" stroke="#9aa4b2" strokeWidth={18} /><rect x={-150} y={-80} width={300} height={150} rx={14} fill="#1d4ed8" {...s} /><circle cx={60} cy={-35} r={30} fill="#eee" {...s} /><path d="M60-35H-90" stroke="#eee" strokeWidth={20} strokeLinecap="round" />{['G', 'V', 'S'].map((k, i) => <text key={k} x={(i - 1) * 100} y={52} textAnchor="middle" fontSize={40} fill="#fff" stroke="none">{k}</text>)}</g>;
    case 'ground': return <g {...s} fill="none"><path d="M0-80V0M-90 0H90M-55 40H55M-22 80H22" /></g>;
    case 'esp32': case 'uno': case 'pico': case 'stm32': case 'pic': return <g><rect x={-200} y={-100} width={400} height={200} rx={16} fill={p.type === 'uno' ? '#00778b' : p.type === 'pico' ? '#2e7d32' : p.type === 'stm32' ? '#1e4fa3' : '#222'} {...s} /><rect x={-90} y={-55} width={180} height={110} rx={8} fill="#9aa4b2" {...s} /><path d="M-180-80H180M-180 80H180" stroke="#d4a72c" strokeWidth={16} strokeDasharray="14 22" /></g>;
    default: return <circle r={45} fill="var(--accent)" {...s} />;
  }
}
