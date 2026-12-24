// « Montage réel » : ce qu'il faut enficher, trou par trou, pour refaire la plaque sur une vraie plaque d'essai.
import type { Circuit } from '../core/circuit';
import { partPins, isModule } from '../core/breadboard';
import { LIB } from '../core/library';
import { bands } from './PartArt';
import { pick } from './bt';

// nom de la broche tel qu'on le repère sur le composant réel (vide : la pièce n'a pas de sens)
export const pinTag = (type: string, pin: string) => type === 'led' || type === 'diode' || type === 'npn' || type === 'dip8' ? pin : type === 'battery' ? (pin === '-' ? '−' : pin) : '';

const Dot = ({ c }: { c: string }) => <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: c, border: '1px solid #0006', marginInlineEnd: 2 }} />;

export default function BuildList({ lang, circuit, wires, label }: { lang: string; circuit: Circuit; wires: { id: number; col: string; a: number[]; b: number[] }[]; label: (hole: string) => string }) {
  const L = (fr: string, en: string) => pick(lang, fr, en);
  const parts = circuit.parts.filter(p => p.views.breadboard && LIB[p.type] && !isModule(p) && p.type !== 'ground');
  const all = circuit.parts.flatMap(partPins);
  const end = ([x, y]: number[]) => { const q = all.find(q => q.x === x && q.y === y && q.hole?.startsWith('m:')); if (q) return q.pin; const rows: Record<number, string> = { 0: 'T+', 100: 'T−', 300: 'A', 400: 'B', 500: 'C', 600: 'D', 700: 'E', 900: 'F', 1000: 'G', 1100: 'H', 1200: 'I', 1300: 'J', 1500: 'B+', 1600: 'B−' }; const r = rows[y] ?? '?'; return r.length > 1 ? `${r} ${x / 100 + 1}` : `${x / 100 + 1}${r}`; };
  if (!parts.length && !wires.length) return null;
  return <details className="card">
    <summary><strong>🔧 {L('Montage réel', 'Build it for real')}</strong></summary>
    <p className="hint">{L('Enfichez chaque patte dans le même trou de votre vraie plaque.', 'Plug each leg into the same hole on your real breadboard.')}</p>
    <ol style={{ paddingInlineStart: 18, margin: 0 }}>
      {parts.map(p => <li key={p.id}><b>{p.label}</b> {p.props[LIB[p.type].prop] ?? p.props.value ?? p.props.pn ?? ''} {p.type === 'resistor' && <span dir="ltr">{bands(p.props.resistance).map((c, i) => <Dot key={i} c={c} />)}</span>}
        <br /><span className="hint" dir="ltr">{partPins(p).map(q => `${pinTag(p.type, q.pin)} ${q.hole ? label(q.hole) : '?'}`.trim()).join(' · ')}</span></li>)}
      {wires.map(w => <li key={w.id}><Dot c={w.col} /> <span dir="ltr">{end(w.a)} → {end(w.b)}</span></li>)}
    </ol>
  </details>;
}
