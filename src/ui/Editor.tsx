import ModuleArt, { moduleBox } from './ModuleArt';
import { SENSORS } from '../core/sensors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOARDS, boardPins } from '../core/boards';
import type { Circuit, Part, Wire } from '../core/circuit';
import { LIB, canonPin, coilOf, fmt, icOf, pinPos, potPos, spot } from '../core/library';
import CodePanel from './CodePanel';
import CatalogPicker from './CatalogPicker';
import { catSym, SYM3_TAGS } from './catSym';
import { flip, isSpdt } from '../core/catalog';
import { discOf, optoOf } from '../sim/discrete';
import { opampOf } from '../sim/opamp';
import { regOf } from '../sim/regulator';
import { gateOf } from '../sim/gates';
import { makePart, pinName, register, type CatPart } from '../core/catalog';
import { Knob, NextStep, Palette, PartFields, Project, useKeys, useZoom, useHistory, HistoryButtons, LayoutButtons, Demo, SensorFields } from './bench';
import { useBeep, usePress, useSim } from './useSim';
import { buzzing } from '../sim/discrete';
import { buildNetlist, toSpice } from '../sim/netlist';
import TransientPlot from './TransientPlot';
import { guidePoints, type GuidePoint } from '../core/guidepoints';
import { GuideCard, GuideMarks } from './Guide';
import { pick } from './bt';
import type { Dict, Lang } from '../i18n';
import { tr } from '../core/errLang';

type Sel = { k: 'part' | 'wire'; id: number } | null;
const snap = (n: number) => Math.round(n / 100) * 100;
// bas du dessin d'une carte (mils) : elle s'allonge avec le nombre de broches
const boardBottom = (type: string) => (Math.max(BOARDS[type].left.length, BOARDS[type].right.length) - 6) * 100 + 160;

// Texte du symbole : redressé quand la pièce est pivotée, pour rester lisible et horizontal.
const Tx = ({ rot, x = 0, y = 0, ...r }: React.SVGProps<SVGTextElement> & { rot: number; x?: number; y?: number }) => <text x={x} y={y} transform={rot ? `rotate(${-rot} ${x} ${y})` : undefined} {...r} />;
// Valeur affichée avec son unité (470 → 470 Ω, 100n → 100 nF)
const withUnit = (type: string, v: string) => !v ? v : type === 'resistor' || type === 'potentiometer' ? (/[ΩΩ]|ohm/i.test(v) ? v : v + ' Ω') : type === 'capacitor' ? (/F$/i.test(v) ? v : v + 'F') : v;

