// Scène 3D du circuit imprimé : carte FR4 percée, vernis, cuivre, sérigraphie et modèles de composants. Chargé à la demande (three.js).
// Repère de la scène : x et z = repère carte (z vers le bas de l'écran 2D), y = hauteur, origine au centre de la carte, dessous de la carte à y = 0.
import * as THREE from 'three';
import type { Circuit, Part } from '../../core/circuit';
import { parseValue } from '../../core/library';
import { LIB } from '../../core/library';
import { BOARD_T, COLORS_LED, LEAD_OUT, MM, partHeight } from '../../core/model3d';
import { CLEAR, FOOT, THERMAL_GAP, THERMAL_W, TRACK_W, VIA_D, VIA_DRILL, boardOf, copper, footOf, mountHoles, pads, planeFaces, planeNet, polarity, schNet, tracks, viasOf } from '../../core/pcb';

const mats = new Map<string, THREE.Material>();
const std = (color: string, rough = 0.5, metal = 0, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => { const k = color + rough + metal + JSON.stringify(extra); let m = mats.get(k); if (!m) { m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...extra }); mats.set(k, m); } return m; };
const METAL = () => std('#c8ccd2', 0.32, 1), GOLD = () => std('#d9b04a', 0.3, 1), SOLDER = () => std('#b9bdc4', 0.4, 1), BLACK = () => std('#1a1a1c', 0.55, 0);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const cyl = (r: number, h: number, m: THREE.Material, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const box = (w: number, h: number, d: number, m: THREE.Material) => mesh(new THREE.BoxGeometry(w, h, d), m);
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
// patte : tube qui suit une suite de points (repère local de la pièce : y = 0 sur la face de pose)
const lead = (pts: [number, number, number][], r = 0.32, m: THREE.Material = METAL()) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.05), 24, r, 10), m);
const pin = (x: number, z: number, top: number, bodyY = 0.8): THREE.Object3D => lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.2, z], [x, Math.max(bodyY, 0.6), z], [x, top, z]]);

