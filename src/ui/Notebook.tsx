// Cahier de brouillon du projet : stylet (avec pression), doigt ou souris. Deux doigts : déplacer et zoomer.
// Après un premier contact du stylet, le doigt ne dessine plus (paume posée sur l'écran) : il déplace la feuille.
import { memo, useEffect, useRef, useState } from 'react';
import { box, COLORS, EMPTY, fontSize, hit, penPath, shapePath, solve, type Item, type Notebook as Book, type Paper, type Tool } from '../core/notebook';
import { pinch } from '../core/zoom';
import type { Lang } from '../i18n';
import { nbText } from './notebookText';

type Mode = Tool | 'eraser' | 'hand';
const ICON: Record<Mode, string> = { pen: '✏️', hl: '🖍', eraser: '🧽', line: '╱', rect: '▭', oval: '◯', text: 'T', hand: '✋' };
const WIDTHS = [2, 4, 8];
const ink = (c: string) => c === 'ink' ? 'var(--text)' : c;

const Draw = memo(({ i }: { i: Item }) => i.k === 'text'
  ? <text x={i.p[0]} y={i.p[1]} fontSize={fontSize(i.w)} style={{ fill: ink(i.c), whiteSpace: 'pre' }} direction="ltr">{i.t!.split('\n').map((l, j) => <tspan key={j} x={i.p[0]} dy={j ? '1.3em' : '1em'}>{l || ' '}</tspan>)}</text>
  : i.k === 'pen' ? <path d={penPath(i.p, i.w)} style={{ fill: ink(i.c) }} />
    : i.k === 'hl' ? <path d={penPath(i.p, i.w * 5, true)} style={{ fill: ink(i.c) }} opacity=".35" />
      : <path d={shapePath(i.k, i.p)} fill="none" strokeWidth={i.w} strokeLinecap="round" strokeLinejoin="round" style={{ stroke: ink(i.c) }} />);

function download(items: Item[], name: string) {
  if (!items.length) return;
  const b = items.map(box), pad = 40;
  const x = Math.min(...b.map(v => v[0])) - pad, y = Math.min(...b.map(v => v[1])) - pad;
  const w = Math.max(...b.map(v => v[2])) + pad - x, h = Math.max(...b.map(v => v[3])) + pad - y, k = Math.min(2, 4000 / Math.max(w, h));
  const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
  const g = cv.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.scale(k, k); g.translate(-x, -y);
  for (const i of items) {
    g.fillStyle = g.strokeStyle = i.c === 'ink' ? '#1B1B2F' : i.c; g.globalAlpha = i.k === 'hl' ? 0.35 : 1;
    if (i.k === 'pen' || i.k === 'hl') g.fill(new Path2D(penPath(i.p, i.k === 'hl' ? i.w * 5 : i.w, i.k === 'hl')));
    else if (i.k === 'text') { g.font = `${fontSize(i.w)}px system-ui,sans-serif`; g.textBaseline = 'alphabetic'; i.t!.split('\n').forEach((l, j) => g.fillText(l, i.p[0], i.p[1] + fontSize(i.w) * (1 + 1.3 * j))); }
    else { g.lineWidth = i.w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(shapePath(i.k, i.p))); }
  }
  cv.toBlob(blob => { if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); });
}

