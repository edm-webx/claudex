/**
 * Hayvan kiti (2026-11-30, "hayvan çeşitliliği ve güzelleştirme"): orman ve gölet hayvanlarının kod-üretimi düşük poligon modelleri.
 * Her tür kendi yapısı ve yürüyüşüyle: karaca geyik (boynuzlu erkek, dişi, benekli yavru), yaban tavşanı, kızıl sincap,
 * kızıl tilki, kirpi, kurbağa, çulluk-ördek (yeşilbaş erkek ve dişi).
 * - Tek geometri/parça: köşe renkleri sırt→karın geçişi ile boyanır (doku yok), normaller yumuşak; yüz, leke ve çoraplar boyamayla.
 * - Eklemli: gövde, boyun, baş, kulaklar, kuyruk, ikişer parçalı bacaklar ayrı pivot; hepsi sönümlü (damped) hedef pozlara gider.
 * - +z öne, +y yukarı. Yalnızca görsel, sim'e dokunmaz; rastgelelik yok (tohumlu hash), testlenebilir (tests/unit/hayvan-kit.test.ts).
 */
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];
const PI = Math.PI, TAU = Math.PI * 2;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const hash = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ───────── geometri birleştirici: köşe renkli, sırt/karın gradyanlı ───────── */
interface AddOpt { warp?: (x: number, y: number, z: number) => V3; p?: V3; s?: V3; r?: V3; back: string; belly?: string; paint?: (x: number, y: number, z: number, ny: number) => string | null }
const SPH = new Map<string, T.BufferGeometry>();
const smoothG = (g0: T.BufferGeometry) => { g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4); g.computeVertexNormals(); return g; };
const sph = (ws: number, hs: number) => { const k = ws + 'x' + hs; let g = SPH.get(k); if (!g) { g = smoothG(new T.SphereGeometry(1, ws, hs)); SPH.set(k, g); } return g; };
/** yuvarlak uçlu sivrilen organik parça: y=0'dan y=len'e, taban yarıçapı r0, uç r1 (bacak, boyun, kuyruk için; düz kapak yok) */
const tball = (len: number, r0: number, r1: number, ws = 8, hs = 6) => { const g = new T.SphereGeometry(1, ws, hs); const P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) { const yy = P.getY(i), t = (yy + 1) / 2, k = (r0 + (r1 - r0) * t) * (Math.abs(yy) < 0.999 ? Math.sqrt(Math.max(0, 1 - yy ** 6)) / Math.sqrt(1 - yy * yy) : 1); P.setXYZ(i, P.getX(i) * k, t * len, P.getZ(i) * k); } return smoothG(g); };
/** üstten (y=0) aşağı sivrilen: üst yarıçap r0, alt r1 */
const tdown = (len: number, r0: number, r1: number, ws = 8, hs = 6) => { const g = tball(len, r1, r0, ws, hs); g.scale(1, -1, 1); const ix = g.getIndex()!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i + 1), b = ix.getX(i + 2); ix.setX(i + 1, b); ix.setX(i + 2, a); } g.computeVertexNormals(); return g; };
/** üstten aşağı sivrilen koni gövde: üst yarıçap r0 (pivot noktasında), alt r1, uzunluk len (aşağı doğru) */
const tube = (r0: number, r1: number, len: number, seg = 6) => { const g = new T.CylinderGeometry(r0, r1, len, seg, 1); g.translate(0, -len / 2, 0); return g; };
/** tabanı y=0, ucu +y */
const spike = (r: number, h: number, seg = 5) => { const g = new T.ConeGeometry(r, h, seg, 1); g.translate(0, h / 2, 0); return g; };

export class Mix {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private idx: number[] = [];
  private c0 = new T.Color(); private c1 = new T.Color(); private m = new T.Matrix4(); private q = new T.Quaternion(); private e = new T.Euler();
  add(g: T.BufferGeometry, o: AddOpt): this {
    const gg = g.clone();
    if (o.warp) { const W = gg.getAttribute('position'); for (let i = 0; i < W.count; i++) { const w = o.warp(W.getX(i), W.getY(i), W.getZ(i)); W.setXYZ(i, w[0], w[1], w[2]); } gg.computeVertexNormals(); }
    this.e.set(o.r?.[0] ?? 0, o.r?.[1] ?? 0, o.r?.[2] ?? 0); this.q.setFromEuler(this.e);
    this.m.compose(new T.Vector3(...(o.p ?? [0, 0, 0])), this.q, new T.Vector3(...(o.s ?? [1, 1, 1])));
    gg.applyMatrix4(this.m);
    const P = gg.getAttribute('position'), N = gg.getAttribute('normal'), base = this.pos.length / 3;
    this.c0.set(o.back); if (o.belly) this.c1.set(o.belly); else this.c1.copy(this.c0).lerp(new T.Color('#ffffff'), 0.38);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i);
      this.pos.push(x, y, z); this.nor.push(nx, ny, nz);
      const pt = o.paint?.(x, y, z, ny);
      const c = pt ? new T.Color(pt) : this.c1.clone().lerp(this.c0, sstep(-0.35, 0.45, ny));
      this.col.push(c.r, c.g, c.b);
    }
    const ix = gg.getIndex();
    if (ix) for (let i = 0; i < ix.count; i++) this.idx.push(ix.getX(i) + base); else for (let i = 0; i < P.count; i++) this.idx.push(i + base);
    gg.dispose(); return this;
  }
  /** a'dan b'ye sivrilen çubuk (boynuz, bıyık, kuyruk parçası) */
  rod(a: V3, b: V3, r0: number, r1: number, color: string, seg = 5): this {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(); if (len < 1e-5) return this;
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), eu = new T.Euler().setFromQuaternion(q);
    const g = new T.CylinderGeometry(r1, r0, len, seg, 1); g.translate(0, len / 2, 0);
    return this.add(g, { p: a, r: [eu.x, eu.y, eu.z], back: color, belly: color });
  }
  tris(): number { return this.idx.length / 3; }
  build(): T.BufferGeometry {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx); g.computeBoundingSphere(); return g;
  }
}

