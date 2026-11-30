# Karakterler KayKit oranına (2026-11-30, 1.0 hazırlık)

## Bulgu
- KayKit'in ücretsiz (CC0) karakter paketleri yalnız fantastik: Adventurers (şövalye, büyücü, barbar, haydut) ve Skeletons. Büfe/mahalle halkına uyan modern sivil KayKit karakteri yok.
- Oyunun tüm insanları tek sistemden geliyor: `src/game/view/chars/v2/chars-v2.ts` (kahraman = SkinnedMesh, kalabalık = GPU instanced shader). Oyuncu, çok oyunculu oyuncular, işçiler, garson/aşçı, vatandaşlar, okul/hastane/mahalle hepsi CH üzerinden.
- Karar: dış model getirmek yerine kendi karakterlerimizi KayKit oranına çektik (iri kafa, tıknaz uzuv, kalın ayakkabı). Görünüm tutarlı, kayıt/çok oyunculu veri değişmez.

## Değişiklik (minimal)
- `KAFA = 1.38` (çocuk üst sınırı 1.5): kahramanda bind sonrası `B.head.scale`, kalabalıkta mevcut `headScale` shader girdisi. Saç, şapka, kaş, yüz, headTop işaretçisi kafayla birlikte büyür.
- `UZ = 1.2`: kol, bacak, el, ayakkabı yarıçapları; kahramanda kol açısı (armOut) buna göre.
- Bacak/kalça/el yükseklikleri AYNI: oturma, tezgah, çarpışma, taşıma değişmez.
- Üçgen ve çizim sayısı değişmez (aynı bölüm sayıları).

## Test
- tsc temiz; vitest 186 dosya / 1303 test geçti; build + check-dist OK.
- perf-gate YEŞİL: dengeli karşı yaka 570k / 617k üçgen, şahane 579k / 625k.
- Görsel: once-sonra-kahraman.png (üst eski, alt yeni), oyun-ici.png.

## Lisans
- Hiçbir KayKit dosyası pakete girmedi (yalnız stil referansı). Credits satırı gerekmez. claude/varliklar-1.0 dalındaki KayKit GLB'leri kullanılmadı.

## Kalan / bilinen
- Gerçek GPU'da göz kontrolü (kullanıcı PC'si).
- Başlık üstü sınır ~13 cm yükseldi: alçak tavanlı iç mekânda (otobüs içi) şapka tavana değebilir, oyunda görülmedi.
- Uzun saç çok dönen kafada omuza biraz daha girebilir (eski bilinen kusur, büyüdü).
