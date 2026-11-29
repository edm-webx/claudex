# İlerleme
- 22:20 UTC başladı. jo0q11 tip 7517063.
- lint:sim: src/game/sim/kayit-kurtar.ts -> src/game/kayit-kurtar.ts (localStorage + Date.now açılış kurtarması; sim saflığı). lint OK.
- Birleşti: qb1htt (temiz), jg2b7l (çakışma: pencere/vapur kalıntısı silindi, deniz.ts jo0q11 tarafı = vapur gelişinde oyuncu tostu yok; pano metni 5 dk yenileme gerçeği), mq70uj yalnız cats.ts + kedi testi (asama-botu-rapor.json alınmadı).
- Ekonomi QA #4: gider.ts + mulk.ts bankadanOde: kira/fatura/uzak dükkân maaşı cepten sonra mevduattan; test gun-sonu.test.ts.
- deniz-look nightOf: şafakta yumuşak söner (QA gün-gece #11).
- Restoran (aşama botu kırmızısı): çatı bölgesi garsonu yerdeki "komşu" bölgeye iniyordu, çatı masası 30 sn+ bekledi. bolgeKurali: komşuluk kat değiştirmez. Test eşiği değiştirilmedi.
- Okul + hastane es-duzlem kapsamına eklendi: bozuk normal 0 (9 bölge). Hastane levhası/rehber eş düzlemden ayrıldı. Kalan eş düzlemler dış yüz (görünmez) ya da aynı renk.
- Perf kapısı YEŞİL: karşı yaka dengeli 570k/617k, şahane 579k/625k.
- Telefon yatay (844x390) 15 panel taşmasız; 42B şeridi görüntüsü doğru.
- Ekonomi (sahip kararı "hedeflere çek"): GIDER kira x4 + aşamalı fatura (ölçüm a3 %11,2, a4 %14,9). Usta eli x1,5 denendi: oran 0,99 -> 1,01, erken oyun +%21 -> geri alındı.
- TAM botu (eski denge): 2/3/4 = 36/90/650 dk, aşama 9'da 300M tıkanma. 3->4 nedeni: bot ★4'ü 40. dk'da alıyor, para dükkân/dükkân aletlerine gidiyor (aşama 4 bedeli 650k->400k denendi: 672->642 dk, etkisiz, geri alındı). Aşama 10: 300M -> 170M.

## 2026-11-29 son: aşama 10 = 120M, TAM=1 tohum 11 YEŞİL
Aşama varışları (oyun dk): 2=36, 3=91, 4=358, 5=642, 6=977, 7=1566, 8=2251, 9=2856, 10=3449 (57,5 sa). Tıkanma yok, bulgu 0, 18 dükkân, ★5, seviye 112. Test 1/1 geçti (90 dk gerçek süre).
