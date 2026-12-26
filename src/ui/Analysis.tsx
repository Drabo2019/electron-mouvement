// Fenêtre d'analyse de la plaque d'essai : grand oscilloscope (curseurs, mesures, FFT), analyseur de spectre CEM, comparaison des supports, guide des équipements.
import Salon from './Salon';
import AnalysisFrame from './AnalysisFrame';
import type { Lang } from '../i18n';
import { useMemo, useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Size, Sub } from '../core/breadboard';
import { LIMITS, SUBS, report, si } from '../core/emc';
import type { ProbeId } from '../core/probes';
import type { AccId } from '../core/saacc';
import type { MathOp } from '../core/scope';
import ScopeTab from './ScopePanel';
import SaTab from './SaPanel';
import Probes from './Probes';
import { GEAR, TIERS, TIPS, type Tier } from '../core/emcgear';
import type { Gen } from '../sim/capture';
import { emcData, type EmcData } from '../core/emcdata';
import type { Netlist } from '../sim/netlist';
import { pick as tx, bt } from './bt';
import type { DmmMode, Trace } from './Instruments';
import SignalTab from './Signal';
import ThermalTab, { type Heat } from './Thermal';
import type { PalId } from '../core/thermal';

export interface Bench {
  ipos?: Record<string, [number, number]>; ilim?: number; psu?: boolean; dmm?: boolean; scope?: boolean; gen?: boolean; gpts?: boolean; sa?: boolean; map?: boolean; red?: string; black?: string; ch1?: string; ch2?: string; tdiv?: number;
  size?: Size; sub?: Sub; dmode?: DmmMode; v1?: number; v2?: number; x1?: boolean; x2?: boolean; cp1?: 'dc' | 'ac' | 'gnd'; cp2?: 'dc' | 'ac' | 'gnd'; trig?: 'auto' | 'ch1' | 'ch2' | 'off'; tlev?: number;
  tmode?: 'auto' | 'norm'; slope?: 'rise' | 'fall'; hpos?: number; p1?: number; p2?: number; inv1?: boolean; inv2?: boolean; off1?: boolean; off2?: boolean; math?: MathOp; disp?: 'yt' | 'xy' | 'fft'; cur?: 't' | 'v'; // oscilloscope
  pout?: boolean; gout?: boolean; g50?: boolean; gduty?: number; // alimentation et générateur
  att?: number; pre?: boolean; dcb?: boolean; dist?: 3 | 10; clamp2?: boolean; // accessoires de l'analyseur
  wave?: Gen['wave']; gf?: number; gamp?: number; goff?: number; genHole?: string; tr?: number; src?: AccId; probe?: ProbeId; ph?: number; pmode?: 'em' | 'imm'; pf?: number; fi?: number; lim?: string; rbw?: number; det?: 'pk' | 'qp' | 'av'; fmin?: number; fmax?: number; nf?: [number, number]; mapn?: number;
  ir?: boolean; irov?: boolean; ta?: number; air?: 'still' | 'fan' | 'box'; tsec?: number; cam?: string; zoom?: number; ceps?: number; pal?: PalId; rlo?: number; rhi?: number; alarm?: number; spot?: [number, number]; // caméra thermique
}
export type ScopeData = { t: number[]; tr: (Trace & { zero: 'mid' | 'low' })[]; raw: (number[] | null)[]; trig?: { ch: number; level: number }; err: string; status: string };
export type ScopeCtl = { run: () => void; single: () => void; auto: () => void };

// ─── Analyse du régime périodique : le circuit tourne assez longtemps pour qu'on y lise fréquence et courants ───
export type { EmcData };
export function useEmc(circuit: Circuit, nl: Netlist | null, genF: number | undefined, enabled: boolean): EmcData | null {
  return useMemo(() => enabled && nl ? emcData(circuit, nl, genF) : null, [circuit, nl, genF, enabled]);
}

export const col = { bb: '#e0a030', cu: '#3fb8c0' } as const;
export const lg = (v: number, a: number, b: number, w: number) => (Math.log(v / a) / Math.log(b / a)) * w;
export const Axis = ({ x0, y0, w, h, fa, fb, ya, yb, unit }: { x0: number; y0: number; w: number; h: number; fa: number; fb: number; ya: number; yb: number; unit: string }) => {
  const dec: number[] = []; for (let e = Math.floor(Math.log10(fa)); e <= Math.ceil(Math.log10(fb)); e++) for (const m of [1, 2, 5]) { const f = m * Math.pow(10, e); if (f >= fa && f <= fb) dec.push(f); }
  return <g fontSize={13} fill="#9aa3b2" fontFamily="ui-monospace,Consolas,monospace"><rect x={x0} y={y0} width={w} height={h} fill="#071016" stroke="#24475a" />
    {dec.map(f => <g key={f}><path d={`M${x0 + lg(f, fa, fb, w)} ${y0}V${y0 + h}`} stroke="#24475a" opacity={String(f)[0] === '1' ? 0.9 : 0.35} />{String(f)[0] !== '2' && <text x={x0 + lg(f, fa, fb, w)} y={y0 + h + 16} textAnchor="middle">{si(f, 'Hz')}</text>}</g>)}
    {Array.from({ length: 10 }, (_, i) => { const v = ya + (yb - ya) * i / 9; const yy = y0 + h - (h * i) / 9; return <g key={i}><path d={`M${x0} ${yy}H${x0 + w}`} stroke="#24475a" opacity={0.5} /><text x={x0 - 6} y={yy + 4} textAnchor="end">{Math.round(v)}</text></g>; })}
    <text x={x0} y={y0 - 6}>{unit}</text></g>;
};

