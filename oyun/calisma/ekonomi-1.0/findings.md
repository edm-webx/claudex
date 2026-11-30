# Bulgular (ekonomi 1.0)

## Önceki işlerden kapanmış olanlar (jo0q11'de doğrulandı)
- ATM'ye yatırıp kira/fatura atlama: kapalı (gider.ts + mulk.ts bankadanOde, omrgf8). tests/sim/gun-sonu.test.ts "QA ekonomi #4" yeşil.
- Gider oranı: GIDER kira x4 + aşamalı fatura (omrgf8).
- ★5 kuralı pads>=15 (5yt5ah), aşama 10 = 120M (omrgf8). TAM tohum 11 (11-29): 2/3/4/5/6/7/8/9/10 = 36/91/358/642/977/1566/2251/2856/3449 dk (57,5 sa), hepsi HEDEF_ASAMA_DK +-%35 içinde.
- Koordinatör notundaki "3->4 510 dk" ★5 düzeltmesinden ÖNCEKİ ölçüm; bugün TAM'da 267 dk (91->358), bot bu arada dükkân alıyor (ölü bölge değil).

## Taban ölçüm (bu iş, jo0q11 ccef275, ekonomi-egri 6 sa, tohum 3+7 ortalaması)
- normal: aşama 2/3/4 = 45,5 / 194,5 / 359,4 dk, toplam 2.875.802 ₺; yarı etkin: 48 / 198 / 347,7 dk, toplam 2.860.417 ₺.
- Etkin / yarı etkin oranı 1,01. Tezgâh geliri iki stratejide de 1.912.xxx ₺ (fark %0,04): ilk işçiden sonra işçiler talebin tamamını
  karşılıyor, oyuncunun elle taşıması tek kuruş eklemiyor. Kök neden: gelir müşteri gelişiyle (talep) sınırlı, servis kapasitesiyle değil.
  omrgf8'in "usta eli" denemesi yalnız oyuncunun taşıdığı tabağa prim veriyordu: oyuncunun payı küçük olduğu için oran 0,99 -> 1,01.
- Hiç dokunmayan: 2 sa 1.828 ₺ (pasif gelir yok kuralı tutuyor).
- Harness botu (yalnız büfe + ucuz dükkân alır) TAM botundan yavaş: aşama 3 = 194 dk (TAM 91). Fark: TAM botu görevleri/okulu/maçı da oynar.

## Karar: "Usta tezgâhta" (sahip yetki verdi: "ben bakıyormuşum gibi")
- Oyuncu son 12 sn içinde kendi eliyle iş yaptıysa (istasyondan aldı, tezgâha bıraktı, masaya servis etti, pastan tabak aldı) VE ekipte en az
  bir işçi varsa: müşteri gelişi x1,25, satış değeri x1,15. İlk işçiden önce her satışı zaten oyuncu yapıyor: erken tempo değişmesin.
- Neden bu: talep sınırlı ekonomide oyuncuyu ödüllendirmenin tek yolu talebe ve satışa dokunmak. İşçiler yine kendi başına satar
  (sahip kararı: işçiler gerçek, kendi kazanır); AFK kazanmaz (taşıma kapasitesi dolunca alma biter, 12 sn'de söner).
- HUD'a kalıcı hap eklenmedi (anket: HUD yalnız para/gün/hava). Görünürlük: ilk işçiden sonra ilk "usta" satışında bir toast,
  gün sonu kartında "Sen tezgâhtayken fazladan (brüte dahil)" satırı.
- ETKIN_ORAN 1,5-3 hedefi bu tasarımla gerçekçi değil: yarı etkin oyuncu %50 sürede de bonusu kısmen alır; oran 1,5 için bonus x6 olmalıydı.

## Ölçüm: usta tezgâhta (pencere 12 sn, müşteri +%25, satış +%15)
- ekonomi-egri 6 sa (tohum 3+7): normal toplam 2,88M -> 3,89M (+%35), yarı etkin 2,86M -> 3,47M (+%21), oran 1,01 -> 1,12.
  Normal aşama 2/3/4 = 45,5/194,5/359,4 -> 35,7/153,7/307,5 dk. 30/60/90. dk toplamı 98,6k/282,6k/482,4k: MEVCUT bantlar içinde (üst kenara yakın).
- Hiç dokunmayan oyuncu değişmedi (2 sa 1.828 ₺).
- TAM tohum 11 koşu 1 (eski maliyetler): 2/3/4/5/6/7/8/9/10 = 29,6/77,6/328,7/592,8/910,4/1534,9/2211,2/2858,3/3444,6 dk (57,4 sa). Geç aşamalar
  değişmedi: aşama 6+ restoran masa sınırlı, gelişi bonus artırmıyor; bot görev/dükkân turlarında elle servis yapmıyor.
- Aşama 7/8/9 maliyeti 30M/60M/110M -> 24M/48M/90M.
- Aşama 3 = 135k denendi (koşu 2): aşama 4 627 dk (3->4 548 dk). Kısa koşu (aşama 4'e kadar) 135k: 649 dk, 120k: 326,7 dk. 15k fark botun ilk dükkânı
  40 dk geç almasına, oradan bütün dükkân zincirinin kaymasına yol açtı: bot sırası para eşiğine çok duyarlı. 120k'da kaldı.
  Bilinen sınır: 3->4 aralığı oyuncunun dükkânlara mı tadilata mı para verdiğine göre 250-550 dk arası oynar; dükkânlar sürekli alınabildiği
  için ölü bölge değil (her 10-40 dk bir şey alınıyor).
