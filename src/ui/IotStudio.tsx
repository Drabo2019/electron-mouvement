// Studio IoT : le système entier sur une page. Un diagramme (capteurs → carte → radio → nuage → analyse) qui contrôle la conception,
// gère les bibliothèques, calcule l'énergie, suit une mesure de bout en bout et écrit le squelette du firmware.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../i18n';
import type { Circuit } from '../core/circuit';
import { addNode, archOf, def, direct, empty, fromCircuit, info, layout, link, mcus, node, paths, pinsFor, protos, removeLink, removeNode, rename, setLink, setProps, usesPin, withArch, mcuEnd, NH, NW, PAD, GX, type ALink, type ANode, type Arch } from '../iot/arch';
import { KINDS, LANE, MCU_KEYS, partName, mcuName, partsOf, type Kind } from '../iot/catalog';
import { check, worst, type Finding } from '../iot/check';
import { contract, firmware, mermaid } from '../iot/gen';
import { LENSES, budget, cost, linkStat, rateOf, total, trace, type Lens } from '../iot/lens';
import { arduinoCli, flashKb, listOf, platformio, resolve, search, LIBS } from '../iot/libs';
import { SIGNALS, anomalies, series, signalOf, summarize, threshold, upstream } from '../iot/analytics';
import { example } from '../iot/example';
import { toSimulator } from '../iot/sim';
import { GUIDE } from '../iot/guide';
import { localArgs, nfOf } from '../iot/num';
import { protoName, text } from '../iot/text';
import { BOARDS } from '../core/boards';

