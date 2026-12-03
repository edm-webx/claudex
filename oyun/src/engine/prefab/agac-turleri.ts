/**
 * Ağaç ve çalı türleri (2026-11-30, sahip: "ağaç çeşitliliği ve nasıl göründükleri, ilk release kusursuz"). Daha önce her ağaç aynı
 * "gövde + 2-4 yeşil top" idi. Burada İstanbul'un gerçek türleri veri olarak tanımlı: gövde (eğimli, dallı), taç kümeleri (yassı çınar,
 * şemsiye fıstık çamı, dik servi, pembe erguvan...), çalılar (gül, ortanca, defne, lavanta). Aynı veriden iki çıktı:
 *  - agacBatch(b, tur, x, z, s, k): Batch'e doğrudan (park, mahalle, okul)
 *  - agacParts(tur, s, k): PartDef[] (zone prefab'ları, instanced orman)
 * Taçlar engine/prefab/tac.ts yumuşak geometrisi; k tohumu ton ve boy farkı verir (aynı tür iki ağaçta birebir aynı görünmez).
 * Yalnız görsel; Math.random yok (k'dan türeyen karma).
 */
import * as T from 'three';
import type { PartDef } from '../api';
import type { Batch } from './batch';

export type AgacTur = 'cinar' | 'kestane' | 'ihlamur' | 'fistikcami' | 'servi' | 'defne' | 'erguvan' | 'zeytin' | 'mese' | 'kavak' | 'gurgen' | 'hus'
  | 'gul' | 'ortanca' | 'lavanta' | 'cali';
export const AGAC_TURLERI: AgacTur[] = ['cinar', 'kestane', 'ihlamur', 'fistikcami', 'servi', 'defne', 'erguvan', 'zeytin', 'mese', 'kavak', 'gurgen', 'hus'];
export const CALI_TURLERI: AgacTur[] = ['gul', 'ortanca', 'lavanta', 'cali'];

/** Gövde: merkez (x,y,z), boy h, alt/üst yarıçap, eğim rx/rz (radyan) */
interface Gv { x: number; y: number; z: number; h: number; r0: number; r1: number; rx?: number; rz?: number; c: string }
/** Taç kümesi: merkez, yatay yarıçap r, dikey çarpan sy, renk; nokta = çiçek/meyve (düşük ayrıntılı küçük küre) */
interface Kr { x: number; y: number; z: number; r: number; sy?: number; c: string; nokta?: boolean }
interface Tanim { gv: Gv[]; kr: Kr[] }

const fr = (x: number) => x - Math.floor(x);
const hs = (k: number, i: number) => fr(Math.sin(k * 127.1 + i * 311.7) * 43758.5453);
const _c = new T.Color();
/** hex rengin tonunu k'dan türeyen küçük miktarda kaydırır (aynı tür, farklı ağaç) */
export function ton(hex: string, k: number, i: number, a = 0.05): string {
  _c.set(hex); const hsl = { h: 0, s: 0, l: 0 }; _c.getHSL(hsl);
  _c.setHSL(hsl.h + (hs(k, i) - 0.5) * a * 0.5, Math.min(1, hsl.s * (0.92 + hs(k, i + 40) * 0.16)), Math.min(0.9, Math.max(0.08, hsl.l + (hs(k, i + 80) - 0.5) * a * 1.6)));
  return '#' + _c.getHexString();
}

const KABUK = { cinar: '#b0a690', kestane: '#5f4630', ihlamur: '#6f5a46', fistik: '#9a5f3f', servi: '#5a4636', defne: '#5a4a3a', erguvan: '#4a3a30', zeytin: '#82735f', mese: '#5a4430', kavak: '#8d8574', gurgen: '#7d7868', hus: '#ece8de' };

