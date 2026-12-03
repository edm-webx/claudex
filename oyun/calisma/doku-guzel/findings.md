# Bulgular
- Shader renkleri doğrusal uzayda görür: ahşap (#a8794e, #b9814f) doygunluk ~0.8; eski kural (0.22-0.78 sıcak = taş) ahşabı dışlıyor, krem/bej tezgâhı (#f3e6c8 ~0.35) taş yapıyordu.
- Ahşap ayırt etme: sıcak, doygunluk > 0.72, lum < 0.4, g/r 0.3-0.65 (kırmızı kiremit #a6432f g/r 0.15 dışarıda kalır).
- İç mekân katları: AVM, hastane FH 3.6; ic-mekan odaları y0 = 0.14 + katY(kat).
- Bulut konteyneri polyhaven.com'a çıkamaz; dokular PC'deki D:\ThreeJS-Kaynaklar\varliklar\polyhaven\dokular arşivinden (1k) alındı.
- Krediler zaten "Poly Haven (CC0)" diyordu; satır "Zemin ve duvar dokuları" oldu, public/doku/LISANS.md eklendi.
- KRİTİK: çiçek benekleri kodundaki `float patch` GLSL ES 3'te ayrılmış kelime. ANGLE/SwiftShader'da MAT.atlas (tüm v2 prefab: büfe tezgâhı, kasa, banklar, lambalar, tabelalar, pergola, saksılar) programı derlenmiyor, çizilmiyordu ("useProgram: program not valid"). `pch` oldu. Gerçek GPU'da da aynı ANGLE derleyicisi var: PC'de göz kontrolü önerilir.
- Hastane/okul/AVM `solid` malzemesi bina dışındaki zemini de içerir: `alan` kutusu dışı dış eşleme (asfalt, çim, arnavut kaldırımı).
- Kiosk/duvar çinisi (v2kit tileCanvas) 256 px, kalın koyu derzle uzaktan taş blok gibi okunuyordu: 512 px sırlı İznik karosu.
- Önce/sonra çekimlerinde kar örtüsü (önceki günden kalan snowK) meydanı beyaz gösterebilir; doku hatası değil.