/* ───────── ortak iskelet yardımcıları ───────── */
export interface Faune {
  readonly kind: string;
  readonly root: T.Group;
  /** kamera ve gözlem için baş/gövde dünya konumu */
  tris: number;
  update(dt: number, st: State): void;
  dispose(): void;
}
export interface State {
  /** m/s yatay hız (yürüyüş/koşu temposunu belirler) */
  speed?: number;
  /** davranış: stand, graze, alert, walk, run, sit, eat, sleep, sniff, climb, hop, swim, idle... */
  act?: string;
  /** bakılacak yön için (yaw, root'a göre göreli) */
  look?: number;
  /** 0..1 korku/uyanıklık */
  fear?: number;
}
interface Ctx { mats: T.Material[]; geos: T.BufferGeometry[]; root: T.Group }
const newCtx = (name: string): Ctx => ({ mats: [], geos: [], root: Object.assign(new T.Group(), { name }) });
const piv = (parent: T.Object3D, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const part = (c: Ctx, parent: T.Object3D, mx: Mix, mat: T.Material, shadow = true): T.Mesh => {
  const geo = mx.build(); c.geos.push(geo); const m = new T.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = false; m.matrixAutoUpdate = true; parent.add(m); return m;
};
const lamb = (c: Ctx, o: T.MeshLambertMaterialParameters = {}) => { const m = new T.MeshLambertMaterial({ vertexColors: true, ...o }); c.mats.push(m); return m; };
/** Pivot başına damped hedef poz: J[k] -> hedef P[k] */
class Pose {
  v: Record<string, number> = {};
  to(P: Record<string, number>, k: number, dt: number) { for (const key in P) this.v[key] = this.v[key] === undefined ? P[key] : damp(this.v[key], P[key], k, dt); }
  get(k: string) { return this.v[k] ?? 0; }
}
function finish(c: Ctx, kind: string, tris: number, update: (dt: number, st: State) => void): Faune {
  return { kind, root: c.root, tris, update, dispose() { c.root.removeFromParent(); c.geos.forEach(g => g.dispose()); c.mats.forEach(m => m.dispose()); } };
}
/** yumuşak yer gölgesi (alt tarafı yapışık oval) */
const blobTex = (() => { let t: T.DataTexture | null = null; return () => { if (t) return t; const N = 32, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2), a = Math.max(0, 1 - r); d.set([0, 0, 0, Math.round(255 * 0.42 * a * a * (3 - 2 * a))], (y * N + x) * 4); } t = new T.DataTexture(d, N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; }; })();
function shadowBlob(c: Ctx, rx: number, rz: number, y = 0.012): T.Mesh {
  const m = new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }); c.mats.push(m);
  const g = new T.PlaneGeometry(rx * 2, rz * 2); g.rotateX(-PI / 2); c.geos.push(g);
  const mesh = new T.Mesh(g, m); mesh.position.y = y; mesh.renderOrder = 1; c.root.add(mesh); return mesh;
}

