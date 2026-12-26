// Éléments communs de l'établi : tiroir de pièces, prochaine étape, fiche du montage, zoom et raccourcis.
import { useContext, useEffect, useRef, useState, type RefObject } from 'react';
import type { Circuit, Part, View } from '../core/circuit';
import { flip, isSpdt } from '../core/catalog';
import { COILS, ICS, LIB, NPNS, potPos } from '../core/library';
import { nextStep, type Act } from '../core/steps';
import { clampK, pinch } from '../core/zoom';
import { detectLang, type Dict } from '../i18n';
import { ct } from './catText';
import MissionCard from './MissionCard';
import { moduleBox } from './ModuleArt';
import { st } from './sensorText';
import { SENSORS, reading, sensorName } from '../core/sensors';
import { connectDemo, demoBoard } from '../core/sensordemos';
import { MissionCtx } from './missionContext';
import PartArt from './PartArt';
import { popParam } from './popout';
import { tr } from '../core/errLang';

const DISPLAYS = ['oled', 'lcd1602'];
const CATS = [['cat_mcu', ['esp32', 'uno', 'pico', 'stm32', 'pic']], ['cat_passive', ['resistor', 'potentiometer', 'capacitor']], ['cat_semi', ['led', 'diode', 'npn', 'dip8']], ['cat_power', ['battery', 'ground']], ['cat_act', ['button', 'buzzer', 'servo', 'motor', 'relay']], ['cat_conn', ['connector4']], ['cat_sensor', Object.keys(SENSORS).filter(k => !DISPLAYS.includes(k))], ['cat_display', DISPLAYS]] as const;
const partName = (t: Dict, k: string) => SENSORS[k] ? sensorName(k, detectLang()) : t.part_names[k] ?? LIB[k].name;
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const CENTER: Record<string, number> = { dip8: 50, button: 100, connector4: 50 };

// q / setQ : texte de recherche partagé avec le catalogue (une seule barre pour les pièces de base et le catalogue)
export function Palette({ t, add, q: q0, setQ: setQ0 }: { t: Dict; add: (type: string) => void; q?: string; setQ?: (q: string) => void }) {
  const [q1, setQ1] = useState(''); const [cat, setCat] = useState(''); const q = q0 ?? q1, setQ = setQ0 ?? setQ1; const ph = q0 === undefined ? t.search : ct(detectLang()).s('ph');
  const types: string[] = CATS.filter(([k]) => !cat || k === cat).flatMap(([, l]): string[] => [...l]).filter(k => plain(`${LIB[k].name} ${partName(t, k)} ${k} ${LIB[k].def}`).includes(plain(q.trim())));
  return <>
    <input type="search" aria-label={ph} placeholder={ph} value={q} onChange={e => setQ(e.target.value)} />
    <select aria-label={t.cat_all} value={cat} onChange={e => setCat(e.target.value)}><option value="">{t.cat_all}</option>{CATS.map(([k]) => <option key={k} value={k}>{k === 'cat_sensor' || k === 'cat_display' ? st(detectLang(), k) : t[k]}</option>)}</select>
    <div className="tiles">{types.map(k => { const d = LIB[k]; return <button key={k} onClick={() => add(k)}>
      <svg viewBox={SENSORS[k] ? `${moduleBox(k).x - 20} ${moduleBox(k).y - 20} ${moduleBox(k).w + 40} ${moduleBox(k).h + 40}` : `${(CENTER[k] ?? 0) - 260} -125 520 250`} aria-hidden="true"><PartArt p={{ id: 0, type: k, label: '', props: d.prop ? { [d.prop]: d.def } : {}, views: {} }} glow={k === 'led' ? 0.7 : 0} /></svg>
      <span>{partName(t, k)}</span></button>; })}</div>
  </>;
}

