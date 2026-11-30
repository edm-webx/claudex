/**
 * Zemin detayı (2026-11-08 grafik cilası, 2026-11-30 doku güzelleştirme): Poly Haven CC0 dokularından (public/doku) dünya
 * koordinatıyla yansıtılan renk ve normal detayı. Malzemeye eklenir; UV gerekmez.
 * - Zemin: yalnız döşeme yüksekliğindeki (yerel y < h) ve yukarı bakan yüzler. 2026-11-30: otomatik modda h 1.25 -> 0.6;
 *   eskiden tezgâh, masa ve bank üstleri (1.25 m altı, açık bej) arnavut kaldırımı deseni alıyordu. `kat` verilirse yerel y kat
 *   yüksekliğine göre katlanır (AVM, hastane, iç mekân odaları: her katın döşemesi).
 * - Hangi doku: yüzeyin kendi rengine göre seçilir (yeşil: çim, koyu gri: asfalt, doygun ahşap kahve: ahşap döşeme, sıcak bej:
 *   arnavut kaldırımı / içeride mermer, açık gri: kilitli parke / içeride fayans). `force` ile malzeme başına sabitlenir.
 * - Duvar: `duvar` verilirse dikey yüzlere (tüm yükseklik) sıva ya da tuğla detayı, yüzün yönüne göre XY / ZY yansıtma.
 * - Atlas 4x3 hücre (512 px, tools/doku-atlas.py): 0 asfalt, 1 kilitli parke, 2 çim, 3 arnavut kaldırımı, 4 ahşap döşeme,
 *   5 kiremit, 6 fayans, 7 mermer, 8 kum, 9 toprak, 10 sıva, 11 tuğla. textureGrad ile hücre kenarında mip dikişi olmaz.
 */
import * as T from 'three';

let colTex: T.Texture | null = null, norTex: T.Texture | null = null;
const shared = { uCol: { value: null as T.Texture | null }, uNor: { value: null as T.Texture | null }, uOn: { value: 0 } };
const pending = new Set<T.Material>();

function load(): void {
  if (colTex || typeof Image === 'undefined') return;
  try {
    const L = new T.TextureLoader();
    const done = () => { if (colTex!.image && norTex!.image) { shared.uOn.value = 1; pending.forEach(m => { m.needsUpdate = true; }); } };
    colTex = L.load('doku/zemin-renk.jpg', done); colTex.colorSpace = T.SRGBColorSpace;
    norTex = L.load('doku/zemin-normal.jpg', done);
    for (const t of [colTex, norTex]) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; }
    shared.uCol.value = colTex; shared.uNor.value = norTex;
  } catch { colTex = null; }
}

/** Atlas hücreleri (tools/doku-atlas.py ile aynı sıra). */
export const ZD = { asfalt: 0, parke: 1, cim: 2, arnavut: 3, ahsap: 4, kiremit: 5, fayans: 6, mermer: 7, kum: 8, toprak: 9, siva: 10, tugla: 11 } as const;

export interface ZeminOpts {
  force?: number; ds?: number; ns?: number; /** çim yüzeyinde çiçek benekleri (varsayılan: yalnız otomatik seçilen çim) */ cicek?: boolean;
  /** iç mekân renk eşlemesi: açık gri fayans, bej mermer (dışarıda parke / arnavut kaldırımı) */ ic?: boolean;
  /** döşeme sayılan en yüksek yerel y (varsayılan: otomatik 0.6, force 1.25) */ h?: number;
  /** kat yüksekliği: yerel y = (y - y0) mod kat */ kat?: number; y0?: number;
  /** iç mekân eşlemesi yalnız bu XZ kutusunda (bina); dışında dış eşleme (asfalt, çim...) */ alan?: { x0: number; x1: number; z0: number; z1: number };
  /** dikey yüzlere duvar detayı: hücre (ZD.siva / ZD.tugla) ve güç */ duvar?: number; dw?: number;
}