export default function Analysis({ lang, circuit, B, setB, sc, ctl, emc, nl, tab, setTab, onClose, pick, on, heat, onProp }: { lang: string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; sc: ScopeData; ctl: ScopeCtl; emc: EmcData | null; nl: Netlist | null; tab: string; setTab: (t: string) => void; onClose: () => void; pick: () => void; on: boolean; heat: Heat | null; onProp: (id: number, k: string, v: string) => void }) {
  const T = (a: string, b: string) => tx(lang, a, b);
  const sub: Sub = B.sub ?? 'bb';
  const [aim, setAim] = useState(0);
  const tabs = [['scope', T('📈 Oscilloscope', '📈 Oscilloscope')], ['sa', T('📡 Analyseur CEM', '📡 EMC analyzer')], ['nf', T('🧲 Sondes', '🧲 Probes')], ['sig', T('🎛 Signal & bus', '🎛 Signal & bus')], ['ir', T('🌡 Caméra thermique', '🌡 Thermal camera')], ['par', T('⚖ Parasites', '⚖ Parasitics')], ['gear', T('🧰 Équipements', '🧰 Equipment')]] as const;
  const here = tabs.find(x => x[0] === tab);
  return <AnalysisFrame T={T} tabs={tabs} tab={tab} setTab={setTab} onClose={onClose} dockRequest={aim}
    help={here && <Salon key={tab} id={here[0]} name={here[1]} lang={lang as Lang} start />}>
    {tab === 'scope' && <ScopeTab T={T} B={B} setB={setB} sc={sc} ctl={ctl} />}
    {tab === 'sa' && <SaTab T={T} circuit={circuit} B={B} setB={setB} emc={emc} sub={sub} pick={() => { setAim(aim + 1); pick(); }} nl={nl} />}
    {tab === 'nf' && <Probes T={T} circuit={circuit} B={B} setB={setB} emc={emc} nl={nl} sub={sub} toSpectrum={() => { setB({ src: 'nf', lim: undefined, fmin: 1e6, fmax: 100e6 }); setTab('sa'); }} />}
    {tab === 'sig' && <SignalTab T={T} lang={lang} circuit={circuit} B={B} setB={setB} nl={nl} on={on} />}
    {tab === 'ir' && <ThermalTab T={T} lang={lang} B={B} setB={setB} heat={heat} on={on} circuit={circuit} onProp={onProp} />}
    {tab === 'par' && <ParTab T={T} circuit={circuit} B={B} setB={setB} sub={sub} />}
    {tab === 'gear' && <GearTab T={T} lang={lang} />}
  </AnalysisFrame>;
}

function Num({ label, value, set, step, min, unit }: { label: string; value: number; set: (v: number) => void; step?: number; min?: number; unit?: string }) {
  return <label className="anal-f">{label}<span><input type="number" value={value} step={step} min={min} onChange={e => { const v = +e.target.value; if (isFinite(v)) set(v); }} />{unit}</span></label>;
}