/* ═════════════ KARACA GEYİK (erkek boynuzlu, dişi, yavru) ═════════════ */
export type GeyikTur = 'erkek' | 'disi' | 'yavru';
/** dörtayaklı dengeleme: leg set [fl, fr, bl, br] */
interface Quad { body: T.Group; neck: T.Group; head: T.Group; earL: T.Group; earR: T.Group; tail: T.Group; up: T.Group[]; kn: T.Group[]; jaw?: T.Group }
export function makeGeyik(tur: GeyikTur = 'disi', seed = 0): Faune {
  const c = newCtx('geyik-' + tur), mat = lamb(c), young = tur === 'yavru', sc = young ? 0.58 : tur === 'erkek' ? 1.06 : 1;
  const BACK = young ? '#a87646' : tur === 'erkek' ? '#8d6238' : '#9b6c40', BELLY = '#ddcbaa', LEG = '#8a6038', HOOF = '#2a2018', WHITE = '#f2e9d6';
  const body = piv(c.root, 0, 0.93, 0); const bodyG = piv(body);
  const Tm = new Mix();
  const prof = (z: number) => 1 + 0.1 * Math.exp(-(((z - 0.42) / 0.3) ** 2)) - 0.1 * Math.exp(-((z / 0.35) ** 2)) + 0.07 * Math.exp(-(((z + 0.62) / 0.3) ** 2));
  const prof2 = (z: number) => 1 + 0.09 * Math.exp(-(((z - 0.45) / 0.3) ** 2)) - 0.16 * Math.exp(-(((z + 0.05) / 0.35) ** 2)) + 0.04 * Math.exp(-(((z + 0.65) / 0.3) ** 2));
  Tm.add(sph(14, 10), { s: [0.235, 0.27, 0.66], warp: (x, y, z) => [x * prof(z), y * prof2(z) * (y < 0 ? 0.92 : 1), z], back: BACK, belly: BELLY, paint: (x, y, z) => (z < -0.55 && y > -0.12 && Math.abs(x) < 0.15) ? WHITE : null });
  if (young) for (let i = 0; i < 16; i++) { const a = hash(i + 3) * 1.6 - 0.8, z = (hash(i + 9) - 0.5) * 0.95, x = Math.sin(a) * 0.2, y = Math.sqrt(Math.max(0.01, 1 - (x / 0.25) ** 2 - (z / 0.6) ** 2)) * 0.27; Tm.add(sph(5, 4), { p: [x, y * 0.94, z], s: [0.03, 0.012, 0.03], r: [0, 0, -a * 0.9], back: WHITE, belly: WHITE }); }
  part(c, bodyG, Tm, mat);
  // boyun + baş
  const neck = piv(bodyG, 0, 0.17, 0.5);
  const Nm = new Mix().add(tball(0.54, 0.135, 0.075, 9, 6), { back: BACK, belly: '#dcc9a6' });
  const nm = part(c, neck, Nm, mat); nm.position.y = 0; nm.rotation.set(0, 0, 0);
  const head = piv(neck, 0, 0.54, 0);
  const Hm = new Mix()
    .add(sph(9, 7), { p: [0, 0.035, 0.07], s: [0.085, 0.092, 0.135], back: BACK, belly: '#d2bf9a' })
    .add(sph(8, 6), { p: [0, -0.005, 0.2], s: [0.052, 0.052, 0.1], back: '#cdb893', belly: '#d9c8a6' })
    .add(sph(6, 5), { p: [0, 0.0, 0.295], s: [0.034, 0.03, 0.03], back: '#1d1714', belly: '#1d1714' });
  [-1, 1].forEach(s => Hm.add(sph(6, 5), { p: [s * 0.072, 0.07, 0.085], s: [0.02, 0.022, 0.022], back: '#17110d', belly: '#17110d' }));
  if (tur === 'yavru') Hm.add(sph(6, 4), { p: [0, 0.095, 0.12], s: [0.04, 0.02, 0.05], back: '#f1e6cf', belly: '#f1e6cf' });
  part(c, head, Hm, mat);
  const ear = (s: number) => { const e = piv(head, s * 0.055, 0.115, 0.01); const m = new Mix().add(sph(7, 5), { p: [s * 0.05, 0.065, 0], s: [0.028, 0.085, 0.013], r: [0, 0, -s * 0.15], back: BACK, belly: '#e9c9bb' }); part(c, e, m, mat, false); return e; };
  const earL = ear(1), earR = ear(-1);
  if (tur === 'erkek') {
    const A = new Mix(), col = '#d6c8a6';
    [-1, 1].forEach(s => {
      const pts: V3[] = [[s * 0.045, 0.12, 0.0], [s * 0.075, 0.24, -0.03], [s * 0.095, 0.37, -0.02], [s * 0.085, 0.47, 0.03]];
      for (let i = 0; i < 3; i++) A.rod(pts[i], pts[i + 1], 0.016 - i * 0.003, 0.013 - i * 0.003, col);
      A.rod(pts[1], [s * 0.115, 0.34, 0.07], 0.011, 0.006, col); A.rod(pts[2], [s * 0.15, 0.46, 0.0], 0.01, 0.005, col);
    });
    part(c, head, A, mat, false);
  }
  const tail = piv(bodyG, 0, 0.12, -0.6); part(c, tail, new Mix().add(sph(6, 5), { p: [0, 0.03, -0.015], s: [0.04, 0.07, 0.035], back: BACK, belly: WHITE, paint: (x, y, z, ny) => ny < 0.15 ? WHITE : null }), mat, false);
  // bacaklar: [ön sol, ön sağ, arka sol, arka sağ]
  const legs: { up: T.Group; kn: T.Group }[] = [];
  const legDef: [number, number, number, boolean][] = [[0.15, 0.4, 1, false], [-0.15, 0.4, 1, false], [0.15, -0.38, 1, true], [-0.15, -0.38, 1, true]];
  for (const [lx, lz, , hind] of legDef) {
    const up = piv(bodyG, lx, -0.18, lz), kn = piv(up, 0, -0.43, 0);
    part(c, up, new Mix().add(tdown(0.43, hind ? 0.075 : 0.06, 0.04, 7, 5), { back: hind ? BACK : LEG, belly: hind ? '#c9a77c' : LEG }), mat);
    part(c, kn, new Mix().add(tdown(0.46, 0.035, 0.026, 7, 5), { back: LEG, belly: LEG, paint: (x, y) => y < -0.4 ? HOOF : null }).add(spike(0.034, 0.05), { p: [0, -0.5, 0], r: [PI, 0, 0], back: HOOF, belly: HOOF }), mat);
    legs.push({ up, kn });
  }
  c.root.scale.setScalar(sc);
  const sh = shadowBlob(c, 0.42, 0.85); sh.scale.setScalar(1);
  const P = new Pose(); let ph = hash(seed) * TAU, t = hash(seed + 1) * 20, earT = 1 + hash(seed + 2) * 3, flickL = 0, flickR = 0, tailT = 2;
  const Q: Quad = { body: bodyG, neck, head, earL, earR, tail, up: legs.map(l => l.up), kn: legs.map(l => l.kn) };
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt;
    const act = st.act || 'stand', sp = st.speed || 0, run = act === 'run';
    ph += dt * (run ? 9.5 : 4.2 + sp * 1.8) * (sp > 0.02 ? 1 : 0);
    const gaitA = run ? 0.75 : 0.42 * clamp(sp / 0.9, 0.35, 1);
    const J: Record<string, number> = {};
    // taban duruş
    let neckP = 0.9, headD = 0.25 - 0.9 + 0.35, bodyPitch = 0, bob = 0, tailUp = -0.15, earSpread = 0.0, kneeBend = 0, lookY = 0;
    if (act === 'graze') {
      neckP = 2.55; headD = 1.35; bodyPitch = 0.1; kneeBend = 0.28; earSpread = 0.25;
      const chew = Math.sin(t * 7) * 0.05 * (Math.sin(t * 0.6) > 0.3 ? 1 : 0); headD += chew;
      if (sp > 0.02) { neckP = 2.3; headD = 1.05; }
    } else if (act === 'alert') {
      neckP = 0.45; headD = 0.1; bodyPitch = -0.04; earSpread = 0.65; tailUp = 0.4; lookY = clamp(st.look || 0, -1.1, 1.1);
    } else if (act === 'run') {
      neckP = 1.25; headD = 0.15; bodyPitch = 0.05; tailUp = 1.35; earSpread = -0.35; bob = Math.abs(Math.sin(ph)) * 0.16;
    } else if (act === 'sleep' || act === 'rest') {
      neckP = 1.1; headD = 0.4; bodyPitch = 0; tailUp = -0.4;
    } else { neckP = 0.95 + Math.sin(t * 0.5) * 0.04; headD = 0.28 + Math.sin(t * 0.7) * 0.03; tailUp = sp > 0.02 ? 0.05 : -0.1; earSpread = 0.15; if (sp > 0.02) { bob = Math.abs(Math.sin(ph)) * 0.02; lookY = Math.sin(t * 0.8) * 0.2; } }
    J.neck = neckP; J.head = headD - neckP; J.bodyP = bodyPitch; J.bob = bob; J.tail = tailUp; J.lookY = lookY;
    // kulaklar: ara sıra seğirme, uyanıkken öne
    earT -= dt; if (earT < 0) { earT = 1.5 + hash(t * 3 + seed) * 4; if (hash(t * 7) > 0.5) flickL = 0.2; else flickR = 0.2; }
    flickL = Math.max(0, flickL - dt); flickR = Math.max(0, flickR - dt);
    tailT -= dt; const wag = act === 'graze' ? (Math.sin(t * 9) > 0.8 || tailT < 0 ? 0.35 : 0) : 0; if (tailT < 0) tailT = 2 + hash(t) * 3;
    J.earL = 0.25 + earSpread * 0.55 + Math.sin(flickL / 0.2 * PI) * 0.7; J.earR = 0.25 + earSpread * 0.55 + Math.sin(flickR / 0.2 * PI) * 0.7;
    J.earY = earSpread; J.tailZ = wag * Math.sin(t * 22);
    // bacaklar
    const move = sp > 0.02 || run;
    const offs = run ? [0, 0.35, 2.7, 3.05] : [0, PI, PI, 0];
    for (let i = 0; i < 4; i++) {
      const hind = i > 1, s = Math.sin(ph + offs[i]), cs = Math.cos(ph + offs[i]);
      J['u' + i] = move ? gaitA * s * (hind ? 0.9 : 1) : (hind ? 0.12 : 0);
      J['k' + i] = move ? Math.max(0, -cs) * (run ? 1.15 : 0.7) * (hind ? -1 : 1) + (hind ? 0.28 : 0) : (hind ? 0.28 : kneeBend);
      if (!hind && act === 'graze') { J['u' + i] = -0.05; J['k' + i] = i === 0 ? 0.5 : 0.1; }
    }
    P.to(J, run ? 14 : 7, dt);
    Q.body.position.y = P.get('bob'); Q.body.rotation.x = P.get('bodyP') + (run ? Math.sin(ph) * 0.08 : 0);
    Q.neck.rotation.set(P.get('neck'), P.get('lookY') * 0.6, 0); Q.head.rotation.set(P.get('head'), P.get('lookY') * 0.5, 0);
    Q.tail.rotation.set(-P.get('tail'), 0, P.get('tailZ'));
    Q.earL.rotation.set(0, -P.get('earY') * 0.4, P.get('earL') * 0.8 - 0.1); Q.earR.rotation.set(0, P.get('earY') * 0.4, -(P.get('earR') * 0.8 - 0.1));
    for (let i = 0; i < 4; i++) { Q.up[i].rotation.x = P.get('u' + i); Q.kn[i].rotation.x = P.get('k' + i); }
    sh.position.y = 0.012;
  };
  return finish(c, 'geyik-' + tur, 0, update);
}