const COLORS = ['Red', 'Green', 'Yellow', 'Orange', 'Blue', 'White'];
// Curseur d'un potentiomètre.
export function Knob({ p, turn }: { p: Part; turn: (pos: string) => void }) {
  return <label className="row">{p.label} <input type="range" min={0} max={100} value={potPos(p)} aria-label={p.label} onChange={e => turn(e.target.value)} style={{ flex: 1 }} /> {potPos(p)} %</label>;
}
// Réglages de la pièce choisie (valeur, couleur, modèle, contact), communs au schéma et à la plaque.
export function PartFields({ t, part, patch }: { t: Dict; part: Part; patch: (f: (p: Part) => Part) => void }) {
  const d = LIB[part.type]; if (!d) return null;
  const set = (k: string) => (e: { target: { value: string } }) => patch(p => ({ ...p, props: { ...p.props, [k]: e.target.value } }));
  const pick = (k: string, list: string[]) => <select value={part.props[k] ?? d.def} onChange={set(k)}>{list.map(v => <option key={v}>{v}</option>)}</select>;
  return <>
    {d.prop && <div><label>{t.ed_value}</label>{part.type === 'led' ? pick('color', COLORS) : part.type === 'relay' ? pick('coil', Object.keys(COILS)) : part.type === 'npn' ? pick('model', Object.keys(NPNS))
      : part.type === 'dip8' ? pick('model', [...new Set([d.def, ...Object.keys(ICS), part.props.model ?? d.def])]) : <input aria-label={t.ed_value} value={part.props[d.prop] ?? ''} onChange={set(d.prop)} />}</div>}
    {part.type === 'button' && <select aria-label="NO / NC" value={part.props.contact ?? 'NO'} onChange={set('contact')}><option>NO</option><option>NC</option></select>}
    {SENSORS[part.type] && <SensorFields part={part} patch={patch} />}
    {isSpdt(part) && <select aria-label="1 / 2" value={part.props.pos ?? '1'} onChange={() => patch(flip)}><option value="1">COM → 1</option><option value="2">COM → 2</option></select>}
  </>;
}

// Réglages d'un capteur : ce qu'il « voit ». Le programme lit ces valeurs en direct.
export function SensorFields({ part, patch }: { part: Part; patch: (f: (p: Part) => Part) => void }) {
  const lang = detectLang(), s = SENSORS[part.type]; if (!s) return null;
  const set = (k: string, v: string) => patch(p => ({ ...p, props: { ...p.props, [k]: v } }));
  return <div className="sensor"><p style={{ margin: '4px 0', fontWeight: 700 }}>{sensorName(part.type, lang)}</p>
    {s.inputs.map(i => { const v = reading(part.props, part.type, i.key), name = st(lang, i.key); return i.max === 1
      ? <label key={i.key} className="row"><input type="checkbox" style={{ width: 'auto' }} checked={!!v} onChange={e => set(i.key, e.target.checked ? '1' : '0')} /> {name}</label>
      : <label key={i.key} style={{ display: 'block' }}>{name} : <b>{v} {i.unit}</b><input type="range" style={{ width: '100%' }} min={i.min} max={i.max} step={i.step} value={v} aria-label={name} onChange={e => set(i.key, e.target.value)} /></label>; })}
  </div>;
}
// Bouton « brancher et programmer » d'un module.
export function Demo({ circuit, part, commit }: { circuit: Circuit; part: Part; commit: (c: Circuit) => void }) {
  if (!SENSORS[part.type]) return null;
  const lang = detectLang();
  return demoBoard(circuit) ? <button className="p" onClick={() => commit(connectDemo(circuit, part.id))}>{st(lang, 'demo')}</button> : <p className="hint">{st(lang, 'demoHint')}</p>;
}

export function NextStep({ t, circuit, view, run }: { t: Dict; circuit: Circuit; view: View; run: (a: Act) => void }) {
  const mission = useContext(MissionCtx);
  if (mission) return <MissionCard key={mission.id} t={t} circuit={circuit} view={view} state={mission} />;
  const s = nextStep(circuit, view);
  return <div className="card next"><h2>{t.step_title}</h2><p>{t[s.k]}{s.detail ? ` ${tr(s.detail)}` : ''}</p>{s.act && <button className="p" onClick={() => run(s.act!)}>{t[`do_${s.act}`]}</button>}</div>;
}

