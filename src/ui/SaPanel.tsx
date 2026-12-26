// Analyseur de spectre : on choisit d'abord ce qu'on branche à l'entrée RF (LISN, sonde, antenne, pince, câble), puis on règle comme sur l'appareil.
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import { pinAtHole, type Sub } from '../core/breadboard';
import { LIMITS, analyze, decoupling, leak, limitAt, lines, loopArea, si, trace, type Line } from '../core/emc';
import { PROBES, eSources, probeLines, probeOf, type ProbeId } from '../core/probes';
import { ACCS, ZT, accOf, antennaFactor, loopField, type AccId } from '../core/saacc';
import { column } from '../sim/capture';
import type { Netlist } from '../sim/netlist';
import { Axis, col, lg, type Bench, type EmcData } from './Analysis';

type TF = (a: string, b: string) => string;
const PRESETS: [string, number, number][] = [['150 kHz – 30 MHz', 150e3, 30e6], ['9 kHz – 150 kHz', 9e3, 150e3], ['150 kHz – 100 MHz', 150e3, 100e6], ['30 MHz – 300 MHz', 30e6, 300e6], ['30 MHz – 1 GHz', 30e6, 1e9], ['1 MHz – 100 MHz', 1e6, 100e6]];

const ART: Record<AccId, React.ReactNode> = {
  lisn: <><rect x={8} y={12} width={32} height={22} rx={3} /><path d="M2 18h6M2 28h6M40 18h6M40 28h6M24 34v8" /><circle cx={16} cy={23} r={3} /><circle cx={32} cy={23} r={3} /></>,
  nf: <><circle cx={24} cy={13} r={9} /><path d="M24 22v20" /><rect x={20} y={30} width={8} height={12} rx={2} /></>,
  ant: <><path d="M6 8l36 14L6 36M16 12v20M24 15v14M32 18v8M42 22v20M34 42h16" /></>,
  cp: <><circle cx={24} cy={22} r={13} /><circle cx={24} cy={22} r={5} /><path d="M2 22h17M29 22h17M24 35v7" /></>,
  rf: <><path d="M4 34C20 34 20 12 34 12" /><rect x={34} y={7} width={10} height={10} rx={2} /><circle cx={6} cy={34} r={4} /></>,
};