const RATES = [1, 2, 6, 12, 30, 60, 120, 360, 720, 1800, 3600];
const near = (r: number) => RATES.reduce((b, x, i) => Math.abs(x - r) < Math.abs(RATES[b] - r) ? i : b, 0);
const save = (name: string, data: BlobPart, type = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
const bytes = (n: number, u: string[], nf: ReturnType<typeof nfOf>) => n >= 1e6 ? nf(n / 1e6, 1) + ' ' + u[2] : n >= 1e3 ? nf(n / 1e3, 1) + ' ' + u[1] : nf(Math.round(n)) + ' ' + u[0];
const short = (s: string, n = 26) => s.length > n ? s.slice(0, n - 1) + '…' : s;
const modelName = (n: ANode) => n.kind === 'mcu' ? mcuName(n.type) : partName(n.type);
type Sel = { t: 'n' | 'l'; id: string } | null;
type Tab = 'props' | 'checks' | 'libs' | 'trace' | 'code' | 'analysis';

interface Ctx { arch: Arch; x: ReturnType<typeof text>; update: (a: Arch) => void; setSel: (s: Sel) => void; from?: string; setFrom: (s?: string) => void; selNode?: ANode; selLink?: ALink; findings: Finding[]; setTab: (t: Tab) => void; simulate: (m: ANode) => void; nf: ReturnType<typeof nfOf> }

export default function IotStudio({ lang, circuit, setCircuit, onSimulate, go }: { lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void; onSimulate: (c: Circuit) => void; go: (tab: 'view' | 'boards' | 'projects' | 'hw') => void }) {
  const x = text(lang);
  const nf = useMemo(() => nfOf(lang), [lang]);
  const arch = useMemo(() => archOf(circuit), [circuit.arch]);
  const update = (a: Arch) => setCircuit(withArch(circuit, a));
  const [lens, setLens] = useState<Lens>('risk'); const [sel, setSel] = useState<Sel>(null); const [tab, setTab] = useState<Tab>('props');
  const [from, setFrom] = useState<string>(); const [msg, setMsg] = useState('');
  const [wire, setWire] = useState(false); const [drag, setDrag] = useState<{ id: string; x: number; y: number; over?: string }>();
  const [kind, setKind] = useState<Kind>('sensor'); const [type, setType] = useState('bme280');
  const svg = useRef<SVGSVGElement>(null);
  const findings = useMemo(() => check(arch), [arch]);
  const lay = useMemo(() => layout(arch), [arch]);
  useEffect(() => { const on = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFrom(undefined); setMsg(''); setDrag(undefined); setWire(false); } }; addEventListener('keydown', on); return () => removeEventListener('keydown', on); }, []);
  const kinds = (k: Kind) => k === 'mcu' ? MCU_KEYS : partsOf(k);
  const nameOf = (k: Kind, t: string) => k === 'mcu' ? mcuName(t) : partName(t);
  const pickKind = (k: Kind) => { setKind(k); setType(kinds(k)[0]); };
  const selNode = sel?.t === 'n' ? node(arch, sel.id) : undefined; const selLink = sel?.t === 'l' ? arch.links.find(l => l.id === sel.id) : undefined;
  const guard = (go: () => void) => { if (arch.nodes.length && !confirm(x.replaceAsk)) return; go(); };
  const laneX = (k: number) => PAD + lay.lanes.indexOf(k) * (NW + GX);
  const lastNode = (a: Arch) => a.nodes[a.nodes.length - 1].id;

  const simulate = (m: ANode) => {
    const r = toSimulator(arch, m, circuit); if ('error' in r) { setMsg(x.simNoSim); return; }
    setMsg(''); onSimulate({ ...r.circuit, title: `${x.title} : ${m.name}`, simNote: x.simNotes(r.notes), arch });
  };
  const c: Ctx = { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, simulate, nf };

  // ── décor des liaisons et des nœuds selon la lentille
  const linkText = (l: ALink) => {
    if (l.proto === 'power') return '⚡';
    const s = linkStat(arch, l); const base = protoName[l.proto] + (l.pin ? ' ' + l.pin : '');
    return lens === 'data' ? `${base} · ${bytes(s.bytesDay, x.byteU, nf)}/${x.dayU}` : lens === 'energy' && s.mj ? `${base} · ${nf(s.mj, 0)} mJ` : lens === 'latency' ? `${base} · ${s.ms < 1 ? '<1' : Math.round(s.ms)} ms` : base;
  };
  const nodeSub = (n: ANode) => {
    if (lens === 'energy' && n.kind === 'mcu') { const b = budget(arch, n); return b.days === Infinity ? (b.battery ? '∞' : 'USB') + ` · ${nf(b.avgMa, 2)} mA` : `${nf(b.days, 0)} ${x.days.split(' ')[0]} · ${nf(b.avgMa, 2)} mA`; }
    if (lens === 'cost') return `${n.kind === 'mcu' ? info(n)?.eur ?? 0 : def(n)?.eur ?? 0} €${n.kind === 'cloud' ? '/' + x.monthU : ''}`;
    if (lens === 'risk') { const f = findings.filter(y => y.node === n.id); return `${f.length ? f.length + ' ⚠' : '✓'} · ${short(modelName(n), 20)}`; }
    return short(modelName(n), 28);
  };

  // ── actions
  const add = () => { const a = addNode(arch, kind, type); update(a); setSel({ t: 'n', id: lastNode(a) }); setTab('props'); };
  const tryLink = (p: string, q: string) => { const r = link(arch, p, q); if (r.error) { setMsg(x.err[r.error] ?? r.error); return; } update(r.arch); setMsg(''); setSel({ t: 'l', id: r.arch.links[r.arch.links.length - 1].id }); };
  const click = (id: string) => { if (from && from !== id) { tryLink(from, id); setFrom(undefined); } else { setFrom(undefined); setSel({ t: 'n', id }); setMsg(''); } };
  // glisser-déposer : en mode « relier », tirer d'un composant vers un autre
  const at = (e: React.PointerEvent) => { const s = svg.current!, m = s.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y, over: (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-id]') as SVGElement | null)?.dataset.id }; };
  const dragEnd = (e: React.PointerEvent) => { if (!drag) return; const o = at(e).over; if (o && o !== drag.id) tryLink(drag.id, o); setDrag(undefined); };
  const exportSvg = () => { const s = svg.current; if (!s) return; const c = s.cloneNode(true) as SVGSVGElement; c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', String(lay.w)); c.setAttribute('height', String(lay.h)); c.insertAdjacentHTML('afterbegin', `<style>${SVG_CSS}</style><rect width="100%" height="100%" fill="#fff"/>`); save((circuit.title || 'systeme') + '.svg', c.outerHTML, 'image/svg+xml'); };

  // ── lecture du bandeau
  const kpi = useMemo(() => {
    const ms = mcus(arch); const month = ms.reduce((s, m) => s + rateOf(m) * 24 * 30, 0);
    const up = arch.links.filter(l => mcuEnd(arch, l) && node(arch, l.from)?.kind === 'mcu' && !['actuator', 'mcu'].includes(node(arch, l.to)!.kind) && l.proto !== 'power').reduce((s, l) => s + linkStat(arch, l).bytesDay * 30, 0);
    let slow = 0; for (const n of arch.nodes.filter(y => y.kind === 'sensor')) for (const p of paths(arch, n.id)) slow = Math.max(slow, total(trace(arch, n.id, p)).ms);
    const c = cost(arch);
    return { month, up, slow, c, err: findings.filter(f => f.level === 'error').length, warn: findings.filter(f => f.level === 'warn').length };
  }, [arch, findings]);

  const diagram = <div className="iot-canvas">
    {!arch.nodes.length ? <p className="hint" style={{ padding: 16 }}>{x.empty}</p> :
      <svg ref={svg} viewBox={`0 0 ${lay.w} ${lay.h}`} role="img" aria-label={x.diagram} style={{ minWidth: lay.w, width: '100%' }} onPointerMove={e => drag && setDrag({ ...drag, ...at(e) })} onPointerUp={dragEnd} onPointerCancel={() => setDrag(undefined)}>
        <defs><marker id="iot-ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="context-stroke" /></marker></defs>
        {lay.lanes.map(k => <text key={k} className="iot-lane" x={laneX(k)} y={PAD + 8}>{KINDS.filter(y => LANE[y] === k).map(y => x.kind[y]).join(' · ')}</text>)}
        {arch.links.map(l => {
          const f = lay.pos[l.from], t = lay.pos[l.to]; if (!f || !t) return null;
          const same = f[0] === t[0], x1 = f[0] + NW, y1 = f[1] + NH / 2, x2 = same ? t[0] + NW : t[0], y2 = t[1] + NH / 2, k = Math.max(30, Math.abs(x2 - x1) / 2);
          const d = same ? `M${x1} ${y1}C${x1 + 46} ${y1} ${x1 + 46} ${y2} ${x2} ${y2}` : `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`;
          const mx = same ? x1 + 35 : (x1 + x2) / 2, my = (y1 + y2) / 2; const bad = lens === 'risk' && findings.some(y => y.link === l.id);
          return <g key={l.id} className={`iot-link p-${l.proto} ${sel?.t === 'l' && sel.id === l.id ? 'sel' : ''} ${bad ? 'bad' : ''}`} onClick={() => { setSel({ t: 'l', id: l.id }); setFrom(undefined); }}>
            <path d={d} className="hit" /><path d={d} className="ln" markerEnd="url(#iot-ar)" /><text x={mx} y={my - 4} textAnchor="middle" className="lbl">{linkText(l)}</text></g>;
        })}
        {arch.nodes.map(n => { const p = lay.pos[n.id]; const sev = lens === 'risk' ? worst(findings, n.id) : undefined;
          return <g key={n.id} transform={`translate(${p[0]} ${p[1]})`} className={`iot-node k-${n.kind} ${sev ? 'sev-' + sev : ''} ${sel?.t === 'n' && sel.id === n.id ? 'sel' : ''} ${from === n.id || drag?.id === n.id ? 'src' : ''} ${drag?.over === n.id && drag.over !== drag.id ? 'tgt' : ''}`} data-id={n.id} style={wire ? { touchAction: 'none' } : undefined} onPointerDown={e => { if (wire && e.button === 0) { e.preventDefault(); setSel({ t: 'n', id: n.id }); setDrag({ id: n.id, ...at(e) }); } }} onClick={() => click(n.id)} tabIndex={0} role="button" aria-label={n.name}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(n.id); } }}>
            <title>{modelName(n)}</title><rect width={NW} height={NH} rx="10" /><text x="10" y="21" className="n1">{short(n.name, 18)}</text><text x="10" y="39" className="n2">{nodeSub(n)}</text></g>; })}
        {drag && lay.pos[drag.id] && <path className="iot-rubber" d={`M${lay.pos[drag.id][0] + NW} ${lay.pos[drag.id][1] + NH / 2}L${drag.x} ${drag.y}`} markerEnd="url(#iot-ar)" />}
      </svg>}
  </div>;

  const strip = <div className="iot-kpi" role="status"><span>{x.lensHelp[lens]}</span>
    {lens === 'data' && <><b>{bytes(kpi.up, x.byteU, nf)}</b> {x.kpi.data} · <b>{nf(kpi.month)}</b> {x.kpi.msgs}</>}
    {lens === 'energy' && mcus(arch).map(m => { const b = budget(arch, m); return <span key={m.id} className="chip">{m.name} : <b>{b.days === Infinity ? (b.battery ? '∞' : 'USB') : nf(b.days, 0) + ' ' + x.dayU}</b></span>; })}
    {lens === 'latency' && <>{x.kpi.slow} : <b>{Math.round(kpi.slow)} ms</b></>}
    {lens === 'risk' && <><b className={kpi.err ? 'bad' : ''}>{kpi.err}</b> {x.kpi.errors(kpi.err)} · <b>{kpi.warn}</b> {x.kpi.warns(kpi.warn)}</>}
    {lens === 'cost' && <>{x.kpi.bom} : <b>{nf(kpi.c.bom, 0)} €</b> · <b>{nf(kpi.c.monthly, 2)} €</b> {x.kpi.month}</>}
  </div>;

  return <div className="iot">
    <section className="card">
      <h2 style={{ margin: '0 0 4px' }}>{x.title}</h2><p className="hint" style={{ margin: 0 }}>{x.intro}</p>
      <details className="iot-guide"><summary>❓ {GUIDE[lang].title}</summary>
        <ol>{GUIDE[lang].steps.map((st, i) => <li key={i}>{st}</li>)}</ol>
        <h3>{GUIDE[lang].linksTitle}</h3>
        <ul>{GUIDE[lang].links.map(l => <li key={l.tab}><button onClick={() => go(l.tab)}>{l.name} ↗</button> {l.text}</li>)}</ul></details>
    </section>
    <div className="iot-bar">
      <button onClick={() => update(fromCircuit(circuit, arch))}>⇩ {x.fromCircuit}</button>
      <button onClick={() => guard(() => update(example()))}>★ {x.example}</button>
      <span className="gap" />
      <select aria-label={x.kind[kind]} value={kind} onChange={e => pickKind(e.target.value as Kind)}>{KINDS.map(k => <option key={k} value={k}>{x.kind[k]}</option>)}</select>
      <select aria-label={x.type} value={type} onChange={e => setType(e.target.value)}>{kinds(kind).map(k => <option key={k} value={k}>{short(nameOf(kind, k), 44)}</option>)}</select>
      <button className="p" onClick={add}>＋ {x.add}</button>
    </div>
    <div className="iot-bar">
      <div className="seg" role="group" aria-label="lens">{LENSES.map(l => <button key={l} aria-pressed={lens === l} onClick={() => setLens(l)}>{x.lens[l]}</button>)}</div>
      <span className="gap" />
      <button aria-pressed={wire} onClick={() => { setWire(!wire); setFrom(undefined); }} title={x.wireHelp}>✥ {x.wire}</button>
      <button onClick={exportSvg} disabled={!arch.nodes.length}>⬇ {x.exportSvg}</button>
      <button onClick={() => update({ ...empty() })} disabled={!arch.nodes.length}>{x.clear}</button>
    </div>
    {strip}
    {(from || msg || wire) && <p className={msg ? 'err' : 'hint'} role="status">{msg ? msg : from ? '🔗 ' + x.linking : x.wireHelp}</p>}
    <div className="iot-main">
      {diagram}
      <aside className="card iot-side">
        <div className="seg iot-tabs" role="tablist">{(Object.keys(x.tabs) as Tab[]).map(k => <button key={k} role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{x.tabs[k]}{k === 'checks' && findings.length ? ` (${findings.length})` : ''}</button>)}</div>
        {tab === 'props' && <Props c={c} />}
        {tab === 'checks' && <Checks c={c} />}
        {tab === 'libs' && <Libs c={c} />}
        {tab === 'trace' && <Trace c={c} />}
        {tab === 'code' && <Code c={c} />}
        {tab === 'analysis' && <Analysis c={c} />}
        <p className="hint" style={{ marginBottom: 0 }}>{x.savedIn}</p>
      </aside>
    </div>
  </div>;
}

