"""Zemin atlası üretici (2026-11-30 doku güzelleştirme). python3 tools/doku-atlas.py <polyhaven-dokular-klasörü>
4x3 hücre, 512 px: 0 asfalt, 1 kilitli parke, 2 çim, 5 kiremit (eski 3x2 atlastan: calisma/doku-guzel/eski-zemin-*.jpg), 3 arnavut kaldırımı,
4 ahşap döşeme, 6 fayans, 7 mermer, 8 kum, 9 toprak, 10 sıva, 11 tuğla (Poly Haven CC0, 1k -> 512).
Yeni hücreler "detay" olarak normalize edilir: kanal ortalaması 0.5 (shader rengi x2 ile çarpar, yüzeyin kendi rengi kalır).
Girdi: <klasör>/<ad>/textures/<ad>_diff_1k.jpg ve <ad>_nor_gl_1k.jpg. Çıktı: public/doku/zemin-renk.jpg, zemin-normal.jpg."""
import sys
from PIL import Image
import numpy as np
SRC = sys.argv[1]; C = 512
OLD = {0: 0, 1: 1, 2: 2, 5: 5}   # yeni hücre -> eski 3x2 atlas hücresi
NEW = {3: ('cobblestone_floor_08', 0.45, 1.0), 4: ('wood_floor', 0.35, 1.0), 6: ('large_floor_tiles_02', 0.25, 1.0), 7: ('marble_01', 0.3, 1.0),
       8: ('coast_sand_01', 0.3, 1.0), 9: ('park_dirt', 0.3, 1.0), 10: ('painted_plaster_wall', 0.2, 1.6), 11: ('red_brick', 0.25, 1.0)}
oc, on = Image.open('calisma/doku-guzel/eski-zemin-renk.jpg').convert('RGB'), Image.open('calisma/doku-guzel/eski-zemin-normal.jpg').convert('RGB')
OCW = oc.width // 3
col, nor = Image.new('RGB', (4 * C, 3 * C)), Image.new('RGB', (4 * C, 3 * C), (128, 128, 255))
def put(img, cell, im): img.paste(im.resize((C, C), Image.LANCZOS), ((cell % 4) * C, (cell // 4) * C))
for c, o in OLD.items():
    box = ((o % 3) * OCW, (o // 3) * OCW, (o % 3 + 1) * OCW, (o // 3 + 1) * OCW)
    put(col, c, oc.crop(box)); put(nor, c, on.crop(box))
for c, (ad, sat, kontrast) in NEW.items():
    d = np.asarray(Image.open(f'{SRC}/{ad}/textures/{ad}_diff_1k.jpg').convert('RGB').resize((C, C), Image.LANCZOS)).astype(np.float32) / 255
    l = d @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    d = l[..., None] + (d - l[..., None]) * sat                      # renk kısılır: desen kalır, yüzeyin rengi baskın
    d = d / d.reshape(-1, 3).mean(0) * 0.5                            # kanal ortalaması 0.5
    d = 0.5 + (d - 0.5) * kontrast
    col.paste(Image.fromarray((np.clip(d, 0, 1) * 255 + 0.5).astype(np.uint8)), ((c % 4) * C, (c // 4) * C))
    put(nor, c, Image.open(f'{SRC}/{ad}/textures/{ad}_nor_gl_1k.jpg').convert('RGB'))
col.save('public/doku/zemin-renk.jpg', quality=86, optimize=True, progressive=True)
nor.save('public/doku/zemin-normal.jpg', quality=88, optimize=True, progressive=True)
print('ok', col.size)
