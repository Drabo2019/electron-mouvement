// Laboratoire 3D : la plaque, ses composants, les cordons et les appareils qu'on déplace et qu'on règle à la main.
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import type { Circuit, Part } from '../core/circuit';
import type { Screen } from '../core/sensorlibs';
import { COLS, SUB, holeAt, isModule, partPins, strip, syncBoard } from '../core/breadboard';
import { LIB, fmt } from '../core/library';
import { stripVolts, wireCurrents } from '../core/flow';
import type { SimResult } from '../sim';
import { Stage, type ViewName } from './pcb3d/stage';
import { at, box, buildBattery, buildBoard, buildModule, buildPart, buildWire, cyl, holeAtPoint, tag, tube, type PartView, type V } from './lab3d/parts';
import { BENCH_H, BENCH_Y0 } from './Instruments';
import { pick } from './bt';
import { reducedMotion } from './Guide';
import { placeLabels } from '../core/guidepoints';

export interface Hot { u: number; v: number; r: number; name: string; a?: number; turn?: (step: number) => void; click?: () => void }
// appareil : son dessin (le même que sur la plaque 2D) sert de face avant, les zones « hots » sont les boutons et les prises
export interface Panel { key: string; x: number; w: number; node: ReactElement; hots: Hot[] }
export interface Cord { key: string; from: string; to: string; color: string; clear?: () => void } // from : « appareil:prise »

interface Props {
  lang: string; circuit: Circuit; res: SimResult | null; screens?: Record<number, Screen>; panels: Panel[]; cords: Cord[]; wires: { id: number; col: string; a: number[]; b: number[]; via: number[][]; lift?: number }[];
  onWireGrab: (id: number, x: number, y: number, at?: number) => void; onWireMove: (x: number, y: number) => void; onWireDrop: () => void; onWirePoint: (id: number, i: number) => void;
  sel: { k: 'part' | 'wire'; id: number } | null; pend: string | null; aiming: boolean; // une pointe ou un fil attend son trou : composants et fils ne sont plus des cibles
  guide: string[]; pressed: ReadonlySet<number>; pos: Record<string, [number, number]>;
  onHole: (hole: string) => void; onPart: (p: Part) => 'drag' | 'done'; onMovePart: (id: number, x: number, y: number) => void; onDragStart: () => void;
  points: { n: number; hole: string; from?: number; color: string; title: string }[]; point: number; onPoint: (n: number) => void; blink: string[] /* prises à brancher, « appareil:prise » */;
  onWire: (id: number) => void; onBackground: () => void; onPos: (pos: Record<string, [number, number]>) => void; holeName: (h: string) => string;
}
type Mode = 'std' | 'volt' | 'amp' | 'xray' | 'pins';
const CSS: Record<string, string> = { 'var(--primary)': '#19e3cf', 'var(--text)': '#e8ebf2', 'var(--err)': '#ff5a5a', 'var(--spark)': '#ff8a3d', 'var(--accent)': '#ff8a3d', 'var(--bg)': '#0b0e17' };
const S = 100; // unités du dessin d'appareil par unité de scène
const heat = (v: number, max: number) => v < -0.05 ? '#b04bd8' : new THREE.Color().setHSL(0.62 * (1 - Math.min(1, Math.max(0, v / max))), 0.85, 0.52).getStyle();
const dispose = (o: THREE.Object3D) => o.traverse(c => { const m = c as THREE.Mesh; m.geometry?.dispose(); for (const x of ([] as THREE.Material[]).concat(m.material ?? [])) { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); } });

interface Device { group: THREE.Group; face: THREE.Mesh; canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; markup: string; knobs: THREE.Group[]; hit: THREE.Mesh; panel: Panel }
// place d'origine : en rang derrière la plaque
const home = (p: Panel, all: Panel[]): [number, number] => { const total = all.reduce((n, q) => n + q.w / S + 1, -1); let x = (COLS - 1) / 2 - total / 2; for (const q of all) { if (q.key === p.key) break; x += q.w / S + 1; } return [x + p.w / S / 2, -6]; };
const local = (p: Panel, u: number, v: number) => new THREE.Vector3((u - p.w / 2) / S, (BENCH_H - v) / S, 0);

