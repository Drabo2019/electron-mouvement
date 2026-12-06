// Accueil 3D en CSS pur (aucune bibliothèque) : carte électronique orbitable, composants flottants, courant animé.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Dict } from '../i18n';

const VIEWS = { v34: [58, -32], top: [88, 0], front: [14, -8] } as const;
type Face = { cls: string; w: number; h: number; tr: string };
function Box({ w, h, d, c, x, y, z = 0, children, anim, label }: { w: number; h: number; d: number; c: string; x: number; y: number; z?: number; children?: ReactNode; anim?: string; label?: string }) {
  const F = (cls: string, fw: number, fh: number, tr: string): Face => ({ cls, w: fw, h: fh, tr });
  const faces = [F('t', w, h, `translateZ(${d / 2}px)`), F('s', d, h, `rotateY(90deg) translateZ(${w / 2}px)`), F('s', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`), F('s2', w, d, `rotateX(-90deg) translateZ(${h / 2}px)`), F('s2', w, d, `rotateX(90deg) translateZ(${h / 2}px)`)];
  return <div className={'b3 ' + (anim ?? '')} style={{ transform: `translate3d(${x}px,${y}px,${z + d / 2}px)`, '--c': c } as CSSProperties}>
    {faces.map((f, i) => <i key={i} className={f.cls} style={{ width: f.w, height: f.h, marginLeft: -f.w / 2, marginTop: -f.h / 2, transform: f.tr }}>{i === 0 && children}</i>)}
    {label && <span className="lbl">{label}</span>}
  </div>;
}

export default function Home({ t, lite, go }: { t: Dict; lite: boolean; go: (tab: string, view?: string) => void }) {
  const st = useRef<HTMLDivElement>(null); const a = useRef({ rx: 58, ry: -32, vx: 0, vy: 0, drag: false, auto: true, tx: 58, ty: -32 });
  const [auto, setAuto] = useState(!lite); const [labels, setLabels] = useState(true); const [view, setView] = useState<keyof typeof VIEWS>('v34');
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { a.current.auto = auto && !reduced && !lite; }, [auto, reduced, lite]);
  useEffect(() => {
    let raf = 0; const s = a.current;
    const tick = () => {
      if (!s.drag) { s.vx *= 0.94; s.vy *= 0.94; s.ry += s.vy; s.rx += s.vx; if (s.auto && Math.abs(s.vy) < 0.05) s.ry += 0.12;
        s.rx += (s.tx - s.rx) * 0.0; }
      s.rx = Math.max(5, Math.min(90, s.rx));
      if (st.current) { st.current.style.setProperty('--rx', s.rx.toFixed(2)); st.current.style.setProperty('--ry', s.ry.toFixed(2)); }
      raf = requestAnimationFrame(tick);
    };
    if (reduced || lite) { if (st.current) { st.current.style.setProperty('--rx', String(s.rx)); st.current.style.setProperty('--ry', String(s.ry)); } return; }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [reduced, lite]);
  const setV = (v: keyof typeof VIEWS) => { setView(v); const s = a.current; [s.rx, s.ry] = VIEWS[v]; s.vx = s.vy = 0; s.auto = false; setAuto(false); if (st.current) { st.current.style.setProperty('--rx', String(s.rx)); st.current.style.setProperty('--ry', String(s.ry)); } };
  const last = useRef<[number, number]>([0, 0]);
  const pd = (e: React.PointerEvent) => { a.current.drag = true; last.current = [e.clientX, e.clientY]; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const pm = (e: React.PointerEvent) => { const s = a.current; if (!s.drag) return; const dx = e.clientX - last.current[0], dy = e.clientY - last.current[1]; last.current = [e.clientX, e.clientY]; s.vy = dx * 0.35; s.vx = -dy * 0.35; s.ry += s.vy; s.rx += s.vx; if (reduced || lite) { st.current?.style.setProperty('--rx', String(Math.max(5, Math.min(90, s.rx)))); st.current?.style.setProperty('--ry', String(s.ry)); } };
  const pu = () => { a.current.drag = false; };
  const L = (n: string) => labels ? n : undefined;
  const chips: [string, string, string][] = [['view', t.tab_view, '⎍'], ['bb', t.view_breadboard, '▦'], ['hw', t.tab_hw, '⌁'], ['ai', t.tab_ai, '✦'], ['community', t.tab_community, '☺'], ['modules', t.tab_modules, '⬡']];

  return <section className={'home' + (lite ? ' still' : '')} aria-label={t.app}>
    <div className="hscene" onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu} role="img" aria-label={t.home_alt}>
      <div className="persp"><div className="stage" ref={st}>
        <div className="board">
          <svg viewBox="0 0 400 260" className="traces" aria-hidden="true">
            <defs><linearGradient id="cu" x1="0" x2="1"><stop offset="0" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--spark)" /></linearGradient></defs>
            <g fill="none" stroke="url(#cu)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <path id="p1" d="M60 60H150M210 60H290V150" /><path id="p2" d="M290 150V210H60V120" /><path d="M60 120V60" /><path d="M120 200V150H190" /><path d="M330 60V200" opacity=".5" />
            </g>
            {!lite && !reduced && [0, 1].map(i => <circle key={i} r="4.5" fill="var(--accent)"><animateMotion dur={`${5 + i * 2}s`} repeatCount="indefinite" begin={`-${i * 2.5}s`} path={i ? 'M60 120V60H150M210 60H290V150V210H60V120' : 'M60 60H150M210 60H290V150V210H60V120V60'} /></circle>)}
            {[[60, 60], [150, 60], [210, 60], [290, 150], [60, 210], [190, 150], [330, 60], [330, 200]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="var(--bg)" stroke="var(--spark)" strokeWidth="3" />)}
          </svg>
          <span className="silk" style={{ left: 18, bottom: 12 }}>ÉM · v0.1</span>
        </div>
        <Box w={92} h={64} d={16} c="#1d2438" x={190} y={150} label={L('µC')} anim="bob b1"><span className="chip">ATmega<br />328P</span></Box>
        <Box w={64} h={18} d={18} c="#d9b77e" x={180} y={60} anim="bob b2" label={L('R · 470 Ω')}><span className="bands" /></Box>
        <Box w={30} h={30} d={34} c="#ff4d5e" x={290} y={150} anim="bob b3 led" label={L('LED')} />
        <Box w={78} h={40} d={26} c="#2b3350" x={60} y={150} anim="bob b4" label={L('9 V')}><span className="chip" style={{ color: 'var(--spark)' }}>9V</span></Box>
        <Box w={26} h={46} d={22} c="#3b82f6" x={330} y={130} anim="bob b5" label={L('C')} />
      </div></div>
    </div>
    <div className="hcard glass">
      <p className="eyebrow">{t.home_eyebrow}</p>
      <h2>{t.app}</h2>
      <p className="lead">{t.tagline}</p>
      <div className="row" style={{ marginBottom: 6 }}>
        <button className="p" onClick={() => go('view')}>{t.home_open}</button>
        <button onClick={() => go('view', 'breadboard')}>{t.view_breadboard}</button>
      </div>
      <p className="mini">{t.home_sub}</p>
    </div>
    <div className="hbar glass" role="toolbar" aria-label={t.view}>
      {([['v34', '3/4'], ['top', t.home_top], ['front', t.home_front]] as const).map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setV(k)}>{l}</button>)}
      <button aria-pressed={auto} disabled={lite || reduced} onClick={() => setAuto(!auto)}>⟳ {t.home_rotate}</button>
      <button aria-pressed={labels} onClick={() => setLabels(!labels)}>{t.home_labels}</button>
    </div>
    <div className="hchips glass">{chips.map(([k, l, i]) => <button key={k} onClick={() => k === 'bb' ? go('view', 'breadboard') : go(k)}><b>{i}</b><span>{l}</span></button>)}</div>
  </section>;
}