/** s = boy çarpanı; ağaç gövde ağırlığına göre yerel (0,0,0) tabanında; k = tohum */
function tanim(tur: AgacTur, k: number): Tanim {
  const j = (i: number, a: number) => (hs(k, i) - 0.5) * a;   // ±a/2 sapma
  const P = (a: string[], i: number) => ton(a[Math.floor(hs(k, i + 7) * a.length) % a.length], k, i);
  switch (tur) {
    case 'cinar': {   // çınar: kalın, benekli açık gövde, geniş yatay taç (yassı topaklar), açık sarımsı yeşil
      const G = ['#7fae52', '#8cba5a', '#709f48', '#95c25e'];
      return { gv: [{ x: 0, y: 1.4, z: 0, h: 2.8, r0: 0.46, r1: 0.34, c: KABUK.cinar }, { x: 0.35, y: 3.0, z: 0, h: 1.6, r0: 0.2, r1: 0.12, rz: -0.6, c: KABUK.cinar }, { x: -0.35, y: 3.0, z: 0.1, h: 1.5, r0: 0.18, r1: 0.1, rz: 0.6, c: KABUK.cinar }],
        kr: [{ x: 0, y: 4.5, z: 0, r: 2.2 + j(1, 0.3), sy: 0.78, c: P(G, 1) }, { x: 1.6, y: 3.9, z: 0.6, r: 1.55, sy: 0.75, c: P(G, 2) }, { x: -1.5, y: 4.1, z: -0.5, r: 1.6, sy: 0.75, c: P(G, 3) }, { x: 0.3, y: 5.4, z: -0.3, r: 1.3, sy: 0.8, c: P(G, 4) }, { x: -0.2, y: 3.7, z: 1.5, r: 1.25, sy: 0.7, c: P(G, 5) }] };
    }
    case 'kestane': {   // kestane: ağır, koyu yeşil kubbe, tepede krem çiçek mumları
      const G = ['#4f8a3c', '#5b9645', '#477f38', '#63a04a'];
      return { gv: [{ x: 0, y: 1.1, z: 0, h: 2.2, r0: 0.4, r1: 0.3, c: KABUK.kestane }],
        kr: [{ x: 0, y: 3.8, z: 0, r: 2.2, sy: 0.85, c: P(G, 1) }, { x: 1.3, y: 3.3, z: 0.6, r: 1.5, sy: 0.85, c: P(G, 2) }, { x: -1.2, y: 3.4, z: -0.7, r: 1.6, sy: 0.85, c: P(G, 3) }, { x: 0.1, y: 4.9, z: 0.1, r: 1.35, sy: 0.9, c: P(G, 4) },
          ...[0, 1, 2, 3, 4, 5].map(i => ({ x: Math.cos(i * 1.7 + k) * 1.1, y: 5.4 + hs(k, i) * 0.4, z: Math.sin(i * 1.7 + k) * 1.1, r: 0.16, c: '#f4e8d2', nokta: true }))] };
    }
    case 'ihlamur': {   // ıhlamur: oval, açık canlı yeşil, sarımsı çiçek ucu
      const G = ['#86b957', '#93c462', '#7bae4f'];
      return { gv: [{ x: 0, y: 1.2, z: 0, h: 2.4, r0: 0.28, r1: 0.18, c: KABUK.ihlamur }],
        kr: [{ x: 0, y: 3.6, z: 0, r: 1.4, sy: 1.15, c: P(G, 1) }, { x: 0.65, y: 3.1, z: 0.3, r: 1.0, sy: 1.0, c: P(G, 2) }, { x: -0.6, y: 3.3, z: -0.25, r: 1.05, sy: 1.05, c: P(G, 3) }, { x: 0.05, y: 4.5, z: -0.1, r: 0.95, sy: 1.1, c: P(G, 4) },
          { x: 0.5, y: 4.3, z: 0.4, r: 0.13, c: '#e8e07a', nokta: true }, { x: -0.5, y: 3.9, z: 0.5, r: 0.13, c: '#e8e07a', nokta: true }] };
    }
    case 'fistikcami': {   // fıstık çamı: uzun eğri gövde, tepede yassı şemsiye
      const G = ['#3f7a4a', '#4a8552', '#35693f'];
      return { gv: [{ x: 0, y: 1.9, z: 0, h: 3.8, r0: 0.34, r1: 0.22, rz: 0.06, c: KABUK.fistik }, { x: 0.55, y: 4.3, z: 0, h: 1.4, r0: 0.16, r1: 0.1, rz: -0.65, c: KABUK.fistik }, { x: -0.5, y: 4.2, z: 0.1, h: 1.3, r0: 0.15, r1: 0.1, rz: 0.7, c: KABUK.fistik }],
        kr: [{ x: 0.1, y: 5.5, z: 0, r: 2.5, sy: 0.4, c: P(G, 1) }, { x: 1.55, y: 5.0, z: 0.6, r: 1.55, sy: 0.42, c: P(G, 2) }, { x: -1.4, y: 5.1, z: -0.5, r: 1.6, sy: 0.42, c: P(G, 3) }, { x: 0.3, y: 6.0, z: -0.2, r: 1.4, sy: 0.45, c: P(G, 4) }] };
    }
    case 'servi': {   // servi: dar ve dik, koyu
      const G = ['#2f5d3a', '#274f31', '#386845'];
      return { gv: [{ x: 0, y: 0.4, z: 0, h: 0.8, r0: 0.2, r1: 0.16, c: KABUK.servi }],
        kr: [{ x: 0, y: 1.7, z: 0, r: 0.95, sy: 1.9, c: P(G, 1) }, { x: 0.05, y: 3.5, z: 0, r: 0.85, sy: 2.1, c: P(G, 2) }, { x: 0, y: 5.2, z: 0, r: 0.62, sy: 2.2, c: P(G, 3) }] };
    }
    case 'defne': {   // defne: küçük, yoğun, koyu parlak yeşil
      const G = ['#2f6b3a', '#3a7a43', '#2b6035'];
      return { gv: [{ x: 0, y: 0.35, z: 0, h: 0.7, r0: 0.16, r1: 0.12, c: KABUK.defne }],
        kr: [{ x: 0, y: 1.3, z: 0, r: 1.15, sy: 0.95, c: P(G, 1) }, { x: 0.65, y: 1.1, z: 0.25, r: 0.8, sy: 0.9, c: P(G, 2) }, { x: -0.55, y: 1.15, z: -0.3, r: 0.85, sy: 0.9, c: P(G, 3) }, { x: 0.05, y: 2.0, z: -0.05, r: 0.75, sy: 0.9, c: P(G, 4) }] };
    }
    case 'erguvan': {   // erguvan: eğri koyu gövde, pembe-mor çiçek bulutu (Boğaz'ın simgesi)
      const R = ['#d65a9b', '#e277ae', '#c24a89', '#e888b6'];
      return { gv: [{ x: 0, y: 0.8, z: 0, h: 1.6, r0: 0.24, r1: 0.16, rz: 0.1, c: KABUK.erguvan }, { x: 0.45, y: 2.0, z: 0, h: 1.3, r0: 0.13, r1: 0.08, rz: -0.7, c: KABUK.erguvan }, { x: -0.45, y: 1.9, z: 0.1, h: 1.2, r0: 0.12, r1: 0.08, rz: 0.75, c: KABUK.erguvan }],
        kr: [{ x: 0, y: 3.0, z: 0, r: 1.5, sy: 0.8, c: P(R, 1) }, { x: 1.05, y: 2.6, z: 0.4, r: 1.0, sy: 0.8, c: P(R, 2) }, { x: -1.0, y: 2.7, z: -0.4, r: 1.05, sy: 0.8, c: P(R, 3) }, { x: 0.1, y: 3.7, z: 0.1, r: 0.9, sy: 0.85, c: P(R, 4) }, { x: 0.3, y: 2.5, z: 0.9, r: 0.6, sy: 0.8, c: '#8ab863' }] };
    }
    case 'zeytin': {   // zeytin: bükülmüş gri gövde, gümüşi yeşil geniş alçak taç
      const G = ['#8a9a6a', '#7a8c5e', '#9aa87a'];
      return { gv: [{ x: 0, y: 0.6, z: 0, h: 1.2, r0: 0.34, r1: 0.28, rz: 0.1, c: KABUK.zeytin }, { x: 0.35, y: 1.7, z: 0, h: 1.2, r0: 0.2, r1: 0.12, rz: -0.55, c: KABUK.zeytin }, { x: -0.3, y: 1.7, z: 0.1, h: 1.1, r0: 0.18, r1: 0.1, rz: 0.6, c: KABUK.zeytin }],
        kr: [{ x: 0, y: 2.8, z: 0, r: 1.7, sy: 0.55, c: P(G, 1) }, { x: 1.25, y: 2.4, z: 0.4, r: 1.15, sy: 0.55, c: P(G, 2) }, { x: -1.2, y: 2.5, z: -0.5, r: 1.2, sy: 0.55, c: P(G, 3) }, { x: 0.2, y: 3.3, z: -0.2, r: 1.0, sy: 0.6, c: P(G, 4) }] };
    }
    case 'mese': {   // meşe: ormanın asıl ağacı, geniş sarımsı-zeytin taç
      const G = ['#6a9a3e', '#7aa646', '#5d8a38', '#86a63c'];
      return { gv: [{ x: 0, y: 1.25, z: 0, h: 2.5, r0: 0.44, r1: 0.32, c: KABUK.mese }, { x: 0.5, y: 3.0, z: 0, h: 1.5, r0: 0.18, r1: 0.1, rz: -0.8, c: KABUK.mese }, { x: -0.5, y: 3.0, z: 0.1, h: 1.4, r0: 0.17, r1: 0.1, rz: 0.8, c: KABUK.mese }],
        kr: [{ x: 0, y: 4.2, z: 0, r: 2.0, sy: 0.8, c: P(G, 1) }, { x: 1.5, y: 3.7, z: 0.5, r: 1.4, sy: 0.8, c: P(G, 2) }, { x: -1.4, y: 3.8, z: -0.6, r: 1.45, sy: 0.8, c: P(G, 3) }, { x: 0.2, y: 5.1, z: 0.2, r: 1.2, sy: 0.85, c: P(G, 4) }, { x: -0.4, y: 3.6, z: 1.4, r: 1.0, sy: 0.75, c: P(G, 5) }] };
    }
    case 'kavak': {   // kavak: ince uzun sütun, açık yeşil
      const G = ['#8cb94f', '#9bc45a', '#7fae48'];
      return { gv: [{ x: 0, y: 1.2, z: 0, h: 2.4, r0: 0.17, r1: 0.12, c: KABUK.kavak }],
        kr: [{ x: 0, y: 3.4, z: 0, r: 0.95, sy: 1.8, c: P(G, 1) }, { x: 0.05, y: 5.2, z: 0, r: 0.8, sy: 1.9, c: P(G, 2) }, { x: 0, y: 6.8, z: 0, r: 0.55, sy: 2.0, c: P(G, 3) }] };
    }
    case 'gurgen': {   // gürgen: sık, oval, orta yeşil
      const G = ['#5f9a46', '#6aa84f', '#548c3d'];
      return { gv: [{ x: 0, y: 1.3, z: 0, h: 2.6, r0: 0.3, r1: 0.22, c: KABUK.gurgen }],
        kr: [{ x: 0, y: 4.0, z: 0, r: 1.55, sy: 1.1, c: P(G, 1) }, { x: 0.9, y: 3.4, z: 0.4, r: 1.1, sy: 1.0, c: P(G, 2) }, { x: -0.85, y: 3.5, z: -0.4, r: 1.15, sy: 1.0, c: P(G, 3) }, { x: 0.1, y: 5.0, z: 0, r: 1.05, sy: 1.1, c: P(G, 4) }] };
    }
    case 'hus': {   // huş: beyaz gövde, açık hafif taç
      const G = ['#8fc25a', '#a3cf68', '#7cb34c'];
      return { gv: [{ x: 0, y: 1.7, z: 0, h: 3.4, r0: 0.17, r1: 0.12, rz: 0.04, c: KABUK.hus }, { x: 0, y: 1.0, z: 0.01, h: 0.06, r0: 0.19, r1: 0.19, c: '#3b3530' }, { x: 0, y: 2.1, z: 0.01, h: 0.05, r0: 0.17, r1: 0.17, c: '#3b3530' }],
        kr: [{ x: 0, y: 3.9, z: 0, r: 1.2, sy: 1.0, c: P(G, 1) }, { x: 0.65, y: 4.6, z: 0.3, r: 0.9, sy: 1.0, c: P(G, 2) }, { x: -0.55, y: 4.4, z: -0.4, r: 0.85, sy: 1.0, c: P(G, 3) }] };
    }
    case 'gul': {   // gül çalısı: koyu yeşil yaprak, kırmızı/pembe/sarı çiçek noktaları
      const C = ['#e0334a', '#f08aa6', '#ffd23f', '#fff3f0'], f = C[Math.floor(hs(k, 3) * C.length)];
      return { gv: [], kr: [{ x: 0, y: 0.45, z: 0, r: 0.6, sy: 0.85, c: P(['#3f7a3a', '#477f38'], 1) }, { x: 0.45, y: 0.4, z: 0.15, r: 0.45, sy: 0.85, c: P(['#4a8a3e'], 2) }, { x: -0.4, y: 0.4, z: -0.15, r: 0.45, sy: 0.85, c: P(['#3c7336'], 3) },
        ...[0, 1, 2, 3, 4, 5, 6].map(i => ({ x: Math.cos(i * 2.1 + k) * 0.5, y: 0.7 + hs(k, i + 20) * 0.25, z: Math.sin(i * 2.1 + k) * 0.5, r: 0.1, c: f, nokta: true }))] };
    }
    case 'ortanca': {   // ortanca: büyük yapraklı çalı, mavi/pembe/beyaz top çiçekler
      const C = ['#6f8fe0', '#e888b6', '#f4f1ee', '#9a82d8'], f = C[Math.floor(hs(k, 3) * C.length)];
      return { gv: [], kr: [{ x: 0, y: 0.5, z: 0, r: 0.7, sy: 0.8, c: P(['#4f8a3c', '#5b9645'], 1) }, { x: 0.5, y: 0.45, z: 0.2, r: 0.5, sy: 0.8, c: P(['#5b9645'], 2) },
        ...[0, 1, 2, 3, 4].map(i => ({ x: Math.cos(i * 2.4 + k) * 0.55, y: 0.85 + hs(k, i + 30) * 0.15, z: Math.sin(i * 2.4 + k) * 0.55, r: 0.2, c: ton(f, k, i + 50, 0.1), nokta: true }))] };
    }
    case 'lavanta': {   // lavanta: alçak gri-yeşil yastık, mor başaklar
      return { gv: [], kr: [{ x: 0, y: 0.25, z: 0, r: 0.55, sy: 0.55, c: P(['#7f9a74', '#889f7a'], 1) }, { x: 0.4, y: 0.22, z: 0.1, r: 0.4, sy: 0.55, c: '#7a946e' },
        ...[0, 1, 2, 3, 4, 5].map(i => ({ x: Math.cos(i * 1.9 + k) * 0.42, y: 0.5, z: Math.sin(i * 1.9 + k) * 0.35, r: 0.09, c: i % 2 ? '#8a6ac8' : '#a58be0', nokta: true }))] };
    }
    default: {   // cali: düz yeşil çalı (kesme top çalı gibi), ton farkı
      const G = ['#4f8a3a', '#5f9e48', '#437a34', '#6aa84f'];
      return { gv: [], kr: [{ x: 0, y: 0.5, z: 0, r: 0.75, sy: 0.8, c: P(G, 1) }, { x: 0.55, y: 0.42, z: 0.2, r: 0.55, sy: 0.8, c: P(G, 2) }, { x: -0.5, y: 0.4, z: -0.25, r: 0.5, sy: 0.8, c: P(G, 3) }] };
    }
  }
}

