// Accueil 3D en CSS pur (aucune bibliothèque) : carte électronique orbitable, composants flottants, courant animé.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Dict, Lang } from '../i18n';
import { LANGS } from '../i18n';
import { PROJECTS } from '../learn/projects';
import { LINKS } from '../learn/resources';
import HomeSections from './HomeSections';
import './home.css';

// [inclinaison, rotation] : 0° = carte vue de dessus, 72° = vue presque de face.
const VIEWS = { v34: [54, -30], top: [0, 0], front: [72, 0] } as const;
const tilt = (v: number) => Math.max(0, Math.min(75, v));
type Face = { cls: string; w: number; h: number; tr: string };
function Box({ w, h, d, c, x, y, z = 0, children, anim, label }: { w: number; h: number; d: number; c: string; x: number; y: number; z?: number; children?: ReactNode; anim?: string; label?: string }) {
  const F = (cls: string, fw: number, fh: number, tr: string): Face => ({ cls, w: fw, h: fh, tr });
  const faces = [F('t', w, h, `translateZ(${d / 2}px)`), F('s', d, h, `rotateY(90deg) translateZ(${w / 2}px)`), F('s', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`), F('s2', w, d, `rotateX(-90deg) translateZ(${h / 2}px)`), F('s2', w, d, `rotateX(90deg) translateZ(${h / 2}px)`)];
  return <div className={'b3 ' + (anim ?? '')} style={{ transform: `translate3d(${x}px,${y}px,${z + d / 2}px)`, '--c': c } as CSSProperties}>
    {faces.map((f, i) => <i key={i} className={f.cls} style={{ width: f.w, height: f.h, marginLeft: -f.w / 2, marginTop: -f.h / 2, transform: f.tr }}>{i === 0 && children}</i>)}
    {label && <span className="lbl">{label}</span>}
  </div>;
}

// Version plate (appareil léger) : ESP32 DevKit vue de dessus, un seul SVG, sans animation.
const PINS = Array.from({ length: 15 }, (_, i) => 40 + i * 7.4);
function Esp32Flat({ label }: { label: string }) {
  return <svg viewBox="-12 -4 114 182" role="img" aria-label={label}>
    <rect width="90" height="165" rx="4" fill="#1b1f2a" stroke="#19e3d1" strokeOpacity=".55" strokeWidth="1.5" />
    <path d="M14 28V10H24V24H34V10H44V24H54V10H64V24H74V10" fill="none" stroke="#d9b77e" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="12" y="34" width="66" height="62" rx="2" fill="#b9c2c9" /><rect x="22" y="52" width="46" height="22" rx="1" fill="#8e99a3" />
    <text x="45" y="66" textAnchor="middle" fontSize="9" fill="#1b1f2a" fontFamily="ui-monospace,monospace">ESP32</text>
    <g fill="#d9b77e">{PINS.flatMap(y => [<circle key={'l' + y} cx="5" cy={y} r="2" />, <circle key={'r' + y} cx="85" cy={y} r="2" />])}</g>
    <rect x="34" y="112" width="22" height="20" rx="1" fill="#0b0c10" />
    <circle cx="24" cy="106" r="2.6" fill="#ff4d5e" /><circle cx="66" cy="106" r="2.6" fill="#3b82f6" />
    <rect x="14" y="146" width="12" height="10" rx="1.5" fill="#8e99a3" /><rect x="64" y="146" width="12" height="10" rx="1.5" fill="#8e99a3" />
    <rect x="29" y="157" width="32" height="12" rx="1.5" fill="#c7ced4" />
    <g fontSize="7" fill="#cfe" fontFamily="system-ui" textAnchor="middle"><text x="20" y="143">EN</text><text x="70" y="143">BOOT</text></g>
  </svg>;
}

export default function Home({ t, lang, lite, go, openProject }: { t: Dict; lang: Lang; lite: boolean; go: (tab: string, view?: string) => void; openProject: (id: string) => void }) {
  const st = useRef<HTMLDivElement>(null); const sc = useRef<HTMLDivElement>(null); const a = useRef<{ rx: number; ry: number; vx: number; vy: number; drag: boolean; auto: boolean; goal: readonly [number, number] | null }>({ rx: 54, ry: -30, vx: 0, vy: 0, drag: false, auto: true, goal: null });
  const [auto, setAuto] = useState(!lite); const [labels, setLabels] = useState(true); const [view, setView] = useState<keyof typeof VIEWS>('v34');
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduced || lite;
  // Angles + échelle : la carte (diagonale ≈ 480 px) tient toujours entière dans la scène, quels que soient l'écran et l'inclinaison.
  const apply = () => { const el = st.current, box = sc.current; if (!el || !box) return; const s = a.current; const k = Math.min(box.clientWidth / 560, box.clientHeight / (460 * Math.cos(s.rx * Math.PI / 180) + 150), 1.5);
    el.style.setProperty('--rx', s.rx.toFixed(2)); el.style.setProperty('--ry', s.ry.toFixed(2)); box.style.setProperty('--k', k.toFixed(3)); };
  useEffect(() => { a.current.auto = auto && !still; }, [auto, still]);
  useEffect(() => { if (!sc.current) return; const o = new ResizeObserver(apply); o.observe(sc.current); return () => o.disconnect(); }, [lite]);
  // La scène 3D (rendu coûteux sur petit appareil) n'est montée qu'une fois le texte affiché et le navigateur au repos.
  const [ready, setReady] = useState(false);
  useEffect(() => { if (lite) return; const go = () => setReady(true);
    if ('requestIdleCallback' in window) { const id = window.requestIdleCallback(go, { timeout: 1500 }); return () => window.cancelIdleCallback(id); }
    const id = setTimeout(go, 300); return () => clearTimeout(id); }, [lite]);
  useEffect(() => {
    apply(); if (still) return; let raf = 0; const s = a.current;
    const tick = () => {
      if (s.goal) { s.rx += (s.goal[0] - s.rx) * 0.14; s.ry += (s.goal[1] - s.ry) * 0.14; if (Math.abs(s.goal[0] - s.rx) + Math.abs(s.goal[1] - s.ry) < 0.1) { [s.rx, s.ry] = s.goal; s.goal = null; } }
      else if (!s.drag) { s.vx *= 0.94; s.vy *= 0.94; s.ry += s.vy; s.rx = tilt(s.rx + s.vx); if (s.auto && Math.abs(s.vy) < 0.05) s.ry += 0.12; }
      apply(); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [still]);
  const setV = (v: keyof typeof VIEWS) => { setView(v); setAuto(false); const s = a.current; s.vx = s.vy = 0; s.auto = false;
    const [x, y] = VIEWS[v]; const ry = y + 360 * Math.round((s.ry - y) / 360); // chemin le plus court
    if (still) { s.rx = x; s.ry = ry; apply(); } else s.goal = [x, ry]; };
  const last = useRef<[number, number]>([0, 0]);
  const pd = (e: React.PointerEvent) => { a.current.drag = true; a.current.goal = null; last.current = [e.clientX, e.clientY]; (e.currentTarget as Element).setPointerCapture(e.pointerId); };
  const pm = (e: React.PointerEvent) => { const s = a.current; if (!s.drag) return; const dx = e.clientX - last.current[0], dy = e.clientY - last.current[1]; last.current = [e.clientX, e.clientY]; s.vy = dx * 0.35; s.vx = -dy * 0.35; s.ry += s.vy; s.rx = tilt(s.rx + s.vx); if (still) apply(); };
  const pu = () => { a.current.drag = false; };
  const L = (n: string) => labels ? n : undefined;

  // Apparition au défilement, halo qui suit le pointeur, barre de progression : tout est coupé en mode léger ou si l'utilisateur réduit les animations.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current; if (!el) return; const items = el.querySelectorAll<HTMLElement>('.rv');
    if (still || !('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(i => o.observe(i)); return () => o.disconnect();
  }, [still]);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return; let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const d = document.documentElement; bar.current?.style.setProperty('--sp', String(d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight))); }); };
    on(); addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [still]);
  const spot = (e: React.PointerEvent) => { if (still || e.pointerType !== 'mouse') return; const el = (e.target as Element).closest<HTMLElement>('.spot'); if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px'); };
  // Titre : les deux derniers mots portent le dégradé.
  const words = t.tagline.split(' '), cut = Math.max(1, words.length - 2);

  return <div ref={root} className={'home' + (lite ? ' still' : '')} onPointerMove={spot}>
    <div className="sprog" ref={bar} aria-hidden="true" />
    <section className="hero" aria-label={t.app}>
    <div className="aurora" aria-hidden="true"><i /><i /></div>
    <div className="hintro">
      <p className="badge">{t.home_eyebrow}</p>
      <h1>{words.slice(0, cut).join(' ')} <span className="grad">{words.slice(cut).join(' ')}</span></h1>
      <p className="sub">{t.home_sub}</p>
      <div className="hcta">
        <button className="p" onClick={() => go('view')}>{t.home_open}</button>
        <button onClick={() => go('view', 'breadboard')}>{t.view_breadboard}</button>
      </div>
      <dl className="stats">
        <div><dt>{PROJECTS.length}</dt><dd>{lang === 'fr' ? 'projets guidés' : 'guided projects'}</dd></div>
        <div><dt>{LINKS.length}</dt><dd>{lang === 'fr' ? 'ressources choisies' : 'curated resources'}</dd></div>
        <div><dt>{Object.keys(LANGS).length}</dt><dd>{lang === 'fr' ? 'langues' : 'languages'}</dd></div>
      </dl>
    </div>
    <div className="hbench">
      {lite ? <div className="hflat"><Esp32Flat label={t.home_alt} /></div> : <>
      <div className="hscene" ref={sc} onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu} role="img" aria-label={t.home_alt}>
        {ready && <div className="persp"><div className="stage" ref={st}>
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
        </div></div>}
      </div>
      <div className="hbar" role="toolbar" aria-label={t.view}>
        {([['v34', '3/4'], ['top', t.home_top], ['front', t.home_front]] as const).map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setV(k)}>{l}</button>)}
        <button aria-pressed={auto} disabled={still} onClick={() => { a.current.goal = null; setAuto(!auto); }}>⟳ {t.home_rotate}</button>
        <button aria-pressed={labels} onClick={() => setLabels(!labels)}>{t.home_labels}</button>
      </div></>}
    </div>
    </section>
    <HomeSections lang={lang} still={still} go={go} openProject={openProject} />
  </div>;
}
