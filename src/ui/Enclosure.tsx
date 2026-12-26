// Atelier « Boîtier » : modélisation du boîtier autour du circuit imprimé, dans l'esprit d'un modeleur 3D (barre d'outils, vues normalisées,
// pousser/tirer, mètre ruban, coupe, vue éclatée, plan de la scène) puis exports pour l'impression 3D et la découpe.
import { LayoutButtons } from './bench';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Circuit } from '../core/circuit';
import { FACES, SCREWS, DENSITY, autoCutouts, cutPrims, datasheet, dimsOf, dxf, encOf, modelOf, planSvg, scad, type Cutout, type Dims, type EncParams, type Face, type Finish, type Look, type PartLook } from '../core/enclosure';
import { matName } from '../core/encText';
import { pcbKey } from '../core/pcb';
import { zip } from '../export/gerber';
import { bounds, merge, obj, place, stl, threeMf, volume, type Mesh } from '../export/mesh';
import type { Dict } from '../i18n';
import type { Lang } from '../i18n';
import { buildBoard, type BoardScene } from './pcb3d/build';
import { Stage, type ViewName } from './pcb3d/stage';
import { outline, solid, toMesh } from './enclosure/geo';
import { xt } from './xt';
import ColorPicker from './ColorPicker';

type Tool = 'select' | 'orbit' | 'pan' | 'zoom' | 'pull' | 'measure' | 'cut' | 'draw';
type PartKey = 'tray' | 'lid' | 'board';
type BrushMode = 'pen' | 'eraser' | 'line' | 'rect' | 'ellipse' | 'text';
interface Brush { mode: BrushMode; size: number; color: string; text: string }
type Sel = { k: 'tray' | 'lid' | 'board' } | { k: 'part'; id: number } | { k: 'cut'; id: number } | null;
const TOOLS: [Tool, string, string][] = [['select', '↖', 'S'], ['orbit', '⟲', 'O'], ['pan', '✥', 'H'], ['zoom', '⌕', 'Z'], ['pull', '⇕', 'P'], ['measure', '📏', 'T'], ['cut', '◎', 'A'], ['draw', '✎', 'D']];
const DEF_COLOR = '#e9edf2';
const FINISH: Record<Finish, { roughness: number; metalness: number; clearcoat: number; opacity: number }> = { matte: { roughness: 0.9, metalness: 0, clearcoat: 0, opacity: 1 }, gloss: { roughness: 0.14, metalness: 0, clearcoat: 1, opacity: 1 }, metal: { roughness: 0.32, metalness: 0.95, clearcoat: 0, opacity: 1 }, glass: { roughness: 0.05, metalness: 0, clearcoat: 1, opacity: 0.42 } };
const FACE_VIEW: Record<Face, ViewName> = { top: 'top', bottom: 'bottom', front: 'front', back: 'back', left: 'left', right: 'right' };
// Taille d'une face du boîtier (mm) : dessus et dessous, faces avant et arrière, côtés.
const faceMm = (f: Face, d: Dims): [number, number] => f === 'top' || f === 'bottom' ? [d.outerW, d.outerH] : f === 'front' || f === 'back' ? [d.outerW, d.trayH] : [d.outerH, d.trayH];
interface Decal { mesh: THREE.Mesh; cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; hist: ImageData[]; saved: string; k: number }
// Dessin sur un décalque : segment de crayon ou de gomme, forme tracée entre deux points, texte posé en un point (tailles en mm × k pixels/mm).
function stroke(d: Decal, b: Brush, a: [number, number], c: [number, number]) {
  const g = d.ctx; g.save(); g.globalCompositeOperation = b.mode === 'eraser' ? 'destination-out' : 'source-over'; g.strokeStyle = g.fillStyle = b.color; g.lineWidth = b.size * d.k; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0] + 0.01, c[1]); g.stroke(); g.restore();
}
function shape(d: Decal, b: Brush, snap: ImageData, a: [number, number], c: [number, number]) {
  const g = d.ctx; g.putImageData(snap, 0, 0); g.save(); g.strokeStyle = b.color; g.lineWidth = b.size * d.k; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (b.mode === 'line') { g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); } else if (b.mode === 'rect') g.rect(a[0], a[1], c[0] - a[0], c[1] - a[1]); else g.ellipse((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, Math.abs(c[0] - a[0]) / 2 || 0.5, Math.abs(c[1] - a[1]) / 2 || 0.5, 0, 0, Math.PI * 2);
  g.stroke(); g.restore();
}
function stampText(d: Decal, b: Brush, p: [number, number]) { const g = d.ctx; g.save(); g.fillStyle = b.color; g.font = `700 ${Math.max(6, b.size * d.k * 3)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.text || 'Abc', p[0], p[1]); g.restore(); }
const save = (name: string, data: BlobPart, type: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const dataUrlBlob = (u: string) => { const bin = atob(u.split(',')[1] ?? ''); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
const r1 = (n: number) => Math.round(n * 2) / 2;
const toCad = (v: THREE.Vector3) => ({ x: v.x, y: -v.z, z: v.y });

export default function Enclosure({ t, lang, circuit, setCircuit }: { t: Dict; lang: Lang; circuit: Circuit; setCircuit: (c: Circuit) => void }) {
  const x = xt(lang); const P = encOf(circuit); const D = useMemo(() => dimsOf(circuit, P), [circuit]);
  const host = useRef<HTMLDivElement>(null); const st = useRef<Stage | null>(null); const lab = useRef<HTMLDivElement>(null);
  const enc = useRef(new THREE.Group()); const trayM = useRef<THREE.Mesh | undefined>(undefined); const lidM = useRef<THREE.Mesh | undefined>(undefined); const cutsG = useRef(new THREE.Group()); const board = useRef<BoardScene | null>(null); const boardHolder = useRef(new THREE.Group());
  const meas = useRef<THREE.Line | null>(null); const selBox = useRef<THREE.Box3Helper | null>(null); const first = useRef(true);
  const [tool, setTool] = useState<Tool>('select'); const [sel, setSel] = useState<Sel>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [xray, setXray] = useState(false); const [showCuts, setShowCuts] = useState(true); const [explode, setExplode] = useState(0); const [section, setSection] = useState(1);
  const [solo, setSolo] = useState<PartKey | null>(null); const [brush, setBrush] = useState<Brush>({ mode: 'pen', size: 1.5, color: '#e5484d', text: '' }); const [artFace, setArtFace] = useState<Face>('top'); const [vol, setVol] = useState<{ tray: number; lid: number } | null>(null); const [note, setNote] = useState(''); const [pts, setPts] = useState<THREE.Vector3[]>([]);
  const meshes = useRef<{ tray: Mesh; lid: Mesh } | null>(null); const decals = useRef<Partial<Record<Face, Decal>>>({}); const live = useRef({ P, D, circuit, tool, setCircuit, brush, xray, explode, section, solo }); live.current = { P, D, circuit, tool, setCircuit, brush, xray, explode, section, solo };
  const L: Look = P.look ?? {}; const pl = (k: PartKey): PartLook => L[k] ?? {};
  const setLook = (q: Partial<Look>) => patch({ look: { ...(P.look ?? {}), ...q } }); const setPL = (k: PartKey, q: Partial<PartLook>) => setLook({ [k]: { ...(P.look?.[k] ?? {}), ...q } });

  // ─ paramètres : tout est enregistré dans le circuit (fichier .dez) ─
  const patch = (q: Partial<EncParams>) => setCircuit({ ...circuit, enclosure: { ...P, ...q } });
  const num = (k: keyof EncParams, min: number, max: number) => (v: string) => { const n = parseFloat(v.replace(',', '.')); if (isFinite(n)) patch({ [k]: Math.min(max, Math.max(min, n)) } as Partial<EncParams>); };
  const regen = () => { const d = dimsOf(circuit, P); const cuts = autoCutouts(circuit, P, d); patch({ cutouts: cuts, nextId: P.nextId + cuts.length + 1, made: true }); setSel(null); };
  const setCut = (id: number, q: Partial<Cutout>) => patch({ cutouts: P.cutouts.map(k => k.id === id ? { ...k, ...q } : k) });
  const addHoles = () => setCircuit({ ...circuit, board: { ...(circuit.board as object ?? { w: 2400, h: 1400 }), holes: true } as never });
  // première ouverture de l'atelier : trous de fixation sur la carte, ouvertures déduites des composants
  useEffect(() => { const b = circuit.board as { holes?: boolean } | undefined; if (!P.made && circuit.parts.some(p => p.views.pcb)) { const c1 = b?.holes ? circuit : { ...circuit, board: { ...(circuit.board as object ?? { w: 2400, h: 1400 }), holes: true } as never }; const d = dimsOf(c1, P); const cuts = autoCutouts(c1, P, d); setCircuit({ ...c1, enclosure: { ...P, cutouts: cuts, nextId: P.nextId + cuts.length + 1, made: true } }); } }, []);

  // ─ dessins sur le boîtier : un décalque (canevas) par face, enregistré dans le fichier du montage ─
  const commitArt = (f: Face, blank = false) => { const d = decals.current[f]; if (!d) return; const url = blank ? '' : d.cv.toDataURL('image/png'); d.saved = url; const { P: PP, circuit: cc, setCircuit: sc } = live.current; const art = { ...(PP.look?.art ?? {}) }; if (url) art[f] = url; else delete art[f]; sc({ ...cc, enclosure: { ...PP, look: { ...(PP.look ?? {}), art } } }); };
  const syncDecals = () => {
    const s = st.current; if (!s) return; const { D: DD, P: PP } = live.current;
    for (const f of FACES) {
      const [w, h] = faceMm(f, DD); let d = decals.current[f]; const parent = f === 'top' ? lidM.current : trayM.current; if (!parent) continue;
      if (!d) { const k = Math.min(8, 1100 / Math.max(w, h)); const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false })); mesh.userData.decal = f; mesh.renderOrder = 3;
        d = { mesh, cv, ctx: cv.getContext('2d')!, tex, hist: [], saved: '', k }; decals.current[f] = d; }
      if (d.mesh.parent !== parent) parent.add(d.mesh);
      const m = d.mesh; m.rotation.set(0, 0, 0); m.quaternion.identity(); m.scale.set(w, h, 1); const e = 0.04, ox = DD.outerW / 2, oy = DD.outerH / 2;
      if (f === 'top') m.position.set(0, 0, DD.totalH + e);
      else if (f === 'bottom') { m.position.set(0, 0, -e); m.rotateX(Math.PI); }
      else if (f === 'front') { m.position.set(0, -oy - e, DD.trayH / 2); m.rotateX(Math.PI / 2); }
      else if (f === 'back') { m.position.set(0, oy + e, DD.trayH / 2); m.rotateZ(Math.PI); m.rotateX(Math.PI / 2); }
      else if (f === 'right') { m.position.set(ox + e, 0, DD.trayH / 2); m.rotateZ(Math.PI / 2); m.rotateX(Math.PI / 2); }
      else { m.position.set(-ox - e, 0, DD.trayH / 2); m.rotateZ(-Math.PI / 2); m.rotateX(Math.PI / 2); }
      m.updateMatrixWorld(true);
      const url = PP.look?.art?.[f] ?? ''; if (url !== d.saved) loadArt(f, url);
    }
  };
  const loadArt = (f: Face, url: string) => { const d = decals.current[f]; if (!d) return; d.saved = url; d.ctx.clearRect(0, 0, d.cv.width, d.cv.height); d.tex.needsUpdate = true;
    if (url) { const img = new Image(); img.onload = () => { if (d.saved !== url) return; d.ctx.clearRect(0, 0, d.cv.width, d.cv.height); d.ctx.drawImage(img, 0, 0, d.cv.width, d.cv.height); d.tex.needsUpdate = true; st.current?.render(); }; img.src = url; } else st.current?.render(); };
  const artUndo = () => { const d = decals.current[artFace]; const h = d?.hist.pop(); if (d && h) { d.ctx.putImageData(h, 0, 0); d.tex.needsUpdate = true; commitArt(artFace); st.current?.render(); } };
  const artFill = () => { const d = decals.current[artFace]; if (!d) return; d.hist.push(d.ctx.getImageData(0, 0, d.cv.width, d.cv.height)); d.ctx.save(); d.ctx.globalCompositeOperation = 'source-over'; d.ctx.fillStyle = brush.color; d.ctx.fillRect(0, 0, d.cv.width, d.cv.height); d.ctx.restore(); d.tex.needsUpdate = true; commitArt(artFace); st.current?.render(); };
  const artClear = () => { const d = decals.current[artFace]; if (!d) return; d.hist.push(d.ctx.getImageData(0, 0, d.cv.width, d.cv.height)); d.ctx.clearRect(0, 0, d.cv.width, d.cv.height); d.tex.needsUpdate = true; commitArt(artFace, true); st.current?.render(); };
  const artImage = (f?: File) => { const d = decals.current[artFace]; if (!f || !d) return; const img = new Image(); const u = URL.createObjectURL(f); img.onload = () => { d.hist.push(d.ctx.getImageData(0, 0, d.cv.width, d.cv.height)); const sc = Math.min(d.cv.width * 0.8 / img.width, d.cv.height * 0.8 / img.height); const w = img.width * sc, h = img.height * sc; d.ctx.drawImage(img, (d.cv.width - w) / 2, (d.cv.height - h) / 2, w, h); d.tex.needsUpdate = true; URL.revokeObjectURL(u); commitArt(artFace); st.current?.render(); }; img.src = u; };
  const artAll = () => { for (const f of FACES) { const url = decals.current[f]?.cv.toDataURL('image/png'); if (url && P.look?.art?.[f]) save(`${base}-${f}.png`, dataUrlBlob(url), 'image/png'); } };

  // ─ scène ─
  useEffect(() => {
    let s: Stage; try { s = new Stage(host.current!, document.body.classList.contains('lite')); } catch (e) { setErr(String((e as Error).message || e)); return; }
    st.current = s; s.renderer.localClippingEnabled = true; enc.current.rotation.x = -Math.PI / 2; s.root.add(enc.current, boardHolder.current); enc.current.add(cutsG.current);
    const el = host.current!; type Drag = { n: THREE.Vector3; p0: THREE.Vector3; key: 'headroom' | 'floor' | 'gapX' | 'gapY'; v0: number; plane: THREE.Plane }; let drag: Drag | null = null; let down: [number, number] | null = null; const ptrs = new Set<number>(); type Paint = { f: Face; last: [number, number]; start: [number, number]; snap: ImageData | null }; let paint: Paint | null = null; let pend: { d: Drag; id: number; x: number; y: number } | null = null;
    const objs = () => [trayM.current, lidM.current, board.current?.parts].filter(Boolean) as THREE.Object3D[];
    // visée de la face à tirer (au contact : la caméra n'a pas encore bougé)
    const prep = (e: PointerEvent): Drag | null => {
      if (live.current.tool === 'pull') { const h = s.pick(e, [trayM.current!, lidM.current!].filter(Boolean)); if (h?.face) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); const c = toCad(n); const ax = [Math.abs(c.x), Math.abs(c.y), Math.abs(c.z)]; const m = ax.indexOf(Math.max(...ax));
        const key = m === 2 ? (c.z > 0 ? 'headroom' : 'floor') : m === 0 ? 'gapX' : 'gapY'; const cam = s.camera.getWorldDirection(new THREE.Vector3()); const pn = cam.sub(n.clone().multiplyScalar(cam.dot(n)));
        if (pn.lengthSq() < 1e-6) pn.copy(s.camera.up); pn.normalize(); return { n, p0: h.point.clone(), key, v0: live.current.P[key] as number, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(pn, h.point) }; } }
      return null;
    };
    const start = (d: Drag, id: number) => { drag = d; s.controls.enabled = false; el.setPointerCapture(id); };
    // tactile : le tirage ne démarre qu'au premier mouvement d'un doigt seul ; un second doigt l'annule (la valeur revient) et laisse OrbitControls zoomer
    const cancel = () => { if (!drag) return; live.current.setCircuit({ ...live.current.circuit, enclosure: { ...live.current.P, [drag.key]: drag.v0 } }); drag = null; setNote(''); s.controls.enabled = true; };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return; ptrs.add(e.pointerId);
      if (ptrs.size > 1) { cancel(); pend = null; down = null; if (paint) { const d = decals.current[paint.f]!; const h = d.hist.pop(); if (h) { d.ctx.putImageData(h, 0, 0); d.tex.needsUpdate = true; } paint = null; } return; }
      down = [e.clientX, e.clientY];
      if (live.current.tool === 'draw') { // dessin : le contact sur un décalque pose le premier point, le fond reste libre pour tourner la vue
        const h = s.pick(e, Object.values(decals.current).map(q => q!.mesh)); if (h?.uv) { const f = h.object.userData.decal as Face; const d = decals.current[f]!; const p: [number, number] = [h.uv.x * d.cv.width, (1 - h.uv.y) * d.cv.height]; const b = live.current.brush;
          d.hist.push(d.ctx.getImageData(0, 0, d.cv.width, d.cv.height)); if (d.hist.length > 8) d.hist.shift(); setArtFace(f); paint = { f, last: p, start: p, snap: b.mode === 'line' || b.mode === 'rect' || b.mode === 'ellipse' ? d.ctx.getImageData(0, 0, d.cv.width, d.cv.height) : null };
          if (b.mode === 'text') stampText(d, b, p); else if (b.mode === 'pen' || b.mode === 'eraser') stroke(d, b, p, p); d.tex.needsUpdate = true; s.render(); s.controls.enabled = false; el.setPointerCapture(e.pointerId); return; } }
      const d = prep(e); if (e.pointerType === 'touch') pend = d ? { d, id: e.pointerId, x: e.clientX, y: e.clientY } : null; else if (d) start(d, e.pointerId);
    };
    // en capture : coupe l'orbite avant qu'OrbitControls voie le mouvement qui franchit le seuil
    const early = (e: PointerEvent) => { if (pend && ptrs.size === 1 && e.pointerId === pend.id && Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 6) { const p = pend; pend = null; start(p.d, p.id); } };
    const onMove = (e: PointerEvent) => {
      if (paint) { const d = decals.current[paint.f]!; const r0 = s.renderer.domElement.getBoundingClientRect(); const rc0 = new THREE.Raycaster(); rc0.setFromCamera(new THREE.Vector2(((e.clientX - r0.left) / r0.width) * 2 - 1, -((e.clientY - r0.top) / r0.height) * 2 + 1), s.camera);
        const h = rc0.intersectObject(d.mesh)[0]; if (h?.uv) { const p: [number, number] = [h.uv.x * d.cv.width, (1 - h.uv.y) * d.cv.height]; const b = live.current.brush;
          if (paint.snap) shape(d, b, paint.snap, paint.start, p); else if (b.mode === 'pen' || b.mode === 'eraser') { stroke(d, b, paint.last, p); paint.last = p; } d.tex.needsUpdate = true; s.render(); } return; }
      if (!drag) return; const r = s.renderer.domElement.getBoundingClientRect(); const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), s.camera);
      const q = new THREE.Vector3(); if (!rc.ray.intersectPlane(drag.plane, q)) return; const dist = r1(q.sub(drag.p0).dot(drag.n)); const lim = { headroom: [0, 40], floor: [1, 12], gapX: [0.2, 30], gapY: [0.2, 30] }[drag.key];
      const v = Math.min(lim[1], Math.max(lim[0], r1(drag.v0 + dist))); if (v !== live.current.P[drag.key]) live.current.setCircuit({ ...live.current.circuit, enclosure: { ...live.current.P, [drag.key]: v } });
      setNote(`${x['p_' + drag.key.toLowerCase()]} : \u2066${v.toFixed(1)} mm (${dist >= 0 ? '+' : ''}${dist.toFixed(1)})\u2069`);
    };
    const onUp = (e: PointerEvent) => {
      ptrs.delete(e.pointerId); pend = null; s.controls.enabled = true;
      if (paint) { const f = paint.f; paint = null; down = null; commitArt(f); return; }
      if (drag) { drag = null; setNote(''); return; }
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return; const tl = live.current.tool;
      const hit = s.pick(e, objs()); if (tl === 'select') { if (!hit) return setSel(null); let o: THREE.Object3D | null = hit.object; while (o && o.userData.partId === undefined && o !== trayM.current && o !== lidM.current) o = o.parent;
        setSel(!o ? null : o === trayM.current ? { k: 'tray' } : o === lidM.current ? { k: 'lid' } : { k: 'part', id: o.userData.partId }); }
      else if (tl === 'measure' && hit) setPts(p => p.length >= 2 ? [hit.point.clone()] : [...p, hit.point.clone()]);
      else if (tl === 'cut' && hit?.face && (hit.object === trayM.current || hit.object === lidM.current)) {
        const c = toCad(hit.face.normal.clone().transformDirection(hit.object.matrixWorld)), p = toCad(hit.point), { P: PP, D: DD } = live.current; const ax = [Math.abs(c.x), Math.abs(c.y), Math.abs(c.z)]; const m = ax.indexOf(Math.max(...ax));
        let k: Omit<Cutout, 'id'> | null = null;
        if (m === 2 && c.z > 0 && hit.object === lidM.current) k = { face: 'top', shape: 'round', a: r1(p.x), b: r1(p.y), w: 5, h: 5, label: x.cut_new, on: true };
        else if (m === 2 && c.z < 0 && hit.object === trayM.current) k = { face: 'bottom', shape: 'round', a: r1(p.x), b: r1(p.y), w: 5, h: 5, label: x.cut_new, on: true };
        else if (m !== 2 && hit.object === trayM.current) { const f: Face = m === 0 ? (c.x > 0 ? 'right' : 'left') : c.y > 0 ? 'back' : 'front'; k = { face: f, shape: 'rect', a: r1(m === 0 ? p.y : p.x), b: r1(Math.min(DD.trayH - 4, Math.max(PP.floor + 4, p.z))), w: 10, h: 6, label: x.cut_new, on: true }; }
        if (k) { const id = PP.nextId; live.current.setCircuit({ ...live.current.circuit, enclosure: { ...PP, cutouts: [...PP.cutouts, { ...k, id }], nextId: id + 1 } }); setSel({ k: 'cut', id }); }
      }
    };
    const keys = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey) return; if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'SELECT') return; const m = TOOLS.find(q => q[2] === e.key.toUpperCase()); if (m) setTool(m[0]); else if (e.key === 'Escape') { setTool('select'); setSel(null); setPts([]); } };
    el.addEventListener('pointerdown', onDown, true); el.addEventListener('pointermove', early, true); window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp); window.addEventListener('keydown', keys);
    return () => { el.removeEventListener('pointerdown', onDown, true); el.removeEventListener('pointermove', early, true); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); window.removeEventListener('keydown', keys); s.dispose(); st.current = null; first.current = true; board.current = null; trayM.current = undefined; lidM.current = undefined; };
  }, []);
  // outils : boutons de la souris
  useEffect(() => { const s = st.current; if (!s) return; const c = s.controls; const R = THREE.MOUSE.ROTATE, Pn = THREE.MOUSE.PAN, Z = THREE.MOUSE.DOLLY; c.mouseButtons = { LEFT: tool === 'pan' ? Pn : tool === 'zoom' ? Z : R, MIDDLE: Z, RIGHT: Pn }; s.renderer.domElement.style.cursor = tool === 'select' || tool === 'orbit' ? '' : tool === 'pan' ? 'move' : 'crosshair'; }, [tool]);

  // ─ géométrie du boîtier (union/soustraction réelles) ─
  const sig = JSON.stringify({ ...P, look: undefined }) + '|' + D.outerW.toFixed(2) + D.outerH.toFixed(2) + D.trayH.toFixed(2) + D.holes.length;
  useEffect(() => {
    const s = st.current; if (!s) return; setBusy(true); let live_ = true;
    const h = setTimeout(() => {
      try {
        const m = modelOf(circuit, P); const g1 = solid(m.tray), g2 = solid(m.lid); if (!live_) return;
        const mk = (g: THREE.BufferGeometry, old?: THREE.Mesh) => { if (old) { old.geometry.dispose(); old.geometry = g; return old; } const o = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: DEF_COLOR, roughness: 0.55, metalness: 0, clearcoat: 0.2, side: THREE.DoubleSide })); o.castShadow = true; o.receiveShadow = true; enc.current.add(o); return o; };
        trayM.current = mk(g1, trayM.current); lidM.current = mk(g2, lidM.current); meshes.current = { tray: toMesh('base', g1), lid: toMesh('couvercle', g2) };
        setVol({ tray: volume(meshes.current.tray) / 1000, lid: volume(meshes.current.lid) / 1000 });
        cutsG.current.clear(); for (const k of P.cutouts) for (const q of cutPrims(k, D, P)) { const l = new THREE.LineSegments(outline(q), new THREE.LineBasicMaterial({ color: sel?.k === 'cut' && sel.id === k.id ? '#ffe14a' : k.on ? '#ff7a1a' : '#888', depthTest: false, transparent: true, opacity: 0.95 })); l.renderOrder = 5; l.userData.cut = k.id; cutsG.current.add(l); }
        s.frame(new THREE.Box3(new THREE.Vector3(-D.outerW / 2, 0, -D.outerH / 2), new THREE.Vector3(D.outerW / 2, D.totalH, D.outerH / 2)), -0.5); if (first.current) { s.view('iso'); first.current = false; }
        syncDecals(); apply(); setBusy(false); setErr('');
      } catch (e) { setErr(String((e as Error).message || e)); setBusy(false); }
    }, 220);
    return () => { live_ = false; clearTimeout(h); };
  }, [sig]);
  // surbrillance des ouvertures sélectionnées
  useEffect(() => { cutsG.current.children.forEach(o => { const m = (o as THREE.LineSegments).material as THREE.LineBasicMaterial; const k = P.cutouts.find(q => q.id === o.userData.cut); m.color.set(sel?.k === 'cut' && sel.id === o.userData.cut ? '#ffe14a' : k?.on ? '#ff7a1a' : '#888'); }); st.current?.render(); }, [sel, sig]);

  // ─ carte dans le boîtier ─
  const bKey = useMemo(() => pcbKey(circuit) + circuit.parts.map(p => p.id + p.type + JSON.stringify(p.props) + JSON.stringify(p.views.pcb)).join() + circuit.wires.filter(w => w.view === 'pcb').length + (circuit.vias as unknown[] | undefined)?.length, [circuit]);
  useEffect(() => {
    const s = st.current; if (!s) return; const h = setTimeout(() => { if (board.current) { boardHolder.current.remove(board.current.group); board.current.dispose(); } const b = buildBoard(circuit); board.current = b; boardHolder.current.add(b.group); apply(); }, 160);
    return () => clearTimeout(h);
  }, [bKey]);
  // affichage : couleur et finition de chaque pièce, transparence, coupe, éclaté, visibilités, décalages
  const apply = () => {
    const s = st.current; if (!s) return; const { P: PP, D: DD, xray: xr, explode: ex, section: sec, solo: so } = live.current; const lk = PP.look ?? {};
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), sec * (DD.totalH + 12)); const clip = sec < 1 ? [plane] : [];
    const shown = (k: PartKey) => !lk[k]?.hidden && (!so || so === k);
    for (const [k, m] of [['tray', trayM.current], ['lid', lidM.current]] as const) if (m) {
      const l = lk[k] ?? {}; const f = FINISH[l.finish ?? 'matte' as Finish] ?? FINISH.matte; const mat = m.material as THREE.MeshPhysicalMaterial;
      mat.color.set(l.color ?? DEF_COLOR); mat.roughness = f.roughness; mat.metalness = f.metalness; mat.clearcoat = f.clearcoat; mat.transparent = xr || f.opacity < 1; mat.opacity = xr ? 0.22 : f.opacity; mat.depthWrite = !mat.transparent; mat.clippingPlanes = clip; mat.needsUpdate = true;
      const o = l.off ?? [0, 0, 0]; m.visible = shown(k); m.position.set(o[0], o[1], o[2] + (k === 'lid' ? ex * 40 : 0)); // z de la CAO = hauteur
    }
    for (const d of Object.values(decals.current)) if (d) { (d.mesh.material as THREE.Material).clippingPlanes = clip; (d.mesh.material as THREE.Material).needsUpdate = true; }
    const bo = lk.board?.off ?? [0, 0, 0]; boardHolder.current.position.set(bo[0], DD.zPcbBottom + ex * 18 + bo[2], -bo[1]); boardHolder.current.visible = shown('board');
    boardHolder.current.traverse(o => { const m = (o as THREE.Mesh).material; for (const mm of Array.isArray(m) ? m : m ? [m] : []) { (mm as THREE.Material).clippingPlanes = clip; (mm as THREE.Material).needsUpdate = true; } });
    board.current?.parts.children.forEach(c => { c.visible = !(lk.hiddenParts ?? []).includes(c.userData.partId); });
    cutsG.current.visible = showCuts; cutsG.current.position.z = 0; s.render();
  };
  const lookKey = JSON.stringify({ ...P.look, art: undefined });
  useEffect(apply, [xray, showCuts, explode, section, solo, lookKey, D.zPcbBottom, D.totalH]);
  useEffect(() => { syncDecals(); st.current?.render(); }, [P.look?.art, sig]);
  // sélection et mètre
  useEffect(() => {
    const s = st.current; if (!s) return; if (selBox.current) { s.scene.remove(selBox.current); selBox.current = null; }
    let o: THREE.Object3D | undefined; if (sel?.k === 'tray') o = trayM.current; else if (sel?.k === 'lid') o = lidM.current; else if (sel?.k === 'board') o = board.current?.group; else if (sel?.k === 'part') board.current?.parts.children.forEach(c => { if (c.userData.partId === sel.id) o = c; });
    if (o) { selBox.current = new THREE.Box3Helper(new THREE.Box3().setFromObject(o), new THREE.Color('#ffd54a')); s.scene.add(selBox.current); } s.render();
  }, [sel, sig, bKey, lookKey, explode]);
  useEffect(() => {
    const s = st.current; if (!s) return; if (meas.current) { s.scene.remove(meas.current); meas.current = null; }
    if (pts.length === 2) { const g = new THREE.BufferGeometry().setFromPoints(pts); meas.current = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#00e0ff', depthTest: false })); meas.current.renderOrder = 9; s.scene.add(meas.current);
      s.onRender = () => { const l = lab.current; if (!l) return; const m = pts[0].clone().add(pts[1]).multiplyScalar(0.5).project(s.camera); l.style.left = `${(m.x * 0.5 + 0.5) * s.el.clientWidth}px`; l.style.top = `${(-m.y * 0.5 + 0.5) * s.el.clientHeight}px`; l.style.display = ''; }; }
    else { s.onRender = undefined; if (lab.current) lab.current.style.display = 'none'; }
    s.render();
  }, [pts]);

  const view = (v: ViewName) => st.current?.view(v);
  // ─ exports ─
  const base = (circuit.title || 'circuit').replace(/[^\w-]+/g, '_');
  const need = () => { if (!meshes.current) throw new Error(x.not_ready); return meshes.current; };
  const plate = () => { const m = need(); return merge('plateau', [m.tray, place(m.lid, D.outerW + 12, 0, D.totalH, true)]); };
  const files = () => { const m = need(); const v = { tray: volume(m.tray) / 1000, lid: volume(m.lid) / 1000 };
    return [{ name: `${base}-base.stl`, data: stl(m.tray) }, { name: `${base}-couvercle.stl`, data: stl(m.lid) }, { name: `${base}-plateau.stl`, data: stl(plate()) }, { name: `${base}.3mf`, data: threeMf([m.tray, m.lid]) },
      { name: `${base}.obj`, text: obj([m.tray, m.lid]) }, { name: `${base}.scad`, text: scad(circuit, P, lang) }, { name: `${base}-plans.svg`, text: planSvg(circuit, P, lang) }, { name: `${base}-gabarits.dxf`, text: dxf(circuit, P) }, { name: `${base}-fiche.md`, text: datasheet(circuit, P, v, lang) }]; };
  const run = (f: () => void) => { try { f(); setErr(''); } catch (e) { setErr((e as Error).message); } };
  const one = (suffix: string) => run(() => { const f = files().find(q => q.name.endsWith(suffix))!; save(f.name, (f.data as unknown as BlobPart) ?? f.text ?? '', f.name.endsWith('.stl') || f.name.endsWith('.3mf') ? 'application/octet-stream' : 'text/plain'); });
  const all = () => run(() => save(`${base}-boitier.zip`, zip(files()) as unknown as BlobPart, 'application/zip'));
  const glb = async () => { try { const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js'); const g = new THREE.Group(); g.add(enc.current.clone(), boardHolder.current.clone()); const out = await new GLTFExporter().parseAsync(g, { binary: true }); save(`${base}-assemblage.glb`, out as ArrayBuffer, 'model/gltf-binary'); } catch (e) { setErr((e as Error).message); } };
  const png = () => { const u = st.current?.png(); if (u) { const a = document.createElement('a'); a.href = u; a.download = `${base}-boitier.png`; a.click(); } };

  // ─ lecture ─
  const dist = pts.length === 2 ? (() => { const a = toCad(pts[0]), b = toCad(pts[1]); return { d: pts[0].distanceTo(pts[1]), dx: Math.abs(a.x - b.x), dy: Math.abs(a.y - b.y), dz: Math.abs(a.z - b.z) }; })() : null;
  const mass = vol ? (vol.tray + vol.lid) * DENSITY[P.material] * 0.45 : 0; const selCut = sel?.k === 'cut' ? P.cutouts.find(k => k.id === sel.id) : undefined;
  const selPart = sel?.k === 'part' ? circuit.parts.find(p => p.id === sel.id) : undefined;
  const checks: [boolean, string][] = [[D.hasHoles, D.hasHoles ? x.chk_holes_ok : x.chk_holes_no], [P.wall >= 1.6, P.wall >= 1.6 ? x.chk_wall_ok : x.chk_wall_no],
    [D.outerW <= 220 && D.outerH <= 220 && D.totalH <= 250, D.outerW <= 220 && D.outerH <= 220 && D.totalH <= 250 ? x.chk_bed_ok : x.chk_bed_no], [!circuit.parts.some(p => !p.views.pcb && ['resistor', 'capacitor', 'led', 'diode', 'battery', 'button', 'connector4', 'motor', 'potentiometer', 'buzzer', 'servo', 'relay', 'dip8', 'npn'].includes(p.type)), x.chk_placed],
    [P.cutouts.some(k => k.on), P.cutouts.some(k => k.on) ? `${P.cutouts.filter(k => k.on).length} ${x.chk_cuts}` : x.chk_cuts_no]];
  const nField = (label: string, k: keyof EncParams, min: number, max: number, step = 0.5) => <label className="nf">{label}<input type="number" step={step} min={min} max={max} value={P[k] as number} onChange={e => num(k, min, max)(e.target.value)} /></label>;

  if (!circuit.parts.some(p => p.views.pcb)) return <div className="card" role="status"><p>{x.enc_empty}</p></div>;
  return <div className="bench enc">
    <div className="tools">
      <div className="seg" role="toolbar" aria-label={x.e_tools}>{TOOLS.map(([k, ic, key]) => <button key={k} aria-pressed={tool === k} title={`${x['tool_' + k]} (${key})`} onClick={() => setTool(k)}>{ic} <span className="lbl2">{x['tool_' + k]}</span></button>)}</div>
      <div className="seg" role="group" aria-label={x.views3d}>{(['iso', 'top', 'front', 'right', 'back', 'bottom'] as ViewName[]).map(v => <button key={v} onClick={() => view(v)}>{x['v_' + v]}</button>)}</div>
      <span className="gap" />{busy && <span className="hint">{x.calc}…</span>}
      <button className="p" onClick={all}>⬇ {x.ex_zip}</button>
      <LayoutButtons />
    </div>
    <aside className="left">
      {tool === 'draw' && <div className="card draw"><strong>✎ {x.d_title}</strong>
        <div className="seg" role="group" aria-label={x.d_title} style={{ marginTop: 6, flexWrap: 'wrap' }}>{(['pen', 'eraser', 'line', 'rect', 'ellipse', 'text'] as BrushMode[]).map(m => <button key={m} aria-pressed={brush.mode === m} onClick={() => setBrush({ ...brush, mode: m })}>{x['b_' + m]}</button>)}</div>
        <label>{x.b_size} · <bdi dir="ltr">{brush.size.toFixed(1)} mm</bdi><input type="range" min={0.3} max={20} step={0.1} value={brush.size} onChange={e => setBrush({ ...brush, size: +e.target.value })} /></label>
        {brush.mode === 'text' && <label>{x.b_text}<input value={brush.text} placeholder="Abc" onChange={e => setBrush({ ...brush, text: e.target.value })} /></label>}
        <ColorPicker x={x} value={brush.color} onChange={c => setBrush({ ...brush, color: c })} />
        <label>{x.b_face}</label><div className="seg" style={{ flexWrap: 'wrap' }}>{FACES.map(f => <button key={f} aria-pressed={artFace === f} onClick={() => { setArtFace(f); view(FACE_VIEW[f]); }}>{x['f_' + f]}</button>)}</div>
        <div className="exg" style={{ marginTop: 8 }}><button onClick={artUndo}>↶ {t.ed_undo}</button><button onClick={artFill}>▨ {x.b_fill}</button><button onClick={artClear}>🗑 {x.b_clear}</button>
          <label className="file"><input type="file" accept="image/*" hidden onChange={e => { artImage(e.target.files?.[0]); e.target.value = ''; }} /><span role="button" tabIndex={0}>🖼 {x.b_image}</span></label></div>
        <p className="hint">{x.b_note}</p></div>}
      <div className="card"><strong>{x.e_params}</strong>
        <div className="grid2">{nField(x.p_wall, 'wall', 1.2, 6)}{nField(x.p_floor, 'floor', 1, 12)}{nField(x.p_lid, 'lid', 1.2, 8)}{nField(x.p_radius, 'radius', 0, 15)}{nField(x.p_gapx, 'gapX', 0.2, 30)}{nField(x.p_gapy, 'gapY', 0.2, 30)}{nField(x.p_headroom, 'headroom', 0, 40)}
          <label className="nf">{x.p_standoff}<input type="number" step={0.5} min={0} max={30} value={P.standoff} onChange={e => num('standoff', 0, 30)(e.target.value)} title={x.p_auto} /></label></div>
        <p className="hint" style={{ margin: '2px 0' }}>{x.p_standoff_now} <bdi dir="ltr">{D.standoff.toFixed(1)} mm</bdi> {P.standoff === 0 ? `(${x.p_auto})` : ''}</p>
        <label>{x.p_screw}<select value={P.screw} onChange={e => patch({ screw: e.target.value as EncParams['screw'] })}>{Object.keys(SCREWS).map(k => <option key={k}>{k}</option>)}</select></label>
        <label>{x.p_vent}<select value={P.vent} onChange={e => patch({ vent: e.target.value as EncParams['vent'] })}><option value="none">{x.vent_none}</option><option value="lid">{x.vent_lid}</option><option value="sides">{x.vent_sides}</option></select></label>
        <label>{x.p_material}<select value={P.material} onChange={e => patch({ material: e.target.value as EncParams['material'] })}>{Object.keys(DENSITY).map(k => <option key={k} value={k}>{matName(lang, k)}</option>)}</select></label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={D.hasHoles} onChange={e => setCircuit({ ...circuit, board: { ...(circuit.board as object), holes: e.target.checked || undefined } as never })} />{x.holes}</label>
        <button style={{ marginTop: 8, width: '100%' }} onClick={regen}>↻ {x.regen}</button></div>
      <div className="card"><strong>{x.e_display}</strong>
        <div className="seg" style={{ marginTop: 6 }}><button aria-pressed={!xray} onClick={() => setXray(false)}>{x.d_shaded}</button><button aria-pressed={xray} onClick={() => setXray(true)}>{x.d_xray}</button></div>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={showCuts} onChange={e => setShowCuts(e.target.checked)} />{x.d_cuts}</label>
        <label>{x.d_explode}<input type="range" min={0} max={1} step={0.05} value={explode} onChange={e => setExplode(+e.target.value)} /></label>
        <label>{x.d_section}<input type="range" min={0.05} max={1} step={0.01} value={section} onChange={e => setSection(+e.target.value)} /></label></div>
    </aside>
    <div className="work">
      <div className="v3d"><div className="v3dhost" ref={host} />
        <div className="vinfo" role="status">{note || x['hint_' + tool]}</div>
        <div ref={lab} className="mlabel" dir="ltr" style={{ display: 'none' }}>{dist && `${dist.d.toFixed(1)} mm`}{dist && <small> · X {dist.dx.toFixed(1)} Y {dist.dy.toFixed(1)} Z {dist.dz.toFixed(1)}</small>}</div>
        {err && <p className="err verr" role="alert">{err}</p>}</div>
    </div>
    <aside className="right">
      <div className="card"><strong>{x.e_outliner}</strong>
        <ul className="tree">
          {(['tray', 'lid', 'board'] as PartKey[]).map(k => <li key={k} className="orow"><button className="eye" aria-pressed={!pl(k).hidden} aria-label={x.look_show} title={x.look_show} onClick={() => setPL(k, { hidden: !pl(k).hidden })}>{pl(k).hidden ? '◌' : '●'}</button>
            <button aria-pressed={sel?.k === k} onClick={() => setSel({ k })}>{k === 'tray' ? '▣' : k === 'lid' ? '▭' : '▦'} {k === 'tray' ? x.o_tray : k === 'lid' ? x.o_lid : `${x.o_board} (${circuit.parts.filter(p => p.views.pcb).length})`}</button>
            {pl(k).color && k !== 'board' && <i className="dot" style={{ background: pl(k).color }} />}{pl(k).off && pl(k).off!.some(v => v) && <small title={x.look_move}>↔</small>}</li>)}
          <li><ul className="sub">{circuit.parts.filter(p => p.views.pcb).map(p => <li key={p.id} className="orow"><button className="eye" aria-pressed={!(L.hiddenParts ?? []).includes(p.id)} aria-label={x.look_show} onClick={() => setLook({ hiddenParts: (L.hiddenParts ?? []).includes(p.id) ? (L.hiddenParts ?? []).filter(i => i !== p.id) : [...(L.hiddenParts ?? []), p.id] })}>{(L.hiddenParts ?? []).includes(p.id) ? '◌' : '●'}</button><button aria-pressed={sel?.k === 'part' && sel.id === p.id} onClick={() => setSel({ k: 'part', id: p.id })}>{p.label}</button></li>)}</ul></li>
          <li>◎ {x.o_cuts} ({P.cutouts.length})<ul>{P.cutouts.map(k => <li key={k.id}><label className="inl"><input type="checkbox" checked={k.on} onChange={e => setCut(k.id, { on: e.target.checked })} /><button aria-pressed={sel?.k === 'cut' && sel.id === k.id} onClick={() => setSel({ k: 'cut', id: k.id })}>{k.label} · {x['f_' + k.face]}</button></label></li>)}</ul></li>
        </ul></div>
      {(sel?.k === 'tray' || sel?.k === 'lid' || sel?.k === 'board') && (() => { const k = sel.k; const l = pl(k); const off = l.off ?? [0, 0, 0]; return <div className="card look"><strong>{k === 'tray' ? x.o_tray : k === 'lid' ? x.o_lid : x.o_board}</strong>
        <div className="seg" style={{ margin: '6px 0' }}><button aria-pressed={!l.hidden} onClick={() => setPL(k, { hidden: !l.hidden })}>{l.hidden ? x.look_hidden : x.look_show}</button><button aria-pressed={solo === k} onClick={() => setSolo(solo === k ? null : k)}>{x.look_solo}</button></div>
        {k !== 'board' && <><label>{x.look_color}</label><ColorPicker x={x} value={l.color ?? DEF_COLOR} onChange={c => setPL(k, { color: c })} />
          <div className="row" style={{ gap: 6, marginTop: 6 }}><button onClick={() => setLook({ tray: { ...pl('tray'), color: l.color ?? DEF_COLOR }, lid: { ...pl('lid'), color: l.color ?? DEF_COLOR } })}>{x.look_all}</button></div>
          <label>{x.look_finish}<select value={l.finish ?? 'matte'} onChange={e => setPL(k, { finish: e.target.value as Finish })}>{(['matte', 'gloss', 'metal', 'glass'] as Finish[]).map(f => <option key={f} value={f}>{x['fi_' + f]}</option>)}</select></label></>}
        <label>{x.look_move}</label>{(['X', 'Y', 'Z'] as const).map((ax, i) => <label key={ax} className="rgbrow" dir="ltr"><span>{ax}</span><input type="range" min={-150} max={150} step={0.5} value={off[i]} onChange={e => { const o: [number, number, number] = [...off]; o[i] = +e.target.value; setPL(k, { off: o }); }} /><input type="number" step={0.5} value={off[i]} onChange={e => { const o: [number, number, number] = [...off]; o[i] = +e.target.value || 0; setPL(k, { off: o }); }} /></label>)}
        <div className="exg" style={{ marginTop: 6 }}><button onClick={() => setPL(k, { off: undefined })}>↺ {x.look_reset}</button>{k !== 'board' && <button onClick={() => one(k === 'tray' ? '-base.stl' : '-couvercle.stl')}>⬇ STL</button>}</div>
        {k === 'tray' && <div className="grid2">{nField(x.p_wall, 'wall', 1.2, 6)}{nField(x.p_floor, 'floor', 1, 12)}{nField(x.p_radius, 'radius', 0, 15)}</div>}{k === 'lid' && <div className="grid2">{nField(x.p_lid, 'lid', 1.2, 8)}</div>}</div>; })()}
      <div className="card" aria-live="polite"><strong>{x.e_info}</strong>
        {!sel && <p className="hint">{x.info_none}</p>}
        {(sel?.k === 'tray' || sel?.k === 'lid') && <p style={{ margin: '6px 0 0' }}>{sel.k === 'tray' ? x.o_tray : x.o_lid}<br /><bdi dir="ltr">{D.outerW.toFixed(1)} × {D.outerH.toFixed(1)} × {(sel.k === 'tray' ? D.trayH : P.lid).toFixed(1)} mm</bdi><br />{vol ? <bdi dir="ltr">{(sel.k === 'tray' ? vol.tray : vol.lid).toFixed(1)} cm³</bdi> : ''}</p>}
        {sel?.k === 'board' && <p style={{ margin: '6px 0 0' }}>{x.o_board}<br /><bdi dir="ltr">{D.pcbW.toFixed(1)} × {D.pcbH.toFixed(1)} × 1,6 mm</bdi><br />{x.height} <bdi dir="ltr">{(1.6 + D.env.top).toFixed(1)} mm</bdi></p>}
        {selPart && <p style={{ margin: '6px 0 0' }}><b>{selPart.label}</b> · {selPart.type}{Object.values(selPart.props)[0] ? ' · ' + Object.values(selPart.props)[0] : ''}</p>}
        {selCut && <div style={{ marginTop: 6 }}>
          <label>{x.cut_label}<input value={selCut.label} onChange={e => setCut(selCut.id, { label: e.target.value })} /></label>
          <div className="grid2"><label>{x.cut_face}<select value={selCut.face} onChange={e => setCut(selCut.id, { face: e.target.value as Face })}>{FACES.map(f => <option key={f} value={f}>{x['f_' + f]}</option>)}</select></label>
            <label>{x.cut_shape}<select value={selCut.shape} onChange={e => setCut(selCut.id, { shape: e.target.value as Cutout['shape'], h: e.target.value === 'round' ? selCut.w : selCut.h })}><option value="round">{x.cut_round}</option><option value="rect">{x.cut_rect}</option></select></label>
            {(['a', 'b', 'w', 'h'] as const).map(k => (k !== 'h' || selCut.shape === 'rect') && <label className="nf" key={k}>{({ a: selCut.face === 'left' || selCut.face === 'right' ? 'Y' : 'X', b: selCut.face === 'top' || selCut.face === 'bottom' ? 'Y' : 'Z', w: selCut.shape === 'round' ? 'Ø' : x.cut_w, h: x.cut_h })[k]}<input type="number" step={0.5} value={selCut[k]} onChange={e => { const n = parseFloat(e.target.value); if (isFinite(n)) setCut(selCut.id, k === 'w' && selCut.shape === 'round' ? { w: n, h: n } : { [k]: n }); }} /></label>)}</div>
          <button style={{ marginTop: 6 }} onClick={() => { patch({ cutouts: P.cutouts.filter(k => k.id !== selCut.id) }); setSel(null); }}>🗑 {x.cut_del}</button></div>}
      </div>
      <div className="card"><strong>{x.e_size}</strong>
        <p style={{ margin: '6px 0 0' }}><bdi dir="ltr">{D.outerW.toFixed(1)} × {D.outerH.toFixed(1)} × {D.totalH.toFixed(1)} mm</bdi><br /><span className="hint">{x.size_in} <bdi dir="ltr">{D.innerW.toFixed(1)} × {D.innerH.toFixed(1)} mm</bdi> · <bdi dir="ltr">PCB {D.pcbW.toFixed(1)} × {D.pcbH.toFixed(1)} mm</bdi></span>{vol && <><br /><span className="hint"><bdi dir="ltr">{(vol.tray + vol.lid).toFixed(1)} cm³ · ≈ {mass.toFixed(0)} g</bdi> {matName(lang, P.material)}</span></>}</p>
        <ul className="chk">{checks.map(([ok, m], i) => <li key={i} className={ok ? 'ok' : 'warn'}>{ok ? '✓' : '⚠'} {m}</li>)}</ul></div>
      <div className="card"><strong>{x.e_export}</strong>
        <div className="exg"><button onClick={() => one('-base.stl')}>STL · {x.ex_base}</button><button onClick={() => one('-couvercle.stl')}>STL · {x.ex_lid}</button><button onClick={() => one('-plateau.stl')}>STL · {x.ex_plate}</button><button onClick={() => one('.3mf')}>3MF</button><button onClick={() => one('.obj')}>OBJ</button>
          <button onClick={() => one('.scad')}>OpenSCAD</button><button onClick={() => one('-plans.svg')}>{x.ex_svg}</button><button onClick={() => one('-gabarits.dxf')}>DXF</button><button onClick={() => one('-fiche.md')}>{x.ex_sheet}</button><button onClick={glb}>GLB</button><button onClick={artAll} disabled={!Object.keys(P.look?.art ?? {}).length}>🖼 {x.ex_art}</button><button onClick={png}>📷 PNG</button></div>
        <p className="hint">{x.ex_note}</p></div>
    </aside>
  </div>;
}
void bounds;
