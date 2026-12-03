/**
 * Yönetici komutlarını seçen saf kural (2026-12-02 sahip: "online ya da offline herkesin cebine para atabileyim").
 *  - Normal komut (kick, ışınla, duyuru, olay...): yalnız oyundayken gelen yeni komutlar (id > lastId).
 *  - KALICI hediye (tur para/altin, veri.kalici = miktar, veri.n = 0): karakter kaydındaki `adminSon`dan sonraki her biri,
 *    oyuncu o an çevrimdışı olsa bile girince bir kez uygulanır. Eski istemci n = 0 gördüğü için hiçbir şey yapmaz.
 *  - wm null = şu an kalıcı işlenmez (misafirken: para ev sahibinin dünyasına değil, dönünce kendi kaydına girer).
 * Sunucu tarafı yetki: admin_komut'a yalnız is_admin() yazabilir, güncelleme / silme politikası yok (sunucu/supabase-admin.sql).
 */
export interface KomutSatir { id: number; hedef: string | null; tur: string; veri: Record<string, unknown>; olusturan?: string | null; zaman?: string }

export const KALICI_SINIR = 1e12;
/** kalıcı hediyenin miktarı (0 = kalıcı değil) */
export function kaliciMiktar(k: Pick<KomutSatir, 'tur' | 'veri'>): number {
  if (k.tur !== 'para' && k.tur !== 'altin') return 0;
  const n = Number(k.veri?.kalici);
  return Number.isFinite(n) ? Math.max(-KALICI_SINIR, Math.min(KALICI_SINIR, Math.trunc(n))) : 0;
}

/** bana mı: hedefi ben, ya da herkese (kick hariç; yöneticinin kendi "herkese" komutu kendine dönmez) */
export const banaMi = (k: KomutSatir, me: string) => k.hedef === me || (k.hedef === null && k.tur !== 'kick' && k.olusturan !== me);

/** id sırasıyla taranmış satırlardan uygulanacaklar + yeni işaretler. wm >= 0 ise tarama min(lastId, wm)'den başlamış olmalı. */
export function komutSec<T extends KomutSatir>(rows: T[], me: string, lastId: number, wm: number | null): { apply: T[]; lastId: number; wm: number | null } {
  const apply: T[] = []; let top = -1;
  const kaliciAcik = wm !== null && wm >= 0;
  for (const k of [...rows].sort((a, b) => a.id - b.id)) {
    top = Math.max(top, k.id);
    if (!banaMi(k, me)) continue;
    if (kaliciMiktar(k)) { if (kaliciAcik && k.id > (wm as number)) apply.push(k); }
    else if (k.id > lastId) apply.push(k);
  }
  return { apply, lastId: Math.max(lastId, top), wm: kaliciAcik ? Math.max(wm as number, top) : wm };
}