export function Project({ t, circuit, setCircuit }: { t: Dict; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  return <div className="card"><label htmlFor="ptitle">{t.project_title}</label><input id="ptitle" value={circuit.title} onChange={e => setCircuit({ ...circuit, title: e.target.value })} />
    <label htmlFor="pnotes">{t.notes}</label><textarea id="pnotes" rows={5} value={circuit.notes ?? ''} onChange={e => setCircuit({ ...circuit, notes: e.target.value })} /></div>;
}

// Zoom (boutons, molette, pincement) et déplacement en faisant glisser le fond, par-dessus le cadrage calculé par la vue.
export function useZoom(base: string, ref: RefObject<SVGSVGElement | null>, mounted: unknown = true) {
  const [z, setZ] = useState({ k: 1, x: 0, y: 0 }); const from = useRef<[number, number] | null>(null);
  const [bx, by, bw, bh] = base.split(' ').map(Number); const w = bw / z.k, h = bh / z.k;
  const zoom = (f: number) => setZ(s => ({ ...s, k: clampK(s.k * f) }));
  const size = useRef<[number, number]>([bw, bh]); size.current = [bw, bh];
  // Deux doigts : écoute en capture sur le dessin, pour que les pièces et les broches ne reçoivent pas le second doigt.
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fingers = new Map<number, [number, number]>(); let pinching = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      if (e.isPrimary) { fingers.clear(); pinching = false; }
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size > 1) { pinching = true; from.current = null; e.stopPropagation(); }
    };
    const move = (e: PointerEvent) => {
      if (!fingers.has(e.pointerId)) return;
      const two = () => [...fingers.values()].slice(0, 2) as [[number, number], [number, number]];
      const before = pinching && fingers.size > 1 ? two() : null;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (!pinching) return;
      e.stopPropagation(); // jusqu'à ce que tous les doigts soient levés : rien ne doit sauter
      if (before) { const after = two(), box = el.getBoundingClientRect(); setZ(s => pinch(s, size.current, box, before, after)); }
    };
    const up = (e: PointerEvent) => { fingers.delete(e.pointerId); };
    el.addEventListener('pointerdown', down, true); el.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down, true); el.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, [ref, mounted]);
  useEffect(() => { const el = ref.current; const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }; el?.addEventListener('wheel', wheel, { passive: false }); return () => el?.removeEventListener('wheel', wheel); }, [ref, mounted]);
  return {
    viewBox: `${bx + (bw - w) / 2 + z.x} ${by + (bh - h) / 2 + z.y} ${w} ${h}`,
    start: (e: React.PointerEvent) => { from.current = [e.clientX, e.clientY]; },
    pan: (e: React.PointerEvent) => { const p = from.current; if (!p) return; if (!e.buttons) { from.current = null; return; } const m = ref.current!.getScreenCTM()!; const dx = (e.clientX - p[0]) / m.a, dy = (e.clientY - p[1]) / m.d; from.current = [e.clientX, e.clientY]; setZ(s => ({ ...s, x: s.x - dx, y: s.y - dy })); },
    end: () => { from.current = null; },
    bar: (t: Dict) => <div className="zoom"><button aria-label={t.zoom_out} title={t.zoom_out} onClick={() => zoom(1 / 1.25)}>−</button><button title={t.zoom_fit} onClick={() => setZ({ k: 1, x: 0, y: 0 })}>{Math.round(z.k * 100)} %</button><button aria-label={t.zoom_in} title={t.zoom_in} onClick={() => zoom(1.25)}>+</button></div>,
  };
}

// Suppr : supprimer ; Ctrl+Z : annuler ; Ctrl+Y ou Ctrl+Maj+Z : rétablir ; R : pivoter. Sans effet pendant la saisie dans un champ.
export function useKeys(keys: { del: () => void; undo: () => void; redo: () => void; rotate?: () => void }) {
  const k = useRef(keys); k.current = keys;
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.('input,textarea,select')) return;
      const mod = e.ctrlKey || e.metaKey; const key = e.key.toLowerCase();
      const f = key === 'delete' || key === 'backspace' ? k.current.del : mod && key === 'z' ? (e.shiftKey ? k.current.redo : k.current.undo) : mod && key === 'y' ? k.current.redo : !mod && key === 'r' ? k.current.rotate : undefined;
      if (f) { e.preventDefault(); f(); }
    };
    window.addEventListener('keydown', down); return () => window.removeEventListener('keydown', down);
  }, []);
}