// ── onglet : propriétés d'un composant ou d'une liaison
function Props({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  if (selLink) {
    const l = selLink, f = node(arch, l.from)!, t = node(arch, l.to)!, m = mcuEnd(arch, l); const ps = protos(arch, l.from, l.to);
    const pinned = m && usesPin(l.proto) && (f.kind === 'sensor' || t.kind === 'actuator');
    return <div className="iot-form">
      <p><b>{f.name}</b> → <b>{t.name}</b></p>
      <label>{x.proto}<select value={l.proto} onChange={e => update(setLink(arch, l.id, { proto: e.target.value as ALink['proto'], pin: undefined }))}>{[...new Set([l.proto, ...ps])].map(p => <option key={p} value={p}>{protoName[p]}</option>)}</select></label>
      {pinned && <label>{x.pin}<select value={l.pin ?? ''} onChange={e => update(setLink(arch, l.id, { pin: e.target.value }))}>{[...new Set([l.pin ?? '', ...pinsFor(m!, l.proto)])].map(p => <option key={p} value={p}>{p || '—'}</option>)}</select></label>}
      {(l.proto === 'mqtt' || l.proto === 'http') && <label className="chk"><input type="checkbox" checked={l.tls !== false} onChange={e => update(setLink(arch, l.id, { tls: e.target.checked }))} /> {x.tls}</label>}
      <FindingsFor c={c} link={l.id} />
      <button onClick={() => { update(removeLink(arch, l.id)); setSel(null); }}>🗑 {x.unlink}</button>
    </div>;
  }
  if (!selNode) return <p className="hint">{x.pick}</p>;
  const n = selNode, d = def(n), links = arch.links.filter(l => l.from === n.id || l.to === n.id);
  const shifterUseful = !!d && n.kind !== 'circuit' && (d.logic > 3.6 || d.vmax <= 3.6);
  return <div className="iot-form">
    <label>{x.rename}<input value={n.name} onChange={e => update(rename(arch, n.id, e.target.value))} /></label>
    <p className="note">{x.type} : {modelName(n)}{n.kind === 'mcu' && info(n) ? ` · ${info(n).arch}` : ''}</p>
    {n.kind === 'mcu' && <>
      <label>{x.rate} : <b>{rateOf(n)}</b><input type="range" min={0} max={RATES.length - 1} value={near(rateOf(n))} onChange={e => update(setProps(arch, n.id, { rate: String(RATES[+e.target.value]) }))} /></label>
      <label>{x.power}<select value={n.props.power ?? 'usb'} onChange={e => update(setProps(arch, n.id, { power: e.target.value }))}><option value="usb">{x.usb}</option><option value="battery">{x.battery}</option></select></label>
      {n.props.power === 'battery' && <label>{x.mah}<input type="number" min={50} step={100} value={n.props.mah ?? '2000'} onChange={e => update(setProps(arch, n.id, { mah: e.target.value }))} /></label>}
      <BudgetLine c={c} n={n} />
    </>}
    {d?.addr && <label>{x.addr}<select value={n.props.addr ?? d.addr[0]} onChange={e => update(setProps(arch, n.id, { addr: e.target.value }))}>{d.addr.map(a => <option key={a}>{a}</option>)}</select></label>}
    {shifterUseful && <label className="chk"><input type="checkbox" checked={n.props.shifter === '1'} onChange={e => update(setProps(arch, n.id, { shifter: e.target.checked ? '1' : '' }))} /> {x.shifter}</label>}
    <FindingsFor c={c} node={n.id} />
    <div className="row"><button aria-pressed={from === n.id} onClick={() => setFrom(from === n.id ? undefined : n.id)}>🔗 {x.link}</button><button onClick={() => { update(removeNode(arch, n.id)); setSel(null); }}>🗑 {x.del}</button></div>
    <ul className="iot-links">{links.map(l => { const o = node(arch, l.from === n.id ? l.to : l.from)!; return <li key={l.id}><button onClick={() => setSel({ t: 'l', id: l.id })}>{l.from === n.id ? '→' : '←'} {o.name} · {protoName[l.proto]}{l.pin ? ' ' + l.pin : ''}</button></li>; })}</ul>
    {arch.nodes.filter(o => o.id !== n.id && direct(arch, n.id, o.id)).length === 0 && <p className="hint">—</p>}
  </div>;
}
function BudgetLine({ c, n }: { c: Ctx; n: ANode }) { const { arch, x, nf } = c; const b = budget(arch, n); return <p className="note">{nf(b.cycleMj, 0)} mJ / {x.perHour.split(' ')[0]} · {nf(b.avgMa, 2)} mA · {b.days === Infinity ? (b.battery ? x.solar : x.mains) : `${nf(b.days, 0)} ${x.days}`}</p>; }
function FindingsFor({ c, node: id, link: lid }: { c: Ctx; node?: string; link?: string }) { const { findings, x, nf } = c; const f = findings.filter(y => (id && y.node === id) || (lid && y.link === lid)); return <>{f.map((y, i) => <p key={i} className={y.level === 'error' ? 'err' : 'warn'}>{y.level === 'error' ? '✖ ' : y.level === 'warn' ? '⚠ ' : 'ℹ '}{x.finding[y.code]?.(localArgs(y.args, nf)) ?? y.code}</p>)}</>; }

// ── onglet : contrôles
function Checks({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  const order = { error: 0, warn: 1, info: 2 }; const list = [...findings].sort((p, q) => order[p.level] - order[q.level]);
  if (!list.length) return <p className="ok">✓ {arch.nodes.length ? '0' : '—'}</p>;
  return <ul className="iot-finds">{list.map((f: Finding, i) => <li key={i} className={f.level}><button onClick={() => { if (f.link) setSel({ t: 'l', id: f.link }); else if (f.node) setSel({ t: 'n', id: f.node }); setTab('props'); }}>{f.level === 'error' ? '✖' : f.level === 'warn' ? '⚠' : 'ℹ'} {x.finding[f.code]?.(localArgs(f.args, nf)) ?? f.code}</button></li>)}</ul>;
}

// ── onglet : bibliothèques d'une carte
function Libs({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  const ms = mcus(arch); const [id, setId] = useState(selNode?.kind === 'mcu' ? selNode.id : ms[0]?.id); const [q, setQ] = useState('');
  const m = node(arch, id ?? '') ?? ms[0]; if (!m) return <p className="hint">{x.empty}</p>;
  const rows = resolve(arch, m), arc = info(m).arch, skipped = listOf(m, 'libSkip');
  const setList = (k: 'libAdd' | 'libSkip', v: string[]) => update(setProps(arch, m.id, { [k]: v.join(',') }));
  const cli = arduinoCli(arch, m), pio = platformio(arch, m);
  return <div>
    <label>{x.libFor}<select value={m.id} onChange={e => setId(e.target.value)}>{ms.map(y => <option key={y.id} value={y.id}>{y.name} · {BOARDS[y.type].name}</option>)}</select></label>
    <table className="iot-libs"><tbody>{rows.map(r => <tr key={r.id} className={r.status}>
      <td><b>{r.lib.name}</b> <small>{r.lib.core ? x.core : r.lib.ver}</small>{r.dep && <small> · {x.dep}</small>}{r.manual && <small> · {x.manual}</small>}<br /><small>{r.lib.about}{r.why.length ? ` — ${x.why} : ${r.why.slice(0, 3).join(', ')}` : ''}</small></td>
      <td>{r.status !== 'ok' && <span className="badge bad">{x.status[r.status]}{r.note ? ` (${r.note})` : ''}</span>}</td>
      <td>{!r.dep && <button onClick={() => r.manual ? setList('libAdd', listOf(m, 'libAdd').filter(y => y !== r.id)) : setList('libSkip', [...skipped, r.id])}>{x.skip}</button>}</td></tr>)}</tbody></table>
    <p className="note">{x.flash} : ~{flashKb(rows)} {x.byteU[1]}</p>
    {skipped.length > 0 && <p className="note">{x.skipped} : {skipped.map(s => <button key={s} onClick={() => setList('libSkip', skipped.filter(y => y !== s))}>{LIBS[s]?.name ?? s} ↺</button>)}</p>}
    <label>{x.addLib}<input value={q} placeholder={x.search} onChange={e => setQ(e.target.value)} /></label>
    {q.trim() && <ul className="iot-links">{search(q.trim(), arc).slice(0, 8).map(k => <li key={k}><button onClick={() => { setList('libAdd', [...new Set([...listOf(m, 'libAdd'), k])]); setQ(''); }}>＋ {LIBS[k].name} <small>{LIBS[k].about}</small></button></li>)}</ul>}
    <Out c={c} title={x.cli} body={cli} file={`install-${m.name}.sh`} /><Out c={c} title={x.pio} body={pio} file="platformio.ini" />
  </div>;
}
function Out({ c, title, body, file }: { c: Ctx; title: string; body: string; file: string }) {
  const { x } = c;
  const [ok, setOk] = useState(false);
  return <details><summary>{title}</summary><pre className="iot-pre">{body}</pre><div className="row"><button onClick={() => { navigator.clipboard?.writeText(body); setOk(true); setTimeout(() => setOk(false), 1200); }}>{ok ? '✓ ' + x.copied : x.copy}</button><button onClick={() => save(file, body)}>⬇ {x.download}</button></div></details>;
}

// ── onglet : la vie d'une mesure
function Trace({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  const sensors = arch.nodes.filter(n => n.kind === 'sensor' && paths(arch, n.id).length);
  const [sid, setSid] = useState(selNode?.kind === 'sensor' ? selNode.id : sensors[0]?.id); const [pi, setPi] = useState(0); const [rateIdx, setRateIdx] = useState<number | null>(null);
  const s = sensors.find(n => n.id === sid) ?? sensors[0];
  if (!s) return <p className="hint">{arch.nodes.some(n => n.kind === 'sensor') ? x.noPath : x.noSensor}</p>;
  const ps = paths(arch, s.id); const path = ps[Math.min(pi, ps.length - 1)]; const hops = trace(arch, s.id, path); const tot = total(hops);
  const maxMs = Math.max(1, ...hops.map(h => h.ms)), maxMj = Math.max(1e-9, ...hops.map(h => h.mj)); const slow = hops.reduce((a, b) => b.ms > a.ms ? b : a), hot = hops.reduce((a, b) => b.mj > a.mj ? b : a);
  const m = path.map(l => node(arch, l.from)).find(n => n?.kind === 'mcu'); const idx = rateIdx ?? (m ? near(rateOf(m)) : 0); const b = m ? budget(arch, m, RATES[idx]) : undefined;
  return <div>
    <label>{x.traceFrom}<select value={s.id} onChange={e => { setSid(e.target.value); setPi(0); }}>{sensors.map(n => <option key={n.id} value={n.id}>{n.name} · {short(partName(n.type), 24)}</option>)}</select></label>
    <label>{x.traceTo}<select value={pi} onChange={e => setPi(+e.target.value)}>{ps.map((p, i) => <option key={i} value={i}>{node(arch, p[p.length - 1].to)!.name} ({p.length})</option>)}</select></label>
    <ol className="iot-wf">{hops.map((h, i) => <li key={i} className={h.kind}><span className="nm">{h.name}</span><span className="bars"><i className="ms" style={{ width: Math.max(2, h.ms / maxMs * 100) + '%' }} /><i className="mj" style={{ width: h.mj ? Math.max(2, h.mj / maxMj * 100) + '%' : 0 }} /></span><span className="v">{h.ms < 1 ? '<1' : Math.round(h.ms)} {x.ms}{h.mj >= 0.05 ? ` · ${nf(h.mj, 1)} ${x.mj}` : ''} · {h.bytes} {x.byteU[0]}</span></li>)}</ol>
    <p><b>{x.total}</b> : {Math.round(tot.ms)} {x.ms} · {nf(tot.mj, 1)} {x.mj}<br /><small>{x.weakest} : {slow.name} · {x.costly} : {hot.name}</small></p>
    {m && b && <div className="card"><b>{x.whatIf}</b>
      <label>{x.rate} : <b>{RATES[idx]}</b><input type="range" min={0} max={RATES.length - 1} value={idx} onChange={e => setRateIdx(+e.target.value)} /></label>
      <p className="big">{b.days === Infinity ? (b.battery ? '∞ ' + x.solar : x.mains) : `${b.days < 10 ? nf(b.days, 1) : nf(b.days, 0)} ${x.days}`} <small>· {nf(b.avgMa, 2)} mA · {nf(b.cycleMj, 0)} mJ</small></p></div>}
  </div>;
}

// ── onglet : firmware, contrat, diagramme texte
function Code({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  const ms = mcus(arch); const [id, setId] = useState(selNode?.kind === 'mcu' ? selNode.id : ms[0]?.id); const m = node(arch, id ?? '') ?? ms[0];
  return <div>
    <label>{x.site}<input value={arch.site} onChange={e => update({ ...arch, site: e.target.value.replace(/[^\w/-]+/g, '') || 'site' })} /></label>
    {m ? <>
      <label>{x.libFor}<select value={m.id} onChange={e => setId(e.target.value)}>{ms.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}</select></label>
      <button className="p" onClick={() => c.simulate(m)}>▶ {x.sim}</button>
      {(() => { const f = firmware(arch, m); return <><Out c={c} title={x.code + ' (.ino)'} body={f.code} file={`${m.name}.ino`} /><p className="hint">{f.notes.includes('pic') ? x.picNote : x.fwNote}</p></>; })()}
    </> : <p className="hint">{x.empty}</p>}
    {arch.nodes.length > 0 && <><Out c={c} title={x.contract + ' (JSON)'} body={JSON.stringify(contract(arch), null, 2)} file="contrat.json" /><Out c={c} title={x.diagram + ' (' + x.exportMd + ')'} body={mermaid(arch)} file="systeme.mmd" /></>}
  </div>;
}

// ── onglet : flux simulé, règle, interprétation
function Analysis({ c }: { c: Ctx }) {
  const { arch, x, update, setSel, from, setFrom, selNode, selLink, findings, setTab, nf } = c;
  const list = arch.nodes.filter(n => n.kind === 'analytics'); const [id, setId] = useState(selNode?.kind === 'analytics' ? selNode.id : list[0]?.id); const [spike, setSpike] = useState(true);
  const a = list.find(n => n.id === id) ?? list[0];
  const src = a && upstream(arch, a.id); const kind = src ? signalOf(src.type) : 'temp'; const S = SIGNALS[kind];
  const xs = useMemo(() => series(kind, 288, 7, spike ? { at: 150, amp: (S.amp + S.noise * 12) * 1.8 } : undefined), [kind, spike]);
  if (!a) return <p className="hint">{x.pickAnalytics}</p>;
  const hi = +(a.props.hi ?? S.hi), lo = +(a.props.lo ?? S.lo), z = +(a.props.z ?? 3.5);
  const marks = a.type === 'anomaly' ? anomalies(xs, 30, z) : a.type === 'rule' || a.type === 'alert' ? threshold(xs, hi, lo).filter(e => e.on).map(e => e.i) : [];
  const mn = Math.min(...xs, lo), mx = Math.max(...xs, hi), W = 600, H = 150, X = (i: number) => i / (xs.length - 1) * W, Y = (v: number) => H - 8 - (v - mn) / (mx - mn || 1) * (H - 16);
  const sum = summarize(xs, marks.length, S.limit);
  return <div>
    <label>{x.tabs.analysis}<select value={a.id} onChange={e => setId(e.target.value)}>{list.map(n => <option key={n.id} value={n.id}>{n.name} · {short(partName(n.type), 28)}</option>)}</select></label>
    {!src && <p className="hint">{x.noSource}</p>}
    <svg viewBox={`0 0 ${W} ${H}`} className="iot-chart" role="img" aria-label={x.signal}>
      {(a.type === 'rule' || a.type === 'alert') && <><line x1="0" x2={W} y1={Y(hi)} y2={Y(hi)} className="th" /><line x1="0" x2={W} y1={Y(lo)} y2={Y(lo)} className="th lo" /></>}
      <polyline points={xs.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} className="sig" />
      {marks.map(i => <circle key={i} cx={X(i)} cy={Y(xs[i])} r="4" className="ev" />)}
    </svg>
    <p className="note">{x.signal} : {src ? src.name : '—'} ({S.unit}) · {x.events} : {marks.length}</p>
    {(a.type === 'rule' || a.type === 'alert') && <><label>{x.hi} : <b>{hi} {S.unit}</b><input type="range" min={Math.floor(mn)} max={Math.ceil(mx)} step={(mx - mn) / 100} value={hi} onChange={e => update(setProps(arch, a.id, { hi: e.target.value, lo: String(Math.min(lo, +e.target.value)) }))} /></label>
      <label>{x.lo} : <b>{lo} {S.unit}</b><input type="range" min={Math.floor(mn)} max={Math.ceil(mx)} step={(mx - mn) / 100} value={lo} onChange={e => update(setProps(arch, a.id, { lo: String(Math.min(+e.target.value, hi)) }))} /></label></>}
    {a.type === 'anomaly' && <label>{x.zlim} : <b>{z}</b><input type="range" min={2} max={6} step={0.5} value={z} onChange={e => update(setProps(arch, a.id, { z: e.target.value }))} /></label>}
    <label className="chk"><input type="checkbox" checked={spike} onChange={e => setSpike(e.target.checked)} /> {x.spike}</label>
    <p>{x.interpret(S.unit, sum, v => nf(v, 1))}</p>
  </div>;
}

// Feuille de style embarquée dans l'export SVG (les classes de l'écran n'existent plus hors de la page).
const SVG_CSS = `text{font:12px system-ui,sans-serif;fill:#1B1B2F}.n1{font-weight:700}.n2,.iot-lane,.lbl{fill:#5d5a73;font-size:11px}.iot-node rect{fill:#fff;stroke:#00897B;stroke-width:1.6}.k-mcu rect{fill:#e7f5f3}.k-cloud rect,.k-analytics rect{stroke:#E8531A}.k-gateway rect{stroke:#B77B00}.iot-link .ln{fill:none;stroke:#12804e;stroke-width:1.6}.iot-link .hit{display:none}.p-lora .ln,.p-wifi .ln,.p-mqtt .ln,.p-http .ln,.p-ble .ln,.p-cellular .ln{stroke:#E8531A}.p-power .ln{stroke-dasharray:4 3;stroke:#B77B00}`;
