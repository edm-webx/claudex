/**
 * Karşı yaka models: Kenney CC0 buildings and trees dropped onto the footprints that content/zones/karsi.ts
 * colliders define. Pure view; if a model fails to load the footprint just stays an empty paved slab.
 */
import * as T from 'three';
import { loadGlb, fitClone } from './glb';
import { Batch } from '../../../engine/prefab/batch';
import { agacBatch } from '../../../engine/prefab/agac-turleri';
import { KARSI_TREES } from '../../../content/zones/karsi';

export interface KarsiLookDeps { root: () => T.Object3D | null }
export interface KarsiLookView { update(dt: number): void; dispose(): void }

// model, centre x/z, footprint w×d, height (undefined = proportional), yaw
const BUILDINGS: [string, number, number, number, number, number | undefined, number, string?][] = [
  ['bina/building-e', 20.15, 51.8, 16.9, 10.6, 9.5, 0, '#ffe2bc'],      // AVM
  ['bina/building-k', 46.95, 53.55, 16.9, 6.7, 12.0, 0, '#fff0f0'],     // hastane
  ['bina/building-k', 48.85, 37.25, 18.3, 7.5, 7.8, 0, '#ffd4a8'],
  ['bina/building-a', 29.7, 35.2, 5.0, 3.6, 3.0, 0, '#c4deff'],     // kırtasiye
  ['bina/building-a', 56.15, 42.8, 3.7, 2.8, 3.0, Math.PI / 2, '#ffb894'],   // kantin      // okul
  ['bina/building-c', -17.5, 37.9, 7.0, 9.4, 4.6, Math.PI / 2, '#ffcfa8'],   // kafe 1 (front towards the square, +x)
  ['bina/building-c', -17.5, 51.5, 7.0, 9.4, 4.6, Math.PI / 2, '#ffc0a0'],   // kafe 2
];

export function createKarsiLook(d: KarsiLookDeps): KarsiLookView {
  const holder = new T.Group(); holder.name = 'karsiModel';
  let started = false;
  const start = () => {
    started = true;
    // 2026-11-08: buildings are procedural models now (karsi-bina.ts); the Kenney list stays for reference only
    if (false as boolean) BUILDINGS.forEach(async ([name, x, z, w, dd, h, yaw, tint]) => {
      const src = await loadGlb(name); if (!src) return;
      const swap = Math.abs(yaw) > 1;     // yawed models swap their footprint axes
      const g = fitClone(src, swap ? dd : w, swap ? w : dd, h, yaw, tint); g.position.set(x, 0.12, z); holder.add(g);
    });
    // 2026-11-30 tür çeşitliliği: Kenney ağaçları yerine çınar, kestane, ıhlamur, erguvan, zeytin, fıstık çamı, servi (agac-turleri), tek Batch
    { const bt = new Batch(), TUR = ['cinar', 'kestane', 'ihlamur', 'erguvan', 'zeytin', 'fistikcami', 'servi', 'defne'] as const;
      KARSI_TREES.forEach(([x, z], i) => { bt.at(0, 0.05, 0); agacBatch(bt, TUR[(i * 3) % TUR.length], x, z, 0.8 + (i * 37 % 10) / 40, i + 30); bt.pop(); });
      const m = bt.mesh(new T.MeshLambertMaterial({ vertexColors: true }), true, true); holder.add(m); }
    // parked ambulances (lot x 32.4..38.4, z 50.2..56.9)
    [33.9, 36.9].forEach(async (x, i) => { const src = await loadGlb('auto/ambulance'); if (!src) return; const g = fitClone(src, 2.1, 4.6, undefined, i ? 0.15 : -0.1); g.position.set(x, 0.07, 53.55); holder.add(g); });
  };
  return {
    update() {
      const root = d.root(); if (!root) return;
      if (holder.parent !== root) root.add(holder);
      if (!started) start();
    },
    dispose() { holder.parent?.remove(holder); },
  };
}
