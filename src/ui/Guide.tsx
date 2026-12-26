// Guide de mesure : repères numérotés clignotants, trajet animé de l'entrée à la sortie, fiche du point choisi et boutons de branchement.
import { fmt } from '../core/library';
import { placeLabels, type GuidePoint, type PointKind } from '../core/guidepoints';
import { pick } from './bt';

export const POINT_COLOR: Record<PointKind, string> = { supply: '#d62839', input: '#1f8a3f', stage: '#d97f00', output: '#2563c9', ground: '#3d4350' };
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function pointTitle(lang: string, p: GuidePoint) {
  const L = (a: string, b: string) => pick(lang, a, b);
  return p.kind === 'supply' ? L('Alimentation +', 'Supply +') : p.kind === 'ground' ? L('Masse 0 V', 'Ground 0 V') : p.kind === 'input' ? L('Entrée', 'Input') : p.kind === 'output' ? L('Sortie', 'Output') : `${L('Étape', 'Stage')} ${p.step}`;
}
function legend(lang: string, k: PointKind) {
  const L = (a: string, b: string) => pick(lang, a, b);
  return { supply: L('L’énergie du montage arrive ici : vérifiez-la en premier.', 'The circuit’s power arrives here: check it first.'),
    input: L('Le signal entre ou naît ici.', 'The signal enters or starts here.'),
    stage: L('Le signal après une étape : comparez avec le point précédent.', 'The signal after one step: compare it with the previous point.'),
    output: L('Ce qui arrive à la charge (LED, buzzer, moteur…).', 'What reaches the load (LED, buzzer, motor…).'),
    ground: L('Référence de toutes les mesures : pointe noire et pince de masse de l’oscilloscope.', 'Reference for every measurement: black probe and scope ground clip.') }[k];
}

export interface Mark { p: GuidePoint; x: number; y: number }
// Calque SVG (plaque et schéma, en mils). aiming : une pointe attend son trou, le repère ne doit pas la détourner.
export function GuideMarks({ lang, marks, sel, onSel, aiming, size = 1 }: { lang: string; marks: Mark[]; sel: number; onSel: (n: number) => void; aiming?: boolean; size?: number }) {
  const move = !reducedMotion(), r = 46 * size;
  // titres : le point choisi d'abord, puis entrée et sortie ; un titre qui en couvrirait un autre est masqué (il reste dans la liste)
  const rank: Record<PointKind, number> = { input: 0, output: 1, supply: 2, ground: 3, stage: 4 };
  const order = [...marks].sort((a, b) => +(b.p.n === sel) - +(a.p.n === sel) || rank[a.p.kind] - rank[b.p.kind]);
  const spots = order.map(m => { const fs = (m.p.n === sel ? 50 : 40) * size, w = pointTitle(lang, m.p).length * fs * 0.6 + 16 * size, side = r + w / 2 + 8 * size;
    return { w, h: fs * 1.25, force: m.p.n === sel, at: [[m.x, m.y - 90 * size], [m.x, m.y + 92 * size], [m.x + side, m.y], [m.x - side, m.y]] as [number, number][] }; });
  const where = new Map(placeLabels(spots, marks.map(m => ({ x: m.x, y: m.y, w: 2 * r, h: 2 * r }))).map((k, i) => [order[i].p.n, k < 0 ? null : spots[i].at[k]]));
  return <g className="guide">
    <g pointerEvents="none" fill="none">{marks.map(m => { const a = marks.find(q => q.p.n === m.p.from); if (!a) return null;
      // arc au-dessus du montage, pointillés qui avancent dans le sens du courant et du signal
      const lift = Math.min(260, 60 + Math.hypot(m.x - a.x, m.y - a.y) * 0.18), d = `M${a.x} ${a.y}Q${(a.x + m.x) / 2} ${(a.y + m.y) / 2 - lift} ${m.x} ${m.y}`, col = POINT_COLOR[m.p.kind];
      return <g key={m.p.n}><path d={d} stroke="#fff" strokeWidth={22 * size} strokeLinecap="round" opacity={0.75} />
        <path d={d} stroke={col} strokeWidth={11 * size} strokeDasharray={`${34 * size} ${26 * size}`} strokeLinecap="round">{move && <animate attributeName="stroke-dashoffset" from={60 * size} to="0" dur="0.8s" repeatCount="indefinite" />}</path></g>; })}</g>
    {marks.map(m => { const on = m.p.n === sel, col = POINT_COLOR[m.p.kind], title = pointTitle(lang, m.p), label = where.get(m.p.n);
      return <g key={m.p.n} transform={`translate(${m.x} ${m.y})`} style={{ cursor: 'pointer' }} pointerEvents={aiming ? 'none' : undefined} role="button" tabIndex={0} aria-label={`${m.p.n} · ${title}`} aria-pressed={on}
        onPointerDown={e => { e.stopPropagation(); onSel(m.p.n); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(m.p.n); } }}>
        <title>{`${m.p.n} · ${title}`}</title>
        <circle r={r} fill="none" stroke={col} strokeWidth={12 * size} pointerEvents="none">{move && <><animate attributeName="r" values={`${r};${r * (on ? 2 : 1.6)};${r}`} dur="1.3s" repeatCount="indefinite" /><animate attributeName="opacity" values="1;0.15;1" dur="1.3s" repeatCount="indefinite" /></>}</circle>
        <circle r={r} fill={col} stroke="#fff" strokeWidth={(on ? 14 : 8) * size} />
        <text y={18 * size} textAnchor="middle" fontSize={52 * size} fontWeight={800} fill="#fff" pointerEvents="none">{m.p.n}</text>
        {label && <text x={label[0] - m.x} y={label[1] - m.y + (on ? 17 : 14) * size} textAnchor="middle" fontSize={(on ? 50 : 40) * size} fontWeight={800} fill={col} stroke="#fff" strokeWidth={12 * size} paintOrder="stroke" strokeLinejoin="round" pointerEvents="none">{title}</text>}
      </g>; })}
  </g>;
}

