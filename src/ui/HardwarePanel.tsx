import { useEffect, useMemo, useRef, useState } from 'react';
import type { Circuit } from '../core/circuit';
import type { Dict } from '../i18n';
import { compare, type Bridge } from '../hw/bridge';
import { Session } from '../hw/session';
import { BleBridge, DemoBridge, SerialBridge, WsBridge } from '../hw/transports';
import { simulate } from '../sim';
import { tr } from '../core/errLang';

type Kind = 'demo' | 'serial' | 'ble' | 'ws';
const COLORS = ['#19E3D1', '#FFD54A', '#FF8A4C', '#FF4D8D', '#8EA2FF', '#7CE38B'];

export default function HardwarePanel({ t, circuit }: { t: Dict; circuit: Circuit }) {
  const [kind, setKind] = useState<Kind>('demo'); const [baud, setBaud] = useState('115200'); const [url, setUrl] = useState('ws://192.168.4.1:81');
  const [, force] = useState(0); const [cmd, setCmd] = useState(''); const sess = useRef<Session | null>(null); const raf = useRef(0);
  const [twinCh, setTwinCh] = useState(''); const [twinPin, setTwinPin] = useState('');
  const supported = { serial: SerialBridge.supported(), ble: BleBridge.supported(), ws: true, demo: true } as const;
  useEffect(() => () => { sess.current?.disconnect(); cancelAnimationFrame(raf.current); }, []);

  const connect = async () => {
    await sess.current?.disconnect();
    const b: Bridge = kind === 'serial' ? new SerialBridge(+baud || 115200) : kind === 'ble' ? new BleBridge() : kind === 'ws' ? new WsBridge(url) : new DemoBridge();
    const s = new Session(b); s.onUpdate = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => force(n => n + 1)); };
    sess.current = s; await s.connect();
  };
  const s = sess.current; const chans = s ? [...s.channels] : [];
  const simV = useMemo(() => { try { return simulate(circuit).pinV; } catch { return {} as Record<string, number>; } }, [circuit]);
  const pins = Object.keys(simV).filter(k => !k.endsWith('.G'));
  const twin = s && twinCh && twinPin && s.latest(twinCh) !== undefined && simV[twinPin] !== undefined ? compare(s.latest(twinCh)!, simV[twinPin]) : null;
  const download = () => { if (!s) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s.csv()], { type: 'text/csv' })); a.download = 'mesures.csv'; a.click(); URL.revokeObjectURL(a.href); };
  const send = async () => { if (!cmd.trim() || !s) return; try { await s.send(cmd); setCmd(''); } catch (e) { s.error = (e as Error).message; force(n => n + 1); } };
  const pts = s?.samples.slice(-300) ?? [];

  return <>
    <div className="card"><p style={{ marginTop: 0 }}>{t.hw_intro}</p><p className="warn">{t.hw_safe}</p>
      <label>{t.hw_transport}</label>
      <select value={kind} onChange={e => setKind(e.target.value as Kind)}>
        <option value="demo">{t.hw_demo}</option><option value="serial">USB / Série</option><option value="ble">Bluetooth LE</option><option value="ws">WebSocket (Wi-Fi)</option></select>
      {!supported[kind] && <p className="err" role="alert">{kind === 'serial' ? t.hw_nosupport_serial : t.hw_nosupport_ble}</p>}
      {kind === 'serial' && <><label>{t.hw_baud}</label><input value={baud} inputMode="numeric" onChange={e => setBaud(e.target.value)} /></>}
      {kind === 'ws' && <><label>URL</label><input value={url} onChange={e => setUrl(e.target.value)} /></>}
      <div className="row" style={{ marginTop: 8 }}>
        <button className="p" disabled={!supported[kind]} onClick={connect}>{t.hw_connect}</button>
        {s?.open && <button onClick={() => s.disconnect()}>{t.hw_disconnect}</button>}
        <span style={{ color: s?.open ? 'var(--accent)' : 'var(--muted)' }}>{s?.open ? '● ' + t.hw_on : '○ ' + t.hw_off}</span></div>
      {s?.error && <p className="err" role="alert">{tr(s.error)}</p>}
    </div>
    {s && <>
      <div className="card"><svg viewBox="0 0 400 140" style={{ width: '100%', maxHeight: 240 }} role="img" aria-label={t.hw_plot}>
        {(() => { const all = chans.flatMap(c => pts.map(p => p.v[c]).filter(v => v !== undefined)); const mx = Math.max(...all, 1e-9), mn = Math.min(...all, 0); const X = (i: number) => 30 + i / Math.max(pts.length - 1, 1) * 360, Y = (v: number) => 120 - (v - mn) / (mx - mn || 1) * 100;
          return <><path d="M30 10V120H390" stroke="var(--muted)" fill="none" /><text x={2} y={14} fontSize={9} fill="var(--muted)">{+mx.toPrecision(3)}</text><text x={2} y={122} fontSize={9} fill="var(--muted)">{+mn.toPrecision(3)}</text>
            {chans.map((c, k) => <polyline key={c} fill="none" stroke={COLORS[k % COLORS.length]} strokeWidth={1.5} points={pts.map((p, i) => p.v[c] === undefined ? '' : `${X(i)},${Y(p.v[c])}`).filter(Boolean).join(' ')} />)}</>; })()}</svg>
        <div className="row">{chans.map((c, k) => <span key={c} style={{ color: COLORS[k % COLORS.length] }}>■ {c} = {s.latest(c)}</span>)}
          <button onClick={download} disabled={!s.samples.length}>{t.hw_csv}</button><button onClick={() => s.clear()}>{t.hw_clear}</button></div></div>
      <div className="card"><div style={{ maxHeight: 180, overflow: 'auto', fontFamily: 'ui-monospace,Consolas,monospace', fontSize: '.85rem' }} aria-live="off">
        {s.lines.slice(-60).map((l, i) => <div key={i} style={{ color: l.dir === 'tx' ? 'var(--spark)' : 'var(--text)' }}>{l.dir === 'tx' ? '→ ' : ''}{l.text}</div>)}</div>
        <div className="row" style={{ marginTop: 8 }}><input style={{ flex: 1 }} value={cmd} disabled={!s.open} placeholder={kind === 'demo' ? 'V=9' : ''} onChange={e => setCmd(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} /><button disabled={!s.open} onClick={send}>{t.ai_send}</button></div></div>
      <div className="card"><b>{t.hw_twin}</b><div className="row" style={{ marginTop: 6 }}>
        <select value={twinCh} onChange={e => setTwinCh(e.target.value)} style={{ width: 'auto' }}><option value="">{t.hw_channel}</option>{chans.map(c => <option key={c}>{c}</option>)}</select>
        <select value={twinPin} onChange={e => setTwinPin(e.target.value)} style={{ width: 'auto' }}><option value="">{t.hw_pin}</option>{pins.map(k => { const [id, pin] = k.split('.'); return <option key={k} value={k}>{circuit.parts.find(p => p.id === +id)?.label}.{pin}</option>; })}</select></div>
        {twin && <p role="status" style={{ color: twin.ok ? 'var(--accent)' : 'var(--err)' }}>{twin.ok ? '✓' : '✗'} {t.hw_measured} {s.latest(twinCh)} · {t.hw_simulated} {+simV[twinPin].toPrecision(4)} · Δ {+twin.delta.toPrecision(3)} ({twin.pct.toFixed(1)} %)</p>}</div>
    </>}
  </>;
}