/* ═════════════ YABAN TAVŞANI ═════════════ */
export function makeTavsan(seed = 0): Faune {
  const c = newCtx('tavsan'), mat = lamb(c), BACK = hash(seed) > 0.5 ? '#a98b64' : '#9c8a74', BELLY = '#eadfca';
  const hip = piv(c.root, 0, 0.1, -0.06);
  const B = new Mix()
    .add(sph(9, 7), { p: [0, 0.015, 0.1], s: [0.095, 0.1, 0.17], back: BACK, belly: BELLY })
    .add(sph(9, 7), { p: [0, 0.02, -0.01], s: [0.105, 0.115, 0.13], back: BACK, belly: BELLY });
  part(c, hip, B, mat);
  const tail = piv(hip, 0, 0.04, -0.12); part(c, tail, new Mix().add(sph(6, 5), { p: [0, 0.015, -0.02], s: [0.04, 0.04, 0.04], back: '#fbf7ee', belly: '#fbf7ee' }), mat, false);
  const head = piv(hip, 0, 0.1, 0.2);
  const Hm = new Mix().add(sph(8, 6), { p: [0, 0, 0.03], s: [0.062, 0.062, 0.085], back: BACK, belly: '#d9c9ad' }).add(sph(5, 4), { p: [0, -0.015, 0.11], s: [0.03, 0.028, 0.03], back: '#cdb59a', belly: '#d9c9ad' }).add(sph(4, 3), { p: [0, 0.0, 0.14], s: [0.012, 0.01, 0.01], back: '#c07a78', belly: '#c07a78' });
  [-1, 1].forEach(s => Hm.add(sph(5, 4), { p: [s * 0.052, 0.025, 0.045], s: [0.016, 0.018, 0.018], back: '#120d0a', belly: '#120d0a' }));
  part(c, head, Hm, mat);
  const ear = (s: number) => { const e = piv(head, s * 0.03, 0.045, 0.0); part(c, e, new Mix().add(sph(7, 5), { p: [0, 0.095, 0], s: [0.026, 0.105, 0.011], back: BACK, belly: '#e8c3b8', paint: (x, y) => y > 0.17 ? '#3c3228' : null }), mat, false); return e; };
  const earL = ear(1), earR = ear(-1);
  const fl = [1, -1].map(s => { const p = piv(hip, s * 0.045, 0.02, 0.19); part(c, p, new Mix().add(tdown(0.1, 0.022, 0.016, 7, 5), { back: BACK, belly: BELLY }).add(sph(5, 4), { p: [0, -0.1, 0.012], s: [0.02, 0.012, 0.03], back: '#e7dac2', belly: '#e7dac2' }), mat, false); return p; });
  const hl = [1, -1].map(s => { const p = piv(hip, s * 0.075, 0.04, -0.01); part(c, p, new Mix().add(sph(7, 5), { p: [0, -0.02, -0.01], s: [0.04, 0.07, 0.085], back: BACK, belly: BACK }).add(sph(6, 4), { p: [0, -0.1, 0.045], s: [0.024, 0.012, 0.09], back: '#bda98a', belly: '#e7dac2' }), mat, false); return p; });
  const sh = shadowBlob(c, 0.2, 0.3);
  const P = new Pose(); let t = hash(seed + 5) * 10, nose = 0;
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const act = st.act || 'sit', J: Record<string, number> = {};
    let pitch = 0, headX = 0.05, earUp = 0.15, fx = 0, hx = 0, y = 0, stretch = 1, hipY = 0.1;
    if (act === 'hop') {
      const u = clamp(st.speed ?? 0, 0, 1);            // speed = sıçrama evresi 0..1
      const arc = Math.sin(u * PI); y = arc * 0.2; pitch = -0.35 * Math.cos(u * PI) * 0.9; fx = -0.9 * arc + 0.4; hx = 0.9 * (1 - u) - 0.5 * u; stretch = 1 + 0.12 * arc; earUp = -0.5; headX = -0.15 * arc;
    } else if (act === 'alert') { pitch = -0.7; headX = 0.35; earUp = 0.55; fx = -0.2; hx = 1.0; hipY = 0.07; }
    else if (act === 'eat') { pitch = 0.16; headX = 0.55 + Math.sin(t * 10) * 0.08; earUp = 0.05; nose = Math.sin(t * 22) * 0.02; hipY = 0.095; }
    else if (act === 'groom') { pitch = -0.4; headX = 0.7 + Math.sin(t * 8) * 0.12; fx = -0.2 + Math.sin(t * 8) * 0.8; hx = 0.9; earUp = 0.2; }
    else { pitch = -0.15; headX = 0.15 + Math.sin(t * 1.3) * 0.03; earUp = 0.3 + Math.sin(t * 0.7) * 0.1; hx = 0.4; }
    J.pitch = pitch; J.head = headX; J.ear = earUp; J.fx = fx; J.hx = hx; J.y = y; J.hipY = hipY;
    P.to(J, act === 'hop' ? 22 : 9, dt);
    hip.position.y = P.get('hipY') + P.get('y'); hip.rotation.x = P.get('pitch'); hip.scale.set(1, 1, stretch);
    head.rotation.x = P.get('head') - P.get('pitch') * 0.6;
    earL.rotation.set(-P.get('ear') + 0.5, 0, 0.12 + (act === 'alert' ? 0.05 : 0.22)); earR.rotation.set(-P.get('ear') + 0.5, 0, -(0.12 + (act === 'alert' ? 0.05 : 0.22)));
    fl.forEach(p => p.rotation.x = P.get('fx')); hl.forEach(p => p.rotation.x = P.get('hx'));
    tail.rotation.x = -0.3 + (act === 'alert' ? 0.4 : 0) + nose;
    sh.position.y = -P.get('y') * 0 + 0.012 - hip.position.y + 0.1; sh.scale.set(1, 1, 1 - P.get('y') * 1.2);
  };
  return finish(c, 'tavsan', 0, update);
}

