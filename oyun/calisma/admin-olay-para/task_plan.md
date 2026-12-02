# Admin: olay başlatma + para araçları (2026-12-02)

İstek (sahip): admin panelinden istediği anda çeşitli olaylar başlatmak; online/offline herkesin cebine istenen miktarda para;
tek tek seçilen oyuncudan para azaltma/ekleme.

## Spec
1. **Olaylar sekmesi** (🎉): Martı akını, Gurme VIP, Vapur yanaşsın, Simitler kaçtı, Top düştü, Gökkuşağı, Elektrik kesintisi,
   Martı simit kaptı, Uyuyan işçi, hava (Sağanak/Kar/Sis/Fırtına/Lodos/Sıcak/Açık).
   Kime: Ben / Oyundaki herkes / Seçili oyuncu. Ne zaman: Şimdi / 1 dk / 5 dk / özel dakika.
2. **Para sekmesi** (💸): herkese (online + offline) istenen miktar ekle; tek oyuncuya (ara/seç) özel miktar ekle/azalt,
   altın simit de. Çevrimdışı oyuncu oyuna girince alır.
3. Güvenlik: sadece admin yazabilir (mevcut `admin_komut` insert RLS = is_admin(); update/delete politikası yok, değiştirilemez).
4. 2P kuralı: misafirken kalıcı para bekletilir, kendi dünyasına dönünce kendi cüzdanına girer (ev sahibine gitmez).

## Plan (yeni SQL YOK)
- Kalıcı para = `admin_komut` satırı, tur 'para'/'altin', veri {n:0, kalici:N}. Eski istemci n=0 görür, hiçbir şey yapmaz.
- Her karakter kaydında `adminSon` (işlenen son kalıcı komut id). Yeni karakter -1 (ilk yoklamada en yeni id'ye ayarlanır,
  geçmiş hediyeleri almaz); eski kayıtta alan yok -> 0 (sürüm sonrası verilen her kalıcı hediyeyi alır).
- Olay = tur 'mesaj', veri {text, olay, gecikme}. Eski istemci sadece duyuruyu görür; yeni istemci olayı başlatır.
- DB'de cron yok (kontrol edildi 2026-12-02): komutlar silinmiyor, offline oyuncu ne zaman gelirse alır.

## Adımlar
- [x] Keşif (findings.md)
- [x] net/admin.ts: kaliciGonder, komutlariCek kalıcı tarama
- [x] schema/save: adminSon
- [x] admin-panel.ts: Olaylar + Para sekmeleri, uygula() olay/kalıcı
- [x] boot.ts: olay köprüsü + adminSon get/set (misafirken null)
- [x] Testler: tests/sim (saf fonksiyon) + tam vitest + typecheck
