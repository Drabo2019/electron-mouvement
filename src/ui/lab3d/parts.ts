// Plaque et composants en volume. Unité : un pas de plaque (100 mils, 2,54 mm) ; le dessus de la plaque est à y = 0.
import * as THREE from 'three';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import BoardArt, { boardLook, type Feat } from '../BoardArt';
import type { Part, Circuit } from '../../core/circuit';
import { COLS, ROWS, SUB, holeXY, isModule, partPins } from '../../core/breadboard';
import { BOARDS } from '../../core/boards';
import { LIB, parseValue, potPos } from '../../core/library';
import { bands, capCode, ledColor } from '../PartArt';
import { drawScreen, moduleBox, moduleFeats, pinX } from '../ModuleArt';
import { SENSORS } from '../../core/sensors';
import type { Screen } from '../../core/sensorlibs';

export type V = THREE.Vector3;
export const at = (x: number, y: number, h = 0) => new THREE.Vector3(x / 100, h, y / 100); // coordonnées de plaque (mils) → scène

const std = (color: string | number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const metal = (color = 0xd0d5dd) => std(color, { metalness: 0.9, roughness: 0.28 });
export function mesh(g: THREE.BufferGeometry, m: THREE.Material, pos?: V, shadow = true) { const o = new THREE.Mesh(g, m); if (pos) o.position.copy(pos); o.castShadow = shadow; o.receiveShadow = true; return o; }
export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, new THREE.Vector3(x, y, z));
export const cyl = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 28) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, new THREE.Vector3(x, y, z));
export const tube = (points: V[], r: number, m: THREE.Material, curve?: THREE.Curve<V>) => mesh(new THREE.TubeGeometry(curve ?? new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.15), 40, r, 8), m);

// texte imprimé sur une petite image : étiquette flottante (sprite) ou marquage à plat
export function textTexture(text: string, color = '#fff', bg = '#1b2130') {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; const font = '700 44px system-ui,sans-serif'; g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 28; c.height = 60; g.font = font;
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 14); g.fill(); }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function tag(text: string, size = 0.7, color = '#fff', bg = '#1b2130') {
  const t = textTexture(text, color, bg); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(size * t.image.width / 60, size, 1); s.renderOrder = 10; s.raycast = () => {}; return s;
}
const flat = (text: string, h: number, color = '#fff') => { const t = textTexture(text, color, ''); const m = mesh(new THREE.PlaneGeometry(h * t.image.width / 60, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }), undefined, false); m.rotation.x = -Math.PI / 2; return m; };