/* ═════════════ KIZIL SİNCAP ═════════════ */
export function makeSincap(seed = 0): Faune {
  const c = newCtx('sincap'), mat = lamb(c), BACK = '#b45a28', BELLY = '#f3eadb', TAILC = '#c86a30';
  const hip = piv(c.root, 0, 0.09, -0.04);
  part(c, hip, new Mix().add(sph(9, 7), { p: [0, 0.01, 0.07], s: [0.062, 0.066, 0.13], back: BACK, belly: BELLY }).add(sph(8, 6), { p: [0, 0.015, -0.02], s: [0.068, 0.075, 0.09], back: BACK, belly: BELLY }), mat);
  const head = piv(hip, 0, 0.055, 0.17);
  const Hm = new Mix().add(sph(8, 6), { p: [0, 0.01, 0.03], s: [0.05, 0.052, 0.062], back: '#bb6030', belly: '#e9d9bf' }).add(sph(5, 4), { p: [0, -0.006, 0.09], s: [0.022, 0.02, 0.02], back: '#2a1b14', belly: '#2a1b14' });
  [-1, 1].forEach(s => Hm.add(sph(5, 4), { p: [s * 0.04, 0.03, 0.04], s: [0.012, 0.014, 0.014], back: '#0f0a07', belly: '#0f0a07' }));
  part(c, head, Hm, mat);
  [-1, 1].forEach(s => part(c, piv(head, s * 0.028, 0.055, 0.0), new Mix().add(spike(0.02, 0.05, 4), { r: [0, 0, -s * 0.15], back: BACK, belly: BACK }).rod([0, 0.045, 0], [0, 0.085, 0], 0.003, 0.001, '#3a2418'), mat, false));
  // kuyruk: 4 halka, S eğrisi
  const tailRoot = piv(hip, 0, 0.03, -0.1); const seg: T.Group[] = []; let parent: T.Object3D = tailRoot;
  const rs = [0.04, 0.052, 0.058, 0.045];
  for (let i = 0; i < 4; i++) { const g = piv(parent, 0, 0, i ? -0.06 : 0); part(c, g, new Mix().add(sph(7, 5), { p: [0, 0, -0.04], s: [rs[i], rs[i] * 1.05, 0.07], back: TAILC, belly: i > 1 ? '#e2a566' : '#a8532a', paint: i === 3 ? (x, y, z) => z < -0.08 ? '#f0d3a0' : null : undefined }), mat, false); seg.push(g); parent = g; }
  const arms = [1, -1].map(s => { const p = piv(hip, s * 0.035, 0.0, 0.12); part(c, p, new Mix().add(tdown(0.07, 0.016, 0.012, 7, 5), { back: BACK, belly: BELLY }), mat, false); return p; });
  const legs = [1, -1].map(s => { const p = piv(hip, s * 0.05, 0.02, -0.06); part(c, p, new Mix().add(sph(6, 4), { p: [0, -0.02, 0.01], s: [0.028, 0.04, 0.06], back: BACK, belly: BACK }), mat, false); return p; });
  const sh = shadowBlob(c, 0.14, 0.26);
  const P = new Pose(); let t = hash(seed) * 9, ph = 0;
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const act = st.act || 'sit', sp = st.speed || 0, J: Record<string, number> = {};
    ph += dt * (6 + sp * 5) * (act === 'run' ? 1 : 0);
    let pitch = -0.05, headX = 0.1, arm = 0.2, leg = 0, y = 0, tailCurl = 0.9;
    if (act === 'run') { const b = Math.sin(ph); pitch = -0.1 + 0.25 * b; y = Math.max(0, Math.sin(ph)) * 0.05; arm = -0.9 * b; leg = 0.9 * b; tailCurl = 0.25 + 0.15 * Math.sin(ph); headX = 0.05; }
    else if (act === 'eat') { pitch = -1.15; headX = 0.7 + Math.sin(t * 14) * 0.09; arm = -1.6; leg = 1.1; tailCurl = 1.15 + Math.sin(t * 1.4) * 0.12; y = -0.005; }
    else if (act === 'climb') { pitch = -1.55; headX = -0.2; arm = -2.6; leg = 1.9 + Math.sin(t * 9) * 0.5; tailCurl = 0.35; y = 0.05; }
    else if (act === 'alert') { pitch = -0.95; headX = 0.2; arm = -1.1; leg = 1.0; tailCurl = 1.2 + Math.sin(t * 6) * 0.3; }
    else { pitch = -0.25 + Math.sin(t * 0.7) * 0.04; headX = 0.15; tailCurl = 0.9 + Math.sin(t * 1.1) * 0.12; }
    J.pitch = pitch; J.head = headX; J.arm = arm; J.leg = leg; J.y = y; J.curl = tailCurl;
    P.to(J, act === 'run' ? 24 : 9, dt);
    hip.rotation.x = P.get('pitch'); hip.position.y = 0.09 + P.get('y'); head.rotation.x = P.get('head') - P.get('pitch') * 0.4;
    arms.forEach((a, i) => a.rotation.x = P.get('arm') + (act === 'run' && i ? 0.25 : 0)); legs.forEach(l => l.rotation.x = P.get('leg'));
    // kuyruk: kök yukarı kıvrılır, uca doğru ters eğilir (S)
    const k = P.get('curl'), up = sstep(-0.7, -1.2, P.get('pitch')); seg.forEach((g, i) => { const flat = i === 0 ? 0.55 + k * 0.5 : (i === 1 ? 0.45 : i === 2 ? -0.1 : -0.55) * k * 1.15, tall = [2.45, 0.3, -0.25, -0.5][i]; g.rotation.x = flat + (tall - flat) * up + Math.sin(t * 2.2 + i * 0.8) * 0.05; g.rotation.y = Math.sin(t * 1.7 + i * 0.6) * 0.06; });
    sh.position.y = 0.012 - hip.position.y + 0.09; sh.scale.set(1, 1, 1);
  };
  return finish(c, 'sincap', 0, update);
}