export default function Lab3D(props: Props) {
  const L = (a: string, b: string) => pick(props.lang, a, b);
  const host = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null);
  const st = useRef<Stage | null>(null), now = useRef(props); now.current = props;
  const [mode, setMode] = useState<Mode>('std'), [err, setErr] = useState(''), [ready, setReady] = useState(0), [help, setHelp] = useState(true);
  useEffect(() => { const t = setTimeout(() => setHelp(false), 9000); return () => clearTimeout(t); }, []);
  const world = useRef({ board: new THREE.Group(), parts: new THREE.Group(), cords: new THREE.Group(), marks: new THREE.Group(), guide: new THREE.Group(), pulses: [] as THREE.Mesh[], paths: [] as { curve: THREE.Curve<V>; dots: THREE.Mesh[] }[], labels: [] as { title: THREE.Sprite; top: V; on: boolean }[], devices: new Map<string, Device>(), views: new Map<number, PartView>(), flows: [] as { curve: THREE.Curve<V>; dots: THREE.Mesh[]; speed: number }[] });
  const { circuit, res, panels, cords, wires, sel, pend, guide, pressed, pos, points, point, blink } = props;
  syncBoard(circuit);
  const size = `${COLS}:${SUB}`;

  useEffect(() => {
    let s: Stage; try { s = new Stage(host.current!, document.body.classList.contains('lite')); } catch (e) { setErr(String((e as Error).message || e)); return; }
    st.current = s; const w = world.current; s.root.add(w.board, w.parts, w.cords, w.marks, w.guide);
    const still = reducedMotion();
    const grid = new THREE.GridHelper(400, 100, 0x3b4a66, 0x222b3d); grid.position.y = -0.95; s.scene.add(grid); s.ground.position.y = -0.94;
    // animation : points de courant et moteurs ; rien ne tourne quand il n'y a rien à animer
    let raf = 0, last = performance.now();
    // titres du guide : replacés quand la vue change, pour ne jamais se couvrir (le point choisi reste toujours affiché)
    const declutter = () => {
      if (!w.labels.length) return false;
      const { clientWidth: W, clientHeight: H } = s.renderer.domElement, unit = H / 2 / Math.tan(s.camera.fov * Math.PI / 360);
      const screen = (p: V) => { const k = unit / Math.max(0.1, p.distanceTo(s.camera.position)), q = p.clone().project(s.camera); return { x: (q.x + 1) * W / 2, y: (1 - q.y) * H / 2, k }; };
      s.camera.updateMatrixWorld();
      // places possibles autour du numéro, en pixels à l'écran : dessus, dessous, droite, gauche, plus haut (valable aussi en vue de dessus)
      const spots = w.labels.map(l => { const q = screen(l.top), W2 = l.title.scale.x * q.k, H2 = l.title.scale.y * q.k, r = 0.5 * q.k, dy = r + H2 / 2 + 2, dx = r + W2 / 2 + 2;
        const off: [number, number][] = [[0, -dy], [0, dy], [dx, 0], [-dx, 0], [0, -dy - H2 - 2]];
        return { w: W2, h: H2, at: off.map(([x, y]) => [q.x + x, q.y + y] as [number, number]), off, force: l.on }; });
      const badges = w.labels.map(l => { const q = screen(l.top); return { x: q.x, y: q.y, w: 0.8 * q.k, h: 0.8 * q.k }; });
      let changed = false;
      placeLabels(spots, badges).forEach((i, n) => { const t = w.labels[n].title, p = spots[n], [ox, oy] = p.off[Math.max(0, i)];
        const cx = 0.5 - ox / p.w, cy = 0.5 + oy / p.h; // le point d'ancrage du sprite décale l'étiquette à l'écran
        if (t.visible !== i >= 0 || Math.abs(t.center.x - cx) > 0.01 || Math.abs(t.center.y - cy) > 0.01) { t.visible = i >= 0; t.center.set(cx, cy); changed = true; } });
      return changed;
    };
    const tick = (t: number) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (t - last) / 1000); last = t; let live = false;
      for (const f of w.flows) { f.dots.forEach(d => { d.userData.t = (d.userData.t + dt * f.speed + 1) % 1; d.position.copy(f.curve.getPointAt(d.userData.t)); }); live = true; }
      for (const v of w.views.values()) if (v.spin?.userData.on) { v.spin.rotation.x += dt * 14; live = true; }
      // guide de mesure : anneaux qui clignotent, billes qui avancent de l'entrée vers la sortie
      if (!still) { const k = (t / 1300) % 1; for (const o of w.pulses) { o.scale.setScalar(1 + 0.7 * Math.sin(Math.PI * k)); (o.material as THREE.MeshBasicMaterial).opacity = 1 - 0.8 * Math.sin(Math.PI * k); live = true; }
        for (const f of w.paths) { f.dots.forEach((d, i) => d.position.copy(f.curve.getPointAt((i / f.dots.length + t / 2600) % 1))); live = true; } }
      if (declutter()) live = true;
      if (live) s.render(); };
    raf = requestAnimationFrame(tick); setReady(n => n + 1);
    return () => { cancelAnimationFrame(raf); s.dispose(); st.current = null; w.devices.clear(); w.views.clear(); w.flows = []; w.pulses = []; w.paths = []; w.labels = []; for (const g of [w.board, w.parts, w.cords, w.marks, w.guide]) g.clear(); };
  }, []);

  const frame = (v: ViewName | 'devices') => {
    const s = st.current; if (!s) return; const w = world.current;
    const b = v === 'devices' ? new THREE.Box3().setFromObject(w.board) : new THREE.Box3(new THREE.Vector3(-3, 0, -3), new THREE.Vector3(COLS + 1, 2, 18));
    if (v === 'iso' || v === 'devices') for (const d of w.devices.values()) b.expandByObject(d.group);
    if (w.parts.children.length) b.union(new THREE.Box3().setFromObject(w.parts));
    s.frame(b, -0.94); s.radius *= v === 'top' ? 0.7 : 0.66; s.view(v === 'devices' ? 'iso' : v);
  };

  useEffect(() => { const s = st.current, w = world.current; if (!s) return; w.board.children.forEach(dispose); w.board.clear(); w.board.add(buildBoard(mode === 'xray')); s.render(); }, [ready, size, mode === 'xray']);

  // ─ appareils ─ (la face avant est redessinée seulement quand son contenu change)
  useEffect(() => {
    const s = st.current, w = world.current; if (!s) return;
    let added = false;
    for (const [k, d] of w.devices) if (!panels.some(p => p.key === k)) { s.root.remove(d.group); dispose(d.group); w.devices.delete(k); }
    for (const p of panels) {
      let d = w.devices.get(p.key);
      if (!d) {
        const W = p.w / S, H = BENCH_H / S, group = new THREE.Group(), canvas = document.createElement('canvas'); canvas.width = p.w; canvas.height = BENCH_H;
        const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); face.position.set(0, H / 2, 0.03); face.userData.device = p.key;
        const hit = box(W, H, 3.4, new THREE.MeshStandardMaterial({ color: 0x262b36, roughness: 0.55, metalness: 0.25 }), 0, H / 2, -1.71); hit.userData.device = p.key;
        const knobs = p.hots.filter(h => h.a !== undefined).map(h => { const k = new THREE.Group(); k.position.copy(local(p, h.u, h.v)); const body = cyl(h.r / S, 0.7, new THREE.MeshStandardMaterial({ color: 0x39404d, roughness: 0.35, metalness: 0.5 })); body.rotation.x = Math.PI / 2; body.position.z = 0.35;
          const mark = box(0.1, h.r / S * 0.8, 0.05, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, h.r / S * 0.45, 0.72); k.add(body, mark); k.userData.device = p.key; k.userData.hot = h.name; group.add(k); return k; });
        group.add(face, hit); const [x, z] = now.current.pos[p.key] ?? home(p, panels); group.position.set(x, -0.94, z); s.root.add(group);
        d = { group, face, canvas, tex, markup: '', knobs, hit, panel: p }; w.devices.set(p.key, d); added = true;
      }
      d.panel = p; const saved = pos[p.key] ?? home(p, panels); d.group.position.set(saved[0], -0.94, saved[1]);
      p.hots.filter(h => h.a !== undefined).forEach((h, i) => { if (d!.knobs[i]) d!.knobs[i].rotation.z = -h.a! * Math.PI / 180; });
      let markup = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={p.w} height={BENCH_H} viewBox={`${p.x} ${BENCH_Y0} ${p.w} ${BENCH_H}`}>{p.node}</svg>);
      for (const [a, b] of Object.entries(CSS)) markup = markup.split(a).join(b);
      if (markup !== d.markup) { d.markup = markup; const dev = d, img = new Image(); img.onload = () => { if (dev.markup !== markup) return; const c = dev.canvas.getContext('2d')!; c.clearRect(0, 0, dev.canvas.width, dev.canvas.height); c.drawImage(img, 0, 0); dev.tex.needsUpdate = true; st.current?.render(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup); }
    }
    if (added) frame('iso'); else s.render();
  });

  // ─ composants et fils ─
  const volts = res ? stripVolts(circuit, res.pinV) : null;
  const currents = res && mode === 'amp' ? wireCurrents(circuit, res.sol.iElem) : null;
  const vmax = res ? Math.max(1, ...Object.values(res.pinV).map(Math.abs)) : 1;
  const psu = panels.some(p => p.key === 'psu'), bat = circuit.parts.find(p => p.type === 'battery');
  const sig = JSON.stringify([circuit.parts, wires, sel, mode, [...pressed], psu, size, mode === 'volt' && res ? Object.values(res.pinV).map(v => v.toFixed(1)) : 0, currents ? [...currents].map(([k, i]) => k + ':' + i.toPrecision(2)) : 0]);
  useEffect(() => {
    const s = st.current, w = world.current; if (!s) return;
    w.parts.children.forEach(dispose); w.parts.clear(); w.views.clear(); w.flows = [];
    const lit = (o: THREE.Object3D) => o.traverse(c => { const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.emissive) { m.emissive.set('#19e3cf'); m.emissiveIntensity = 0.3; } });
    const modules = circuit.parts.filter(p => isModule(p) && p.views.breadboard).flatMap(partPins);
    let nBat = 0;
    for (const p of circuit.parts) {
      if (!p.views.breadboard || !LIB[p.type]) continue;
      if (isModule(p)) { const g = buildModule(p, s.render); if (sel?.k === 'part' && sel.id === p.id) lit(g); w.parts.add(g); continue; }
      const view = buildPart(p, pressed.has(p.id)); w.views.set(p.id, view); w.parts.add(view.group); if (sel?.k === 'part' && sel.id === p.id) lit(view.group);
      if (p.type === 'battery' && !(psu && p.id === bat?.id)) { // pile à côté de la plaque, avec ses deux fils
        const b = buildBattery(p, (modules.length ? Math.min(...modules.map(q => q.x)) / 100 - 7 : -6.5), 4 + nBat++ * 4.5); w.parts.add(b.group);
        for (const q of partPins(p)) { const from = q.pin === '+' ? b.plus : b.minus, to = at(q.x, q.y, 0.4); b.group.add(tube([from, from.clone().add(new THREE.Vector3(1.2, 1.2, 0)), from.clone().lerp(to, 0.55).setY(2.4), to.clone().setY(1.6), to], 0.17, new THREE.MeshStandardMaterial({ color: q.pin === '+' ? 0xd62839 : 0x1b1d22, roughness: 0.4 }))); }
      }
    }
    wires.forEach((q, i) => {
      const a = at(q.a[0], q.a[1]), b = at(q.b[0], q.b[1]), h = holeAt(q.a[0], q.a[1]), v = mode === 'volt' && h && volts ? volts(h) : undefined;
      const built = buildWire(a, b, mode === 'volt' ? (v === undefined ? '#6b7280' : heat(v, vmax)) : q.col, sel?.k === 'wire' && sel.id === q.id, (i % 4) * 0.22, q.via.map(p => at(p[0], p[1])), q.lift ?? 1);
      built.group.userData.wireId = q.id; w.parts.add(built.group);
      const cur = currents?.get(q.id);
      if (cur !== undefined && Math.abs(cur) > 1e-6) { const dots = Array.from({ length: Math.max(2, Math.round(built.curve.getLength() / 1.2)) }, (_, k, ) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe14d })); d.userData.t = k; d.raycast = () => {}; return d; });
        dots.forEach((d, k) => { d.userData.t = k / dots.length; d.position.copy(built.curve.getPointAt(k / dots.length)); }); built.group.add(...dots);
        const t = tag(fmt(Math.abs(cur), 'A'), 0.55, '#1b1300', '#ffe14d'); t.position.copy(built.curve.getPointAt(0.5)).y += 0.7; built.group.add(t);
        // vitesse : logarithme du courant (sinon on ne verrait rien sous quelques mA)
        w.flows.push({ curve: built.curve, dots, speed: Math.sign(cur) * (0.6 + Math.log10(1 + Math.abs(cur) * 1000)) * 3 / built.curve.getLength() }); }
    });
    // tensions : une pastille colorée par bande reliée ; repères : nom de chaque broche
    if (mode === 'volt' && volts) { const done = new Set<string>(); for (const p of circuit.parts) for (const q of partPins(p)) if (q.hole) { const k = strip(q.hole); if (done.has(k)) continue; done.add(k); const v = volts(q.hole); if (v === undefined) continue;
      const [c, side] = k.split(':'); const col = heat(v, vmax), m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, depthWrite: false });
      if (side === 't' || side === 'b') { const o = box(0.7, 0.05, 4.7, m, +c, 0.04, side === 't' ? 5 : 11); o.castShadow = false; w.parts.add(o); }
      const t = tag(fmt(v, 'V'), 0.55, '#fff', col); t.position.copy(at(q.x, q.y, 2.5)); w.parts.add(t); } }
    if (mode === 'pins') for (const p of circuit.parts) if (!isModule(p)) for (const q of partPins(p)) if (q.hole) { const t = tag(`${p.label}.${q.pin} · ${now.current.holeName(q.hole)}`, 0.45, '#23262d', '#f4f2e8'); t.position.copy(at(q.x, q.y, 3.4)); w.parts.add(t); }
    s.render();
  }, [ready, sig]);

  // cadrage à l'ouverture et au changement de plaque (après la construction : avec ou sans appareils)
  useEffect(() => { if (ready) frame('iso'); }, [ready, size]);

  // écrans des afficheurs : redessinés sans reconstruire les pièces
  useEffect(() => { for (const [id, v] of world.current.views) v.screen?.(props.screens?.[id]); st.current?.render(); }, [ready, sig, JSON.stringify(Object.values(props.screens ?? {}).map(s => s.lines ?? s.px?.join('')))]);

  // luminosité des LED et rotation des moteurs : à chaque image de la simulation, sans rien reconstruire
  useEffect(() => {
    for (const p of circuit.parts) { const v = world.current.views.get(p.id); if (!v) continue; const i = Math.abs(res?.sol.iElem[p.label] ?? 0); v.glow?.(Math.min(1, i / 0.015)); if (v.spin) v.spin.userData.on = i > 0.005; }
    st.current?.render();
  });

  // ─ cordons des sondes et de l'alimentation, repères de saisie ─
  useEffect(() => {
    const s = st.current, w = world.current; if (!s) return;
    w.cords.children.forEach(dispose); w.cords.clear(); w.marks.children.forEach(dispose); w.marks.clear();
    for (const c of cords) {
      const [dk, jack] = c.from.split(':'), d = w.devices.get(dk), h = d?.panel.hots.find(h => h.name === jack); if (!d || !h) continue;
      const from = local(d.panel, h.u, h.v).add(d.group.position).add(new THREE.Vector3(0, 0, 0.3)), to = holeAtPoint(c.to, 0.1);
      const g = new THREE.Group(); g.userData.cord = c.key; const m = new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.4 });
      g.add(tube([from, from.clone().add(new THREE.Vector3(0, -0.4, 2.2)), from.clone().lerp(to, 0.6).setY(2.2), to.clone().setY(4), to.clone().setY(2.2)], 0.15, m), cyl(0.32, 1.8, m, to.x, 1.6, to.z, 14), cyl(0.07, 0.9, new THREE.MeshStandardMaterial({ color: 0xd5d9e0, metalness: 0.9, roughness: 0.3 }), to.x, 0.35, to.z, 8));
      w.cords.add(g);
    }
    const ring = (hole: string, color: number, r: number) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 8, 28), new THREE.MeshBasicMaterial({ color })); o.rotation.x = Math.PI / 2; o.position.copy(holeAtPoint(hole, 0.12)); o.raycast = () => {}; w.marks.add(o); };
    if (pend) ring(pend, 0x19e3cf, 0.5);
    for (const h of guide) ring(h, 0xffb020, 0.65);
    s.render();
  }, [ready, JSON.stringify([cords.map(c => [c.from, c.to]), pos, panels.map(p => p.key), pend, guide, size])]);

  // ─ guide de mesure : repères numérotés, trajet, prises à brancher ─
  useEffect(() => {
    const s = st.current, w = world.current; if (!s) return;
    w.guide.children.forEach(dispose); w.guide.clear(); w.pulses = []; w.paths = []; w.labels = [];
    const flat = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false });
    const pulse = (pos: V, color: string, r: number, upright = false) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.1, 8, 32), flat(color)); if (!upright) o.rotation.x = Math.PI / 2; o.position.copy(pos); o.renderOrder = 9; o.raycast = () => {}; w.pulses.push(o); w.guide.add(o); };
    points.forEach((p, i) => {
      const base = holeAtPoint(p.hole, 0.2), top = base.clone().setY(2.6 + (i % 3) * 1.4), on = p.n === point;
      pulse(base, p.color, 0.55);
      const g = new THREE.Group(); g.userData.markN = p.n;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(on ? 0.55 : 0.4, 16, 12), flat(p.color)); ball.position.copy(top); ball.renderOrder = 9;
      const stem = tube([base, base.clone().lerp(top, 0.5), top], 0.05, flat(p.color));
      const badge = tag(String(p.n), on ? 1 : 0.8, '#fff', p.color); badge.position.copy(top);
      const t = tag(p.title, on ? 0.95 : 0.65, '#fff', p.color); t.position.copy(top);
      g.add(stem, ball, badge, t); w.guide.add(g); w.labels.push({ title: t, top, on });
      const a = points.find(q => q.n === p.from); if (!a) return;
      const from = holeAtPoint(a.hole, 0.3), to = holeAtPoint(p.hole, 0.3), mid = from.clone().lerp(to, 0.5).setY(1.6 + from.distanceTo(to) * 0.16);
      const curve = new THREE.QuadraticBezierCurve3(from, mid, to) as unknown as THREE.Curve<V>;
      const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.07, 6), new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.55, depthTest: false })); line.raycast = () => {}; w.guide.add(line);
      const dots = Array.from({ length: Math.max(2, Math.round(curve.getLength() / 1.6)) }, (_, k) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), flat('#ffffff')); d.position.copy(curve.getPointAt(k / 8 % 1)); d.renderOrder = 9; d.raycast = () => {}; return d; });
      w.guide.add(...dots); w.paths.push({ curve, dots });
    });
    for (const b of blink) { const [dk, jack] = b.split(':'), d = w.devices.get(dk), h = d?.panel.hots.find(h => h.name === jack); if (!d || !h) continue;
      const at = local(d.panel, h.u, h.v).add(d.group.position).add(new THREE.Vector3(0, 0, 0.5)); pulse(at, '#19e3cf', 0.65, true);
      const t = tag(jack + ' ▼', 0.6, '#0b0e17', '#19e3cf'); t.position.copy(at).y += 1.2; w.guide.add(t); }
    w.labels.sort((a, b) => +b.on - +a.on);
    s.render();
  }, [ready, JSON.stringify([points, point, blink, pos, panels.map(p => p.key), size])]);

  // ─ souris et doigts ─
  useEffect(() => {
    const s = st.current, w = world.current; if (!s) return; const el = s.renderer.domElement;
    type Drag = { k: 'part'; id: number; off: V; moved: boolean } | { k: 'device'; key: string; off: V; moved: boolean } | { k: 'wire'; y: number; moved: boolean } | { k: 'knob'; turn: (n: number) => Hot['turn']; y: number; hot: string; key: string; moved: boolean; x: number };
    let drag: Drag | null = null, down: [number, number] | null = null; const hover = new THREE.Group(); s.scene.add(hover);
    const ray = (e: PointerEvent) => { const r = el.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), s.camera); return rc; };
    const onPlane = (e: PointerEvent, y: number) => ray(e).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3());
    const find = (o: THREE.Object3D | null, key: string) => { while (o && o.userData[key] === undefined) o = o.parent; return o?.userData[key]; };
    const what = (e: PointerEvent) => {
      // les repères passent devant tout, sauf quand une pointe attend son trou
      if (!now.current.aiming) { const m = ray(e).intersectObject(w.guide, true)[0]; const n = m && find(m.object, 'markN') as number | undefined; if (n !== undefined) return { k: 'mark' as const, n }; }
      const hit = ray(e).intersectObjects([...[...w.devices.values()].map(d => d.group), ...now.current.aiming ? [] : [w.cords, w.parts]], true)[0];
      if (hit) {
        const key = find(hit.object, 'device') as string | undefined;
        if (key) { const d = w.devices.get(key)!, p = d.panel; const name = find(hit.object, 'hot') as string | undefined;
          let h = p.hots.find(h => h.name === name);
          if (!h) { const q = d.group.worldToLocal(hit.point.clone()), u = q.x * S + p.w / 2, v = BENCH_H - q.y * S; if (q.z > -0.1) h = p.hots.filter(h => Math.hypot(h.u - u, h.v - v) <= h.r * 1.25).sort((a, b) => a.r - b.r)[0]; }
          return { k: 'device' as const, key, hot: h, point: hit.point }; }
        const cord = find(hit.object, 'cord') as string | undefined; if (cord) return { k: 'cord' as const, key: cord };
        const wire = find(hit.object, 'wireId') as number | undefined; if (wire !== undefined) return { k: 'wire' as const, id: wire, pt: find(hit.object, 'pt') as number | undefined, point: hit.point };
        const id = find(hit.object, 'partId') as number | undefined; // le repère 0 V n'est pas un composant : on vise le trou qu'il marque
        if (id !== undefined && now.current.circuit.parts.find(p => p.id === id)?.type !== 'ground') return { k: 'part' as const, id };
      }
      const q = onPlane(e, 0), h = q && holeAt(q.x * 100, q.z * 100); return h ? { k: 'hole' as const, hole: h } : null;
    };
    const pin = (p: V | null) => p && { x: p.x, z: p.z };
    const pdown = (e: PointerEvent) => {
      if (e.button !== 0) return; down = [e.clientX, e.clientY]; setHelp(false); if (tip.current) tip.current.style.display = 'none';
      const t = what(e), q = now.current; if (!t) return;
      if (t.k === 'mark') s.controls.enabled = false;
      if (t.k === 'device') {
        if (t.hot?.turn) drag = { k: 'knob', turn: () => undefined, hot: t.hot.name, key: t.key, y: e.clientY, x: e.clientX, moved: false };
        else if (!t.hot) { const d = w.devices.get(t.key)!, p = pin(onPlane(e, t.point.y))!; drag = { k: 'device', key: t.key, off: new THREE.Vector3(p.x - d.group.position.x, t.point.y, p.z - d.group.position.z), moved: false }; }
        s.controls.enabled = false;
      } else if (t.k === 'wire') {
        const p = pin(onPlane(e, t.point.y)); if (p) { q.onWireGrab(t.id, p.x * 100, p.z * 100, t.pt); drag = { k: 'wire', y: t.point.y, moved: false }; }
        s.controls.enabled = false;
      } else if (t.k === 'part') {
        const part = q.circuit.parts.find(p => p.id === t.id)!;
        if (q.onPart(part) === 'drag' && !isModule(part)) { const p = pin(onPlane(e, 1))!, a = part.views.breadboard!.at; drag = { k: 'part', id: t.id, off: new THREE.Vector3(p.x - a[0] / 100, 1, p.z - a[1] / 100), moved: false }; }
        s.controls.enabled = false;
      }
      if (drag) el.setPointerCapture(e.pointerId);
    };
    const describe = (t: ReturnType<typeof what>): string => {
      const q = now.current; if (!t) return '';
      if (t.k === 'hole') { const v = q.res ? stripVolts(q.circuit, q.res.pinV)(t.hole) : undefined; return `${q.holeName(t.hole)}${v !== undefined ? ' · ' + fmt(v, 'V') : ''}`; }
      if (t.k === 'part') { const p = q.circuit.parts.find(p => p.id === t.id); if (!p) return ''; const i = q.res?.sol.iElem[p.label];
        const ends = q.res ? partPins(p).map(x => q.res!.pinV[`${p.id}.${x.pin}`]) : []; const u = ends.length === 2 && ends[0] !== undefined && ends[1] !== undefined ? Math.abs(ends[0] - ends[1]) : undefined;
        return [p.label, p.props[LIB[p.type]?.prop] ?? p.props.pn, u !== undefined ? 'U = ' + fmt(u, 'V') : '', i !== undefined ? 'I = ' + fmt(Math.abs(i), 'A') : '', u !== undefined && i !== undefined ? 'P = ' + fmt(u * Math.abs(i), 'W') : ''].filter(Boolean).join(' · '); }
      if (t.k === 'device') return t.hot?.name ?? '';
      return '';
    };
    const clearHover = () => { hover.children.forEach(dispose); hover.clear(); };
    const pmove = (e: PointerEvent) => {
      if (tip.current) tip.current.style.display = 'none';
      if (drag) {
        if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) drag.moved = true; if (!drag.moved) return;
        if (drag.k === 'knob') { const n = Math.trunc((drag.y - e.clientY + (e.clientX - drag.x)) / 6); if (n) { drag.y = e.clientY; drag.x = e.clientX; const d = drag; w.devices.get(d.key)?.panel.hots.find(h => h.name === d.hot)?.turn?.(n); } return; }
        if (drag.k === 'wire') { const p = onPlane(e, drag.y); if (p) now.current.onWireMove(p.x * 100, p.z * 100); return; }
        const p = onPlane(e, drag.off.y); if (!p) return;
        if (drag.k === 'device') { const d = w.devices.get(drag.key)!; d.group.position.set(p.x - drag.off.x, d.group.position.y, p.z - drag.off.z); s.render(); }
        else { if (!(drag as { started?: boolean }).started) { (drag as { started?: boolean }).started = true; now.current.onDragStart(); } now.current.onMovePart(drag.id, (p.x - drag.off.x) * 100, (p.z - drag.off.z) * 100); }
        return;
      }
      if (e.buttons) return;
      const t = what(e); clearHover();
      el.style.cursor = !t ? 'grab' : t.k === 'hole' ? 'crosshair' : t.k === 'device' ? (t.hot?.turn ? 'ns-resize' : t.hot ? 'pointer' : 'move') : 'pointer';
      // les trous reliés à celui qu'on survole s'allument : c'est l'intérieur de la plaque
      if (t?.k === 'hole') { const k = strip(t.hole), m = new THREE.MeshBasicMaterial({ color: 0x19e3cf, transparent: true, opacity: 0.8, depthWrite: false });
        for (let c = 0; c < COLS; c++) for (const r of ['T+', 'T-', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'B+', 'B-']) if (strip(`${c}:${r}`) === k) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), m); o.rotation.x = -Math.PI / 2; o.position.copy(holeAtPoint(`${c}:${r}`, 0.03)); hover.add(o); } }
      const text = describe(t); if (tip.current && text) { const r = wrap.current!.getBoundingClientRect(); tip.current.textContent = text; tip.current.style.display = 'block'; tip.current.style.left = `${Math.min(r.width - 220, e.clientX - r.left + 14)}px`; tip.current.style.top = `${e.clientY - r.top + 16}px`; }
      s.render();
    };
    const pup = (e: PointerEvent) => {
      const d = drag, from = down; drag = null; down = null; s.controls.enabled = true; if (!from) return;
      const click = Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5, q = now.current;
      if (d?.k === 'device' && d.moved) { const g = w.devices.get(d.key)!.group; q.onPos({ ...q.pos, [d.key]: [+g.position.x.toFixed(2), +g.position.z.toFixed(2)] }); return; }
      if (d?.k === 'wire') q.onWireDrop();
      if (d?.moved || !click) return;
      const t = what(e); if (!t) { q.onBackground(); return; }
      if (t.k === 'mark') q.onPoint(t.n);
      else if (t.k === 'hole') q.onHole(t.hole);
      else if (t.k === 'wire') q.onWire(t.id);
      else if (t.k === 'cord') q.cords.find(c => c.key === t.key)?.clear?.();
      else if (t.k === 'device' && t.hot) { if (t.hot.click) t.hot.click(); else if (t.hot.turn && d?.k === 'knob') { const dev = w.devices.get(t.key)!; const c = local(dev.panel, t.hot.u, t.hot.v).add(dev.group.position).project(s.camera); const r = el.getBoundingClientRect(); t.hot.turn(e.clientX > (c.x + 1) / 2 * r.width + r.left ? 1 : -1); } }
      else if (t.k === 'part') { const p = q.circuit.parts.find(p => p.id === t.id); if (p && isModule(p)) { const v = onPlane(e, 0.5); const near = v && partPins(p).find(x => Math.hypot(x.x / 100 - v.x, x.y / 100 - v.z) < 0.7); if (near?.hole) q.onHole(near.hole); } }
    };
    const dbl = (e: MouseEvent) => { const t = what(e as PointerEvent); if (t?.k === 'wire' && t.pt !== undefined) now.current.onWirePoint(t.id, t.pt); };
    el.addEventListener('dblclick', dbl);
    const leave = () => { clearHover(); if (tip.current) tip.current.style.display = 'none'; s.render(); };
    // capture : la pièce saisie doit désactiver la rotation avant qu'OrbitControls ne la commence
    el.addEventListener('pointerdown', pdown, true); el.addEventListener('pointermove', pmove); el.addEventListener('pointerup', pup); el.addEventListener('pointercancel', pup); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('dblclick', dbl); el.removeEventListener('pointerdown', pdown, true); el.removeEventListener('pointermove', pmove); el.removeEventListener('pointerup', pup); el.removeEventListener('pointercancel', pup); el.removeEventListener('pointerleave', leave); clearHover(); s.scene.remove(hover); };
  }, [ready]);

  if (err) return <div className="v3d"><p className="err" style={{ padding: 16 }}>WebGL : {err}</p></div>;
  const modes: [Mode, string][] = [['std', L('Normal', 'Normal')], ['volt', L('Tension', 'Voltage')], ['amp', L('Courant', 'Current')], ['xray', L('Rayon X', 'X-ray')], ['pins', L('Repères', 'Labels')]];
  return <div className="lab3d" ref={wrap} aria-label={L('Laboratoire 3D', '3D lab')}>
    <div className="lab3d-host" ref={host} />
    <div className="lab3d-bar" role="toolbar">
      {modes.map(([k, n]) => <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)}>{n}</button>)}
    </div>
    <div className="lab3d-views" role="toolbar">
      <button onClick={() => frame('iso')}>3/4</button><button onClick={() => frame('top')}>{L('Dessus', 'Top')}</button><button onClick={() => frame('front')}>{L('Face', 'Front')}</button>
      {panels.length > 0 && <button onClick={() => props.onPos({})}>{L('Ranger les appareils', 'Tidy instruments')}</button>}
      <button aria-label="⛶" onClick={() => document.fullscreenElement ? document.exitFullscreen() : (wrap.current?.closest('.bench') ?? wrap.current)?.requestFullscreen()}>⛶</button>
    </div>
    {(mode === 'volt' || mode === 'amp') && !res && <div className="lab3d-note">▶ {L('Lancez la simulation pour voir les valeurs.', 'Run the simulation to see the values.')}</div>}
    {help && <div className="lab3d-help">{L('Glisser le fond : tourner · clic droit : déplacer la vue · molette : zoom. Glissez les appareils et les composants. Cliquez deux trous pour poser un fil.', 'Drag the background: rotate · right-drag: pan · wheel: zoom. Drag instruments and parts. Click two holes to add a wire.')}</div>}
    <div className="lab3d-tip" ref={tip} />
  </div>;
}
