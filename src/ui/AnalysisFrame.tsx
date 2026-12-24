// Cadre de la fenêtre d'analyse : centrée, ancrée en bas ou sur le côté, plein écran ou réduite ;
// hauteur, largeur et colonne des réglages se tirent à la souris (ou aux flèches). La disposition est mémorisée.
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type Dock = 'center' | 'bottom' | 'side' | 'full';
type Layout = { dock: Dock; h: number; w: number; side: number; noside: boolean };
const KEY = 'anal-layout', INIT: Layout = { dock: 'center', h: 55, w: 50, side: 340, noside: false };
const load = (): Layout => { try { return { ...INIT, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return INIT; } };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const ICONS = {
  center: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" /><rect x="4.5" y="5.5" width="7" height="5" fill="currentColor" /></>,
  bottom: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" /><rect x="1.5" y="8.5" width="13" height="5" fill="currentColor" /></>,
  side: <><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" /><rect x="8.5" y="2.5" width="6" height="11" fill="currentColor" /></>,
  full: <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" />,
  settings: <><path d="M2 4h12M2 8h12M2 12h12" /><circle cx="10" cy="4" r="1.8" fill="currentColor" /><circle cx="5" cy="8" r="1.8" fill="currentColor" /><circle cx="11" cy="12" r="1.8" fill="currentColor" /></>,
  help: <><circle cx="8" cy="8" r="6.5" /><path d="M6 6.2c0-2.600 4-2.600 4 0 0 1.500-2 1.500-2 3.100M8 11.6v.4" /></>,
  min: <path d="M3 12h10" />,
  restore: <path d="M3 10l5-5 5 5" />,
  close: <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />,
};
const Icon = ({ k }: { k: keyof typeof ICONS }) => <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[k]}</svg>;

export default function AnalysisFrame({ T, tabs, tab, setTab, help, onClose, dockRequest, children }: {
  T: (fr: string, en: string) => string; tabs: readonly (readonly [string, string])[]; tab: string; setTab: (t: string) => void;
  help: ReactNode; onClose: () => void; dockRequest: number; children: ReactNode;
}) {
  const [ui, setUi] = useState(load), [min, setMin] = useState(false), [showHelp, setHelp] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const put = (q: Partial<Layout>) => setUi(u => { const n = { ...u, ...q }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* stockage refusé */ } return n; });
  const { dock } = ui, floating = !min && (dock === 'center' || dock === 'full');

  // il faut voir la plaque (pose de la sonde) : la fenêtre se range en bas
  useEffect(() => { if (dockRequest && floating) put({ dock: 'bottom' }); }, [dockRequest]);
  useEffect(() => {
    if (!floating) return; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [floating, onClose]);

  // poignée : « get » lit la valeur, « at » la calcule depuis le pointeur, « step » est le pas au clavier (flèches)
  const grip = (cls: string, label: string, vertical: boolean, at: (e: React.PointerEvent) => Partial<Layout>, step: (d: number) => Partial<Layout>) =>
    <div className={'anal-grip ' + cls} role="separator" tabIndex={0} aria-label={label} aria-orientation={vertical ? 'vertical' : 'horizontal'}
      onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) put(at(e)); }}
      onKeyDown={e => { const d = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? -1 : 0; if (d) { e.preventDefault(); put(step(d)); } }} />;
  const work = () => box.current!.parentElement!.getBoundingClientRect();
  const rtl = () => getComputedStyle(box.current!).direction === 'rtl';

  const docks: [Dock, string][] = [['center', T('Fenêtre centrée', 'Centred window')], ['bottom', T('Ancrer en bas', 'Dock at the bottom')], ['side', T('Ancrer sur le côté', 'Dock to the side')], ['full', T('Plein écran', 'Full screen')]];
  const btn = (k: keyof typeof ICONS, label: string, click: () => void, pressed?: boolean) => <button key={k} className="anal-ic" title={label} aria-label={label} aria-pressed={pressed} onClick={click}><Icon k={k} /></button>;
  const style = { '--side': `${ui.side}px`, height: !min && dock === 'bottom' ? `${ui.h}%` : undefined, width: !min && dock === 'side' ? `${ui.w}%` : undefined } as React.CSSProperties;

  return <div ref={box} className={`anal ${min ? 'min' : dock}${ui.noside ? ' noside' : ''}`} style={style} role="region" aria-label={T('Fenêtre d\'analyse', 'Analysis window')}>
    {!min && dock === 'bottom' && grip('top', T('Redimensionner la fenêtre', 'Resize the window'), false,
      e => ({ h: clamp((work().bottom - e.clientY) / work().height * 100, 25, 85) }), d => ({ h: clamp(ui.h + 5 * d, 25, 85) }))}
    {!min && dock === 'side' && grip('edge', T('Redimensionner la fenêtre', 'Resize the window'), true,
      e => ({ w: clamp((rtl() ? e.clientX - work().left : work().right - e.clientX) / work().width * 100, 30, 75) }), d => ({ w: clamp(ui.w + 5 * d, 30, 75) }))}
    <div className="anal-head">
      <strong className="anal-title">🔬 {T('Analyse', 'Analysis')}</strong>
      <span style={{ flex: 1 }} />
      {!min && <>
        <div className="anal-docks" role="group" aria-label={T('Position de la fenêtre', 'Window position')}>{docks.map(([k, l]) => btn(k, l, () => put({ dock: k }), dock === k))}</div>
        {tab !== 'gear' && btn('settings', T('Afficher les réglages', 'Show settings'), () => put({ noside: !ui.noside }), !ui.noside)}
        {btn('help', T('Comment ça marche ?', 'How does it work?'), () => setHelp(!showHelp), showHelp)}
      </>}
      {btn(min ? 'restore' : 'min', min ? T('Restaurer', 'Restore') : T('Réduire', 'Minimize'), () => setMin(!min))}
      {btn('close', T('Fermer', 'Close'), onClose)}
    </div>
    <div className="anal-tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setMin(false); }}>{l}</button>)}</div>
    {!min && <div className="anal-main">
      <div className="anal-body">
        {showHelp && <div className="anal-help">{help}</div>}
        {children}
      </div>
      {!ui.noside && !showHelp && tab !== 'gear' && grip('split', T('Redimensionner les réglages', 'Resize the settings'), true,
        e => { const r = e.currentTarget.parentElement!.getBoundingClientRect(); return { side: clamp(rtl() ? e.clientX - r.left - 10 : r.right - e.clientX - 10, 220, Math.max(220, r.width - 320)) }; }, d => ({ side: clamp(ui.side + 20 * d, 220, 620) }))}
    </div>}
  </div>;
}