const BAND = ['#111', '#7a3b12', '#d62020', '#ff8a00', '#ffd400', '#22a63a', '#2a52e6', '#8a2be2', '#888', '#f2f2f2'];
function bands(ohm: number): string[] {
  if (!isFinite(ohm) || ohm <= 0) return [BAND[1], BAND[0], BAND[2], '#d4af37'];
  let e = Math.floor(Math.log10(ohm)) - 1, d = Math.round(ohm / 10 ** e); if (d >= 100) { d /= 10; e++; }
  const mult = e === -1 ? '#d4af37' : e === -2 ? '#c0c0c0' : BAND[Math.max(0, Math.min(9, e))];
  return [BAND[Math.floor(d / 10)], BAND[d % 10], mult, '#d4af37'];
}
function labelTex(text: string, w = 256, h = 128, fg = '#eee', bg = 'transparent', size = 56): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d')!;
  if (bg !== 'transparent') { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const topLabel = (text: string, w: number, d: number, y: number, fg = '#eee', bg = 'transparent', size = 56) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: labelTex(text, 256, Math.round(256 * d / w), fg, bg, size), transparent: true, roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

// ─── Modèles de composants (repère local : x, z = repère carte tourné, y = 0 sur la face de pose) ───
function model(p: Part): THREE.Group {
  const g = new THREE.Group(); const f = footOf(p)!; const P = Object.entries(f.pads).map(([k, o]) => [k, o[0] * MM, o[1] * MM] as const);
  const H = partHeight(p);
  switch (p.type) {
    case 'resistor': {
      const [x] = [P[1][1]]; const body = new THREE.Group(); body.position.y = 1.6;
      const core = cyl(1.2, 5.6, std('#d8c18c', 0.65), 32); core.rotation.z = Math.PI / 2; body.add(core);
      for (const s of [-1, 1]) { const cap = mesh(new THREE.SphereGeometry(1.25, 24, 16), std('#d8c18c', 0.65)); cap.scale.set(0.55, 1, 1); cap.position.x = s * 2.85; body.add(cap); }
      bands(parseValue(p.props.resistance, 1000)).forEach((c, i) => { const b = cyl(1.26, 0.5, std(c, 0.5), 32); b.rotation.z = Math.PI / 2; b.position.x = -2 + i * (i === 3 ? 1.15 : 0.95) + (i === 3 ? 0.6 : 0); body.add(b); });
      g.add(body); for (const s of [-1, 1]) g.add(lead([[s * x, -BOARD_T - LEAD_OUT, 0], [s * x, 0.3, 0], [s * x, 1.1, 0], [s * (x - 0.5), 1.6, 0], [s * 3.2, 1.6, 0]]));
      break; }
    case 'capacitor': {
      const big = H > 8; const [, x] = [0, P[1][1]];
      if (big) { const b = cyl(3.3, 10.4, std('#1d3a8c', 0.35, 0.2), 48); b.position.y = 5.4; g.add(b);
        const stripe = mesh(new THREE.CylinderGeometry(3.32, 3.32, 10.2, 24, 1, true, Math.PI * 0.75, Math.PI * 0.5), std('#c9ced6', 0.5)); stripe.position.y = 5.4; g.add(stripe);
        const top = mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.5, 48), std('#9aa3b2', 0.4, 0.8)); top.position.y = 10.7; g.add(top);
        const base = cyl(3.3, 0.6, std('#101010', 0.7), 48); base.position.y = 0.3; g.add(base); }
      else { const b = mesh(new THREE.SphereGeometry(2.9, 32, 20), std('#d98a2b', 0.45)); b.scale.set(1, 0.95, 0.38); b.position.y = 3.1; g.add(b); }
      for (const [, px] of [['1', -x], ['2', x]] as const) g.add(pin(px, 0, big ? 0.6 : 2.3, 0.4));
      break; }
    case 'led': {
      const col = COLORS_LED[(p.props.color || 'red').toLowerCase()] ?? '#ff2a2a'; const lens = std(col, 0.12, 0, { transparent: true, opacity: 0.82, clearcoat: 1, clearcoatRoughness: 0.05, emissive: col, emissiveIntensity: 0.12 });
      const flange = cyl(2.95, 0.9, lens, 40); flange.position.y = 0.45 + 0.4; g.add(flange); const body = cyl(2.5, 4.9, lens, 40); body.position.y = 0.85 + 2.45; g.add(body);
      const dome = mesh(new THREE.SphereGeometry(2.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), lens); dome.position.y = 5.75; g.add(dome);
      const anvil = box(1.6, 2.4, 0.5, METAL()); anvil.position.set(-0.3, 3, 0); g.add(anvil); const post = box(0.5, 1.6, 0.5, METAL()); post.position.set(1.0, 2.6, 0); g.add(post);
      for (const [k, x, z] of P) g.add(lead([[x, -BOARD_T - (k === 'A' ? LEAD_OUT + 1 : LEAD_OUT), z], [x, 0.3, z], [x, 0.9, z]]));
      break; }
    case 'diode': {
      const [, x] = [0, P[1][1]]; const b = new THREE.Group(); b.position.y = 1.7; const d = cyl(1.4, 4.4, std('#161616', 0.4), 32); d.rotation.z = Math.PI / 2; b.add(d);
      const band = cyl(1.42, 0.7, std('#d6d8dc', 0.4), 32); band.rotation.z = Math.PI / 2; band.position.x = 1.6; b.add(band); g.add(b);
      for (const s of [-1, 1]) g.add(lead([[s * x, -BOARD_T - LEAD_OUT, 0], [s * x, 0.3, 0], [s * x, 1.2, 0], [s * (x - 0.5), 1.7, 0], [s * 2.2, 1.7, 0]]));
      break; }
    case 'battery': case 'motor': {
      const col = p.type === 'battery' ? '#2563c9' : '#1f9a45'; const n = 2, pitch = 5.08; const w = n * pitch, d = 7.6;
      const b = box(w, 8.4, d, std(col, 0.45)); b.position.y = 4.2; g.add(b); const top = box(w, 1.6, d, std(col, 0.45)); top.position.y = 9.2; g.add(top);
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * pitch; const s = cyl(1.9, 0.8, std('#c9ced6', 0.35, 1), 32); s.position.set(x, 10.2, 0); g.add(s); const sl = box(2.6, 0.3, 0.45, std('#333', 0.5)); sl.position.set(x, 10.65, 0); sl.rotation.y = i * 0.7; g.add(sl); const o = box(2.4, 3.2, 0.6, std('#222', 0.8)); o.position.set(x, 6.6, d / 2 + 0.01); g.add(o); }
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 1, z]], 0.4));
      break; }
    case 'button': {
      const b = box(6, 3.4, 6, std('#1c1c1e', 0.5)); b.position.y = 1.7; g.add(b); const pl = box(5.6, 0.35, 5.6, std('#b8bcc4', 0.3, 1)); pl.position.y = 3.5; g.add(pl);
      const cap = cyl(1.75, 1.7, std('#2a2a2e', 0.45), 32); cap.position.y = 4.45; g.add(cap);
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 1.2, z], [x * 0.78, 1.8, z * 0.9]], 0.3));
      break; }
    case 'connector4': case 'servo': case 'oled': case 'lcd1602': case 'dht22': case 'ds18b20': case 'bme280': case 'bh1750': case 'mpu6050': case 'max30102': case 'hcsr04': case 'pir': case 'soil': case 'mq2': case 'ldrmod': case 'irobst': case 'ds3231': {
      const n = P.length; const pitch = 2.54; const w = n * pitch; const x0 = -((n - 1) / 2) * pitch;
      const b = box(w, 2.5, 2.54, BLACK()); b.position.y = 1.25; g.add(b);
      for (let i = 0; i < n; i++) { const x = x0 + i * pitch; const pn = box(0.64, 15.1, 0.64, GOLD()); pn.position.set(x, (H - BOARD_T - LEAD_OUT) / 2, 0); g.add(pn); }
      if (p.type === 'servo') { const m = box(w, 0.3, 2.3, std('#d8d8d8', 0.8)); m.position.y = 2.6; g.add(m); }
      break; }
    case 'potentiometer': {
      const b = box(9.5, 9.5, 4.8, std('#1f5fb4', 0.4)); b.position.y = 4.75 + 0.2; g.add(b); const dial = cyl(1.9, 0.9, std('#c8a45a', 0.3, 1), 32); dial.position.set(3.1, 9.9, 0); g.add(dial);
      const sl = box(2.8, 0.3, 0.5, std('#3a2a10', 0.6)); sl.position.set(3.1, 10.4, 0); sl.rotation.y = 0.5; g.add(sl);
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 0.9, z]]));
      break; }
    case 'buzzer': {
      const b = cyl(6, 9.6, std('#141416', 0.5), 56); b.position.y = 4.9; g.add(b); const hole = cyl(1.2, 0.2, std('#050505', 1), 24); hole.position.y = 9.75; g.add(hole);
      const pl = topLabel('+', 3, 3, 9.72, '#ddd', 'transparent', 160); pl.position.x = -4; g.add(pl);
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 0.9, z]]));
      break; }
    case 'relay': {
      const b = box(19.2, 15.2, 15.2, std('#1b4fa0', 0.4)); b.position.y = 7.6 + 0.3; g.add(b);
      g.add(topLabel(`SRD-${(p.props.coil || '5V').replace('V', '')}VDC`, 16, 8, 15.9, '#f4f4f4', 'transparent', 44));
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 0.9, z]], 0.45));
      break; }
    case 'dip8': {
      const b = box(9.6, 3.3, 6.3, std('#1c1c1f', 0.45)); b.position.y = 0.5 + 1.65; g.add(b); const dot = cyl(0.5, 0.1, std('#444', 0.6), 16); dot.position.set(-4, 3.82, 2.2); g.add(dot);
      const notch = mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.4, 20, 1, false, -Math.PI / 2, Math.PI), std('#0c0c0e', 0.6)); notch.position.set(-4.8, 2.15, 0); g.add(notch);
      g.add(topLabel(String(p.props.model || 'DIP8'), 7.4, 3.4, 3.83, '#d8d8d8', 'transparent', 70));
      for (const [, x, z] of P) { const s = Math.sign(z) || 1; g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x, 1.2, z], [x, 1.6, z - s * 0.5], [x, 1.7, z - s * 1.8]], 0.25)); }
      break; }
    case 'npn': {
      const sh = new THREE.Shape(); sh.absarc(0, 0, 2.4, 0, Math.PI, false); sh.lineTo(2.4, 0); const geo = new THREE.ExtrudeGeometry(sh, { depth: 4.5, bevelEnabled: false, curveSegments: 24 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.9, 1.2); g.add(mesh(geo, std('#18181a', 0.5)));
      for (const [, x, z] of P) g.add(lead([[x, -BOARD_T - LEAD_OUT, z], [x, 0.3, z], [x * 0.55, 1.6, z * 0.3], [x * 0.55, 2.4, 0]], 0.25));
      break; }
    default: {
      if (LIB[p.type]?.sym === 'ind') { // tambour de ferrite bobiné : joue inférieure, fil émaillé, joue supérieure
        for (const [r, h, y, m] of [[4, 1.6, 0.8, std('#1c1c1f', 0.55)], [3.4, 7, 5.1, std('#b4672f', 0.35, 0.6)], [4, 1.6, 9.4, std('#1c1c1f', 0.55)]] as const) { const c = cyl(r, h, m, 40); c.position.y = y; g.add(c); }
        for (const [, x, z] of P) g.add(pin(x, z, 1)); break;
      }
      // pièces du catalogue : volume de l'empreinte à sa hauteur (boîtier noir, bleu pour les condensateurs)
      const col = std(LIB[p.type]?.sym === 'capp' ? '#1d3a8c' : '#24262b', 0.5);
      const b = f.body.kind === 'circle' ? cyl(f.body.r * MM, H, col, 40) : box(f.body.w * MM, H, f.body.h * MM, col); b.position.y = H / 2; g.add(b); for (const [, x, z] of P) g.add(pin(x, z, 1)); }
  }
  // soudure au dos de chaque pastille (face opposée à la pièce)
  for (const [, x, z] of P) { const c = mesh(new THREE.ConeGeometry(1.15, 0.85, 20), SOLDER()); c.position.set(x, -BOARD_T - 0.42, z); c.rotation.x = Math.PI; g.add(c); }
  return g;
}