/* ═════════════ KIZIL TİLKİ ═════════════ */
export function makeTilki(seed = 0): Faune {
  const c = newCtx('tilki'), mat = lamb(c), BACK = '#d4672a', BELLY = '#f6efe2', SOCK = '#26201c';
  const bodyG = piv(c.root, 0, 0.36, 0);
  part(c, bodyG, new Mix().add(sph(10, 7), { s: [0.115, 0.125, 0.3], back: BACK, belly: BELLY }).add(sph(9, 6), { p: [0, 0.005, 0.17], s: [0.12, 0.14, 0.17], back: BACK, belly: BELLY, paint: (x, y, z, ny) => (ny < 0.25 && z > 0.25) ? BELLY : null }).add(sph(9, 6), { p: [0, 0.005, -0.17], s: [0.12, 0.13, 0.17], back: BACK, belly: '#e2c9a6' }), mat);
  const neck = piv(bodyG, 0, 0.06, 0.26); part(c, neck, new Mix().add(tball(0.2, 0.095, 0.06, 8, 6), { back: BACK, belly: BELLY }), mat);
  const head = piv(neck, 0, 0.2, 0);
  const Hm = new Mix()
    .add(sph(9, 7), { p: [0, 0.01, 0.04], s: [0.068, 0.068, 0.085], back: BACK, belly: BELLY, paint: (x, y, z, ny) => (ny < 0.1 && z > 0.02) ? BELLY : null })
    .add(sph(8, 6), { p: [0, -0.012, 0.135], s: [0.034, 0.032, 0.08], back: '#d7773a', belly: BELLY, paint: (x, y, z, ny) => ny < 0.35 ? BELLY : null })
    .add(sph(5, 4), { p: [0, -0.002, 0.212], s: [0.019, 0.016, 0.017], back: '#0d0a08', belly: '#0d0a08' });
  [-1, 1].forEach(s => Hm.add(sph(5, 4), { p: [s * 0.05, 0.03, 0.09], s: [0.012, 0.012, 0.014], back: '#0d0a08', belly: '#0d0a08' }));
  part(c, head, Hm, mat);
  const ear = (s: number) => { const e = piv(head, s * 0.04, 0.06, 0.0); part(c, e, new Mix().add(spike(0.034, 0.1, 4), { r: [0, 0, -s * 0.2], s: [0.8, 1, 0.4], back: SOCK, belly: SOCK, paint: (x, y, z, ny) => z > 0.004 ? '#e8d0b0' : SOCK }), mat, false); return e; };
  const earL = ear(1), earR = ear(-1);
  const tail = piv(bodyG, 0, 0.06, -0.3); part(c, tail, new Mix().add(sph(9, 7), { p: [0, -0.01, -0.2], s: [0.075, 0.08, 0.26], r: [-0.18, 0, 0], back: '#d96a2b', belly: '#e4a574', paint: (x, y, z) => z < -0.38 ? '#fbf6ec' : null }), mat, false);
  const legs: { up: T.Group; kn: T.Group }[] = [];
  for (const [lx, lz, hind] of [[0.075, 0.2, 0], [-0.075, 0.2, 0], [0.08, -0.2, 1], [-0.08, -0.2, 1]] as [number, number, number][]) {
    const up = piv(bodyG, lx, -0.07, lz), kn = piv(up, 0, -0.17, 0);
    part(c, up, new Mix().add(tdown(0.17, hind ? 0.052 : 0.04, 0.026, 7, 5), { back: hind ? BACK : '#c26028', belly: '#c26028' }), mat);
    part(c, kn, new Mix().add(tdown(0.2, 0.024, 0.02, 7, 5), { back: SOCK, belly: SOCK }).add(sph(6, 4), { p: [0, -0.2, 0.012], s: [0.024, 0.014, 0.036], back: SOCK, belly: SOCK }), mat);
    legs.push({ up, kn });
  }
  const sh = shadowBlob(c, 0.25, 0.55);
  const P = new Pose(); let ph = hash(seed) * TAU, t = hash(seed + 1) * 8;
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const act = st.act || 'stand', sp = st.speed || 0, run = act === 'run', J: Record<string, number> = {};
    const move = sp > 0.02; ph += dt * (run ? 11 : 6.5 + sp * 1.2) * (move ? 1 : 0);
    let neckP = 0.55, headD = 0.15, bodyY = 0.36, pitch = 0, tailP = 0.1, earSp = 0.2, sit = 0;
    if (act === 'sniff') { neckP = 1.55; headD = 0.75; pitch = 0.1; earSp = 0.1; headD += Math.sin(t * 12) * 0.05; }
    else if (act === 'alert') { neckP = 0.3; headD = 0.05; earSp = 0.5; tailP = 0.0; }
    else if (act === 'pounce') { neckP = 1.0; headD = 0.5; pitch = 0.3; tailP = 0.9; }
    else if (act === 'sit') { sit = 1; neckP = 0.35; headD = 0.1; earSp = 0.3; bodyY = 0.28; pitch = -0.7; }
    else if (act === 'run') { neckP = 1.0; headD = 0.1; tailP = -0.15; earSp = -0.2; }
    else if (move) { neckP = 0.9; headD = 0.3; tailP = -0.05; }
    else { neckP = 0.6 + Math.sin(t) * 0.04; }
    J.neck = neckP; J.head = headD - neckP; J.y = bodyY; J.pitch = pitch; J.tail = tailP; J.ear = earSp;
    const offs = run ? [0, 0.4, 2.8, 3.2] : [0, PI, PI, 0];
    for (let i = 0; i < 4; i++) {
      const hind = i > 1, s = Math.sin(ph + offs[i]), cs = Math.cos(ph + offs[i]);
      J['u' + i] = move ? (run ? 0.85 : 0.5) * s : (sit && hind ? -1.4 : 0);
      J['k' + i] = move ? Math.max(0, -cs) * (run ? 1.3 : 0.9) * (hind ? -1 : 1) : (sit && hind ? 2.2 : 0);
    }
    P.to(J, run ? 14 : 8, dt);
    bodyG.position.y = P.get('y') + (run ? Math.abs(Math.sin(ph)) * 0.07 : 0); bodyG.rotation.x = P.get('pitch');
    neck.rotation.x = P.get('neck'); head.rotation.x = P.get('head');
    tail.rotation.set(-P.get('tail') + Math.sin(t * 1.5) * 0.04, Math.sin(t * (move ? 4 : 1.2)) * 0.12, 0);
    earL.rotation.z = P.get('ear') * 0.5 - 0.1; earR.rotation.z = -(P.get('ear') * 0.5 - 0.1);
    for (let i = 0; i < 4; i++) { legs[i].up.rotation.x = P.get('u' + i); legs[i].kn.rotation.x = P.get('k' + i); }
    sh.position.y = 0.012 - bodyG.position.y + 0.36;
  };
  return finish(c, 'tilki', 0, update);
}