function Symbol({ p, glow, iec, held, angle, rot }: { p: Part; glow: number; iec: boolean; held: boolean; angle: number; rot: number }) {
  const s = { fill: 'none', stroke: 'var(--text)', strokeWidth: 12, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (p.type) {
    case 'resistor': return iec ? <g {...s}><path d="M-200 0H-120M120 0H200" /><rect x={-120} y={-45} width={240} height={90} /></g> : <g {...s}><path d="M-200 0H-120L-90-50-30 50 30-50 90 50 120 0H200" /></g>;
    case 'capacitor': return <g {...s}><path d="M-200 0H-30M30 0H200M-30-70V70M30-70V70" /></g>;
    case 'led': case 'diode': return <g {...s}><path d="M-200 0H-60M60 0H200M60-70V70" /><path d="M-60-70V70L60 0Z" fill="var(--surface)" />
      {p.type === 'led' && <><circle r={150} cx={0} cy={0} fill={String(p.props.color ?? 'red').toLowerCase()} stroke="none" opacity={glow * 0.6} /><path d="M-10-100L22-148M30-80L62-128" strokeWidth={9} /><path d="M40-170L31.9-141.5L15.7-153.1ZM80-150L71.9-121.5L55.7-133.1Z" fill="var(--text)" strokeWidth={2} /></>}</g>;
    case 'battery': return <g {...s}><path d="M0-200V-40M0 40V200M-90-40H90M-50 40H50" /><Tx rot={rot} x={110} y={-60} fill="var(--text)" stroke="none" fontSize={70}>+</Tx></g>;
    case 'button': { const y = p.props.contact === 'NC' ? (held ? 60 : 20) : held ? -22 : -70; return <g {...s}><path d={`M-200 0H-90M90 0H200M-100 ${y}H100M0 ${y}V${y - 90}`} /><circle cx={-70} r={18} /><circle cx={70} r={18} /></g>; }
    case 'npn': return <g {...s}><path d="M-200 0H-40M-40-80V80M-40-35L100-120V-200M-40 35L100 120V200" /><path d="M93 116L38 111L67 64Z" fill="var(--text)" stroke="none" />{['B', 'C', 'E'].map((k, i) => <Tx rot={rot} key={k} x={[-110, 140, 140][i]} y={[-30, -110, 150][i]} fontSize={48} fill="var(--muted)" stroke="none">{k}</Tx>)}</g>;
    case 'motor': return <g {...s}><path d="M-200 0H-90M90 0H200" /><circle r={90} fill={glow > 0.2 ? 'var(--spark)' : 'var(--surface)'} /><Tx rot={rot} y={28} textAnchor="middle" fontSize={80} fill="var(--text)" stroke="none">M</Tx></g>;
    case 'relay': return <g {...s}><path d="M-200-100H-100V-50M-200 100H-100V50M200-100H80V-55M200 0H80M200 100H30" /><rect x={-140} y={-50} width={80} height={100} fill="var(--surface)" /><path d={glow > 0.2 ? 'M30 100L80 0' : 'M30 100L80-55'} /><path d="M-60 0H30" strokeDasharray="14 22" strokeWidth={8} />
      {[['A1', -150, -62], ['A2', -150, 140], ['NC', 140, -62], ['NO', 140, 40], ['COM', 140, 140]].map(([k, x, y]) => <Tx rot={rot} key={k} x={x as number} y={y as number} textAnchor="middle" fontSize={40} fill="var(--muted)" stroke="none">{k}</Tx>)}</g>;
    case 'potentiometer': return <g {...s}>{iec ? <><path d="M-200 0H-120M120 0H200" /><rect x={-120} y={-45} width={240} height={90} /></> : <path d="M-200 0H-120L-90-50-30 50 30-50 90 50 120 0H200" />}<path d="M0-200V-60M-30-105L0-60L30-105" /></g>;
    case 'buzzer': return <g {...s}><path d="M-200 0H-90M90 0H200" /><circle r={90} fill={glow > 0.2 ? 'var(--spark)' : 'var(--surface)'} /><circle r={25} /><Tx rot={rot} x={-130} y={-30} textAnchor="middle" fontSize={64} fill="var(--text)" stroke="none">+</Tx>
      {glow > 0.2 && <path d="M-60-120Q0-165 60-120M-90-160Q0-225 90-160" strokeWidth={9} />}</g>;
    case 'servo': return <g {...s}><path d="M-200-100H-110M-200 0H-110M-200 100H-110" /><rect x={-110} y={-130} width={290} height={260} rx={24} fill="var(--surface)" />
      {Object.entries(LIB.servo.pins).map(([k, [, y]]) => <Tx rot={rot} key={k} x={-96} y={y + 14} fontSize={40} fill="var(--muted)" stroke="none">{k}</Tx>)}
      <circle cx={80} cy={0} r={60} /><path d="M80 0H-20" transform={`rotate(${angle} 80 0)`} strokeWidth={30} stroke="var(--accent)" /></g>;
    case 'ground': return <g {...s}><path d="M0 0V40M-80 40H80M-50 90H50M-20 140H20" /></g>;
    case 'connector4': case 'dip8': { const d = LIB[p.type]; return <g {...s}><rect x={-120} y={-170} width={p.type === 'dip8' ? 240 : 150} height={440} fill="var(--surface)" />
      {Object.entries(d.pins).map(([k, [x, y]]) => { const name = icOf(p)?.names[+k - 1]; return <g key={k}><path d={`M${x} ${y}H${x < 0 ? -120 : 120}`} /><Tx rot={rot} x={x < 0 ? (name ? -108 : -90) : (name ? 108 : 90)} y={y + (name ? 15 : 20)} fontSize={name ? 42 : 56} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{name ?? k}</Tx>
        {name && <Tx rot={rot} x={x < 0 ? -160 : 160} y={y - 14} fontSize={36} textAnchor="middle" fill="var(--muted)" stroke="none">{k}</Tx>}</g>; })}</g>; }
    case 'esp32': case 'uno': case 'pico': case 'stm32': case 'pic': { const b = BOARDS[p.type]; return <g {...s}><rect x={-240} y={-580} width={480} height={boardBottom(p.type) + 580} rx={30} fill="var(--surface)" />
      <rect x={-80} y={-600} width={160} height={70} rx={12} fill="var(--line)" /><circle cx={0} cy={-440} r={30} fill={glow > 0.2 ? '#ffd54a' : 'var(--line)'} strokeWidth={6} />
      {glow > 0.2 && <circle cx={0} cy={-440} r={80} fill="#ffd54a" opacity={0.35} stroke="none" />}
      {Object.entries(boardPins(b)).map(([k, [x, y]]) => <g key={k}><path d={`M${x} ${y}H${x < 0 ? -240 : 240}`} /><Tx rot={rot} x={x < 0 ? -222 : 222} y={y + 16} fontSize={46} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{k.replace(/^GND2$/, 'GND')}</Tx></g>)}
      <text transform="rotate(-90)" y={18} textAnchor="middle" fontSize={60} fontWeight={700} fill="var(--accent)" stroke="none">{b.name}</text></g>; }
    default: { const d = LIB[p.type]; if (d?.sym === 'spdt') return <g {...s}><path d={`M-200 0H-90M90-100H200M90 100H200M-70 0L70 ${p.props.pos === '2' ? 90 : -90}`} />{[[-70, 0], [70, -100], [70, 100]].map(([x, y]) => <circle key={y} cx={x} cy={y} r={18} />)}
      <Tx rot={rot} x={-120} y={-30} textAnchor="middle" fontSize={40} fill="var(--muted)" stroke="none">COM</Tx>{['1', '2'].map((k, i) => <Tx rot={rot} key={k} x={150} y={i ? 150 : -120} textAnchor="middle" fontSize={48} fill="var(--muted)" stroke="none">{k}</Tx>)}</g>;
      if (d?.kind === 'P' && d.sym && catSym(d.sym)) return <g {...s}>{catSym(d.sym)}{SYM3_TAGS[d.sym] && SYM3_TAGS[d.sym].map((k, i) => <Tx rot={rot} key={k} x={[-110, 140, 140][i]} y={[-30, -110, 150][i]} fontSize={48} fill="var(--muted)" stroke="none">{k}</Tx>)}</g>;
      if (d?.kind === 'N') { const names = Object.keys(d.pins), y0 = d.pins[names[0]][1] - 90; return <g {...s}><rect x={-110} y={y0} width={330} height={names.length * 100 + 80} rx={24} fill="var(--surface)" />
        {names.map(k => <g key={k}><path d={`M-200 ${d.pins[k][1]}H-110`} /><Tx rot={rot} x={-92} y={d.pins[k][1] + 15} fontSize={42} fill="var(--text)" stroke="none">{k}</Tx></g>)}
        <text transform={`translate(175 ${y0 + names.length * 50 + 40}) rotate(-90)`} textAnchor="middle" fontSize={44} fontWeight={700} fill="var(--accent)" stroke="none">{p.type.toUpperCase()}</text></g>; }
      if (d?.kind !== 'P') return <rect x={-150} y={-80} width={300} height={160} rx={20} {...s} />;
      const n = Object.keys(d.pins).length, h = Math.ceil(n / 2);
      return <g {...s}><rect x={-150} y={-170} width={300} height={100 * (h - 1) + 240} fill="var(--surface)" />
        {Object.entries(d.pins).map(([k, [x, y]]) => <g key={k}><path d={`M${x} ${y}H${x < 0 ? -150 : 150}`} /><Tx rot={rot} x={x < 0 ? -140 : 140} y={y + 13} fontSize={36} textAnchor={x < 0 ? 'start' : 'end'} fill="var(--text)" stroke="none">{pinName(p, k) ?? k}</Tx>
          <Tx rot={rot} x={x < 0 ? -176 : 176} y={y - 12} fontSize={30} textAnchor="middle" fill="var(--muted)" stroke="none">{k}</Tx></g>)}
        <text transform={`translate(12 ${50 * (h - 1) - 50}) rotate(-90)`} textAnchor="middle" fontSize={40} fontWeight={700} fill="var(--accent)" stroke="none">{p.props.pn}</text></g>; }
  }
}

const halo = { stroke: 'var(--surface)', strokeWidth: 14, paintOrder: 'stroke', pointerEvents: 'none' } as const;
type Anchor = 'start' | 'middle' | 'end';
// Place la référence et la valeur d'une pièce selon son orientation réelle : au-dessus et en dessous si elle est couchée, à côté si elle est debout.
function labelAt(p: Part, v: { at: [number, number]; rot?: number }): { ref: [number, number, Anchor]; val: [number, number, Anchor] | null } {
  const [ax, ay] = v.at; const rot = (((v.rot ?? 0) % 360) + 360) % 360; const d = LIB[p.type];
  if (d?.kind === 'M') return { ref: [ax, ay - 630, 'middle'], val: null };
  if (d?.kind === 'N') return { ref: [ax + 40, ay + Object.values(d.pins)[0][1] - 130, 'middle'], val: null };
  if (d?.kind === 'X') return { ref: [ax, ay - 200, 'middle'], val: [ax, ay + 350, 'middle'] };
  if (p.type === 'npn' || p.type === 'potentiometer' || (d?.kind === 'P' && d.sym && d.sym in SYM3_TAGS)) return { ref: [ax - 130, ay - 150, 'middle'], val: [ax - 130, ay + 230, 'middle'] };
  if (d?.kind === 'P' && d.sym === 'opamp') return { ref: [ax - 130, ay - 210, 'end'], val: [ax - 130, ay + 250, 'end'] };
  const vertical = (p.type === 'battery' || p.type === 'ground') !== (rot % 180 !== 0);
  if (vertical) return p.type === 'battery' ? { ref: [ax - 130, ay - 6, 'end'], val: [ax - 130, ay + 56, 'end'] } : { ref: [ax + 130, ay + (p.type === 'ground' ? 60 : -6), 'start'], val: [ax + 130, ay + (p.type === 'ground' ? 120 : 56), 'start'] };
  return { ref: [ax, ay - (p.type === 'servo' ? 170 : 125), 'middle'], val: [ax, ay + 175, 'middle'] };
}
// Feuille de dessin : cadre, repères de zones (A, B… en haut, 1, 2… sur le côté) et cartouche (titre, auteur, date).
function Sheet({ box, circuit }: { box: string; circuit: Circuit }) {
  const [bx, by, bw, bh] = box.split(' ').map(Number); const x0 = bx + 20, y0 = by + 20, x1 = bx + bw - 20, y1 = by + bh - 20; const zx = Math.max(2, Math.round((x1 - x0) / 500)), zy = Math.max(2, Math.round((y1 - y0) / 500));
  const ink = 'var(--muted)'; const tw = 1500, th = 340, tx = x1 - tw, ty = y1 - th; const date = new Date().toISOString().slice(0, 10);
  return <g pointerEvents="none" fontFamily="system-ui,sans-serif">
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={ink} strokeWidth={8} /><rect x={x0 + 40} y={y0 + 40} width={x1 - x0 - 80} height={y1 - y0 - 80} fill="none" stroke={ink} strokeWidth={4} />
    {Array.from({ length: zx }, (_, i) => { const cx = x0 + 40 + (i + 0.5) * (x1 - x0 - 80) / zx; const lx = x0 + 40 + (i + 1) * (x1 - x0 - 80) / zx; return <g key={'x' + i}>{i < zx - 1 && <path d={`M${lx} ${y0}V${y0 + 40}M${lx} ${y1 - 40}V${y1}`} stroke={ink} strokeWidth={4} />}<text x={cx} y={y0 + 30} textAnchor="middle" fontSize={30} fill={ink}>{String.fromCharCode(65 + i)}</text><text x={cx} y={y1 - 10} textAnchor="middle" fontSize={30} fill={ink}>{String.fromCharCode(65 + i)}</text></g>; })}
    {Array.from({ length: zy }, (_, i) => { const cy = y0 + 40 + (i + 0.5) * (y1 - y0 - 80) / zy; const ly = y0 + 40 + (i + 1) * (y1 - y0 - 80) / zy; return <g key={'y' + i}>{i < zy - 1 && <path d={`M${x0} ${ly}H${x0 + 40}M${x1 - 40} ${ly}H${x1}`} stroke={ink} strokeWidth={4} />}<text x={x0 + 20} y={cy + 10} textAnchor="middle" fontSize={30} fill={ink}>{i + 1}</text><text x={x1 - 20} y={cy + 10} textAnchor="middle" fontSize={30} fill={ink}>{i + 1}</text></g>; })}
    <g stroke={ink} strokeWidth={4}><rect x={tx} y={ty} width={tw - 40} height={th - 40} fill="var(--surface)" /><path d={`M${tx} ${ty + 130}H${tx + tw - 40}M${tx + 900} ${ty + 130}V${ty + th - 40}M${tx + 1200} ${ty + 130}V${ty + th - 40}`} /></g>
    <text x={tx + 24} y={ty + 40} fontSize={28} fill={ink}>TITRE / TITLE</text><text x={tx + 24} y={ty + 106} fontSize={70} fontWeight={700} fill="var(--text)">{(circuit.title || '').slice(0, 34)}</text>
    <text x={tx + 24} y={ty + 172} fontSize={28} fill={ink}>AUTEUR / AUTHOR</text><text x={tx + 24} y={ty + 232} fontSize={46} fill="var(--text)">{circuit.author || 'Électron Mouvement'}</text>
    <text x={tx + 924} y={ty + 172} fontSize={28} fill={ink}>DATE</text><text x={tx + 924} y={ty + 232} fontSize={40} fill="var(--text)">{date}</text>
    <text x={tx + 1224} y={ty + 172} fontSize={28} fill={ink}>FEUILLE</text><text x={tx + 1224} y={ty + 232} fontSize={40} fill="var(--text)">1/1</text></g>;
}
// pièce du catalogue prise en compte par la simulation (mêmes critères que sim/netlist.ts)
const simulated = (p: Part) => !!(isSpdt(p) || optoOf(p) || discOf(p) || opampOf(p) || regOf(p) || gateOf(p));
export default function Editor({ focus, t, lang, circuit, setCircuit, iec, openProject, run }: { focus?: { id: number; n: number }; t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void; iec: boolean; openProject?: (id: string) => void; run?: (kind: 'example' | 'mission', id: string) => void }) {
  const [pq, setPq] = useState(''); const [sel, setSel] = useState<Sel>(null); const [pending, setPending] = useState<{ part: number; pin: string } | null>(null);
  const [on, setOn] = useState(false); const svg = useRef<SVGSVGElement>(null);
  // « Montrer sur le schéma » (panneau de tests) : sélectionne la pièce et amène le schéma à l'écran
  useEffect(() => { if (!focus) return; setSel({ k: 'part', id: focus.id }); svg.current?.scrollIntoView({ block: 'center' }); }, [focus]);
  const drag = useRef<{ id: number; dx: number; dy: number; moved?: boolean } | null>(null); const frozen = useRef<string | null>(null);
  const hasBoard = circuit.parts.some(p => BOARDS[p.type]); const [showCode, setShowCode] = useState(true); const coding = hasBoard && showCode;
  const [probe, setProbe] = useState(''); const [ms, setMs] = useState('5'); const [plot, setPlot] = useState(false);
  const [guide, setGuide] = useState(false), [gsel, setGsel] = useState(1); const L = (a: string, b: string) => pick(lang, a, b);
  const points = useMemo(() => guide ? guidePoints(circuit) : [], [guide, circuit]);

  const hist = useHistory(circuit, setCircuit);
  const commit = (c: Circuit) => { hist.push(); setCircuit(c); };
  const pos = (p: Part, pin: string) => pinPos(p, pin);
  const wirePts = (w: Wire): [number, number][] => {
    const a = w.from && circuit.parts.find(p => p.id === w.from!.part), b = w.to && circuit.parts.find(p => p.id === w.to!.part);
    const A = a && pos(a, w.from!.pin), B = b && pos(b, w.to!.pin); if (!A || !B) return w.points;
    // coudes enregistrés (exemples, imports) tant que leurs extrémités touchent toujours les broches
    const [s, e] = [w.points[0], w.points[w.points.length - 1]]; if (w.points.length > 2 && s[0] === A[0] && s[1] === A[1] && e[0] === B[0] && e[1] === B[1]) return w.points;
    // broches d'un circuit ou d'un connecteur : sortir sur le côté pour ne pas dessiner le fil par-dessus les broches voisines
    const side = LIB[a.type]?.kind === 'X' || LIB[a.type]?.kind === 'N' || a.type === 'servo' ? Math.sign(A[0] - a.views.schematic!.at[0]) : 0;
    if (side && A[0] === B[0]) { const x = A[0] + side * 100; return [A, [x, A[1]], [x, B[1]], B]; }
    return A[1] === B[1] || A[0] === B[0] ? [A, B] : [A, [B[0], A[1]], B];
  };
  // broches déjà reliées (pas de repère « bout ouvert ») et points où au moins trois liaisons se rejoignent (disque de jonction)
  const used = new Set<string>(); const junctions = new Map<string, number>();
  for (const w of circuit.wires) if (w.view === 'schematic') { for (const e of [w.from, w.to]) if (e) used.add(`${e.part}.${e.pin}`); }
  { const cnt = new Map<string, number>(); for (const w of circuit.wires) if (w.view === 'schematic') { const pts = wirePts(w); for (const q of [pts[0], pts[pts.length - 1]]) { const k = q.join(','); cnt.set(k, (cnt.get(k) ?? 0) + 1); } }
    const pinAt = new Set(circuit.parts.flatMap(p => Object.keys(LIB[p.type]?.pins ?? {}).map(k => (pos(p, k) ?? []).join(',')))); for (const [k, n] of cnt) if (n >= 3 || (n >= 2 && pinAt.has(k))) junctions.set(k, n); }
  const vb = useMemo(() => {
    const xs: number[] = [0, 1500], ys: number[] = [0, 800];
    circuit.parts.forEach(p => { const v = p.views.schematic; if (v) { const [rx, up, down] = BOARDS[p.type] ? [400, 650, boardBottom(p.type)] : [300, 300, 300]; xs.push(v.at[0] - rx, v.at[0] + rx); ys.push(v.at[1] - up, v.at[1] + down); } });
    const x = Math.min(...xs) - 200, y = Math.min(...ys) - 200; return `${x} ${y} ${Math.max(...xs) - x + 200} ${Math.max(...ys) - y + 200 + 380}`;
  }, [circuit.parts.length, drag.current === null && circuit]);
  const zm = useZoom(frozen.current ?? vb, svg);

  const [pressed, press] = usePress();
  const res = useSim(on, circuit, pressed);
  const beeping = res?.r ? buzzing(circuit.parts, res.r.pinV) : [];
  useBeep(Object.values(res?.buzz ?? {})[0] ?? (beeping.length ? 2300 : 0));
  const turn = (id: number, pos: string) => setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? { ...p, props: { ...p.props, pos } } : p) }); // sans entrée dans « annuler » : le curseur bouge en continu
  const knob = (p: Part) => <Knob key={p.id} p={p} turn={pos => turn(p.id, pos)} />;
  const toLocal = (e: React.PointerEvent) => { const s = svg.current!; const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };

  const add = (type: string) => {
    const d = LIB[type]; const count = circuit.parts.filter(p => p.type === type).length + 1;
    const label = d.prefix + count; const at = spot(circuit, type);
    const part: Part = { id: circuit.nextId, type, label, props: d.prop ? { [d.prop]: d.def } : {}, views: { schematic: { at, rot: 0 } } };
    commit({ ...circuit, nextId: circuit.nextId + 1, parts: [...circuit.parts, part] }); setSel({ k: 'part', id: part.id }); if (d.kind === 'M') setShowCode(true);
  };
  const addCat = (cp: CatPart) => {
    const at = spot(circuit, register(cp.id, cp.n, cp.t)); const c = makePart(circuit, cp, at); const part = c.parts.at(-1)!;
    commit(c); setSel({ k: 'part', id: part.id });
  };
  const patchPart = (id: number, f: (p: Part) => Part) => commit({ ...circuit, parts: circuit.parts.map(p => p.id === id ? f(p) : p) });
  const del = () => { if (!sel) return; commit(sel.k === 'part' ? { ...circuit, parts: circuit.parts.filter(p => p.id !== sel.id), wires: circuit.wires.filter(w => w.from?.part !== sel.id && w.to?.part !== sel.id) } : { ...circuit, wires: circuit.wires.filter(w => w.id !== sel.id) }); setSel(null); };
  const clickPin = (part: number, pin: string) => {
    if (!pending) return setPending({ part, pin });
    if (pending.part === part && pending.pin === pin) return setPending(null);
    const A = circuit.parts.find(p => p.id === pending.part)!, B = circuit.parts.find(p => p.id === part)!;
    const w: Wire = { id: circuit.nextId, view: 'schematic', points: [pos(A, pending.pin)!, pos(B, pin)!], from: pending, to: { part, pin } };
    commit({ ...circuit, nextId: circuit.nextId + 1, wires: [...circuit.wires, w] }); setPending(null);
  };
  const down = (e: React.PointerEvent, p: Part) => {
    e.stopPropagation(); if (on && p.type === 'button') return press(p.id); // en simulation, on appuie au lieu de déplacer
    if (on && isSpdt(p)) return patchPart(p.id, flip);
    setSel({ k: 'part', id: p.id }); const [x, y] = toLocal(e); const at = p.views.schematic!.at;
    frozen.current = vb; drag.current = { id: p.id, dx: x - at[0], dy: y - at[1] }; (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const [x, y] = toLocal(e); const to: [number, number] = [snap(x - d.dx), snap(y - d.dy)]; if (!d.moved) { const at = circuit.parts.find(p => p.id === d.id)?.views.schematic?.at; if (at && at[0] === to[0] && at[1] === to[1]) return; d.moved = true; hist.push(); } // un simple clic n'entre pas dans l'historique
    setCircuit({ ...circuit, parts: circuit.parts.map(p => p.id === d.id ? { ...p, views: { ...p.views, schematic: { ...p.views.schematic!, at: to } } } : p) }); };
  const up = () => { drag.current = null; frozen.current = null; zm.end(); };
  
  const rotate = () => { if (sel?.k === 'part') patchPart(sel.id, p => ({ ...p, views: { ...p.views, schematic: { ...p.views.schematic!, rot: ((p.views.schematic!.rot ?? 0) + 90) % 360 } } })); };
  useKeys({ del, undo: hist.back, redo: hist.forward, rotate });

  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined; const sd = selPart && LIB[selPart.type];
  const pins = useMemo(() => circuit.parts.flatMap(p => Object.keys(LIB[p.type]?.pins ?? {}).map(k => `${p.id}.${k}`)), [circuit.parts]);
  const exportKicad = async () => { const { exportKicadSch } = await import('../export/kicad'); const r = exportKicadSch(circuit); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.text], { type: 'text/plain' })); a.download = (circuit.title || 'circuit') + '.kicad_sch'; a.click(); URL.revokeObjectURL(a.href); };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toSpice(circuit)], { type: 'text/plain' })); a.download = (circuit.title || 'circuit') + '.cir'; a.click(); URL.revokeObjectURL(a.href); };
  const r = res?.r ?? null;

  // repères du guide : sur la broche de la pièce (la masse : sur son symbole s'il existe)
  const marks = points.flatMap(p => { const key = p.kind === 'ground' ? p.pins.find(k => circuit.parts.find(q => q.id === parseInt(k))?.type === 'ground') ?? p.pin : p.pin;
    const q = circuit.parts.find(x => x.id === parseInt(key)), at = q?.views.schematic && pos(q, key.slice(key.indexOf('.') + 1)); return at ? [{ p, x: at[0], y: at[1] }] : []; });
  const volt = (p: GuidePoint) => on ? r?.pinV[p.pin] : undefined;
  const plotPoint = () => { const p = points.find(q => q.n === gsel) ?? points[0]; if (p) { setProbe(p.pin); setOn(true); setPlot(true); } };

  return <div className={coding ? 'bench coding' : 'bench'}>
    <div className="tools">
      <button className={on ? 'p' : 'run'} aria-pressed={on} onClick={() => setOn(!on)}>{on ? '■' : '▶'} {t.ed_run}</button>
      <HistoryButtons t={t} h={hist} />
      <button aria-pressed={guide} onClick={() => setGuide(!guide)}>🧭 {L('Points de mesure', 'Measurement points')}</button>
      {pending && <span className="warn">{t.ed_wire_hint}</span>}
      {hasBoard && <button aria-pressed={showCode} onClick={() => setShowCode(!showCode)}>{showCode ? '＋ ' + t.parts : '</> ' + t.code}</button>}
      <span className="gap" />
      <button onClick={download}>{t.ed_spice}</button>
      <button onClick={exportKicad}>{t.ed_kicad}</button>
      <LayoutButtons />
    </div>
    <aside className="left">{coding ? <CodePanel t={t} circuit={circuit} setCircuit={setCircuit} apply={commit} serial={on ? res?.serial : undefined} error={res?.e} selected={sel?.k === 'part' ? sel.id : undefined} /> : <><Palette t={t} add={add} q={pq} setQ={setPq} /><CatalogPicker t={t} add={addCat} q={pq} setQ={setPq} openProject={openProject} run={run} /></>}</aside>
    <div className="work">
    <svg ref={svg} className="canvas" viewBox={zm.viewBox} onPointerMove={e => { move(e); if (!drag.current) zm.pan(e); }} onPointerUp={up} onPointerDown={e => { setSel(null); setPending(null); zm.start(e); }} onContextMenu={e => e.preventDefault()} role="img" aria-label={circuit.title}>
      <defs><pattern id="g" width={100} height={100} patternUnits="userSpaceOnUse"><circle cx={0} cy={0} r={5} fill="var(--line)" /></pattern></defs>
      <rect x={-5000} y={-5000} width={10000} height={10000} fill="url(#g)" />
      <Sheet box={frozen.current ?? vb} circuit={circuit} />
      {!circuit.parts.length && (() => { const [x, y, w, h] = (frozen.current ?? vb).split(' ').map(Number); return <foreignObject x={x + w * 0.2} y={y + h * 0.25} width={w * 0.6} height={h * 0.4} pointerEvents="none"><p style={{ fontSize: w / 40, textAlign: 'center', color: 'var(--muted)', margin: 0 }}>← {t.step_add}</p></foreignObject>; })()}
      {circuit.wires.filter(w => w.view === 'schematic').map(w => { const pts = wirePts(w).map(p => p.join(',')).join(' '); const s = sel?.k === 'wire' && sel.id === w.id; return <g key={w.id} onPointerDown={e => { e.stopPropagation(); setSel({ k: 'wire', id: w.id }); }}>
        <polyline points={pts} fill="none" stroke="transparent" strokeWidth={90} /><polyline points={pts} fill="none" stroke={s ? 'var(--primary)' : 'var(--wire)'} strokeWidth={s ? 16 : 11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={w.gen === 'bb' ? '45 30' : undefined} /></g>; })}
      {[...junctions].map(([k]) => { const [jx, jy] = k.split(',').map(Number); return <circle key={k} cx={jx} cy={jy} r={26} fill="var(--wire)" pointerEvents="none" />; })}
      {circuit.parts.map(p => { const v = p.views.schematic; if (!v) return null; const d = LIB[p.type]; const cur = r?.sol.iElem[p.label] ?? 0; const s = sel?.k === 'part' && sel.id === p.id; const board = d?.kind === 'M'; const tall = d?.kind === 'X' || d?.kind === 'N'; const angle = res?.servos?.[p.id] ?? 90;
        return <g key={p.id}>
          <g transform={`translate(${v.at[0]} ${v.at[1]}) rotate(${v.rot ?? 0})`} onPointerDown={e => down(e, p)} style={{ cursor: 'grab' }}>
            <rect x={board ? -330 : -230} y={board ? -640 : -230} width={board ? 660 : 460} height={board ? boardBottom(p.type) + 680 : tall ? 530 : 460} fill="transparent" stroke={s ? 'var(--primary)' : 'none'} strokeWidth={8} strokeDasharray="30 20" rx={30} />
            <Symbol p={p} glow={p.type === 'relay' && r ? +(Math.abs((r.pinV[`${p.id}.A1`] ?? 0) - (r.pinV[`${p.id}.A2`] ?? 0)) >= 0.75 * coilOf(p).volts) : board ? +!!res?.leds?.has(p.id) : p.type === 'buzzer' ? +!!res?.buzz?.[p.id] : hasBoard && p.type === 'led' ? (cur > 0.00002 ? Math.min(1, 0.25 + cur / 0.004) : 0) : Math.min(1, Math.abs(cur) / 0.015)} iec={iec} held={pressed.has(p.id)} angle={angle} rot={v.rot ?? 0} />
          </g>
          {(() => { const L = labelAt(p, v); return <><text x={L.ref[0]} y={L.ref[1]} textAnchor={L.ref[2]} {...halo} fontSize={56} fontWeight={700} fill="var(--text)">{p.label}</text>
            {d?.prop && L.val && <text x={L.val[0]} y={L.val[1]} textAnchor={L.val[2]} {...halo} fontSize={46} fill="var(--muted)">{withUnit(p.type, p.props[d.prop])}</text>}</>; })()}
          {on && p.type === 'servo' && <text x={v.at[0]} y={v.at[1] + 250} textAnchor="middle" fontSize={60} fill="var(--spark)" pointerEvents="none">{angle}°</text>}
          {d && Object.keys(d.pins).map(k => { const q = pos(p, k)!; const act = pending?.part === p.id && pending.pin === k; const volt = r?.pinV[`${p.id}.${k}`]; const linked = used.has(`${p.id}.${canonPin(p.type, k)}`) || used.has(`${p.id}.${k}`);
            return <g key={k} onPointerDown={e => { e.stopPropagation(); clickPin(p.id, k); }} style={{ cursor: 'crosshair' }}>
              <circle cx={q[0]} cy={q[1]} r={board ? 50 : 75} fill="transparent" />{act ? <circle cx={q[0]} cy={q[1]} r={40} fill="var(--primary)" /> : !linked && <circle cx={q[0]} cy={q[1]} r={board ? 16 : 20} fill="var(--surface)" stroke="var(--err)" strokeWidth={8} />}
              {volt !== undefined && p.type !== 'ground' && !board && <text x={q[0]} y={q[1] - 60} textAnchor="middle" fontSize={44} fill="var(--spark)" {...halo}>{fmt(volt, 'V')}</text>}</g>; })}
        </g>; })}
      {guide && <GuideMarks lang={lang} marks={marks} sel={gsel} onSel={setGsel} aiming={!!pending} />}
    </svg>
    {zm.bar(t)}</div>
    <aside className="right">
    {guide && <GuideCard lang={lang} points={points} sel={gsel} onSel={setGsel} value={volt} running={on} actions={points.length ? [{ label: '📈 ' + L('Tracer la courbe', 'Plot the curve'), run: plotPoint }] : []} note={L('Pour brancher les appareils, ouvrez la plaque et le même bouton 🧭.', 'To connect instruments, open the breadboard and the same 🧭 button.')} />}
    <NextStep t={t} circuit={circuit} view="schematic" run={a => a === 'sim' ? setOn(true) : add(a)} />
    {selPart && sd && <div className="card"><div className="row">
      <div><label>{t.ed_label}</label><input value={selPart.label} onChange={e => patchPart(selPart.id, p => ({ ...p, label: e.target.value }))} /></div>
      <PartFields t={t} part={selPart} patch={f => patchPart(selPart.id, f)} />
      <Demo circuit={circuit} part={selPart} commit={c => { commit(c); setShowCode(true); }} />
      <button onClick={rotate}>⟳ {t.ed_rotate}</button>
      <button onClick={del}>🗑 {t.ed_delete}</button></div>{sd.kind === 'P' && <p>{!simulated(selPart) && t.cat_part_note} {selPart.props.title}</p>}{selPart.type === 'potentiometer' && !on && knob(selPart)}</div>}
    {sel?.k === 'wire' && <div className="card"><button onClick={del}>🗑 {t.ed_delete}</button></div>}
    {on && <div className="card" role="status">
      {circuit.parts.some(p => p.type === 'button') && <p style={{ margin: '0 0 6px' }}>{t.sim_press}</p>}
      {res?.e && <p className="err">{tr(res.e)}</p>}
      {circuit.parts.filter(p => p.type === 'potentiometer').map(knob)}
      {circuit.parts.filter(p => SENSORS[p.type]?.inputs.length && p.id !== selPart?.id).map(p => <SensorFields key={p.id} part={p} patch={f => setCircuit({ ...circuit, parts: circuit.parts.map(q => q.id === p.id ? f(q) : q) })} />)}
      {circuit.parts.filter(p => res?.screens?.[p.id]).map(p => <svg key={p.id} viewBox={`${moduleBox(p.type).x} ${moduleBox(p.type).y} ${moduleBox(p.type).w} ${moduleBox(p.type).h}`} style={{ width: '100%', maxHeight: 220 }} role="img" aria-label={p.label}><ModuleArt type={p.type} props={p.props} screen={res!.screens![p.id]} /></svg>)}
      {beeping.map(p => <p key={p.id} style={{ margin: '0 0 6px' }}>🔊 {p.label}</p>)}
      {r && <>{r.warnings.map((w, i) => <p key={i} className="warn">⚠ {tr(w)}</p>)}
        <p style={{ margin: 0 }}>{Object.entries(r.sol.iElem).filter(([k, i]) => !k.includes('.') || Math.abs(i) > 1e-6).map(([k, i]) => `${k}: ${fmt(Math.abs(i), 'A')}`).join(' · ')}</p></>}
      {pins.length > 0 && <div className="row" style={{ marginTop: 8 }}>
        <select aria-label={t.tr_probe} value={probe || pins[0]} onChange={e => setProbe(e.target.value)} style={{ width: 'auto' }}>{pins.map(k => { const [id, pin] = k.split('.'); return <option key={k} value={k}>{circuit.parts.find(p => p.id === +id)?.label}.{pin}</option>; })}</select>
        <input aria-label={t.tr_time} style={{ width: 90 }} value={ms} onChange={e => setMs(e.target.value)} /> ms <button onClick={() => setPlot(true)}>📈 {t.tr_run}</button></div>}
      {plot && <TransientPlot lang={lang} circuit={circuit} first={pins.includes(probe) ? probe : pins[0]} ms={ms} onClose={() => setPlot(false)} />}
    </div>}
    {!sel && <Project t={t} circuit={circuit} setCircuit={setCircuit} />}
    </aside>
  </div>;
}
