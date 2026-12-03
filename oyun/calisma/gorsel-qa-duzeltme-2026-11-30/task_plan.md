# Görsel QA düzeltmeleri (kaynak: sosisci-oyun/qa-2026-11-27/gorsel-duzeltme-listesi.md, taban jo0q11 95c39b7)
Madde -> dosya -> durum
1,2 Mahalle araçları / çöp kamyonu: jo0q11'de araçlar zaten KayKit (kk-*); çöp kamyonu kodla çizildi (mahalle/index.ts). TAMAM
3 Büfe ürün ikonu: view/yemek-ikon.ts 6 büfe ürününü itemGeo'dan çizer. TAMAM
4 12 alias: yemek-geo.ts farkli()/bagimsiz(); test IZIN boş. TAMAM
5 Büfe t4 havada süsler + tost domates: iskele/props.ts. TAMAM
6 Martı yerde kanat açık: sim/agents/gulls.ts takeoff/land pozları. TAMAM (görsel doğrulama PC)
7 İş panosu 5 karakter: sim/agents/workers.ts home() bekleme slotları. TAMAM
8 Otobüs: world/yol-look.ts yuvarlak burun + tekerlek kemeri. TAMAM
9 Patikalar: content/zones/disari.ts yumusakYol (3 katman, yuvarlak uç, leke). TAMAM
11 Ağaç taçları: engine/prefab/tac.ts + Batch.tac; park/okul/mahalle/stadyum/uzak orman/mevsim taçları. TAMAM
12 Çim çiçek deseni: engine/render/zemin-detay.ts yama + baskın renk. TAMAM
13 Köprü korkuluğu: mahalle/index.ts. KISMEN (dükkân sırası zaten detaylı; a5 vinç doğrulanamadı)
16 Boş tabaklar zenginleştirildi (mantı, ahtapot, risotto, sufle, tadım). KISMEN (diğer düşükler tarif kesin değil)
Yapılmadı / PC doğrulaması: 10 (stadyum su kenarı), 14, 15, öğlen karanlık = giriş fade (kod doğrulaması aşağıda), kalan düşükler.
