/**
 * Yöneticinin panelden başlatabildiği olaylar (2026-12-02 sahip: "çeşitli eventler başlatabileyim istediğim noktada").
 * Hepsi oyunda zaten olan olaylar; burada sadece adları ve oyunculara giden duyuru var. Başlatma: boot.ts adminOlay().
 *  - sim: agents/rules 'force' (martı, VIP, uyuyan işçi, vapur)
 *  - an: canlı iskele anları (view/moments)
 *  - hava: bugünün havası şimdiden 3 saat (zones.hava, boot.ts havaZorla ile aynı yol)
 */
export interface AdminOlay { id: string; ad: string; ikon: string; duyuru: string; grup: 'sim' | 'an' | 'hava' }

export const ADMIN_OLAYLAR: readonly AdminOlay[] = [
  { id: 'gull', ad: 'Martı akını', ikon: '🕊', duyuru: 'Martılar iskeleye dadandı!', grup: 'sim' },
  { id: 'vip', ad: 'Gurme VIP', ikon: '🎩', duyuru: 'Ünlü bir gurme iskeleye geliyor!', grup: 'sim' },
  { id: 'ferry', ad: 'Vapur yanaşsın', ikon: '⛴', duyuru: 'Vapur yanaştı, iskele kalabalıklaşıyor!', grup: 'sim' },
  { id: 'sleep', ad: 'Uyuyan işçi', ikon: '😴', duyuru: 'Bir işçi tezgâhta uyuyakaldı!', grup: 'sim' },
  { id: 'simit', ad: 'Simitler kaçtı', ikon: '🥯', duyuru: 'Simitler yuvarlanıyor, yakala!', grup: 'an' },
  { id: 'ball', ad: 'Top düştü', ikon: '⚽', duyuru: 'Vapurdan iskeleye top düştü!', grup: 'an' },
  { id: 'rainbow', ad: 'Gökkuşağı', ikon: '🌈', duyuru: 'Boğaz\'ın üstünde gökkuşağı çıktı!', grup: 'an' },
  { id: 'blackout', ad: 'Elektrik kesintisi', ikon: '🔌', duyuru: 'İskelede elektrik gitti geldi!', grup: 'an' },
  { id: 'gullSteal', ad: 'Martı simit kaptı', ikon: '🐦', duyuru: 'Martı birinin simidini kaptı!', grup: 'an' },
  { id: 'hava:saganak', ad: 'Sağanak', ikon: '🌧', duyuru: 'Sağanak geliyor, şemsiyeler açılsın!', grup: 'hava' },
  { id: 'hava:firtina', ad: 'Fırtına', ikon: '⛈', duyuru: 'Boğaz\'da fırtına var!', grup: 'hava' },
  { id: 'hava:kar', ad: 'Kar', ikon: '❄', duyuru: 'İstanbul\'a kar yağıyor!', grup: 'hava' },
  { id: 'hava:sis', ad: 'Sis', ikon: '🌫', duyuru: 'Boğaz sise gömüldü.', grup: 'hava' },
  { id: 'hava:lodos', ad: 'Lodos', ikon: '🌬', duyuru: 'Lodos esiyor, şapkalara dikkat!', grup: 'hava' },
  { id: 'hava:sicak', ad: 'Sıcak', ikon: '☀', duyuru: 'Bunaltan sıcak: soğuk içecekler kapış kapış!', grup: 'hava' },
  { id: 'hava:acik', ad: 'Açık hava', ikon: '🌤', duyuru: 'Hava açtı, güneş geldi.', grup: 'hava' },
];
export const adminOlayBul = (id: string) => ADMIN_OLAYLAR.find(o => o.id === id);