export interface Action { label: string; run: () => void; on?: boolean }
export interface Lead { name: string; at?: number /* n° du point branché */; where?: string }
export function GuideCard({ lang, points, sel, onSel, value, where, actions = [], auto, leads = [], running, note }: {
  lang: string; points: GuidePoint[]; sel: number; onSel: (n: number) => void; value: (p: GuidePoint) => number | undefined; where?: (p: GuidePoint) => string; actions?: Action[]; auto?: () => void; leads?: Lead[]; running: boolean; note?: string;
}) {
  const L = (a: string, b: string) => pick(lang, a, b);
  const p = points.find(q => q.n === sel) ?? points[0];
  if (!p) return <div className="card guidecard"><h2>🧭 {L('Points de mesure', 'Measurement points')}</h2><p className="hint">{L('Ajoutez et reliez des composants pour voir les points.', 'Add and connect parts to see the points.')}</p></div>;
  const step = (d: number) => onSel(points[(points.indexOf(p) + d + points.length) % points.length].n);
  return <div className="card guidecard"><h2>🧭 {L('Points de mesure', 'Measurement points')}</h2>
    <p className="hint">{L('Suivez les numéros : le courant et le signal vont de l’entrée à la sortie.', 'Follow the numbers: current and signal go from input to output.')}</p>
    <ol>{points.map(q => { const v = value(q); return <li key={q.n}><button aria-pressed={q.n === p.n} onClick={() => onSel(q.n)}><b style={{ background: POINT_COLOR[q.kind] }}>{q.n}</b><span>{pointTitle(lang, q)}<small>{q.names.slice(0, 3).join(' · ')}</small></span><i dir="ltr">{v === undefined ? '' : fmt(v, 'V')}</i></button></li>; })}</ol>
    <div className="guidesel" style={{ borderColor: POINT_COLOR[p.kind] }} aria-live="polite">
      <strong>{p.n} · {pointTitle(lang, p)}{where ? ` — ${where(p)}` : ''}</strong>
      <p>{legend(lang, p.kind)}</p>
      <p className="hint">{L('Relié à', 'Connected to')} : {p.names.join(', ')}</p>
      {value(p) !== undefined && <p>{L('Tension actuelle', 'Voltage now')} : <b dir="ltr">{fmt(value(p)!, 'V')}</b></p>}
      {!running && <p className="hint">▶ {L('Lancez la simulation pour lire les valeurs.', 'Run the simulation to read the values.')}</p>}
      {actions.length > 0 && <div className="row">{actions.map(a => <button key={a.label} aria-pressed={!!a.on} onClick={a.run}>{a.label}</button>)}</div>}
      <div className="row"><button onClick={() => step(-1)}>◀ {L('Précédent', 'Previous')}</button><button onClick={() => step(1)}>{L('Suivant', 'Next')} ▶</button></div>
    </div>
    {auto && <button className="p" style={{ width: '100%' }} onClick={auto}>⚡ {L('Tout brancher automatiquement', 'Connect everything automatically')}</button>}
    {leads.length > 0 && <ul className="leads">{leads.map(l => <li key={l.name} className={l.where ? 'ok' : 'todo'}>{l.where ? '✓' : '○'} <b>{l.name}</b> <span>{l.where ? `${l.at ? `${L('point', 'point')} ${l.at} · ` : ''}${l.where}` : L('à brancher', 'to connect')}</span></li>)}</ul>}
    {note && <p className="hint">{note}</p>}
  </div>;
}
