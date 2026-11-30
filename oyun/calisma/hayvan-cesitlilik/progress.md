# İlerleme (2026-11-30)
- [x] Envanter + önce görselleri (karaca geyik ördek kafalı, tavşan 4 küre)
- [x] view/fauna/hayvan-kit.ts: 10 model (geyik erkek/dişi/yavru, tavşan, sincap, tilki, kirpi, kurbağa, ördek erkek/dişi), eklemli, köşe renkli
- [x] view/fauna/orman-fauna.ts: davranışlar (otlama, dikilip bakma, kaçış, yuvaya dönüş, saat pencereleri, ağaç/gölet/patika engeli)
- [x] doga.ts eski ilkel hayvanlar çıkarıldı, fauna bağlandı
- [x] Serçe + karga (chars-v2 BIRD_KIND), agents-view'da iskele alanında (güvercin alanı), tier'e göre sayı
- [x] KÖK NEDEN BULUNDU: zemin-detay.ts `float patch` GLSL ayrık sözcük -> zemin programı derlenmiyor -> orman zemini/patika/ağaç hiç çizilmiyordu. Düzeltildi (yamaK), test + tests/browser/shader-hata.mjs
- [x] Testler: hayvan-kit.test.ts (13), glsl-ayrik-sozcuk.test.ts
- [x] Tam test 1324 yeşil, tsc temiz, perf kapısı YEŞİL (dengeli karşı yaka 576k/617k)
- [x] Görseller surum-1.0/gorsel/hayvan/