export default function SaTab({ T, circuit, B, setB, emc, sub, pick, nl }: { T: TF; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; emc: EmcData | null; sub: Sub; pick: () => void; nl: Netlist | null }) {
  const acc = accOf(B.src), src = acc.id, tr = B.tr ?? 20e-9, rbw = B.rbw ?? acc.rbw, fmin = B.fmin ?? acc.fmin, fmax = B.fmax ?? acc.fmax, det = B.det ?? 'qp';
  const att = B.att ?? 10, pre = !!B.pre, dist = B.dist ?? 10;
  const limId = B.lim ?? (src === 'lisn' ? 'cB' : src === 'ant' ? 'rB' : ''); const unit = acc.unit;
  const limit = LIMITS.find(l => l.id === limId && l.unit === unit);
  const [mk, setMk] = useState<number[]>([]);
  const data = useMemo(() => {
    if (!emc?.cap) return null; let L: Line[] = [], f0 = 0, note = '', dc = 0;
    const s = emc.bat ? emc.sigs[emc.bat] : undefined, d = decoupling(circuit);
    const none = T('Le courant de la pile ne varie pas : aucun découpage, aucune émission conduite à mesurer. Ajoutez un NE555, une carte ou le générateur.', 'The battery current does not vary: no switching, nothing to measure. Add a 555, a board or the generator.');
    if (src === 'lisn') { if (s?.f0) { f0 = s.f0; L = lines(s, tr, fmax, f => 50 * leak(d.caps, sub, f), fmin, rbw); } else note = none; }
    else if (src === 'cp') { if (B.clamp2) note = T('Autour des deux fils, les courants aller et retour s\'annulent : il ne reste que le mode commun, que le simulateur ne calcule pas.', 'Around both wires the go and return currents cancel: only common mode remains, which the simulator does not compute.'); else if (s?.f0) { f0 = s.f0; L = lines(s, tr, fmax, () => ZT, fmin, rbw); } else note = none; }
    else if (src === 'ant') { if (s?.f0) { f0 = s.f0; const area = loopArea(d.caps, sub); L = lines(s, tr, fmax, f => loopField(1, f, area, dist), fmin, rbw); } else note = none; }
    else if (src === 'rf') { const k = B.ch1 ? pinAtHole(circuit, B.ch1) : null, n = k && nl ? nl.pinNode.get(k) : undefined; if (n !== undefined) { const q = analyze(emc.cap.t, column(emc.cap, n)); f0 = q.f0; dc = q.mean; L = lines(q, tr, fmax, () => 1, fmin, rbw); } else note = T('Posez la sonde CH1 sur le point à analyser (entrée RF 50 Ω).', 'Place probe CH1 on the point to analyse (50 Ω RF input).'); }
    else { const pr = probeOf(B.probe), [px, py] = B.nf ?? [1500, 700]; f0 = emc.f0; const srcs = pr.kind === 'H' ? emc.srcs : nl ? eSources(circuit, nl, emc.cap) : []; L = probeLines(pr, srcs, px, py, B.ph ?? 3, f0, fmax, tr, sub, rbw); if (!L.length) note = T('Aucun courant variable sur la plaque.', 'No varying current on the board.'); }
    // le plancher de bruit monte avec l'atténuateur, descend avec le préamplificateur ; il est corrigé comme la mesure (antenne, pince)
    const noise = (f: number) => att - 10 - (pre ? 18 : 0) + (src === 'ant' ? antennaFactor(f) : 0);
    const pts = trace(L, f0, fmin, fmax, rbw, 700, noise);
    if (src === 'cp') for (const p of pts) { p.pk -= 14; p.qp -= 14; p.av -= 14; } // dBµA = dBµV − 14 dBΩ
    // un pic n'est un signal que s'il dépasse le bruit de l'appareil de 4 dB
    const floorAt = (f: number) => -10 + 10 * Math.log10(rbw / 9000) + noise(f) - (src === 'cp' ? 14 : 0);
    const key: 'pk' | 'qp' | 'av' = det; const shift = src === 'ant' && dist === 3 ? 10.5 : 0;
    const lim = (f: number) => { const v = limitAt(det === 'av' ? limit?.av : limit?.qp, f / 1e6); return v === null ? null : v + shift; };
    let peaks = pts.map((p, i) => ({ f: p.f, v: p[key], i })).filter((p, i) => L.length && p.v > floorAt(p.f) + 4 && i > 0 && i < pts.length - 1 && p.v >= pts[i - 1][key] && p.v > pts[i + 1][key]).sort((a, b) => b.v - a.v);
    peaks = peaks.filter((p, i) => peaks.findIndex(q => Math.abs(Math.log(q.f / p.f)) < 0.08) === i).slice(0, 6);
    const worst = limit && L.length ? Math.min(...pts.map(p => { const l = lim(p.f); return l === null ? 999 : l - p[key]; })) : null;
    // niveau total à l'entrée (dBµV), pour signaler la surcharge
    const vin = src === 'rf' || src === 'lisn' || src === 'nf' ? 20 * Math.log10(Math.max(Math.sqrt(L.reduce((a, q) => a + q.v * q.v, 0)), 1e-9) / 1e-6) : 0;
    return { pts, f0, note, key, peaks, lim, worst, dc, vin, quiet: !note && !pts.some(p => p.pk > floorAt(p.f) + 4) };
  }, [emc, src, tr, rbw, fmin, fmax, det, sub, att, pre, dist, B.clamp2, B.ch1, B.nf, B.probe, B.ph, limit, circuit, nl]);
  const W = 1000, H = 440, X0 = 56, Y0 = 18, PW = 920, PH = 370;
  const top = data ? Math.max(...data.pts.map(p => p.pk), ...(limit ? [data.lim(fmin) ?? 0] : [])) : 60; const yb = Math.ceil((Math.max(top, limit ? 70 : 40) + 5) / 10) * 10, ya = yb - (src === 'cp' ? 100 : 90);
  const Y = (v: number) => Y0 + PH - Math.max(0, Math.min(1, (v - ya) / (yb - ya))) * PH, X = (f: number) => X0 + lg(f, fmin, fmax, PW);
  const lpath = (av: boolean) => { if (!data) return ''; const p = av ? limit?.av : limit?.qp; if (!p) return ''; const out: string[] = []; for (let i = 0; i <= 200; i++) { const f = fmin * Math.pow(fmax / fmin, i / 200); const v = limitAt(p, f / 1e6); if (v !== null) out.push(`${out.length ? 'L' : 'M'}${X(f).toFixed(1)} ${Y(v + (src === 'ant' && dist === 3 ? 10.5 : 0)).toFixed(1)}`); } return out.join(''); };
  // marqueurs : un appui sur l'écran place M1 puis M2 (écart en fréquence et en niveau)
  const at = (f: number) => data!.pts.reduce((b, p) => Math.abs(Math.log(p.f / f)) < Math.abs(Math.log(b.f / f)) ? p : b, data!.pts[0]);
  const click = (e: React.PointerEvent<SVGSVGElement>) => { if (!data) return; const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W - X0; if (x < 0 || x > PW) return; const f = fmin * Math.pow(fmax / fmin, x / PW); setMk(m => m.length === 1 ? [m[0], f] : [f]); };
  const marks = data ? mk.filter(f => f >= fmin && f <= fmax).map(at) : [];
  const choose = (id: AccId) => { setMk([]); setB({ src: id, lim: undefined, fmin: undefined, fmax: undefined, rbw: undefined }); };
  const name = src === 'nf' ? T(probeOf(B.probe).fr, probeOf(B.probe).en) : T(acc.fr, acc.en);
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <p style={{ margin: '0 0 4px' }}><b>{T('Que branchez-vous à l\'entrée RF ?', 'What do you connect to the RF input?')}</b></p>
      <div className="accs">{ACCS.map(a => <button key={a.id} aria-pressed={a.id === src} onClick={() => choose(a.id)}><svg viewBox="0 0 48 46" width={44} height={40} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ART[a.id]}</svg><small>{T(a.fr, a.en)}</small></button>)}</div>
      <p style={{ margin: '4px 0' }}>{T(acc.whatFr, acc.whatEn)}</p>
      <ol className="anal-tips">{acc.how.map(([fr, en], i) => <li key={i}>{T(fr, en)}</li>)}</ol>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" onPointerDown={click} style={{ cursor: 'crosshair' }} role="img" aria-label={T('Écran de l\'analyseur de spectre', 'Spectrum analyzer screen')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} /><Axis x0={X0} y0={Y0} w={PW} h={PH} fa={fmin} fb={fmax} ya={ya} yb={yb} unit={unit} />
        {limit && <><path d={lpath(false)} fill="none" stroke="#ff5a5a" strokeWidth={2} strokeDasharray="8 5" /><path d={lpath(true)} fill="none" stroke="#ff9a5a" strokeWidth={2} strokeDasharray="3 4" /></>}
        {data && data.pts.length > 1 && <polyline fill="none" stroke="#ffd54a" strokeWidth={1.8} strokeLinejoin="round" points={data.pts.map(p => `${X(p.f).toFixed(1)},${Y(p[data.key]).toFixed(1)}`).join(' ')} />}
        {data?.peaks.map((p, i) => <g key={i}><circle cx={X(p.f)} cy={Y(p.v)} r={4} fill="#4fd8ff" /><text x={X(p.f) + 6} y={Y(p.v) - 6} fill="#4fd8ff" fontSize={12} fontFamily="monospace">{i + 1}</text></g>)}
        {marks.map((p, i) => <g key={i} pointerEvents="none"><path d={`M${X(p.f)} ${Y0}V${Y0 + PH}`} stroke="#fff" strokeDasharray="5 4" opacity={0.7} /><text x={X(p.f) + 5} y={Y0 + 34} fill="#fff" fontSize={13} fontFamily="monospace">M{i + 1}</text></g>)}
        <text x={X0 + 8} y={Y0 + PH - 8} fill="#9fe8b4" fontSize={14} fontFamily="monospace">RBW {si(rbw, 'Hz')} · {det.toUpperCase()} · ATT {att} dB{pre ? ' · PA' : ''} · {name}{src === 'ant' ? ` ${dist} m` : ''}</text>
        <text x={X0 + PW - 8} y={Y0 + 16} textAnchor="end" fill={sub === 'cu' ? col.cu : col.bb} fontSize={14} fontFamily="monospace">{sub === 'cu' ? T('Plaque cuivrée', 'Copper board') : T('Plaque à bandes', 'Strip breadboard')}</text>
        {(!data || data.note) && <text x={W / 2} y={H / 2 - 20} textAnchor="middle" fill="#9fe8b4" fontSize={14}>{!emc ? T('Lancez la simulation (▶) pour alimenter l\'analyseur.', 'Run the simulation (▶) to feed the analyzer.') : !emc.cap ? T('Aucun signal périodique détecté sur la plaque.', 'No periodic signal detected on the board.') : ''}</text>}
      </svg>
      {data?.quiet && <p className="warn" style={{ margin: '4px 0' }}>{T('Rien au-dessus du bruit de l\'appareil : la courbe et la marge sont celles du plancher de bruit.', 'Nothing above the instrument noise: the curve and margin are those of the noise floor.')}</p>}
      {data?.note && <p className="warn" style={{ margin: '4px 0' }}>{data.note}</p>}
      {marks.length > 0 && data && <p className="anal-cur">M1 {si(marks[0].f, 'Hz')} · {marks[0][data.key].toFixed(1)} {unit}{marks[1] && <> · M2 {si(marks[1].f, 'Hz')} · {marks[1][data.key].toFixed(1)} {unit} · <b>Δ {si(marks[1].f - marks[0].f, 'Hz')}, {(marks[1][data.key] - marks[0][data.key]).toFixed(1)} dB</b></>}</p>}
      {data && data.vin - att > 97 && <p className="warn">{T('Surcharge de l\'entrée : augmentez l\'atténuation avant d\'abîmer le mélangeur.', 'Input overload: raise the attenuation before damaging the mixer.')}</p>}
      {src === 'rf' && data && Math.abs(data.dc) > 0.5 && !B.dcb && <p className="warn">⚠ {T('Composante continue sur l\'entrée RF : ajoutez un bloqueur DC.', 'DC component on the RF input: add a DC block.')}</p>}
      {data && limit && data.worst !== null && data.worst < 900 && <p className={data.worst < 0 ? 'warn' : ''} style={{ margin: '4px 0' }}>{data.worst < 0 ? '✗' : data.worst < 6 ? '⚠' : '✓'} {T('Marge au plus juste', 'Tightest margin')} : <b>{data.worst.toFixed(1)} dB</b> {data.worst < 0 ? T('— limite dépassée.', '— limit exceeded.') : data.worst < 6 ? T('— moins de 6 dB : trop juste pour une pré-conformité.', '— under 6 dB: too tight for pre-compliance.') : T('— au-dessus des 6 dB conseillés.', '— above the advised 6 dB.')}</p>}
      <p className="hint">{T('Modèle d\'enveloppe trapézoïdale + découplage et boucle du support choisi : ordres de grandeur pour apprendre et comparer, pas une mesure de conformité.', 'Trapezoidal-envelope model + decoupling and loop of the chosen support: orders of magnitude for learning and comparing, not a compliance measurement.')}</p>
    </div>
    <div className="anal-side">
      {src === 'nf' && <><label className="anal-f">{T('Sonde', 'Probe')}<select value={probeOf(B.probe).id} onChange={e => setB({ probe: e.target.value as ProbeId })}>{PROBES.map(p => <option key={p.id} value={p.id}>{T(p.fr, p.en)}</option>)}</select></label><button onClick={pick}>{T('📍 Poser la sonde sur la plaque', '📍 Place the probe on the board')}</button></>}
      {src === 'ant' && <label className="anal-f">{T('Distance de l\'antenne', 'Antenna distance')}<select value={dist} onChange={e => setB({ dist: +e.target.value as 3 | 10 })}><option value={3}>3 m</option><option value={10}>10 m</option></select></label>}
      {src === 'cp' && <label className="anal-f">{T('La pince entoure', 'The clamp surrounds')}<select value={B.clamp2 ? '2' : '1'} onChange={e => setB({ clamp2: e.target.value === '2' })}><option value="1">{T('un seul fil', 'one wire only')}</option><option value="2">{T('les deux fils', 'both wires')}</option></select></label>}
      {src === 'rf' && <label className="anal-f" style={{ flexDirection: 'row', gap: 6 }}><input type="checkbox" style={{ width: 'auto' }} checked={!!B.dcb} onChange={e => setB({ dcb: e.target.checked })} />{T('Bloqueur DC', 'DC block')}</label>}
      <label className="anal-f">{T('Plage', 'Span')}<select value={`${fmin}-${fmax}`} onChange={e => { const [a, b] = e.target.value.split('-').map(Number); setB({ fmin: a, fmax: b }); }}>{PRESETS.map(([n, a, b]) => <option key={n} value={`${a}-${b}`}>{n}</option>)}</select></label>
      <label className="anal-f">RBW<select value={rbw} onChange={e => setB({ rbw: +e.target.value })}>{[200, 1000, 9000, 120000].map(v => <option key={v} value={v}>{si(v, 'Hz')}{v === 9000 ? ' (CISPR B)' : v === 120000 ? ' (CISPR C/D)' : ''}</option>)}</select></label>
      <label className="anal-f">{T('Détecteur', 'Detector')}<select value={det} onChange={e => setB({ det: e.target.value as Bench['det'] })}><option value="pk">{T('Crête', 'Peak')}</option><option value="qp">{T('Quasi-crête', 'Quasi-peak')}</option><option value="av">{T('Moyenne', 'Average')}</option></select></label>
      <label className="anal-f">{T('Atténuateur d\'entrée', 'Input attenuator')}<select value={att} onChange={e => setB({ att: +e.target.value })}>{[0, 10, 20, 30].map(v => <option key={v} value={v}>{v} dB</option>)}</select></label>
      <label className="anal-f" style={{ flexDirection: 'row', gap: 6 }}><input type="checkbox" style={{ width: 'auto' }} checked={pre} onChange={e => setB({ pre: e.target.checked })} />{T('Préamplificateur (bruit −18 dB)', 'Preamplifier (noise −18 dB)')}</label>
      <label className="anal-f">{T('Limite', 'Limit')}<select value={limit?.id ?? ''} onChange={e => setB({ lim: e.target.value })}><option value="">—</option>{LIMITS.filter(l => l.unit === unit).map(l => <option key={l.id} value={l.id}>{T(l.name, l.en)}</option>)}</select></label>
      <label className="anal-f">{T('Temps de montée des fronts (ns)', 'Edge rise time (ns)')}<span><input type="number" value={tr * 1e9} step={1} min={0.1} onChange={e => { const v = +e.target.value; if (isFinite(v)) setB({ tr: Math.max(0.1, v) * 1e-9 }); }} /></span></label>
      <button disabled={!data?.peaks.length} onClick={() => { const p = data!.peaks; const i = p.findIndex(q => mk[0] !== undefined && Math.abs(Math.log(q.f / mk[0])) < 0.01); setMk([p[(i + 1) % p.length].f]); }}>{T('Chercher le pic (suivant)', 'Peak search (next)')}</button>
      {data && data.peaks.length > 0 && <table className="anal-t"><thead><tr><th>#</th><th>f</th><th>{unit}</th>{limit && <th>{T('Marge', 'Margin')}</th>}</tr></thead><tbody>{data.peaks.map((p, i) => { const l = data.lim(p.f); return <tr key={i} onClick={() => setMk([p.f])} style={{ cursor: 'pointer' }}><th>{i + 1}</th><td>{si(p.f, 'Hz')}</td><td>{p.v.toFixed(1)}</td>{limit && <td style={{ color: l !== null && l - p.v < 0 ? 'var(--err)' : undefined }}>{l === null ? '—' : (l - p.v).toFixed(1) + ' dB'}</td>}</tr>; })}</tbody></table>}
      {data && data.f0 > 0 && <p className="hint">{T('Fréquence de commutation détectée', 'Detected switching frequency')} : <b>{si(data.f0, 'Hz')}</b></p>}
    </div></div>;
}