// ─── plaque ───
export function buildBoard(xray: boolean): THREE.Group {
  const g = new THREE.Group(), cu = SUB === 'cu', W = COLS + 3, D = 19.4, x0 = -2, z0 = -1.7, P = 40; // P : pixels par pas
  const c = document.createElement('canvas'); c.width = W * P; c.height = Math.round(D * P); const k = c.getContext('2d')!;
  const X = (col: number) => (col - x0) * P, Z = (mil: number) => (mil / 100 - z0) * P;
  k.fillStyle = cu ? '#b87636' : '#ecE9dc'; k.fillRect(0, 0, c.width, c.height);
  if (!cu) { k.fillStyle = '#c9c5b5'; k.fillRect(X(-1.1), Z(752), (COLS + 1.2) * P, 0.96 * P); }
  for (const [rail, y] of [['+', -62], ['−', 162], ['+', 1438], ['−', 1662]] as const) { k.fillStyle = rail === '+' ? '#d62839' : '#2f6fd1'; k.fillRect(X(-0.6), Z(y) - 3, (COLS + 0.2) * P, 6); }
  k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 ${P * 0.5}px system-ui,sans-serif`; k.fillStyle = cu ? '#3a2410' : '#6f6b5c';
  for (const [r, y] of ROWS) for (const col of [-1.35, COLS + 0.35]) k.fillText(r.length === 1 ? r : r[1] === '+' ? '+' : '−', X(col), Z(y));
  for (let i = 0; i < COLS; i++) if (i === 0 || (i + 1) % 5 === 0) for (const y of [215, 1385]) k.fillText(String(i + 1), X(i), Z(y));
  for (const [, y] of ROWS) for (let i = 0; i < COLS; i++) {
    if (cu) { k.fillStyle = '#e6c27a'; k.fillRect(X(i) - P * 0.27, Z(y) - P * 0.27, P * 0.54, P * 0.54); }
    else { k.fillStyle = '#8f8c80'; k.fillRect(X(i) - P * 0.19, Z(y) - P * 0.19, P * 0.38, P * 0.38); k.fillStyle = '#121317'; k.fillRect(X(i) - P * 0.13, Z(y) - P * 0.13, P * 0.26, P * 0.26); }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const see = { transparent: xray, opacity: xray ? 0.3 : 1 };
  const body = box(W, 0.9, D, std(cu ? 0xa8662c : 0xdedac9, see), x0 + W / 2, -0.46, z0 + D / 2); body.castShadow = !xray; g.add(body);
  const top = mesh(new THREE.PlaneGeometry(W, D), std(0xffffff, { map: tex, roughness: 0.65, transparent: xray, opacity: xray ? 0.55 : 1 }), new THREE.Vector3(x0 + W / 2, 0, z0 + D / 2), false); top.rotation.x = -Math.PI / 2; g.add(top);
  // rayon X : les lames métalliques cachées sous le plastique (ce qui relie les trous entre eux)
  if (xray && !cu) { const clip = metal(0xd9b25a);
    for (let i = 0; i < COLS; i++) for (const z of [5, 11]) g.add(box(0.42, 0.12, 4.5, clip, i, -0.2, z));
    for (const z of [0, 1, 15, 16]) g.add(box(COLS - 0.6, 0.12, 0.42, clip, (COLS - 1) / 2, -0.2, z)); }
  return g;
}

// patte : sort du trou, monte puis rejoint le corps du composant
const leg = (from: V, to: V, m = metal()) => tube([from.clone().setY(-0.3), from.clone().setY(to.y * 0.75), from.clone().lerp(to, 0.3).setY(to.y), to], 0.09, m);

// corps allongé couché entre deux pattes : renvoie le groupe orienté de la 1re broche vers la 2e
function axial(a: V, b: V, h: number, len: number) {
  const mid = a.clone().add(b).multiplyScalar(0.5).setY(h); const dir = b.clone().sub(a).setY(0).normalize();
  const body = new THREE.Group(); body.position.copy(mid); body.rotation.y = Math.atan2(-dir.z, dir.x);
  const ends = [mid.clone().addScaledVector(dir, -len / 2), mid.clone().addScaledVector(dir, len / 2)];
  return { body, legs: [leg(a, ends[0]), leg(b, ends[1])], mid };
}
const lying = (r: number, len: number, m: THREE.Material, x = 0) => { const o = cyl(r, len, m, x, 0, 0); o.rotation.z = Math.PI / 2; return o; };

export interface PartView { group: THREE.Group; glow?: (i: number) => void; spin?: THREE.Object3D; screen?: (s?: Screen) => void }
export function buildPart(p: Part, pressed: boolean): PartView {
  const g = new THREE.Group(), view: PartView = { group: g }; g.userData.partId = p.id;
  const d = LIB[p.type], pins = partPins(p); if (!pins.length) return view;
  const P = pins.map(q => at(q.x, q.y)), n = P.length, black = std(0x1c1f26, { roughness: 0.42 });
  const centre = P.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(n);
  const two = (h: number, len: number) => { const q = axial(P[0], P[1], h, len); g.add(...q.legs, q.body); return q; };
  const name = (y: number) => { const t = tag(p.label, 0.55); t.position.set(centre.x, y, centre.z); g.add(t); };

  if (d.kind === 'N') { sensorModule(p, P, view); name(4); return view; }
  if (p.type === 'ground') { g.add(cyl(0.3, 0.12, black, P[0].x, 0.07, P[0].z)); const t = tag('0 V', 0.6); t.position.set(P[0].x, 0.8, P[0].z); g.add(t); return view; }
  if (p.type === 'battery') { for (const [i, q] of pins.entries()) g.add(cyl(0.26, 0.4, std(q.pin === '+' ? 0xd62839 : 0x1b1d22), P[i].x, 0.22, P[i].z)); return view; }

  if (p.type === 'resistor') {
    const q = two(0.75, 2.2), tan = std(0xd9bd86, { roughness: 0.55 });
    q.body.add(lying(0.36, 1.7, tan), lying(0.46, 0.45, tan, -0.72), lying(0.46, 0.45, tan, 0.72));
    bands(p.props.resistance).forEach((c, i) => q.body.add(lying(i === 0 || i === 3 ? 0.47 : 0.375, i === 3 ? 0.09 : 0.13, std(c, i > 1 && c === '#c9a227' ? { metalness: 0.7, roughness: 0.3 } : {}), [-0.72, -0.3, 0.02, 0.72][i])));
    name(1.9); return view;
  }
  if (p.type === 'diode') { const q = two(0.65, 1.9); q.body.add(lying(0.38, 1.9, black), lying(0.39, 0.22, metal(), 0.6)); name(1.7); return view; }
  if (p.type === 'capacitor') {
    const C = parseValue(p.props.capacitance, 1e-7), dir = P[1].clone().sub(P[0]).normalize();
    g.add(...[0, 1].map(i => leg(P[i], centre.clone().addScaledVector(dir, i ? 0.35 : -0.35).setY(0.9))));
    const body = new THREE.Group(); body.position.copy(centre); body.rotation.y = Math.atan2(-dir.z, dir.x); g.add(body);
    if (C >= 1e-6) { // chimique : bande « − » du côté de la 2e broche
      body.add(cyl(0.9, 2.1, std(0x16171d, { roughness: 0.35 }), 0, 1.85, 0), cyl(0.82, 0.06, metal(), 0, 2.92, 0));
      const stripe = mesh(new THREE.CylinderGeometry(0.915, 0.915, 2, 20, 1, true, Math.PI / 2 - 0.45, 0.9), std(0xc9ced6, { side: THREE.DoubleSide }), new THREE.Vector3(0, 1.85, 0)); body.add(stripe);
      const value = flat(p.props.capacitance ?? '', 0.5, '#23262d'); value.position.y = 2.96; body.add(value); name(3.7);
    } else { const disc = mesh(new THREE.SphereGeometry(0.8, 32, 20), std(0xd98a2b, { roughness: 0.45 }), new THREE.Vector3(0, 1.45, 0)); disc.scale.z = 0.38; body.add(disc);
      const code = flat(capCode(C), 0.55, '#3d2200'); code.rotation.x = 0; code.position.set(0, 1.45, 0.32); body.add(code); name(2.8); }
    return view;
  }
  if (p.type === 'led') {
    const col = ledColor(p.props.color), dir = P[1].clone().sub(P[0]).normalize();
    g.add(...[0, 1].map(i => leg(P[i], centre.clone().addScaledVector(dir, i ? 0.25 : -0.25).setY(1.2))));
    const lens = std(col, { transparent: true, opacity: 0.8, roughness: 0.15, emissive: new THREE.Color(col), emissiveIntensity: 0 });
    const body = new THREE.Group(); body.position.copy(centre).setY(1.2); body.rotation.y = Math.atan2(-dir.z, dir.x); g.add(body);
    const rim = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 28, 1, false, Math.PI / 2 + 0.65, Math.PI * 2 - 1.3), lens); // méplat : côté cathode
    body.add(rim, cyl(0.6, 0.8, lens, 0, 0.45, 0), mesh(new THREE.SphereGeometry(0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lens, new THREE.Vector3(0, 0.85, 0)));
    const light = new THREE.PointLight(col, 0, 9, 1.6); light.position.y = 1.1; body.add(light);
    view.glow = i => { lens.emissiveIntensity = i * 2.4; light.intensity = i * 22; }; name(3.1); return view;
  }
  if (p.type === 'button') {
    for (const q of P) g.add(box(0.2, 0.6, 0.2, metal(), q.x, 0.1, q.z));
    g.add(box(2.4, 0.8, 2.4, std(0x2c313c), centre.x, 0.75, centre.z), cyl(0.95, 0.12, metal(), centre.x, 1.2, centre.z), cyl(0.68, 0.55, std(pressed ? 0xff7a2b : 0x222730), centre.x, pressed ? 1.32 : 1.52, centre.z));
    name(2.9); return view;
  }
  if (p.type === 'potentiometer') {
    for (const q of P) g.add(box(0.18, 0.7, 0.18, metal(), q.x, 0.15, q.z));
    g.add(box(2.8, 1.5, 2.2, std(0x1f5bd6), centre.x, 1.15, centre.z - 0.4));
    const knob = new THREE.Group(); knob.position.set(centre.x, 2.3, centre.z - 0.4); knob.rotation.y = -(potPos(p) / 100 - 0.5) * Math.PI * 1.5;
    knob.add(cyl(0.8, 0.9, std(0xd9b77e)), box(0.16, 0.06, 0.75, std(0x3a2a00), 0, 0.47, -0.36)); g.add(knob); name(3.7); return view;
  }
  if (p.type === 'npn' || (d.kind === 'P' && n === 3)) {
    for (const q of P) g.add(box(0.16, 1.1, 0.12, metal(), q.x, 0.35, q.z));
    const shape = new THREE.Shape(); shape.absarc(0, 0, 1.15, 0, Math.PI, false); shape.closePath();
    const body = mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.7, bevelEnabled: false, curveSegments: 24 }), black); body.rotation.x = -Math.PI / 2; body.scale.y = 0.75; body.position.set(centre.x, 0.9, centre.z + 0.35); g.add(body);
    const t = flat(p.props.model ?? p.props.pn ?? '', 0.42); t.position.set(centre.x, 2.62, centre.z - 0.05); g.add(t);
    pins.forEach((q, i) => { const s = tag(q.pin, 0.42, '#23262d', '#f4f2e8'); s.position.set(P[i].x, 0.5, P[i].z + 1); g.add(s); }); name(3.3); return view;
  }
  if (p.type === 'dip8' || (d.kind === 'P' && n >= 4)) {
    const xs = P.map(q => q.x), zs = P.map(q => q.z), x1 = Math.min(...xs), x2 = Math.max(...xs), z1 = Math.min(...zs), z2 = Math.max(...zs);
    for (const q of P) { const side = q.z > centre.z ? -1 : 1; g.add(box(0.28, 0.85, 0.12, metal(), q.x, 0.3, q.z), box(0.28, 0.12, 0.45, metal(), q.x, 0.72, q.z + side * 0.22)); }
    const w = x2 - x1 + 0.9, dz = z2 - z1 - 0.35; g.add(box(w, 0.9, dz, black, centre.x, 1, centre.z));
    g.add(cyl(0.3, 0.02, std(0x0a0b0e), x1 - 0.45, 1.46, centre.z, 20), cyl(0.12, 0.03, std(0x9aa1ae), x1 - 0.05, 1.46, z2 - 0.55, 12));
    const t = flat(p.props.model ?? p.props.pn ?? p.label, 0.6); t.position.set(centre.x + 0.2, 1.47, centre.z); g.add(t);
    pins.forEach((q, i) => { const s = tag(q.pin, 0.34, '#23262d', '#f4f2e8'); s.position.set(P[i].x, 0.45, P[i].z + (q.y / 100 > centre.z ? 0.6 : -0.6)); g.add(s); }); name(2.3); return view;
  }
  if (p.type === 'relay') { for (const q of P) g.add(box(0.2, 0.7, 0.2, metal(), q.x, 0.2, q.z)); g.add(box(4.9, 2.4, 2, std(0x2563eb), centre.x, 1.7, centre.z)); pins.forEach((q, i) => { const s = tag(q.pin, 0.4); s.position.set(P[i].x, 0.5, P[i].z + 1.4); g.add(s); }); name(3.6); return view; }
  if (p.type === 'buzzer') { two(0.5, 0.6); g.add(cyl(1.15, 1, black, centre.x, 1.05, centre.z), cyl(0.2, 0.04, std(0x8b93a1), centre.x, 1.57, centre.z)); const plus = flat('+', 0.7); plus.position.set(centre.x - 0.6, 1.57, centre.z); g.add(plus); name(2.6); return view; }
  if (p.type === 'motor') { two(0.5, 0.8); const body = lying(0.95, 2.1, metal(0xaeb4be)); body.position.set(centre.x, 1.3, centre.z); g.add(body);
    const spin = new THREE.Group(); spin.position.set(centre.x + 1.4, 1.3, centre.z); const shaft = cyl(0.14, 0.7, metal()); shaft.rotation.z = Math.PI / 2; spin.add(shaft, box(0.15, 1.9, 0.35, std(0xffd54a), 0.35, 0, 0)); g.add(spin); view.spin = spin; name(3.1); return view; }
  if (p.type === 'servo') { for (const [i, q] of P.entries()) g.add(box(0.18, 0.8, 0.18, std(['#7a4a22', '#d62839', '#f5a524'][i] ?? '#888'), q.x, 0.25, q.z)); g.add(box(3, 1.8, 1.4, std(0x1d4ed8), centre.x, 1.5, centre.z), cyl(0.45, 0.3, std(0xeeeeee), centre.x + 0.7, 2.5, centre.z), box(2.1, 0.15, 0.35, std(0xeeeeee), centre.x - 0.1, 2.7, centre.z)); name(3.6); return view; }
  if (p.type === 'connector4') { g.add(box(4, 1, 1, black, centre.x, 0.55, centre.z)); for (const q of P) g.add(box(0.2, 1.1, 0.2, metal(0xc9a227), q.x, 0.9, q.z)); name(2.3); return view; }
  // pièce du catalogue à une ou deux pattes
  if (n >= 2) { const q = two(0.7, 1.9); q.body.add(lying(0.48, 1.9, std(0x3a414f))); } else g.add(cyl(0.45, 0.9, black, centre.x, 0.45, centre.z));
  name(1.9); return view;
}

// module capteur ou afficheur : sa carte surélevée sur la barrette, ses composants en volume (description de ui/ModuleArt.tsx)
function sensorModule(p: Part, P: V[], view: PartView) {
  const s = SENSORS[p.type], g = view.group, b = moduleBox(p.type), H = 0.75;
  const mid = P.reduce((a, q) => a.add(q), new THREE.Vector3()).divideScalar(P.length);
  const m = new THREE.Group(); m.position.set(mid.x, H, mid.z); if (p.views.breadboard!.rot) m.rotation.y = Math.PI; g.add(m); // repère : milieu de la barrette
  for (const q of P) g.add(box(0.22, 1.2, 0.22, metal(0xc9a227), q.x, 0.35, q.z), box(1, 0.45, 0.9, std(0x101115), q.x, 0.5, q.z));
  m.add(box(b.w / 100, 0.16, b.h / 100, std(s.pcb), 0, 0, (b.y + b.h / 2) / 100));
  s.pins.forEach((pin, i) => { const x = (pinX(p.type, i) - b.cx) / 100; const t = flat(pin, 0.42); t.rotation.z = Math.PI / 2; t.position.set(x, 0.1, -1.15); m.add(t, cyl(0.22, 0.08, metal(), x, 0.11, 0, 12)); });
  let layer = 0;
  for (const f of moduleFeats(p.type, p.props)) {
    const x = f.x / 100, z = f.y / 100, z0 = 0.08, h = Math.max(0.03, f.z / 100), paint = () => std(f.c, f.c === '#c3c8d0' || f.c === '#c9a227' ? { metalness: 0.8, roughness: 0.3 } : {});
    const lift = (layer++ % 7) * 0.002; // deux surfaces à la même hauteur scintillent
    if (f.k === 'box') { m.add(box(f.w / 100, h + lift, f.h / 100, paint(), x, z0 + (h + lift) / 2, z)); if (f.t) { const t = flat(f.t, 0.4, '#c3c8d2'); t.position.set(x, z0 + h + 0.03, z); m.add(t); } }
    else if (f.k === 'cyl') m.add(cyl(f.w / 200, h + lift, paint(), x, z0 + (h + lift) / 2, z));
    else if (f.k === 'dome') m.add(mesh(new THREE.SphereGeometry(f.w / 200, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(f.c, { transparent: true, opacity: 0.9, roughness: 0.25 }), new THREE.Vector3(x, z0 + (p.type === 'pir' ? 1.2 : 0.55), z)));
    else if (f.k === 'text') { const top = Math.max(0, ...moduleFeats(p.type, p.props).filter(o => o.k !== 'text' && Math.abs(o.x - f.x) <= o.w / 2 && Math.abs(o.y - f.y) <= o.h / 2).map(o => o.z / 100)); const t = flat(f.t!, f.h / 80, f.c); t.position.set(x, z0 + top + 0.05, z); m.add(t); }
    else { const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = Math.round(640 * f.h / f.w);
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const face = mesh(new THREE.PlaneGeometry(f.w / 100, f.h / 100), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), new THREE.Vector3(x, z0 + h + 0.04, z), false); face.rotation.x = -Math.PI / 2; m.add(face);
      view.screen = sc => { drawScreen(canvas.getContext('2d')!, canvas.width, canvas.height, p.type, sc); tex.needsUpdate = true; }; view.screen(); }
  }
}

// circuit imprimé d'une carte : le même dessin qu'en 2D, rendu une fois par modèle
const skins = new Map<string, { canvas: HTMLCanvasElement; done: Promise<void> }>();
function skin(type: string) {
  let s = skins.get(type); if (s) return s;
  const b = boardLook(type), canvas = document.createElement('canvas'); canvas.width = 680; canvas.height = b.bottom - b.top;
  const svg = renderToStaticMarkup(createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', width: canvas.width, height: canvas.height, viewBox: `-340 ${b.top} 680 ${canvas.height}` }, createElement(BoardArt, { type, flat: true })));
  const img = new Image(), done = new Promise<void>(ok => { img.onload = () => { canvas.getContext('2d')!.drawImage(img, 0, 0); ok(); }; });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  skins.set(type, s = { canvas, done }); return s;
}

// élément monté sur une carte, en volume ; (0, 0) au niveau du circuit imprimé
function feature(q: Feat): THREE.Group {
  const g = new THREE.Group(), w = q.w / 100, d = q.h / 100, steel = metal(0xc5cad3), dark = std(0x1d1f25, { roughness: 0.42 });
  const mark = (text: string, y: number, size: number, color: string) => { const t = flat(text, size, color); t.position.y = y; if (d > w * 1.3) t.rotation.z = -Math.PI / 2; g.add(t); };
  const pins = (n: number, turn: boolean) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = ((i + 0.5) / n - 0.5) * (turn ? w : d), v = s * ((turn ? d : w) / 2 + 0.1); g.add(box(turn ? w / n / 2 : 0.24, 0.08, turn ? 0.24 : d / n / 2, steel, turn ? u : v, 0.12, turn ? v : u)); } };
  if (q.k === 'chip') { const h = q.h > 300 ? 1.2 : 0.35; pins(q.h > 300 ? 14 : 4, false); g.add(box(w, h, d, dark, 0, h / 2 + 0.08, 0), cyl(0.11, 0.02, std(0x8b93a1), -w / 2 + 0.26, h + 0.09, -d / 2 + 0.26, 12)); if (q.t) mark(q.t, h + 0.1, q.h > 300 ? 0.6 : 0.36, '#c3c8d2'); }
  else if (q.k === 'qfp') { pins(9, false); pins(9, true); g.add(box(w, 0.32, d, dark, 0, 0.24, 0), cyl(0.12, 0.02, std(0x8b93a1), -w / 2 + 0.3, 0.41, -d / 2 + 0.3, 12)); if (q.t) mark(q.t, 0.42, 0.42, '#c3c8d2'); }
  else if (q.k === 'can') { g.add(box(w, 0.7, d, steel, 0, 0.35, 0)); if (q.t) mark(q.t, 0.71, 0.5, '#2c313c'); }
  else if (q.k === 'usb' || q.k === 'usbB') { const h = q.k === 'usb' ? 0.8 : 2.4; g.add(box(w, h, d, steel, 0, h / 2, 0), box(w * 0.7, h * 0.45, 0.06, std(0x0c0e12), 0, h / 2, (q.y < 0 ? -1 : 1) * (d / 2 + 0.02))); }
  else if (q.k === 'jack') { g.add(box(w, 2.1, d, std(0x17181c, { roughness: 0.35 }), 0, 1.05, 0)); const hole = cyl(w * 0.3, 0.06, std(0x050608), 0, 1.2, -d / 2 - 0.02); hole.rotation.x = Math.PI / 2; g.add(hole); }
  else if (q.k === 'btn') g.add(box(w, 0.4, d, steel, 0, 0.2, 0), cyl(Math.min(w, d) * 0.3, 0.35, std(q.c ?? 0x262a31), 0, 0.55, 0));
  else if (q.k === 'xtal') { const r = Math.min(w, d) / 2, len = Math.abs(d - w), o = new THREE.Group(); o.add(box(d > w ? 2 * r : len, 0.55, d > w ? len : 2 * r, steel, 0, 0.3, 0)); for (const s of [-1, 1]) o.add(cyl(r, 0.55, steel, d > w ? 0 : s * len / 2, 0.3, d > w ? s * len / 2 : 0)); g.add(o); if (q.t) mark(q.t, 0.59, 0.32, '#3a404b'); }
  else if (q.k === 'cap') g.add(cyl(w / 2, 1.3, steel, 0, 0.7, 0), box(w * 0.55, 0.02, 0.1, dark, 0, 1.36, 0));
  else if (q.k === 'led') { const c = q.c ?? '#ff3b30'; g.add(box(w, 0.14, d, std(0xe8e4d8), 0, 0.07, 0), box(w * 0.7, 0.14, d * 0.5, std(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.25, roughness: 0.2 }), 0, 0.19, 0)); }
  else { g.add(box(w, 0.35, d, dark, 0, 0.18, 0)); for (const z of [-0.45, 0, 0.45]) g.add(box(0.14, 1.1, 0.14, metal(0xd4a72c), 0, 0.55, z)); g.add(box(0.6, 0.6, 0.75, std(0xf5c518), 0, 0.65, -0.22)); }
  g.position.set(q.x / 100, 0, q.y / 100); g.rotation.y = -(q.rot ?? 0) * Math.PI / 180; return g;
}

// carte programmable posée à côté de la plaque
export function buildModule(p: Part, redraw: () => void): THREE.Group {
  const g = new THREE.Group(); g.userData.partId = p.id; const pins = partPins(p); if (!pins.length || !isModule(p)) return g;
  const b = boardLook(p.type), cx = p.views.breadboard!.at[0] / 100, cz = p.views.breadboard!.at[1] / 100, z1 = cz + b.top / 100, H = (b.bottom - b.top) / 100;
  const s = skin(p.type), tex = new THREE.CanvasTexture(s.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; void s.done.then(() => { tex.needsUpdate = true; redraw(); });
  g.add(box(6.8, 0.38, H, std(b.pcb), cx, -0.22, z1 + H / 2));
  const top = mesh(new THREE.PlaneGeometry(6.8, H), std(0xffffff, { map: tex, roughness: 0.55 }), new THREE.Vector3(cx, -0.02, z1 + H / 2), false); top.rotation.x = -Math.PI / 2; g.add(top);
  const parts = new THREE.Group(); parts.position.set(cx, -0.02, cz); parts.add(...b.feats.map(feature)); g.add(parts);
  const plastic = std(0x111318), gold = metal(0xc9a227);
  for (const q of pins) { const x = q.x / 100, z = q.y / 100;
    if (b.female) g.add(box(0.96, 0.5, 0.96, plastic, x, 0.23, z), box(0.36, 0.02, 0.36, std(0x000000), x, 0.49, z));
    else g.add(box(0.5, 0.22, 0.5, plastic, x, 0.1, z), box(0.16, 0.45, 0.16, gold, x, 0.3, z)); }
  const t = tag(`${p.label} · ${BOARDS[p.type]?.name ?? p.type}`, 0.7); t.position.set(cx, 3.6, z1); g.add(t); return g;
}

// pile 9 V (ou coupleur) posée à côté de la plaque : renvoie aussi les départs des deux fils
export function buildBattery(p: Part, x: number, z: number): { group: THREE.Group; plus: V; minus: V } {
  const g = new THREE.Group(); g.userData.partId = p.id;
  g.add(box(4.6, 2, 3.2, std(0x2b3340, { roughness: 0.35 }), x, 0.1, z), box(1.3, 2.02, 3.22, metal(0xc9a227), x - 1.66, 0.1, z), cyl(0.3, 0.45, metal(), x + 1.5, 1.3, z - 0.7), cyl(0.42, 0.45, metal(0x8b929e), x + 1.5, 1.3, z + 0.7));
  const t = flat(p.props.voltage ?? '9V', 1.2); t.position.set(x, 1.12, z); g.add(t);
  return { group: g, plus: new THREE.Vector3(x + 1.5, 1.55, z - 0.7), minus: new THREE.Vector3(x + 1.5, 1.55, z + 0.7) };
}

// fil volant : monte d'un trou et redescend dans l'autre, plus haut quand il est long
export function wireCurve(a: V, b: V, lift = 0): THREE.CubicBezierCurve3 {
  const h = 1.1 + Math.min(3.2, a.distanceTo(b) * 0.14) + lift;
  return new THREE.CubicBezierCurve3(a.clone().setY(0.55), a.clone().lerp(b, 0.08).setY(h), a.clone().lerp(b, 0.92).setY(h), b.clone().setY(0.55));
}
// Fil posé sur la plaque : arche automatique, ou courbe passant par les points tirés à la main (« via »). Choisi, il montre ses poignées.
export function buildWire(a: V, b: V, color: string, selected: boolean, lift = 0, via: V[] = [], height = 1): { group: THREE.Group; curve: THREE.Curve<V> } {
  const g = new THREE.Group(), m = std(color, { roughness: 0.35, emissive: new THREE.Color(selected ? '#ffd54a' : '#000'), emissiveIntensity: selected ? 0.55 : 0 });
  const auto = wireCurve(a, b, lift), h = Math.max(0.6, auto.v1.y * height), up = (p: V) => p.clone().setY(h);
  if (!via.length) { auto.v1.y = auto.v2.y = h; }
  const curve = via.length ? new THREE.CatmullRomCurve3([a.clone().setY(0.55), up(a.clone().lerp(via[0], 0.15)), ...via.map(up), up(b.clone().lerp(via[via.length - 1], 0.15)), b.clone().setY(0.55)], false, 'centripetal') : auto;
  g.add(tube([], 0.17, m, curve));
  for (const q of [a, b]) g.add(cyl(0.25, 0.6, std(0x16181e), q.x, 0.35, q.z, 12), cyl(0.07, 0.5, metal(), q.x, -0.1, q.z, 8));
  if (selected) [a.clone().setY(0.9), ...via.map(up), b.clone().setY(0.9)].forEach((p, i) => { const o = mesh(new THREE.SphereGeometry(0.34, 14, 10), std(0x19e3cf, { emissive: new THREE.Color(0x19e3cf), emissiveIntensity: 0.6 })); o.position.copy(p); o.userData.pt = i; g.add(o); });
  return { group: g, curve };
}
export const holeAtPoint = (h: string, y = 0) => { const [x, z] = holeXY(h); return at(x, z, y); };
export type { Circuit };
