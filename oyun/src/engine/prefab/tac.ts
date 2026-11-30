/**
 * Yumuşak ağaç tacı (2026-11-30 QA-g11): eski taçlar 20 yüzlü düz gölgeli elmaslardı ("jenerik elmas/küp"). Bu geometri aynı ikosahedronu
 * yönün düşük frekanslı dalgalarıyla şişirip söndürür (topak topak yaprak kümesi), normaller radyal: ışık düz facet yerine yumuşak toplanır.
 * Konum yalnız yönün fonksiyonu, dikiş yok. Tüm ağaç yerleri (park, okul, mahalle, stadyum, orman uzağı, mevsim taçları) aynı geometriyi
 * kullanır: tek stil. seed 0..3 dört varyant.
 */
import * as T from 'three';

const cache = new Map<string, T.BufferGeometry>();
export function tacGeometry(r = 1, seed = 0, detail = 2, yass = 1): T.BufferGeometry {
  const key = `${r.toFixed(3)}|${seed}|${detail}|${yass.toFixed(2)}`;
  let g = cache.get(key);
  if (g) return g;
  g = new T.IcosahedronGeometry(r, detail);
  const p = g.attributes.position as T.BufferAttribute, n = new Float32Array(p.count * 3), cr = new Float32Array(p.count * 3), v = new T.Vector3(), s = seed * 1.7 + 0.3;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const k = 1 + 0.15 * Math.sin(v.x * 3.1 + s) * Math.cos(v.y * 2.7 + s * 0.6) + 0.11 * Math.sin(v.z * 4.3 + v.x * 2.1 + s * 1.3) + 0.07 * Math.sin(v.y * 6.1 + v.z * 3.3 + s * 0.8);
    n[i * 3] = v.x; n[i * 3 + 1] = v.y; n[i * 3 + 2] = v.z;
    // yaprak kümesi tonu: üst aydınlık, alt gölgeli, yönlü düşük frekanslı lekeler (Batch.add mulc ile renkle çarpılır)
    const br = 0.74 + 0.26 * (v.y * 0.5 + 0.5) + 0.07 * Math.sin(v.x * 5.3 + v.z * 4.1 + s * 2.1) * Math.cos(v.y * 4.7 + s);
    cr[i * 3] = br * 1.03; cr[i * 3 + 1] = br; cr[i * 3 + 2] = br * 0.94;
    const bottom = v.y < -0.2 ? 0.82 : 1;   // alt yarı biraz yassı: gövdeye oturan kubbe
    p.setXYZ(i, v.x * r * k, v.y * r * k * yass * bottom, v.z * r * k);
  }
  g.setAttribute('normal', new T.BufferAttribute(n, 3));
  g.setAttribute('color', new T.BufferAttribute(cr, 3));
  g.computeBoundingSphere();
  cache.set(key, g);
  return g;
}