/** Batch çıktısı (x,z taban merkezi; y zeminden). d: taç ayrıntısı (2 yakın park, 1 uzak). */
export function agacBatch(b: Batch, tur: AgacTur, x: number, z: number, s = 1, k = 0, d = 2): void {
  const t = tanim(tur, k), sc = s * (0.92 + hs(k, 90) * 0.16);
  for (const g of t.gv) b.cyl(g.r1 * sc, g.r0 * sc, g.h * sc, g.c, x + g.x * sc, g.y * sc, z + g.z * sc, { seg: 7, rx: g.rx || 0, rz: g.rz || 0 });
  for (const c of t.kr) {
    if (c.nokta) b.ico(c.r * sc, c.c, x + c.x * sc, c.y * sc, z + c.z * sc, { d: 0 });
    else b.tac(c.r * sc, c.c, x + c.x * sc, c.y * sc, z + c.z * sc, { sy: c.sy || 1, d, sd: Math.floor(hs(k, c.x * 9 + c.y * 5 + c.z * 3) * 4) });
  }
}

/** PartDef çıktısı (zone prefab'ları): d = taç ayrıntısı (1 orman, 2 yakın). */
export function agacParts(tur: AgacTur, s = 1, k = 0, d = 1): PartDef[] {
  const t = tanim(tur, k), sc = s * (0.92 + hs(k, 90) * 0.16), out: PartDef[] = [];
  for (const g of t.gv) out.push({ shape: 'cyl', size: [g.r1 * sc, g.h * sc, g.r0 * sc], pos: [g.x * sc, g.y * sc, g.z * sc], rot: [g.rx || 0, 0, g.rz || 0], color: g.c, segments: 7 });
  for (const c of t.kr) {
    if (c.nokta) out.push({ shape: 'sphere', size: [c.r * sc, 0, 0], pos: [c.x * sc, c.y * sc, c.z * sc], color: c.c, segments: 5 });
    else out.push({ shape: 'tac', size: [c.r * sc, c.sy || 1, 0], pos: [c.x * sc, c.y * sc, c.z * sc], color: c.c, segments: d, radius: Math.floor(hs(k, c.x * 9 + c.y * 5 + c.z * 3) * 4) });
  }
  return out;
}

/** Tür için yaklaşık yarıçap (çarpışma/yer ayırma): en geniş taç uzantısı */
export function agacYaricap(tur: AgacTur, s = 1): number { return Math.max(...tanim(tur, 0).kr.filter(c => !c.nokta).map(c => Math.hypot(c.x, c.z) + c.r)) * s; }