// ─── Textures de la carte ───
function faceTextures(c: Circuit, face: 'F' | 'B'): { color: THREE.CanvasTexture; rm: THREE.CanvasTexture } {
  const B = boardOf(c); const px = Math.min(1, 4096 / Math.max(B.w, B.h)); const W = Math.round(B.w * px), H = Math.round(B.h * px);
  const mk = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; g.scale(px, px); g.lineCap = 'round'; g.lineJoin = 'round'; return { cv, g }; };
  const C = mk(), R = mk();
  const MASK = '#0e5a38', MASK_COPPER = '#2c9a66';
  C.g.fillStyle = MASK; C.g.fillRect(0, 0, B.w, B.h);
  // rugosité (G) et métal (B), relief du cuivre (R)
  R.g.fillStyle = 'rgb(0,150,0)'; R.g.fillRect(0, 0, B.w, B.h);
  const P = pads(c), T = tracks(c).filter(w => (w.layer ?? 'F') === face), V = viasOf(c); const gn = planeNet(c), net = schNet(c), { comp } = copper(c);
  const paint = (cx: CanvasRenderingContext2D, col: string) => { cx.strokeStyle = col; cx.fillStyle = col; };
  const line = (g: CanvasRenderingContext2D, pts: [number, number][], w: number) => { g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  // plan de masse
  if (planeFaces(B).includes(face) && gn) {
    paint(C.g, MASK_COPPER); C.g.fillRect(20, 20, B.w - 40, B.h - 40); paint(R.g, 'rgb(255,110,0)'); R.g.fillRect(20, 20, B.w - 40, B.h - 40);
    const pl = comp('plane');
    for (const q of P) { const gp = net(q.key) === gn; for (const cx of [C.g, R.g]) { paint(cx, cx === C.g ? MASK : 'rgb(0,150,0)'); dot(cx, q.x, q.y, q.d / 2 + (gp ? THERMAL_GAP : CLEAR)); }
      if (gp) for (const cx of [C.g, R.g]) { paint(cx, cx === C.g ? MASK_COPPER : 'rgb(255,110,0)'); const O = q.d / 2 + THERMAL_GAP; cx.lineWidth = THERMAL_W; cx.beginPath(); cx.moveTo(q.x - O, q.y); cx.lineTo(q.x + O, q.y); cx.moveTo(q.x, q.y - O); cx.lineTo(q.x, q.y + O); cx.stroke(); } }
    for (const v of V) if (comp(`v${v.id}`) !== pl) for (const cx of [C.g, R.g]) { paint(cx, cx === C.g ? MASK : 'rgb(0,150,0)'); dot(cx, v.x, v.y, VIA_D / 2 + CLEAR); }
    for (const w of T) if (comp(`t${w.id}`) !== pl) for (const cx of [C.g, R.g]) { paint(cx, cx === C.g ? MASK : 'rgb(0,150,0)'); line(cx, w.points, (w.width ?? TRACK_W) + 2 * CLEAR); }
  }
  // pistes
  for (const w of T) { paint(C.g, '#0a4a2e'); line(C.g, w.points, (w.width ?? TRACK_W) + 4); paint(C.g, MASK_COPPER); line(C.g, w.points, w.width ?? TRACK_W); paint(R.g, 'rgb(255,110,0)'); line(R.g, w.points, w.width ?? TRACK_W); }
  // pastilles et vias : cuivre étamé / doré, non vernis
  const bare = (x: number, y: number, d: number, sq = false) => {
    const gr = C.g.createRadialGradient(x - d * 0.15, y - d * 0.15, d * 0.05, x, y, d * 0.6); gr.addColorStop(0, '#f1d98a'); gr.addColorStop(0.6, '#d9b04a'); gr.addColorStop(1, '#a98320');
    C.g.fillStyle = gr; if (sq) C.g.fillRect(x - d / 2, y - d / 2, d, d); else dot(C.g, x, y, d / 2);
    R.g.fillStyle = 'rgb(255,70,255)'; if (sq) R.g.fillRect(x - d / 2, y - d / 2, d, d); else dot(R.g, x, y, d / 2); };
  const first = new Set<number>(); for (const q of P) { const k = q.part.id; const sq = !first.has(k) && (q.part.type === 'dip8' || q.part.type === 'connector4' || q.part.type === 'servo') && q.pin === '1'; if (sq) first.add(k); bare(q.x, q.y, q.d, sq); }
  for (const v of V) bare(v.x, v.y, VIA_D);
  // trous : fond sombre (le vrai trou est percé dans la carte)
  for (const cx of [C.g]) { paint(cx, '#1a1a14'); for (const q of P) dot(cx, q.x, q.y, q.drill / 2); for (const v of V) dot(cx, v.x, v.y, VIA_DRILL / 2); for (const h of mountHoles(B)) dot(cx, h.x, h.y, h.d / 2); }
  // sérigraphie
  const ink = '#f1efe4'; const g = C.g; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 8;
  const mirror = face === 'B';
  for (const p of c.parts) { const v = p.views.pcb, f = FOOT[p.type]; if (!v || !f) continue; if ((!!v.flip) !== mirror) continue;
    const r = (((v.rot ?? 0) % 360) + 360) % 360;
    const pl = ([a, b]: [number, number]): [number, number] => { let [x, y] = v.flip ? [-a, b] : [a, b]; for (let i = 0; i < r / 90; i++) [x, y] = [-y, x]; return [v.at[0] + x, v.at[1] + y]; };
    if (f.body.kind === 'rect') { const w = f.body.w / 2, h = f.body.h / 2; line(g, [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]].map(q => pl(q as [number, number])), 8); }
    else { const pts: [number, number][] = Array.from({ length: 33 }, (_, i) => pl([Math.cos(i / 32 * 6.2832) * (f.body as { r: number }).r, Math.sin(i / 32 * 6.2832) * (f.body as { r: number }).r])); line(g, pts, 8); }
    if (f.mark) line(g, f.mark.map(q => pl(q)), 8); for (const m of polarity(c, p)) line(g, m.map(q => pl(q)), 8);
    const bh = f.body.kind === 'rect' ? f.body.h / 2 : f.body.r; const [lx, ly] = [v.at[0], v.at[1] - bh - 40];
    g.save(); g.translate(lx, ly); if (mirror) g.scale(-1, 1); g.font = 'bold 58px monospace'; g.textAlign = 'center'; g.fillStyle = ink; g.fillText(p.label, 0, 0); g.restore(); }
  g.font = '40px monospace'; g.fillStyle = ink; g.textAlign = 'left'; g.save(); g.translate(mirror ? B.w - 60 : 60, B.h - 40); if (mirror) g.scale(-1, 1); g.fillText(face === 'F' ? 'Électron Mouvement' : (c.title || '').slice(0, 28), 0, 0); g.restore();
  const t = (cv: HTMLCanvasElement, srgb: boolean) => { const x = new THREE.CanvasTexture(cv); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 16; x.generateMipmaps = true; return x; };
  return { color: t(C.cv, true), rm: t(R.cv, false) };
}

