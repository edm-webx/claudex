# Morgdan Kaçış: tam denetim (2026-11-29)

Kaynak: /mnt/project-files/sosisci-oyun/morg-kacis-2026-11-27/v3/ (assemble.py -> src/morg/morg-oyun.ts).
Önceki kaynaklar: v3/yedek-98b2c39/. Testler v3/test-*.cjs (morg-kacis-2026-11-27/ klasöründen çalıştır).

## Bulunan hatalar ve düzeltmeler
1. Fener yakın mesafede donmuyordu: duvara ya da figüre yaklaşınca fener otomatik kısılıyor, inBeam ise ışık şiddetine (>=15) bakıyordu. 1,5 m'deki Çarşaflı donmadan yakalıyordu. Artık ışın geometrisi + fener açık süresine bakıyor.
2. Dinleyen yalnız WASD ve dokunmatik yan hareketi duyuyordu (ok tuşları, dokunmatik ileri/geri sessizdi). Gerçek hareket hızına bağlandı.
3. Alt-Tab sonrası tuşlar takılı kalıyordu (oyuncu kendi kendine yürüyordu). blur: tuşlar sıfırlanır, oyun duraklar.
4. Masaüstünde fare kilidi alınamazsa duraklatma yoktu. P ve Esc her platformda duraklatır.
5. Kayıttan devam: onKey yalnız LVI===1 için çağrılıyordu (1. bölümde onKey yok). Koridor B'de kart alınmışsa ışıklar geri yanıyordu; Döngü'de avcı ve görev metni kayboluyordu. Artık her bölümde onLoad'dan sonra çağrılıyor, Nuri kartı tekrar gösterilmiyor.
6. Kayıttan devam edince yerdeki şişeler geri geliyordu (çoğaltma). Kayda eklendi.
7. Döngü'de gizli anahtar dolabı görünmezken çarpışması duruyordu (görünmez engel). Artık gizliyken çarpışma yok.
8. 5. bölüm sedye döngüsü: yakalanınca sedyeler başa sıfırlanıyor, oyuncuyla aynı ritme giriyordu; sedyenin arkasına değmek de yakalatıyordu. Bot 30-80 kez aynı yerde yakalanıp bitiremiyordu. Artık sedye yalnız önünden yakalar, arkası ya da duran sedye iter; yakalanınca sedyeler sıfırlanmaz; iki sedye koridoruna loş lamba eklendi (14,9) (37,9).
9. "Ödül: Bekçi Kasketi" yazıyordu ama ödül yoktu. Gerçek sonda kaydedilir, ana menüde görünür.
10. Hikâye: Koridor B mesajı "kart dolapta" diyordu, kart masa çekmecesinde. Düzeltildi. Giriş 02:51 ile Nuri'nin "02:40" notu çelişiyordu: "Sabri bu gece geç kaldı" eklendi.
11. Ayarlar duraklatma menüsünde yoktu, ana menü küçük ekranda taşıyordu. Ayrı Ayarlar ekranı (ana menü + duraklat), yeni: Hassasiyet, Ses.
12. Altyazı parlak sahnede okunmuyordu: yarı saydam koyu zemin.
13. Boş sol el ekranın kenarında havada pençe gibi duruyordu: elinde tost/şişe yokken aşağı iner. Menü arka planında eller gizli.
14. Başlangıç bakışı lambasız duvara/karanlığa bakıyordu (3, 4. bölüm ilk kare simsiyah): yanındaki lambaya bakar.
15. 5. bölüm ilk oda fazla parlaktı: lamba 187 -> 160.
16. Çıkışta 0,7 sn içinde bölüm yükleniyorsa kapanmış renderer'a dokunuyordu: koruma eklendi. Korku figürleri kaldırılınca geometri/materyal bırakılıyor.

## Performans
- Lamba ışığı havuzu: her lambanın kendi SpotLight'ı yerine en yakın 8 (Şahane) / 6 (Akıcı) lambaya gerçek ışık, geçişler 0,5 sn yumuşak. Işık sayısı sabit: bölümler arası shader derlemesi 37 -> 22 program.
- Statik birleştirme: hareketsiz dekor malzeme ve 16x16 hücre parçası başına birleşir; dolapların yalnız kapakları/çekmeceleri ayrı kalır.
- Fener kapalıyken gölge haritası çizilmez.
- Çizim çağrısı (fener kapalı): 1. 662->96, 2. 1232->329, 4. 387->64, 5. 1266->381, 8. 987->77. Üçgen 494k -> 401k (en kötü).

## Test sonuçları (SwiftShader)
- Bot (fenersiz) 1-6 ve 8 bitiriyor; yakalanma 0-5. Döngü 4 aşaması + kapı + çıkış betikle geçiyor.
- İki son (12/40 Kaçış, 40/40 Hatırlama + kasket) doğru.
- Bozuk normal 9 bölümde 0. Sayfa hatası 0.
- Büfe dist: polaroid -> Morg -> Büfeye dön, iki kez açıp kapama temiz.

## Kalan / denenmedi
- Gerçek GPU'da elle oynanış yok (siyah blok, flaş, FPS gerçek kartta gözle bakılmalı).
- Telefon dokunmatikte gerçek cihaz testi yok (yalnız emülasyon).
- Döngü bölümünde bot yok, betik testi var.