/* ═════════════ KİRPİ ═════════════ */
export function makeKirpi(seed = 0): Faune {
  const c = newCtx('kirpi'), mat = lamb(c);
  const bodyG = piv(c.root, 0, 0.07, 0);
  const ico = new T.IcosahedronGeometry(1, 1);
  const pa = ico.getAttribute('position');
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), h = hash(Math.round(x * 91 + y * 173 + z * 311) + seed), k = 0.88 + h * 0.26; pa.setXYZ(i, x * k, y * k, z * k); }
  ico.computeVertexNormals();
  part(c, bodyG, new Mix().add(ico, { p: [0, 0.03, -0.02], s: [0.11, 0.085, 0.145], back: '#5a4636', belly: '#cdb490', paint: (x, y, z, ny) => ny < -0.25 || (z > 0.1 && y < 0.05) ? '#cdb490' : (hash(Math.round(x * 400) + Math.round(z * 500)) > 0.5 ? '#6b543f' : '#3d2f24') }), mat);
  const head = piv(bodyG, 0, 0.0, 0.1);
  part(c, head, new Mix().add(sph(8, 6), { p: [0, 0, 0.06], s: [0.052, 0.05, 0.075], back: '#cfb792', belly: '#d9c4a2' }).add(sph(5, 4), { p: [0, -0.004, 0.14], s: [0.016, 0.014, 0.014], back: '#14100d', belly: '#14100d' }).add(sph(5, 4), { p: [-0.04, 0.026, 0.085], s: [0.011, 0.013, 0.013], back: '#0d0a08', belly: '#0d0a08' }).add(sph(5, 4), { p: [0.04, 0.026, 0.085], s: [0.011, 0.013, 0.013], back: '#0d0a08', belly: '#0d0a08' }).add(sph(5, 4), { p: [0, 0.04, 0.0], s: [0.07, 0.04, 0.05], back: '#4d3b2d', belly: '#4d3b2d' }), mat, false);
  const legs = [[0.05, 0.07], [-0.05, 0.07], [0.055, -0.08], [-0.055, -0.08]].map(([x, z]) => { const p = piv(bodyG, x, -0.0, z); part(c, p, new Mix().add(tdown(0.06, 0.02, 0.015, 7, 5), { back: '#cdb490', belly: '#cdb490' }), mat, false); return p; });
  const sh = shadowBlob(c, 0.2, 0.25);
  const P = new Pose(); let ph = 0, t = hash(seed) * 5;
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const sp = st.speed || 0, act = st.act || 'stand', J: Record<string, number> = {}; ph += dt * (7 + sp * 5) * (sp > 0.02 ? 1 : 0);
    J.head = act === 'sniff' ? 0.35 + Math.sin(t * 9) * 0.09 : 0.1; J.bob = sp > 0.02 ? Math.abs(Math.sin(ph)) * 0.006 : Math.sin(t * 1.4) * 0.002;
    P.to(J, 9, dt); head.rotation.x = P.get('head'); bodyG.position.y = 0.07 + P.get('bob'); bodyG.rotation.z = sp > 0.02 ? Math.sin(ph) * 0.05 : 0;
    legs.forEach((l, i) => l.rotation.x = sp > 0.02 ? Math.sin(ph + (i % 2 ? PI : 0) + (i > 1 ? PI * 0.5 : 0)) * 0.7 : 0);
  };
  return finish(c, 'kirpi', 0, update);
}

/* ═════════════ KURBAĞA (gölet) ═════════════ */
export function makeKurbaga(seed = 0): Faune {
  const c = newCtx('kurbaga'), mat = lamb(c), G = '#5f9a3c', G2 = '#3e7a2e';
  const hip = piv(c.root, 0, 0.035, 0);
  part(c, hip, new Mix().add(sph(8, 6), { p: [0, 0.01, 0], s: [0.05, 0.036, 0.065], back: G, belly: '#e4ecbf', paint: (x, y, z, ny) => ny > 0.4 && hash(Math.round(x * 300 + z * 500)) > 0.78 ? G2 : null }).add(sph(7, 5), { p: [0, 0.018, 0.05], s: [0.042, 0.03, 0.04], back: G, belly: '#e4ecbf' }), mat, false);
  const throat = piv(hip, 0, 0.0, 0.07); part(c, throat, new Mix().add(sph(6, 5), { p: [0, 0, 0.012], s: [0.026, 0.02, 0.02], back: '#e9e4a8', belly: '#e9e4a8' }), mat, false);
  [-1, 1].forEach(s => part(c, hip, new Mix().add(sph(6, 5), { p: [s * 0.028, 0.048, 0.075], s: [0.017, 0.017, 0.017], back: '#d9c24a', belly: '#d9c24a' }).add(sph(4, 3), { p: [s * 0.028, 0.05, 0.088], s: [0.008, 0.012, 0.005], back: '#0a0806', belly: '#0a0806' }), mat, false));
  const hl = [1, -1].map(s => { const p = piv(hip, s * 0.045, 0.0, -0.04); part(c, p, new Mix().add(sph(6, 4), { p: [0, 0.0, -0.03], s: [0.02, 0.026, 0.05], back: G, belly: G }).add(sph(6, 4), { p: [s * 0.01, -0.01, -0.08], s: [0.014, 0.01, 0.05], back: G2, belly: '#d4e0a0' }), mat, false); return p; });
  const sh = shadowBlob(c, 0.1, 0.12);
  let t = hash(seed) * 6; const P = new Pose();
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const act = st.act || 'sit', J: Record<string, number> = {};
    const u = clamp(st.speed ?? 0, 0, 1), arc = Math.sin(u * PI);
    J.y = act === 'hop' ? arc * 0.12 : 0; J.pitch = act === 'hop' ? -0.5 * arc : 0.1; J.leg = act === 'hop' ? 1.3 * (1 - u) : 0.4; J.throat = act === 'croak' ? 1 + Math.sin(t * 30) * 0.2 : 0.4 + Math.sin(t * 2.2) * 0.1;
    P.to(J, 18, dt); hip.position.y = 0.035 + P.get('y'); hip.rotation.x = P.get('pitch'); hl.forEach(l => l.rotation.x = P.get('leg')); const k = P.get('throat'); throat.scale.set(1 + k * 0.5, 1 + k * 0.6, 1 + k * 0.5);
    sh.position.y = 0.012 - hip.position.y + 0.035;
  };
  return finish(c, 'kurbaga', 0, update);
}

