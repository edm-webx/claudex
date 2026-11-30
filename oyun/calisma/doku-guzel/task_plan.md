# Zemin, duvar, yer dokuları güzelleştirme (2026-11-30, dal claude/project-thread-r9r2a1, taban jo0q11 a0a6a42)
İstek (Mr): "yer duvar zemin dokularının güzelleştirilmesi, atıyorum tezgahta arnavut kaldırım deseni var"; ilk release kusursuz görünsün.
## Spec
- Hata: zemin-detay.ts renk tahminiyle 1.25 m altındaki HER yukarı bakan yüzeye zemin dokusu basıyordu: tezgâh, masa, bank,
  krem dolap üstleri arnavut kaldırımı (balıksırtı taş) alıyordu. Ahşap zeminler dokusuz kalıyordu.
- İç mekânlar (oda, AVM, hastane, okul) ve duvarlar düz renk; AVM/hastane karoları elle çizilmiş çizgi.
## Plan
1. Atlas 3x2 -> 4x3 (tools/doku-atlas.py): arnavut kaldırımı, ahşap, fayans, mermer, kum, toprak, sıva, tuğla (Poly Haven CC0, PC arşivi D:\ThreeJS-Kaynaklar).
2. Shader: döşeme yüksekliği sınırı (otomatik 0.6 m), kat katlama (FH 3.6), ahşap eşleme, iç mekân eşlemesi (fayans/mermer), duvar modu (sıva).
3. Bağla: ic-mekan-look (oda zemini + duvar), avm-ic, hastane-ic, okul-ic, mahalle; sahte karo çizgilerini kaldır.
4. Önce/sonra çekim (tests/browser/doku-shot.mjs), tsc + vitest + perf kapısı.
## Kurallar
Minimal kod, A2 kırmızı çizgi, perf bütçesi aynı (sıfır yeni üçgen, aynı doku sayısı), Ana İş birleştirir.
