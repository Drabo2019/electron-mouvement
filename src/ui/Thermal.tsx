// Caméra thermique de la plaque d'essai : image infrarouge, relevé de température, fiches techniques et courbes de déclassement.
import { useMemo, useState } from 'react';
import type { Circuit, Part } from '../core/circuit';
import { AIR, CAMERAS, PALETTES, RES_RATINGS, advisedRating, ambient, color, deratingCurve, fmtW, frame, heatField, pMaxAt, renderIR, report, rise, sampleAt, sources, type Area, type Env, type Field, type Hot, type PalId, type Pw, type Src } from '../core/thermal';
import { si } from '../core/emc';
import { pick as tx } from './bt';
import type { Bench } from './Analysis';

export const HEAT_TIMES: [number | undefined, string][] = [[0, '0 s'], [10, '10 s'], [30, '30 s'], [60, '1 min'], [300, '5 min'], [900, '15 min'], [3600, '1 h'], [undefined, '∞']];
export interface Heat { env: Env; rep: Hot[]; src: Src[]; field: Field; area: Area; lo: number; hi: number; pal: PalId; url: string; cam: typeof CAMERAS[number]; eps: number; smooth: boolean }
function toUrl(rgba: Uint8ClampedArray, w: number, h: number): string {
  if (typeof document === 'undefined') return ''; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (!x) return '';
  x.putImageData(new ImageData(rgba as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0); return c.toDataURL();
}
export const envOf = (B: Bench): Env => ({ ta: B.ta ?? 25, air: B.air ?? 'still', sub: B.sub ?? 'bb', t: B.tsec ?? Infinity });
// Image thermique d'après les puissances de la simulation ; null tant que la simulation ne tourne pas.
export function useHeat(circuit: Circuit, pw: Map<number, Pw> | null, B: Bench): Heat | null {
  return useMemo(() => {
    if (!pw) return null; const env = envOf(B), rep = report(circuit, pw, env), src = sources(circuit, rep), cam = CAMERAS.find(c => c.id === B.cam) ?? CAMERAS[1];
    const area = frame(src, cam, B.zoom ?? 1, undefined, B.spot), eps = B.ceps ?? 0.95, field = heatField(src, area, env, { w: cam.w, h: cam.h, eps, trefl: env.ta, netd: cam.netd });
    const lo = B.rlo ?? Math.floor(field.min - 1), hi = Math.max(B.rhi ?? Math.ceil(field.max + 1), lo + 5), pal = B.pal ?? 'iron';
    return { env, rep, src, field, area, lo, hi, pal, cam, eps, smooth: cam.w >= 160, url: toUrl(renderIR(field, lo, hi, pal, B.alarm), cam.w, cam.h) };
  }, [circuit, pw, B.ta, B.air, B.sub, B.tsec, B.cam, B.ceps, B.zoom, B.rlo, B.rhi, B.pal, B.alarm, B.spot]);
}
export const statusColor = { cold: '#6b7480', ok: '#2ea043', warn: '#e8a90d', fail: '#e5484d' } as const;
const font = 'ui-monospace,Consolas,"Courier New",monospace';

// ─── Légende de l'échelle de température ───
function Legend({ x, y, h, lo, hi, pal, fs }: { x: number; y: number; h: number; lo: number; hi: number; pal: PalId; fs: number }) {
  const n = 40; return <g fontFamily={font} fontSize={fs} fill="#e8ebf2">
    {Array.from({ length: n }, (_, i) => { const [r, g, b] = color(pal, 1 - i / (n - 1)); return <rect key={i} x={x} y={y + i * h / n} width={fs * 1.2} height={h / n + 1} fill={`rgb(${r},${g},${b})`} />; })}
    {[0, 0.25, 0.5, 0.75, 1].map(u => <text key={u} x={x + fs * 1.6} y={y + (1 - u) * h + fs * 0.35}>{(lo + (hi - lo) * u).toFixed(0)}°</text>)}</g>;
}
// ─── Image de la caméra : IR + contours des pièces + mesure ponctuelle ───
export function IrView({ heat, spot, onSpot, hover, onHover, sel, showBoxes, parts, lang, blend }: { heat: Heat; spot: [number, number] | null; onSpot: (p: [number, number]) => void; hover: [number, number] | null; onHover: (p: [number, number] | null) => void; sel: number | null; showBoxes: boolean; parts: Part[]; lang: string; blend: number }) {
  const W = 1000, H = Math.round(W * heat.cam.h / heat.cam.w), a = heat.area, fx = W / (a.x1 - a.x0), fy = H / (a.y1 - a.y0), X = (x: number) => (x - a.x0) * fx, Y = (y: number) => (y - a.y0) * fy;
  const at = (e: React.PointerEvent<SVGSVGElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [a.x0 + (e.clientX - r.left) / r.width * (a.x1 - a.x0), a.y0 + (e.clientY - r.top) / r.height * (a.y1 - a.y0)]; };
  const pt = (p: [number, number]) => ({ x: X(p[0]), y: Y(p[1]), t: sampleAt(heat.field, a, p[0], p[1]) });
  const f = heat.field, mm = (k: 'min' | 'max') => { const [i, j] = f.at[k]; return { x: (i + 0.5) / f.w * W, y: (j + 0.5) / f.h * H, t: f[k] }; };
  const cross = (p: { x: number; y: number; t: number }, c: string, lab: string) => <g key={lab} pointerEvents="none"><circle cx={p.x} cy={p.y} r={11} fill="none" stroke={c} strokeWidth={3} /><path d={`M${p.x - 20} ${p.y}H${p.x + 20}M${p.x} ${p.y - 20}V${p.y + 20}`} stroke={c} strokeWidth={2} />
    <text x={p.x + 16} y={p.y - 12} fontSize={22} fontFamily={font} fontWeight={700} fill={c} stroke="#000" strokeWidth={4} paintOrder="stroke">{lab}{p.t.toFixed(1)}°</text></g>;
  const nm = (id: number) => parts.find(p => p.id === id)?.label ?? '';
  return <svg viewBox={`0 0 ${W + 110} ${H}`} className="anal-svg" role="img" aria-label={tx(lang, 'Image de la caméra thermique', 'Thermal camera image')} onPointerDown={e => onSpot(at(e))} onPointerMove={e => onHover(at(e))} onPointerLeave={() => onHover(null)} style={{ cursor: 'crosshair' }}>
    <rect width={W + 110} height={H} fill="#0a0c0f" rx={12} />
    <image href={heat.url} x={0} y={0} width={W} height={H} preserveAspectRatio="none" style={{ imageRendering: heat.smooth ? 'auto' : 'pixelated' }} />
    {blend > 0 && <g opacity={blend / 100}>{heat.src.map(s => <rect key={s.id} x={X(s.x - s.hx)} y={Y(s.y - s.hy)} width={(s.hx * 2) * fx} height={(s.hy * 2) * fy} fill="none" stroke="#fff" strokeWidth={2.5} rx={6} />)}</g>}
    {showBoxes && heat.src.map(s => <text key={'t' + s.id} x={X(s.x)} y={Y(s.y - s.hy) - 8} textAnchor="middle" fontSize={22} fontFamily={font} fontWeight={700} fill={s.id === sel ? '#4fd8ff' : '#fff'} stroke="#000" strokeWidth={4} paintOrder="stroke" pointerEvents="none">{nm(s.id)}</text>)}
    {sel !== null && heat.src.filter(s => s.id === sel).map(s => <rect key="sel" x={X(s.x - s.hx) - 4} y={Y(s.y - s.hy) - 4} width={s.hx * 2 * fx + 8} height={s.hy * 2 * fy + 8} fill="none" stroke="#4fd8ff" strokeWidth={3} strokeDasharray="10 6" pointerEvents="none" />)}
    {cross(mm('max'), '#ff5a5a', 'H ')}{cross(mm('min'), '#5aa8ff', 'L ')}
    {spot && cross(pt(spot), '#4fff8f', '+ ')}{hover && !spot && cross(pt(hover), '#4fff8f', '')}
    <Legend x={W + 14} y={30} h={H - 60} lo={heat.lo} hi={heat.hi} pal={heat.pal} fs={20} />
    <text x={12} y={H - 14} fontSize={20} fontFamily={font} fill="#e8ebf2" stroke="#000" strokeWidth={4} paintOrder="stroke">{heat.cam.w}×{heat.cam.h} · ε {heat.eps.toFixed(2)} · {((a.x1 - a.x0) / heat.cam.w * 0.0254).toFixed(1)} mm/px</text></svg>;
}

// ─── Fiche technique d'une pièce : valeurs de la fiche, courbe de déclassement, conseils ───
function Datasheet({ h, env, T, lang, onProp }: { h: Hot; env: Env; T: (a: string, b: string) => string; lang: string; onProp?: (id: number, k: string, v: string) => void }) {
  const s = h.spec, ta = ambient(env), W = 330, H = 190, X0 = 44, Y0 = 12, PW = 270, PH = 130, xmax = s.tMax + 15, ymax = Math.max(s.pRated, h.pw.p) * 1.25;
  const curve = deratingCurve(s, 0, xmax); const X = (t: number) => X0 + t / xmax * PW, Y = (p: number) => Y0 + PH - Math.min(1, p / ymax) * PH;
  const ok = h.pw.p <= pMaxAt(s, ta) * 1.0001; const L = (o: { fr: string; en: string }) => tx(lang, o.fr, o.en); const r = rise(s, h.pw.p, env);
  return <div className="card" style={{ margin: 0 }}>
    <b>{L(s.name)}</b> <span className="hint">· {s.pkg}</span>
    <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" style={{ maxHeight: 220 }} role="img" aria-label={T('Courbe de déclassement', 'Derating curve')}>
      <rect width={W} height={H} fill="#0a0c0f" rx={8} /><g fontSize={10} fontFamily={font} fill="#9aa3b2">
        {[0, 0.25, 0.5, 0.75, 1].map(u => <g key={u}><path d={`M${X0} ${Y(u * ymax)}H${X0 + PW}`} stroke="#24475a" opacity={0.6} /><text x={X0 - 4} y={Y(u * ymax) + 3} textAnchor="end">{fmtW(u * ymax)}</text></g>)}
        {Array.from({ length: Math.floor(xmax / 25) + 1 }, (_, i) => i * 25).map(t => <g key={t}><path d={`M${X(t)} ${Y0}V${Y0 + PH}`} stroke="#24475a" opacity={0.4} /><text x={X(t)} y={Y0 + PH + 13} textAnchor="middle">{t}°</text></g>)}
        <text x={X0 + PW / 2} y={H - 6} textAnchor="middle">{T('température ambiante (°C)', 'ambient temperature (°C)')}</text></g>
      <path d={`M${curve.map(([t, p]) => `${X(t).toFixed(1)} ${Y(p).toFixed(1)}`).join('L')}L${X(xmax)} ${Y0 + PH}L${X0} ${Y0 + PH}Z`} fill="#2ea043" opacity={0.18} /><polyline fill="none" stroke="#2ea043" strokeWidth={2.2} points={curve.map(([t, p]) => `${X(t).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')} />
      <path d={`M${X(ta)} ${Y0}V${Y0 + PH}`} stroke="#4fd8ff" strokeDasharray="4 3" /><circle cx={X(ta)} cy={Y(h.pw.p)} r={6} fill={ok ? '#2ea043' : '#e5484d'} stroke="#fff" strokeWidth={1.5} />
      <text x={X(ta) + 8} y={Y(h.pw.p) - 8} fontSize={11} fontFamily={font} fill="#fff">{fmtW(h.pw.p)}</text></svg>
    <p className="hint" style={{ margin: '2px 0' }}>{T('Zone verte = permis par la fiche technique. Le point est ce que vous dissipez à l\'ambiante choisie.', 'Green area = allowed by the datasheet. The dot is what you dissipate at the chosen ambient.')}</p>
    <table className="anal-t"><tbody>
      <tr><th>{T('Puissance dissipée', 'Power dissipated')}</th><td>{fmtW(h.pw.p)} ({T('admissible', 'allowed')} {fmtW(h.pMax)})</td></tr>
      <tr><th>Rθ {T('effectif', 'effective')}</th><td>{r.rth.toFixed(0)} °C/W</td></tr>
      <tr><th>{T('Échauffement établi', 'Steady rise')}</th><td>+{r.ss.toFixed(1)} °C {T('(maintenant', '(now')} +{h.dT.toFixed(1)})</td></tr>
      <tr><th>{T('Constante de temps τ', 'Time constant τ')}</th><td>{r.tau < 90 ? `${r.tau.toFixed(0)} s` : `${(r.tau / 60).toFixed(1)} min`} ({T('95 % en', '95 % in')} {(3 * r.tau / 60).toFixed(1)} min)</td></tr>
      <tr><th>T {T('corps / jonction', 'body / junction')}</th><td style={{ color: statusColor[h.status], fontWeight: 700 }}>{h.tBody.toFixed(0)} °C / {s.tMax} °C max</td></tr>
      {h.pw.i > 0 && <tr><th>{T('Courant efficace', 'Rms current')}</th><td>{si(h.pw.i, 'A')}{s.iMax ? ` / ${si(s.iMax, 'A')} max` : ''}</td></tr>}
      {h.lifeH !== undefined && <tr><th>{T('Durée de vie estimée', 'Estimated lifetime')}</th><td>{h.lifeH >= 8760 ? `${(h.lifeH / 8760).toFixed(1)} ${T('ans', 'years')}` : `${h.lifeH.toFixed(0)} h`}</td></tr>}
    </tbody></table>
    {h.part.type === 'resistor' && onProp && <label className="anal-f">{T('Puissance nominale du composant', 'Component power rating')}<select value={h.part.props.rating ?? '1/4 W'} onChange={e => onProp(h.part.id, 'rating', e.target.value)}>{Object.keys(RES_RATINGS).map(k => <option key={k} value={k}>{k}</option>)}</select></label>}
    {h.part.type === 'resistor' && <p className="hint" style={{ margin: '4px 0' }}>{T('Règle : choisir au moins le double de la puissance dissipée → ', 'Rule: choose at least twice the dissipated power → ')}<b>{advisedRating(h.pw.p)}</b></p>}
    {h.why.length > 0 && <p className="warn" style={{ margin: '4px 0' }}>⚠ {h.why.join(' · ')}</p>}
    <p style={{ margin: '4px 0' }}>💡 {L(s.why)}</p><p className="hint" style={{ margin: 0 }}>📄 {s.ds}</p></div>;
}

// ─── Onglet « Caméra thermique » de la fenêtre d'analyse ───
export default function ThermalTab({ T, lang, B, setB, heat, on, circuit, onProp }: { T: (a: string, b: string) => string; lang: string; B: Bench; setB: (q: Partial<Bench>) => void; heat: Heat | null; on: boolean; circuit: Circuit; onProp?: (id: number, k: string, v: string) => void }) {
  const [sel, setSel] = useState<number | null>(null), [hover, setHover] = useState<[number, number] | null>(null), [blend, setBlend] = useState(35);
  const env = envOf(B), ti = Math.max(0, HEAT_TIMES.findIndex(([v]) => v === B.tsec)), L = (o: { fr: string; en: string }) => tx(lang, o.fr, o.en);
  if (!heat) return <p className="hint">{on ? T('Aucune donnée thermique : ajoutez des composants et reliez-les.', 'No thermal data: add components and wire them.') : T('Lancez la simulation (▶) : la caméra a besoin des courants pour calculer la chaleur dissipée.', 'Run the simulation (▶): the camera needs the currents to compute the dissipated heat.')}</p>;
  const hot = heat.rep[0], act = heat.rep.filter(h => h.status !== 'cold'), selH = heat.rep.find(h => h.part.id === sel) ?? hot, spot = B.spot ?? null; const spotT = spot ? sampleAt(heat.field, heat.area, spot[0], spot[1]) : null;
  const hv = hover ? sampleAt(heat.field, heat.area, hover[0], hover[1]) : null;
  const bad = heat.rep.filter(h => h.status === 'fail'), warn = heat.rep.filter(h => h.status === 'warn');
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <IrView heat={heat} spot={spot} hover={hover} onSpot={p => { setB({ spot: p }); const s = heat.src.find(q => Math.abs(q.x - p[0]) < q.hx && Math.abs(q.y - p[1]) < q.hy); if (s) setSel(s.id); }} onHover={setHover} sel={sel ?? null} showBoxes parts={circuit.parts} lang={lang} blend={blend} />
      <p className="hint" style={{ margin: '4px 0' }}>{hv !== null ? `${T('Curseur', 'Cursor')} : ${hv.toFixed(1)} °C · ` : ''}{spotT !== null ? `${T('Mesure ponctuelle', 'Spot')} : ${spotT.toFixed(1)} °C · ` : ''}{T('Cliquez l\'image pour poser la mesure ponctuelle ; H et L marquent le point le plus chaud et le plus froid.', 'Click the image to place the spot meter; H and L mark the hottest and coldest points.')}</p>
      {hot && <p className={bad.length ? 'warn' : ''} style={{ margin: '4px 0' }}>{bad.length ? '✗' : warn.length ? '⚠' : '✓'} {T('Point chaud', 'Hottest part')} : <b>{hot.part.label}</b> {hot.tBody.toFixed(0)} °C ({T('max', 'max')} {hot.spec.tMax} °C){bad.length ? ` — ${T('hors fiche technique : ', 'outside the datasheet: ')}${bad.map(b => b.part.label).join(', ')}.` : warn.length ? ` — ${T('à surveiller : ', 'watch: ')}${warn.map(b => b.part.label).join(', ')}.` : ` — ${T('tout est dans les limites.', 'everything is within limits.')}`}</p>}
      <details className="card" style={{ margin: '6px 0' }}><summary><b>{T('Pourquoi dimensionner et respecter la fiche technique ?', 'Why size parts and respect the datasheet?')}</b></summary>
        <ol style={{ margin: '6px 0', paddingInlineStart: 20 }}>
          <li>{T('Chaque composant donne Tj max et Rθja : la température = ambiante + P × Rθ. Vous contrôlez P (la valeur des résistances) et Rθ (boîtier, air, cuivre).', 'Each part states Tj max and Rθja: temperature = ambient + P × Rθ. You control P (resistor values) and Rθ (package, air, copper).')}</li>
          <li>{T('La puissance nominale n\'est garantie qu\'à 25–70 °C : elle décroît ensuite. Dans un boîtier fermé l\'ambiante monte de 10 à 20 °C.', 'The rated power is only guaranteed at 25–70 °C: it falls beyond. Inside a closed case the ambient rises 10 to 20 °C.')}</li>
          <li>{T('Le régime établi n\'est atteint qu\'après quelques τ : un composant « tiède » au bout de 10 s peut brûler à 10 min (curseur du temps).', 'Steady state is reached only after a few τ: a part that is "warm" at 10 s can burn at 10 min (time slider).')}</li>
          <li>{T('La durée de vie chute : ÷2 tous les 10 °C pour un condensateur électrolytique ; au-delà de Tj max, destruction immédiate.', 'Lifetime falls: ÷2 every 10 °C for an electrolytic capacitor; beyond Tj max, immediate destruction.')}</li>
          <li>{T('Essayez : passer R1 de 1/4 W à 1 W, activer le ventilateur, ou la plaque cuivrée, et regardez l\'image se refroidir.', 'Try: change R1 from 1/4 W to 1 W, switch the fan on, or the copper board, and watch the image cool down.')}</li></ol></details>
      <p className="hint">{T('Modèle d\'enseignement : Rθja de la fiche, couplage thermique entre pièces voisines et lecture de la caméra (émissivité, résolution) simulés ; ce n\'est pas une mesure.', 'Teaching model: datasheet Rθja, thermal coupling between neighbours and camera reading (emissivity, resolution) are simulated; this is not a measurement.')}</p>
    </div>
    <div className="anal-side">
      <label className="anal-f">{T('Température ambiante', 'Ambient temperature')} : {env.ta} °C<input type="range" min={0} max={70} value={env.ta} onChange={e => setB({ ta: +e.target.value })} /></label>
      <label className="anal-f">{T('Refroidissement', 'Cooling')}<select value={env.air} onChange={e => setB({ air: e.target.value as Bench['air'] })}>{(Object.keys(AIR) as (keyof typeof AIR)[]).map(k => <option key={k} value={k}>{L(AIR[k])}{k === 'box' ? ' (+8 °C)' : ''}</option>)}</select></label>
      <div className="seg" role="group" aria-label={T('Support', 'Support')}><button aria-pressed={env.sub === 'bb'} onClick={() => setB({ sub: 'bb' })}>{T('À bandes', 'Strip')}</button><button aria-pressed={env.sub === 'cu'} onClick={() => setB({ sub: 'cu' })}>{T('Cuivrée', 'Copper')}</button></div>
      <label className="anal-f">{T('Temps depuis la mise sous tension', 'Time since power-on')} : <b>{HEAT_TIMES[ti][1]}</b><input type="range" min={0} max={HEAT_TIMES.length - 1} value={ti} onChange={e => setB({ tsec: HEAT_TIMES[+e.target.value][0] })} /></label>
      <label className="anal-f">{T('Caméra', 'Camera')}<select value={heat.cam.id} onChange={e => setB({ cam: e.target.value })}>{CAMERAS.map(c => <option key={c.id} value={c.id}>{`${L(c)} · \u2066${c.acc}\u2069`}</option>)}</select></label>
      <label className="anal-f">{T('Distance : zoom', 'Distance: zoom')} ×{(B.zoom ?? 1).toFixed(1)}<input type="range" min={1} max={6} step={0.5} value={B.zoom ?? 1} onChange={e => setB({ zoom: +e.target.value })} /></label>
      <label className="anal-f">{T('Émissivité réglée', 'Emissivity setting')} ε = {(B.ceps ?? 0.95).toFixed(2)}<input type="range" min={0.1} max={1} step={0.01} value={B.ceps ?? 0.95} onChange={e => setB({ ceps: +e.target.value })} /></label>
      {env.sub === 'cu' && <p className="hint" style={{ margin: 0 }}>{T('Cuivre nu : ε ≈ 0,15. La caméra voit surtout son propre reflet (froid) : couvrez de ruban adhésif mat (ε 0,95) avant de mesurer.', 'Bare copper: ε ≈ 0.15. The camera mostly sees its own (cold) reflection: cover with matte tape (ε 0.95) before measuring.')}</p>}
      <label className="anal-f">{T('Palette', 'Palette')}<select value={heat.pal} onChange={e => setB({ pal: e.target.value as PalId })}>{PALETTES.map(p => <option key={p.id} value={p.id}>{L(p)}</option>)}</select></label>
      <div className="row" style={{ gap: 6, alignItems: 'end' }}><label className="anal-f" style={{ flex: 1 }}>{T('Échelle min', 'Scale min')}<input type="number" value={B.rlo ?? Math.round(heat.lo)} onChange={e => setB({ rlo: +e.target.value })} /></label><label className="anal-f" style={{ flex: 1 }}>max<input type="number" value={B.rhi ?? Math.round(heat.hi)} onChange={e => setB({ rhi: +e.target.value })} /></label><button onClick={() => setB({ rlo: undefined, rhi: undefined })}>{T('Auto', 'Auto')}</button></div>
      <label className="anal-f">{T('Alarme isotherme (°C)', 'Isotherm alarm (°C)')}<span><input type="number" value={B.alarm ?? ''} placeholder="—" onChange={e => setB({ alarm: e.target.value === '' ? undefined : +e.target.value })} /><button onClick={() => setB({ alarm: undefined })}>✕</button></span></label>
      {B.ir && <label className="anal-f" style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={B.irov !== false} onChange={e => setB({ irov: e.target.checked })} />{T('Superposer l\'image sur la plaque', 'Overlay the image on the board')}</label>}
      <label className="anal-f">{T('Mélange avec le visible', 'Visible overlay')} {blend} %<input type="range" min={0} max={100} value={blend} onChange={e => setBlend(+e.target.value)} /></label>
      <table className="anal-t"><thead><tr><th>{T('Pièce', 'Part')}</th><th>P</th><th>T</th><th>{T('Marge', 'Margin')}</th></tr></thead><tbody>
        {act.map(h => <tr key={h.part.id} onClick={() => setSel(h.part.id)} style={{ cursor: 'pointer', background: h.part.id === (sel ?? hot?.part.id) ? 'var(--hover, rgba(79,216,255,.12))' : undefined }}><th style={{ color: statusColor[h.status] }}>● {h.part.label}</th><td>{fmtW(h.pw.p)}</td><td>{h.tBody.toFixed(0)}°</td><td style={{ color: h.margin < 0 ? 'var(--err)' : undefined }}>{h.margin.toFixed(0)}°</td></tr>)}</tbody></table>
      {selH && <Datasheet h={selH} env={env} T={T} lang={lang} onProp={onProp} />}
    </div></div>;
}
