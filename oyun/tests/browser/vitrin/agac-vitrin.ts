// Ağaç/çalı türleri vitrini (2026-11-30): bütün türler yan yana, iki kamera (3/4 ve yukarıdan). node tests/browser/agac-vitrin.mjs <çıktı klasörü>
import * as T from 'three';
import { Batch } from '../../../src/engine/prefab/batch';
import { agacBatch, AGAC_TURLERI, CALI_TURLERI, type AgacTur } from '../../../src/engine/prefab/agac-turleri';

const W = 1280, H = 720, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.shadowMap.enabled = true; document.body.style.margin = '0'; document.body.appendChild(r.domElement);
const scene = new T.Scene(); scene.background = new T.Color('#bcd9ec');
const ground = new T.Mesh(new T.PlaneGeometry(200, 60), new T.MeshLambertMaterial({ color: '#7fae58' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
scene.add(new T.HemisphereLight('#ffffff', '#6f8f58', 1.1));
const sun = new T.DirectionalLight('#fff4dd', 2.2); sun.position.set(-20, 40, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 1, far: 120 }); scene.add(sun);
const mat = new T.MeshLambertMaterial({ vertexColors: true });
const row = (turler: AgacTur[], z: number, gap: number, s = 1) => { const b = new Batch(); turler.forEach((t, i) => agacBatch(b, t, (i - (turler.length - 1) / 2) * gap, z, s, i * 3 + 1)); const m = b.mesh(mat, true, true); scene.add(m); };
row(AGAC_TURLERI, 0, 6.4);
row(CALI_TURLERI, 9, 4.4, 1.6);
// aynı türden çeşit: 5 çınar ve 5 kestane (ton/boy farkı)
{ const b = new Batch(); for (let i = 0; i < 5; i++) { agacBatch(b, 'cinar', -14 + i * 4.2, -11, 0.7, i + 5); agacBatch(b, 'kestane', 9 + i * 4.2, -11, 0.7, i + 9); } scene.add(b.mesh(mat, true, true)); }
const cam = new T.PerspectiveCamera(36, W / H, 0.5, 400);
(window as unknown as { shot: (m: string) => void }).shot = (mode: string) => {
  if (mode === 'ust') { cam.position.set(0, 70, 8); cam.lookAt(0, 0, -1); } else { cam.position.set(0, 14, 40); cam.lookAt(0, 3, -2); }
  r.render(scene, cam);
};
(window as unknown as { hazir: boolean }).hazir = true;
