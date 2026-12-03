# Bulgular (2026-11-30)
- Zaten iyi (dokunulmadı): kedi (iskinli, 7 tüy), Karamel köpek, martı (kb1od8 pozu), güvercin sürüsü (instanced), uzak martı sürüsü, deniz canlıları (yunus, denizanası, balık, fok), papağan.
- Zayıf halka: orman hayvanları (view/orman/doga.ts) küre/silindir ilkel; geyik "ördek kafalı" görünüyordu (before/7-geyik.png), tavşan 4 küre, sincap 3 küre, ördek 3 şekil.
- Eksik türler: karga, serçe, tilki, kirpi, kurbağa, benekli yavru geyik, dişi geyik.
- Model dili: köşe renkli (sırt→karın gradyanı), yumuşak normaller, eklemli pivotlar, yer gölge lekesi. Doku yok => A2 çizgisi korunur, ek bellek yok.
- Üçgenler (hepsi yalnız ormanda, orada zaten karşı yakadan çok daha az): geyik 1.3-1.9k, tavşan 0.9k, sincap 0.8k, tilki 1.4k, kirpi 0.5k, kurbağa 0.5k, ördek 0.6k; toplam ~17k. Karşı yaka bütçesine (617k) dokunmaz.
- Serçe ve karga güvercinin instanced iskeletini paylaşır (chars-v2.ts BIRD_KIND): ek çizim çağrısı 2, üçgen ~ güvercin kadar.
- GÖZLEM (benim işim değil, koordinatöre bildirildi): jo0q11 başında headless orman çekiminde zemin/patika/ağaç prefab'ları çizilmiyor gibi (asama7-kanit/orman/12-yol.png'de var, şimdi yok). Probe sonucu aşağıda.