/* ═════════════ YEŞİLBAŞ ÖRDEK ═════════════ */
export function makeOrdek(erkek: boolean, seed = 0): Faune {
  const c = newCtx(erkek ? 'ordek-erkek' : 'ordek-disi'), mat = lamb(c);
  const BODY = erkek ? '#b7b3a8' : '#8f6b45', CHEST = erkek ? '#7b4c33' : '#a2784b', HEAD = erkek ? '#1d6a4c' : '#9a7a52', BEAK = erkek ? '#e0b81f' : '#c98a2a';
  const bodyG = piv(c.root, 0, 0.1, 0);
  part(c, bodyG, new Mix().add(sph(10, 7), { s: [0.1, 0.095, 0.2], back: BODY, belly: erkek ? '#e8e4da' : '#c8a878', paint: erkek ? (x, y, z, ny) => z > 0.07 && ny > -0.1 ? CHEST : (z < -0.14 && y > 0.0 ? '#2a2a2e' : null) : (x, y, z) => hash(Math.round(x * 250 + z * 380)) > 0.72 ? '#6a4c2e' : null }).add(sph(8, 6), { p: [0, 0.03, -0.17], s: [0.045, 0.045, 0.08], r: [-0.4, 0, 0], back: erkek ? '#2a2a2e' : '#7a5a38', belly: erkek ? '#2a2a2e' : '#7a5a38' }), mat);
  const neck = piv(bodyG, 0, 0.07, 0.15);
  part(c, neck, new Mix().add(tball(0.13, 0.05, 0.032, 8, 6), { back: HEAD, belly: HEAD, paint: erkek ? (x, y) => y < 0.04 ? '#f4f1ea' : null : undefined }), mat, false);
  const head = piv(neck, 0, 0.13, 0.0);
  const Hm = new Mix().add(sph(8, 6), { p: [0, 0.01, 0.02], s: [0.048, 0.05, 0.06], back: HEAD, belly: HEAD }).add(sph(7, 5), { p: [0, -0.004, 0.09], s: [0.026, 0.014, 0.05], back: BEAK, belly: BEAK });
  [-1, 1].forEach(s => Hm.add(sph(4, 3), { p: [s * 0.04, 0.03, 0.04], s: [0.009, 0.009, 0.009], back: '#0a0806', belly: '#0a0806' }));
  part(c, head, Hm, mat, false);
  [-1, 1].forEach(s => part(c, bodyG, new Mix().add(sph(7, 5), { p: [s * 0.088, 0.015, -0.02], s: [0.02, 0.06, 0.12], r: [0, 0, -s * 0.12], back: erkek ? '#9b978c' : '#7d5c3a', belly: erkek ? '#9b978c' : '#7d5c3a', paint: (x, y, z) => (erkek && z < -0.05 && z > -0.1 && y < 0.05) ? '#3b5ea8' : null }), mat, false));
  const feet = [1, -1].map(s => { const p = piv(bodyG, s * 0.04, -0.05, 0.02); part(c, p, new Mix().add(sph(5, 4), { p: [0, -0.01, 0.02], s: [0.025, 0.006, 0.035], back: '#e07a2a', belly: '#e07a2a' }), mat, false); return p; });
  const sh = shadowBlob(c, 0.14, 0.26);
  let t = hash(seed) * 9; const P = new Pose();
  const update = (dt: number, st: State) => {
    dt = Math.min(dt, 0.1); t += dt; const act = st.act || 'swim', sp = st.speed || 0, J: Record<string, number> = {};
    const sleepy = act === 'sleep';
    J.neck = sleepy ? -0.5 : 0.2 + Math.sin(t * 1.3) * 0.03; J.head = sleepy ? 1.7 : (act === 'dip' ? 1.5 : 0.05 + Math.sin(t * 0.9) * 0.05); J.bob = Math.sin(t * 2.1) * 0.006 - (sleepy ? 0.015 : 0);
    J.roll = Math.sin(t * 1.4) * 0.03; J.tail = Math.sin(t * 8) * 0.04 * (act === 'dip' ? 1 : 0);
    P.to(J, 6, dt); neck.rotation.x = P.get('neck'); head.rotation.x = P.get('head'); bodyG.position.y = 0.075 + P.get('bob'); bodyG.rotation.z = P.get('roll'); bodyG.rotation.x = act === 'dip' ? 0.45 : sp > 0.1 ? -0.05 : 0;
    feet.forEach((f, i) => f.rotation.x = Math.sin(t * 5 + i * PI) * 0.4 * (sp > 0.05 ? 1 : 0.2));
  };
  return finish(c, erkek ? 'ordek-erkek' : 'ordek-disi', 0, update);
}

/** üçgen sayısı (bütçe ve testler için): sahnedeki mesh'lerin toplamı */
export function faunaTris(f: Faune): number { let n = 0; f.root.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.geometry && !(m.material as T.Material & { map?: unknown }).map) { const g = m.geometry; n += (g.index ? g.index.count : g.getAttribute('position').count) / 3; } }); return n; }
