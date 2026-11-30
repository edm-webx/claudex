# Hayvan çeşitliliği ve güzelleştirme (taban jo0q11 a0a6a42, dal claude/project-thread-aamyx4)
Hedef: ilk release'te hayvanlar kusursuz görünsün. Her tür kendi modeli, doğal animasyon, davranış çeşitliliği.
Kırmızı çizgiler: kb1od8 martı kanat düzeltmesine dokunma; karşı yaka <=617k üçgen; instancing; A2 görsel.

Envanter (bkz. findings.md): kedi/köpek/martı/güvercin/papağan/balıkçıl-deniz canlıları zaten iskinli ve iyi.
Zayıf halka: orman hayvanları (view/orman/doga.ts) ilkel küre/silindirle çizili, kuş sürüsü düz üçgen, sincap 3 küre.
Eksik türler: karga, serçe, tilki, kirpi, kurbağa/kaplumbağa gölette.

Adımlar
1. view/fauna/hayvan-kit.ts: ortak düşük poligon köprüsü (köşe renkli, yumuşak normal, eklemli bacak/kuyruk/kulak) + türler.
2. Orman: tavşan (sıçrama, kulak, otlama), geyik (erkek boynuzlu/dişi/yavru, yürüyüş-yem-başı kaldırma-kaçış),
   sincap (kuyruk, ağaca tırmanma), tilki (alacakaranlık, pusu), kirpi (gece), kurbağa/kaplumbağa (gölet).
3. Şehir: karga (kaldırım/çöp, martıyla kavga), serçe (büfe masası kırıntı, ürkme/geri dönme).
4. Testler (yapı/bütçe), tsc, perf kapısı, önce/sonra görseller -> /mnt/project-files/sosisci-oyun/surum-1.0/gorsel/hayvan/
