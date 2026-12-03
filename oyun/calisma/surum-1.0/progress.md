# İlerleme
- 11:45 pack:itch ile aday zip: 60 dosya, kökte index.html+game.js, 4,84 MB.
- tests/browser/surum-1-0-zip.mjs: zip doctype, bayrak, window.__marti yok, ?save= yok sayılıyor, v1.0 var, "beta" yok, 1280x720 ve 844x390 konsol hatasız, 404 yok: GEÇTİ.
- tests/browser/kayit-uyumu.mjs: eski beta aynı tarayıcı profilinde kayıt yazdı, 1.0 açtı, hata yok, kayıt anahtarları korundu, "yeni sürüm" kilidi yok: beta12i ve beta1 ile GEÇTİ.
- tests/unit/surum-1-0.test.ts: 3 test.
- npm test: 187 dosya, 1306 geçti, 6 atlandı. perf:gate: YEŞİL (karşı yaka 570k/617k üçgen).