export interface BoardScene { group: THREE.Group; parts: THREE.Group; w: number; h: number; top: number; dispose: () => void }
export function buildBoard(c: Circuit, opts: { parts?: boolean } = {}): BoardScene {
  const B = boardOf(c); const W = B.w * MM, Hh = B.h * MM; const group = new THREE.Group();
  // carte percée : shape (x, -y) puis rotation pour coucher la forme dans le plan x-z
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(W, 0); shape.lineTo(W, -Hh); shape.lineTo(0, -Hh); shape.lineTo(0, 0);
  const hole = (x: number, y: number, d: number) => { const p = new THREE.Path(); p.absarc(x * MM, -y * MM, d * MM / 2, 0, Math.PI * 2, true); shape.holes.push(p); };
  for (const q of pads(c)) hole(q.x, q.y, q.drill); for (const v of viasOf(c)) hole(v.x, v.y, VIA_DRILL); for (const h of mountHoles(B)) hole(h.x, h.y, h.d);
  const core = new THREE.ExtrudeGeometry(shape, { depth: BOARD_T - 0.02, bevelEnabled: false, curveSegments: 20 }); core.rotateX(-Math.PI / 2); core.translate(-W / 2, 0.01, -Hh / 2);
  const edge = std('#c2a766', 0.8);
  const coreMesh = new THREE.Mesh(core, [std('#0b3d27', 0.7), edge]); coreMesh.receiveShadow = true; coreMesh.castShadow = true; group.add(coreMesh);
  const textures: THREE.Texture[] = [];
  for (const face of ['F', 'B'] as const) {
    const g = new THREE.ShapeGeometry(shape, 20); const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / W, 1 + pos.getY(i) / Hh);
    g.rotateX(-Math.PI / 2); g.translate(-W / 2, face === 'F' ? BOARD_T : 0, -Hh / 2);
    const tx = faceTextures(c, face); textures.push(tx.color, tx.rm);
    const m = new THREE.MeshStandardMaterial({ map: tx.color, roughnessMap: tx.rm, metalnessMap: tx.rm, bumpMap: tx.rm, bumpScale: 1.2, roughness: 1, metalness: 1, side: face === 'F' ? THREE.FrontSide : THREE.BackSide });
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'face' + face; o.userData.face = face; group.add(o);
  }
  const parts = new THREE.Group(); parts.name = 'parts'; parts.visible = opts.parts !== false; let top = 0;
  for (const p of c.parts) { const v = p.views.pcb; if (!v || !footOf(p)) continue; const inner = model(p); const flip = !!v.flip;
    const holder = new THREE.Group(); holder.userData = { partId: p.id, label: p.label, type: p.type, value: Object.values(p.props)[0] ?? '' };
    const flipper = new THREE.Group(); flipper.add(inner); if (flip) flipper.rotation.z = Math.PI; holder.add(flipper);
    holder.rotation.y = -((v.rot ?? 0) * Math.PI) / 180; holder.position.set(v.at[0] * MM - W / 2, flip ? 0 : BOARD_T, v.at[1] * MM - Hh / 2); parts.add(holder);
    if (!flip) top = Math.max(top, partHeight(p)); }
  group.add(parts);
  return { group, parts, w: W, h: Hh, top, dispose: () => { group.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); }); textures.forEach(t => t.dispose()); } };
}
