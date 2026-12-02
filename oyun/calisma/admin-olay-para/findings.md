# Bulgular
- Admin panel: src/game/ui/admin-panel.ts, sunucu tarafı src/game/net/admin.ts. Komutlar `admin_komut` tablosunda, istemci 4 sn'de bir yokluyor.
- Mevcut "herkese para" sadece o an oyunda olanlara gidiyordu: ilk yoklama en yeni id'yi öğrenip eskileri atlıyor.
- Canlı DB (salt okuma, 2026-12-02): admin_komut 4 satır, maxid 51; pg_cron YOK; tur kısıtı kick/isinla/para/altin/mesaj/ayarla/sifirla;
  politikalar: select (is_admin or hedef=uid or hedef null), insert with check is_admin(); update/delete yok.
- Olay kaynakları: sim force (gull, vip, sleep, ferry), moments view force (simit, ball, rainbow, blackout, gullSteal),
  hava: zones.hava.segs (boot.ts havaZorla ile aynı yol).
- Misafir: sim.state.money misafirin kendi cüzdanı ama state ev sahibinin dünyası; adminSon misafirde taşınmaz -> misafirken kalıcı ertelenir.
- normalizeState eksik alanları defaultState'ten doldurur: eski kayıt için adminSon önce 0 yapılmalı.
