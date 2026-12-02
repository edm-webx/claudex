// 2026-12-02 yönetici kalıcı hediye + olay komut seçimi (src/game/net/admin-komut.ts)
import { describe, it, expect } from 'vitest';
import { komutSec, kaliciMiktar, type KomutSatir } from '../../src/game/net/admin-komut';
import { defaultState } from '../../src/game/sim/schema';
import { normalizeState } from '../../src/game/sim/save';
import { ADMIN_OLAYLAR } from '../../src/content/admin-olay';

const ME = 'ben', ADMIN = 'adm';
const k = (id: number, tur: string, veri: Record<string, unknown>, hedef: string | null = null, olusturan = ADMIN): KomutSatir => ({ id, tur, veri, hedef, olusturan });

describe('admin komut seçimi', () => {
  it('kalıcı hediye: eski istemci için n = 0, miktar veri.kalici', () => {
    expect(kaliciMiktar(k(1, 'para', { n: 0, kalici: 5000 }))).toBe(5000);
    expect(kaliciMiktar(k(1, 'para', { n: 10000 }))).toBe(0);
    expect(kaliciMiktar(k(1, 'mesaj', { kalici: 5 }))).toBe(0);
    expect(kaliciMiktar(k(1, 'para', { kalici: 1e20 }))).toBe(1e12);
  });
  it('çevrimdışıyken verilen kalıcı hediye girince bir kez gelir, normal eski komut gelmez', () => {
    const rows = [k(10, 'para', { n: 0, kalici: 1000 }), k(11, 'mesaj', { text: 'eski' }), k(12, 'para', { n: 0, kalici: -50 }, ME)];
    const s = komutSec(rows, ME, 12, 9);
    expect(s.apply.map(r => r.id)).toEqual([10, 12]);
    expect(s.wm).toBe(12);
    // aynı satırlar bir daha taranırsa tekrar uygulanmaz
    expect(komutSec(rows, ME, s.lastId, s.wm).apply).toEqual([]);
  });
  it('başkasına giden, yöneticinin kendi herkese komutu ve herkese kick uygulanmaz', () => {
    const rows = [k(5, 'para', { kalici: 1 }, 'baska'), k(6, 'para', { kalici: 1 }, null, ME), k(7, 'kick', {}, null)];
    expect(komutSec(rows, ME, 4, 4).apply).toEqual([]);
  });
  it('misafirken (wm null) kalıcı bekler, normal yeni komut gelir', () => {
    const rows = [k(20, 'para', { kalici: 99 }), k(21, 'mesaj', { olay: 'gull', text: 'x' })];
    const s = komutSec(rows, ME, 19, null);
    expect(s.apply.map(r => r.id)).toEqual([21]);
    expect(s.wm).toBeNull();
  });
  it('yeni karakter -1 ile başlar, eski kayıt (alan yok) 0 olur', () => {
    const yeni = defaultState(1); normalizeState(yeni); expect(yeni.adminSon).toBe(-1);
    const eski = defaultState(1) as unknown as Record<string, unknown>; delete eski.adminSon;
    normalizeState(eski as never); expect(eski.adminSon).toBe(0);
  });
  it('olay listesi: id tekil, duyuru 100 karakter altında', () => {
    expect(new Set(ADMIN_OLAYLAR.map(o => o.id)).size).toBe(ADMIN_OLAYLAR.length);
    for (const o of ADMIN_OLAYLAR) expect((o.ikon + ' ' + o.duyuru).length).toBeLessThan(100);
  });
});
