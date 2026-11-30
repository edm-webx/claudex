/**
 * Belgrad Ormanı hayvan davranışları (2026-11-30). View only; sim'e dokunmaz, rastgelelik yok (her hayvanın tohumlu üreteci).
 * Modeller view/fauna/hayvan-kit.ts'te; burada saat, oyuncu yakınlığı ve arazi kurallarıyla yaşam döngüleri:
 * - Karaca geyik: boynuzlu erkek + dişi + benekli yavru. Şafakta ve akşam çayırda otlar, ara sıra başını kaldırıp kulak oynatır;
 *   oyuncu yaklaşınca önce dikilip bakar, sonra koşarak kaçar, uzaklaşınca geri döner. Saat dışında ormana yürüyüp kaybolur.
 * - Yaban tavşanı: yuvasının çevresinde otlar, tımar eder, dikilir; sıçrayarak gezer, yaklaşınca zikzak kaçar. Patikaya girmez.
 * - Kızıl sincap: ağaçtan iner, koşar, oturup yemiş kemirir, kütüğe tırmanır.
 * - Kızıl tilki: alacakaranlıkta patika kenarında koklayarak gezer, oyuncuyu görünce dikilir ve kaçar.
 * - Kirpi: geceleri gölet kenarı çalılıkta. Kurbağalar: gölet kıyısında, yaklaşınca suya atlar, geceleri öter.
 * - Yeşilbaş ördekler (erkek + dişi): gündüz göletin üstünde dolaşır, gece sazlıkta başı kanadında uyur.
 * Ağaç gövdeleri, gölet ve patikalar engel: hayvan içinden geçmez (engel öbeği 4 m'lik ızgarada).
 */
import * as T from 'three';
import { makeGeyik, makeTavsan, makeSincap, makeTilki, makeKirpi, makeKurbaga, makeOrdek, type Faune } from './hayvan-kit';

export interface FaunaCtx {
  root: T.Group;
  trees: { x: number; z: number }[];
  onTrail(x: number, z: number, pad?: number): boolean;
  inPond(x: number, z: number, pad?: number): boolean;
  pond: { x: number; z: number; rx: number; rz: number };
  /** yürünebilir orman bandı (x0..x1, z0..z1): hayvanlar bunun dışına çıkmaz */
  band: { x0: number; x1: number; z0: number; z1: number };
}
export interface Gun { day: number; night: number; morning: number; golden: number }
export interface OrmanFauna { update(dt: number, p: { x: number; z: number }, h: number, B: Gun): void; debug(): Record<string, unknown>; dispose(): void }

const PI = Math.PI, TAU = PI * 2;
const mulberry = (a: number) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const angDiff = (a: number, b: number) => { let d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; };
const lerpAng = (a: number, b: number, k: number) => a + angDiff(a, b) * k;
const inside = (h: number, a: number, b: number) => (a <= b ? h >= a && h < b : h >= a || h < b);

interface Ent { f: Faune; x: number; z: number; yaw: number; seed: number; rnd: () => number; st: string; t: number; tx: number; tz: number; hidden: boolean }

