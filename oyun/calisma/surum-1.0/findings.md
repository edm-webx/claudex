# Bulgular
- Yayında kalan açık nokta: oyun tarayıcıda çalıştığı için konsoldan localStorage kaydı düzenlemek hâlâ mümkün (kaçınılmaz). window.__marti ve URL hileleri kapatıldı; bulut puanı/para koruması için sunucu doğrulaması ayrı iş (yeni SQL yazılmadı, kural).
- window.__crowd, __chars, __world (görünüm yardımcıları) yayında hâlâ var; para/ilerleme vermezler.
- Admin yetkisi sunucuda (Supabase tablosu + RLS); istemci bayrağı yalnız düğmeyi gösterir.
- Kayıt sürümü SAVE_VERSION 2 değişmedi: beta kayıtları taşınmadan açılır.
- Test dalında (claude/varliklar-1.0) yeni müzik ve ses efektleri hazır: birleşirse credits'e OpenGameArt satırları (polosik, Zane Little Music, Centurion_of_war, Kistol, Kenney, Kay Lousberg) eklenmeli. Bu dal henüz bu pakette YOK.
- itch.io ayarı: itch kendi iframe'inde mobilde sınırlı ekran verir; oyun telefonda yatay (844x390) hatasız açıldı ama dokunmatik oynanış gerçek cihazda denenmedi.
