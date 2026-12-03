# Ekonomi dengesi: 1.0 ilk sürüm (2026-11-30)
Taban: jo0q11 ccef275 (beta 12i). Dal: claude/project-thread-8l8lf2. Sahip: Mr ("ben bakıyormuşum gibi karar ver", 2026-11-30).

## Amaç
İlk 30 dk sıkmasın, ilk saatte net ilerleme, tam oyun (TAM=1) makul toplam süre (~50 sa hedef, ★5 kuralı pads>=15 bozulmaz),
elle oynamanın (etkin oyuncu) ödülü görünür olsun, gider kaçakları kapalı kalsın.

## Aşamalar
1. [x] Raporları oku: qa-2026-11-27/ekonomi.md, denetim-2026-11-28 (omrgf8), tam-oyun-botu, erken-oyun-2026-11-27.
2. [x] Taban ölçüm: ekonomi-egri 6 sa (normal/yari/bos, tohum 3+7). Bilinen TAM tabanı (11-29): 2/3/4/.../10 = 36/91/358/642/977/1566/2251/2856/3449 dk.
3. [x] Karar + uygulama (minimal kod, sayılar content/ekonomi2.ts'te).
4. [x] Doğrulama: vitest tam, tsc, lint:sim, ekonomi-egri, TAM=1 tohum 11, perf kapısı.
5. [ ] Not + hafıza + Ana İş'e haber.
