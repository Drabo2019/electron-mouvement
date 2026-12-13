// Vue 3D du circuit imprimé (three.js, chargée à la demande) : carte percée, cuivre, vernis, sérigraphie, composants.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Circuit } from '../core/circuit';
import { envelope } from '../core/model3d';
import { buildBoard, type BoardScene } from './pcb3d/build';
import { Stage, type ViewName } from './pcb3d/stage';
import type { XT } from './xt';

const download = (name: string, data: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const VIEWS: ViewName[] = ['iso', 'top', 'bottom', 'front', 'right'];

export default function Pcb3D({ circuit, x }: { circuit: Circuit; x: XT }) {
  const host = useRef<HTMLDivElement>(null); const st = useRef<Stage | null>(null); const bs = useRef<BoardScene | null>(null); const first = useRef(true); const down = useRef<[number, number] | null>(null); const sel = useRef<THREE.Box3Helper | null>(null);
  const [parts, setParts] = useState(true); const [info, setInfo] = useState<string>(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [view, setView] = useState<ViewName>('iso');
  useEffect(() => {
    let s: Stage; try { s = new Stage(host.current!, document.body.classList.contains('lite')); } catch (e) { setErr(String((e as Error).message || e)); return; }
    st.current = s; return () => { s.dispose(); st.current = null; bs.current = null; first.current = true; };
  }, []);
  useEffect(() => {
    const s = st.current; if (!s) return;
    const h = setTimeout(() => {
      if (bs.current) { s.root.remove(bs.current.group); bs.current.dispose(); }
      const b = buildBoard(circuit, { parts }); bs.current = b; s.root.add(b.group); sel.current = null;
      const box = new THREE.Box3().setFromObject(b.group); s.frame(box); if (first.current) { s.view('iso'); first.current = false; } else s.render();
      const e = envelope(circuit); setInfo(`${e.w.toFixed(1)} × ${e.h.toFixed(1)} mm · 1,6 mm · ${e.count} ${x.parts_n} · ${x.height} ${(1.6 + e.top).toFixed(1)} mm`);
    }, 120);
    return () => clearTimeout(h);
  }, [circuit, parts]);
  const go = (v: ViewName) => { setView(v); st.current?.view(v); };
  const click = (e: React.PointerEvent) => {
    const s = st.current, b = bs.current; if (!s || !b) return; const hit = s.pick(e, [b.parts]); if (sel.current) { s.scene.remove(sel.current); sel.current = null; }
    let o: THREE.Object3D | null = hit?.object ?? null; while (o && o.userData.partId === undefined) o = o.parent; if (!o) { s.render(); return; }
    const box = new THREE.Box3().setFromObject(o); sel.current = new THREE.Box3Helper(box, new THREE.Color('#ffd54a')); s.scene.add(sel.current); s.render();
    setInfo(`${o.userData.label} · ${o.userData.type}${o.userData.value ? ' · ' + o.userData.value : ''} · ${x.height} ${(box.max.y - box.min.y).toFixed(1)} mm`);
  };
  const shot = () => { const u = st.current?.png(); if (u) { const a = document.createElement('a'); a.href = u; a.download = (circuit.title || 'circuit') + '-3d.png'; a.click(); } };
  const glb = async () => {
    const b = bs.current; if (!b) return; setBusy(true);
    try { const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js'); const out = await new GLTFExporter().parseAsync(b.group, { binary: true }); download((circuit.title || 'circuit') + '.glb', out as ArrayBuffer, 'model/gltf-binary'); } catch (e) { setErr(String((e as Error).message || e)); }
    setBusy(false);
  };
  if (err) return <div className="v3d"><p className="err" style={{ padding: 16 }}>{x.no_webgl} ({err})</p></div>;
  return <div className="v3d" aria-label={x.pcb3d}>
    <div className="v3dhost" ref={host} onPointerDown={e => { down.current = [e.clientX, e.clientY]; }} onPointerUp={e => { const d = down.current; if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 4) click(e); }} />
    <div className="vbar" role="toolbar" aria-label={x.views3d}>
      {VIEWS.map(v => <button key={v} aria-pressed={view === v} onClick={() => go(v)}>{x['v_' + v]}</button>)}
      <span className="sep" />
      <button aria-pressed={parts} onClick={() => setParts(!parts)}>{x.parts_show}</button>
      <button onClick={shot}>📷 {x.shot}</button>
      <button disabled={busy} onClick={glb}>⬇ GLB</button>
    </div>
    <div className="vinfo" role="status">{info}</div>
  </div>;
}
