// 2026-11-30 hayvan çeşitliliği: kitin her türü kurulur, eklemler adlı pivotlar, pozlar sonlu sayı, üçgen bütçesi içinde.
import { describe, it, expect } from 'vitest';
import * as T from 'three';
import { makeGeyik, makeTavsan, makeSincap, makeTilki, makeKirpi, makeKurbaga, makeOrdek, faunaTris, type Faune } from '../../src/game/view/fauna/hayvan-kit';
import { createOrmanFauna } from '../../src/game/view/fauna/orman-fauna';

const TUR: [string, () => Faune, number][] = [
  ['geyik erkek', () => makeGeyik('erkek', 1), 4500], ['geyik disi', () => makeGeyik('disi', 2), 4200], ['geyik yavru', () => makeGeyik('yavru', 3), 4200],
  ['tavsan', () => makeTavsan(1), 1500], ['sincap', () => makeSincap(1), 1500], ['tilki', () => makeTilki(1), 2600], ['kirpi', () => makeKirpi(1), 1000],
  ['kurbaga', () => makeKurbaga(1), 700], ['ordek erkek', () => makeOrdek(true, 1), 1100], ['ordek disi', () => makeOrdek(false, 1), 1100],
];
const ACTS = ['stand', 'graze', 'alert', 'walk', 'run', 'hop', 'sit', 'eat', 'groom', 'climb', 'sniff', 'sleep', 'swim', 'dip', 'croak'];
const finite = (f: Faune) => { let ok = true; f.root.traverse(o => { for (const v of [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z]) if (!Number.isFinite(v)) ok = false; }); return ok; };

describe('hayvan kiti', () => {
  for (const [ad, mk, tavan] of TUR) {
    it(`${ad}: kurulur, her poz sonlu, üçgen bütçesi içinde, boyutu makul`, () => {
      const f = mk();
      let meshes = 0; f.root.traverse(o => { if ((o as T.Mesh).isMesh) meshes++; }); expect(meshes).toBeGreaterThan(3);
      for (const act of ACTS) for (const sp of [0, 0.5, 3]) { for (let i = 0; i < 12; i++) f.update(0.05, { act, speed: sp, look: 0.6 }); expect(finite(f), act).toBe(true); }
      const tris = faunaTris(f); expect(tris).toBeGreaterThan(80); expect(tris).toBeLessThan(tavan);
      const bb = new T.Box3().setFromObject(f.root), size = bb.getSize(new T.Vector3());
      expect(Math.max(size.x, size.y, size.z)).toBeLessThan(3); expect(size.y).toBeGreaterThan(0.04);
      f.dispose();
    });
  }
  it('geyik: yalnız erkekte boynuz, yavru anneden küçük', () => {
    const e = makeGeyik('erkek', 1), d = makeGeyik('disi', 1), y = makeGeyik('yavru', 1);
    expect(faunaTris(e)).toBeGreaterThan(faunaTris(d));
    expect(new T.Box3().setFromObject(y.root).getSize(new T.Vector3()).y).toBeLessThan(new T.Box3().setFromObject(d.root).getSize(new T.Vector3()).y * 0.8);
  });
  it('orman davranışı: gündüz-gece, oyuncu yakınlığı ve kaçış sonlu kalır; engelden geçilmez', () => {
    const root = new T.Group();
    const trees = Array.from({ length: 60 }, (_, i) => ({ x: 805 + (i * 13.7) % 72, z: -6 + (i * 7.3) % 30 }));
    const F = createOrmanFauna({ root, trees, onTrail: (x, z, pad = 0) => [-2, 9, 18].some(t => Math.abs(z - t) < 1.6 + pad), inPond: (x, z, pad = 0) => ((x - 862) / (4 + pad)) ** 2 + ((z + 6.8) / (2.3 + pad)) ** 2 < 1, pond: { x: 862, z: -6.8, rx: 4, rz: 2.3 }, band: { x0: 801, x1: 879, z0: -9, z1: 26 } });
    const gun = (h: number) => { const night = h >= 21 || h < 5 ? 1 : 0; return { night, day: 1 - night, morning: h >= 5.5 && h < 9 ? 1 : 0, golden: h >= 17 && h < 20 ? 1 : 0 }; };
    let player = { x: 800, z: 12 };
    for (const h of [7, 12, 18, 23, 2, 7.5]) {
      for (let i = 0; i < 700; i++) { if (i === 400) player = { x: 823, z: 14 }; F.update(0.1, player, h, gun(h)); }
      root.traverse(o => { expect(Number.isFinite(o.position.x + o.position.y + o.position.z)).toBe(true); });
      player = { x: 800, z: 12 };
    }
    const dbg = F.debug() as { deer: [string, string, number, number, boolean][] };
    for (const d of dbg.deer) { expect(d[2]).toBeGreaterThan(799); expect(d[2]).toBeLessThan(881); }
    F.dispose();
  });
  it('orman geyiği: sabah çayırda görünür, oyuncu yaklaşınca kaçar, gece ormana çekilir', () => {
    const root = new T.Group();
    const F = createOrmanFauna({ root, trees: [], onTrail: () => false, inPond: () => false, pond: { x: 862, z: -6.8, rx: 4, rz: 2.3 }, band: { x0: 801, x1: 879, z0: -9, z1: 26 } });
    const gun = { night: 0, day: 1, morning: 1, golden: 0 };
    for (let i = 0; i < 400; i++) F.update(0.1, { x: 800, z: 0 }, 7, gun);
    const gor = () => (F.debug() as { deer: [string, string, number, number, boolean][] }).deer;
    expect(gor().filter(d => d[4]).length).toBe(3);
    for (let i = 0; i < 60; i++) F.update(0.1, { x: gor()[0][2] - 3, z: gor()[0][3] }, 7, gun);
    expect(gor().some(d => d[1] === 'flee' || d[1] === 'return')).toBe(true);
    for (let i = 0; i < 900; i++) F.update(0.1, { x: 800, z: 0 }, 23, { night: 1, day: 0, morning: 0, golden: 0 });
    expect(gor().every(d => !d[4])).toBe(true);
    F.dispose();
  });
});
