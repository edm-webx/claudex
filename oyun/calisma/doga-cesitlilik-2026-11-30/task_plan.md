# Doğa çeşitliliği (2026-11-30, taban jo0q11 a0a6a42)
Hedef: ilk release'de ağaç, çalı, çiçek ve küçük canlılar çeşitli ve güzel görünsün; jenerik "tek taç, ızgara" görünümü bitsin.
Karar: tek veri kaynağı engine/prefab/agac-turleri.ts (12 ağaç + 4 çalı türü), Batch ve PartDef çıktısı; taç geometrisi tac.ts (köşe renk gradyanı eklendi).
Adımlar -> durum
1 Önce görüntüler (park, karşı yaka, mahalle, stadyum, orman). TAMAM (surum-1.0/gorsel/doga-once)
2 Tür kütüphanesi + 'tac' PartDef şekli + Batch.tac(d, sd, mulc). TAMAM
3 Park (çınar, erguvan, kestane, ıhlamur), mahalle (6 tür + park çalıları), okul, Martıköy prefab'ları, orman (meşe x2, gürgen, kestane, huş + çam), stadyum siluetleri, uzak orman ton/boy. TAMAM
4 Böcek: yusufçuk (su kenarı), ateş böceği (gece), çizgili arı, benekli kelebek, uğur böceği başı; orman ve mahalle alanları. TAMAM (kod), orman görseli bu ortamda doğrulanamadı
5 Test, tsc, perf, sonra görüntüleri. SÜRÜYOR
Yapılmadı: karşı yaka Kenney GLB ağaçları (karsi-look) değişmedi; yer/duvar/zemin dokuları (ayrı iş).
