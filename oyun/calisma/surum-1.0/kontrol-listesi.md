# 1.0 son paket kontrol listesi (Ana İş, tüm dallar birleştikten sonra)
1. Tabanda: `cd oyun && npm ci && npm test && npm run lint:sim` hepsi yeşil.
2. credits: müzik/efekt dalı birleştiyse v2ui.ts yapimPaneli satırlarına OpenGameArt (polosik, Zane Little Music, Centurion_of_war, Kistol), Kenney (ses) ve Kay Lousberg (karakter) ekle. Morg hâlâ gizli mi (morg-polaroid.ts MORG_TANITIM)? Morg birleştirildiyse karar kullanıcıya ait.
3. `npm run perf:gate` YEŞİL (karşı yaka <= 617k üçgen). Dosya sayısı/boyut sınırları check-dist'te.
4. `npm run pack:itch -- --cikti /tmp/sabrinin-bufesi-itch-v1.0.zip`
5. `node tests/browser/surum-1-0-zip.mjs <zip> <ekran-klasoru>` HEPSİ GEÇTİ olmalı (v1.0 yazısı, window.__marti yok, 0 konsol hatası).
6. `node tests/browser/kayit-uyumu.mjs <açılmış beta12i klasörü> <açılmış 1.0 klasörü>` geçmeli (kayıt şeması değiştiyse özellikle).
7. Zip arsiv/ altına sabrinin-bufesi-itch-v1.0-TARIH.zip olarak koy. ITCH-SAYFA yükleme adımlarını kullanıcıya ver; itch'e KENDİN yükleme.
8. Kullanıcı gerçek GPU'da yıldırım/flaş ve "Işık titremesini azalt" ayarını gözle doğrulamalı (epilepsi güvenliği).
9. Supabase: yeni SQL yazma. v2 final hesap silme kararı: 1.0 yayını FINAL v2.0 sayılırsa sosisci-oyun/sunucu/v2-final-hesap-silme.sql için kullanıcının açık evet'i gerekir; kendin çalıştırma.