// ─── Parasites : plaque à bandes contre plaque cuivrée ───
function ParTab({ T, circuit, B, setB, sub }: { T: (a: string, b: string) => string; circuit: Circuit; B: Bench; setB: (q: Partial<Bench>) => void; sub: Sub }) {
  const R = useMemo(() => (['bb', 'cu'] as const).map(s => report(circuit, s)), [circuit, B.size]); const W = 560, H = 300, X0 = 50, Y0 = 14, PW = 490, PH = 240;
  const zy = (z: number) => Y0 + PH - Math.max(0, Math.min(1, (Math.log10(Math.max(z, 1e-2)) + 2) / 5)) * PH;
  const rows: [string, (r: typeof R[0]) => string][] = [
    [T('Contacts à ressort / pinces', 'Spring contacts / clips'), r => `${r.contacts}`], [T('Résistance de contact (par maille)', 'Contact resistance (per path)'), r => si(SUBS[r.sub].rc, 'Ω')],
    [T('Fil de liaison moyen', 'Average jumper'), r => r.wires ? `${r.wireMm.toFixed(0)} mm · ${r.wireL.toFixed(0)} nH` : '—'], [T('Capacité entre bandes voisines (total)', 'Neighbouring-strip capacitance (total)'), r => `${r.cStrips.toFixed(1)} pF`],
    [T('Boucle de découplage', 'Decoupling loop'), r => `${r.loopL.toFixed(1)} nH`], [T('Résonance (découplage)', 'Resonance (decoupling)'), r => r.fsr ? si(r.fsr, 'Hz') : '—'], [T('Impédance de l\'alimentation à 100 MHz', 'Supply impedance at 100 MHz'), r => si(r.z100, 'Ω')]];
  return <div className="anal-grid">
    <div style={{ minWidth: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="anal-svg" role="img" aria-label={T('Impédance de l\'alimentation selon la fréquence', 'Supply impedance versus frequency')}>
        <rect width={W} height={H} fill="#0a0c0f" rx={12} /><Axis x0={X0} y0={Y0} w={PW} h={PH} fa={1e5} fb={1e9} ya={-2} yb={3} unit="log₁₀ Ω" />
        {R.map(r => <polyline key={r.sub} fill="none" stroke={col[r.sub]} strokeWidth={r.sub === sub ? 3.4 : 1.8} opacity={r.sub === sub ? 1 : 0.6} points={r.zCurve.map(p => `${X0 + lg(p.f, 1e5, 1e9, PW)},${zy(p.z)}`).join(' ')} />)}
        <g fontSize={13} fontFamily="monospace"><text x={X0 + 10} y={Y0 + 20} fill={col.bb}>━ {T('plaque à bandes', 'strip breadboard')}</text><text x={X0 + 10} y={Y0 + 38} fill={col.cu}>━ {T('plaque cuivrée', 'copper board')}</text></g>
      </svg>
      <p className="hint">{T('Impédance vue par le circuit : plus la courbe est basse, mieux l\'alimentation est « tenue ». La remontée à droite du creux est la boucle (inductance) de câblage.', 'Impedance seen by the circuit: the lower the curve, the stiffer the supply. The rise to the right of the dip is the wiring loop (inductance).')}</p>
    </div>
    <div className="anal-side">
      <div className="seg" role="group" aria-label={T('Support', 'Support')}><button aria-pressed={sub === 'bb'} onClick={() => setB({ sub: 'bb' })}>{T('À bandes', 'Strip')}</button><button aria-pressed={sub === 'cu'} onClick={() => setB({ sub: 'cu' })}>{T('Cuivrée', 'Copper')}</button></div>
      <table className="anal-t"><thead><tr><th /><th style={{ color: col.bb }}>{T('Bandes', 'Strip')}</th><th style={{ color: col.cu }}>{T('Cuivre', 'Copper')}</th></tr></thead><tbody>{rows.map(([n, f]) => <tr key={n}><th>{n}</th><td>{f(R[0])}</td><td>{f(R[1])}</td></tr>)}</tbody></table>
      <ul className="anal-tips">{TIPS.map((t, i) => <li key={i}>{T(t.fr, t.en)}</li>)}</ul>
    </div></div>;
}

// ─── Guide des équipements ───
function GearTab({ T, lang }: { T: (a: string, b: string) => string; lang: string }) {
  const [tier, setTier] = useState<Tier | ''>(''); const L = (o: { fr: string; en: string }) => tx(lang, o.fr, o.en);
  return <div><div className="seg" style={{ marginBottom: 8 }}>{(['', 'start', 'pro', 'lab'] as const).map(k => <button key={k} aria-pressed={tier === k} onClick={() => setTier(k)}>{k ? L(TIERS[k]) : T('Tous', 'All')}</button>)}</div>
    <div className="anal-gear">{GEAR.filter(g => !tier || g.tier === tier).map(g => <details key={g.id} className="card"><summary><b>{g.icon} {L(g.name)}</b> <span className="hint">· {L(TIERS[g.tier])}{g.sim ? ' · ' + T('dans le simulateur', 'in the simulator') : ''}</span></summary>
      <p style={{ margin: '6px 0' }}>{L(g.role)}</p><p className="hint" style={{ margin: '2px 0' }}><b>{T('Références', 'Reference models')}</b> : {g.models}</p><p className="hint" style={{ margin: '2px 0' }}>{L(g.spec)}{g.std ? ` · ${g.std}` : ''}</p>
      <ol style={{ margin: '6px 0', paddingInlineStart: 20 }}>{g.how.en.map((h, i) => <li key={i}>{lang === 'fr' ? g.how.fr[i] : bt(lang, h)}</li>)}</ol><p style={{ margin: 0 }}>💡 {L(g.tip)}</p></details>)}</div>
    <p className="hint">{T('Caractéristiques indicatives : vérifiez toujours la fiche du constructeur et la norme applicable avant un achat ou un essai.', 'Indicative figures: always check the manufacturer datasheet and the applicable standard before buying or testing.')}</p></div>;
}
