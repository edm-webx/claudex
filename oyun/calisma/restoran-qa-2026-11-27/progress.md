# İlerleme
- [x] 1 kat hatası (move.ts yAt, workers katliWalker), üst kat postu, aynı kat yardımı, temizlikçi kuralı. Test: tests/sim/kat-yuruyus.test.ts.
  Aşama botu: menü max 6-10 = 49.5/32.5/36.5/43/41.3 (önce 45.5/32/47.5/50.8/49), kirli max 9: 33 (önce 50). Eşik 55 -> 50.
- [x] 3 çarpışma hedef listesi (tests/unit/carpisma-hedef.test.ts), bot READY_MS env.
- [x] 16 masa balonu ürün ikonu (play-view masaIkonlari, MasaView.yemek), v2ui I() menü yemeği ikonu, sipariş paneli 28 px.
- [x] 6 mutfak: tabak alan istasyondakinin yanına durur (kTake).
- [x] 2 Tente kartı 'restoran' (3 sayfa), 13 mutfak kartı metni, 14 pano/sipariş paneli metni, 12 tadilat tostu.
- [x] 25 ICONS.ferry/vapur + sb-ferry CSS silindi. 11 TEZGAH_SINIR=12. 18 mutfak etiketleri kısa. 26 READY_MS.
- [ ] Açık: 4-5 garson kapasitesi/zincirleme, 7 iş adaleti (bulaşıkçı/barista), 8-10 az kadro/gelir tohum duyarlılığı, 15 hedef kartı,
  17 aşama 8 karanlık, 19-24 küçükler. Gelir aşama 7: 0.77M -> 0.59M, aşama 9: 4.1M -> 3.48M (bant içinde; sim artık merdiveni hilesiz yürüyor).

## 2026-11-30 devam (taban jo0q11 95c39b7)
- omrgf8 birleşmesi (7d64e21) workers.ts'i sessizce eski hâline döndürmüştü: tüm kat/post/temizlikçi/kTake düzeltmeleri ve tezgahNokta geri yüklendi.
- [x] 6 boştaki garsonlar aynı postta 0,9 m arayla dizilir; temizlikçi/kurye jobCorner çevresine dağılır.
- [x] 7 iş adaleti: mutfak çalışanları her tik kaydırılarak sorulur. Garsonları da döndürmek aşama 10 menü max'ı 41->51 yaptı, geri alındı. Not: rapordaki 'ilk aşçı 459, son 42' büyük ölçüde kıdem (birikimli sayı, sonradan işe alınan az iş görür).
- [x] 15 hedef kartı: tadilat süresi "yaklaşık N oyun günü"/dakika (goals.ts kalanSure, test kalan-sure); para yarıya yetince "kendin kur: yarı fiyat, iki kat süre" ipucu.
- [x] 23 kafe makinesi: dolu tepside yalnız kimsenin beklemediği ürün bayatlar; makine başında zaman aşımı (12 sn + 3x süre) sonra elle hazırlar (test makine.test.ts).
- [x] 24 pass'taki büfe ürünü oyuncunun kademesiyle (ic-mekan-look yemekKoy tier, test pass-kademe).
- Ölçüm tohum 5 (2 gün): menü max a6-10 = 34/38/38.5/44.5/40.3 (düzeltme öncesi 38/35/45.5/50.3/57); a10 gelir 7.21M; ihlal 0.
- Aşama botu (son hâl): menü max a6-10 = 35.5/32.3/46.3/40/40.3, kirli max 29-42.5, gelir a10 7.69M/gün; 3/3 yeşil (eşik 50).
- Tam suite: 1302/1303 (tek kırmızı asama-botu, garson döndürme yüzünden; geri alındı, yeniden koşuda yeşil). Mutfak/restoran 32 dosya 271/271 yeşil.
- Görsel (restoran-tur aşama 6-8, öğlen): 08-genel karanlık değil; batı salonda bahçe (aşama 8 tasarımı gibi), aşama 6 doğu kol açık güverte + şemsiyeler. Yakın mutfak/salon aşama 8 karesi zaman aşımıyla alınamadı: karanlık iddiası doğrulanmadı.