/** Adds world-space ground (and optional wall) detail to a Lambert/Standard material (idempotent). */
export function zeminDetay(mat: T.Material, o: ZeminOpts = {}): void {
  if (!mat || mat.userData.zemin) return;
  mat.userData.zemin = true;
  load();
  pending.add(mat);
  const force = o.force ?? -1, ds = o.ds ?? 0.8, ns = o.ns ?? 0.9, ic = !!o.ic, al = o.alan, cic = o.cicek ?? (force < 0 && (!ic || !!al) && (o.h ?? 0) >= 0);
  const hMax = o.h ?? (force < 0 ? 0.6 : 1.25), kat = o.kat ?? 0, y0 = o.y0 ?? 0, duvar = o.duvar ?? -1, dw = o.dw ?? 0.35;
  const f = (v: number) => v.toFixed(3);
  const icK = !ic ? 'false' : al ? `(vZW.x > ${f(al.x0)} && vZW.x < ${f(al.x1)} && vZW.z > ${f(al.z0)} && vZW.z < ${f(al.z1)})` : 'true';
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    sh.uniforms.uZCol = shared.uCol; sh.uniforms.uZNor = shared.uNor; sh.uniforms.uZOn = shared.uOn;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vZW; varying vec3 vZN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvZW = (modelMatrix * vec4(transformed, 1.0)).xyz; vZN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vZW; varying vec3 vZN; uniform sampler2D uZCol; uniform sampler2D uZNor; uniform float uZOn;
const float Z_SC[12] = float[12](0.25, 0.42, 0.33, 0.55, 0.8, 0.5, 0.45, 0.38, 0.35, 0.3, 0.45, 0.8);
vec2 zCellUV(int c, vec2 w) { vec2 f = fract(w * Z_SC[c]); f = f * 0.98 + 0.01; return (vec2(float(c % 4), float(2 - c / 4)) + f) / vec2(4.0, 3.0); }
float zH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float zN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(zH(i), zH(i + vec2(1, 0)), f.x), mix(zH(i + vec2(0, 1)), zH(i + vec2(1, 1)), f.x), f.y); }
vec4 zSample(sampler2D t, int c, vec2 w) { vec2 g = w * Z_SC[c] / vec2(4.0, 3.0); return textureGrad(t, zCellUV(c, w), dFdx(g), dFdy(g)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
int zC = -1; float zK = 0.0; int zW = -1; vec2 zWuv = vec2(0.0);
float zy = vZW.y - ${f(y0)}; ${kat > 0 ? `zy = mod(zy + 0.3, ${f(kat)}) - 0.3;` : ''}
if (uZOn > 0.5 && zy < ${f(hMax)} && vZN.y > 0.8) {
  vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(mx, 1e-3);
  zC = ${force};
  if (zC < 0) {
    bool warm = c.r > c.g && c.g > c.b, zIc = ${icK};
    if (!zIc && c.g > c.r * 1.12 && c.g > c.b * 1.05) zC = 2;
    else if (lum < 0.12 && sat < 0.3) zC = zIc ? -1 : 0;
    else if (warm && sat > 0.72 && lum < 0.4 && c.g > c.r * 0.3 && c.g < c.r * 0.65) zC = 4;
    else if (warm && sat > 0.15 && sat < 0.72) zC = zIc ? 7 : 3;
    else if (sat < 0.25 && lum > 0.15) zC = zIc ? 6 : 1;
  }
  if (zC >= 0) {
    zK = smoothstep(${f(hMax)}, ${f(hMax - 0.25)}, zy) * smoothstep(0.8, 0.95, vZN.y);
    vec3 d = zSample(uZCol, zC, vZW.xz).rgb * 2.0;
    diffuseColor.rgb *= mix(vec3(1.0), d, ${f(ds)} * zK * (zC == 3 ? 0.85 : zC >= 6 ? 0.7 : 1.0));
    // makro değişim: dokunun tekrarını kırar (iki ölçekli gürültü; yüzeye göre ton)
    float n1 = zN(vZW.xz * 0.045), n2 = zN(vZW.xz * 0.21 + 17.0), n3 = zN(vZW.xz * 0.9 + 5.0);
    vec3 mc = diffuseColor.rgb;
    if (zC == 2) {
      mc = mix(mc, mc * vec3(1.14, 1.04, 0.62), smoothstep(0.35, 0.8, n1) * 0.55);   // kuruyan sarımsı lekeler
      mc = mix(mc, mc * vec3(0.78, 0.93, 0.8), smoothstep(0.5, 0.9, n2) * 0.45);      // gölgeli koyu çim
      mc *= 0.92 + 0.16 * n3;
    } else if (zC == 0) {
      mc *= 0.84 + 0.3 * n1 + 0.1 * (n3 - 0.5);                                        // asfalt yaması / yağ lekesi
      mc = mix(mc, mc * 0.7, smoothstep(0.62, 0.8, n2) * 0.5);
    } else if (zC == 4 || zC >= 6) {
      mc *= 0.95 + 0.1 * n1;                                                           // döşeme: hafif aşınma, iç mekânda leke yok
    } else {
      mc *= 0.88 + 0.24 * n1;                                                          // taşlar: nem / güneşte solmuş alanlar
      mc = mix(mc, mc * vec3(0.9, 0.88, 0.84), smoothstep(0.6, 0.85, n2) * 0.45);
      mc *= 0.97 + 0.06 * n3;
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, mc, zK);
    ${cic ? `if (zC == 2 && !(vZW.x > -53.0 && vZW.x < -26.0 && vZW.z > 34.0 && vZW.z < 56.0) && !(vZW.x > 394.0 && vZW.x < 458.0 && vZW.z > -12.0 && vZW.z < 38.0)) {
      // çiçek benekleri: 0.4 m hücrede seyrek, uzaklaşınca silinir (örtüşme gürültüsü olmasın)
      vec2 g = vZW.xz * 2.6; vec2 ci = floor(g); float h = zH(ci + 3.7);
      float fw = max(fwidth(g.x), fwidth(g.y));
      // QA-g12: çayır yamaları: yamada sık, dışında çok seyrek, yama başına baskın renk
      vec2 pg = vZW.xz * 0.06 + 9.0; float pch = smoothstep(0.5, 0.72, zN(pg)), pk = zH(floor(vZW.xz * 0.03 + 4.0));
      if (h > 0.985 - 0.15 * pch) {
        vec2 ctr = ci + 0.2 + 0.6 * vec2(zH(ci + 11.1), zH(ci + 23.3));
        float r = 0.14 + 0.16 * zH(ci + 5.5), dd = length(g - ctr);
        float a = (1.0 - smoothstep(r - fw, r + fw, dd)) * (1.0 - smoothstep(0.35, 0.8, fw));
        float k = zH(ci + 41.0); k = k < 0.62 ? fract(pk * 4.0) * 0.99 : k; vec3 fc = k < 0.35 ? vec3(0.97, 0.96, 0.9) : k < 0.6 ? vec3(1.0, 0.82, 0.2) : k < 0.82 ? vec3(0.96, 0.55, 0.7) : vec3(0.72, 0.55, 0.9);
        diffuseColor.rgb = mix(diffuseColor.rgb, fc, a * zK);
      }
    }` : ''}
  }
}
${duvar >= 0 ? `if (uZOn > 0.5 && abs(vZN.y) < 0.3) {
  zW = ${duvar}; zWuv = abs(vZN.x) > abs(vZN.z) ? vZW.zy : vZW.xy;
  diffuseColor.rgb *= mix(vec3(1.0), zSample(uZCol, zW, zWuv).rgb * 2.0, ${f(dw)});
}` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (zC >= 0) {
  vec3 tn = zSample(uZNor, zC, vZW.xz).xyz * 2.0 - 1.0; tn.xy *= ${f(ns)} * zK;
  vec3 wn = normalize(vec3(tn.x, tn.z, tn.y));
  normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
}
${duvar >= 0 ? `if (zW >= 0) {
  vec3 tn = zSample(uZNor, zW, zWuv).xyz * 2.0 - 1.0; tn.xy *= ${f(dw * 1.6)};
  vec3 N = normalize(vZN); bool ax = abs(N.x) > abs(N.z);
  vec3 tu = ax ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), tv = vec3(0.0, 1.0, 0.0);
  normal = normalize((viewMatrix * vec4(normalize(N * tn.z + tu * tn.x + tv * tn.y), 0.0)).xyz);
}` : ''}`);
  };
  const key = ['zemin4', force, ds, ns, cic ? 'c' : '', ic ? 'i' : '', al ? [al.x0, al.x1, al.z0, al.z1].join(',') : '', hMax, kat, y0, duvar, dw].join('|');
  mat.customProgramCacheKey = function () { return prevKey.call(mat) + key; };
  mat.needsUpdate = true;
}

/** Swaps a plank material's canvas map for the Poly Haven deck boards (same UVs, 16 boards per tile). */
export function tahtaDoku(mat: T.MeshLambertMaterial): void {
  if (typeof Image === 'undefined' || mat.userData.tahta) return;
  mat.userData.tahta = true;
  try {
    const L = new T.TextureLoader(), old = mat.map;
    const fit = (t: T.Texture) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (old) { t.repeat.copy(old.repeat); t.offset.copy(old.offset); } };
    L.load('doku/iskele-tahta.jpg', t => { t.colorSpace = T.SRGBColorSpace; fit(t); mat.map = t; mat.needsUpdate = true; });
    L.load('doku/iskele-tahta-normal.jpg', t => { fit(t); mat.normalMap = t; mat.normalScale.set(0.8, 0.8); mat.needsUpdate = true; });
  } catch { /* keep canvas planks */ }
}