// Historique du montage : les flèches reculent et avancent (50 pas). Une nouvelle modification efface ce qui pouvait être rétabli.
export function useHistory(circuit: Circuit, restore: (c: Circuit) => void) {
  const h = useRef<{ past: Circuit[]; next: Circuit[] }>({ past: [], next: [] });
  const push = () => { h.current = { past: [...h.current.past.slice(-49), circuit], next: [] }; };
  const step = (from: Circuit[], to: Circuit[]) => { const c = from.pop(); if (c) { to.push(circuit); restore(c); } };
  return { push, back: () => step(h.current.past, h.current.next), forward: () => step(h.current.next, h.current.past), canBack: h.current.past.length > 0, canForward: h.current.next.length > 0 };
}
export function HistoryButtons({ t, h }: { t: Dict; h: ReturnType<typeof useHistory> & { back: () => void; forward: () => void } }) {
  return <div className="seg hist" role="group" aria-label={`${t.ed_undo} / ${t.ed_redo}`}>
    <button title={`${t.ed_undo} (Ctrl+Z)`} aria-label={t.ed_undo} disabled={!h.canBack} onClick={h.back}>↶</button>
    <button title={`${t.ed_redo} (Ctrl+Y)`} aria-label={t.ed_redo} disabled={!h.canForward} onClick={h.forward}>↷</button>
  </div>;
}

// Affichage de l'atelier : menus du haut et panneaux latéraux masquables (jusqu'au presque plein écran). Gardé pour la session.
const LAYOUT: Record<string, [group: string, big: string, small: string, menus: string, parts: string, info: string, help: string]> = {
  fr: ['Affichage', 'Grand écran', 'Réduire', 'Menus', 'Pièces', 'Infos', 'Aide'],
  en: ['Layout', 'Big screen', 'Exit big screen', 'Menus', 'Parts', 'Info', 'Help'],
  de: ['Ansicht', 'Großansicht', 'Verkleinern', 'Menüs', 'Bauteile', 'Infos', 'Hilfe'],
  es: ['Vista', 'Pantalla amplia', 'Reducir', 'Menús', 'Piezas', 'Datos', 'Ayuda'],
  pt: ['Vista', 'Ecrã amplo', 'Reduzir', 'Menus', 'Peças', 'Informações', 'Ajuda'],
  sw: ['Mwonekano', 'Skrini kubwa', 'Punguza', 'Menyu', 'Vipuri', 'Maelezo', 'Msaada'],
  ar: ['العرض', 'شاشة واسعة', 'تصغير', 'القوائم', 'القطع', 'معلومات', 'مساعدة'],
};
const PANES = ['top', 'left', 'right'] as const;
export function LayoutButtons() {
  const [hidden, setHidden] = useState<string[]>(() => (sessionStorage.getItem('electronmouvement.layout') ?? '').split(' ').filter(Boolean));
  useEffect(() => { for (const k of PANES) document.body.classList.toggle('no-' + k, hidden.includes(k)); sessionStorage.setItem('electronmouvement.layout', hidden.join(' ')); }, [hidden]);
  const [group, big, small, menus, parts, info, help] = LAYOUT[document.documentElement.lang] ?? LAYOUT.en;
  const pop = popParam(), full = hidden.length === PANES.length;
  const toggle = (k: string) => setHidden(h => h.includes(k) ? h.filter(x => x !== k) : [...h, k]);
  // l'aide est dans les menus du haut : on les rouvre, puis on déplie la fiche
  const showHelp = () => { setHidden(h => h.filter(x => x !== 'top')); setTimeout(() => { const b = document.querySelector<HTMLButtonElement>('.salon [aria-expanded]'); if (b?.getAttribute('aria-expanded') === 'false') b.click(); b?.scrollIntoView({ block: 'nearest' }); }, 50); };
  return <div className="seg layout" role="group" aria-label={group}>
    <button className="big" aria-pressed={full} onClick={() => setHidden(full ? [] : [...PANES])}>⤢ {full ? small : big}</button>
    {([['top', '▤', menus], ['left', '◧', parts], ['right', '◨', info]] as const).map(([k, icon, name]) => (pop && k === 'top') ? null : <button key={k} className="pane" aria-pressed={!hidden.includes(k)} title={name} onClick={() => toggle(k)}>{icon} {name}</button>)}
    {!pop && hidden.includes('top') && <button onClick={showHelp}>❓ {help}</button>}
  </div>;
}