export default function Notebook({ lang, title, book = EMPTY, onChange, onClose }: { lang: Lang; title: string; book?: Book; onChange: (b: Book) => void; onClose: () => void }) {
  const s = nbText(lang);
  const [mode, setMode] = useState<Mode>('pen'), [color, setColor] = useState('ink'), [width, setWidth] = useState(WIDTHS[0]);
  const [page, setPage] = useState(0), [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [full, setFull] = useState(() => localStorage.getItem('nb-full') === '1'), [finger, setFinger] = useState(true);
  const [draft, setDraft] = useState<Item | null>(null);
  const [edit, setEdit] = useState<{ at: number; item: Item } | null>(null);
  const [hist, setHist] = useState<{ past: Item[][]; next: Item[][] }>({ past: [], next: [] });
  const svg = useRef<SVGSVGElement>(null);
  const pg = Math.min(page, book.pages.length - 1), items = book.pages[pg];
  const live = useRef(items); live.current = items; // la gomme efface plusieurs fois avant le rendu suivant
  const fingers = useRef(new Map<number, [number, number]>()), stroke = useRef<Item | null>(null);
  const drag = useRef<{ id: number; kind: 'draw' | 'erase' | 'pan'; last: [number, number]; before?: Item[]; pen?: boolean } | null>(null);

  const write = (next: Item[]) => { live.current = next; onChange({ ...book, pages: book.pages.map((p, j) => j === pg ? next : p) }); };
  const commit = (next: Item[], before = items) => { setHist(h => ({ past: [...h.past.slice(-49), before], next: [] })); write(next); };
  const undo = () => { const b = hist.past.at(-1); if (!b) return; setHist({ past: hist.past.slice(0, -1), next: [items, ...hist.next] }); write(b); };
  const redo = () => { const [f, ...rest] = hist.next; if (!f) return; setHist({ past: [...hist.past, items], next: rest }); write(f); };
  const goto = (j: number) => { setPage(j); setHist({ past: [], next: [] }); setView({ x: 0, y: 0, k: 1 }); setEdit(null); };

  const at = (e: { clientX: number; clientY: number }): [number, number] => { const r = svg.current!.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / view.k + view.x), Math.round((e.clientY - r.top) / view.k + view.y)]; };
  const zoom = (f: number, cx: number, cy: number) => setView(v => { const k = Math.max(0.25, Math.min(5, v.k * f)); return { k, x: v.x + cx / v.k - cx / k, y: v.y + cy / v.k - cy / k }; });

  // molette : faire défiler la feuille ; avec Ctrl (ou pincement du pavé tactile) : zoomer
  useEffect(() => {
    const el = svg.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault(); const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY / 200), e.clientX - r.left, e.clientY - r.top);
      else setView(v => ({ ...v, x: v.x + (e.shiftKey ? e.deltaY : e.deltaX) / v.k, y: v.y + (e.shiftKey ? 0 : e.deltaY) / v.k }));
    };
    el.addEventListener('wheel', wheel, { passive: false }); return () => el.removeEventListener('wheel', wheel);
  }, []);

  const finishText = () => {
    if (!edit) return; setEdit(null);
    const t = solve(edit.item.t!.replace(/\s+$/, ''), lang !== 'en' && lang !== 'sw'), old = items[edit.at];
    if (!t) { if (old) commit(items.filter((_, j) => j !== edit.at)); return; }
    if (old?.t === t) return;
    const item = { ...edit.item, t }; commit(old ? items.map((x, j) => j === edit.at ? item : x) : [...items, item]);
  };

  const erase = ([x, y]: [number, number]) => { const next = live.current.filter(i => !hit(i, x, y, 10 / view.k)); if (next.length !== live.current.length) write(next); };

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button > 1) return;
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    (e.currentTarget.closest('.nb') as HTMLElement).focus({ preventScroll: true });
    if (e.pointerType === 'pen' && finger) { setFinger(false); fingers.current.clear(); }
    if (e.pointerType === 'touch') {
      if (drag.current?.pen) return; // paume posée pendant que le stylet écrit
      fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.current.size > 1) { // deuxième doigt : le trait commencé est abandonné, on déplace la feuille
        if (drag.current?.kind !== 'pan') { stroke.current = null; setDraft(null); if (drag.current?.kind === 'erase') write(drag.current.before!); drag.current = null; }
        return;
      }
    }
    if (drag.current && e.pointerType !== 'pen') return; // le stylet reprend la main sur la paume
    const p = at(e);
    if (edit) { finishText(); return; }
    if (mode === 'hand' || e.button === 1 || (e.pointerType === 'touch' && !finger)) drag.current = { id: e.pointerId, kind: 'pan', last: [e.clientX, e.clientY] };
    else if (mode === 'eraser' || (e.pointerType === 'pen' && e.buttons & 32)) { drag.current = { id: e.pointerId, kind: 'erase', last: p, before: items, pen: e.pointerType === 'pen' }; erase(p); }
    else {
      const pressure = e.pointerType === 'pen' ? Math.round(e.pressure * 100) : 50;
      stroke.current = { k: mode, c: color, w: width, p: mode === 'pen' || mode === 'hl' ? [...p, pressure] : mode === 'text' ? p : [...p, ...p] };
      drag.current = { id: e.pointerId, kind: 'draw', last: p, pen: e.pointerType === 'pen' };
      if (mode !== 'text') setDraft(stroke.current);
    }
  };
  const move = (e: React.PointerEvent) => {
    const f = fingers.current;
    if (f.has(e.pointerId) && f.size > 1 && drag.current?.kind !== 'draw') {
      const two = () => [...f.values()].slice(0, 2) as [[number, number], [number, number]];
      const before = two(); f.set(e.pointerId, [e.clientX, e.clientY]); const after = two(), r = svg.current!.getBoundingClientRect();
      setView(v => { // même calcul que les vues du circuit : le point entre les doigts les suit
        const size: [number, number] = [r.width, r.height], z = pinch({ k: v.k, x: v.x + r.width / 2 / v.k - r.width / 2, y: v.y + r.height / 2 / v.k - r.height / 2 }, size, r, before, after);
        return { k: z.k, x: z.x + r.width / 2 - r.width / 2 / z.k, y: z.y + r.height / 2 - r.height / 2 / z.k };
      });
      return;
    }
    if (f.has(e.pointerId)) f.set(e.pointerId, [e.clientX, e.clientY]);
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    if (d.kind === 'pan') { const dx = e.clientX - d.last[0], dy = e.clientY - d.last[1]; d.last = [e.clientX, e.clientY]; setView(v => ({ ...v, x: v.x - dx / v.k, y: v.y - dy / v.k })); return; }
    if (d.kind === 'erase') { erase(at(e)); return; }
    const c = stroke.current; if (!c || c.k === 'text') return;
    if (c.k === 'pen' || c.k === 'hl') {
      const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
      for (const ev of all.length ? all : [e.nativeEvent]) {
        const [x, y] = at(ev), lx = c.p.at(-3)!, ly = c.p.at(-2)!;
        if (Math.hypot(x - lx, y - ly) * view.k >= 2) c.p.push(x, y, ev.pointerType === 'pen' ? Math.round(ev.pressure * 100) : 50);
      }
    } else { const [x, y] = at(e); c.p = [c.p[0], c.p[1], x, y]; }
    setDraft({ ...c, p: [...c.p] });
  };
  const up = (e: React.PointerEvent) => {
    fingers.current.delete(e.pointerId);
    const d = drag.current; if (!d || d.id !== e.pointerId) return; drag.current = null;
    const c = stroke.current; stroke.current = null; setDraft(null);
    if (d.kind === 'erase') { if (live.current !== d.before) setHist(h => ({ past: [...h.past.slice(-49), d.before!], next: [] })); return; }
    if (d.kind !== 'draw' || !c || e.type === 'pointercancel') return;
    if (c.k === 'text') {
      let i = items.length - 1; while (i >= 0 && !(items[i].k === 'text' && hit(items[i], c.p[0], c.p[1], 4))) i--;
      setEdit(i >= 0 ? { at: i, item: items[i] } : { at: items.length, item: { ...c, t: '' } });
    } else if (c.k === 'pen' || c.k === 'hl' || Math.hypot(c.p[2] - c.p[0], c.p[3] - c.p[1]) > 3) commit([...items, c]);
  };

  const keys = (e: React.KeyboardEvent) => {
    e.stopPropagation(); // Suppr et Ctrl+Z ne doivent pas toucher au circuit pendant qu'on est dans le cahier
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if ((e.target as Element).closest('textarea,select')) return;
    if (mod && (k === 'z' || k === 'y')) { e.preventDefault(); if (k === 'y' || e.shiftKey) redo(); else undo(); }
    if (k === 'escape') onClose();
  };

  const tool = (m: Mode) => <button key={m} title={s[m]} aria-label={s[m]} aria-pressed={mode === m} onClick={() => { finishText(); setMode(m); if (m === 'hl' && color === 'ink') setColor('#ffd54a'); if (m !== 'hl' && color === '#ffd54a') setColor('ink'); }}>{ICON[m]}</button>;
  const cell = 24 * view.k, paper = book.paper;

  return <div className={'nb' + (full ? ' full' : '')} role="dialog" aria-label={s.title} tabIndex={-1} onKeyDown={keys}>
    <div className="nb-bar">
      <strong>📓 {s.title}</strong><span className="meta">{title}</span><span className="gap" />
      <button title={full ? s.side : s.full} aria-label={full ? s.side : s.full} onClick={() => { localStorage.setItem('nb-full', full ? '0' : '1'); setFull(!full); }}>{full ? '◨' : '⛶'}</button>
      <button title={s.close} aria-label={s.close} onClick={() => { finishText(); onClose(); }}>✕</button>
    </div>
    <div className="nb-bar" role="toolbar">
      {(Object.keys(ICON) as Mode[]).map(tool)}
      <span className="nb-sep" />
      {COLORS.map(c => <button key={c} className="nb-color" title={s.color} aria-label={`${s.color} ${COLORS.indexOf(c) + 1}`} aria-pressed={color === c} onClick={() => setColor(c)}><i style={{ background: ink(c) }} /></button>)}
      {WIDTHS.map(w => <button key={w} title={s.width} aria-label={`${s.width} ${w}`} aria-pressed={width === w} onClick={() => setWidth(w)}><i className="nb-dot" style={{ width: w + 3, height: w + 3 }} /></button>)}
      <span className="nb-sep" />
      <button title={s.undo} aria-label={s.undo} disabled={!hist.past.length} onClick={undo}>↶</button>
      <button title={s.redo} aria-label={s.redo} disabled={!hist.next.length} onClick={redo}>↷</button>
      <button title={s.clear} aria-label={s.clear} disabled={!items.length} onClick={() => confirm(s.clear_confirm) && commit([])}>🗑</button>
    </div>
    <div className="nb-sheet">
      <svg ref={svg} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()} style={{ cursor: mode === 'hand' ? 'grab' : mode === 'text' ? 'text' : 'crosshair' }}>
        <defs><pattern id="nb-paper" width={cell} height={cell} patternUnits="userSpaceOnUse" x={-view.x * view.k} y={-view.y * view.k}>
          {paper === 'grid' ? <path d={`M${cell} 0H0V${cell}`} fill="none" stroke="var(--line)" /> : paper === 'lines' ? <path d={`M0 0H${cell}`} stroke="var(--line)" /> : paper === 'dots' ? <circle cx="1.5" cy="1.5" r="1.5" fill="var(--muted)" opacity=".5" /> : null}
        </pattern></defs>
        <rect width="100%" height="100%" fill="url(#nb-paper)" />
        <g transform={`scale(${view.k}) translate(${-view.x} ${-view.y})`}>
          {items.map((i, j) => edit?.at === j ? null : <Draw key={j} i={i} />)}
          {draft && <Draw i={draft} />}
        </g>
      </svg>
      {edit && <textarea autoFocus dir="ltr" aria-label={s.text} placeholder={s.write} value={edit.item.t} spellCheck={false}
        onChange={e => setEdit({ ...edit, item: { ...edit.item, t: e.target.value } })} onBlur={finishText}
        onKeyDown={e => {
          if (e.key === 'Escape') finishText();
          // Entrée après « = » : la réponse s'affiche tout de suite
          if (e.key === 'Enter') { const t = e.currentTarget.value, c = e.currentTarget.selectionStart; if (c === t.length && /=\s*$/.test(t)) { e.preventDefault(); setEdit({ ...edit, item: { ...edit.item, t: solve(t, lang !== 'en' && lang !== 'sw') + '\n' } }); } }
        }}
        style={{ left: (edit.item.p[0] - view.x) * view.k, top: (edit.item.p[1] - view.y) * view.k, fontSize: fontSize(edit.item.w) * view.k, color: ink(edit.item.c) }}
        rows={edit.item.t!.split('\n').length + 1} cols={Math.max(18, ...edit.item.t!.split('\n').map(l => l.length + 2))} />}
    </div>
    <div className="nb-bar">
      <button aria-label={`${s.page} −`} disabled={!pg} onClick={() => goto(pg - 1)}>‹</button>
      <span>{s.page} {pg + 1}/{book.pages.length}</span>
      <button aria-label={`${s.page} +`} disabled={pg >= book.pages.length - 1} onClick={() => goto(pg + 1)}>›</button>
      <button title={s.add_page} aria-label={s.add_page} onClick={() => { onChange({ ...book, pages: [...book.pages, []] }); goto(book.pages.length); }}>＋</button>
      <select aria-label={s.paper} value={paper} onChange={e => onChange({ ...book, paper: e.target.value as Paper })}>{(['grid', 'dots', 'lines', 'blank'] as const).map(p => <option key={p} value={p}>{s[p]}</option>)}</select>
      <button aria-pressed={finger} onClick={() => setFinger(!finger)}>☝ {s.finger}</button>
      <button title={s.fit} aria-label={s.fit} onClick={() => { const b = items.map(box); setView({ k: 1, x: b.length ? Math.min(...b.map(v => v[0])) - 24 : 0, y: b.length ? Math.min(...b.map(v => v[1])) - 24 : 0 }); }}>⌖ {Math.round(view.k * 100)} %</button>
      <button disabled={!items.length} onClick={() => download(items, `${title || 'notebook'}-${pg + 1}.png`)}>⬇ {s.export}</button>
      <small className="meta">{s.hint}</small>
    </div>
  </div>;
}
