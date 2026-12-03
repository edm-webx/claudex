import { it, expect } from 'vitest';
import * as T from 'three';
import { yemekKoy } from '../../src/game/view/world/ic-mekan-look';
import { itemGeo } from '../../src/content/prefabs/iskele/props';

// QA 2026-11-27 madde 24: büfe ürünü restoran pass'ında hep kademe 1 modeliyle çiziliyordu.
it("pass tabağındaki büfe ürünü oyuncunun kademesindeki modelle çizilir, kademe değişince model de değişir", () => {
  const food = new T.Mesh(new T.SphereGeometry(1));
  yemekKoy(food, 'tost', 0.72, 3);
  expect(food.geometry).toBe(itemGeo('tost', 3));
  yemekKoy(food, 'tost', 0.72, 4);
  expect(food.geometry).toBe(itemGeo('tost', 4));
  yemekKoy(food, 'tost', 0.72);
  expect(food.geometry).toBe(itemGeo('tost', 1));
});