export function createOrmanFauna(c: FaunaCtx): OrmanFauna {
  const group = new T.Group(); group.name = 'orman-fauna'; c.root.add(group);
  const all: Ent[] = [];
  const mk = (f: Faune, x: number, z: number, seed: number, st: string): Ent => { group.add(f.root); f.root.position.set(x, 0, z); const e: Ent = { f, x, z, yaw: 0, seed, rnd: mulberry(seed * 977 + 13), st, t: 0, tx: x, tz: z, hidden: false }; all.push(e); return e; };
  // engel öbeği: 4 m hücre, hücrede gövdeler
  const cell = (v: number) => Math.floor(v / 4), grid = new Map<string, { x: number; z: number }[]>();
  for (const t of c.trees) { const k = cell(t.x) + ',' + cell(t.z); (grid.get(k) ?? (grid.set(k, []), grid.get(k)!)).push(t); }
  const blocked = (x: number, z: number, r = 0.7, pond = true) => {
    if (x < c.band.x0 || x > c.band.x1 || z < c.band.z0 || z > c.band.z1) return true;
    if (pond && c.inPond(x, z, 0.5)) return true;
    for (let i = cell(x) - 1; i <= cell(x) + 1; i++) for (let j = cell(z) - 1; j <= cell(z) + 1; j++) { const l = grid.get(i + ',' + j); if (l) for (const t of l) if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) return true; }
    return false;
  };
  /** hedefe yürür (engelde ±50° dener); varınca true */
  const walk = (e: Ent, dt: number, v: number, turn = 6, r = 0.7, pond = true, trail = false): boolean => {
    const dx = e.tx - e.x, dz = e.tz - e.z, d = Math.hypot(dx, dz);
    if (d < 0.12) return true;
    const want = Math.atan2(dx, dz); e.yaw = lerpAng(e.yaw, want, Math.min(1, dt * turn));
    if (Math.abs(angDiff(e.yaw, want)) > 1.0 && v > 0.1) v *= 0.25;
    const step = Math.min(d, v * dt);
    for (const da of [0, 0.7, -0.7, 1.2, -1.2]) {
      const a = e.yaw + da, nx = e.x + Math.sin(a) * step, nz = e.z + Math.cos(a) * step;
      if (!blocked(nx, nz, r, pond) && (trail || !c.onTrail(nx, nz, 0.1))) { e.x = nx; e.z = nz; return false; }
    }
    e.tx = e.x; e.tz = e.z; return true;   // sıkıştı: bu hedeften vazgeç
  };
  const free = (e: Ent, cx: number, cz: number, rad: number, r = 0.9, trail = false): [number, number] => {
    for (let k = 0; k < 14; k++) { const a = e.rnd() * TAU, d = 1 + e.rnd() * rad, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!blocked(x, z, r) && (trail || !c.onTrail(x, z, 0.3))) return [x, z]; }
    return [cx, cz];
  };
  const place = (e: Ent) => { e.f.root.position.set(e.x, 0, e.z); e.f.root.rotation.y = e.yaw; };
  const show = (e: Ent, v: boolean) => { e.hidden = !v; e.f.root.visible = v; };
  const PI_ = { x: 0, z: 0 }; let hr = 12, B0: Gun = { day: 1, night: 0, morning: 0, golden: 0 };

  /* ───────── geyikler ───────── */
  interface Deer extends Ent { kind: 'erkek' | 'disi' | 'yavru'; home: [number, number]; flee: number; look: number; head: number; exit: [number, number] }
  const deers: Deer[] = [];
  const dDef: [Deer['kind'], number, number][] = [['disi', 822.5, 14.4], ['erkek', 827.2, 13.0], ['yavru', 821.0, 13.4]];
  dDef.forEach(([kind, x, z], i) => { const e = mk(makeGeyik(kind, i + 1), x, z, 40 + i, 'hidden') as Deer; e.kind = kind; e.home = [x, z]; e.flee = 0; e.look = 0; e.head = 0; e.exit = [x + (i - 1) * 2, 24.5]; e.yaw = -0.6 + i; show(e, false); deers.push(e); });
  const doe = deers[0];
  function tickDeer(e: Deer, dt: number, d: number) {
    const win = inside(hr, 5.3, 9.6) || inside(hr, 16.6, 20.6);
    e.t -= dt;
    if (e.st === 'hidden') { if (win && d > 10) { e.x = e.exit[0]; e.z = e.exit[1]; e.st = 'enter'; e.tx = e.home[0]; e.tz = e.home[1]; show(e, true); e.yaw = PI; } else return; }
    if (!win && e.st !== 'exit' && e.st !== 'flee') { e.st = 'exit'; e.tx = e.exit[0]; e.tz = e.exit[1]; }
    const fawn = e.kind === 'yavru';
    const pdx = PI_.x - e.x, pdz = PI_.z - e.z;
    if (e.st === 'graze' || e.st === 'look' || e.st === 'walk' || e.st === 'alertP') {
      if (d < (fawn ? 6.5 : 5.2) || (d < 8 && e.st === 'alertP' && e.t < 0)) { e.st = 'flee'; e.t = 4.5 + e.rnd() * 2; const k = 1 / Math.max(0.5, d); e.tx = e.x - pdx * k * 20; e.tz = e.z - pdz * k * 20; if (e.tz < 12) e.tz = e.z + 10; }
      else if (d < 11 && e.st !== 'alertP') { e.st = 'alertP'; e.t = 2.4 + e.rnd() * 1.4; }
    }
    let act = 'stand', sp = 0, look = 0;
    switch (e.st) {
      case 'enter': case 'exit': {
        const arrived = walk(e, dt, 1.0, 4, 0.8, true, true); act = 'stand'; sp = 1.0; look = 0;
        if (arrived || e.z > 23.4 && e.st === 'exit') { if (e.st === 'enter') { e.st = 'graze'; e.t = 4; } else { e.st = 'hidden'; show(e, false); return; } }
        break;
      }
      case 'graze': {
        if (e.t <= 0) { const r = e.rnd(); if (r < 0.28) { e.st = 'look'; e.t = 1.6 + e.rnd() * 2.2; } else if (r < 0.62) { e.st = 'walk'; [e.tx, e.tz] = free(e, e.home[0], e.home[1], 4.2, 0.9); e.t = 9; } else e.t = 3 + e.rnd() * 5; }
        act = 'graze'; sp = 0;
        // yavru anneyi izler
        if (fawn) { const dx = doe.x - e.x, dz = doe.z - e.z; if (Math.hypot(dx, dz) > 3.2) { e.st = 'walk'; e.tx = doe.x - 0.9; e.tz = doe.z - 0.6; e.t = 4; } }
        e.yaw += Math.sin(hr * 40 + e.seed) * 0.0003;
        break;
      }
      case 'look': { act = 'alert'; look = Math.sin(e.t * 1.7 + e.seed) * 0.7; if (e.t <= 0) { e.st = 'graze'; e.t = 3 + e.rnd() * 5; } break; }
      case 'walk': { const arrived = walk(e, dt, 0.55, 3.5, 0.9); act = 'graze'; sp = 0.55; if (arrived || e.t <= 0) { e.st = 'graze'; e.t = 4 + e.rnd() * 6; } break; }
      case 'alertP': { act = 'alert'; e.yaw = lerpAng(e.yaw, Math.atan2(pdx, pdz), Math.min(1, dt * 2.5)); look = 0; if (d > 14) { e.st = 'graze'; e.t = 3; } else if (e.t <= 0) { e.st = 'graze'; e.t = 4; } break; }
      case 'flee': {
        const arrived = walk(e, dt, 6.2, 8, 0.9, true, true); act = 'run'; sp = 6.2;
        if (arrived || e.t <= 0 || d > 17) { e.st = 'return'; e.tx = e.home[0]; e.tz = e.home[1]; e.t = 40; }
        break;
      }
      case 'return': {
        if (d < 8) { e.st = 'flee'; e.t = 4; e.tx = e.x - pdx * 3; e.tz = e.z - pdz * 3; break; }
        const arrived = walk(e, dt, d > 16 ? 0.9 : 0.5, 3, 0.9, true, true); act = 'stand'; sp = 0.8; if (arrived || e.t <= 0) { e.st = 'graze'; e.t = 4; }
        break;
      }
    }
    e.f.update(dt, { act, speed: sp, look: look + (e.st === 'alertP' ? 0 : 0), fear: e.st === 'flee' ? 1 : 0 });
    place(e);
  }

  /* ───────── tavşanlar ───────── */
  interface Rab extends Ent { home: [number, number]; hopT: number; hopDur: number; sx: number; sz: number; hx: number; hz: number; n: number; rest: string }
  const rabs: Rab[] = [];
  ([[808, 15], [834, 13.8], [858, 15.6], [846, 5.5]] as [number, number][]).forEach(([x, z], i) => { const e = mk(makeTavsan(i + 1), x, z, 60 + i, 'rest') as Rab; e.home = [x, z]; e.hopT = 0; e.hopDur = 0.45; e.sx = e.hx = x; e.sz = e.hz = z; e.n = 0; e.rest = 'sit'; e.t = i * 0.8; e.yaw = i * 1.4; rabs.push(e); });
  function tickRab(e: Rab, dt: number, d: number) {
    const on = hr > 5.3 && hr < 21.2;
    if (e.hidden) { if (on && d > 8) { e.x = e.home[0]; e.z = e.home[1]; e.st = 'rest'; e.t = 1; show(e, true); } else return; }
    if (!on && e.st !== 'burrow' && d > 9) e.st = 'burrow';
    if (e.st !== 'flee' && e.st !== 'burrow' && d < 4.2) { e.st = 'flee'; e.n = 4 + (e.rnd() * 3 | 0); e.hopT = 0; e.t = 0; }
    const startHop = (a: number, dist: number, dur: number) => {
      const nx = e.x + Math.sin(a) * dist, nz = e.z + Math.cos(a) * dist;
      if (blocked(nx, nz, 0.5) || c.onTrail(nx, nz, 0.4)) return false;
      e.sx = e.x; e.sz = e.z; e.hx = nx; e.hz = nz; e.hopDur = dur; e.hopT = dur; e.yaw = a; return true;
    };
    let u = 0;
    if (e.hopT > 0) {
      e.hopT -= dt; const k = 1 - Math.max(0, e.hopT) / e.hopDur; u = k; e.x = e.sx + (e.hx - e.sx) * k; e.z = e.sz + (e.hz - e.sz) * k;
      if (e.hopT <= 0) { e.t = e.st === 'flee' ? 0.03 : e.st === 'burrow' ? 0.12 : 0.28; }
    } else {
      e.t -= dt;
      if (e.t <= 0) {
        if (e.st === 'burrow') { const dx = e.home[0] - e.x, dz = e.home[1] - e.z, L = Math.hypot(dx, dz); if (L < 0.8) { show(e, false); e.st = 'rest'; return; } if (!startHop(Math.atan2(dx, dz), Math.min(0.9, L), 0.4)) e.t = 0.2; }
        else if (e.st === 'flee') {
          if (e.n <= 0 || d > 11) { e.st = 'rest'; e.rest = 'alert'; e.t = 2.5; }
          else { const a = Math.atan2(e.x - PI_.x, e.z - PI_.z) + (e.rnd() - 0.5) * 1.4; if (startHop(a, 0.95, 0.34)) e.n--; else e.t = 0.1; }
        } else if (e.st === 'trip') {
          if (e.n <= 0) { e.st = 'rest'; e.rest = 'sit'; e.t = 0.8; }
          else if (startHop(Math.atan2(e.tx - e.x, e.tz - e.z), 0.5 + e.rnd() * 0.3, 0.46)) e.n--; else { e.n = 0; e.t = 0.2; }
        } else {
          const r = e.rnd(), far = Math.hypot(e.x - e.home[0], e.z - e.home[1]) > 4.5;
          if (far) { e.st = 'trip'; e.tx = e.home[0]; e.tz = e.home[1]; e.n = 5; }
          else if (r < 0.3) { e.st = 'trip'; [e.tx, e.tz] = free(e, e.home[0], e.home[1], 3.6, 0.6); e.n = 2 + (e.rnd() * 3 | 0); }
          else if (r < 0.62) { e.rest = 'eat'; e.t = 2 + e.rnd() * 4; }
          else if (r < 0.78) { e.rest = 'groom'; e.t = 1.6 + e.rnd() * 1.6; }
          else if (r < 0.92) { e.rest = 'alert'; e.t = 1.4 + e.rnd() * 2.4; }
          else { e.rest = 'sit'; e.t = 1.5 + e.rnd() * 2; }
        }
      }
    }
    e.f.update(dt, { act: e.hopT > 0 ? 'hop' : (e.st === 'flee' ? 'alert' : e.rest), speed: u });
    place(e);
  }

  /* ───────── sincaplar ───────── */
  const nearT = c.trees.filter(t => t.z > -5 && t.z < 23);
  interface Sq extends Ent { A: { x: number; z: number }; Bt: { x: number; z: number }; cyc: number; off: number }
  const sqs: Sq[] = [];
  for (let i = 0; i < 3; i++) { const e = mk(makeSincap(i + 1), 0, 0, 80 + i, 'cycle') as Sq; e.off = i * 5.3; e.cyc = -1; e.A = nearT[0]; e.Bt = nearT[1]; show(e, false); sqs.push(e); }
  function tickSq(e: Sq, dt: number, T0: number) {
    if (nearT.length < 5) { if (!e.hidden) show(e, false); return; }
    const on = B0.day > 0.6 && hr > 7 && hr < 18.5 && nearT.length > 4;
    const per = 17, cyc = Math.floor((T0 + e.off) / per), u = (T0 + e.off) % per;
    if (cyc !== e.cyc) { e.cyc = cyc; const r = mulberry(cyc * 7 + e.seed); let tries = 0; do { e.A = nearT[(r() * nearT.length) | 0]; e.Bt = nearT[(r() * nearT.length) | 0]; tries++; } while (tries < 20 && (Math.hypot(e.A.x - e.Bt.x, e.A.z - e.Bt.z) > 12 || Math.hypot(e.A.x - e.Bt.x, e.A.z - e.Bt.z) < 3)); }
    const A = e.A, Bt = e.Bt, dx = Bt.x - A.x, dz = Bt.z - A.z, L = Math.max(0.1, Math.hypot(dx, dz)), ux = dx / L, uz = dz / L, TR = 0.55;
    const ax = A.x + ux * TR, az = A.z + uz * TR, bx = Bt.x - ux * TR, bz = Bt.z - uz * TR, run = Math.max(0.1, L - TR * 2);
    let vis = on, x = ax, z = az, y = 0, act = 'sit', sp = 0, yaw = Math.atan2(ux, uz), pitchY = 0;
    if (u < 1.6) { act = 'climb'; y = 1.7 - (u / 1.6) * 1.7; x = ax; z = az; yaw = Math.atan2(-ux, -uz); pitchY = 1; }
    else if (u < 1.6 + run / 3.4) { const k = (u - 1.6) * 3.4 / run; act = 'run'; sp = 1; x = ax + (bx - ax) * k; z = az + (bz - az) * k; }
    else if (u < 9) { x = bx; z = bz; act = u < 8 ? 'eat' : 'alert'; if (u < 3.5 + run / 3.4) act = 'alert'; }
    else if (u < 10.6) { act = 'climb'; const k = (u - 9) / 1.6; y = k * 1.7; x = bx; z = bz; yaw = Math.atan2(ux, uz); pitchY = 1; }
    else vis = false;
    if (!on && !e.hidden && u > 11) vis = false;
    if (vis !== !e.hidden) show(e, vis);
    if (!vis) return;
    e.x = x; e.z = z; e.yaw = yaw; e.f.update(dt, { act, speed: sp });
    e.f.root.position.set(x, y, z); e.f.root.rotation.y = yaw;
    e.f.root.rotation.x = 0; void pitchY;
  }

  /* ───────── tilki ───────── */
  interface Fox extends Ent { run: number }
  const fox = mk(makeTilki(7), 800, 20, 90, 'hidden') as Fox; fox.run = 0; show(fox, false);
  function tickFox(e: Fox, dt: number, d: number) {
    const win = inside(hr, 5.3, 8.2) || inside(hr, 17.0, 20.8);
    e.t -= dt;
    if (e.st === 'hidden') { if (win && d > 18) { const side = e.rnd() < 0.5; e.x = side ? c.band.x0 + 3 : c.band.x1 - 3; e.z = 20.5 + e.rnd() * 3; e.st = 'roam'; e.t = 0; show(e, true); [e.tx, e.tz] = free(e, e.x + (side ? 18 : -18), 20.5, 3, 0.9, true); } else return; }
    if (!win && e.st !== 'flee' && e.st !== 'leave') { e.st = 'leave'; e.tx = e.x < 840 ? c.band.x0 - 2 : c.band.x1 + 2; e.tz = 22; }
    if ((e.st === 'roam' || e.st === 'sniff' || e.st === 'sit' || e.st === 'watch') && d < 11) { e.st = d < 6.5 ? 'flee' : 'watch'; if (e.st === 'flee') { e.t = 5; const dx = e.x - PI_.x, dz = e.z - PI_.z, k = 1 / Math.max(0.5, Math.hypot(dx, dz)); e.tx = e.x + dx * k * 18; e.tz = Math.min(e.z + 8, 24.5); if (e.tz < 21) e.tz = 23; } else e.t = 1.2; }
    let act = 'stand', sp = 0;
    switch (e.st) {
      case 'roam': { const arrived = walk(e, dt, 1.3, 4, 0.7, true, true); act = 'stand'; sp = 1.3; if (arrived) { const r = e.rnd(); e.st = r < 0.6 ? 'sniff' : r < 0.85 ? 'sit' : 'alert'; e.t = 2 + e.rnd() * 3; } break; }
      case 'sniff': act = 'sniff'; if (e.t <= 0) { e.st = 'roam'; e.tx = c.band.x0 + 8 + e.rnd() * (c.band.x1 - c.band.x0 - 16); e.tz = (e.rnd() < 0.5 ? -5.5 : 23) + e.rnd(); [e.tx, e.tz] = free(e, e.tx, e.tz, 2, 0.8, true); } break;
      case 'sit': act = 'sit'; if (e.t <= 0) { e.st = 'sniff'; e.t = 2; } break;
      case 'alert': act = 'alert'; if (e.t <= 0) { e.st = 'sniff'; e.t = 2; } break;
      case 'watch': act = 'alert'; e.yaw = lerpAng(e.yaw, Math.atan2(PI_.x - e.x, PI_.z - e.z), Math.min(1, dt * 3)); if (d > 15 || e.t <= -6) { e.st = 'sniff'; e.t = 1.5; } break;
      case 'flee': { const arrived = walk(e, dt, 6.8, 8, 0.7, true, true); act = 'run'; sp = 6.8; if (arrived || e.t <= 0 || d > 22) { e.st = 'leave'; e.tx = e.x < 840 ? c.band.x0 - 2 : c.band.x1 + 2; e.tz = 23; } break; }
      case 'leave': { walk(e, dt, 1.8, 4, 0.7, true, true); act = 'stand'; sp = 1.8; if (e.x < c.band.x0 + 0.8 || e.x > c.band.x1 - 0.8 || e.z > 24.2) { e.st = 'hidden'; show(e, false); return; } break; }
    }
    e.f.update(dt, { act, speed: sp }); place(e);
  }

  /* ───────── kirpi ───────── */
  const hog = mk(makeKirpi(3), 0, 0, 95, 'hidden'); const g0 = c.pond; hog.x = g0.x - g0.rx - 2.4; hog.z = g0.z + 1.4; show(hog, false);
  function tickHog(e: Ent, dt: number, d: number) {
    const on = B0.night > 0.55 && inside(hr, 20.6, 4.8);
    if (e.hidden) { if (on && d > 5) { e.st = 'sniff'; e.t = 2; show(e, true); } else return; }
    if (!on || d < 1.8) { if (e.st !== 'leave') { e.st = 'leave'; e.tx = e.x - 7; e.tz = e.z + 5; } }
    let act = 'stand', sp = 0;
    if (e.st === 'sniff') { act = 'sniff'; if (e.t <= 0) { e.st = 'roam'; [e.tx, e.tz] = free(e, g0.x - g0.rx - 2.4, g0.z + 1.4, 3.2, 0.5, true); e.t = 12; } e.t -= dt; }
    else if (e.st === 'roam') { const arrived = walk(e, dt, 0.28, 5, 0.5, true, true); act = 'walk'; sp = 0.28; e.t -= dt; if (arrived || e.t <= 0) { e.st = 'sniff'; e.t = 2 + e.rnd() * 3; } }
    else if (e.st === 'leave') { walk(e, dt, 0.5, 5, 0.4, true, true); act = 'walk'; sp = 0.5; if (!on || Math.hypot(e.x - g0.x, e.z - g0.z) > g0.rx + 9 || e.x < c.band.x0) { show(e, false); e.st = 'hidden'; e.x = g0.x - g0.rx - 2.4; e.z = g0.z + 1.4; return; } }
    e.f.update(dt, { act, speed: sp }); place(e);
  }

  /* ───────── kurbağalar ───────── */
  interface Frog extends Ent { a: number; hopT: number; hx: number; hz: number; sx: number; sz: number; back: number }
  const frogs: Frog[] = [];
  [0.35, 3.6].forEach((a, i) => { const e = mk(makeKurbaga(i + 1), 0, 0, 100 + i, 'sit') as Frog; e.a = a; e.sx = g0.x + Math.cos(a) * (g0.rx + 0.42); e.sz = g0.z + Math.sin(a) * (g0.rz + 0.38); e.x = e.sx; e.z = e.sz; e.hopT = 0; e.hx = e.x; e.hz = e.z; e.back = 0; e.yaw = a + PI; frogs.push(e); });
  function tickFrog(e: Frog, dt: number, d: number) {
    const on = B0.day > 0.15 && hr > 5 && hr < 23.2;
    e.t -= dt;
    if (e.hidden) { e.back -= dt; if (on && e.back <= 0 && d > 4) { e.x = e.sx; e.z = e.sz; e.st = 'sit'; show(e, true); } else return; }
    if (e.st === 'dive') {
      e.hopT -= dt; const k = 1 - Math.max(0, e.hopT) / 0.5;
      if (e.hopT > -0.55) { e.x += (e.hx - e.x) * Math.min(1, dt * 4); e.z += (e.hz - e.z) * Math.min(1, dt * 4); }
      e.f.update(dt, { act: 'hop', speed: Math.min(1, k) }); place(e);
      if (e.hopT < -0.6) { show(e, false); e.back = 25 + e.rnd() * 20; }
      return;
    }
    if (d < 3.2 || !on) { e.st = 'dive'; e.hopT = 0.5; e.hx = g0.x + Math.cos(e.a) * g0.rx * 0.8; e.hz = g0.z + Math.sin(e.a) * g0.rz * 0.8; e.yaw = Math.atan2(e.hx - e.x, e.hz - e.z); return; }
    e.yaw = lerpAng(e.yaw, e.a + PI + Math.sin(e.seed + e.t * 0.05) * 0.4, Math.min(1, dt * 2));
    const croak = B0.night > 0.3 && Math.sin(e.seed + hr * 400) > 0.45 ? 'croak' : 'sit';
    e.f.update(dt, { act: croak }); place(e);
  }

  /* ───────── ördekler ───────── */
  const ducks = [makeOrdek(true, 1), makeOrdek(false, 2)].map((f, i) => { group.add(f.root); return { f, i }; });
  const ductick = (T0: number, dt: number) => {
    for (const { f, i } of ducks) {
      const day = B0.day > 0.4, a = day ? T0 * (0.12 + i * 0.03) + i * 2.6 + (i ? 0.35 : 0) : 2.1 + i * 0.5, r = day ? 0.55 + 0.12 * Math.sin(T0 * 0.3 + i) : 0.8;
      const x = g0.x + Math.cos(a) * g0.rx * r, z = g0.z + Math.sin(a) * g0.rz * r, ax = -Math.sin(a) * g0.rx * r, az = Math.cos(a) * g0.rz * r;
      f.root.position.set(x, 0.0, z); f.root.rotation.y = day ? Math.atan2(ax, az) : 0.6 + i * 1.9;
      f.update(dt, { act: !day ? 'sleep' : (Math.sin(T0 * 0.2 + i * 2.1) > 0.82 ? 'dip' : 'swim'), speed: day ? 0.2 : 0 });
    }
  };

  let clock = 0, tick = 0;
  return {
    update(dt, p, h, B) {
      dt = Math.min(dt, 0.1); clock += dt; hr = ((h % 24) + 24) % 24; B0 = B; PI_.x = p.x; PI_.z = p.z;
      for (const e of deers) tickDeer(e, dt, Math.hypot(p.x - e.x, p.z - e.z));
      for (const e of rabs) tickRab(e, dt, Math.hypot(p.x - e.x, p.z - e.z));
      for (const e of sqs) tickSq(e, dt, clock);
      tickFox(fox as Fox, dt, Math.hypot(p.x - fox.x, p.z - fox.z));
      tickHog(hog, dt, Math.hypot(p.x - hog.x, p.z - hog.z));
      for (const e of frogs) tickFrog(e, dt, Math.hypot(p.x - e.x, p.z - e.z));
      ductick(clock, dt); tick++;
    },
    debug() { return { deer: deers.map(d => [d.kind, d.st, +d.x.toFixed(1), +d.z.toFixed(1), !d.hidden]), rab: rabs.map(r => [r.st, +r.x.toFixed(1), +r.z.toFixed(1), !r.hidden]), sq: sqs.map(s => !s.hidden), fox: [fox.st, !fox.hidden], hog: !hog.hidden, ticks: tick }; },
    dispose() { for (const e of all) e.f.dispose(); for (const { f } of ducks) f.dispose(); group.removeFromParent(); },
  };
}
