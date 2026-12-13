// Décor 3D commun (carte et boîtier) : rendu à la demande (pas de boucle permanente : ménage les petits appareils), éclairage d'atelier, ombres, vues normalisées.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ViewName = 'iso' | 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
const DIR: Record<ViewName, [number, number, number]> = { iso: [0.75, 0.7, 0.9], top: [0, 1, 0.012], bottom: [0, -1, -0.012], front: [0, 0.02, 1], back: [0, 0.02, -1], left: [-1, 0.02, 0], right: [1, 0.02, 0] };

export class Stage {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; controls: OrbitControls; root = new THREE.Group();
  light: THREE.DirectionalLight; ground: THREE.Mesh; center = new THREE.Vector3(); radius = 50; private raf = 0; private ro: ResizeObserver; private pre?: THREE.PMREMGenerator; onRender?: () => void;
  constructor(public el: HTMLElement, lite = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1 : 2)); this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !lite; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.setClearColor(0x000000, 0);
    el.appendChild(this.renderer.domElement); this.renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;outline:none';
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 4000);
    this.pre = new THREE.PMREMGenerator(this.renderer); this.scene.environment = this.pre.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.85;
    this.light = new THREE.DirectionalLight(0xffffff, 2.2); this.light.castShadow = !lite; this.light.shadow.mapSize.set(2048, 2048); this.light.shadow.bias = -0.0004; this.light.shadow.normalBias = 0.05; this.scene.add(this.light, this.light.target);
    const fill = new THREE.DirectionalLight(0xbfd4ff, 0.5); fill.position.set(-60, 40, -50); this.scene.add(fill);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 0.32 })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.scene.add(this.ground, this.root);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.controls.enableDamping = false; this.controls.addEventListener('change', () => this.render()); this.controls.screenSpacePanning = true;
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize();
  }
  resize() { const w = Math.max(1, this.el.clientWidth), h = Math.max(1, this.el.clientHeight); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.render(); }
  render = () => { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.renderer.render(this.scene, this.camera); this.onRender?.(); }); };
  // cadre l'objet : centre, rayon, sol sous la pièce, ombre dimensionnée
  frame(box: THREE.Box3, ground = box.min.y - 0.4) {
    box.getCenter(this.center); this.radius = box.getSize(new THREE.Vector3()).length() / 2; this.ground.position.y = ground;
    const s = this.light.shadow.camera as THREE.OrthographicCamera; const r = this.radius * 1.3; s.left = -r; s.right = r; s.top = r; s.bottom = -r; s.near = 1; s.far = this.radius * 8; s.updateProjectionMatrix();
    this.light.position.copy(this.center).add(new THREE.Vector3(0.6, 1.5, 0.8).multiplyScalar(this.radius * 2)); this.light.target.position.copy(this.center);
    this.controls.minDistance = this.radius * 0.3; this.controls.maxDistance = this.radius * 12;
  }
  view(v: ViewName) { const d = new THREE.Vector3(...DIR[v]).normalize(); const dist = (this.radius / Math.sin((this.camera.fov * Math.PI) / 360)) * (this.camera.aspect < 1 ? 1.1 / this.camera.aspect : 1.05) * 0.95;
    this.camera.position.copy(this.center).addScaledVector(d, dist); this.controls.target.copy(this.center); this.camera.near = Math.max(0.2, dist / 200); this.camera.far = dist * 20; this.camera.updateProjectionMatrix(); this.controls.update(); this.render(); }
  png() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }
  pick(e: { clientX: number; clientY: number }, objs: THREE.Object3D[]): THREE.Intersection | null {
    const r = this.renderer.domElement.getBoundingClientRect(); const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(m, this.camera); return rc.intersectObjects(objs, true)[0] ?? null;
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls.dispose(); this.pre?.dispose(); this.scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); }); this.renderer.dispose(); this.renderer.domElement.remove(); }
}
